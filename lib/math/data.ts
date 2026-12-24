// Picture graphs, bar graphs, tables, line graphs and pie charts, one kind
// after another as in the Singapore programme.

import type { Lang, Visual } from "../types";
import { COLLECTIONS, count, fmt, ITEMS, PEOPLE, type Item, type Person, type Tr } from "../words";
import { answerWord, int, pick, t, two, type TopicSpec } from "./spec";

// ---------- Picture graph ----------

interface Picto {
  people: Person[];
  n: number[];
  item: Item;
  /** How many things one picture stands for. */
  each: number;
  /** Whom we ask about; in grade 1 how many more `a` has than `b`. */
  a: number;
  b: number;
}

const picto = (p: Picto, l: Lang): Visual => ({
  kind: "picto",
  emoji: p.item.emoji,
  each: p.each,
  rows: p.people.map((who, i) => ({ label: who[l], n: p.n[i] })),
});

const pictograph: TopicSpec<Picto> = {
  topic: "pictograph",
  name: { uz: "Rasmli diagramma", ru: "Графики-картинки", en: "Picture graphs" },
  other: {
    uz: "Boshqa yo‘l: rasmlarni juftlab solishtirish yoki guruhlab sanash.",
    ru: "Другой способ: сравнивать картинки парами или считать их группами.",
    en: "Another way: match the pictures in pairs or count them in groups.",
  },
  gen(r, g) {
    const i = int(r, 0, PEOPLE.length - 1);
    const people = [0, 1, 2].map((k) => PEOPLE[(i + k) % PEOPLE.length]);
    const [a, b] = two(r, [0, 1, 2]);
    return { people, a, b, item: pick(r, g === 1 ? ITEMS : COLLECTIONS), each: g === 1 ? 1 : pick(r, [2, 3, 4, 5, 10]), n: people.map(() => int(r, 2, 8)) };
  },
  valid: (p) => p.each > 1 || p.n[p.a] > p.n[p.b],
  answer: (p) => (p.each > 1 ? p.n[p.a] * p.each : p.n[p.a] - p.n[p.b]),
  task(p, l) {
    const [x, y] = [p.people[p.a], p.people[p.b]];
    if (p.each > 1)
      return t(l, {
        uz: `Bitta rasm — ${count(l, p.each, p.item)}. ${x.uz}da nechta ${p.item.uz} bor?`,
        ru: `Одна картинка — это ${count(l, p.each, p.item)}. Сколько ${p.item.ru[2]} у ${x.ruGen}?`,
        en: `One picture means ${count(l, p.each, p.item)}. How many ${p.item.en[1]} does ${x.en} have?`,
      });
    return t(l, {
      uz: `Diagrammaga qara. ${x.uz}da ${y.uz}dagidan nechta ko‘p ${p.item.uz} bor?`,
      ru: `Посмотри на картинки. На сколько ${p.item.ru[2]} у ${x.ruGen} больше, чем у ${y.ruGen}?`,
      en: `Look at the picture graph. How many more ${p.item.en[1]} does ${x.en} have than ${y.en}?`,
    });
  },
  hint: (p, l) =>
    p.each > 1
      ? t(l, { uz: "Rasmlarni sana. Keyin bitta rasm nechta narsani bildirishiga ko‘paytir.", ru: "Посчитай картинки. Потом умножь на то, сколько вещей значит одна картинка.", en: "Count the pictures. Then multiply by how many things one picture means." })
      : t(l, { uz: "Ikki qatorni solishtir. Jufti yo‘q rasmlarni sana.", ru: "Сравни два ряда. Посчитай картинки без пары.", en: "Compare the two rows. Count the pictures without a partner." }),
  question: (p, l) => pictograph.together(p, l)[0],
  together(p, l) {
    const rows = (who: Person) => t(l, { uz: `${who.uz} qatorida nechta rasm bor?`, ru: `Сколько картинок в ряду у ${who.ruGen}?`, en: `How many pictures are in ${who.en}'s row?` });
    const first = { prompt: rows(p.people[p.a]), expect: p.n[p.a] };
    if (p.each > 1) return [first, { prompt: `${p.n[p.a]} × ${p.each} = ?`, expect: p.n[p.a] * p.each }];
    return [first, { prompt: rows(p.people[p.b]), expect: p.n[p.b] }, { prompt: `${p.n[p.a]} − ${p.n[p.b]} = ?`, expect: p.n[p.a] - p.n[p.b] }];
  },
  figure: picto,
  frames(p, l) {
    const v = picto(p, l);
    const res = pictograph.answer(p);
    const row = (i: number) => t(l, { uz: `${p.people[i].uz} qatorida rasmlar: ${p.n[i]}.`, ru: `В ряду у ${p.people[i].ruGen} картинок: ${p.n[i]}.`, en: `Pictures in ${p.people[i].en}'s row: ${p.n[i]}.` });
    if (p.each > 1)
      return [
        { text: t(l, { uz: `Bitta rasm — ${count(l, p.each, p.item)}.`, ru: `Одна картинка — это ${count(l, p.each, p.item)}.`, en: `One picture means ${count(l, p.each, p.item)}.` }), visual: v },
        { text: row(p.a), visual: v },
        { text: `${t(l, { uz: "Ko‘paytiramiz.", ru: "Умножаем.", en: "Multiply." })} ${p.n[p.a]} × ${p.each} = ${res}`, visual: v },
      ];
    return [
      { text: row(p.a), visual: v },
      { text: row(p.b), visual: v },
      { text: `${t(l, { uz: "Farqini topamiz.", ru: "Находим разницу.", en: "Find the difference." })} ${p.n[p.a]} − ${p.n[p.b]} = ${res}`, visual: v },
    ];
  },
};

// ---------- Bar graph and line graph: read two values, find the difference ----------

interface Chart {
  /** Heights in steps of the scale. */
  n: number[];
  step: number;
  a: number;
  b: number;
}

const DAYS: { short: Tr; on: Tr; than: Tr }[] = [
  { short: { uz: "Du", ru: "Пн", en: "Mon" }, on: { uz: "Dushanba", ru: "в понедельник", en: "on Monday" }, than: { uz: "dushanba", ru: "в понедельник", en: "on Monday" } },
  { short: { uz: "Se", ru: "Вт", en: "Tue" }, on: { uz: "Seshanba", ru: "во вторник", en: "on Tuesday" }, than: { uz: "seshanba", ru: "во вторник", en: "on Tuesday" } },
  { short: { uz: "Ch", ru: "Ср", en: "Wed" }, on: { uz: "Chorshanba", ru: "в среду", en: "on Wednesday" }, than: { uz: "chorshanba", ru: "в среду", en: "on Wednesday" } },
  { short: { uz: "Pa", ru: "Чт", en: "Thu" }, on: { uz: "Payshanba", ru: "в четверг", en: "on Thursday" }, than: { uz: "payshanba", ru: "в четверг", en: "on Thursday" } },
  { short: { uz: "Ju", ru: "Пт", en: "Fri" }, on: { uz: "Juma", ru: "в пятницу", en: "on Friday" }, than: { uz: "juma", ru: "в пятницу", en: "on Friday" } },
];

function readTwo(
  topic: "barGraph" | "lineGraph",
  words: { name: Tr; other: Tr; task(p: Chart, l: Lang): string; value(i: number, l: Lang): string },
  gen: TopicSpec<Chart>["gen"],
): TopicSpec<Chart> {
  const val = (p: Chart, i: number) => p.n[i] * p.step;
  const pic = (p: Chart, l: Lang, mark: number[] = []): Visual => ({
    kind: "chart",
    type: topic === "barGraph" ? "bar" : "line",
    labels: p.n.map((_, i) => (topic === "barGraph" ? t(l, DAYS[i].short) : `${i + 1}`)),
    values: p.n.map((_, i) => val(p, i)),
    step: p.step,
    mark,
  });
  const spec: TopicSpec<Chart> = {
    topic,
    name: words.name,
    other: words.other,
    gen,
    valid: (p) => p.n[p.a] > p.n[p.b],
    answer: (p) => val(p, p.a) - val(p, p.b),
    task: words.task,
    hint: (_p, l) => t(l, { uz: "Ikkala qiymatni chapdagi shkaladan o‘qi. Keyin kattasidan kichigini ayir.", ru: "Найди оба значения по шкале слева. Потом из большего вычти меньшее.", en: "Read both values on the scale on the left. Then take the smaller from the bigger." }),
    question: (p, l) => spec.together(p, l)[0],
    together: (p, l) => [
      { prompt: words.value(p.a, l), expect: val(p, p.a) },
      { prompt: words.value(p.b, l), expect: val(p, p.b) },
      { prompt: `${fmt(val(p, p.a))} − ${fmt(val(p, p.b))} = ?`, expect: val(p, p.a) - val(p, p.b) },
    ],
    figure: (p, l) => pic(p, l),
    frames: (p, l) => [
      { text: `${words.value(p.a, l)} ${val(p, p.a)}.`, visual: pic(p, l, [p.a]) },
      { text: `${words.value(p.b, l)} ${val(p, p.b)}.`, visual: pic(p, l, [p.b]) },
      { text: `${t(l, { uz: "Farqini topamiz.", ru: "Находим разницу.", en: "Find the difference." })} ${val(p, p.a)} − ${val(p, p.b)} = ${val(p, p.a) - val(p, p.b)}`, visual: pic(p, l, [p.a, p.b]) },
    ],
  };
  return spec;
}

const barGraph = readTwo(
  "barGraph",
  {
    name: { uz: "Ustunli diagramma", ru: "Столбчатые диаграммы", en: "Bar graphs" },
    other: {
      uz: "Boshqa yo‘l: ikki ustun orasidagi bo‘linmalarni sanab, bitta bo‘linma qiymatiga ko‘paytirish.",
      ru: "Другой способ: посчитать, на сколько делений один столбик выше, и умножить на цену деления.",
      en: "Another way: count how many steps higher one bar is and multiply by the size of a step.",
    },
    task: (p, l) =>
      t(l, {
        uz: `Diagrammada kutubxonadan olingan kitoblar. ${DAYS[p.a].on.uz} kuni ${DAYS[p.b].than.uz} kunidan nechta ko‘p kitob olingan?`,
        ru: `На диаграмме книги, которые взяли в библиотеке. На сколько книг больше взяли ${DAYS[p.a].on.ru}, чем ${DAYS[p.b].than.ru}?`,
        en: `The graph shows books taken from the library. How many more books were taken ${DAYS[p.a].on.en} than ${DAYS[p.b].than.en}?`,
      }),
    value: (i, l) => t(l, { uz: `${DAYS[i].on.uz} kuni nechta kitob?`, ru: `Сколько книг ${DAYS[i].on.ru}?`, en: `How many books ${DAYS[i].on.en}?` }),
  },
  (r) => {
    const [a, b] = two(r, [0, 1, 2, 3, 4]);
    return { a, b, step: pick(r, [2, 5, 10, 20, 50]), n: DAYS.map(() => int(r, 1, 8)) };
  },
);

const ruWeek = (i: number) => `${i + 1}-й`;

const lineGraph = readTwo(
  "lineGraph",
  {
    name: { uz: "Chiziqli grafik", ru: "Линейные графики", en: "Line graphs" },
    other: {
      uz: "Boshqa yo‘l: har haftadagi o‘sishni alohida topib, qo‘shish.",
      ru: "Другой способ: найти рост за каждую неделю отдельно и сложить.",
      en: "Another way: find how much it grew each week and add.",
    },
    task: (p, l) =>
      t(l, {
        uz: `Grafikda o‘simlikning bo‘yi (sm). U ${p.b + 1}-haftadan ${p.a + 1}-haftagacha necha santimetr o‘sdi?`,
        ru: `На графике высота растения в сантиметрах. На сколько сантиметров оно выросло от ${ruWeek(p.b)} недели до ${ruWeek(p.a)}?`,
        en: `The graph shows the height of a plant in centimetres. How many centimetres did it grow from week ${p.b + 1} to week ${p.a + 1}?`,
      }),
    value: (i, l) => t(l, { uz: `${i + 1}-haftada bo‘yi necha santimetr?`, ru: `Сколько сантиметров было на ${ruWeek(i)} неделе?`, en: `How many centimetres was it in week ${i + 1}?` }),
  },
  (r) => {
    // A plant only grows.
    const n = [int(r, 1, 2)];
    while (n.length < 5) n.push(n[n.length - 1] + int(r, 0, 2));
    const b = int(r, 0, 3);
    return { n, b, a: int(r, b + 1, 4), step: pick(r, [3, 4, 5, 10, 20]) };
  },
);

// ---------- Table with a gap ----------

interface Cells {
  /** Boys and girls in three classes. */
  boys: number[];
  girls: number[];
  col: number;
  ask: "boys" | "girls";
}

/** With a hyphen that never breaks: 4‑A stays on one line. */
const klass = (l: Lang, i: number) => (l === "ru" ? `4\u2011${"АБВ"[i]}` : `4\u2011${"ABC"[i]}`);
const grid = (p: Cells, l: Lang, solved = false): Visual => {
  const row = (label: Tr, xs: number[], key: Cells["ask"] | "all") => [t(l, label), ...xs.map((n, i) => (key === p.ask && i === p.col && !solved ? "?" : `${n}`))];
  return {
    kind: "table",
    head: ["", ...p.boys.map((_, i) => klass(l, i))],
    rows: [
      row({ uz: "O‘g‘il bolalar", ru: "Мальчики", en: "Boys" }, p.boys, "boys"),
      row({ uz: "Qizlar", ru: "Девочки", en: "Girls" }, p.girls, "girls"),
      row({ uz: "Hammasi", ru: "Всего", en: "Total" }, p.boys.map((n, i) => n + p.girls[i]), "all"),
    ],
  };
};

const table: TopicSpec<Cells> = {
  topic: "table",
  name: { uz: "Jadvallar", ru: "Таблицы", en: "Tables" },
  other: {
    uz: "Boshqa yo‘l: topgan soningni jadvalga qo‘yib, ustunni qo‘shib tekshirish.",
    ru: "Другой способ: проверка. Поставь число в таблицу и сложи столбец.",
    en: "Another way: check. Put your number into the table and add the column.",
  },
  gen: (r) => ({ boys: [0, 1, 2].map(() => int(r, 9, 24)), girls: [0, 1, 2].map(() => int(r, 9, 24)), col: int(r, 0, 2), ask: r() < 0.5 ? "boys" : "girls" }),
  // The same number elsewhere in the table would give the answer away.
  valid: (p) => !visible(p).includes(p[p.ask][p.col]),
  answer: (p) => p[p.ask][p.col],
  task: (p, l) =>
    t(l, {
      uz: `Jadvalga qara. ${klass(l, p.col)} sinfida nechta ${p.ask === "boys" ? "o‘g‘il bola" : "qiz"} bor?`,
      ru: `Посмотри на таблицу. Сколько ${p.ask === "boys" ? "мальчиков" : "девочек"} в ${klass(l, p.col)} классе?`,
      en: `Look at the table. How many ${p.ask} are there in class ${klass(l, p.col)}?`,
    }),
  hint: (_p, l) => t(l, { uz: "Kerakli ustunni top. Hammasidan ma’lum sonni ayir.", ru: "Найди нужный столбец. Из «всего» вычти то, что известно.", en: "Find the right column. Take the number you know from the total." }),
  question: (p, l) => table.together(p, l)[0],
  together(p, l) {
    const known = (p.ask === "boys" ? p.girls : p.boys)[p.col];
    const all = p.boys[p.col] + p.girls[p.col];
    return [
      { prompt: t(l, { uz: `${klass(l, p.col)} sinfida hammasi nechta o‘quvchi?`, ru: `Сколько всего учеников в ${klass(l, p.col)} классе?`, en: `How many pupils are in class ${klass(l, p.col)} altogether?` }), expect: all },
      { prompt: `${all} − ${known} = ?`, expect: all - known },
    ];
  },
  figure: (p, l) => grid(p, l),
  frames(p, l) {
    const known = (p.ask === "boys" ? p.girls : p.boys)[p.col];
    const all = p.boys[p.col] + p.girls[p.col];
    return [
      { text: t(l, { uz: `${klass(l, p.col)} ustunini topamiz.`, ru: `Находим столбец ${klass(l, p.col)}.`, en: `Find the column ${klass(l, p.col)}.` }), visual: grid(p, l) },
      { text: t(l, { uz: `Hammasi — ${all}, ma’lum bo‘lgani — ${known}.`, ru: `Всего ${all}, а известно ${known}.`, en: `The total is ${all} and we know ${known}.` }), visual: grid(p, l) },
      { text: `${t(l, { uz: "Ayiramiz.", ru: "Вычитаем.", en: "Subtract." })} ${all} − ${known} = ${all - known}`, visual: grid(p, l, true) },
    ];
  },
};

const visible = (p: Cells) => [...p.boys.map((n, i) => n + p.girls[i]), ...p.boys.filter((_, i) => p.ask !== "boys" || i !== p.col), ...p.girls.filter((_, i) => p.ask !== "girls" || i !== p.col)];

// ---------- Pie chart ----------

const HOBBIES: { name: Tr; like: Tr }[] = [
  { name: { uz: "futbol", ru: "футбол", en: "football" }, like: { uz: "futbolni", ru: "футбол", en: "football" } },
  { name: { uz: "shaxmat", ru: "шахматы", en: "chess" }, like: { uz: "shaxmatni", ru: "шахматы", en: "chess" } },
  { name: { uz: "rasm", ru: "рисование", en: "drawing" }, like: { uz: "rasm chizishni", ru: "рисование", en: "drawing" } },
  { name: { uz: "raqs", ru: "танцы", en: "dancing" }, like: { uz: "raqsni", ru: "танцы", en: "dancing" } },
];

/** Slices as [top, bottom]; each row makes a whole. */
const PIES: [number, number][][] = [
  [[1, 2], [1, 4], [1, 4]],
  [[1, 2], [1, 4], [1, 8], [1, 8]],
  [[1, 2], [1, 3], [1, 6]],
  [[3, 8], [1, 4], [3, 8]],
  [[1, 3], [1, 4], [1, 4], [1, 6]],
  [[2, 5], [3, 10], [3, 10]],
];

interface Pie {
  pie: number;
  /** Turns the names round, so football is not always first. */
  shift: number;
  ask: number;
  total: number;
}

const hobby = (p: Pie, i: number) => HOBBIES[(i + p.shift) % HOBBIES.length];
const pieOf = (p: Pie, l: Lang, mark?: number): Visual => ({ kind: "pie", parts: PIES[p.pie].map(([a, b], i) => ({ label: t(l, hobby(p, i).name), a, b })), mark });

const pieChart: TopicSpec<Pie> = {
  topic: "pieChart",
  name: { uz: "Doiraviy diagramma", ru: "Круговые диаграммы", en: "Pie charts" },
  other: {
    uz: "Boshqa yo‘l: boshqa bo‘laklarni topib, hammasidan ayirish.",
    ru: "Другой способ: найти остальные части и вычесть их из всего.",
    en: "Another way: find the other parts and take them away from the total.",
  },
  gen(r) {
    const pie = int(r, 0, PIES.length - 1);
    const unit = [4, 8, 6, 8, 12, 10][pie];
    return { pie, shift: int(r, 0, 3), ask: int(r, 0, PIES[pie].length - 1), total: unit * int(r, 3, 12) };
  },
  answer: (p) => (p.total / PIES[p.pie][p.ask][1]) * PIES[p.pie][p.ask][0],
  task: (p, l) =>
    t(l, {
      uz: `So‘rovda ${p.total} ta o‘quvchi qatnashdi. Nechta o‘quvchi ${hobby(p, p.ask).like.uz} tanladi?`,
      ru: `Спросили учеников, всего ${p.total}. Сколько из них выбрали ${hobby(p, p.ask).like.ru}?`,
      en: `${p.total} pupils were asked. How many of them chose ${hobby(p, p.ask).like.en}?`,
    }),
  hint: (_p, l) => t(l, { uz: "Butun doira — hamma o‘quvchi. Kerakli bo‘lak uning qaysi qismi ekanini top.", ru: "Весь круг — это все ученики. Найди, какую часть круга занимает нужный кусок.", en: "The whole circle is all the pupils. Find what part of it the slice is." }),
  question: (p, l) => pieChart.together(p, l)[0],
  together(p, l) {
    const [a, b] = PIES[p.pie][p.ask];
    const div = l === "en" ? "÷" : ":";
    const steps = [{ prompt: t(l, { uz: "Kerakli bo‘lakdagi kasrning pastdagi soni qaysi?", ru: "Какое нижнее число у дроби на нужном куске?", en: "What is the bottom number of the fraction on this slice?" }), expect: b }, { prompt: `${p.total} ${div} ${b} = ?`, expect: p.total / b }];
    if (a > 1) steps.push({ prompt: `${p.total / b} × ${a} = ?`, expect: (p.total / b) * a });
    return steps;
  },
  figure: (p, l) => pieOf(p, l),
  frames(p, l) {
    const [a, b] = PIES[p.pie][p.ask];
    const div = l === "en" ? "÷" : ":";
    const v = pieOf(p, l, p.ask);
    return [
      { text: pieChart.task(p, l), visual: v },
      { text: t(l, { uz: `Bu bo‘lak — doiraning ${a}/${b} qismi.`, ru: `Этот кусок — ${a}/${b} круга.`, en: `This slice is ${a}/${b} of the circle.` }), visual: v },
      { text: `${t(l, { uz: "Hammasini bo‘lamiz.", ru: "Делим всех.", en: "Divide them all." })} ${p.total} ${div} ${b} = ${p.total / b}`, visual: v },
      ...(a > 1 ? [{ text: `${t(l, { uz: "Bunday qismlarni olamiz.", ru: "Берём столько таких частей.", en: "Take that many parts." })} ${p.total / b} × ${a} = ${(p.total / b) * a}`, visual: v }] : []),
      { text: `${answerWord(l)}: ${pieChart.answer(p)}.` },
    ];
  },
};

export const DATA_SPECS = { pictograph, barGraph, table, lineGraph, pieChart };
