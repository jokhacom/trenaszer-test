// Whole numbers in the Singapore programme: number bonds, place value,
// patterns, equal groups, remainders, rounding, factors and bar models for
// comparing. The tasks are our own; the order of ideas is the programme's.

import type { BarSpec, Frame, Lang, Visual } from "../types";
import { COLLECTIONS, count, enPlural, fmt, howMany, ITEMS, PEOPLE, ruPlural, type Item, type Person, type Tr } from "../words";
import { answerWord, int, opOptions, pick, similarTask, SUB, t, two, type TopicSpec } from "./spec";

interface AB {
  a: number;
  b: number;
}

const STAR = "⭐";
/** ":" at school in Uzbek and Russian, "÷" in English. */
const by = (l: Lang) => (l === "en" ? "÷" : ":");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------- Number bonds: 8 is 5 and ? ----------

/** a = the whole, b = the known part. */
const bonds: TopicSpec<AB> = {
  topic: "bonds",
  name: { uz: "Son qismlardan iborat", ru: "Число состоит из частей", en: "A number is made of parts" },
  other: {
    uz: "Boshqa yo‘l: maʼlum qismdan boshlab sanash. 9 — bu 6 va yana 7, 8, 9: uchta qadam.",
    ru: "Другой способ: считать дальше от известной части. 9 — это 6 и ещё 7, 8, 9: три шага.",
    en: "Another way: count on from the part you know. 9 is 6 and then 7, 8, 9: three steps.",
  },
  gen(r) {
    const a = int(r, 3, 10);
    return { a, b: int(r, 1, a - 1) };
  },
  answer: (p) => p.a - p.b,
  task: (p, l) => t(l, { uz: `${p.a} — bu ${p.b} va yana nechta?`, ru: `${p.a} — это ${p.b} и ещё сколько?`, en: `${p.a} is ${p.b} and how many more?` }),
  hint: (p, l) =>
    t(l, {
      uz: `Butun son — ${p.a}. Bitta qismi — ${p.b}. Ikkinchi qismini topamiz.`,
      ru: `Целое — ${p.a}. Одна часть — ${p.b}. Ищем другую часть.`,
      en: `The whole is ${p.a}. One part is ${p.b}. We look for the other part.`,
    }),
  question: (p, l) => ({
    prompt: t(l, { uz: "Rasmda hammasi nechta?", ru: "Сколько всего на картинке?", en: "How many are there altogether in the picture?" }),
    expect: p.a,
    visual: { kind: "objects", emoji: STAR, counts: [p.a] },
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Butun son qaysi?", ru: "Какое число целое?", en: "Which number is the whole?" }), expect: p.a },
    { prompt: t(l, { uz: "Qaysi qismini bilamiz?", ru: "Какую часть мы знаем?", en: "Which part do we know?" }), expect: p.b },
    {
      prompt: t(l, { uz: "Bilgan qismini o‘chirdik. Nechta qoldi?", ru: "Эту часть зачеркнули. Сколько осталось?", en: "We crossed that part out. How many are left?" }),
      expect: p.a - p.b,
      visual: { kind: "objects", emoji: STAR, counts: [p.a], crossed: p.b },
    },
  ],
  figure: (p) => ({ kind: "bond", whole: p.a, parts: [p.b, null] }),
  own: (p) => ({ kind: "objects", emoji: STAR, counts: [p.a] }),
  frames: (p, l) => [
    { text: `${bonds.task(p, l)}`, visual: { kind: "bond", whole: p.a, parts: [p.b, null] } },
    { text: t(l, { uz: `${p.a} ta yulduz chizamiz.`, ru: `Нарисуем звёзды. Всего ${p.a}.`, en: `Draw ${p.a} stars.` }), visual: { kind: "objects", emoji: STAR, counts: [p.a] } },
    {
      text: t(l, { uz: `${p.b} tasini o‘chiramiz. ${p.a - p.b} ta qoldi.`, ru: `Зачеркнём ${p.b}. Осталось ${p.a - p.b}.`, en: `Cross out ${p.b}. ${p.a - p.b} are left.` }),
      visual: { kind: "objects", emoji: STAR, counts: [p.a], crossed: p.b },
    },
    {
      text: t(l, { uz: `${p.a} — bu ${p.b} va ${p.a - p.b}.`, ru: `${p.a} — это ${p.b} и ${p.a - p.b}.`, en: `${p.a} is ${p.b} and ${p.a - p.b}.` }),
      visual: { kind: "bond", whole: p.a, parts: [p.b, p.a - p.b] },
    },
  ],
};

// ---------- 7 + 5 + 3: find the ten first ----------

interface ABC extends AB {
  c: number;
  /** In which order the three stand in the task. */
  order: number;
}

const three = (p: ABC) => [[p.a, p.b, p.c], [p.a, p.c, p.b], [p.c, p.b, p.a]][p.order];

/** a + c = 10; b is what is left. */
const add3: TopicSpec<ABC> = {
  topic: "add3",
  name: { uz: "Uchta sonni qo‘shish", ru: "Сложение трёх чисел", en: "Adding three numbers" },
  other: {
    uz: "Boshqa yo‘l: tartib bilan qo‘shish. Sonlarning o‘rni almashsa ham, yig‘indi o‘zgarmaydi.",
    ru: "Другой способ: складывать по порядку. От перестановки чисел сумма не меняется.",
    en: "Another way: add them in order. The total stays the same if the numbers change places.",
  },
  gen(r) {
    // The bigger of the pair is a: "9 + ? = 10" is easier than "1 + ? = 10".
    const a = int(r, 5, 9);
    return { a, c: 10 - a, b: int(r, 2, 9), order: int(r, 0, 2) };
  },
  valid: (p) => p.b !== p.a && p.b !== p.c,
  answer: (p) => 10 + p.b,
  task: (p) => `${three(p).join(" + ")} = ?`,
  hint: (_p, l) =>
    t(l, {
      uz: "Birga 10 bo‘ladigan ikkita sonni top. Avval ularni qo‘sh.",
      ru: "Найди два числа, которые вместе дают 10. Сложи их первыми.",
      en: "Find two numbers that make 10 together. Add them first.",
    }),
  question: (p) => ({ prompt: `${p.a} + ? = 10`, expect: p.c }),
  together: (p, l) => [
    { prompt: t(l, { uz: `10 ni topamiz. ${p.a} + ? = 10`, ru: `Ищем десяток. ${p.a} + ? = 10`, en: `Look for the ten. ${p.a} + ? = 10` }), expect: p.c },
    { prompt: t(l, { uz: "Qaysi son qoldi?", ru: "Какое число осталось?", en: "Which number is left?" }), expect: p.b },
    { prompt: t(l, { uz: `Endi oson. 10 + ${p.b} = ?`, ru: `Теперь легко. 10 + ${p.b} = ?`, en: `Now it's easy. 10 + ${p.b} = ?` }), expect: 10 + p.b },
  ],
  own: (p) => ({ kind: "objects", emoji: STAR, counts: three(p) }),
  frames: (p, l) => [
    { text: t(l, { uz: `${three(p).join(" + ")}. Uchta guruh chizamiz.`, ru: `${three(p).join(" + ")}. Нарисуем три группы.`, en: `${three(p).join(" + ")}. Draw three groups.` }), visual: { kind: "objects", emoji: STAR, counts: three(p) } },
    { text: t(l, { uz: `Avval o‘nlikni yig‘amiz. ${p.a} + ${p.c} = 10`, ru: `Сначала соберём десяток. ${p.a} + ${p.c} = 10`, en: `Make the ten first. ${p.a} + ${p.c} = 10` }), visual: { kind: "tenframe", a: p.a, b: p.c, move: p.c } },
    { text: t(l, { uz: `Qolganini qo‘shamiz. 10 + ${p.b} = ${10 + p.b}`, ru: `Прибавим оставшееся число. 10 + ${p.b} = ${10 + p.b}`, en: `Add the number that is left. 10 + ${p.b} = ${10 + p.b}` }), visual: { kind: "tenframe", a: 10, b: p.b } },
  ],
};

// ---------- 34 + 5, 34 + 20, 47 − 5, 47 − 20: only one place changes ----------

const rods = (n: number, crossTens = 0, crossOnes = 0) => ({ label: `${n}`, tens: Math.floor(n / 10), ones: n % 10, crossTens, crossOnes });

function easySpec(op: "+" | "−"): TopicSpec<AB> {
  const plus = op === "+";
  const answer = (p: AB) => (plus ? p.a + p.b : p.a - p.b);
  /** What changes (ones or tens) and what stays. */
  const split = (p: AB) => {
    const T = Math.floor(p.a / 10) * 10;
    const u = p.a % 10;
    const tens = p.b >= 10;
    const from = tens ? T : u;
    return { tens, from, got: plus ? from + p.b : from - p.b, stays: tens ? u : T };
  };
  const join = (p: AB) => {
    const s = split(p);
    return s.tens ? `${s.got} + ${s.stays}` : `${s.stays} + ${s.got}`;
  };
  const lead = (p: AB, l: Lang) =>
    split(p).tens
      ? t(l, { uz: "O‘nliklar.", ru: "Десятки.", en: "Tens." })
      : t(l, { uz: "Birliklar.", ru: "Единицы.", en: "Ones." });
  return {
    topic: plus ? "addEasy" : "subEasy",
    name: plus
      ? { uz: "O‘nliklar yoki birliklarni qo‘shish", ru: "Прибавляем десятки или единицы", en: "Adding tens or ones" }
      : { uz: "O‘nliklar yoki birliklarni ayirish", ru: "Вычитаем десятки или единицы", en: "Subtracting tens or ones" },
    other: plus
      ? { uz: "Boshqa yo‘l: sanab borish. 34 + 20: 44, 54.", ru: "Другой способ: считать дальше. 34 + 20: 44, 54.", en: "Another way: count on. 34 + 20: 44, 54." }
      : { uz: "Boshqa yo‘l: orqaga sanash. 47 − 20: 37, 27.", ru: "Другой способ: считать назад. 47 − 20: 37, 27.", en: "Another way: count back. 47 − 20: 37, 27." },
    gen(r) {
      const T = int(r, 2, 8);
      const u = int(r, 2, 8);
      const a = T * 10 + u;
      if (r() < 0.5) return { a, b: plus ? int(r, 1, 9 - u) : int(r, 1, u - 1) };
      return { a, b: 10 * (plus ? int(r, 1, 9 - T) : int(r, 1, T - 1)) };
    },
    answer,
    task: (p) => `${p.a} ${op} ${p.b} = ?`,
    hint: (p, l) =>
      split(p).tens
        ? t(l, { uz: "Birliklar o‘zgarmaydi. Faqat o‘nliklar bilan ishla.", ru: "Единицы не меняются. Считай только десятки.", en: "The ones stay the same. Work with the tens only." })
        : t(l, { uz: "O‘nliklar o‘zgarmaydi. Faqat birliklar bilan ishla.", ru: "Десятки не меняются. Считай только единицы.", en: "The tens stay the same. Work with the ones only." }),
    question: (p, l) => ({ prompt: `${lead(p, l)} ${split(p).from} ${op} ${p.b} = ?`, expect: split(p).got }),
    together: (p, l) => [
      { prompt: `${lead(p, l)} ${split(p).from} ${op} ${p.b} = ?`, expect: split(p).got },
      { prompt: t(l, { uz: `Javobni yig‘amiz. ${join(p)} = ?`, ru: `Собираем ответ. ${join(p)} = ?`, en: `Put it together. ${join(p)} = ?` }), expect: answer(p) },
    ],
    own: (p) => ({ kind: "blocks", rows: plus ? [rods(p.a), rods(p.b)] : [rods(p.a)] }),
    frames: (p, l) => [
      {
        text: t(l, {
          uz: `${p.a} ${op} ${p.b}. Tayoqcha — o‘nlik, kubik — birlik.`,
          ru: `${p.a} ${op} ${p.b}. Полоска — десяток, кубик — единица.`,
          en: `${p.a} ${op} ${p.b}. A rod is a ten, a cube is a one.`,
        }),
        visual: { kind: "blocks", rows: plus ? [rods(p.a), rods(p.b)] : [rods(p.a)] },
      },
      {
        text: `${lead(p, l)} ${split(p).from} ${op} ${p.b} = ${split(p).got}`,
        visual: { kind: "blocks", rows: plus ? [rods(p.a), rods(p.b)] : [rods(p.a, Math.floor(p.b / 10), p.b % 10)] },
      },
      { text: t(l, { uz: `Yig‘amiz. ${join(p)} = ${answer(p)}`, ru: `Собираем. ${join(p)} = ${answer(p)}`, en: `Put it together. ${join(p)} = ${answer(p)}` }), visual: { kind: "blocks", rows: [rods(answer(p))] } },
    ],
  };
}

const addEasy = easySpec("+");
const subEasy = easySpec("−");

// ---------- Place value: 3 hundreds and 5 ones ----------

interface N {
  n: number;
}

const PLACE_WORDS: { uz: string; ru: [string, string, string]; en: [string, string] }[] = [
  { uz: "birlik", ru: ["единица", "единицы", "единиц"], en: ["one", "ones"] },
  { uz: "o‘nlik", ru: ["десяток", "десятка", "десятков"], en: ["ten", "tens"] },
  { uz: "yuzlik", ru: ["сотня", "сотни", "сотен"], en: ["hundred", "hundreds"] },
  { uz: "minglik", ru: ["тысяча", "тысячи", "тысяч"], en: ["thousand", "thousands"] },
  { uz: "o‘n minglik", ru: ["десяток тысяч", "десятка тысяч", "десятков тысяч"], en: ["ten thousand", "ten thousands"] },
];

/** 305 → [{ d: 3, i: 2 }, { d: 5, i: 0 }]: the digits that are not 0, from the biggest place. */
const placesOf = (n: number) =>
  String(n)
    .split("")
    .map((d, i, xs) => ({ d: Number(d), i: xs.length - 1 - i }))
    .filter((x) => x.d > 0);

function placeText(l: Lang, d: number, i: number): string {
  const w = PLACE_WORDS[i];
  if (l === "uz") return `${d} ta ${w.uz}`;
  return `${d} ${l === "ru" ? ruPlural(d, w.ru) : enPlural(d, w.en)}`;
}

function listText(l: Lang, xs: string[]): string {
  if (xs.length === 1) return xs[0];
  return `${xs.slice(0, -1).join(", ")} ${t(l, { uz: "va", ru: "и", en: "and" })} ${xs[xs.length - 1]}`;
}

const inPlaces = (n: number, l: Lang) => listText(l, placesOf(n).map((x) => placeText(l, x.d, x.i)));
const valuesOf = (n: number) => placesOf(n).map((x) => x.d * 10 ** x.i);
const placePicture = (n: number, digits = false): Visual => (n < 100 ? { kind: "blocks", rows: [{ tens: Math.floor(n / 10), ones: n % 10 }] } : { kind: "places", n, digits });

const place: TopicSpec<N> = {
  topic: "place",
  name: { uz: "Sonning xonalari", ru: "Из чего состоит число", en: "Place value" },
  other: {
    uz: "Boshqa yo‘l: sonni xonalar jadvaliga yozish. Bo‘sh xonaga 0 qo‘yiladi.",
    ru: "Другой способ: записать цифры в таблицу разрядов. В пустом разряде ставим 0.",
    en: "Another way: write the digits in a place-value table. An empty place gets 0.",
  },
  gen(r, g) {
    // Often with an empty place inside: 305 is where children slip.
    const ds = Array.from({ length: g + 1 }, (_, i) => (i === 0 ? int(r, 1, 9) : g > 1 && r() < 0.3 ? 0 : int(r, 1, 9)));
    return { n: Number(ds.join("")) };
  },
  valid: (p) => placesOf(p.n).length >= 2,
  answer: (p) => p.n,
  task: (p, l) => {
    const s = inPlaces(p.n, l);
    return t(l, { uz: `${s}. Bu qaysi son?`, ru: `${s}. Какое это число?`, en: `${s}. What number is it?` });
  },
  hint: (p, l) =>
    p.n < 100
      ? t(l, { uz: "Bitta o‘nlik — bu 10. Avval o‘nliklarni sana, keyin birliklarni.", ru: "Один десяток — это 10. Сначала считай десятки, потом единицы.", en: "One ten is 10. Count the tens first, then the ones." })
      : t(l, { uz: "Har bir xonaning o‘z joyi bor. Xona bo‘sh bo‘lsa, 0 yoz.", ru: "У каждого разряда своё место. Если разряд пустой, пиши 0.", en: "Every place has its spot. If a place is empty, write 0." }),
  question: (p, l) => {
    const x = placesOf(p.n)[0];
    const s = placeText(l, x.d, x.i);
    return { prompt: t(l, { uz: `${s} — bu qancha? Raqam bilan yoz.`, ru: `${s} — это сколько? Запиши цифрами.`, en: `How much is ${s}? Write it in digits.` }), expect: x.d * 10 ** x.i };
  },
  together: (p, l) => [
    ...placesOf(p.n).map((x) => ({ prompt: `${placeText(l, x.d, x.i)} = ?`, expect: x.d * 10 ** x.i })),
    { prompt: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add them up." })} ${valuesOf(p.n).map(fmt).join(" + ")} = ?`, expect: p.n },
  ],
  own: (p) => placePicture(p.n),
  frames: (p, l) => [
    { text: `${inPlaces(p.n, l)}. ${t(l, { uz: "Rasmda ko‘ramiz.", ru: "Посмотрим на картинке.", en: "Look at the picture." })}`, visual: placePicture(p.n) },
    { text: placesOf(p.n).map((x) => `${placeText(l, x.d, x.i)} — ${fmt(x.d * 10 ** x.i)}`).join(", ") + ".", visual: placePicture(p.n) },
    { text: `${valuesOf(p.n).map(fmt).join(" + ")} = ${fmt(p.n)}`, visual: placePicture(p.n, true) },
  ],
};

// ---------- 24, 26, 28, ? ----------

interface Row {
  start: number;
  step: number;
}

const STEPS = { 1: [1, 2, 5, 10], 2: [5, 10, 100], 3: [50, 100, 1000], 4: [100, 1000, 10_000] };
const at = (p: Row, i: number) => p.start + i * p.step;

const pattern: TopicSpec<Row> = {
  topic: "pattern",
  name: { uz: "Sonlar qatori", ru: "Продолжи ряд чисел", en: "Number patterns" },
  other: {
    uz: "Boshqa yo‘l: qatorni oxiridan boshiga o‘qib tekshirish. Farq har safar bir xil bo‘lishi kerak.",
    ru: "Другой способ: проверить ряд с конца. Разница каждый раз должна быть одинаковой.",
    en: "Another way: check the row from the end. The difference must be the same every time.",
  },
  gen(r, g) {
    const s = pick(r, STEPS[g]);
    const lo = g === 1 ? 2 : 10 ** g;
    const hi = 10 ** (g + 1) - 1;
    // Big steps start on their own kind of number: 3 400, 4 400, 5 400.
    const unit = g === 1 ? 1 : 10 ** (g - 1);
    const from = Math.ceil(lo / unit);
    const to = Math.floor((hi - 3 * s) / unit);
    const start = int(r, from, to) * unit;
    return r() < 0.6 ? { start, step: s } : { start: start + 3 * s, step: -s };
  },
  answer: (p) => at(p, 3),
  task: (p, l) => {
    const row = [0, 1, 2].map((i) => fmt(at(p, i))).join(", ");
    return t(l, { uz: `${row}, … Keyingi son qaysi?`, ru: `${row}, … Какое число следующее?`, en: `${row}, … What number comes next?` });
  },
  hint: (_p, l) =>
    t(l, {
      uz: "Qo‘shni sonlarni solishtir. Ular orasidagi farq bir xil.",
      ru: "Сравни соседние числа. Разница между ними одинаковая.",
      en: "Compare the numbers next to each other. The difference is always the same.",
    }),
  question: (p, l) => ({
    prompt: t(l, { uz: `${fmt(at(p, 0))} va ${fmt(at(p, 1))} orasidagi farq qancha?`, ru: `На сколько отличаются ${fmt(at(p, 0))} и ${fmt(at(p, 1))}?`, en: `What is the difference between ${fmt(at(p, 0))} and ${fmt(at(p, 1))}?` }),
    expect: Math.abs(p.step),
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `${fmt(at(p, 0))} va ${fmt(at(p, 1))} orasidagi farq qancha?`, ru: `На сколько отличаются ${fmt(at(p, 0))} и ${fmt(at(p, 1))}?`, en: `What is the difference between ${fmt(at(p, 0))} and ${fmt(at(p, 1))}?` }), expect: Math.abs(p.step) },
    { prompt: `${t(l, { uz: "Yana bitta qadam.", ru: "Ещё один шаг.", en: "One more step." })} ${fmt(at(p, 2))} ${p.step > 0 ? "+" : "−"} ${fmt(Math.abs(p.step))} = ?`, expect: at(p, 3) },
  ],
  own: (p) => ({ kind: "seq", items: [at(p, 0), at(p, 1), at(p, 2), null] }),
  frames: (p, l) => {
    const sign = p.step > 0 ? "+" : "−";
    const s = fmt(Math.abs(p.step));
    const items = [at(p, 0), at(p, 1), at(p, 2)];
    return [
      { text: t(l, { uz: "Keyingi sonni topamiz.", ru: "Найдём следующее число.", en: "Let's find the next number." }), visual: { kind: "seq", items: [...items, null] } },
      {
        text:
          p.step > 0
            ? t(l, { uz: `Har safar ${s} ga ko‘payadi.`, ru: `Каждый раз прибавляют ${s}.`, en: `Each time ${s} is added.` })
            : t(l, { uz: `Har safar ${s} ga kamayadi.`, ru: `Каждый раз вычитают ${s}.`, en: `Each time ${s} is taken away.` }),
        visual: { kind: "seq", items: [...items, null], gap: `${sign}${s}` },
      },
      { text: `${fmt(at(p, 2))} ${sign} ${s} = ${fmt(at(p, 3))}`, visual: { kind: "seq", items: [...items, at(p, 3)], gap: `${sign}${s}` } },
    ];
  },
};

// ---------- Even and odd ----------

interface Even {
  even: boolean;
  xs: number[];
  /** Which of `xs` is the answer. */
  i: number;
}

const pairs = (n: number) => [...Array.from({ length: Math.floor(n / 2) }, () => 2), ...(n % 2 ? [1] : [])];

const evenOdd: TopicSpec<Even> = {
  topic: "evenOdd",
  name: { uz: "Juft va toq sonlar", ru: "Чётные и нечётные числа", en: "Even and odd numbers" },
  other: {
    uz: "Boshqa yo‘l: sonni ikkiga teng bo‘lib ko‘r. Juft son teng bo‘linadi.",
    ru: "Другой способ: раздели число на двоих поровну. Чётное число делится без остатка.",
    en: "Another way: share the number between two. An even number shares equally.",
  },
  gen(r) {
    const even = r() < 0.5;
    const i = int(r, 0, 3);
    return { even, i, xs: Array.from({ length: 4 }, (_, k) => 2 * int(r, 6, 490) + ((k === i) === even ? 0 : 1)) };
  },
  valid: (p) => new Set(p.xs).size === 4,
  answer: (p) => p.xs[p.i],
  task: (p, l) => {
    const row = p.xs.join(", ");
    return p.even
      ? t(l, { uz: `${row}. Juft sonni top va yoz.`, ru: `${row}. Найди чётное число и запиши его.`, en: `${row}. Find the even number and write it.` })
      : t(l, { uz: `${row}. Toq sonni top va yoz.`, ru: `${row}. Найди нечётное число и запиши его.`, en: `${row}. Find the odd number and write it.` });
  },
  hint: (_p, l) =>
    t(l, {
      uz: "Oxirgi raqamga qara. Juft sonlar 0, 2, 4, 6 yoki 8 bilan tugaydi.",
      ru: "Смотри на последнюю цифру. Чётные числа кончаются на 0, 2, 4, 6 или 8.",
      en: "Look at the last digit. Even numbers end in 0, 2, 4, 6 or 8.",
    }),
  question: (p, l) => {
    const x = p.xs[p.i === 0 ? 1 : 0];
    return { prompt: t(l, { uz: `${x} sonining oxirgi raqami qaysi?`, ru: `Какая последняя цифра у числа ${x}?`, en: `What is the last digit of ${x}?` }), expect: x % 10 };
  },
  together: (p, l) => [
    ...p.xs.map((x) => ({ prompt: t(l, { uz: `${x} sonining oxirgi raqami qaysi?`, ru: `Какая последняя цифра у числа ${x}?`, en: `What is the last digit of ${x}?` }), expect: x % 10 })),
    {
      prompt: p.even
        ? t(l, { uz: "Qaysi raqam juft? O‘sha sonni to‘liq yoz.", ru: "Какая из этих цифр чётная? Запиши всё это число.", en: "Which of these digits is even? Write that whole number." })
        : t(l, { uz: "Qaysi raqam toq? O‘sha sonni to‘liq yoz.", ru: "Какая из этих цифр нечётная? Запиши всё это число.", en: "Which of these digits is odd? Write that whole number." }),
      expect: p.xs[p.i],
    },
  ],
  own: () => ({ kind: "seq", items: [0, 2, 4, 6, 8] }),
  frames: (p, l) => {
    const e = 2 * (2 + (p.xs[0] % 3));
    const o = e + 1;
    return [
      { text: t(l, { uz: `${e} ta yulduz juft-juft bo‘ladi. ${e} — juft son.`, ru: `${e} ${ruPlural(e, ["звезда", "звезды", "звёзд"])} встают парами. ${e} — чётное число.`, en: `${e} stars make pairs. ${e} is even.` }), visual: { kind: "objects", emoji: STAR, counts: pairs(e) } },
      { text: t(l, { uz: `${o} ta yulduzdan bittasi juftsiz qoldi. ${o} — toq son.`, ru: `Здесь ${o} ${ruPlural(o, ["звезда", "звезды", "звёзд"])}, и одна без пары. ${o} — нечётное число.`, en: `With ${o} stars, one has no pair. ${o} is odd.` }), visual: { kind: "objects", emoji: STAR, counts: pairs(o) } },
      {
        text: t(l, {
          uz: `Katta sonda oxirgi raqamga qaraymiz. 1${e} — juft, 1${o} — toq.`,
          ru: `У большого числа смотрим на последнюю цифру. 1${e} — чётное, 1${o} — нечётное.`,
          en: `In a big number look at the last digit. 1${e} is even, 1${o} is odd.`,
        }),
        visual: { kind: "seq", items: [0, 2, 4, 6, 8] },
      },
    ];
  },
};

// ---------- Equal groups: the idea of multiplying and dividing (grade 1) ----------

interface Boxes {
  /** Boxes. */
  n: number;
  /** Things in one box. */
  each: number;
  item: Item;
}

const groupsPicture = (p: Boxes): Visual => ({ kind: "groups", groups: p.n, each: p.each, emoji: p.item.emoji });

const groups: TopicSpec<Boxes> = {
  topic: "groups",
  name: { uz: "Bir xil guruhlar", ru: "Одинаковые группы", en: "Equal groups" },
  other: {
    uz: "Boshqa yo‘l: guruhlab sanash. 4 tadan 3 ta quti: 4, 8, 12.",
    ru: "Другой способ: считать группами. 3 коробки по 4: 4, 8, 12.",
    en: "Another way: count in groups. 3 boxes of 4: 4, 8, 12.",
  },
  gen: (r) => ({ n: int(r, 2, 5), each: int(r, 2, 6), item: pick(r, ITEMS) }),
  answer: (p) => p.n * p.each,
  task: (p, l) =>
    t(l, {
      uz: `${p.n} ta quti bor. Har birida ${count(l, p.each, p.item)}. Hammasi bo‘lib ${howMany(p.item)}?`,
      ru: `Есть ${p.n} ${ruPlural(p.n, ["коробка", "коробки", "коробок"])}. В каждой ${count(l, p.each, p.item)}. Сколько всего ${p.item.ru[2]}?`,
      en: `There are ${p.n} boxes. Each has ${count(l, p.each, p.item)}. How many ${p.item.en[1]} are there altogether?`,
    }),
  hint: (_p, l) =>
    t(l, { uz: "Qutilarda bir xil miqdorda. Bir xil sonlarni qo‘sh.", ru: "В коробках поровну. Складывай одинаковые числа.", en: "Every box has the same number. Add equal numbers." }),
  question: (p, l) => ({ prompt: t(l, { uz: `Bitta qutida ${howMany(p.item)} bor?`, ru: `Сколько ${p.item.ru[2]} в одной коробке?`, en: `How many ${p.item.en[1]} are in one box?` }), expect: p.each }),
  together: (p) => Array.from({ length: p.n - 1 }, (_, i) => ({ prompt: `${(i + 1) * p.each} + ${p.each} = ?`, expect: (i + 2) * p.each })),
  own: groupsPicture,
  frames: (p, l) => [
    { text: `${similarTask(l)}. ${groups.task(p, l)}`, visual: groupsPicture(p) },
    { text: `${Array.from({ length: p.n }, () => p.each).join(" + ")} = ${p.n * p.each}`, visual: groupsPicture(p) },
    {
      text: t(l, {
        uz: `${p.each} tani ${p.n} marta oldik. Bu ko‘paytirish. ${p.each} × ${p.n} = ${p.n * p.each}`,
        ru: `По ${p.each} взяли ${p.n} ${ruPlural(p.n, ["раз", "раза", "раз"])}. Это умножение. ${p.each} × ${p.n} = ${p.n * p.each}`,
        en: `We took ${p.each}, ${p.n} times. This is multiplying. ${p.each} × ${p.n} = ${p.n * p.each}`,
      }),
      visual: groupsPicture(p),
    },
  ],
};

const shareOut: TopicSpec<Boxes> = {
  topic: "shareOut",
  name: { uz: "Teng bo‘lib solish", ru: "Раскладываем поровну", en: "Sharing equally" },
  other: {
    uz: "Boshqa yo‘l: tekshirish. Qutilardagini qo‘shsang, hammasi chiqadi.",
    ru: "Другой способ: проверить. Сложи всё, что в коробках, и получится столько, сколько было.",
    en: "Another way: check. Add up what is in the boxes and you get what you started with.",
  },
  gen: (r) => ({ n: int(r, 2, 5), each: int(r, 2, 6), item: pick(r, ITEMS) }),
  valid: (p) => p.n * p.each <= 20 && p.n !== p.each,
  answer: (p) => p.each,
  task: (p, l) =>
    t(l, {
      uz: `${count(l, p.n * p.each, p.item)} ${p.n} ta qutiga teng solindi. Har bir qutida ${howMany(p.item)} bor?`,
      ru: `Всего ${count(l, p.n * p.each, p.item)}. Их разложили поровну в ${p.n} ${ruPlural(p.n, ["коробку", "коробки", "коробок"])}. Сколько ${p.item.ru[2]} в каждой?`,
      en: `${count(l, p.n * p.each, p.item)} are put equally into ${p.n} boxes. How many ${p.item.en[1]} are in each box?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Har bir qutiga bittadan sol. Tugamaguncha davom et.",
      ru: "Клади в каждую коробку по одному. Продолжай, пока всё не разложишь.",
      en: "Put one into each box. Go on until nothing is left.",
    }),
  question: (p, l) => ({ prompt: t(l, { uz: "Nechta quti bor?", ru: "Сколько коробок?", en: "How many boxes are there?" }), expect: p.n }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Hammasi ${howMany(p.item)}?`, ru: `Сколько всего ${p.item.ru[2]}?`, en: `How many ${p.item.en[1]} are there altogether?` }), expect: p.n * p.each },
    { prompt: t(l, { uz: "Nechta quti bor?", ru: "Сколько коробок?", en: "How many boxes are there?" }), expect: p.n },
    {
      prompt: t(l, {
        uz: `Rasmda ${p.n} ta teng guruh yasa. Bitta guruhda nechta?`,
        ru: `Обведи на картинке ${p.n} ${ruPlural(p.n, ["равную группу", "равные группы", "равных групп"])}. Сколько в одной?`,
        en: `Make ${p.n} equal groups in the picture. How many are in one?`,
      }),
      expect: p.each,
      visual: { kind: "objects", emoji: p.item.emoji, counts: [p.n * p.each] },
    },
  ],
  own: (p) => ({ kind: "objects", emoji: p.item.emoji, counts: [p.n * p.each] }),
  frames: (p, l) => [
    { text: `${similarTask(l)}. ${shareOut.task(p, l)}`, visual: { kind: "objects", emoji: p.item.emoji, counts: [p.n * p.each] } },
    { text: t(l, { uz: "Har bir qutiga bittadan solamiz.", ru: "Кладём в каждую коробку по одному.", en: "Put one into each box." }), visual: { kind: "groups", groups: p.n, each: 1, emoji: p.item.emoji } },
    { text: t(l, { uz: `Hammasini soldik. Har birida ${p.each} ta.`, ru: `Разложили всё. В каждой по ${p.each}.`, en: `All are in the boxes. Each has ${p.each}.` }), visual: groupsPicture(p) },
  ],
};

// ---------- 17 into bags of 5: what is left over ----------

interface Bags {
  n: number;
  d: number;
  item: Item;
}

const divRem: TopicSpec<Bags> = {
  topic: "divRem",
  name: { uz: "Qoldiqli bo‘lish", ru: "Деление с остатком", en: "Division with a remainder" },
  other: {
    uz: "Boshqa yo‘l: birin-ketin ayirish. 17 − 5 − 5 − 5 = 2. 5 dan kichik qolsa, bu qoldiq.",
    ru: "Другой способ: вычитать по одному пакету. 17 − 5 − 5 − 5 = 2. Осталось меньше 5, значит, это остаток.",
    en: "Another way: take away one bag at a time. 17 − 5 − 5 − 5 = 2. Less than 5 is left, so that is the remainder.",
  },
  gen(r) {
    const d = int(r, 3, 9);
    return { d, n: d * int(r, 2, 5) + int(r, 1, d - 1), item: pick(r, ITEMS) };
  },
  answer: (p) => p.n % p.d,
  task: (p, l) =>
    t(l, {
      uz: `${p.n} ta ${p.item.uzAcc} ${p.d} tadan paketlarga solishdi. ${cap(howMany(p.item))} ortib qoldi?`,
      ru: `Всего ${count(l, p.n, p.item)}. Их раскладывают в пакеты по ${p.d}. Сколько ${p.item.ru[2]} останется?`,
      en: `There are ${count(l, p.n, p.item)}. They go into bags of ${p.d}. How many ${p.item.en[1]} are left over?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `Avval to‘la paketlarni sana. Qolgani ${p.d} tadan kam bo‘ladi.`,
      ru: `Сначала посчитай полные пакеты. Остаток всегда меньше ${p.d}.`,
      en: `Count the full bags first. What is left is always less than ${p.d}.`,
    }),
  question: (p, l) => ({ prompt: t(l, { uz: "Nechta to‘la paket chiqadi?", ru: "Сколько выйдет полных пакетов?", en: "How many full bags are there?" }), expect: Math.floor(p.n / p.d) }),
  together: (p, l) => {
    const q = Math.floor(p.n / p.d);
    return [
      { prompt: t(l, { uz: "Nechta to‘la paket chiqadi?", ru: "Сколько выйдет полных пакетов?", en: "How many full bags are there?" }), expect: q },
      { prompt: t(l, { uz: `Paketlarda hammasi nechta? ${p.d} × ${q} = ?`, ru: `Сколько всего в пакетах? ${p.d} × ${q} = ?`, en: `How many are in the bags? ${p.d} × ${q} = ?` }), expect: p.d * q },
      { prompt: t(l, { uz: `Nechta qoldi? ${p.n} − ${p.d * q} = ?`, ru: `Сколько осталось? ${p.n} − ${p.d * q} = ?`, en: `How many are left? ${p.n} − ${p.d * q} = ?` }), expect: p.n % p.d },
    ];
  },
  own: (p) => ({ kind: "objects", emoji: p.item.emoji, counts: [p.n] }),
  frames(p, l) {
    const q = Math.floor(p.n / p.d);
    const rem = p.n % p.d;
    const e = p.item.emoji;
    return [
      { text: `${similarTask(l)}. ${divRem.task(p, l)}`, visual: { kind: "objects", emoji: e, counts: [p.n] } },
      {
        text: t(l, { uz: `To‘la paketlar — ${q} ta. ${p.d} × ${q} = ${p.d * q}`, ru: `Полных пакетов ${q}. ${p.d} × ${q} = ${p.d * q}`, en: `There are ${q} full bags. ${p.d} × ${q} = ${p.d * q}` }),
        visual: { kind: "objects", emoji: e, counts: [...Array.from({ length: q }, () => p.d), rem] },
      },
      { text: t(l, { uz: `Qolganini topamiz. ${p.n} − ${p.d * q} = ${rem}`, ru: `Найдём, сколько осталось. ${p.n} − ${p.d * q} = ${rem}`, en: `Find what is left. ${p.n} − ${p.d * q} = ${rem}` }) },
      {
        text: t(l, {
          uz: `Bunday yoziladi: ${p.n} : ${p.d} = ${q} (qoldiq ${rem}).`,
          ru: `Это записывают так: ${p.n} : ${p.d} = ${q} (остаток ${rem}).`,
          en: `We write it like this: ${p.n} ÷ ${p.d} = ${q} (remainder ${rem}).`,
        }),
      },
    ];
  },
};

// ---------- 34 × 26: by tens and ones (grade 4) ----------

const mult22: TopicSpec<AB> = {
  topic: "mult22",
  name: { uz: "Ikki xonali songa ko‘paytirish", ru: "Умножение на двузначное число", en: "Multiplying by a two-digit number" },
  other: {
    uz: "Boshqa yo‘l: yaxlitlash. 34 × 19 = 34 × 20 − 34.",
    ru: "Другой способ: округлить. 34 × 19 = 34 × 20 − 34.",
    en: "Another way: round first. 34 × 19 = 34 × 20 − 34.",
  },
  gen: (r) => ({ a: int(r, 12, 98), b: int(r, 1, 9) * 10 + int(r, 2, 9) }),
  valid: (p) => p.a % 10 !== 0,
  answer: (p) => p.a * p.b,
  task: (p) => `${p.a} × ${p.b} = ?`,
  hint(p, l) {
    const T = p.b - (p.b % 10);
    return t(l, {
      uz: `${p.b} sonini ${T} va ${p.b % 10} ga ajrat. ${p.a} ni har biriga ko‘paytir va natijalarni qo‘sh.`,
      ru: `Разложи ${p.b} на ${T} и ${p.b % 10}. Умножь ${p.a} на каждую часть и сложи.`,
      en: `Split ${p.b} into ${T} and ${p.b % 10}. Multiply ${p.a} by each part and add.`,
    });
  },
  question: (p, l) => ({ prompt: t(l, { uz: `Birliklardan boshla. ${p.a} × ${p.b % 10} = ?`, ru: `Начни с единиц. ${p.a} × ${p.b % 10} = ?`, en: `Start with the ones. ${p.a} × ${p.b % 10} = ?` }), expect: p.a * (p.b % 10) }),
  together(p, l) {
    const u = p.b % 10;
    const T = p.b - u;
    return [
      { prompt: t(l, { uz: `Birliklar. ${p.a} × ${u} = ?`, ru: `Единицы. ${p.a} × ${u} = ?`, en: `Ones. ${p.a} × ${u} = ?` }), expect: p.a * u },
      { prompt: t(l, { uz: `O‘nliklar. ${p.a} × ${T} = ?`, ru: `Десятки. ${p.a} × ${T} = ?`, en: `Tens. ${p.a} × ${T} = ?` }), expect: p.a * T },
      { prompt: t(l, { uz: `Qo‘shamiz. ${fmt(p.a * u)} + ${fmt(p.a * T)} = ?`, ru: `Складываем. ${fmt(p.a * u)} + ${fmt(p.a * T)} = ?`, en: `Add them up. ${fmt(p.a * u)} + ${fmt(p.a * T)} = ?` }), expect: p.a * p.b },
    ];
  },
  own: (p) => ({ kind: "bond", whole: p.b, parts: [p.b - (p.b % 10), p.b % 10] }),
  frames(p, l) {
    const u = p.b % 10;
    const T = p.b - u;
    return [
      { text: t(l, { uz: `${p.a} × ${p.b}. ${p.b} sonini ${T} va ${u} ga ajratamiz.`, ru: `${p.a} × ${p.b}. Разложим ${p.b} на ${T} и ${u}.`, en: `${p.a} × ${p.b}. Split ${p.b} into ${T} and ${u}.` }), visual: { kind: "bond", whole: p.b, parts: [T, u] } },
      { text: `${p.a} × ${u} = ${fmt(p.a * u)},  ${p.a} × ${T} = ${fmt(p.a * T)}` },
      { text: `${fmt(p.a * u)} + ${fmt(p.a * T)} = ${fmt(p.a * p.b)}` },
    ];
  },
};

// ---------- Rounding ----------

interface Round {
  n: number;
  /** 10, 100 or 1000. */
  u: number;
}

const ROUND_TO: Record<number, Tr> = {
  10: { uz: "o‘nliklargacha", ru: "до десятков", en: "to the nearest ten" },
  100: { uz: "yuzliklargacha", ru: "до сотен", en: "to the nearest hundred" },
  1000: { uz: "mingliklargacha", ru: "до тысяч", en: "to the nearest thousand" },
};

const round: TopicSpec<Round> = {
  topic: "round",
  name: { uz: "Yaxlitlash", ru: "Округление", en: "Rounding" },
  other: {
    uz: "Boshqa yo‘l: keyingi raqamga qarash. 0–4 bo‘lsa, kichigini olamiz, 5–9 bo‘lsa, kattasini.",
    ru: "Другой способ: посмотреть на следующую цифру. 0–4 — берём меньшее круглое число, 5–9 — большее.",
    en: "Another way: look at the next digit. 0–4 goes down, 5–9 goes up.",
  },
  gen(r) {
    const u = pick(r, [10, 100, 1000]);
    return { u, n: int(r, u === 1000 ? 1100 : 130, u === 1000 ? 98_000 : 9800) };
  },
  valid: (p) => p.n % p.u !== 0,
  answer: (p) => Math.floor(p.n / p.u + 0.5) * p.u,
  task: (p, l) => {
    const to = t(l, ROUND_TO[p.u]);
    return t(l, { uz: `${fmt(p.n)} sonini ${to} yaxlitla.`, ru: `Округли ${fmt(p.n)} ${to}.`, en: `Round ${fmt(p.n)} ${to}.` });
  },
  hint: (p, l) =>
    t(l, {
      uz: `Ikki yonidagi yaxlit sonlarni top. ${fmt(p.n)} qaysi biriga yaqinroq?`,
      ru: `Найди круглые числа слева и справа. К какому из них ${fmt(p.n)} ближе?`,
      en: `Find the round numbers on both sides. Which one is ${fmt(p.n)} closer to?`,
    }),
  question: (p, l) => {
    const next = Math.floor((p.n % p.u) / (p.u / 10));
    const w = PLACE_WORDS[Math.log10(p.u) - 1];
    const word = t(l, { uz: `${w.uz}lar`, ru: w.ru[2], en: w.en[1] });
    return {
      prompt: t(l, {
        uz: `${fmt(p.n)} sonining ${word} xonasida qaysi raqam turibdi?`,
        ru: `Какая цифра стоит в разряде ${word} у числа ${fmt(p.n)}?`,
        en: `Which digit is in the ${word} place of ${fmt(p.n)}?`,
      }),
      expect: next,
    };
  },
  together(p, l) {
    const lo = Math.floor(p.n / p.u) * p.u;
    const to = fmt(p.u);
    return [
      { prompt: t(l, { uz: `${to} talab sanaymiz. ${fmt(p.n)} dan oldin qaysi yaxlit son keladi?`, ru: `Считаем по ${to}. Какое круглое число стоит перед ${fmt(p.n)}?`, en: `Count in steps of ${to}. Which round number comes before ${fmt(p.n)}?` }), expect: lo },
      { prompt: t(l, { uz: "Keyin qaysi yaxlit son keladi?", ru: "А какое круглое число после него?", en: "And which round number comes after it?" }), expect: lo + p.u },
      {
        prompt: t(l, { uz: "Qaysi biriga yaqinroq? O‘rtada bo‘lsa, kattasini ol.", ru: "К какому из них ближе? Если ровно посередине, бери большее.", en: "Which one is closer? Exactly in the middle, take the bigger one." }),
        expect: round.answer(p),
        visual: round.own!(p, l),
      },
    ];
  },
  own(p) {
    const lo = Math.floor(p.n / p.u) * p.u;
    return { kind: "line", from: lo, to: lo + p.u, mark: p.n };
  },
  frames(p, l) {
    const lo = Math.floor(p.n / p.u) * p.u;
    const visual: Visual = { kind: "line", from: lo, to: lo + p.u, mark: p.n, ends: true };
    const half = (p.n - lo) * 2 === p.u;
    const res = fmt(round.answer(p));
    return [
      { text: round.task(p, l), visual: { ...visual, ends: false } as Visual },
      { text: t(l, { uz: `U ${fmt(lo)} va ${fmt(lo + p.u)} orasida turibdi.`, ru: `Оно стоит между ${fmt(lo)} и ${fmt(lo + p.u)}.`, en: `It is between ${fmt(lo)} and ${fmt(lo + p.u)}.` }), visual },
      {
        text: half
          ? t(l, { uz: `Aynan o‘rtada. Kattasini olamiz: ${fmt(p.n)}\u00a0≈\u00a0${res}.`, ru: `Ровно посередине. Берём большее: ${fmt(p.n)}\u00a0≈\u00a0${res}.`, en: `Exactly in the middle, so take the bigger one: ${fmt(p.n)}\u00a0≈\u00a0${res}.` })
          : t(l, { uz: `${res} yaqinroq. ${fmt(p.n)}\u00a0≈\u00a0${res}.`, ru: `Ближе ${res}. ${fmt(p.n)}\u00a0≈\u00a0${res}.`, en: `${res} is closer. ${fmt(p.n)}\u00a0≈\u00a0${res}.` }),
        visual,
      },
    ];
  },
};

// ---------- Factors and common multiples ----------

const factorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const FACTOR_NUMBERS = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 44, 45, 48, 50, 52, 54, 56, 60, 63, 64, 66, 70, 72, 75, 80];

/** a = the number, b = the hidden factor. */
const factor: TopicSpec<AB> = {
  topic: "factor",
  name: { uz: "Bo‘luvchilar", ru: "Делители числа", en: "Factors" },
  other: {
    uz: "Boshqa yo‘l: sonni 1, 2, 3, 4 … ga navbat bilan bo‘lib ko‘rish.",
    ru: "Другой способ: по очереди делить число на 1, 2, 3, 4 и дальше.",
    en: "Another way: divide the number by 1, 2, 3, 4 and so on.",
  },
  gen(r) {
    const a = pick(r, FACTOR_NUMBERS);
    return { a, b: pick(r, factorsOf(a).slice(1, -1)) };
  },
  valid: (p) => p.b * p.b !== p.a,
  answer: (p) => p.b,
  task(p, l) {
    const row = factorsOf(p.a).map((d) => (d === p.b ? "?" : d)).join(", ");
    return t(l, { uz: `${p.a} sonining bo‘luvchilari: ${row}. Qaysi biri yetishmayapti?`, ru: `Делители числа ${p.a}: ${row}. Какого не хватает?`, en: `The factors of ${p.a} are ${row}. Which one is missing?` });
  },
  hint: (p, l) =>
    t(l, {
      uz: `Bo‘luvchilar juft-juft yuradi: 1 × ${p.a} va hokazo. Jufti yo‘q sonni top.`,
      ru: `Делители ходят парами: 1 × ${p.a} и так далее. Найди число без пары.`,
      en: `Factors come in pairs: 1 × ${p.a} and so on. Find the number without a pair.`,
    }),
  question: (p, l) => ({ prompt: t(l, { uz: "Qaysi bo‘luvchining jufti yo‘q?", ru: "Какой делитель остался без пары?", en: "Which factor has no pair?" }), expect: p.a / p.b }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Qaysi bo‘luvchining jufti yo‘q?", ru: "Какой делитель остался без пары?", en: "Which factor has no pair?" }), expect: p.a / p.b },
    { prompt: t(l, { uz: `Uning juftini topamiz. ${p.a / p.b} × ? = ${p.a}`, ru: `Найдём ему пару. ${p.a / p.b} × ? = ${p.a}`, en: `Find its pair. ${p.a / p.b} × ? = ${p.a}` }), expect: p.b },
  ],
  own: (p) => ({ kind: "seq", items: factorsOf(p.a).map((d) => (d === p.b ? null : d)) }),
  frames(p, l) {
    const all = factorsOf(p.a);
    const ok = all.filter((d) => d * d <= p.a && d !== p.b && d !== p.a / p.b);
    return [
      { text: factor.task(p, l), visual: { kind: "seq", items: all.map((d) => (d === p.b ? null : d)) } },
      { text: `${t(l, { uz: "Juftlarni yig‘amiz.", ru: "Соберём пары.", en: "Make the pairs." })} ${ok.map((d) => `${d} × ${p.a / d} = ${p.a}`).join(", ")}` },
      { text: t(l, { uz: `${p.a / p.b} juftsiz qoldi. ${p.a / p.b} × ${p.b} = ${p.a}`, ru: `Без пары осталось ${p.a / p.b}. ${p.a / p.b} × ${p.b} = ${p.a}`, en: `${p.a / p.b} has no pair. ${p.a / p.b} × ${p.b} = ${p.a}` }), visual: { kind: "seq", items: all } },
    ];
  },
};

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

/** The first number in both rows of multiples; b is the bigger one, we count by it. */
const multiple: TopicSpec<AB> = {
  topic: "multiple",
  name: { uz: "Umumiy karrali", ru: "Общее кратное", en: "Common multiples" },
  other: {
    uz: "Boshqa yo‘l: ikkala qatorni yozib, birinchi bir xil sonni topish.",
    ru: "Другой способ: выписать оба ряда и найти первое одинаковое число.",
    en: "Another way: write both rows and find the first number they share.",
  },
  gen(r) {
    const a = int(r, 3, 11);
    return { a, b: int(r, a + 1, 12) };
  },
  valid: (p) => p.b > p.a && lcm(p.a, p.b) > 2 * p.b && lcm(p.a, p.b) <= 6 * p.b,
  answer: (p) => lcm(p.a, p.b),
  task: (p, l) =>
    t(l, {
      uz: `Qaysi eng kichik son ${p.a} ga ham, ${p.b} ga ham bo‘linadi?`,
      ru: `Какое самое маленькое число делится и на ${p.a}, и на ${p.b}?`,
      en: `What is the smallest number that both ${p.a} and ${p.b} divide into?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `${p.b} tadan sana. Har bir sonni tekshir: u ${p.a} ga bo‘linadimi?`,
      ru: `Считай по ${p.b}. Каждое число проверяй: делится ли оно на ${p.a}?`,
      en: `Count by ${p.b}. Check each number: does ${p.a} divide into it?`,
    }),
  question: (p, l) => ({ prompt: t(l, { uz: `${p.b} tadan sanaymiz. ${p.b} dan keyin qaysi son?`, ru: `Считаем по ${p.b}. Какое число после ${p.b}?`, en: `Count by ${p.b}. What comes after ${p.b}?` }), expect: 2 * p.b }),
  together: (p, l) =>
    Array.from({ length: lcm(p.a, p.b) / p.b - 1 }, (_, i) => {
      const cur = (i + 1) * p.b;
      return {
        prompt: `${i === 0 ? "" : `${t(l, { uz: `${cur} soni ${p.a} ga bo‘linmaydi. Davom etamiz.`, ru: `${cur} не делится на ${p.a}. Идём дальше.`, en: `${p.a} does not divide into ${cur}. Go on.` })} `}${cur} + ${p.b} = ?`,
        expect: cur + p.b,
      };
    }),
  own: (p) => ({ kind: "seq", items: [p.b, 2 * p.b, null], gap: `+${p.b}` }),
  frames(p, l) {
    const m = lcm(p.a, p.b);
    const row = Array.from({ length: m / p.b }, (_, i) => (i + 1) * p.b);
    return [
      { text: multiple.task(p, l), visual: { kind: "seq", items: [p.b, 2 * p.b, null], gap: `+${p.b}` } },
      { text: t(l, { uz: `${p.b} tadan sanaymiz: ${row.join(", ")}.`, ru: `Считаем по ${p.b}: ${row.join(", ")}.`, en: `Count by ${p.b}: ${row.join(", ")}.` }), visual: { kind: "seq", items: row, gap: `+${p.b}` } },
      { text: t(l, { uz: `${p.a} ga bo‘linadigan birinchi son — ${m}. ${m} : ${p.a} = ${m / p.a}`, ru: `Первое, которое делится на ${p.a}, — это ${m}. ${m} : ${p.a} = ${m / p.a}`, en: `The first one that ${p.a} divides into is ${m}. ${m} ÷ ${p.a} = ${m / p.a}` }) },
    ];
  },
};

// ---------- Bar models: "how many more?" and equal units ----------

interface Pair {
  a: number;
  b: number;
  A: Person;
  B: Person;
  item: Item;
}

const wordDiff: TopicSpec<Pair> = {
  topic: "wordDiff",
  name: { uz: "«Nechta ko‘p?» masalalari", ru: "Задачи «на сколько больше?»", en: "“How many more?” problems" },
  other: {
    uz: "Boshqa yo‘l: kichik sondan kattasigacha sanash. 28 dan 45 gacha: 2 ta, keyin yana 15 ta.",
    ru: "Другой способ: досчитать от меньшего до большего. От 28 до 45: ещё 2, потом ещё 15.",
    en: "Another way: count up from the smaller number. From 28 to 45: 2 more, then 15 more.",
  },
  gen(r, g) {
    const [A, B] = two(r, PEOPLE);
    if (g === 1) return { A, B, a: int(r, 9, 18), b: int(r, 3, 9), item: pick(r, ITEMS) };
    if (g === 2) return { A, B, a: int(r, 35, 95), b: int(r, 12, 60), item: pick(r, ITEMS) };
    return { A, B, a: int(r, 310, 980), b: int(r, 110, 700), item: pick(r, COLLECTIONS) };
  },
  valid: (p) => p.a - p.b >= 2 && p.a - p.b !== p.b,
  answer: (p) => p.a - p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz}da ${count(l, p.a, p.item)}, ${p.B.uz}da ${count(l, p.b, p.item)} bor. ${p.A.uz}da ${p.B.uz}dagidan nechta ko‘p?`,
      ru: `У ${p.A.ruGen} ${count(l, p.a, p.item)}, у ${p.B.ruGen} ${count(l, p.b, p.item)}. На сколько больше ${p.item.ru[2]} у ${p.A.ruGen}?`,
      en: `${p.A.en} has ${count(l, p.a, p.item)}. ${p.B.en} has ${count(l, p.b, p.item)}. How many more ${p.item.en[1]} does ${p.A.en} have?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Ikkita kesmani bir-birining ostiga chiz. Uzunining ortiqcha bo‘lagini top.",
      ru: "Нарисуй два отрезка друг под другом. Найди лишний кусочек у длинного.",
      en: "Draw two bars, one under the other. Find the extra piece of the longer one.",
    }),
  question: (_p, l) => ({ prompt: t(l, { uz: "Farqni topamiz. Qaysi amal kerak?", ru: "Ищем разницу. Какое действие нужно?", en: "We look for the difference. Which operation do we need?" }), expect: SUB, options: opOptions(l) }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Qaysi son katta?", ru: "Какое число больше?", en: "Which number is bigger?" }), expect: p.a },
    { prompt: t(l, { uz: "Qaysi son kichik?", ru: "Какое число меньше?", en: "Which number is smaller?" }), expect: p.b },
    { prompt: t(l, { uz: `Kattasidan kichigini ayiramiz. ${p.a} − ${p.b} = ?`, ru: `Из большего вычитаем меньшее. ${p.a} − ${p.b} = ?`, en: `Take the smaller from the bigger. ${p.a} − ${p.b} = ?` }), expect: p.a - p.b },
  ],
  bar: (p, l): BarSpec => ({ kind: "diff", a: p.a, b: p.b, nameA: p.A[l], nameB: p.B[l] }),
  own: (p, l) => ({ kind: "bar", spec: wordDiff.bar!(p, l) }),
  frames: (p, l) => {
    const visual = wordDiff.own!(p, l);
    return [
      { text: `${similarTask(l)}. ${wordDiff.task(p, l)}`, visual },
      { text: t(l, { uz: "Ortiqcha bo‘lak — bu farq. Uni topish uchun ayiramiz.", ru: "Лишний кусочек — это разница. Чтобы её найти, вычитаем.", en: "The extra piece is the difference. To find it, subtract." }), visual },
      { text: `${p.a} − ${p.b} = ${p.a - p.b}` },
    ];
  },
};

/** a = altogether, b = how many times more A has. One unit is what B has. */
const wordUnits: TopicSpec<Pair> = {
  topic: "wordUnits",
  name: { uz: "Teng bo‘laklar masalalari", ru: "Задачи на равные части", en: "Problems with equal units" },
  other: {
    uz: "Boshqa yo‘l: tekshirish. Ikkala sonni qo‘shsang, hammasi chiqishi kerak.",
    ru: "Другой способ: проверка. Сложи оба числа, и должно получиться всё вместе.",
    en: "Another way: check. Add both numbers and you should get the total.",
  },
  gen(r) {
    const [A, B] = two(r, PEOPLE);
    const b = int(r, 2, 6);
    return { A, B, b, a: int(r, 12, 90) * (b + 1), item: pick(r, COLLECTIONS) };
  },
  answer: (p) => p.a / (p.b + 1),
  task: (p, l) => {
    const times = ruPlural(p.b, ["раз", "раза", "раз"]);
    return t(l, {
      uz: `${p.A.uz} va ${p.B.uz}da birga ${count(l, p.a, p.item)} bor. ${p.A.uz}da ${p.B.uz}dagidan ${p.b} marta ko‘p. ${p.B.uz}da ${howMany(p.item)} bor?`,
      ru: `У ${p.A.ruGen} и ${p.B.ruGen} вместе ${count(l, p.a, p.item)}. У ${p.A.ruGen} в ${p.b} ${times} больше, чем у ${p.B.ruGen}. Сколько ${p.item.ru[2]} у ${p.B.ruGen}?`,
      en: `${p.A.en} and ${p.B.en} have ${count(l, p.a, p.item)} together. ${p.A.en} has ${p.b} times as many as ${p.B.en}. How many ${p.item.en[1]} does ${p.B.en} have?`,
    });
  },
  hint: (p, l) =>
    t(l, {
      uz: `Kesma chiz. ${p.B.uz}da bitta bo‘lak, ${p.A.uz}da shunday bo‘lakdan ${p.b} ta. Hammasi nechta bo‘lak?`,
      ru: `Нарисуй отрезки. У ${p.B.ruGen} один кусочек, у ${p.A.ruGen} таких кусочков ${p.b}. Сколько всего кусочков?`,
      en: `Draw bars. ${p.B.en} has one piece, ${p.A.en} has ${p.b} pieces of the same size. How many pieces are there altogether?`,
    }),
  question: (p, l) => ({ prompt: t(l, { uz: `Hammasi nechta teng bo‘lak? ${p.b} + 1 = ?`, ru: `Сколько всего равных кусочков? ${p.b} + 1 = ?`, en: `How many equal pieces are there? ${p.b} + 1 = ?` }), expect: p.b + 1 }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Hammasi nechta teng bo‘lak? ${p.b} + 1 = ?`, ru: `Сколько всего равных кусочков? ${p.b} + 1 = ?`, en: `How many equal pieces are there? ${p.b} + 1 = ?` }), expect: p.b + 1, visual: wordUnits.own!(p, l) },
    { prompt: t(l, { uz: `Bitta bo‘lak qancha? ${p.a} : ${p.b + 1} = ?`, ru: `Сколько в одном кусочке? ${p.a} : ${p.b + 1} = ?`, en: `How many are in one piece? ${p.a} ÷ ${p.b + 1} = ?` }), expect: p.a / (p.b + 1) },
  ],
  own: (p, l) => ({ kind: "bar", spec: { kind: "units", a: p.a, b: p.b, nameA: p.A[l], nameB: p.B[l] } }),
  frames(p, l): Frame[] {
    const visual = wordUnits.own!(p, l);
    const one = p.a / (p.b + 1);
    return [
      { text: `${similarTask(l)}. ${wordUnits.task(p, l)}`, visual },
      { text: t(l, { uz: `Hammasi ${p.b + 1} ta teng bo‘lak. ${p.b} + 1 = ${p.b + 1}`, ru: `Считаем равные кусочки. ${p.b} + 1 = ${p.b + 1}`, en: `Count the equal pieces. ${p.b} + 1 = ${p.b + 1}` }), visual },
      { text: t(l, { uz: `Bitta bo‘lakni topamiz. ${p.a} ${by(l)} ${p.b + 1} = ${one}`, ru: `Найдём один кусочек. ${p.a} ${by(l)} ${p.b + 1} = ${one}`, en: `Find one piece. ${p.a} ${by(l)} ${p.b + 1} = ${one}` }), visual },
      { text: `${answerWord(l)}: ${count(l, one, p.item)}.` },
    ];
  },
};

export const WHOLE_SPECS = { bonds, add3, addEasy, subEasy, place, pattern, evenOdd, groups, shareOut, divRem, mult22, round, factor, multiple, wordDiff, wordUnits };
