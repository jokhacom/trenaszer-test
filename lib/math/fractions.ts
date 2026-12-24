// Fractions in the order of the Singapore programme: a part of a whole and
// like fractions (grade 2), equal fractions (grade 3), mixed numbers, unlike
// fractions and a fraction of a set (grade 4). A strip cut into equal parts
// comes before every rule. The child types one number: the "?" of a fraction.

import type { Lang, Visual } from "../types";
import { count, fmt, howMany, ITEMS, type Item } from "../words";
import { answerWord, int, pick, t, type TopicSpec } from "./spec";
import { gcd, lcm } from "./whole";

const strip = (parts: number, shaded: number, label?: string) => ({ parts, shaded, label });
const strips = (...rows: ReturnType<typeof strip>[]): Visual => ({ kind: "fraction", rows });
const by = (l: Lang) => (l === "en" ? "÷" : ":");

interface Frac {
  a: number;
  b: number;
}

// ---------- What part is coloured? ----------

const fracPart: TopicSpec<Frac> = {
  topic: "fracPart",
  name: { uz: "Butunning qismi", ru: "Часть целого", en: "A part of a whole" },
  other: {
    uz: "Boshqa yo‘l: bo‘yalmagan qismdan topish. 8 qismdan 3 tasi oq bo‘lsa, 5 tasi bo‘yalgan.",
    ru: "Другой способ: посчитать незакрашенные. Если из 8 частей 3 белые, закрашено 5.",
    en: "Another way: count the white parts. If 3 of 8 parts are white, 5 are coloured.",
  },
  gen(r) {
    const b = int(r, 3, 12);
    return { b, a: int(r, 1, b - 1) };
  },
  answer: (p) => p.a,
  task: (p, l) =>
    t(l, {
      uz: `Chiziqning ?/${p.b} qismi bo‘yalgan. Savol belgisi o‘rnida qaysi son turadi?`,
      ru: `Закрашено ?/${p.b} полоски. Какое число вместо знака вопроса?`,
      en: `?/${p.b} of the strip is coloured. Which number goes in place of the question mark?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Pastdagi son — hamma teng qismlar. Yuqoridagi son — bo‘yalgan qismlar.",
      ru: "Нижнее число — сколько всего равных частей. Верхнее — сколько из них закрашено.",
      en: "The bottom number is all the equal parts. The top number is the coloured ones.",
    }),
  question: (p, l) => ({ prompt: t(l, { uz: "Hammasi nechta teng qism bor?", ru: "Сколько всего равных частей?", en: "How many equal parts are there altogether?" }), expect: p.b }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Hammasi nechta teng qism bor?", ru: "Сколько всего равных частей?", en: "How many equal parts are there altogether?" }), expect: p.b },
    { prompt: t(l, { uz: "Nechtasi bo‘yalgan?", ru: "Сколько из них закрашено?", en: "How many of them are coloured?" }), expect: p.a },
  ],
  figure: (p) => strips(strip(p.b, p.a)),
  frames: (p, l) => [
    { text: t(l, { uz: `Butunni ${p.b} ta teng qismga bo‘ldik.`, ru: `Целое разделили на равные части. Их ${p.b}.`, en: `The whole is cut into ${p.b} equal parts.` }), visual: strips(strip(p.b, 0)) },
    { text: t(l, { uz: `Bo‘yalgan qismlar — ${p.a} ta.`, ru: `Закрашенных частей — ${p.a}.`, en: `Coloured parts: ${p.a}.` }), visual: strips(strip(p.b, p.a)) },
    { text: t(l, { uz: `Bu butunning ${p.a}/${p.b} qismi.`, ru: `Это ${p.a}/${p.b} целого.`, en: `This is ${p.a}/${p.b} of the whole.` }), visual: strips(strip(p.b, p.a, `${p.a}/${p.b}`)) },
  ],
};

// ---------- 1/4 and 1/6: which is bigger? ----------

/** The fractions 1/a and 1/b. */
const fracCompare: TopicSpec<Frac> = {
  topic: "fracCompare",
  name: { uz: "Kasrlarni solishtirish", ru: "Сравнение дробей", en: "Comparing fractions" },
  other: {
    uz: "Boshqa yo‘l: nonni tasavvur qil. 4 kishiga bo‘linsa, har bo‘lak 6 kishiga bo‘linganidan katta.",
    ru: "Другой способ: представь лепёшку. На четверых куски больше, чем на шестерых.",
    en: "Another way: think of a flatbread. Shared by 4 people, the pieces are bigger than shared by 6.",
  },
  gen: (r) => ({ a: int(r, 2, 12), b: int(r, 2, 12) }),
  valid: (p) => p.a !== p.b,
  answer: (p) => Math.min(p.a, p.b),
  task: (p, l) =>
    t(l, {
      uz: `1/${p.a} va 1/${p.b}. Qaysi kasr katta? Uning pastdagi sonini yoz.`,
      ru: `1/${p.a} и 1/${p.b}. Какая дробь больше? Напиши её нижнее число.`,
      en: `1/${p.a} and 1/${p.b}. Which fraction is bigger? Write its bottom number.`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Butunni qancha ko‘p qismga bo‘lsak, har bir qism shuncha kichik bo‘ladi.",
      ru: "Чем на большее число частей режем целое, тем меньше каждая часть.",
      en: "The more parts we cut the whole into, the smaller each part is.",
    }),
  question: (p, l) => ({ prompt: t(l, { uz: "Qaysi kasrda qismlar ko‘proq? Pastdagi sonini yoz.", ru: "У какой дроби частей больше? Напиши нижнее число.", en: "Which fraction has more parts? Write its bottom number." }), expect: Math.max(p.a, p.b) }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Qaysi kasrda qismlar ko‘proq? Pastdagi sonini yoz.", ru: "У какой дроби частей больше? Напиши нижнее число.", en: "Which fraction has more parts? Write its bottom number." }), expect: Math.max(p.a, p.b) },
    { prompt: t(l, { uz: "Rasmga qara. Qaysi bo‘yalgan qism uzunroq? Pastdagi sonini yoz.", ru: "Посмотри на полоски. Где закрашенная часть длиннее? Напиши нижнее число.", en: "Look at the strips. Which coloured part is longer? Write the bottom number." }), expect: Math.min(p.a, p.b), visual: fracCompare.own!(p, l) },
  ],
  own: (p) => strips(strip(p.a, 1, `1/${p.a}`), strip(p.b, 1, `1/${p.b}`)),
  frames(p, l) {
    const lo = Math.min(p.a, p.b);
    const hi = Math.max(p.a, p.b);
    return [
      { text: t(l, { uz: `1/${p.a} va 1/${p.b}. Ikkita bir xil chiziq olamiz.`, ru: `1/${p.a} и 1/${p.b}. Возьмём две одинаковые полоски.`, en: `1/${p.a} and 1/${p.b}. Take two equal strips.` }), visual: strips(strip(1, 0), strip(1, 0)) },
      { text: t(l, { uz: "Har birini teng qismlarga bo‘lib, bittadan bo‘yaymiz.", ru: "Разрежем на равные части и закрасим по одной.", en: "Cut each into equal parts and colour one." }), visual: fracCompare.own!(p, l) },
      { text: t(l, { uz: `${hi} ta qism mayda, ${lo} ta qism yirik. 1/${lo} katta.`, ru: `Когда частей ${hi}, они мелкие. Когда ${lo}, крупные. Больше 1/${lo}.`, en: `${hi} parts are small, ${lo} parts are big. 1/${lo} is bigger.` }), visual: fracCompare.own!(p, l) },
    ];
  },
};

// ---------- 3/8 and 5/8, then 2/3 and 5/9: which is bigger? ----------

interface Two extends Frac {
  c: number;
  d: number;
}

const inD = (p: Two) => {
  const D = lcm(p.b, p.d);
  return { D, x: (p.a * D) / p.b, y: (p.c * D) / p.d };
};
const bigger = (p: Two) => (inD(p).x > inD(p).y ? { a: p.a, b: p.b } : { a: p.c, b: p.d });

const fracOrder: TopicSpec<Two> = {
  topic: "fracOrder",
  name: { uz: "Qaysi kasr katta?", ru: "Какая дробь больше?", en: "Which fraction is bigger?" },
  other: {
    uz: "Boshqa yo‘l: har bir kasrni yarim bilan solishtirish.",
    ru: "Другой способ: сравнить каждую дробь с половиной.",
    en: "Another way: compare each fraction with a half.",
  },
  // Equal parts in grade 2; in grade 3 one bottom number is a multiple of the other.
  gen(r, g) {
    let b = int(r, g === 2 ? 5 : 2, g === 2 ? 12 : 6);
    let d = g === 2 ? b : b * int(r, 2, Math.floor(12 / b));
    if (r() < 0.5) [b, d] = [d, b];
    return { b, d, a: int(r, 1, b - 1), c: int(r, 1, d - 1) };
  },
  valid: (p) => p.a !== p.c && inD(p).x !== inD(p).y,
  answer: (p) => bigger(p).a,
  task: (p, l) =>
    t(l, {
      uz: `${p.a}/${p.b} va ${p.c}/${p.d}. Qaysi kasr katta? Uning yuqoridagi sonini yoz.`,
      ru: `${p.a}/${p.b} и ${p.c}/${p.d}. Какая дробь больше? Напиши её верхнее число.`,
      en: `${p.a}/${p.b} and ${p.c}/${p.d}. Which fraction is bigger? Write its top number.`,
    }),
  hint: (p, l) =>
    p.b === p.d
      ? t(l, { uz: "Qismlar bir xil. Qaysi kasrda ular ko‘proq olingan?", ru: "Части одинаковые. В какой дроби их взяли больше?", en: "The parts are equal. Which fraction takes more of them?" })
      : t(l, { uz: "Qismlar har xil. Avval ikkala kasrni bir xil qismlarda yoz.", ru: "Части разные. Сначала запиши обе дроби в одинаковых частях.", en: "The parts are different. First write both fractions in equal parts." }),
  question: (p, l) => fracOrder.together(p, l)[0],
  together(p, l) {
    const { D, x, y } = inD(p);
    const last = { prompt: t(l, { uz: "Qaysi kasr katta? Uning yuqoridagi sonini yoz.", ru: "Какая дробь больше? Напиши её верхнее число.", en: "Which fraction is bigger? Write its top number." }), expect: bigger(p).a, visual: fracOrder.own!(p, l) };
    if (p.b === p.d) return [{ prompt: t(l, { uz: "Butun nechta teng qismga bo‘lingan?", ru: "На сколько равных частей разделено целое?", en: "How many equal parts is the whole cut into?" }), expect: D }, last];
    return [p.b === D ? { prompt: `${p.c}/${p.d} = ?/${D}`, expect: y } : { prompt: `${p.a}/${p.b} = ?/${D}`, expect: x }, last];
  },
  own: (p) => strips(strip(p.b, p.a, `${p.a}/${p.b}`), strip(p.d, p.c, `${p.c}/${p.d}`)),
  frames(p, l) {
    const { D, x, y } = inD(p);
    const big = bigger(p);
    return [
      { text: t(l, { uz: `${p.a}/${p.b} va ${p.c}/${p.d}. Ikkalasini chizamiz.`, ru: `${p.a}/${p.b} и ${p.c}/${p.d}. Нарисуем обе.`, en: `${p.a}/${p.b} and ${p.c}/${p.d}. Draw both.` }), visual: fracOrder.own!(p, l) },
      p.b === p.d
        ? { text: t(l, { uz: "Qismlar bir xil, ularni sanash mumkin.", ru: "Части одинаковые, их можно считать.", en: "The parts are equal, so we can count them." }), visual: fracOrder.own!(p, l) }
        : { text: `${t(l, { uz: "Bir xil qismlarda yozamiz.", ru: "Запишем в одинаковых частях.", en: "Write them in equal parts." })} ${p.b === D ? `${p.c}/${p.d} = ${y}/${D}` : `${p.a}/${p.b} = ${x}/${D}`}.`, visual: strips(strip(D, x, `${x}/${D}`), strip(D, y, `${y}/${D}`)) },
      { text: t(l, { uz: `Katta kasr: ${big.a}/${big.b}.`, ru: `Больше ${big.a}/${big.b}.`, en: `The bigger one is ${big.a}/${big.b}.` }), visual: strips(strip(D, x, `${x}/${D}`), strip(D, y, `${y}/${D}`)) },
    ];
  },
};

// ---------- 2/3 = ?/12 and 8/12 = ?/3 ----------

interface Same extends Frac {
  /** How many times finer the second strip is cut. */
  k: number;
}

const genSame = (r: () => number): Same => {
  const b = int(r, 2, 6);
  return { b, a: int(r, 1, b - 1), k: int(r, 2, Math.floor(12 / b)) };
};

const fracEq: TopicSpec<Same> = {
  topic: "fracEq",
  name: { uz: "Teng kasrlar", ru: "Равные дроби", en: "Equivalent fractions" },
  other: {
    uz: "Boshqa yo‘l: rasm bilan. Chiziqni maydaroq bo‘lsak, bo‘yalgan joy o‘zgarmaydi, faqat qismlar soni oshadi.",
    ru: "Другой способ: по картинке. Режем полоску мельче — закрашенное место то же, а частей больше.",
    en: "Another way: use a strip. Cut it finer and the coloured place stays the same, only with more parts.",
  },
  gen: genSame,
  answer: (p) => p.a * p.k,
  task: (p) => `${p.a}/${p.b} = ?/${p.b * p.k}`,
  hint: (_p, l) =>
    t(l, {
      uz: "Pastdagi son bir necha marta oshdi. Yuqoridagi sonni ham shuncha marta oshir.",
      ru: "Нижнее число увеличили в несколько раз. Верхнее увеличь во столько же раз.",
      en: "The bottom number became some times bigger. Make the top number the same times bigger.",
    }),
  question: (p) => ({ prompt: `${p.b} × ? = ${p.b * p.k}`, expect: p.k }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Pastdagi sonlar. ${p.b} × ? = ${p.b * p.k}`, ru: `Нижние числа. ${p.b} × ? = ${p.b * p.k}`, en: `The bottom numbers. ${p.b} × ? = ${p.b * p.k}` }), expect: p.k },
    { prompt: t(l, { uz: `Yuqoridagi son. ${p.a} × ${p.k} = ?`, ru: `Верхнее число. ${p.a} × ${p.k} = ?`, en: `The top number. ${p.a} × ${p.k} = ?` }), expect: p.a * p.k },
  ],
  own: (p) => strips(strip(p.b, p.a, `${p.a}/${p.b}`), strip(p.b * p.k, 0)),
  frames(p, l) {
    const D = p.b * p.k;
    return [
      { text: t(l, { uz: `${p.a}/${p.b} ni bo‘yaymiz. Pastdagi chiziqda ${D} ta qism.`, ru: `Закрасим ${p.a}/${p.b}. На нижней полоске частей ${D}.`, en: `Colour ${p.a}/${p.b}. The lower strip has ${D} parts.` }), visual: strips(strip(p.b, p.a, `${p.a}/${p.b}`), strip(D, 0)) },
      { text: t(l, { uz: `Har bir qism ${p.k} ta maydaga bo‘lindi. ${p.b} × ${p.k} = ${D}`, ru: `Каждую часть разрезали ещё на ${p.k}. ${p.b} × ${p.k} = ${D}`, en: `Every part was cut into ${p.k}. ${p.b} × ${p.k} = ${D}` }), visual: strips(strip(p.b, p.a, `${p.a}/${p.b}`), strip(D, 0)) },
      { text: t(l, { uz: `Bo‘yalgan joy bir xil. ${p.a} × ${p.k} = ${p.a * p.k}`, ru: `Закрашенное место то же. ${p.a} × ${p.k} = ${p.a * p.k}`, en: `The coloured place is the same. ${p.a} × ${p.k} = ${p.a * p.k}` }), visual: strips(strip(p.b, p.a, `${p.a}/${p.b}`), strip(D, p.a * p.k, `${p.a * p.k}/${D}`)) },
      { text: `${answerWord(l)}: ${p.a}/${p.b} = ${p.a * p.k}/${D}.` },
    ];
  },
};

const fracSimple: TopicSpec<Same> = {
  topic: "fracSimple",
  name: { uz: "Kasrni qisqartirish", ru: "Сокращение дробей", en: "Simplifying fractions" },
  other: {
    uz: "Boshqa yo‘l: tekshirish. Yangi kasrning ikkala sonini ko‘paytirsang, avvalgisi chiqadi.",
    ru: "Другой способ: проверка. Умножь оба числа новой дроби, и получится прежняя.",
    en: "Another way: check. Multiply both numbers of the new fraction and you get the first one back.",
  },
  gen: genSame,
  // To the end: 4/8 becomes 1/2, not 2/4.
  valid: (p) => gcd(p.a, p.b) === 1,
  answer: (p) => p.a,
  task: (p) => `${p.a * p.k}/${p.b * p.k} = ?/${p.b}`,
  hint: (_p, l) =>
    t(l, {
      uz: "Pastdagi sonni bir songa bo‘ldik. Yuqoridagi sonni ham shu songa bo‘l.",
      ru: "Нижнее число разделили. Верхнее раздели на то же самое число.",
      en: "The bottom number was divided. Divide the top number by the same number.",
    }),
  question: (p, l) => ({ prompt: `${p.b * p.k} ${by(l)} ? = ${p.b}`, expect: p.k }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Pastdagi sonlar. ${p.b * p.k} : ? = ${p.b}`, ru: `Нижние числа. ${p.b * p.k} : ? = ${p.b}`, en: `The bottom numbers. ${p.b * p.k} ÷ ? = ${p.b}` }), expect: p.k },
    { prompt: t(l, { uz: `Yuqoridagi son. ${p.a * p.k} : ${p.k} = ?`, ru: `Верхнее число. ${p.a * p.k} : ${p.k} = ?`, en: `The top number. ${p.a * p.k} ÷ ${p.k} = ?` }), expect: p.a },
  ],
  own: (p) => strips(strip(p.b * p.k, p.a * p.k, `${p.a * p.k}/${p.b * p.k}`), strip(p.b, 0)),
  frames(p, l) {
    const D = p.b * p.k;
    const top = strip(D, p.a * p.k, `${p.a * p.k}/${D}`);
    return [
      { text: t(l, { uz: `${p.a * p.k}/${D} ni yirikroq qismlar bilan yozamiz.`, ru: `Запишем ${p.a * p.k}/${D} более крупными частями.`, en: `Write ${p.a * p.k}/${D} with bigger parts.` }), visual: strips(top, strip(p.b, 0)) },
      { text: t(l, { uz: `${p.k} tadan mayda qism bitta yirik qism bo‘ladi. ${D} ${by(l)} ${p.k} = ${p.b}`, ru: `Мелкие части собираем по ${p.k}. ${D} ${by(l)} ${p.k} = ${p.b}`, en: `Join the small parts in groups of ${p.k}. ${D} ${by(l)} ${p.k} = ${p.b}` }), visual: strips(top, strip(p.b, 0)) },
      { text: t(l, { uz: `Yuqoridagi son ham bo‘linadi. ${p.a * p.k} ${by(l)} ${p.k} = ${p.a}`, ru: `С верхним числом так же. ${p.a * p.k} ${by(l)} ${p.k} = ${p.a}`, en: `The same with the top number. ${p.a * p.k} ${by(l)} ${p.k} = ${p.a}` }), visual: strips(top, strip(p.b, p.a, `${p.a}/${p.b}`)) },
      { text: `${answerWord(l)}: ${p.a * p.k}/${D} = ${p.a}/${p.b}.` },
    ];
  },
};

// ---------- Adding and subtracting ----------

/** a/b op c/d; the answer is counted in parts of D. */
interface Sum extends Frac {
  c: number;
  d: number;
  op: "+" | "−";
}

const inParts = (p: Sum) => {
  const D = lcm(p.b, p.d);
  const x = (p.a * D) / p.b;
  const y = (p.c * D) / p.d;
  return { D, x, y, res: p.op === "+" ? x + y : x - y };
};

const fracAdd: TopicSpec<Sum> = {
  topic: "fracAdd",
  name: { uz: "Kasrlarni qo‘shish va ayirish", ru: "Сложение и вычитание дробей", en: "Adding and subtracting fractions" },
  other: {
    uz: "Boshqa yo‘l: bir xil chiziqda qismlarni bo‘yab, ularni sanash.",
    ru: "Другой способ: закрасить части на одной полоске и посчитать их.",
    en: "Another way: colour the parts on one strip and count them.",
  },
  gen(r, g) {
    const op = r() < 0.5 ? "+" : "−";
    let b = int(r, g === 2 ? 4 : 2, g === 2 ? 12 : 6);
    let d = b;
    if (g === 3) {
      // Related fractions: one bottom number is a multiple of the other.
      d = b * int(r, 2, Math.floor(12 / b));
      if (r() < 0.5) [b, d] = [d, b];
    } else if (g === 4) {
      // Neither bottom number divides the other: 1/2 + 1/3, 3/4 + 1/6.
      while (b % d === 0 || d % b === 0) {
        b = int(r, 2, 8);
        d = int(r, 2, 8);
      }
    }
    return { op, b, d, a: int(r, 1, Math.max(b - 1, 1)), c: int(r, 1, Math.max(d - 1, 1)) };
  },
  valid(p) {
    const { D, res } = inParts(p);
    // Grades 2 and 3 have equal or related bottom numbers; in grade 4 (not related) the common one stays small.
    return res > 0 && res < D && D <= 24;
  },
  answer: (p) => inParts(p).res,
  task: (p) => `${p.a}/${p.b} ${p.op} ${p.c}/${p.d} = ?/${inParts(p).D}`,
  hint: (p, l) =>
    p.b === p.d
      ? t(l, {
          uz: "Qismlar bir xil. Yuqoridagi sonlarni hisobla, pastdagisi o‘zgarmaydi.",
          ru: "Части одинаковые. Считай верхние числа, а нижнее не меняй.",
          en: "The parts are equal. Work with the top numbers and keep the bottom one.",
        })
      : t(l, {
          uz: `Qismlar har xil. Avval ularni bir xil qil: butunni ${inParts(p).D} ta qismga bo‘l.`,
          ru: `Части разного размера. Сначала сделай их одинаковыми: раздели целое на ${inParts(p).D}.`,
          en: `The parts have different sizes. Make them equal first: cut the whole into ${inParts(p).D}.`,
        }),
  question(p, l) {
    const { D, x, y } = inParts(p);
    if (p.b === p.d) return { prompt: t(l, { uz: "Butun nechta teng qismga bo‘lingan?", ru: "На сколько равных частей разделено целое?", en: "How many equal parts is the whole cut into?" }), expect: D };
    return p.b === D ? { prompt: `${p.c}/${p.d} = ?/${D}`, expect: y } : { prompt: `${p.a}/${p.b} = ?/${D}`, expect: x };
  },
  together(p, l) {
    const { D, x, y, res } = inParts(p);
    const steps = [];
    if (p.b === p.d) steps.push({ prompt: t(l, { uz: "Butun nechta teng qismga bo‘lingan?", ru: "На сколько равных частей разделено целое?", en: "How many equal parts is the whole cut into?" }), expect: D });
    if (p.b !== D) steps.push({ prompt: `${p.a}/${p.b} = ?/${D}`, expect: x });
    if (p.d !== D) steps.push({ prompt: `${p.c}/${p.d} = ?/${D}`, expect: y });
    steps.push({ prompt: t(l, { uz: `Qismlar bir xil. Yuqoridagi sonlar: ${x} ${p.op} ${y} = ?`, ru: `Части одинаковые. Считаем верхние числа. ${x} ${p.op} ${y} = ?`, en: `The parts are equal. Work with the top numbers. ${x} ${p.op} ${y} = ?` }), expect: res });
    return steps;
  },
  own: (p) => strips(strip(p.b, p.a, `${p.a}/${p.b}`), strip(p.d, p.c, `${p.c}/${p.d}`)),
  frames(p, l) {
    const { D, x, y, res } = inParts(p);
    const same = strips(strip(D, x, `${x}/${D}`), strip(D, y, `${y}/${D}`));
    const changed = [p.b !== D ? `${p.a}/${p.b} = ${x}/${D}` : "", p.d !== D ? `${p.c}/${p.d} = ${y}/${D}` : ""].filter(Boolean).join(", ");
    return [
      { text: t(l, { uz: `${p.a}/${p.b} ${p.op} ${p.c}/${p.d}. Ikkala kasrni chizamiz.`, ru: `${p.a}/${p.b} ${p.op} ${p.c}/${p.d}. Нарисуем обе дроби.`, en: `${p.a}/${p.b} ${p.op} ${p.c}/${p.d}. Draw both fractions.` }), visual: fracAdd.own!(p, l) },
      changed
        ? { text: `${t(l, { uz: "Qismlarni bir xil qilamiz.", ru: "Сделаем части одинаковыми.", en: "Make the parts equal." })} ${changed}.`, visual: same }
        : { text: t(l, { uz: "Qismlar bir xil. Ularni sanash mumkin.", ru: "Части одинаковые. Их можно считать.", en: "The parts are equal, so we can count them." }), visual: same },
      { text: `${x}/${D} ${p.op} ${y}/${D} = ${res}/${D}.`, visual: strips(strip(D, res, `${res}/${D}`)) },
    ];
  },
};

// ---------- 11/4 = 2 ?/4 ----------

const wholes = (l: Lang, q: number) => `${q} ${t(l, { uz: "butun", ru: q === 1 ? "целая" : "целых", en: q === 1 ? "whole" : "wholes" })}`;

const mixed: TopicSpec<Frac> = {
  topic: "mixed",
  name: { uz: "Aralash sonlar", ru: "Смешанные числа", en: "Mixed numbers" },
  other: {
    uz: "Boshqa yo‘l: qoldiqli bo‘lish. 11 : 4 = 2 (qoldiq 3), demak, 2 butun 3/4.",
    ru: "Другой способ: деление с остатком. 11 : 4 = 2 (остаток 3), значит, 2 целых и 3/4.",
    en: "Another way: divide with a remainder. 11 ÷ 4 = 2 (remainder 3), so it is 2 wholes and 3/4.",
  },
  gen(r) {
    const b = int(r, 3, 10);
    return { b, a: b * int(r, 1, 4) + int(r, 1, b - 1) };
  },
  answer: (p) => p.a % p.b,
  task(p, l) {
    const q = Math.floor(p.a / p.b);
    return t(l, {
      uz: `${p.a}/${p.b} — bu ${q} butun va ?/${p.b}. Savol belgisi o‘rnida qaysi son turadi?`,
      ru: `${p.a}/${p.b} — это ${wholes(l, q)} и ?/${p.b}. Какое число вместо знака вопроса?`,
      en: `${p.a}/${p.b} is ${wholes(l, q)} and ?/${p.b}. Which number goes in place of the question mark?`,
    });
  },
  hint: (p, l) =>
    t(l, {
      uz: `Bitta butun — bu ${p.b}/${p.b}. Butunlarni ajratib ol va qolgan qismlarni sana.`,
      ru: `Одно целое — это ${p.b}/${p.b}. Отдели целые и посчитай оставшиеся части.`,
      en: `One whole is ${p.b}/${p.b}. Take out the wholes and count the parts that are left.`,
    }),
  question(p, l) {
    const q = Math.floor(p.a / p.b);
    return { prompt: t(l, { uz: `Butunlarda nechta qism bor? ${p.b} × ${q} = ?`, ru: `Сколько частей в целых? ${p.b} × ${q} = ?`, en: `How many parts are in the wholes? ${p.b} × ${q} = ?` }), expect: p.b * q };
  },
  together(p, l) {
    const q = Math.floor(p.a / p.b);
    return [
      { prompt: t(l, { uz: `Butunlarda nechta qism bor? ${p.b} × ${q} = ?`, ru: `Сколько частей в целых? ${p.b} × ${q} = ?`, en: `How many parts are in the wholes? ${p.b} × ${q} = ?` }), expect: p.b * q },
      { prompt: t(l, { uz: `Nechta qism qoldi? ${p.a} − ${p.b * q} = ?`, ru: `Сколько частей осталось? ${p.a} − ${p.b * q} = ?`, en: `How many parts are left? ${p.a} − ${p.b * q} = ?` }), expect: p.a % p.b },
    ];
  },
  own: (p) => strips(...Array.from({ length: Math.floor(p.a / p.b) }, () => strip(p.b, p.b, "1")), strip(p.b, 0, "?")),
  frames(p, l) {
    const q = Math.floor(p.a / p.b);
    const rem = p.a % p.b;
    const visual = strips(...Array.from({ length: q }, () => strip(p.b, p.b, "1")), strip(p.b, rem, `${rem}/${p.b}`));
    return [
      { text: t(l, { uz: `${p.a}/${p.b} ni chizamiz. Butunda ${p.b} ta qism.`, ru: `Нарисуем ${p.a}/${p.b}. В целом частей ${p.b}.`, en: `Draw ${p.a}/${p.b}. A whole has ${p.b} parts.` }), visual },
      { text: t(l, { uz: `Butunlardagi qismlar. ${p.b} × ${q} = ${p.b * q}`, ru: `Части в целых. ${p.b} × ${q} = ${p.b * q}`, en: `Parts in the wholes. ${p.b} × ${q} = ${p.b * q}` }), visual },
      { text: t(l, { uz: `Qolgan qismlar. ${p.a} − ${p.b * q} = ${rem}`, ru: `Оставшиеся части. ${p.a} − ${p.b * q} = ${rem}`, en: `Parts that are left. ${p.a} − ${p.b * q} = ${rem}` }), visual },
      { text: t(l, { uz: `${p.a}/${p.b} — bu ${q} butun va ${rem}/${p.b}.`, ru: `${p.a}/${p.b} — это ${wholes(l, q)} и ${rem}/${p.b}.`, en: `${p.a}/${p.b} is ${wholes(l, q)} and ${rem}/${p.b}.` }), visual },
    ];
  },
};

// ---------- 3/4 of 20 apples ----------

interface OfSet extends Frac {
  n: number;
  item: Item;
}

const setStrip = (p: OfSet): Visual => ({ kind: "fraction", rows: [strip(p.b, p.a)], total: fmt(p.n) });

const fracSet: TopicSpec<OfSet> = {
  topic: "fracSet",
  name: { uz: "Sonning qismini topish", ru: "Дробь от числа", en: "A fraction of a set" },
  other: {
    uz: "Boshqa yo‘l: avval ko‘paytirib, keyin bo‘lish. 20 ning 3/4 qismi: 20 × 3 = 60, 60 : 4.",
    ru: "Другой способ: сначала умножить, потом разделить. 3/4 от 20: 20 × 3 = 60, 60 : 4.",
    en: "Another way: multiply first, then divide. 3/4 of 20: 20 × 3 = 60, 60 ÷ 4.",
  },
  gen(r) {
    const b = int(r, 3, 10);
    return { b, a: int(r, 2, b - 1), n: b * int(r, 2, 12), item: pick(r, ITEMS) };
  },
  // Russian: «от 21 яблока» needs another form, so such numbers are left out.
  valid: (p) => p.n % 10 !== 1,
  answer: (p) => (p.n / p.b) * p.a,
  task: (p, l) =>
    t(l, {
      uz: `${p.n} ta ${p.item.uz}ning ${p.a}/${p.b} qismini top. Bu ${howMany(p.item)}?`,
      ru: `Найди ${p.a}/${p.b} от ${p.n} ${p.item.ru[2]}. Сколько это?`,
      en: `Find ${p.a}/${p.b} of ${p.n} ${p.item.en[1]}. How many is that?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `Hammasini ${p.b} ta teng qismga bo‘l. Keyin shunday qismdan ${p.a} tasini ol.`,
      ru: `Раздели всё на равные части, их ${p.b}. Потом возьми таких частей ${p.a}.`,
      en: `Share them all into ${p.b} equal parts. Then take ${p.a} of those parts.`,
    }),
  question: (p, l) => ({ prompt: t(l, { uz: `Bitta qismda nechta? ${p.n} : ${p.b} = ?`, ru: `Сколько в одной части? ${p.n} : ${p.b} = ?`, en: `How many are in one part? ${p.n} ÷ ${p.b} = ?` }), expect: p.n / p.b }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Bitta qismda nechta? ${p.n} : ${p.b} = ?`, ru: `Сколько в одной части? ${p.n} : ${p.b} = ?`, en: `How many are in one part? ${p.n} ÷ ${p.b} = ?` }), expect: p.n / p.b },
    { prompt: t(l, { uz: `${p.a} ta qismda nechta? ${p.n / p.b} × ${p.a} = ?`, ru: `А в нужных частях? ${p.n / p.b} × ${p.a} = ?`, en: `And in ${p.a} parts? ${p.n / p.b} × ${p.a} = ?` }), expect: (p.n / p.b) * p.a },
  ],
  own: setStrip,
  frames: (p, l) => [
    { text: fracSet.task(p, l), visual: setStrip(p) },
    { text: t(l, { uz: `Bitta qismni topamiz. ${p.n} ${by(l)} ${p.b} = ${p.n / p.b}`, ru: `Найдём одну часть. ${p.n} ${by(l)} ${p.b} = ${p.n / p.b}`, en: `Find one part. ${p.n} ${by(l)} ${p.b} = ${p.n / p.b}` }), visual: setStrip(p) },
    { text: t(l, { uz: `Shunday qismdan ${p.a} ta kerak. ${p.n / p.b} × ${p.a} = ${(p.n / p.b) * p.a}`, ru: `Таких частей нужно ${p.a}. ${p.n / p.b} × ${p.a} = ${(p.n / p.b) * p.a}`, en: `We need ${p.a} of them. ${p.n / p.b} × ${p.a} = ${(p.n / p.b) * p.a}` }), visual: setStrip(p) },
    { text: `${answerWord(l)}: ${count(l, (p.n / p.b) * p.a, p.item)}.` },
  ],
};

export const FRACTION_SPECS = { fracPart, fracCompare, fracOrder, fracEq, fracSimple, fracAdd, mixed, fracSet };
