import { describe, expect, it } from "vitest";
import { gapCount, isMatching, shuffleFor } from "@/lib/drill";
import { checkDrill, type RawDrill } from "@/lib/server/ai";

const raw = (over: Partial<RawDrill> = {}): RawDrill => ({
  supported: true,
  reason: "",
  subject: "language",
  task: "Выбери правильный вариант",
  rule: "В некоторых словах пишется двойная согласная. Например: касса, ванна. Такие слова надо запомнить.",
  example_frames: [{ text: "Похожее слово: ка(с, сс)а." }, { text: "Вспоминаем словарное слово." }, { text: "Выбираем вариант." }],
  items: [
    { prompt: "су(б, бб)оту", context: "В су(б, бб)оту наша гру(п, пп)а...", options: ["субботу", "суботу"], correct: 0, hint: "Это словарное слово." },
    { prompt: "гру(п, пп)а", context: "", options: ["группа", "група"], correct: 0, hint: "Правильно — группа." },
    { prompt: "шо(с, сс)е", context: "", options: ["шоссе", "шосе"], correct: 0, hint: "" },
    { prompt: "плохой", context: "", options: ["одно"], correct: 0, hint: "" },
  ],
  ...over,
});

describe("gapCount", () => {
  it("counts choices in brackets and blanks", () => {
    expect(gapCount("В су(б, бб)оту наша гру(п, пп)а")).toBe(2);
    expect(gapCount("к_рова, м_локо, с…бака")).toBe(3);
    expect(gapCount("Сколько будет 35 + 27?")).toBe(0);
    expect(gapCount("__ + 5 = 9, __ - 2 = 3")).toBe(0);
    expect(gapCount("Подумай... и реши... задачу")).toBe(0);
  });
});

describe("shuffleFor", () => {
  it("keeps every item and is the same for one seed", () => {
    expect(shuffleFor(["a", "b", "c"], "x").sort()).toEqual(["a", "b", "c"]);
    expect(shuffleFor(["a", "b", "c"], "seed")).toEqual(shuffleFor(["a", "b", "c"], "seed"));
  });
});

describe("checkDrill", () => {
  it("keeps valid items, drops broken ones, and keeps the right answer after shuffling", () => {
    const r = checkDrill(raw(), "ru");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.drill.items.map((it) => it.prompt)).toEqual(["су(б, бб)оту", "гру(п, пп)а", "шо(с, сс)е"]);
    expect(r.drill.items.map((it) => it.options[it.answer])).toEqual(["субботу", "группа", "шоссе"]);
  });

  it("removes a hint that names the right word", () => {
    const r = checkDrill(raw(), "ru");
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.items[0].hint).toBe("Это словарное слово.");
    expect(r.drill.items[1].hint).toBeUndefined();
  });

  it("rejects a rule that names a right word", () => {
    const r = checkDrill(raw({ rule: "Запомни: суббота и группа пишутся с двумя согласными." }), "ru");
    expect(r).toEqual({ ok: false, reason: "rule-leak" });
  });

  it("drops example slides that name a right word", () => {
    const r = checkDrill(raw({ example_frames: [{ text: "Например, шоссе." }, { text: "Ещё пример: касса." }] }), "ru");
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.example).toEqual([]);
  });

  it("needs at least two good items", () => {
    expect(checkDrill(raw({ items: raw().items.slice(3) }), "ru")).toEqual({ ok: false, reason: "few-items" });
  });
});

describe("checkDrill with prepositions (choice between different words)", () => {
  const prepositions = (over: Partial<RawDrill> = {}): RawDrill =>
    raw({
      task: "Вставьте подходящие по смыслу предлоги",
      rule: "Предлоги показывают, где и когда: «по» — движение вдоль, «после» — позже чего-то, «через» — спустя время, «перед» — раньше чего-то.",
      example_frames: [{ text: "Пример: мы пришли ... обеда. Обед уже был — значит, после." }, { text: "Подставь предлог и прочитай вслух." }],
      items: [
        { prompt: "... улицам", context: "Мы часто гуляем ... улицам старого города.", options: ["по", "через", "после"], correct: 0, hint: "Подумай: гуляем вдоль улиц." },
        { prompt: "... окончания", context: "Час ... окончания занятий мы пошли в кино.", options: ["перед", "через", "после"], correct: 1, hint: "Здесь нужен предлог через." },
        { prompt: "... отъездом", context: "Брат зайдёт к нам ... отъездом.", options: ["перед", "после"], correct: 0, hint: "Это раньше отъезда." },
      ],
      ...over,
    });

  it("accepts a rule that explains the prepositions themselves", () => {
    const r = checkDrill(prepositions(), "ru");
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.items).toHaveLength(3);
    expect(r.drill.example).toHaveLength(2);
  });

  it("drops a hint that names its own right preposition", () => {
    const r = checkDrill(prepositions(), "ru");
    if (!r.ok) throw new Error(r.reason);
    const byPrompt = Object.fromEntries(r.drill.items.map((it) => [it.prompt, it.hint]));
    expect(byPrompt["... окончания"]).toBeUndefined();
    expect(byPrompt["... улицам"]).toBe("Подумай: гуляем вдоль улиц.");
  });

  it("still rejects a rule that fills in a gap", () => {
    expect(checkDrill(prepositions({ rule: "Запомни: гуляем по улицам, брат зайдёт перед отъездом." }), "ru")).toEqual({ ok: false, reason: "rule-leak" });
  });
});

describe("isMatching", () => {
  it("sees matching exercises in three languages, not ordinary tasks", () => {
    expect(isMatching("Правильно соотнесите нарицательные имена существительные с собственными.")).toBe(true);
    expect(isMatching("Соедини слова и картинки")).toBe(true);
    expect(isMatching("So‘zlarni moslashtiring")).toBe(true);
    expect(isMatching("Match the words with the pictures")).toBe(true);
    expect(isMatching("The football match lasts 90 minutes")).toBe(false);
    expect(isMatching("Соединили две ленты: 5 см и 7 см. Какова длина?")).toBe(false);
  });
});

describe("checkDrill with pairs to match", () => {
  const PAIRS: [string, string][] = [
    ["кот", "Пушок"], ["дядя", "Джамшид"], ["пёс", "Дружок"], ["бабушка", "Римма"], ["корова", "Зорька"],
    ["медресе", "Кукельдаш"], ["река", "Амударья"], ["площадь", "Регистан"], ["город", "Нукус"], ["улица", "Ш. Бурханова"],
    ["планета", "Юпитер"], ["республика", "Узбекистан"], ["звезда", "Солнце"], ["попугай", "Кеша"],
  ];
  const names = PAIRS.map(([, name]) => name);
  const matching = (over: Partial<RawDrill> = {}): RawDrill =>
    raw({
      kind: "match",
      task: "Соотнесите нарицательные имена с собственными",
      rule: "Слово «озеро» называет любое озеро. Имя «Севан» — только одно. Спроси себя: чьё это имя?",
      example_frames: [{ text: "Берём слово «озеро»." }, { text: "Ищем имя озера: Севан." }],
      // The whole right column as options, as a model may send it.
      items: PAIRS.map(([prompt], i) => ({ prompt, context: "", options: names, correct: i, hint: "Чьё это имя?" })),
      ...over,
    });

  it("goes through all 14 pairs, four options each, with the right pair among them", () => {
    const r = checkDrill(matching(), "ru");
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.kind).toBe("match");
    expect(r.drill.items.map((it) => [it.prompt, it.options[it.answer]])).toEqual(PAIRS);
    expect(r.drill.items.every((it) => it.options.length === 4 && new Set(it.options).size === 4)).toBe(true);
  });

  const BOOK = `Упражнение 3. Соотнесите.\n${PAIRS.map(([a]) => a).join(", ")}\n${[...names].reverse().join(", ")}\nплощадь – Регистан`;

  it("shows the exercise as printed and the book's sample as done, not asked", () => {
    const r = checkDrill(matching({ sample: { left: "площадь", right: "Регистан" } }), "ru", BOOK);
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.task).toBe(BOOK);
    expect(r.drill.sample).toEqual({ left: "площадь", right: "Регистан", line: "площадь – Регистан" });
    expect(r.drill.items.map((it) => it.prompt)).toEqual(PAIRS.map(([a]) => a).filter((a) => a !== "площадь"));
    expect(r.drill.items.some((it) => it.options.includes("Регистан"))).toBe(false);
    expect(r.drill.items.map((it) => it.options[it.answer])).toEqual(names.filter((x) => x !== "Регистан"));
  });

  it("does not believe a sample the book does not print", () => {
    const r = checkDrill(matching({ sample: { left: "кот", right: "Пушок" } }), "ru", BOOK);
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.sample).toBeUndefined();
    expect(r.drill.items).toHaveLength(14);
  });

  it("never offers a word that is not in the book", () => {
    const items = matching().items.map((it) => ({ ...it }));
    items[0].options = ["Пушок", "Мурзик", "Нукус", "Солнце"];
    const r = checkDrill(matching({ items }), "ru", BOOK);
    if (!r.ok) throw new Error(r.reason);
    expect([...r.drill.items[0].options].sort()).toEqual(["Нукус", "Пушок", "Солнце"]);
  });

  it("never names a pair in the rule, slides or hints", () => {
    expect(checkDrill(matching({ rule: "Например, река — Амударья." }), "ru")).toEqual({ ok: false, reason: "rule-leak" });
    const items = matching().items;
    items[0].hint = "Кота зовут Пушок.";
    items[1].hint = "А город — это Нукус.";
    const r = checkDrill(matching({ items, example_frames: [{ text: "Планета Юпитер." }, { text: "Озеро Севан." }] }), "ru");
    if (!r.ok) throw new Error(r.reason);
    expect(r.drill.items[0].hint).toBeUndefined();
    expect(r.drill.items[1].hint).toBeUndefined();
    expect(r.drill.example).toEqual([]);
  });
});
