// Money and measuring in the order of the Singapore programme. Money is in
// so‘m: thousands in grade 1 (small numbers), coins in grade 2, change in grade 3.

import { count, fmt, GOODS, MONEY, type Item, type Tr } from "../words";
import type { Lang, Visual } from "../types";
import { answerWord, int, pick, t, two, type TopicSpec } from "./spec";

// ---------- Which place in the row? ----------

const ANIMALS: { emoji: string; name: Tr }[] = [
  { emoji: "🐱", name: { uz: "mushuk", ru: "кошка", en: "cat" } },
  { emoji: "🐶", name: { uz: "it", ru: "собака", en: "dog" } },
  { emoji: "🐰", name: { uz: "quyon", ru: "заяц", en: "rabbit" } },
  { emoji: "🦊", name: { uz: "tulki", ru: "лиса", en: "fox" } },
  { emoji: "🐻", name: { uz: "ayiq", ru: "медведь", en: "bear" } },
  { emoji: "🐑", name: { uz: "qo‘y", ru: "овца", en: "sheep" } },
  { emoji: "🐮", name: { uz: "sigir", ru: "корова", en: "cow" } },
  { emoji: "🐴", name: { uz: "ot", ru: "лошадь", en: "horse" } },
  { emoji: "🐔", name: { uz: "tovuq", ru: "курица", en: "hen" } },
];

interface Row {
  /** Indexes of ANIMALS, left to right. */
  row: number[];
  /** Which of them we ask about, from the left. */
  at: number;
  fromRight: boolean;
}

const placeOf = (p: Row) => (p.fromRight ? p.row.length - p.at : p.at + 1);
const queue = (p: Row, mark = false): Visual => ({ kind: "queue", items: p.row.map((i) => ANIMALS[i].emoji), from: p.fromRight ? "right" : "left", mark: mark ? p.at : undefined });
const side = (p: Row, l: Lang) => t(l, p.fromRight ? { uz: "O‘ngdan", ru: "справа", en: "right" } : { uz: "Chapdan", ru: "слева", en: "left" });

const ordinal: TopicSpec<Row> = {
  topic: "ordinal",
  name: { uz: "Nechanchi o‘rinda?", ru: "Который по счёту?", en: "Which place in the row?" },
  other: {
    uz: "Boshqa yo‘l: barmoq bilan ko‘rsatib sana: birinchi, ikkinchi, uchinchi…",
    ru: "Другой способ: показывай пальцем и считай: первый, второй, третий…",
    en: "Another way: point and count: first, second, third…",
  },
  gen(r) {
    const row = ANIMALS.map((_, i) => i).sort(() => r() - 0.5).slice(0, int(r, 6, 9));
    return { row, at: int(r, 1, row.length - 2), fromRight: r() < 0.5 };
  },
  answer: placeOf,
  task(p, l) {
    const who = t(l, ANIMALS[p.row[p.at]].name);
    return t(l, {
      uz: `${side(p, l)} sanaymiz. Nechanchi o‘rinda ${who} turibdi?`,
      ru: `Считаем ${side(p, l)}. На каком месте ${who}?`,
      en: `Count from the ${side(p, l)}. In which place is the ${who}?`,
    });
  },
  hint: (p, l) =>
    t(l, {
      uz: "Strelka turgan tomondan boshla. Har bir hayvonga bitta son.",
      ru: "Начни с той стороны, где стрелка. На каждого зверя одно число.",
      en: "Start from the side with the arrow. One number for each animal.",
    }),
  question: (p, l) => ordinal.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Undan oldin nechta hayvon bor?", ru: "Сколько зверей стоит раньше?", en: "How many animals come before it?" }), expect: placeOf(p) - 1 },
    { prompt: t(l, { uz: "Endi uning o‘zini ham sana. Nechanchi o‘rin?", ru: "Теперь прибавь ещё одного. Какое это место?", en: "Now count it too. Which place is it?" }), expect: placeOf(p) },
  ],
  figure: (p) => queue(p),
  frames(p, l) {
    const n = placeOf(p);
    const who = t(l, ANIMALS[p.row[p.at]].name);
    return [
      { text: t(l, { uz: `${side(p, l)} sanaymiz. Izlayotganimiz — ${who}.`, ru: `Считаем ${side(p, l)}. Ищем, где ${who}.`, en: `We count from the ${side(p, l)} and look for the ${who}.` }), visual: queue(p, true) },
      { text: t(l, { uz: `Undan oldin turganlar soni: ${n - 1}.`, ru: `До нужного места зверей: ${n - 1}.`, en: `Animals before it: ${n - 1}.` }), visual: queue(p, true) },
      { text: t(l, { uz: `Keyingi son — uning o‘rni: ${n}.`, ru: `Следующее число и есть место: ${n}.`, en: `The next number is its place: ${n}.` }), visual: queue(p, true) },
    ];
  },
};

// ---------- How much money? ----------

interface Cash {
  /** Biggest first. */
  notes: number[];
  /** Notes in thousands (grade 1) or coins in so‘m (grade 2). */
  thousands: boolean;
}

const cash = (p: Cash, l: Lang, upTo = p.notes.length): Visual => ({
  kind: "money",
  coins: !p.thousands,
  items: p.notes.slice(0, upTo).map((n) => (p.thousands ? `${n} ${t(l, { uz: "ming", ru: "тыс.", en: "thou." })}` : fmt(n))),
});

const money: TopicSpec<Cash> = {
  topic: "money",
  name: { uz: "Pul sanash", ru: "Считаем деньги", en: "Counting money" },
  other: {
    uz: "Boshqa yo‘l: avval yaxlit son beradigan pullarni juftla.",
    ru: "Другой способ: сначала сложи те, что вместе дают круглое число.",
    en: "Another way: first add the ones that make a round number.",
  },
  gen(r, g) {
    const kinds = g === 1 ? [1, 2, 5, 10, 20, 50] : [50, 100, 200, 500];
    return { thousands: g === 1, notes: Array.from({ length: g === 1 ? 3 : 4 }, () => pick(r, kinds)).sort((a, b) => b - a) };
  },
  valid: (p) => sum(p.notes) <= (p.thousands ? 100 : 1000) && new Set(p.notes).size > 1,
  answer: (p) => sum(p.notes),
  task: (p, l) =>
    p.thousands
      ? t(l, { uz: "Hammasi necha ming so‘m?", ru: "Сколько здесь всего тысяч сумов?", en: "How many thousand so‘m are there altogether?" })
      : t(l, { uz: "Tangalar hammasi necha so‘m?", ru: "Сколько здесь всего сумов?", en: "How many so‘m do the coins make altogether?" }),
  hint: (_p, l) => t(l, { uz: "Eng kattasidan boshla va bittadan qo‘shib bor.", ru: "Начни с самых больших и прибавляй по одной.", en: "Start with the biggest and add one at a time." }),
  question: (p, l) => money.together(p, l)[0],
  together: (p) => running(p.notes).map((s) => ({ prompt: `${s.before} + ${s.add} = ?`, expect: s.after })),
  figure: (p, l) => cash(p, l),
  frames: (p, l) => [
    { text: t(l, { uz: `Eng kattasidan boshlaymiz: ${p.notes[0]}.`, ru: `Начинаем с самой большой: ${p.notes[0]}.`, en: `Start with the biggest: ${p.notes[0]}.` }), visual: cash(p, l, 1) },
    ...running(p.notes).map((s, i) => ({
      text: `${t(l, { uz: "Keyingisini qo‘shamiz.", ru: "Прибавляем следующую.", en: "Add the next one." })} ${s.before} + ${s.add} = ${s.after}`,
      visual: cash(p, l, i + 2),
    })),
  ],
};

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const running = (xs: number[]) => xs.slice(1).map((add, i) => ({ before: sum(xs.slice(0, i + 1)), add, after: sum(xs.slice(0, i + 2)) }));

// ---------- How much change? ----------

interface Buy {
  a: number;
  b: number;
  /** The note we pay with. */
  note: number;
  x: Item;
  y: Item;
}

const purchase = (p: Buy, ask = true): Visual => ({ kind: "bond", whole: p.note, parts: [p.a, p.b, ask ? null : p.note - p.a - p.b] });

const change: TopicSpec<Buy> = {
  topic: "change",
  name: { uz: "Qaytim", ru: "Сдача", en: "Change" },
  other: {
    uz: "Boshqa yo‘l: puldan narxlarni birma-bir ayirish.",
    ru: "Другой способ: вычитать цены из денег по одной.",
    en: "Another way: take the prices away from the money one by one.",
  },
  gen(r) {
    const [x, y] = two(r, GOODS);
    return { x, y, a: int(r, 8, 58) * 100, b: int(r, 8, 58) * 100, note: pick(r, [5000, 10_000]) };
  },
  valid: (p) => p.a !== p.b && p.a + p.b < p.note && p.a + p.b > p.note - 5000,
  answer: (p) => p.note - p.a - p.b,
  task: (p, l) =>
    t(l, {
      uz: `Bitta ${p.x.uz} — ${count(l, p.a, MONEY)}, bitta ${p.y.uz} — ${count(l, p.b, MONEY)}. Ikkalasini olib, ${count(l, p.note, MONEY)} berdik. Qaytim necha so‘m?`,
      ru: `${cap(p.x.ru[0])} — ${count(l, p.a, MONEY)}, ${p.y.ru[0]} — ${count(l, p.b, MONEY)}. Покупаем то и другое, даём ${count(l, p.note, MONEY)}. Сколько сумов сдачи?`,
      en: `One ${p.x.en[0]} costs ${count(l, p.a, MONEY)} and one ${p.y.en[0]} costs ${count(l, p.b, MONEY)}. We buy both and pay ${count(l, p.note, MONEY)}. How much change do we get?`,
    }),
  hint: (_p, l) => t(l, { uz: "Avval ikkala narxni qo‘sh. Keyin bergan puldan ayir.", ru: "Сначала сложи обе цены. Потом вычти их из денег, которые дали.", en: "First add both prices. Then take them away from the money we paid." }),
  question: (p, l) => change.together(p, l)[0],
  together: (p, l) => [
    { prompt: `${t(l, { uz: "Ikkalasi necha so‘m?", ru: "Сколько стоит всё вместе?", en: "How much do both cost?" })} ${fmt(p.a)} + ${fmt(p.b)} = ?`, expect: p.a + p.b },
    { prompt: `${t(l, { uz: "Qaytim qancha?", ru: "Сколько сдачи?", en: "How much change?" })} ${fmt(p.note)} − ${fmt(p.a + p.b)} = ?`, expect: p.note - p.a - p.b },
  ],
  own: (p) => purchase(p),
  frames: (p, l) => [
    { text: change.task(p, l), visual: purchase(p) },
    { text: `${t(l, { uz: "Ikkala narxni qo‘shamiz.", ru: "Складываем цены.", en: "Add the prices." })} ${fmt(p.a)} + ${fmt(p.b)} = ${fmt(p.a + p.b)}`, visual: purchase(p) },
    { text: `${t(l, { uz: "Bergan puldan ayiramiz.", ru: "Вычитаем из денег, которые дали.", en: "Take it away from what we paid." })} ${fmt(p.note)} − ${fmt(p.a + p.b)} = ${fmt(p.note - p.a - p.b)}`, visual: purchase(p, false) },
    { text: `${answerWord(l)}: ${count(l, p.note - p.a - p.b, MONEY)}.` },
  ],
};

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------- How long is the pencil? ----------

interface Span {
  from: number;
  to: number;
}

const ruler = (p: Span): Visual => ({ kind: "ruler", from: p.from, to: p.to, max: 15 });

const length: TopicSpec<Span> = {
  topic: "length",
  name: { uz: "Uzunlikni o‘lchash", ru: "Измеряем длину", en: "Measuring length" },
  other: {
    uz: "Boshqa yo‘l: qalam ostidagi santimetrlarni bittalab sanash.",
    ru: "Другой способ: посчитать по одному сантиметры под карандашом.",
    en: "Another way: count the centimetres under the pencil one by one.",
  },
  gen(r) {
    const from = int(r, 0, 5);
    return { from, to: from + int(r, 3, 15 - from) };
  },
  answer: (p) => p.to - p.from,
  task: (_p, l) => t(l, { uz: "Qalamning uzunligi necha santimetr?", ru: "Сколько сантиметров длина карандаша?", en: "How many centimetres long is the pencil?" }),
  hint: (_p, l) =>
    t(l, {
      uz: "Qalam qaysi sondan boshlanib, qaysi sonda tugashiga qara. U noldan boshlanmasligi mumkin.",
      ru: "Посмотри, у какого числа карандаш начинается и у какого кончается. Начало бывает не у нуля.",
      en: "Look at the number where the pencil starts and where it ends. It may not start at zero.",
    }),
  question: (p, l) => length.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Qalam qaysi sondan boshlanadi?", ru: "У какого числа карандаш начинается?", en: "At which number does the pencil start?" }), expect: p.from },
    { prompt: t(l, { uz: "Qaysi sonda tugaydi?", ru: "У какого числа он кончается?", en: "At which number does it end?" }), expect: p.to },
    { prompt: t(l, { uz: `Uzunlik — oxiridan boshini ayiramiz. ${p.to} − ${p.from} = ?`, ru: `Длина: от конца отнимаем начало. ${p.to} − ${p.from} = ?`, en: `The length is the end take away the start. ${p.to} − ${p.from} = ?` }), expect: p.to - p.from },
  ],
  figure: ruler,
  frames: (p, l) => [
    { text: t(l, { uz: `Qalamning boshi — ${p.from} da.`, ru: `Начало карандаша у числа ${p.from}.`, en: `The pencil starts at ${p.from}.` }), visual: ruler(p) },
    { text: t(l, { uz: `Uning oxiri — ${p.to} da.`, ru: `Конец у числа ${p.to}.`, en: `It ends at ${p.to}.` }), visual: ruler(p) },
    { text: `${t(l, { uz: "Oxiridan boshini ayiramiz.", ru: "От конца отнимаем начало.", en: "Take the start away from the end." })} ${p.to} − ${p.from} = ${p.to - p.from}`, visual: ruler(p) },
  ],
};

// ---------- What do the scales show? ----------

interface Gauge {
  shape: "dial" | "jug";
  max: number;
  major: number;
  minor: number;
  value: number;
}

const gauge = (p: Gauge): Visual => ({ kind: "gauge", ...p });
const unitOf = (p: Gauge, l: Lang) => t(l, p.shape === "dial" ? { uz: "gramm", ru: "граммов", en: "grams" } : { uz: "millilitr", ru: "миллилитров", en: "millilitres" });
const passed = (p: Gauge) => Math.floor(p.value / p.major) * p.major;

const scale: TopicSpec<Gauge> = {
  topic: "scale",
  name: { uz: "Tarozi va o‘lchov idishi", ru: "Весы и мерный стакан", en: "Scales and measuring jugs" },
  other: {
    uz: "Boshqa yo‘l: keyingi yozilgan sondan orqaga sanash.",
    ru: "Другой способ: считать назад от следующего подписанного числа.",
    en: "Another way: count back from the next number on the scale.",
  },
  gen(r, g) {
    const [max, major, minor] = pick(r, g === 2 ? [[1000, 100, 50], [1000, 100, 20], [500, 100, 50], [500, 100, 20], [500, 100, 10]] : [[1000, 200, 50], [1000, 200, 100], [1000, 200, 40], [500, 100, 25], [2000, 500, 100], [2000, 500, 50]]);
    return { shape: g === 2 ? "dial" : "jug", max, major, minor, value: int(r, major / minor + 1, max / minor - 1) * minor };
  },
  valid: (p) => p.value % p.major !== 0,
  answer: (p) => p.value,
  task: (p, l) =>
    p.shape === "dial"
      ? t(l, { uz: "Tarozi necha grammni ko‘rsatyapti?", ru: "Сколько граммов показывают весы?", en: "How many grams do the scales show?" })
      : t(l, { uz: "Idishda necha millilitr suv bor?", ru: "Сколько миллилитров воды в стакане?", en: "How many millilitres of water are in the jug?" }),
  hint: (_p, l) =>
    t(l, {
      uz: "Avval kichik bo‘linma qancha ekanini top. Keyin yozilgan sondan sana.",
      ru: "Сначала узнай, чему равно маленькое деление. Потом считай от подписанного числа.",
      en: "First find how much one small mark is. Then count on from the number on the scale.",
    }),
  question: (p, l) => scale.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: `Ikki yozilgan son orasi — ${p.major}, unda ${p.major / p.minor} ta bo‘linma. Bittasi necha ${unitOf(p, l)}?`, ru: `Между подписанными числами ${p.major}, а делений ${p.major / p.minor}. Сколько ${unitOf(p, l)} в одном?`, en: `Between two numbers there are ${p.major}, and ${p.major / p.minor} small steps. How many ${unitOf(p, l)} is one step?` }), expect: p.minor },
    { prompt: t(l, { uz: "Oxirgi o‘tilgan yozilgan son qaysi?", ru: "Какое подписанное число уже пройдено последним?", en: "Which number on the scale was passed last?" }), expect: passed(p) },
    { prompt: t(l, { uz: `Undan keyin yana necha bo‘linma?`, ru: `Сколько делений после него?`, en: `How many small steps after it?` }), expect: (p.value - passed(p)) / p.minor },
    { prompt: t(l, { uz: `Hammasi necha ${unitOf(p, l)}?`, ru: `Сколько ${unitOf(p, l)} всего?`, en: `How many ${unitOf(p, l)} altogether?` }), expect: p.value },
  ],
  figure: gauge,
  frames(p, l) {
    const n = (p.value - passed(p)) / p.minor;
    return [
      { text: t(l, { uz: `Yozilgan sonlar orasi — ${p.major}, bo‘linmalar — ${p.major / p.minor} ta. ${p.major} : ${p.major / p.minor} = ${p.minor}`, ru: `Между числами ${p.major}, делений ${p.major / p.minor}. ${p.major} : ${p.major / p.minor} = ${p.minor}`, en: `${p.major} between the numbers, ${p.major / p.minor} small steps. ${p.major} ÷ ${p.major / p.minor} = ${p.minor}` }), visual: gauge(p) },
      { text: t(l, { uz: `Oxirgi yozilgan son — ${passed(p)}, undan keyin bo‘linmalar: ${n}.`, ru: `Последнее подписанное число ${passed(p)}, делений после него: ${n}.`, en: `The last number is ${passed(p)}, small steps after it: ${n}.` }), visual: gauge(p) },
      { text: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add." })} ${passed(p)} + ${p.value - passed(p)} = ${p.value}`, visual: gauge(p) },
    ];
  },
};

// ---------- 3 km 250 m = ? m ----------

interface Conv {
  kind: "m" | "h" | "km" | "kg" | "l";
  big: number;
  small: number;
}

const UNITS: Record<Conv["kind"], { k: number; big: Tr; small: Tr }> = {
  m: { k: 100, big: { uz: "m", ru: "м", en: "m" }, small: { uz: "sm", ru: "см", en: "cm" } },
  h: { k: 60, big: { uz: "soat", ru: "ч", en: "h" }, small: { uz: "daqiqa", ru: "мин", en: "min" } },
  km: { k: 1000, big: { uz: "km", ru: "км", en: "km" }, small: { uz: "m", ru: "м", en: "m" } },
  kg: { k: 1000, big: { uz: "kg", ru: "кг", en: "kg" }, small: { uz: "g", ru: "г", en: "g" } },
  l: { k: 1000, big: { uz: "l", ru: "л", en: "l" }, small: { uz: "ml", ru: "мл", en: "ml" } },
};

const convTotal = (p: Conv) => p.big * UNITS[p.kind].k + p.small;
const convBond = (p: Conv, solved = false): Visual => ({
  kind: "bond",
  whole: solved ? convTotal(p) : null,
  parts: p.kind === "h" || p.kind === "m" ? [...Array.from({ length: p.big }, () => UNITS[p.kind].k), p.small] : [p.big * UNITS[p.kind].k, p.small],
});

const units: TopicSpec<Conv> = {
  topic: "units",
  name: { uz: "Birliklarni almashtirish", ru: "Перевод единиц", en: "Changing units" },
  other: {
    uz: "Boshqa yo‘l: katta birliklarni bittalab almashtirib, qo‘shib borish.",
    ru: "Другой способ: менять большие единицы по одной и прибавлять.",
    en: "Another way: change the big units one at a time and keep adding.",
  },
  gen(r, g) {
    if (g === 2) {
      const kind = pick(r, ["m", "h"] as const);
      return { kind, big: int(r, 1, 2), small: kind === "h" ? int(r, 5, 59) : int(r, 5, 95) };
    }
    // 3 km 50 m matters most: the answer is 3 050, not 350.
    return { kind: pick(r, ["km", "kg", "l"] as const), big: int(r, 1, 9), small: r() < 0.4 ? int(r, 1, 19) * 5 : int(r, 2, 19) * 50 };
  },
  answer: convTotal,
  task(p, l) {
    const u = UNITS[p.kind];
    return `${p.big} ${t(l, u.big)} ${p.small} ${t(l, u.small)} = ? ${t(l, u.small)}`;
  },
  hint(p, l) {
    const u = UNITS[p.kind];
    const one = `1 ${t(l, u.big)} = ${fmt(u.k)} ${t(l, u.small)}`;
    return t(l, { uz: `${one}. Avval katta birliklarni almashtir, keyin qolganini qo‘sh.`, ru: `${one}. Сначала переведи большие единицы, потом прибавь остальное.`, en: `${one}. Change the big units first, then add the rest.` });
  },
  question: (p, l) => units.together(p, l)[0],
  together(p, l) {
    const u = UNITS[p.kind];
    return [
      { prompt: `${p.big} ${t(l, u.big)} = ? ${t(l, u.small)}`, expect: p.big * u.k },
      { prompt: `${t(l, { uz: "Qolganini qo‘shamiz.", ru: "Прибавляем остальное.", en: "Add the rest." })} ${fmt(p.big * u.k)} + ${p.small} = ?`, expect: convTotal(p) },
    ];
  },
  own: (p) => convBond(p),
  frames(p, l) {
    const u = UNITS[p.kind];
    return [
      { text: p.big > 1 ? `1 ${t(l, u.big)} = ${fmt(u.k)} ${t(l, u.small)}.` : units.task(p, l), visual: convBond(p) },
      { text: `${p.big} ${t(l, u.big)} = ${fmt(p.big * u.k)} ${t(l, u.small)}.`, visual: convBond(p) },
      { text: `${t(l, { uz: "Qolganini qo‘shamiz.", ru: "Прибавляем остальное.", en: "Add the rest." })} ${fmt(p.big * u.k)} + ${p.small} = ${fmt(convTotal(p))}`, visual: convBond(p, true) },
    ];
  },
};

// ---------- What time is it? ----------

interface Time {
  h: number;
  m: number;
}

const face = (...times: Time[]): Visual => ({ kind: "clock", times });

const clock: TopicSpec<Time> = {
  topic: "clock",
  name: { uz: "Soat necha bo‘ldi?", ru: "Который час?", en: "Telling the time" },
  other: {
    uz: "Boshqa yo‘l: yarim soatdan (6 dan) boshlab sanash. U yerda 30 daqiqa.",
    ru: "Другой способ: считать от половины часа (от 6). Там 30 минут.",
    en: "Another way: count on from half past (from the 6). That is 30 minutes.",
  },
  // To five minutes in grade 1, to the minute in grade 2.
  gen: (r, g) => ({ h: int(r, 1, 12), m: g === 1 ? int(r, 1, 11) * 5 : int(r, 1, 11) * 5 + int(r, 1, 4) }),
  answer: (p) => p.m,
  task: (p, l) =>
    t(l, {
      uz: `Soat ${p.h} dan necha daqiqa o‘tdi?`,
      ru: `На часах ${p.h} ч и сколько минут?`,
      en: `The clock shows ${p.h} hours and how many minutes?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Daqiqani uzun mil ko‘rsatadi. 12 dan boshlab beshtalab sana.",
      ru: "Минуты показывает длинная стрелка. Считай пятёрками от 12.",
      en: "The long hand shows the minutes. Count in fives from the 12.",
    }),
  question: (p, l) => clock.together(p, l)[0],
  together(p, l) {
    const n = Math.floor(p.m / 5);
    const rest = p.m % 5;
    const steps = [{ prompt: rest ? t(l, { uz: "Uzun mil qaysi sondan o‘tdi?", ru: "Какое число длинная стрелка прошла последним?", en: "Which number did the long hand pass last?" }) : t(l, { uz: "Uzun mil qaysi sonda turibdi?", ru: "На какое число показывает длинная стрелка?", en: "Which number does the long hand point to?" }), expect: n }];
    if (rest) steps.push({ prompt: t(l, { uz: "O‘sha songacha beshtalab sana. Necha daqiqa?", ru: "Посчитай пятёрками до этого числа. Сколько минут?", en: "Count in fives up to that number. How many minutes?" }), expect: n * 5 });
    steps.push({ prompt: rest ? t(l, { uz: "Mayda chiziqchalarni ham qo‘sh. Hammasi necha daqiqa?", ru: "Прибавь маленькие деления. Сколько минут всего?", en: "Add the small marks. How many minutes altogether?" }) : t(l, { uz: "O‘sha songacha beshtalab sana. Necha daqiqa?", ru: "Посчитай пятёрками до этого числа. Сколько минут?", en: "Count in fives up to that number. How many minutes?" }), expect: p.m });
    return steps;
  },
  figure: (p) => face(p),
  frames(p, l) {
    const n = Math.floor(p.m / 5);
    const rest = p.m % 5;
    return [
      { text: t(l, { uz: `Kalta mil soatni ko‘rsatadi: ${p.h} dan o‘tdi.`, ru: `Короткая стрелка показывает часы: уже больше ${p.h}.`, en: `The short hand shows the hour: it is past ${p.h}.` }), visual: face(p) },
      { text: rest ? t(l, { uz: `Uzun mil ${n} sonidan o‘tdi. Beshtalab sanaymiz: ${n * 5}.`, ru: `Длинная стрелка прошла число ${n}. Считаем пятёрками: ${n * 5}.`, en: `The long hand passed the number ${n}. Count in fives: ${n * 5}.` }) : t(l, { uz: `Uzun mil ${n} sonida. 12 dan boshlab beshtalab sanaymiz.`, ru: `Длинная стрелка у числа ${n}. Считаем пятёрками от 12.`, en: `The long hand is at ${n}. Count in fives from the 12.` }), visual: face(p) },
      rest
        ? { text: `${t(l, { uz: "Mayda chiziqchalarni qo‘shamiz.", ru: "Прибавляем маленькие деления.", en: "Add the small marks." })} ${n * 5} + ${rest} = ${p.m}`, visual: face(p) }
        : { text: t(l, { uz: `Demak, ${p.m} daqiqa.`, ru: `Значит, минут ${p.m}.`, en: `So it is ${p.m} minutes.` }), visual: face(p) },
    ];
  },
};

// ---------- How long did it last? ----------

interface Lasted extends Time {
  /** Minutes after the next full hour. */
  after: number;
  what: number;
}

const EVENTS: { uz: string; ru: [string, string]; en: string }[] = [
  { uz: "Dars", ru: ["Урок начался", "закончился"], en: "The lesson" },
  { uz: "Multfilm", ru: ["Мультфильм начался", "закончился"], en: "The cartoon" },
  { uz: "O‘yin", ru: ["Игра началась", "закончилась"], en: "The game" },
  { uz: "Mashg‘ulot", ru: ["Тренировка началась", "закончилась"], en: "The training" },
];

const hm = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;
const both = (p: Lasted) => face({ h: p.h, m: p.m }, { h: p.h + 1, m: p.after });

const duration: TopicSpec<Lasted> = {
  topic: "duration",
  name: { uz: "Qancha vaqt o‘tdi?", ru: "Сколько прошло времени?", en: "How much time has passed?" },
  other: {
    uz: "Boshqa yo‘l: bir soat qo‘shib, ortiqcha daqiqalarni ayirish.",
    ru: "Другой способ: прибавить целый час и отнять лишние минуты.",
    en: "Another way: add a whole hour and take away the extra minutes.",
  },
  gen: (r) => ({ h: int(r, 8, 18), m: int(r, 3, 11) * 5, after: int(r, 1, 10) * 5, what: int(r, 0, EVENTS.length - 1) }),
  valid: (p) => 60 - p.m + p.after !== 60,
  answer: (p) => 60 - p.m + p.after,
  task(p, l) {
    const e = EVENTS[p.what];
    const [a, b] = [hm(p.h, p.m), hm(p.h + 1, p.after)];
    return t(l, {
      uz: `${e.uz} soat ${a} da boshlanib, ${b} da tugadi. U necha daqiqa davom etdi?`,
      ru: `${e.ru[0]} в ${a}, а ${e.ru[1]} в ${b}. Сколько это минут?`,
      en: `${e.en} started at ${a} and ended at ${b}. How many minutes did it last?`,
    });
  },
  hint: (_p, l) => t(l, { uz: "Avval to‘liq soatgacha sana, keyin undan keyingi daqiqalarni qo‘sh.", ru: "Сначала досчитай до ровного часа, потом прибавь минуты после него.", en: "First count up to the full hour, then add the minutes after it." }),
  question: (p, l) => duration.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: `Soat ${hm(p.h, p.m)} dan ${hm(p.h + 1, 0)} gacha necha daqiqa?`, ru: `Сколько минут от ${hm(p.h, p.m)} до ${hm(p.h + 1, 0)}?`, en: `How many minutes from ${hm(p.h, p.m)} to ${hm(p.h + 1, 0)}?` }), expect: 60 - p.m },
    { prompt: t(l, { uz: `Undan ${hm(p.h + 1, p.after)} gacha yana necha daqiqa?`, ru: `А потом до ${hm(p.h + 1, p.after)}?`, en: `And then to ${hm(p.h + 1, p.after)}?` }), expect: p.after },
    { prompt: `${t(l, { uz: "Hammasi:", ru: "Всего:", en: "Altogether:" })} ${60 - p.m} + ${p.after} = ?`, expect: 60 - p.m + p.after },
  ],
  figure: both,
  frames: (p, l) => [
    { text: duration.task(p, l), visual: both(p) },
    { text: t(l, { uz: `To‘liq soatgacha: ${60 - p.m} daqiqa.`, ru: `До ровного часа: ${60 - p.m} мин.`, en: `To the full hour: ${60 - p.m} minutes.` }), visual: face({ h: p.h, m: p.m }, { h: p.h + 1, m: 0 }) },
    { text: t(l, { uz: `Undan keyin: ${p.after} daqiqa.`, ru: `После него: ${p.after} мин.`, en: `After it: ${p.after} minutes.` }), visual: face({ h: p.h + 1, m: 0 }, { h: p.h + 1, m: p.after }) },
    { text: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add." })} ${60 - p.m} + ${p.after} = ${60 - p.m + p.after}` },
  ],
};

export const MEASURE_SPECS = { ordinal, money, change, length, scale, units, clock, duration };
