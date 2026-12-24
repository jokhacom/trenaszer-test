// Built-in tasks and their help ladders, in Uzbek, Russian and English.
//
// Every ladder follows the same rule as the AI: hint, question and the
// similar example never contain the answer to the child's task. The similar
// example is always a different task solved in full.
//
// The topics and their order follow the Singapore primary syllabus (P1–P4);
// the tasks are our own. Newer topics live in lib/math.

import { parseSimpleExample } from "./expression";
import { DATA_SPECS } from "./math/data";
import { DECIMAL_SPECS } from "./math/decimals";
import { FRACTION_SPECS } from "./math/fractions";
import { MEASURE_SPECS } from "./math/measure";
import { SHAPE_SPECS } from "./math/shapes";
import { ADD, answerWord, assembleStep, int, opOptions, pick, similar, similarTask, SUB, t, two, type Rng, type Spec } from "./math/spec";
import { WHOLE_SPECS } from "./math/whole";
import type { BarSpec, Frame, Grade, Lang, Lesson, Step, Topic, Visual } from "./types";
import { byMuch, COLLECTIONS, count, countAcc, enPlural, fmt, GOODS, howMany, ITEMS, MONEY, PEOPLE, ruPlural, type Item, type Person, type Tr } from "./words";

// ---------- 8 + 5: making ten ----------

interface AB {
  a: number;
  b: number;
}

const add10: Spec<AB> = {
  topic: "add10",
  gen(r) {
    const a = int(r, 6, 9);
    return { a, b: int(r, 11 - a, 9) };
  },
  answer: (p) => p.a + p.b,
  task: (p) => `${p.a} + ${p.b} = ?`,
  hint: (p, l) =>
    t(l, {
      uz: `Avval 10 ni hosil qilib ko‘r: ${p.a} + ? = 10`,
      ru: `Попробуй сначала дополнить до 10: ${p.a} + ? = 10`,
      en: `Try to make 10 first: ${p.a} + ? = 10`,
    }),
  question: (p, l) => ({
    prompt: t(l, {
      uz: `${p.a} + ? = 10. So‘roq belgisi o‘rnida qaysi son turadi?`,
      ru: `${p.a} + ? = 10. Какое число вместо знака вопроса?`,
      en: `${p.a} + ? = 10. Which number goes in place of the question mark?`,
    }),
    expect: 10 - p.a,
  }),
  together(p, l) {
    const k = 10 - p.a;
    const rest = p.b - k;
    return [
      { prompt: t(l, { uz: `Avval 10 ni hosil qilamiz: ${p.a} + ? = 10`, ru: `Сначала дополним до 10: ${p.a} + ? = 10`, en: `First make 10: ${p.a} + ? = 10` }), expect: k },
      { prompt: t(l, { uz: `Ikkinchi sondan ${k} tasini oldik. Qancha qoldi? ${p.b} − ${k} = ?`, ru: `Мы взяли ${k} из ${p.b}. Сколько осталось? ${p.b} − ${k} = ?`, en: `We took ${k} from ${p.b}. How many are left? ${p.b} − ${k} = ?` }), expect: rest },
      { prompt: t(l, { uz: `Endi oson: 10 + ${rest} = ?`, ru: `Теперь легко: 10 + ${rest} = ?`, en: `Now it's easy: 10 + ${rest} = ?` }), expect: p.a + p.b },
    ];
  },
  solved(p, l) {
    const k = 10 - p.a;
    const rest = p.b - k;
    const s = p.a + p.b;
    return [
      `${similar(l)}: ${p.a} + ${p.b}`,
      `${p.a} + ${k} = 10`,
      `${p.b} − ${k} = ${rest}`,
      `10 + ${rest} = ${s}`,
      `${answerWord(l)}: ${p.a} + ${p.b} = ${s}`,
    ];
  },
};

// ---------- 35 + 27: adding with carrying ----------

const addCarry: Spec<AB> = {
  topic: "addCarry",
  gen(r) {
    const ua = int(r, 2, 9);
    const ub = int(r, 10 - ua, 9);
    const ta = int(r, 1, 6);
    const tb = int(r, 1, 7 - ta);
    return { a: ta * 10 + ua, b: tb * 10 + ub };
  },
  valid: (p) => (p.a % 10) + (p.b % 10) >= 10 && p.a >= 10 && p.b >= 10 && p.a + p.b < 100,
  answer: (p) => p.a + p.b,
  task: (p) => `${p.a} + ${p.b} = ?`,
  hint: (_p, l) =>
    t(l, {
      uz: "Avval birliklarni, keyin o‘nliklarni qo‘sh. Birliklar yig‘indisi o‘ndan oshsa, bitta o‘nlikni o‘nliklarga qo‘sh.",
      ru: "Сложи сначала единицы, потом десятки. Если единиц получится больше десяти — один десяток перенеси к десяткам.",
      en: "Add the ones first, then the tens. If the ones make more than ten, carry one ten over to the tens.",
    }),
  question: (p, l) => ({
    prompt: t(l, {
      uz: `Birliklarni qo‘sh: ${p.a % 10} + ${p.b % 10} = ?`,
      ru: `Сложи единицы: ${p.a % 10} + ${p.b % 10} = ?`,
      en: `Add the ones: ${p.a % 10} + ${p.b % 10} = ?`,
    }),
    expect: (p.a % 10) + (p.b % 10),
  }),
  together(p, l) {
    const ua = p.a % 10, ub = p.b % 10, ta = Math.floor(p.a / 10), tb = Math.floor(p.b / 10);
    const us = ua + ub;
    const ts = ta + tb + 1;
    return [
      { prompt: t(l, { uz: `Birliklar: ${ua} + ${ub} = ?`, ru: `Единицы: ${ua} + ${ub} = ?`, en: `Ones: ${ua} + ${ub} = ?` }), expect: us },
      { prompt: t(l, { uz: `${us} chiqdi. Bu 1 ta o‘nlik va nechta birlik?`, ru: `Получилось ${us}. Это 1 десяток и сколько единиц?`, en: `You got ${us}. That is 1 ten and how many ones?` }), expect: us - 10 },
      { prompt: t(l, { uz: `O‘nliklar, o‘tkazilgan 1 ni ham qo‘shamiz: ${ta} + ${tb} + 1 = ?`, ru: `Десятки, не забудь перенесённый: ${ta} + ${tb} + 1 = ?`, en: `Tens, don't forget the one you carried: ${ta} + ${tb} + 1 = ?` }), expect: ts },
      assembleStep(l, ts, us - 10, p.a + p.b),
    ];
  },
  solved(p, l) {
    const ua = p.a % 10, ub = p.b % 10, ta = Math.floor(p.a / 10), tb = Math.floor(p.b / 10);
    const us = ua + ub;
    return [
      `${similar(l)}: ${p.a} + ${p.b}`,
      t(l, { uz: `Birliklar: ${ua} + ${ub} = ${us}`, ru: `Единицы: ${ua} + ${ub} = ${us}`, en: `Ones: ${ua} + ${ub} = ${us}` }),
      t(l, { uz: `Yozamiz: ${us - 10}, 1 ta o‘nlik esda`, ru: `Пишем ${us - 10}, 1 десяток переносим`, en: `Write ${us - 10}, carry 1 ten` }),
      t(l, { uz: `O‘nliklar: ${ta} + ${tb} + 1 = ${ta + tb + 1}`, ru: `Десятки: ${ta} + ${tb} + 1 = ${ta + tb + 1}`, en: `Tens: ${ta} + ${tb} + 1 = ${ta + tb + 1}` }),
      `${answerWord(l)}: ${p.a} + ${p.b} = ${p.a + p.b}`,
    ];
  },
};

// ---------- 52 − 27: subtracting with borrowing ----------

const subBorrow: Spec<AB> = {
  topic: "subBorrow",
  gen(r) {
    const ta = int(r, 3, 9);
    const ua = int(r, 0, 8);
    const ub = int(r, ua + 1, 9);
    const tb = int(r, 1, ta - 2);
    return { a: ta * 10 + ua, b: tb * 10 + ub };
  },
  valid: (p) =>
    p.a < 100 && p.b >= 10 && p.a % 10 < p.b % 10 && Math.floor(p.a / 10) - 1 - Math.floor(p.b / 10) >= 1,
  answer: (p) => p.a - p.b,
  task: (p) => `${p.a} − ${p.b} = ?`,
  hint: (_p, l) =>
    t(l, {
      uz: "Avval birliklarni ayir. Birliklar yetmasa, bitta o‘nlikni ol — u 10 ta birlik beradi.",
      ru: "Вычитай сначала единицы. Если единиц не хватает — займи один десяток: он даст 10 единиц.",
      en: "Subtract the ones first. If there aren't enough ones, borrow one ten: it gives you 10 ones.",
    }),
  question: (p, l) => ({
    prompt: t(l, {
      uz: `${p.a % 10} − ${p.b % 10} bo‘lmaydi. Bitta o‘nlikni olamiz: 10 + ${p.a % 10} = ?`,
      ru: `Из ${p.a % 10} нельзя вычесть ${p.b % 10}. Займём десяток: 10 + ${p.a % 10} = ?`,
      en: `You can't take ${p.b % 10} from ${p.a % 10}. Borrow a ten: 10 + ${p.a % 10} = ?`,
    }),
    expect: 10 + (p.a % 10),
  }),
  together(p, l) {
    const ua = p.a % 10, ub = p.b % 10, ta = Math.floor(p.a / 10), tb = Math.floor(p.b / 10);
    const big = 10 + ua;
    const us = big - ub;
    const ts = ta - 1 - tb;
    return [
      { prompt: t(l, { uz: `Bitta o‘nlikni oldik: 10 + ${ua} = ?`, ru: `Заняли десяток: 10 + ${ua} = ?`, en: `We borrowed a ten: 10 + ${ua} = ?` }), expect: big },
      { prompt: t(l, { uz: `Birliklarni ayir: ${big} − ${ub} = ?`, ru: `Вычти единицы: ${big} − ${ub} = ?`, en: `Subtract the ones: ${big} − ${ub} = ?` }), expect: us },
      { prompt: t(l, { uz: `O‘nliklar bittaga kamaydi: ${ta} − 1 = ?`, ru: `Десятков стало на один меньше: ${ta} − 1 = ?`, en: `Now there is one ten less: ${ta} − 1 = ?` }), expect: ta - 1 },
      { prompt: t(l, { uz: `O‘nliklarni ayir: ${ta - 1} − ${tb} = ?`, ru: `Вычти десятки: ${ta - 1} − ${tb} = ?`, en: `Subtract the tens: ${ta - 1} − ${tb} = ?` }), expect: ts },
      assembleStep(l, ts, us, p.a - p.b),
    ];
  },
  solved(p, l) {
    const ua = p.a % 10, ub = p.b % 10, ta = Math.floor(p.a / 10), tb = Math.floor(p.b / 10);
    return [
      `${similar(l)}: ${p.a} − ${p.b}`,
      t(l, { uz: `O‘nlikni olamiz: 10 + ${ua} = ${10 + ua}`, ru: `Занимаем десяток: 10 + ${ua} = ${10 + ua}`, en: `Borrow a ten: 10 + ${ua} = ${10 + ua}` }),
      t(l, { uz: `Birliklar: ${10 + ua} − ${ub} = ${10 + ua - ub}`, ru: `Единицы: ${10 + ua} − ${ub} = ${10 + ua - ub}`, en: `Ones: ${10 + ua} − ${ub} = ${10 + ua - ub}` }),
      t(l, { uz: `O‘nliklar: ${ta} − 1 − ${tb} = ${ta - 1 - tb}`, ru: `Десятки: ${ta} − 1 − ${tb} = ${ta - 1 - tb}`, en: `Tens: ${ta} − 1 − ${tb} = ${ta - 1 - tb}` }),
      `${answerWord(l)}: ${p.a} − ${p.b} = ${p.a - p.b}`,
    ];
  },
};

// ---------- Word problems ----------

interface Word {
  a: number;
  b: number;
  A: Person;
  B: Person;
  item: Item;
}

function genWord(r: Rng, lo: [number, number], hi: [number, number]): Word {
  const [A, B] = two(r, PEOPLE);
  return { a: int(r, lo[0], lo[1]), b: int(r, hi[0], hi[1]), A, B, item: pick(r, ITEMS) };
}

/** Grade 3, within 1000: things people really collect by the hundred. */
const genCollection = (r: Rng): Word => ({ ...genWord(r, [210, 680], [25, 190]), item: pick(r, COLLECTIONS) });
/** Grade 4, thousands: money. */
const genMoney = (r: Rng): Word => {
  const w = genWord(r, [60, 450], [12, 55]);
  return { ...w, a: w.a * 100, b: w.b * 100, item: MONEY };
};

const gen = (l: Lang, p: Person) => (l === "ru" ? p.ruGen : l === "uz" ? p.uz : p.en);
const nm = (l: Lang, p: Person) => p[l];
const many = (l: Lang, item: Item) => (l === "uz" ? item.uz : l === "ru" ? item.ru[2] : item.en[1]);

function wordSolved(l: Lang, task: string, sign: "+" | "−", a: number, b: number, res: number, item: Item, why: Tr): string[] {
  return [`${similarTask(l)}: ${task}`, t(l, why), `${fmt(a)} ${sign} ${fmt(b)} = ${fmt(res)}`, `${answerWord(l)}: ${count(l, res, item)}.`];
}

const wordTotal: Spec<Word> = {
  topic: "wordTotal",
  gen: (r, g) => (g === 1 ? genWord(r, [2, 9], [2, 9]) : genWord(r, [11, 60], [11, 39])),
  answer: (p) => p.a + p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz}da ${count(l, p.a, p.item)} bor, ${p.B.uz}da ${count(l, p.b, p.item)} bor. Ularda hammasi bo‘lib nechta ${p.item.uz} bor?`,
      ru: `У ${p.A.ruGen} ${count(l, p.a, p.item)}, у ${p.B.ruGen} ${count(l, p.b, p.item)}. Сколько ${p.item.ru[2]} у них всего?`,
      en: `${p.A.en} has ${count(l, p.a, p.item)}, ${p.B.en} has ${count(l, p.b, p.item)}. How many ${p.item.en[1]} do they have altogether?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Masalani chizib ko‘r: ikki qism va butun. Ikkala qismni bilamiz, butunni — hammasi qanchaligini topamiz.",
      ru: "Нарисуй задачу: две части и целое. Обе части мы знаем, а ищем целое — сколько всего.",
      en: "Draw the problem: two parts and a whole. We know both parts and look for the whole — how many altogether.",
    }),
  question: (_p, l) => ({
    prompt: t(l, {
      uz: "Hammasi qanchaligini topamiz. Qaysi amal kerak?",
      ru: "Ищем, сколько всего. Какое действие нужно?",
      en: "We are looking for how many altogether. Which operation do we need?",
    }),
    expect: ADD,
    options: opOptions(l),
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `${p.A.uz}da nechta ${p.item.uz} bor?`, ru: `Сколько ${p.item.ru[2]} у ${p.A.ruGen}?`, en: `How many ${p.item.en[1]} does ${p.A.en} have?` }), expect: p.a },
    { prompt: t(l, { uz: `${p.B.uz}da-chi?`, ru: `А у ${p.B.ruGen}?`, en: `And ${p.B.en}?` }), expect: p.b },
    { prompt: t(l, { uz: `Qismlarni qo‘shamiz: ${p.a} + ${p.b} = ?`, ru: `Складываем части: ${p.a} + ${p.b} = ?`, en: `Add the parts: ${p.a} + ${p.b} = ?` }), expect: p.a + p.b },
  ],
  solved: (p, l) =>
    wordSolved(l, wordTotal.task(p, l), "+", p.a, p.b, p.a + p.b, p.item, {
      uz: "Hammasini topamiz — qo‘shamiz.",
      ru: "Ищем всё вместе — складываем.",
      en: "We look for the total — so we add.",
    }),
  bar: (p, l) => ({ kind: "total", a: p.a, b: p.b, nameA: nm(l, p.A), nameB: nm(l, p.B) }),
};

const wordRemain: Spec<Word> = {
  topic: "wordRemain",
  gen(r, g) {
    const p = g === 1 ? genWord(r, [11, 18], [3, 9]) : genWord(r, [30, 90], [11, 29]);
    return p;
  },
  valid: (p) => p.b < p.a,
  answer: (p) => p.a - p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz}da ${count(l, p.a, p.item)} bor edi. U ${p.b} ta ${p.item.uzAcc} do‘stiga berdi. Nechta ${p.item.uz} qoldi?`,
      ru: `У ${p.A.ruGen} было ${count(l, p.a, p.item)}. ${p.A.female ? "Она отдала" : "Он отдал"} другу ${countAcc(p.b, p.item)}. Сколько ${p.item.ru[2]} осталось?`,
      en: `${p.A.en} had ${count(l, p.a, p.item)}. ${p.A.female ? "She" : "He"} gave ${count(l, p.b, p.item)} to a friend. How many ${p.item.en[1]} are left?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `Butun — boshida bor bo‘lgani: ${p.a}. Bir qismini berib yubordi. Qolgan qismini topamiz.`,
      ru: `Целое — это сколько было сначала: ${p.a}. Часть отдали. Ищем другую часть — сколько осталось.`,
      en: `The whole is how many there were at first: ${p.a}. Part was given away. We look for the other part — what is left.`,
    }),
  question: (_p, l) => ({
    prompt: t(l, {
      uz: "Bir qismini berib yubordi. Qaysi amal kerak?",
      ru: "Часть отдали. Какое действие нужно?",
      en: "Part was given away. Which operation do we need?",
    }),
    expect: SUB,
    options: opOptions(l),
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Boshida nechta ${p.item.uz} bor edi?`, ru: `Сколько ${p.item.ru[2]} было сначала?`, en: `How many ${p.item.en[1]} were there at first?` }), expect: p.a },
    { prompt: t(l, { uz: "Nechtasini berdi?", ru: "Сколько отдали?", en: "How many were given away?" }), expect: p.b },
    { prompt: t(l, { uz: `Ayiramiz: ${p.a} − ${p.b} = ?`, ru: `Вычитаем: ${p.a} − ${p.b} = ?`, en: `Subtract: ${p.a} − ${p.b} = ?` }), expect: p.a - p.b },
  ],
  solved: (p, l) =>
    wordSolved(l, wordRemain.task(p, l), "−", p.a, p.b, p.a - p.b, p.item, {
      uz: "Qolganini topamiz — ayiramiz.",
      ru: "Ищем, сколько осталось, — вычитаем.",
      en: "We look for what is left — so we subtract.",
    }),
  bar: (p, l) => ({ kind: "remain", a: p.a, b: p.b, nameA: nm(l, p.A), nameB: nm(l, p.B) }),
};

const wordMore: Spec<Word> = {
  topic: "wordMore",
  gen: (r, g) => (g <= 2 ? genWord(r, [11, 50], [3, 19]) : g === 3 ? genCollection(r) : genMoney(r)),
  answer: (p) => p.a + p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz}da ${count(l, p.a, p.item)} bor, ${p.B.uz}da esa ${byMuch(l, p.b, p.item)} ko‘p. ${p.B.uz}da ${howMany(p.item)} bor?`,
      ru: `У ${p.A.ruGen} ${count(l, p.a, p.item)}, а у ${p.B.ruGen} на ${byMuch(l, p.b, p.item)} больше. Сколько ${p.item.ru[2]} у ${p.B.ruGen}?`,
      en: `${p.A.en} has ${count(l, p.a, p.item)}. ${p.B.en} has ${byMuch(l, p.b, p.item)} more. How many ${p.item.en[1]} does ${p.B.en} have?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `«${byMuch(l, p.b, p.item)} ko‘p» — demak, ${p.A.uz}dagicha va yana ${byMuch(l, p.b, p.item)}.`,
      ru: `«На ${fmt(p.b)} больше» — значит, столько же, сколько у ${p.A.ruGen}, и ещё ${fmt(p.b)}.`,
      en: `"${fmt(p.b)} more" means as many as ${p.A.en} has, and ${fmt(p.b)} more.`,
    }),
  question: (_p, l) => ({
    prompt: t(l, { uz: "Qaysi amal kerak?", ru: "Какое действие нужно?", en: "Which operation do we need?" }),
    expect: ADD,
    options: opOptions(l),
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `${p.A.uz}da ${howMany(p.item)} bor?`, ru: `Сколько ${p.item.ru[2]} у ${p.A.ruGen}?`, en: `How many ${p.item.en[1]} does ${p.A.en} have?` }), expect: p.a },
    { prompt: t(l, { uz: `${p.B.uz}da qancha ko‘p?`, ru: `На сколько больше у ${p.B.ruGen}?`, en: `How many more does ${p.B.en} have?` }), expect: p.b },
    { prompt: t(l, { uz: `Qo‘shamiz: ${fmt(p.a)} + ${fmt(p.b)} = ?`, ru: `Складываем: ${fmt(p.a)} + ${fmt(p.b)} = ?`, en: `Add: ${fmt(p.a)} + ${fmt(p.b)} = ?` }), expect: p.a + p.b },
  ],
  solved: (p, l) =>
    wordSolved(l, wordMore.task(p, l), "+", p.a, p.b, p.a + p.b, p.item, {
      uz: "«Ko‘p» — shunchasi va yana — qo‘shamiz.",
      ru: "«На … больше» — столько же и ещё — складываем.",
      en: '"More" means the same and some extra — so we add.',
    }),
  bar: (p, l) => ({ kind: "more", a: p.a, b: p.b, nameA: nm(l, p.A), nameB: nm(l, p.B) }),
};

const wordLess: Spec<Word> = {
  topic: "wordLess",
  gen: (r, g) => (g <= 2 ? genWord(r, [20, 60], [3, 15]) : g === 3 ? genCollection(r) : genMoney(r)),
  // The hint shows b, so the answer a − b must differ from it.
  valid: (p) => p.a - p.b >= 2 && p.a - p.b !== p.b,
  answer: (p) => p.a - p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz}da ${count(l, p.a, p.item)} bor, ${p.B.uz}da esa ${byMuch(l, p.b, p.item)} kam. ${p.B.uz}da ${howMany(p.item)} bor?`,
      ru: `У ${p.A.ruGen} ${count(l, p.a, p.item)}, а у ${p.B.ruGen} на ${byMuch(l, p.b, p.item)} меньше. Сколько ${p.item.ru[2]} у ${p.B.ruGen}?`,
      en: `${p.A.en} has ${count(l, p.a, p.item)}. ${p.B.en} has ${byMuch(l, p.b, p.item)} ${p.item.money ? "less" : "fewer"}. How many ${p.item.en[1]} does ${p.B.en} have?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `«${byMuch(l, p.b, p.item)} kam» — demak, ${p.A.uz}dagidan ${byMuch(l, p.b, p.item)} kam.`,
      ru: `«На ${fmt(p.b)} меньше» — значит, столько же, сколько у ${p.A.ruGen}, но без ${fmt(p.b)}.`,
      en: `"${fmt(p.b)} fewer" means as many as ${p.A.en} has, but without ${fmt(p.b)}.`,
    }),
  question: (_p, l) => ({
    prompt: t(l, { uz: "Qaysi amal kerak?", ru: "Какое действие нужно?", en: "Which operation do we need?" }),
    expect: SUB,
    options: opOptions(l),
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `${p.A.uz}da ${howMany(p.item)} bor?`, ru: `Сколько ${p.item.ru[2]} у ${p.A.ruGen}?`, en: `How many ${p.item.en[1]} does ${p.A.en} have?` }), expect: p.a },
    { prompt: t(l, { uz: `${p.B.uz}da qancha kam?`, ru: `На сколько меньше у ${p.B.ruGen}?`, en: `How many fewer does ${p.B.en} have?` }), expect: p.b },
    { prompt: t(l, { uz: `Ayiramiz: ${fmt(p.a)} − ${fmt(p.b)} = ?`, ru: `Вычитаем: ${fmt(p.a)} − ${fmt(p.b)} = ?`, en: `Subtract: ${fmt(p.a)} − ${fmt(p.b)} = ?` }), expect: p.a - p.b },
  ],
  solved: (p, l) =>
    wordSolved(l, wordLess.task(p, l), "−", p.a, p.b, p.a - p.b, p.item, {
      uz: "«Kam» — shunchasidan olib tashlaymiz — ayiramiz.",
      ru: "«На … меньше» — столько же, но без части — вычитаем.",
      en: '"Fewer" means the same minus some — so we subtract.',
    }),
  bar: (p, l) => ({ kind: "less", a: p.a, b: p.b, nameA: nm(l, p.A), nameB: nm(l, p.B) }),
};

// ---------- Multiplication and division ----------

/** The tables of grade 2; 6 to 9 come in grade 3 (Singapore syllabus). */
const EASY_TABLES = [2, 3, 4, 5, 10];

const sumOf = (x: number, times: number) => Array.from({ length: times }, () => x).join(" + ");

const mult: Spec<AB> = {
  topic: "mult",
  gen: (r, g) => (g <= 2 ? { a: pick(r, EASY_TABLES), b: int(r, 2, 9) } : { a: int(r, 6, 9), b: int(r, 3, 9) }),
  valid: (p) => p.a >= 2 && p.b >= 2 && p.a <= 10 && p.b <= 10,
  answer: (p) => p.a * p.b,
  task: (p) => `${p.a} × ${p.b} = ?`,
  hint: (p, l) =>
    t(l, {
      uz: `Ko‘paytirish — bir xil sonlarni qo‘shish. ${p.a} × ${p.b} — bu ${p.b} marta ${p.a}: ${p.a} + ${p.a} + …`,
      ru: `Умножение — это сложение одинаковых чисел. ${p.a} × ${p.b} — это ${p.b} ${ruPlural(p.b, ["раз", "раза", "раз"])} по ${p.a}: ${p.a} + ${p.a} + …`,
      en: `Multiplication is adding equal numbers. ${p.a} × ${p.b} means ${p.b} times ${p.a}: ${p.a} + ${p.a} + …`,
    }),
  question: (p, l) => ({
    prompt: t(l, {
      uz: `${p.a} sonini necha marta qo‘shish kerak?`,
      ru: `Сколько раз нужно сложить число ${p.a}?`,
      en: `How many times do we add ${p.a}?`,
    }),
    expect: p.b,
  }),
  together(p, l) {
    const steps: Step[] = [];
    for (let k = 2; k <= p.b; k++) {
      const eq = `${(k - 1) * p.a} + ${p.a} = ?`;
      const lead =
        k === 2
          ? t(l, { uz: "Boshlaymiz", ru: "Начнём", en: "Let's start" })
          : k === p.b
            ? t(l, { uz: "Va oxirgi marta", ru: "И последний раз", en: "And the last time" })
            : t(l, { uz: `Yana ${p.a}`, ru: `Ещё ${p.a}`, en: `One more ${p.a}` });
      steps.push({ prompt: `${lead}: ${eq}`, expect: k * p.a });
    }
    return steps;
  },
  solved: (p, l) => [`${similar(l)}: ${p.a} × ${p.b}`, `${sumOf(p.a, p.b)} = ${p.a * p.b}`, `${answerWord(l)}: ${p.a} × ${p.b} = ${p.a * p.b}`],
};

/** a = divisor, b = quotient; the task is (a·b) : a. */
const div: Spec<AB> = {
  topic: "div",
  gen: (r, g) => ({ a: g <= 2 ? pick(r, EASY_TABLES) : int(r, 6, 9), b: int(r, 3, 9) }),
  // The hint and question show a and 2a, so the answer must differ from both.
  valid: (p) => p.b >= 3 && p.b <= 9 && p.a >= 2 && p.b !== p.a && p.b !== 2 * p.a,
  answer: (p) => p.b,
  task: (p, l) => `${p.a * p.b} ${l === "en" ? "÷" : ":"} ${p.a} = ?`,
  hint: (p, l) =>
    t(l, {
      uz: `Bo‘lish — teng bo‘lish. ${p.a * p.b} ichida ${p.a} necha marta borligini topamiz.`,
      ru: `Деление — это поровну. Узнаем, сколько раз по ${p.a} помещается в ${p.a * p.b}.`,
      en: `Division means sharing equally. Let's find how many times ${p.a} fits into ${p.a * p.b}.`,
    }),
  question: (p, l) => ({
    prompt: t(l, {
      uz: `${p.a} tadan sanaymiz: ${p.a}, ${2 * p.a}, … Keyingi son qaysi?`,
      ru: `Считаем по ${p.a}: ${p.a}, ${2 * p.a}, … Какое число следующее?`,
      en: `Count by ${p.a}: ${p.a}, ${2 * p.a}, … What comes next?`,
    }),
    expect: 3 * p.a,
  }),
  together(p, l) {
    const n = p.a * p.b;
    const steps: Step[] = [];
    for (let k = 1; k < p.b; k++) {
      const eq = `${k * p.a} + ${p.a} = ?`;
      const lead = k === 1 ? t(l, { uz: `${p.a} tadan yig‘amiz`, ru: `Набираем по ${p.a}`, en: `Count up by ${p.a}` }) : t(l, { uz: "Yana", ru: "Ещё", en: "Again" });
      steps.push({ prompt: `${lead}: ${eq}`, expect: (k + 1) * p.a });
    }
    steps.push({
      prompt: t(l, {
        uz: `Mana ${n} hosil bo‘ldi. Necha marta ${p.a} oldik? Qadamlarni sana.`,
        ru: `Мы дошли до ${n}. Сколько раз мы взяли по ${p.a}? Посчитай шаги.`,
        en: `We reached ${n}. How many times did we take ${p.a}? Count the steps.`,
      }),
      expect: p.b,
    });
    return steps;
  },
  solved: (p, l) => {
    const n = p.a * p.b;
    const sign = l === "en" ? "÷" : ":";
    return [`${similar(l)}: ${n} ${sign} ${p.a}`, `${sumOf(p.a, p.b)} = ${n}`, `${answerWord(l)}: ${n} ${sign} ${p.a} = ${p.b}`];
  },
};

/** 23 × 4: split into tens and ones. a = two-digit number, b = one digit. */
const mult2d: Spec<AB> = {
  topic: "mult2d",
  gen: (r) => ({ a: int(r, 1, 9) * 10 + int(r, 1, 9), b: int(r, 2, 9) }),
  valid: (p) => p.a >= 11 && p.a <= 99 && p.a % 10 !== 0 && p.b >= 2 && p.b <= 9,
  answer: (p) => p.a * p.b,
  task: (p) => `${p.a} × ${p.b} = ?`,
  hint: (p, l) => {
    const T = Math.floor(p.a / 10) * 10;
    return t(l, {
      uz: `${p.a} sonini xonalarga ajrat: ${T} va ${p.a % 10}. Har bir qismni alohida ko‘paytir.`,
      ru: `Разложи ${p.a} на десятки и единицы: ${T} и ${p.a % 10}. Умножь каждую часть.`,
      en: `Split ${p.a} into tens and ones: ${T} and ${p.a % 10}. Multiply each part.`,
    });
  },
  question: (p, l) => {
    const T = Math.floor(p.a / 10) * 10;
    return {
      prompt: t(l, { uz: `O‘nliklardan boshla: ${T} × ${p.b} = ?`, ru: `Начни с десятков: ${T} × ${p.b} = ?`, en: `Start with the tens: ${T} × ${p.b} = ?` }),
      expect: T * p.b,
    };
  },
  together(p, l) {
    const T = Math.floor(p.a / 10) * 10;
    const u = p.a % 10;
    return [
      { prompt: t(l, { uz: `O‘nliklar: ${T} × ${p.b} = ?`, ru: `Десятки: ${T} × ${p.b} = ?`, en: `Tens: ${T} × ${p.b} = ?` }), expect: T * p.b },
      { prompt: t(l, { uz: `Birliklar: ${u} × ${p.b} = ?`, ru: `Единицы: ${u} × ${p.b} = ?`, en: `Ones: ${u} × ${p.b} = ?` }), expect: u * p.b },
      { prompt: t(l, { uz: `Qo‘sh: ${T * p.b} + ${u * p.b} = ?`, ru: `Сложи: ${T * p.b} + ${u * p.b} = ?`, en: `Add: ${T * p.b} + ${u * p.b} = ?` }), expect: p.a * p.b },
    ];
  },
  solved: (p, l) => {
    const T = Math.floor(p.a / 10) * 10;
    const u = p.a % 10;
    return [
      `${similar(l)}: ${p.a} × ${p.b}`,
      `${T} × ${p.b} = ${T * p.b}`,
      `${u} × ${p.b} = ${u * p.b}`,
      `${T * p.b} + ${u * p.b} = ${p.a * p.b}`,
      `${answerWord(l)}: ${p.a} × ${p.b} = ${p.a * p.b}`,
    ];
  },
};


// ---------- 13 − 5: subtracting through ten (grade 1) ----------

const sub10: Spec<AB> = {
  topic: "sub10",
  gen(r) {
    const u = int(r, 1, 8);
    return { a: 10 + u, b: int(r, u + 1, 9) };
  },
  answer: (p) => p.a - p.b,
  task: (p) => `${p.a} − ${p.b} = ?`,
  hint: (p, l) =>
    t(l, {
      uz: `Avval 10 gacha ayir: ${p.a} − ? = 10. Keyin qolganini ayir.`,
      ru: `Сначала вычти до 10: ${p.a} − ? = 10. Потом вычти остальное.`,
      en: `First go down to 10: ${p.a} − ? = 10. Then take away the rest.`,
    }),
  // The number taken first must not be the answer itself.
  valid: (p) => p.a - 10 !== p.a - p.b,
  question: (p, l) => ({
    prompt: t(l, {
      uz: `${p.a} − ? = 10. So‘roq belgisi o‘rnida qaysi son turadi?`,
      ru: `${p.a} − ? = 10. Какое число вместо знака вопроса?`,
      en: `${p.a} − ? = 10. Which number goes in place of the question mark?`,
    }),
    expect: p.a - 10,
  }),
  together(p, l) {
    const u = p.a - 10;
    const rest = p.b - u;
    return [
      { prompt: t(l, { uz: `Avval 10 gacha ayiramiz: ${p.a} − ? = 10`, ru: `Сначала вычтем до 10: ${p.a} − ? = 10`, en: `First go down to 10: ${p.a} − ? = 10` }), expect: u },
      { prompt: t(l, { uz: `${u} tasini ayirdik. Yana qancha ayirish kerak? ${p.b} − ${u} = ?`, ru: `Мы вычли ${u}. Сколько ещё нужно вычесть? ${p.b} − ${u} = ?`, en: `We took away ${u}. How many more to take away? ${p.b} − ${u} = ?` }), expect: rest },
      { prompt: t(l, { uz: `Endi oson: 10 − ${rest} = ?`, ru: `Теперь легко: 10 − ${rest} = ?`, en: `Now it's easy: 10 − ${rest} = ?` }), expect: p.a - p.b },
    ];
  },
  solved(p, l) {
    const u = p.a - 10;
    const rest = p.b - u;
    return [`${similar(l)}: ${p.a} − ${p.b}`, `${p.a} − ${u} = 10`, `${p.b} − ${u} = ${rest}`, `10 − ${rest} = ${10 - rest}`, `${answerWord(l)}: ${p.a} − ${p.b} = ${10 - rest}`];
  },
  own: (p) => ({ kind: "objects", emoji: "⭐", counts: [10, p.a - 10] }),
  frames(p, l) {
    const u = p.a - 10;
    const rest = p.b - u;
    const visual = (crossed: number): Visual => ({ kind: "objects", emoji: "⭐", counts: [10, u], crossed });
    return [
      { text: t(l, { uz: `${p.a} − ${p.b}. Chizamiz: 10 ta va yana ${u} ta.`, ru: `${p.a} − ${p.b}. Нарисуем: 10 и ещё ${u}.`, en: `${p.a} − ${p.b}. Let's draw 10 and ${u} more.` }), visual: visual(0) },
      { text: t(l, { uz: `Avval ${u} tasini olib tashlaymiz. 10 ta qoldi.`, ru: `Сначала уберём ${u}. Осталось 10.`, en: `First take away ${u}. 10 are left.` }), visual: visual(u) },
      { text: t(l, { uz: `Yana ${rest} tasini olib tashlaymiz. 10 − ${rest} = ${10 - rest}`, ru: `Уберём ещё ${rest}. 10 − ${rest} = ${10 - rest}`, en: `Take away ${rest} more. 10 − ${rest} = ${10 - rest}` }), visual: visual(p.b) },
      { text: `${p.a} − ${p.b} = ${10 - rest}` },
    ];
  },
};

// ---------- 345 + 278, 34 512 + 21 739: the column method, digit by digit (grades 3 and 4) ----------

const PLACES: Tr[] = [
  { uz: "Birliklar", ru: "Единицы", en: "Ones" },
  { uz: "O‘nliklar", ru: "Десятки", en: "Tens" },
  { uz: "Yuzliklar", ru: "Сотни", en: "Hundreds" },
  { uz: "Mingliklar", ru: "Тысячи", en: "Thousands" },
  { uz: "O‘n mingliklar", ru: "Десятки тысяч", en: "Ten thousands" },
];

/** Digits from the ones up: 345 → [5, 4, 3]. */
const digitsUp = (n: number) => String(n).split("").reverse().map(Number);
const fromDigitsUp = (ds: number[]) => Number([...ds].reverse().join(""));

interface ColumnStep {
  /** The digits of the task in this place, after borrowing. */
  x: number;
  y: number;
  /** 1 when a ten came over from the place before (added) or was borrowed from here (subtracted). */
  moved: number;
  /** True when this place borrows from the next one. */
  borrows: boolean;
  /** What the child gets in this place, e.g. 13. */
  value: number;
  /** The digit written under the line, e.g. 3. */
  digit: number;
}

function columnSteps(p: AB, op: "+" | "−"): ColumnStep[] {
  const xs = digitsUp(p.a);
  const ys = digitsUp(p.b);
  let moved = 0;
  return xs.map((d, i) => {
    const y = ys[i];
    const cur = moved;
    if (op === "+") {
      const value = d + y + cur;
      moved = value >= 10 ? 1 : 0;
      return { x: d, y, moved: cur, borrows: false, value, digit: value % 10 };
    }
    const left = d - cur;
    const borrows = left < y;
    moved = borrows ? 1 : 0;
    const x = borrows ? left + 10 : left;
    return { x, y, moved: cur, borrows, value: x - y, digit: x - y };
  });
}

/** The column with the places before `upTo` filled in and the rest empty. */
function columnVisual(p: AB, op: "+" | "−", upTo: number): Visual {
  const steps = columnSteps(p, op);
  const down = steps.map((_, i) => steps.length - 1 - i);
  return {
    kind: "column",
    a: p.a,
    b: p.b,
    op,
    result: down.map((i) => (i < upTo ? String(steps[i].digit) : "?")).join(""),
    // A small 1 over the next place when adding, a dot over the place a ten was borrowed from.
    marks: down.map((i) => (i <= upTo && steps[i].moved ? (op === "+" ? "1" : "•") : " ")).join(""),
  };
}

function columnPrompt(s: ColumnStep, i: number, op: "+" | "−", l: Lang): string {
  const place = t(l, PLACES[i]);
  if (op === "+") return `${place}. ${s.x} + ${s.y}${s.moved ? " + 1" : ""}`;
  const taken = s.moved ? t(l, { uz: " Bittasini olgan edik.", ru: " Один мы уже заняли.", en: " We borrowed one from here." }) : "";
  const borrow = s.borrows ? t(l, { uz: " Yetmaydi, keyingi xonadan 10 olamiz.", ru: " Не хватает, занимаем 10 у соседа слева.", en: " Not enough, so borrow 10 from the next place." }) : "";
  return `${place}.${taken}${borrow} ${s.x} − ${s.y}`;
}

function columnSpec(topic: "addBig" | "subBig", op: "+" | "−"): Spec<AB> {
  const answer = (p: AB) => (op === "+" ? p.a + p.b : p.a - p.b);
  const start = (p: AB, l: Lang) => columnPrompt(columnSteps(p, op)[0], 0, op, l);
  return {
    topic,
    gen(r, g) {
      // 3 digits in grade 2, 4 in grade 3, 5 in grade 4, as in the Singapore syllabus.
      const n = g + 1;
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < n; i++) {
        const top = i === n - 1;
        if (op === "+") {
          xs.push(top ? int(r, 1, 5) : int(r, 1, 9));
          ys.push(top ? int(r, 1, 3) : int(r, 1, 9));
        } else {
          xs.push(top ? int(r, 4, 9) : int(r, 1, 9));
          ys.push(top ? int(r, 1, 2) : int(r, 1, 9));
        }
      }
      return { a: fromDigitsUp(xs), b: fromDigitsUp(ys) };
    },
    // One ten is always carried or borrowed at the start, and the answer has as many digits as the task.
    valid: (p) => {
      const s = columnSteps(p, op);
      return (op === "+" ? s[0].value >= 10 : s[0].borrows) && String(answer(p)).length === String(p.a).length;
    },
    answer,
    task: (p) => `${fmt(p.a)} ${op} ${fmt(p.b)} = ?`,
    hint: (_p, l) =>
      op === "+"
        ? t(l, {
            uz: "Ustun shaklida yoz: xona ostiga xona. Birliklardan boshla. 10 yoki undan ko‘p chiqsa, 1 ni keyingi xonaga o‘tkaz.",
            ru: "Запиши столбиком: разряд под разрядом. Начни с единиц. Если получилось 10 или больше, 1 перенеси в следующий разряд.",
            en: "Write it in a column, place under place. Start with the ones. If you get 10 or more, carry 1 to the next place.",
          })
        : t(l, {
            uz: "Ustun shaklida yoz: xona ostiga xona. Birliklardan boshla. Yetmasa, keyingi xonadan 1 ta ol — u 10 ta beradi.",
            ru: "Запиши столбиком: разряд под разрядом. Начни с единиц. Если не хватает, займи 1 в следующем разряде: это 10 единиц.",
            en: "Write it in a column, place under place. Start with the ones. If there aren't enough, borrow 1 from the next place: it gives you 10.",
          }),
    question: (p, l) => ({ prompt: `${start(p, l)} = ?`, expect: columnSteps(p, op)[0].value, visual: columnVisual(p, op, 0) }),
    together(p, l) {
      const steps = columnSteps(p, op);
      return [
        ...steps.map((s, i) => ({ prompt: `${columnPrompt(s, i, op, l)} = ?`, expect: s.value, visual: columnVisual(p, op, i) })),
        {
          prompt: t(l, { uz: "Hamma xonalar tayyor. Butun javobni yoz.", ru: "Все разряды готовы. Запиши весь ответ.", en: "All the places are done. Write the whole answer." }),
          expect: answer(p),
          visual: columnVisual(p, op, steps.length - 1),
        },
      ];
    },
    solved: (p, l) => [
      `${similar(l)}. ${fmt(p.a)} ${op} ${fmt(p.b)}`,
      ...columnSteps(p, op).map((s, i) => `${columnPrompt(s, i, op, l)} = ${s.value}`),
      `${answerWord(l)}. ${fmt(p.a)} ${op} ${fmt(p.b)} = ${fmt(answer(p))}`,
    ],
    own: (p) => columnVisual(p, op, 0),
    frames(p, l) {
      const steps = columnSteps(p, op);
      return [
        { text: t(l, { uz: "Xonani xona ostiga yozamiz.", ru: "Запишем разряд под разрядом.", en: "Write place under place." }), visual: columnVisual(p, op, 0) },
        ...steps.map((s, i) => ({ text: `${columnPrompt(s, i, op, l)} = ${s.value}`, visual: columnVisual(p, op, i + 1) })),
        { text: `${fmt(p.a)} ${op} ${fmt(p.b)} = ${fmt(answer(p))}` },
      ];
    },
  };
}

const addBig = columnSpec("addBig", "+");
const subBig = columnSpec("subBig", "−");

// ---------- 234 × 6 and 756 : 6: by place value (grades 3 and 4) ----------

/** 234 → [200, 30, 4]. */
const placeParts = (n: number) =>
  digitsUp(n)
    .map((d, i) => d * 10 ** i)
    .reverse()
    .filter((x) => x > 0);
const sumText = (xs: number[]) => xs.map(fmt).join(" + ");

const multBig: Spec<AB> = {
  topic: "multBig",
  gen: (r, g) => ({ a: (g >= 4 ? int(r, 1, 9) * 1000 : 0) + int(r, 1, 9) * 100 + int(r, 1, 9) * 10 + int(r, 1, 9), b: int(r, 3, 9) }),
  answer: (p) => p.a * p.b,
  task: (p) => `${fmt(p.a)} × ${p.b} = ?`,
  hint: (p, l) =>
    t(l, {
      uz: `${fmt(p.a)} sonini xonalarga ajrat: ${sumText(placeParts(p.a))}. Har bir qismni ${p.b} ga ko‘paytir va natijalarni qo‘sh.`,
      ru: `Разложи ${fmt(p.a)} по разрядам: ${sumText(placeParts(p.a))}. Умножь каждую часть на ${p.b} и сложи.`,
      en: `Split ${fmt(p.a)} by place: ${sumText(placeParts(p.a))}. Multiply each part by ${p.b} and add.`,
    }),
  question: (p, l) => {
    const first = placeParts(p.a)[0];
    return { prompt: t(l, { uz: `Eng katta qismdan boshla. ${fmt(first)} × ${p.b} = ?`, ru: `Начни с самой большой части. ${fmt(first)} × ${p.b} = ?`, en: `Start with the biggest part. ${fmt(first)} × ${p.b} = ?` }), expect: first * p.b };
  },
  together: (p, l) => [
    ...placeParts(p.a).map((x) => ({ prompt: `${fmt(x)} × ${p.b} = ?`, expect: x * p.b })),
    {
      prompt: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add them up." })} ${sumText(placeParts(p.a).map((x) => x * p.b))} = ?`,
      expect: p.a * p.b,
    },
  ],
  solved: (p, l) => [
    `${similar(l)}. ${fmt(p.a)} × ${p.b}`,
    ...placeParts(p.a).map((x) => `${fmt(x)} × ${p.b} = ${fmt(x * p.b)}`),
    `${sumText(placeParts(p.a).map((x) => x * p.b))} = ${fmt(p.a * p.b)}`,
  ],
  own: (p) => ({ kind: "column", a: p.a, b: p.b, op: "×", result: "?".repeat(String(p.a).length + 1) }),
  frames: (p, l) => [
    {
      text: t(l, { uz: `${fmt(p.a)} × ${p.b}. Xonalarga ajratamiz: ${sumText(placeParts(p.a))}.`, ru: `${fmt(p.a)} × ${p.b}. Разложим по разрядам: ${sumText(placeParts(p.a))}.`, en: `${fmt(p.a)} × ${p.b}. Split by place: ${sumText(placeParts(p.a))}.` }),
      visual: { kind: "column", a: p.a, b: p.b, op: "×", result: "?".repeat(String(p.a).length + 1) },
    },
    { text: placeParts(p.a).map((x) => `${fmt(x)} × ${p.b} = ${fmt(x * p.b)}`).join(",  ") },
    { text: `${sumText(placeParts(p.a).map((x) => x * p.b))} = ${fmt(p.a * p.b)}` },
    { text: t(l, { uz: "Ustun shaklida bunday yoziladi:", ru: "Столбиком это записывают так:", en: "In a column it looks like this:" }), visual: { kind: "column", a: p.a, b: p.b, op: "×", result: `${p.a * p.b}` } },
  ],
};

/** a = divisor, b = quotient (two digits in grade 3, three in grade 4); the task is (a·b) : a. */
const divBig: Spec<AB> = {
  topic: "divBig",
  gen(r, g) {
    if (g >= 4) return { a: int(r, 3, 9), b: int(r, 1, 3) * 100 + int(r, 1, 9) * 10 + int(r, 1, 9) };
    const a = int(r, 2, 9);
    return { a, b: int(r, 1, 9) * 10 + int(r, 1, 9) };
  },
  // The hint shows the parts of the dividend, so none of them may be the answer.
  valid: (p) => (p.b >= 100 ? p.a * p.b >= 1000 : true) && !placeParts(p.b).some((x) => x * p.a === p.b),
  answer: (p) => p.b,
  task: (p, l) => `${fmt(p.a * p.b)} ${l === "en" ? "÷" : ":"} ${p.a} = ?`,
  hint: (p, l) => {
    const parts = sumText(placeParts(p.b).map((x) => x * p.a));
    const n = fmt(p.a * p.b);
    return t(l, {
      uz: `${n} sonini ${p.a} ga oson bo‘linadigan qismlarga ajrat: ${parts}. Har bir qismni bo‘l.`,
      ru: `Разложи ${n} на части, которые легко делить на ${p.a}: ${parts}. Раздели каждую часть.`,
      en: `Split ${n} into parts that are easy to divide by ${p.a}: ${parts}. Divide each part.`,
    });
  },
  question: (p, l) => {
    const first = placeParts(p.b)[0];
    return {
      prompt: `${t(l, { uz: "Eng katta qismdan boshla.", ru: "Начни с самой большой части.", en: "Start with the biggest part." })} ${fmt(first * p.a)} ${l === "en" ? "÷" : ":"} ${p.a} = ?`,
      expect: first,
    };
  },
  together: (p, l) => [
    ...placeParts(p.b).map((x) => ({ prompt: `${fmt(x * p.a)} ${l === "en" ? "÷" : ":"} ${p.a} = ?`, expect: x })),
    { prompt: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add them up." })} ${sumText(placeParts(p.b))} = ?`, expect: p.b },
  ],
  solved: (p, l) => {
    const sign = l === "en" ? "÷" : ":";
    return [
      `${similar(l)}. ${fmt(p.a * p.b)} ${sign} ${p.a}`,
      `${fmt(p.a * p.b)} = ${sumText(placeParts(p.b).map((x) => x * p.a))}`,
      ...placeParts(p.b).map((x) => `${fmt(x * p.a)} ${sign} ${p.a} = ${x}`),
      `${sumText(placeParts(p.b))} = ${p.b}`,
    ];
  },
  own: (p) => ({ kind: "bar", spec: { kind: "share", a: p.a * p.b, b: p.a, nameA: "", nameB: "" } }),
  frames: (p, l) => {
    const sign = l === "en" ? "÷" : ":";
    const n = fmt(p.a * p.b);
    return [
      {
        text: t(l, { uz: `${n} ${sign} ${p.a}. ${p.a} ta teng qismga bo‘lamiz.`, ru: `${n} ${sign} ${p.a}. Делим на ${p.a} ${ruPlural(p.a, ["равную часть", "равные части", "равных частей"])}.`, en: `${n} ${sign} ${p.a}. Share it into ${p.a} equal parts.` }),
        visual: divBig.own!(p, l),
      },
      { text: t(l, { uz: `Qulay qismlarga ajratamiz. ${n} = ${sumText(placeParts(p.b).map((x) => x * p.a))}`, ru: `Разложим на удобные части. ${n} = ${sumText(placeParts(p.b).map((x) => x * p.a))}`, en: `Split into easy parts. ${n} = ${sumText(placeParts(p.b).map((x) => x * p.a))}` }) },
      { text: placeParts(p.b).map((x) => `${fmt(x * p.a)} ${sign} ${p.a} = ${x}`).join(",  ") },
      { text: `${sumText(placeParts(p.b))} = ${p.b}` },
    ];
  },
};

// ---------- «в 3 раза больше», «раздал поровну» (grades 3 and 4) ----------

const MUL = 3;
const DIV = 4;
function fourOptions(l: Lang): Step["options"] {
  return [
    ...opOptions(l)!,
    { label: t(l, { uz: "× ko‘paytirish", ru: "× умножить", en: "× multiply" }), value: MUL },
    { label: t(l, { uz: ": bo‘lish", ru: ": разделить", en: "÷ divide" }), value: DIV },
  ];
}

const wordTimes: Spec<Word> = {
  topic: "wordTimes",
  gen(r, g) {
    const w = genWord(r, [4, 15], [2, 6]);
    return g >= 4 ? { ...w, a: int(r, 12, 45) * 100, b: int(r, 3, 8), item: MONEY } : w;
  },
  answer: (p) => p.a * p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz}da ${count(l, p.a, p.item)} bor, ${p.B.uz}da esa ${p.b} marta ko‘p. ${p.B.uz}da ${howMany(p.item)} bor?`,
      ru: `У ${p.A.ruGen} ${count(l, p.a, p.item)}, а у ${p.B.ruGen} в ${p.b} ${ruPlural(p.b, ["раз", "раза", "раз"])} больше. Сколько ${p.item.ru[2]} у ${p.B.ruGen}?`,
      en: `${p.A.en} has ${count(l, p.a, p.item)}. ${p.B.en} has ${p.b} times as many. How many ${p.item.en[1]} does ${p.B.en} have?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `«${p.b} marta ko‘p» — bu ${p.A.uz}dagicha ${p.b} ta bir xil bo‘lak. «${p.b} ta ko‘p» bilan adashtirma!`,
      ru: `«В ${p.b} ${ruPlural(p.b, ["раз", "раза", "раз"])} больше» — это ${p.b} ${ruPlural(p.b, ["одинаковый кусочек", "одинаковых кусочка", "одинаковых кусочков"])}, каждый как у ${p.A.ruGen}. Не путай с «на ${p.b} больше»!`,
      en: `"${p.b} times as many" means ${p.b} equal pieces, each like ${p.A.en}'s. Don't mix it up with "${p.b} more"!`,
    }),
  question: (_p, l) => ({ prompt: t(l, { uz: "Qaysi amal kerak?", ru: "Какое действие нужно?", en: "Which operation do we need?" }), expect: MUL, options: fourOptions(l) }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Bitta bo‘lak — ${p.A.uz}dagicha. U qancha?`, ru: `Один кусочек — как у ${p.A.ruGen}. Сколько это?`, en: `One piece is what ${p.A.en} has. How many is that?` }), expect: p.a },
    { prompt: t(l, { uz: `${p.B.uz}da nechta shunday bo‘lak bor?`, ru: `Сколько таких кусочков у ${p.B.ruGen}?`, en: `How many such pieces does ${p.B.en} have?` }), expect: p.b },
    { prompt: t(l, { uz: `Ko‘paytiramiz. ${fmt(p.a)} × ${p.b} = ?`, ru: `Умножаем. ${fmt(p.a)} × ${p.b} = ?`, en: `Multiply. ${fmt(p.a)} × ${p.b} = ?` }), expect: p.a * p.b },
  ],
  solved: (p, l) => [`${similarTask(l)}: ${wordTimes.task(p, l)}`, t(l, TIMES_WHY), `${fmt(p.a)} × ${p.b} = ${fmt(p.a * p.b)}`, `${answerWord(l)}: ${count(l, p.a * p.b, p.item)}.`],
  bar: (p, l) => ({ kind: "times", a: p.a, b: p.b, nameA: nm(l, p.B), nameB: "" }),
  own: (p, l) => ({ kind: "bar", spec: wordTimes.bar!(p, l) }),
  frames: (p, l) => [
    { text: `${similarTask(l)}: ${wordTimes.task(p, l)}`, visual: wordTimes.own!(p, l) },
    { text: t(l, TIMES_WHY), visual: wordTimes.own!(p, l) },
    { text: `${fmt(p.a)} × ${p.b} = ${fmt(p.a * p.b)}. ${answerWord(l)}: ${count(l, p.a * p.b, p.item)}.` },
  ],
};
const TIMES_WHY: Tr = {
  uz: "«Marta ko‘p» — bir xil bo‘laklar, shuning uchun ko‘paytiramiz.",
  ru: "«В … раз больше» — одинаковые кусочки, поэтому умножаем.",
  en: "“Times as many” means equal pieces, so we multiply.",
};

/** a = what was shared, b = the number of friends. */
const wordShare: Spec<Word> = {
  topic: "wordShare",
  gen(r, g) {
    const w = genWord(r, [3, 12], [2, 9]);
    if (g < 4) return { ...w, a: w.a * w.b };
    const b = int(r, 3, 8);
    return { ...w, a: int(r, 12, 60) * 100 * b, b, item: MONEY };
  },
  valid: (p) => p.a / p.b !== p.b,
  answer: (p) => p.a / p.b,
  task: (p, l) =>
    t(l, {
      uz: `${p.A.uz} ${p.item.money ? fmt(p.a) : `${p.a} ta`} ${p.item.uzAcc} ${p.b} ta do‘stiga teng bo‘lib berdi. Har biriga ${howMany(p.item)} tegdi?`,
      ru: `${p.A.ru} ${p.A.female ? "раздала" : "раздал"} ${countAcc(p.a, p.item)} ${p.b} друзьям поровну. Сколько ${p.item.ru[2]} получил каждый?`,
      en: `${p.A.en} shared ${count(l, p.a, p.item)} equally among ${p.b} friends. How many ${p.item.en[1]} did each friend get?`,
    }),
  hint: (p, l) =>
    t(l, {
      uz: `Butunni bilamiz: ${fmt(p.a)}. Uni ${p.b} ta teng qismga bo‘ldik. Bitta qismni topamiz.`,
      ru: `Целое известно: ${fmt(p.a)}. Его разделили на ${p.b} ${ruPlural(p.b, ["равную часть", "равные части", "равных частей"])}. Ищем одну часть.`,
      en: `We know the whole: ${fmt(p.a)}. It was shared into ${p.b} equal parts. We look for one part.`,
    }),
  question: (_p, l) => ({ prompt: t(l, { uz: "Qaysi amal kerak?", ru: "Какое действие нужно?", en: "Which operation do we need?" }), expect: DIV, options: fourOptions(l) }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Hammasi qancha edi?", ru: "Сколько было всего?", en: "How many were there altogether?" }), expect: p.a },
    { prompt: t(l, { uz: "Nechta teng qismga bo‘ldik?", ru: "На сколько равных частей делим?", en: "How many equal parts do we make?" }), expect: p.b },
    { prompt: t(l, { uz: `Bo‘lamiz. ${fmt(p.a)} : ${p.b} = ?`, ru: `Делим. ${fmt(p.a)} : ${p.b} = ?`, en: `Divide. ${fmt(p.a)} ÷ ${p.b} = ?` }), expect: p.a / p.b },
  ],
  solved: (p, l) => [
    `${similarTask(l)}: ${wordShare.task(p, l)}`,
    t(l, SHARE_WHY),
    `${fmt(p.a)} ${l === "en" ? "÷" : ":"} ${p.b} = ${fmt(p.a / p.b)}`,
    `${answerWord(l)}: ${count(l, p.a / p.b, p.item)}.`,
  ],
  bar: (p) => ({ kind: "share", a: p.a, b: p.b, nameA: "", nameB: "" }),
  own: (p, l) => ({ kind: "bar", spec: wordShare.bar!(p, l) }),
  frames: (p, l) => [
    { text: `${similarTask(l)}: ${wordShare.task(p, l)}`, visual: wordShare.own!(p, l) },
    { text: t(l, SHARE_WHY), visual: wordShare.own!(p, l) },
    { text: `${fmt(p.a)} ${l === "en" ? "÷" : ":"} ${p.b} = ${fmt(p.a / p.b)}. ${answerWord(l)}: ${count(l, p.a / p.b, p.item)}.` },
  ],
};
const SHARE_WHY: Tr = {
  uz: "Teng qismlarga bo‘lyapmiz va bitta qismni topamiz — bo‘lamiz.",
  ru: "Раздали поровну, ищем одну часть — делим.",
  en: "Shared equally and we look for one part — so we divide.",
};

// ---------- Shopping: two actions in one problem (grade 4) ----------

interface Shop {
  price: number;
  n: number;
  paid: number;
  A: Person;
  item: Item;
}

const wordTwo: Spec<Shop> = {
  topic: "wordTwo",
  gen(r) {
    const price = int(r, 3, 18) * 500;
    const n = int(r, 2, 6);
    const paid = [10_000, 20_000, 50_000, 100_000].find((x) => x > price * n)!;
    return { price, n, paid, A: pick(r, PEOPLE), item: pick(r, GOODS) };
  },
  valid: (p) => p.paid - p.price * p.n !== p.price,
  answer: (p) => p.paid - p.price * p.n,
  task: (p, l) =>
    t(l, {
      uz: `Bitta ${p.item.uz} ${count(l, p.price, MONEY)} turadi. ${p.A.uz} ${count(l, p.n, p.item)} sotib oldi va sotuvchiga ${count(l, p.paid, MONEY)} berdi. Unga necha so‘m qaytim beriladi?`,
      ru: `${p.item.ru[0][0].toUpperCase()}${p.item.ru[0].slice(1)} стоит ${count(l, p.price, MONEY)}. ${p.A.ru} ${p.A.female ? "купила" : "купил"} ${count(l, p.n, p.item)} и ${p.A.female ? "дала" : "дал"} продавцу ${count(l, p.paid, MONEY)}. Сколько сумов сдачи нужно вернуть?`,
      en: `One ${p.item.en[0]} costs ${count(l, p.price, MONEY)}. ${p.A.en} bought ${count(l, p.n, p.item)} and gave the seller ${count(l, p.paid, MONEY)}. How much change is due?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Bu yerda ikkita amal bor. Avval butun xarid qancha turishini top. Keyin qaytimni hisobla.",
      ru: "Здесь два действия. Сначала узнай, сколько стоит вся покупка. Потом посчитай сдачу.",
      en: "There are two steps here. First find what everything costs. Then work out the change.",
    }),
  question: (p, l) => ({
    prompt: t(l, { uz: `Butun xarid qancha turadi? ${fmt(p.price)} × ${p.n} = ?`, ru: `Сколько стоит вся покупка? ${fmt(p.price)} × ${p.n} = ?`, en: `What does everything cost? ${fmt(p.price)} × ${p.n} = ?` }),
    expect: p.price * p.n,
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `Nechta ${p.item.uz} sotib olindi?`, ru: `Сколько ${p.item.ru[2]} купили?`, en: `How many ${p.item.en[1]} were bought?` }), expect: p.n },
    { prompt: t(l, { uz: `Butun xarid. ${fmt(p.price)} × ${p.n} = ?`, ru: `Вся покупка. ${fmt(p.price)} × ${p.n} = ?`, en: `Everything together. ${fmt(p.price)} × ${p.n} = ?` }), expect: p.price * p.n },
    { prompt: t(l, { uz: `Qaytim. ${fmt(p.paid)} − ${fmt(p.price * p.n)} = ?`, ru: `Сдача. ${fmt(p.paid)} − ${fmt(p.price * p.n)} = ?`, en: `The change. ${fmt(p.paid)} − ${fmt(p.price * p.n)} = ?` }), expect: p.paid - p.price * p.n },
  ],
  solved: (p, l) => [
    `${similarTask(l)}: ${wordTwo.task(p, l)}`,
    `${fmt(p.price)} × ${p.n} = ${fmt(p.price * p.n)}`,
    `${fmt(p.paid)} − ${fmt(p.price * p.n)} = ${fmt(p.paid - p.price * p.n)}`,
    `${answerWord(l)}: ${count(l, p.paid - p.price * p.n, MONEY)}.`,
  ],
  own: (p) => ({ kind: "bar", spec: { kind: "times", a: p.price, b: p.n, nameA: "", nameB: "" } }),
  frames: (p, l) => [
    { text: `${similarTask(l)}: ${wordTwo.task(p, l)}` },
    {
      text: t(l, { uz: `Avval butun xarid. ${fmt(p.price)} × ${p.n} = ${fmt(p.price * p.n)}`, ru: `Сначала вся покупка. ${fmt(p.price)} × ${p.n} = ${fmt(p.price * p.n)}`, en: `First the whole purchase. ${fmt(p.price)} × ${p.n} = ${fmt(p.price * p.n)}` }),
      visual: wordTwo.own!(p, l),
    },
    {
      text: t(l, { uz: `Endi qaytim. ${fmt(p.paid)} − ${fmt(p.price * p.n)} = ${fmt(p.paid - p.price * p.n)}`, ru: `Теперь сдача. ${fmt(p.paid)} − ${fmt(p.price * p.n)} = ${fmt(p.paid - p.price * p.n)}`, en: `Now the change. ${fmt(p.paid)} − ${fmt(p.price * p.n)} = ${fmt(p.paid - p.price * p.n)}` }),
      visual: { kind: "bar", spec: { kind: "part", a: p.paid, b: p.price * p.n, nameA: "", nameB: "" } },
    },
  ],
};

// ---------- Pictures (Singapore: concrete → pictorial → abstract) ----------

const digits = (n: number) => ({ tens: Math.floor(n / 10), ones: n % 10 });
const ROD = { uz: "tayoqcha — o‘nlik, kubik — birlik", ru: "полоска — десяток, кубик — единица", en: "a rod is a ten, a cube is a one" };

add10.own = (p) => ({ kind: "tenframe", a: p.a, b: p.b });
add10.frames = (p, l) => {
  const k = 10 - p.a;
  const r = p.b - k;
  const s = p.a + p.b;
  const sum = `${p.a} + ${p.b}`;
  const made: Visual = { kind: "tenframe", a: p.a, b: p.b, move: k, bond: "ten" };
  return [
    { text: t(l, { uz: `Rasmga qara: ${p.a} va ${p.b}. ${sum} = ?`, ru: `Нарисуем: ${p.a} и ${p.b}. ${sum} = ?`, en: `Let's draw it: ${p.a} and ${p.b}. ${sum} = ?` }), visual: { kind: "tenframe", a: p.a, b: p.b } },
    {
      text: t(l, {
        uz: `${p.a} ga 10 bo‘lishi uchun ${k} yetmaydi. ${p.b} sonini ${k} va ${r} ga ajratamiz.`,
        ru: `Числу ${p.a} до 10 не хватает ${k}. Разделим ${p.b} на ${k} и ${r}.`,
        en: `${p.a} needs ${k} more to make 10. Split ${p.b} into ${k} and ${r}.`,
      }),
      visual: { kind: "tenframe", a: p.a, b: p.b, bond: "split" },
    },
    {
      text: t(l, {
        uz: `${k} tasini birinchi ramkaga o‘tkazamiz. ${p.a} + ${k} = 10`,
        ru: `Перенесём ${k} в первую рамку. ${p.a} + ${k} = 10`,
        en: `Move ${k} into the first frame. ${p.a} + ${k} = 10`,
      }),
      visual: made,
    },
    {
      text: t(l, {
        uz: `Birinchi ramkada 10 ta, ikkinchisida ${r} ta. 10 + ${r} = ${s}`,
        ru: `В первой рамке 10, во второй ${r}. 10 + ${r} = ${s}`,
        en: `The first frame has 10, the second has ${r}. 10 + ${r} = ${s}`,
      }),
      visual: made,
    },
    { text: t(l, { uz: `Mana natija: ${sum} = ${s}`, ru: `Вот что получилось: ${sum} = ${s}`, en: `So the answer is: ${sum} = ${s}` }), visual: made },
  ];
};

addCarry.own = (p) => ({ kind: "blocks", rows: [{ label: `${p.a}`, ...digits(p.a) }, { label: `${p.b}`, ...digits(p.b) }] });
addCarry.frames = (p, l) => {
  const x = digits(p.a), y = digits(p.b);
  const us = x.ones + y.ones;
  const ts = x.tens + y.tens + 1;
  const s = p.a + p.b;
  return [
    { text: t(l, { uz: `Sonlarni chizamiz: ${ROD.uz}.`, ru: `Нарисуем числа: ${ROD.ru}.`, en: `Let's draw the numbers: ${ROD.en}.` }), visual: addCarry.own!(p, l) },
    {
      text: t(l, {
        uz: `Kubiklarni qo‘shamiz: ${x.ones} + ${y.ones} = ${us}. 10 ta kubikdan 1 ta tayoqcha yasaymiz.`,
        ru: `Сложим кубики: ${x.ones} + ${y.ones} = ${us}. Из 10 кубиков сделаем 1 полоску.`,
        en: `Add the cubes: ${x.ones} + ${y.ones} = ${us}. Turn 10 cubes into 1 rod.`,
      }),
      visual: { kind: "blocks", rows: [{ label: `${us}`, tens: 0, ones: us, ringTen: true }] },
    },
    {
      text: t(l, {
        uz: `Tayoqchalar: ${x.tens} + ${y.tens} + 1 = ${ts}. Kubiklar: ${us - 10}. Hammasi: ${s}.`,
        ru: `Полоски: ${x.tens} + ${y.tens} + 1 = ${ts}. Кубики: ${us - 10}. Всего: ${s}.`,
        en: `Rods: ${x.tens} + ${y.tens} + 1 = ${ts}. Cubes: ${us - 10}. Altogether: ${s}.`,
      }),
      visual: { kind: "blocks", rows: [{ label: `${s}`, tens: ts, ones: us - 10 }] },
    },
    {
      text: t(l, { uz: "Ustun shaklida bunday yoziladi:", ru: "Столбиком это записывают так:", en: "In a column it looks like this:" }),
      visual: { kind: "column", a: p.a, b: p.b, op: "+", result: `${s}`, carry: "1" },
    },
  ];
};

subBorrow.own = (p) => ({ kind: "blocks", rows: [{ label: `${p.a}`, ...digits(p.a) }] });
subBorrow.frames = (p, l) => {
  const x = digits(p.a), y = digits(p.b);
  const s = p.a - p.b;
  const broken = { label: `${p.a}`, tens: x.tens - 1, ones: x.ones + 10, fromTen: 10 };
  return [
    { text: t(l, { uz: `${p.a} sonini chizamiz: ${ROD.uz}.`, ru: `Нарисуем число ${p.a}: ${ROD.ru}.`, en: `Let's draw ${p.a}: ${ROD.en}.` }), visual: subBorrow.own!(p, l) },
    {
      text: t(l, {
        uz: `${y.ones} tasini olib tashlash kerak, kubiklar esa ${x.ones} ta. 1 ta tayoqchani 10 ta kubikka almashtiramiz.`,
        ru: `Нужно убрать ${y.ones}, а кубиков только ${x.ones}. Разменяем 1 полоску на 10 кубиков.`,
        en: `We need to take away ${y.ones}, but there are only ${x.ones} cubes. Swap 1 rod for 10 cubes.`,
      }),
      visual: { kind: "blocks", rows: [broken] },
    },
    {
      text: t(l, {
        uz: `Endi ${p.b} sonini ayiramiz: ${y.tens} — tayoqchalardan, ${y.ones} — kubiklardan. ${s} qoldi.`,
        ru: `Теперь убираем ${p.b}: ${y.tens} — из полосок, ${y.ones} — из кубиков. Осталось ${s}.`,
        en: `Now take away ${p.b}: ${y.tens} from the rods, ${y.ones} from the cubes. ${s} is left.`,
      }),
      visual: { kind: "blocks", rows: [{ ...broken, crossTens: y.tens, crossOnes: y.ones }] },
    },
    {
      text: t(l, { uz: "Ustun shaklida bunday yoziladi:", ru: "Столбиком это записывают так:", en: "In a column it looks like this:" }),
      visual: { kind: "column", a: p.a, b: p.b, op: "−", result: `${s}`, carry: `${x.tens - 1}` },
    },
  ];
};

// "Solve together" steps show the column filling up, but never the answer's digits before the child finds them.
const addTogether = addCarry.together;
addCarry.together = (p, l) => {
  const u = (p.a % 10) + (p.b % 10) - 10;
  return addTogether(p, l).map((st, i) => ({
    ...st,
    visual: { kind: "column", a: p.a, b: p.b, op: "+", result: i >= 2 ? `?${u}` : "??", carry: i >= 2 ? "1" : undefined },
  }));
};
const subTogether = subBorrow.together;
subBorrow.together = (p, l) => {
  const u = 10 + (p.a % 10) - (p.b % 10);
  const borrowed = `${Math.floor(p.a / 10) - 1}`;
  return subTogether(p, l).map((st, i) => ({
    ...st,
    visual: { kind: "column", a: p.a, b: p.b, op: "−", result: i >= 2 ? `?${u}` : "??", carry: i >= 1 ? borrowed : undefined },
  }));
};

const STAR = "⭐";
const countBy = (x: number, n: number) => Array.from({ length: n }, (_, i) => (i + 1) * x).join(", ");

mult.own = (p) => ({ kind: "groups", groups: p.b, each: p.a, emoji: STAR });
mult.frames = (p, l) => [
  {
    text: t(l, {
      uz: `${p.a} × ${p.b} — bu ${p.b} marta ${p.a}. Guruhlarni chizamiz.`,
      ru: `${p.a} × ${p.b} — это ${p.b} ${ruPlural(p.b, ["раз", "раза", "раз"])} по ${p.a}. Нарисуем группы.`,
      en: `${p.a} × ${p.b} means ${p.b} groups of ${p.a}. Let's draw them.`,
    }),
    visual: mult.own!(p, l),
  },
  { text: t(l, { uz: `${p.a} tadan sanaymiz: ${countBy(p.a, p.b)}`, ru: `Считаем по ${p.a}: ${countBy(p.a, p.b)}`, en: `Count by ${p.a}: ${countBy(p.a, p.b)}` }), visual: mult.own!(p, l) },
  { text: `${p.a} × ${p.b} = ${p.a * p.b}` },
];

div.own = (p) => ({ kind: "objects", emoji: STAR, counts: [p.a * p.b] });
div.frames = (p, l) => {
  const n = p.a * p.b;
  const sign = l === "en" ? "÷" : ":";
  return [
    {
      text: t(l, { uz: `${n} ta ${STAR} bor. Har guruhga ${p.a} tadan joylaymiz.`, ru: `Есть ${n} ${STAR}. Разложим по ${p.a} в каждую группу.`, en: `There are ${n} ${STAR}. Put ${p.a} in each group.` }),
      visual: { kind: "objects", emoji: STAR, counts: [n] },
    },
    {
      text: t(l, { uz: `Guruhlarni sanaymiz: ${p.b} ta chiqdi.`, ru: `Считаем группы: получилось ${p.b}.`, en: `Count the groups: there are ${p.b}.` }),
      visual: { kind: "groups", groups: p.b, each: p.a, emoji: STAR },
    },
    { text: `${n} ${sign} ${p.a} = ${p.b}` },
  ];
};

mult2d.own = (p) => ({ kind: "blocks", rows: [{ label: `${p.a}`, ...digits(p.a) }] });
mult2d.frames = (p, l) => {
  const d = digits(p.a);
  const T = d.tens * 10;
  return [
    { text: t(l, { uz: `${p.a} sonini ajratamiz: ${T} + ${d.ones}.`, ru: `Разложим ${p.a}: ${T} + ${d.ones}.`, en: `Split ${p.a}: ${T} + ${d.ones}.` }), visual: mult2d.own!(p, l) },
    {
      text: t(l, { uz: `${p.b} marta olamiz.`, ru: `Возьмём ${p.b} ${ruPlural(p.b, ["раз", "раза", "раз"])}.`, en: `Take it ${p.b} times.` }),
      visual: { kind: "blocks", rows: Array.from({ length: p.b }, () => ({ ...d })) },
    },
    { text: `${T} × ${p.b} = ${T * p.b},   ${d.ones} × ${p.b} = ${d.ones * p.b}` },
    { text: `${T * p.b} + ${d.ones * p.b} = ${p.a * p.b}` },
  ];
};

function wordPicture(p: Word, kind: BarSpec["kind"], l: Lang): Visual {
  if (kind === "total" && p.a + p.b <= 20) return { kind: "objects", emoji: p.item.emoji, counts: [p.a, p.b] };
  if (kind === "remain" && p.a <= 20) return { kind: "objects", emoji: p.item.emoji, counts: [p.a] };
  return { kind: "bar", spec: { kind, a: p.a, b: p.b, nameA: nm(l, p.A), nameB: nm(l, p.B) } };
}

function wordFrames(spec: Spec<Word>, kind: BarSpec["kind"], sign: "+" | "−", why: Tr) {
  return (p: Word, l: Lang): Frame[] => {
    const res = spec.answer(p);
    const first = wordPicture(p, kind, l);
    const frames: Frame[] = [{ text: `${similarTask(l)}: ${spec.task(p, l)}`, visual: first }];
    if (kind === "remain" && first.kind === "objects") {
      frames.push({
        text: t(l, { uz: `${p.b} tasini olib tashlaymiz.`, ru: `Зачеркнём ${p.b} — их отдали.`, en: `Cross out ${p.b} — they were given away.` }),
        visual: { ...first, crossed: p.b },
      });
    }
    frames.push({ text: t(l, why), visual: { kind: "bar", spec: { kind, a: p.a, b: p.b, nameA: nm(l, p.A), nameB: nm(l, p.B) } } });
    frames.push({ text: `${fmt(p.a)} ${sign} ${fmt(p.b)} = ${fmt(res)}. ${answerWord(l)}: ${count(l, res, p.item)}.` });
    return frames;
  };
}

wordTotal.own = (p, l) => wordPicture(p, "total", l);
wordTotal.frames = wordFrames(wordTotal, "total", "+", { uz: "Hammasini topamiz — qo‘shamiz.", ru: "Ищем всё вместе — складываем.", en: "We look for the total — so we add." });
wordRemain.own = (p, l) => wordPicture(p, "remain", l);
wordRemain.frames = wordFrames(wordRemain, "remain", "−", { uz: "Qolganini topamiz — ayiramiz.", ru: "Ищем, сколько осталось, — вычитаем.", en: "We look for what is left — so we subtract." });
wordMore.own = (p, l) => wordPicture(p, "more", l);
wordMore.frames = wordFrames(wordMore, "more", "+", { uz: "«Ko‘p» — shunchasi va yana — qo‘shamiz.", ru: "«На … больше» — столько же и ещё — складываем.", en: '"More" means the same and some extra — so we add.' });
wordLess.own = (p, l) => wordPicture(p, "less", l);
wordLess.frames = wordFrames(wordLess, "less", "−", { uz: "«Kam» — shunchasidan olib tashlaymiz — ayiramiz.", ru: "«На … меньше» — столько же, но без части — вычитаем.", en: '"Fewer" means the same minus some — so we subtract.' });

// ---------- Registry ----------

const NEW_SPECS = { ...WHOLE_SPECS, ...FRACTION_SPECS, ...DECIMAL_SPECS, ...MEASURE_SPECS, ...SHAPE_SPECS, ...DATA_SPECS };
type NewTopic = keyof typeof NEW_SPECS;
const fromSpecs = (key: "name" | "other") => Object.fromEntries(Object.entries(NEW_SPECS).map(([k, s]) => [k, s[key]])) as Record<NewTopic, Tr>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SPECS: Record<Topic, Spec<any>> = {
  add10,
  addCarry,
  subBorrow,
  wordTotal,
  wordRemain,
  wordMore,
  wordLess,
  mult,
  div,
  mult2d,
  sub10,
  addBig,
  subBig,
  multBig,
  divBig,
  wordTimes,
  wordShare,
  wordTwo,
  ...NEW_SPECS,
};

/** Topics of one kind, taught one after another. */
export interface Unit {
  title: Tr;
  topics: Topic[];
}

const MONEY_AND_MEASURING: Tr = { uz: "Pul, o‘lchash va vaqt", ru: "Деньги, измерения и время", en: "Money, measuring and time" };
const SHAPES: Tr = { uz: "Shakllar", ru: "Фигуры", en: "Shapes" };
const GRAPHS: Tr = { uz: "Jadval va diagrammalar", ru: "Таблицы и графики", en: "Tables and graphs" };
const FRACTIONS: Tr = { uz: "Kasrlar", ru: "Дроби", en: "Fractions" };
const TIMES_AND_DIVIDE: Tr = { uz: "Ko‘paytirish va bo‘lish", ru: "Умножение и деление", en: "Multiplying and dividing" };
const ADD_AND_TAKE: Tr = { uz: "Qo‘shish va ayirish", ru: "Сложение и вычитание", en: "Adding and subtracting" };

/**
 * What each grade practises, in the order of the Singapore programme. The
 * numbers grow with the grade: to 100, to 1000, to 10 000, to 100 000. A topic
 * listed for two grades gets its own numbers in each (see `gen` of the topic).
 */
export const UNITS_BY_GRADE: Record<Grade, Unit[]> = {
  1: [
    { title: { uz: "10 gacha sonlar", ru: "Числа до 10", en: "Numbers to 10" }, topics: ["bonds", "ordinal"] },
    { title: { uz: "20 gacha qo‘shish va ayirish", ru: "Сложение и вычитание до 20", en: "Adding and subtracting to 20" }, topics: ["add10", "sub10", "add3", "wordTotal", "wordRemain", "wordDiff"] },
    { title: { uz: "Teng guruhlar", ru: "Равные группы", en: "Equal groups" }, topics: ["groups", "shareOut"] },
    { title: { uz: "100 gacha sonlar", ru: "Числа до 100", en: "Numbers to 100" }, topics: ["place", "pattern", "addEasy", "subEasy"] },
    { title: { uz: "Pul, uzunlik va vaqt", ru: "Деньги, длина и время", en: "Money, length and time" }, topics: ["money", "length", "clock"] },
    { title: SHAPES, topics: ["shapes"] },
    { title: GRAPHS, topics: ["pictograph"] },
  ],
  2: [
    { title: { uz: "1000 gacha sonlar", ru: "Числа до 1000", en: "Numbers to 1000" }, topics: ["place", "pattern", "evenOdd"] },
    { title: ADD_AND_TAKE, topics: ["addCarry", "subBorrow", "wordTotal", "wordRemain", "wordMore", "wordLess", "wordDiff", "addBig", "subBig"] },
    { title: TIMES_AND_DIVIDE, topics: ["mult", "div"] },
    { title: FRACTIONS, topics: ["fracPart", "fracCompare", "fracOrder", "fracAdd"] },
    { title: MONEY_AND_MEASURING, topics: ["money", "scale", "clock", "units"] },
    { title: SHAPES, topics: ["solids", "shapePattern"] },
    { title: GRAPHS, topics: ["pictograph"] },
  ],
  3: [
    { title: { uz: "10 000 gacha sonlar", ru: "Числа до 10 000", en: "Numbers to 10,000" }, topics: ["place", "pattern"] },
    { title: ADD_AND_TAKE, topics: ["addBig", "subBig", "wordMore", "wordLess", "wordDiff"] },
    { title: TIMES_AND_DIVIDE, topics: ["mult", "div", "divRem", "mult2d", "multBig", "divBig", "wordTimes", "wordShare"] },
    { title: FRACTIONS, topics: ["fracEq", "fracSimple", "fracOrder", "fracAdd"] },
    { title: MONEY_AND_MEASURING, topics: ["change", "units", "scale", "duration"] },
    { title: { uz: "Burchak, perimetr va yuza", ru: "Углы, периметр и площадь", en: "Angles, perimeter and area" }, topics: ["angles", "parallel", "perimeter", "area"] },
    { title: GRAPHS, topics: ["barGraph"] },
  ],
  4: [
    { title: { uz: "100 000 gacha sonlar", ru: "Числа до 100 000", en: "Numbers to 100,000" }, topics: ["place", "pattern", "round", "factor", "multiple"] },
    { title: { uz: "To‘rt amal", ru: "Четыре действия", en: "The four operations" }, topics: ["addBig", "subBig", "multBig", "mult22", "divBig", "wordTimes", "wordShare", "wordTwo", "wordUnits"] },
    { title: FRACTIONS, topics: ["mixed", "fracAdd", "fracSet"] },
    { title: { uz: "O‘nli kasrlar", ru: "Десятичные дроби", en: "Decimals" }, topics: ["decPlace", "decFrac", "decCompare", "decRound", "decAdd", "decMult", "decDiv"] },
    { title: { uz: "Yuza, burchak va simmetriya", ru: "Площадь, углы и симметрия", en: "Area, angles and symmetry" }, topics: ["missingSide", "composite", "degrees", "symmetry", "nets"] },
    { title: GRAPHS, topics: ["table", "lineGraph", "pieChart"] },
  ],
};

const topicsOf = (g: Grade) => UNITS_BY_GRADE[g].flatMap((u) => u.topics);
export const TOPICS_BY_GRADE: Record<Grade, Topic[]> = { 1: topicsOf(1), 2: topicsOf(2), 3: topicsOf(3), 4: topicsOf(4) };

export const WORD_TOPICS: Topic[] = ["wordTotal", "wordRemain", "wordMore", "wordLess", "wordDiff", "wordTimes", "wordShare", "wordTwo", "wordUnits"];

/** Word problems of the bar-model game (each has one bar to choose). */
export const BAR_TOPICS: Record<Grade, Topic[]> = {
  1: ["wordTotal", "wordRemain", "wordDiff"],
  2: ["wordTotal", "wordRemain", "wordMore", "wordLess", "wordDiff"],
  3: ["wordMore", "wordLess", "wordDiff", "wordTimes", "wordShare"],
  4: ["wordMore", "wordLess", "wordTimes", "wordShare"],
};

export const TOPIC_NAMES: Record<Topic, Tr> = {
  add10: { uz: "10 orqali qo‘shish", ru: "Сложение через десяток", en: "Adding through ten" },
  addCarry: { uz: "Ikki xonali sonlarni qo‘shish", ru: "Сложение двузначных чисел", en: "Adding two-digit numbers" },
  subBorrow: { uz: "Ikki xonali sonlarni ayirish", ru: "Вычитание двузначных чисел", en: "Subtracting two-digit numbers" },
  wordTotal: { uz: "Hammasini topish masalalari", ru: "Задачи «сколько всего»", en: "“How many altogether” problems" },
  wordRemain: { uz: "Qolganini topish masalalari", ru: "Задачи «сколько осталось»", en: "“How many are left” problems" },
  wordMore: { uz: "«…ta ko‘p» masalalari", ru: "Задачи «на … больше»", en: "“… more” problems" },
  wordLess: { uz: "«…ta kam» masalalari", ru: "Задачи «на … меньше»", en: "“… fewer” problems" },
  mult: { uz: "Ko‘paytirish jadvali", ru: "Таблица умножения", en: "Times tables" },
  div: { uz: "Bo‘lish", ru: "Деление", en: "Division" },
  mult2d: { uz: "Ikki xonali sonni ko‘paytirish", ru: "Умножение двузначного числа", en: "Multiplying a two-digit number" },
  sub10: { uz: "10 orqali ayirish", ru: "Вычитание через десяток", en: "Subtracting through ten" },
  addBig: { uz: "Ustun shaklida qo‘shish", ru: "Сложение столбиком", en: "Column addition" },
  subBig: { uz: "Ustun shaklida ayirish", ru: "Вычитание столбиком", en: "Column subtraction" },
  multBig: { uz: "Katta sonni ko‘paytirish", ru: "Умножение больших чисел", en: "Multiplying big numbers" },
  divBig: { uz: "Qismlarga ajratib bo‘lish", ru: "Деление по частям", en: "Dividing in parts" },
  wordTimes: { uz: "«…marta ko‘p» masalalari", ru: "Задачи «в … раз больше»", en: "“… times as many” problems" },
  wordShare: { uz: "Teng bo‘lish masalalari", ru: "Задачи «раздали поровну»", en: "Equal sharing problems" },
  wordTwo: { uz: "Ikki amalli masalalar", ru: "Задачи в два действия", en: "Two-step problems" },
  ...fromSpecs("name"),
};

/** Another way to solve, shown after the child solved it (Singapore: more than one strategy). */
export const OTHER_WAY: Record<Topic, Tr> = {
  add10: {
    uz: "Boshqa yo‘l: kattaroq sondan boshlab sanash. Masalan, 8 + 5: 9, 10, 11, 12, 13.",
    ru: "Другой способ: считать от большего числа. Например, 8 + 5: 9, 10, 11, 12, 13.",
    en: "Another way: count on from the bigger number. For example, 8 + 5: 9, 10, 11, 12, 13.",
  },
  addCarry: {
    uz: "Boshqa yo‘l: o‘nlikni to‘ldirish. 38 + 5 = 38 + 2 + 3 = 40 + 3.",
    ru: "Другой способ: дополнить до десятка. 38 + 5 = 38 + 2 + 3 = 40 + 3.",
    en: "Another way: make a ten first. 38 + 5 = 38 + 2 + 3 = 40 + 3.",
  },
  subBorrow: {
    uz: "Boshqa yo‘l: qismlab ayirish. 52 − 7 = 52 − 2 − 5 = 50 − 5.",
    ru: "Другой способ: вычитать по частям. 52 − 7 = 52 − 2 − 5 = 50 − 5.",
    en: "Another way: take away in parts. 52 − 7 = 52 − 2 − 5 = 50 − 5.",
  },
  wordTotal: {
    uz: "Boshqa yo‘l: kesmani chizish — ikki bo‘lak, hammasi esa «?».",
    ru: "Другой способ: нарисовать отрезок из двух частей, а над всем отрезком поставить «?».",
    en: "Another way: draw a bar with two parts and put “?” over the whole bar.",
  },
  wordRemain: {
    uz: "Boshqa yo‘l: tekshirish — qolganini va ketganini qo‘shsang, boshidagi son chiqadi.",
    ru: "Другой способ: проверка сложением — оставшееся плюс ушедшее даёт то, что было.",
    en: "Another way: check by adding — what is left plus what went away gives what you had.",
  },
  wordMore: {
    uz: "Boshqa yo‘l: ikki kesmani bir-birining ostiga chizish. Ortiqcha bo‘lak — farq.",
    ru: "Другой способ: нарисовать два отрезка друг под другом. Лишний кусочек — это разница.",
    en: "Another way: draw two bars one under the other. The extra piece is the difference.",
  },
  wordLess: {
    uz: "Boshqa yo‘l: ikki kesmani solishtirish — qisqasi qancha kam ekanini ko‘rsat.",
    ru: "Другой способ: сравнить два отрезка — покажи, на сколько короче второй.",
    en: "Another way: compare two bars — show how much shorter the second one is.",
  },
  mult: {
    uz: "Boshqa yo‘l: bir xil guruhlarni qo‘shish. 4 × 3 = 4 + 4 + 4.",
    ru: "Другой способ: сложить одинаковые группы. 4 × 3 = 4 + 4 + 4.",
    en: "Another way: add equal groups. 4 × 3 = 4 + 4 + 4.",
  },
  div: {
    uz: "Boshqa yo‘l: ko‘paytirish orqali tekshirish. 12 : 3 — qaysi son 3 ga ko‘paytirilsa 12 bo‘ladi?",
    ru: "Другой способ: проверить умножением. 12 : 3 — какое число, умноженное на 3, даёт 12?",
    en: "Another way: check with multiplication. 12 ÷ 3 — which number times 3 makes 12?",
  },
  mult2d: {
    uz: "Boshqa yo‘l: o‘nliklar va birliklarga ajratish. 23 × 4 = 20 × 4 + 3 × 4.",
    ru: "Другой способ: разложить на десятки и единицы. 23 × 4 = 20 × 4 + 3 × 4.",
    en: "Another way: split into tens and ones. 23 × 4 = 20 × 4 + 3 × 4.",
  },
  sub10: {
    uz: "Boshqa yo‘l: qo‘shish orqali o‘ylash. 13 − 5: 5 ga nechani qo‘shsak, 13 bo‘ladi?",
    ru: "Другой способ: подумать про сложение. 13 − 5: сколько прибавить к 5, чтобы получилось 13?",
    en: "Another way: think of adding. 13 − 5: how many do you add to 5 to make 13?",
  },
  addBig: {
    uz: "Boshqa yo‘l: yaxlitlash. 298 + 145 = 300 + 145 − 2.",
    ru: "Другой способ: округлить. 298 + 145 = 300 + 145 − 2.",
    en: "Another way: round first. 298 + 145 = 300 + 145 − 2.",
  },
  subBig: {
    uz: "Boshqa yo‘l: qo‘shish bilan tekshirish — javobga ayirilgan sonni qo‘shsang, boshidagi son chiqadi.",
    ru: "Другой способ: проверка сложением — ответ плюс то, что вычли, даёт первое число.",
    en: "Another way: check by adding — the answer plus what you took away gives the first number.",
  },
  multBig: {
    uz: "Boshqa yo‘l: yaxlitlash. 199 × 4 = 200 × 4 − 4.",
    ru: "Другой способ: округлить. 199 × 4 = 200 × 4 − 4.",
    en: "Another way: round first. 199 × 4 = 200 × 4 − 4.",
  },
  divBig: {
    uz: "Boshqa yo‘l: ko‘paytirish bilan tekshirish — javobni bo‘luvchiga ko‘paytir.",
    ru: "Другой способ: проверить умножением — умножь ответ на делитель.",
    en: "Another way: check by multiplying the answer by the divisor.",
  },
  wordTimes: {
    uz: "Boshqa yo‘l: bir xil bo‘laklarni qo‘shish. 5 dan 3 marta ko‘p — bu 5 + 5 + 5.",
    ru: "Другой способ: сложить одинаковые кусочки. В 3 раза больше, чем 5, — это 5 + 5 + 5.",
    en: "Another way: add equal pieces. 3 times as many as 5 is 5 + 5 + 5.",
  },
  wordShare: {
    uz: "Boshqa yo‘l: tekshirish — bitta qismni do‘stlar soniga ko‘paytir.",
    ru: "Другой способ: проверка — умножь одну часть на число друзей.",
    en: "Another way: check by multiplying one part by the number of friends.",
  },
  wordTwo: {
    uz: "Boshqa yo‘l: bitta ifoda yozish. 20 000 − 3 000 × 4: avval ko‘paytirish, keyin ayirish.",
    ru: "Другой способ: записать одним выражением. 20 000 − 3 000 × 4: сначала умножение, потом вычитание.",
    en: "Another way: write one expression. 20 000 − 3 000 × 4: multiply first, then subtract.",
  },
  ...fromSpecs("other"),
};

const solvedLines = <P>(spec: Spec<P>, p: P, l: Lang) => spec.solved?.(p, l) ?? (spec.frames?.(p, l) ?? []).map((f) => f.text);

/** Numbers written in a picture, to check that they do not show the answer. */
export function pictureNumbers(v: Visual | undefined): string[] {
  const text = (n: number | null) => `${n ?? "?"}`;
  switch (v?.kind) {
    case "blocks":
      return v.rows.map((r) => r.label ?? "");
    case "column":
      return [v.result ?? ""];
    case "bond":
      return [v.whole, ...v.parts].map(text);
    case "seq":
      return v.items.map(text);
    case "places":
      return v.digits ? [text(v.n)] : [];
    case "line":
      return v.ends ? (v.text ?? [v.from, v.to].map(text)) : [];
    case "money":
      return v.items;
    case "table":
      return v.rows.flat();
    case "figure":
      return v.sides ?? [];
    default:
      return [];
  }
}

/** True when the hint or the question would show the answer of this task. */
function tells<P>(spec: Spec<P>, p: P, l: Lang): boolean {
  const q = spec.question(p, l);
  return [spec.hint(p, l), q.prompt, ...(q.options ?? []).map((o) => o.label)].some((s) => containsNumber(s, spec.answer(p)));
}

function build<P>(spec: Spec<P>, p: P, lang: Lang, r: Rng, grade: Grade): Lesson {
  const answer = spec.answer(p);
  // A similar example: same kind of task, different numbers, answer not shown anywhere.
  let ex = spec.gen(r, grade);
  for (let i = 0; i < 300; i++) {
    const exLines = [...solvedLines(spec, ex, lang), ...(spec.frames?.(ex, lang) ?? []).flatMap((f) => [f.text, ...pictureNumbers(f.visual)])];
    const ok = (!spec.valid || spec.valid(ex)) && spec.answer(ex) !== answer && !exLines.some((s) => containsNumber(s, answer));
    if (ok) break;
    ex = spec.gen(r, grade);
  }
  return {
    id: `${spec.topic}:${JSON.stringify(p, (_k, v) => (v && typeof v === "object" && "ruGen" in v ? v.en : v))}`,
    topic: spec.topic,
    lang,
    task: spec.task(p, lang),
    answer,
    hint: spec.hint(p, lang),
    question: spec.question(p, lang),
    example: solvedLines(spec, ex, lang),
    exampleFrames: spec.frames?.(ex, lang),
    figure: spec.figure?.(p, lang),
    own: spec.own?.(p, lang),
    together: spec.together(p, lang),
    otherWay: OTHER_WAY[spec.topic][lang],
    bar: spec.bar?.(p, lang),
    source: "local",
  };
}

/** True when `n` appears in the text as a whole number (not as part of 125). */
export function containsNumber(text: string, n: number): boolean {
  // "12 345" with the space between thousands is one number.
  const plain = text.replace(/(\d)\u00a0(?=\d{3})/g, "$1");
  return new RegExp(`(?<![\\d.,])${String(n).replace(".", "[.,]")}(?![\\d.,]?\\d)`).test(plain);
}

export function makeLesson(topic: Topic, lang: Lang, grade: Grade, r: Rng = Math.random): Lesson {
  const spec = SPECS[topic];
  let p = spec.gen(r, grade);
  for (let i = 0; i < 300 && ((spec.valid && !spec.valid(p)) || tells(spec, p, lang)); i++) p = spec.gen(r, grade);
  return build(spec, p, lang, r, grade);
}

/** Builds a ladder for a plain example the child typed or photographed, e.g. "35 + 27". */
export function lessonFromExample(text: string, lang: Lang, grade: Grade, r: Rng = Math.random): Lesson | null {
  const e = parseSimpleExample(text);
  if (!e) return null;
  const { a, b } = e;
  const candidates: [Topic, AB][] = [];
  if (e.op === "+") {
    if (a <= 9 && b <= 9 && a + b > 10) candidates.push(["add10", a >= b ? { a, b } : { a: b, b: a }]);
    candidates.push(["addCarry", { a, b }]);
  } else if (e.op === "-") {
    candidates.push(["subBorrow", { a, b }]);
  } else if (e.op === "*") {
    candidates.push(["mult", { a, b }]);
    candidates.push(["mult2d", a >= 10 ? { a, b } : { a: b, b: a }]);
  } else if (e.op === "/" && b !== 0 && a % b === 0) {
    candidates.push(["div", { a: b, b: a / b }]);
  }
  for (const [topic, p] of candidates) {
    const spec = SPECS[topic];
    if (topic === "add10" && !(p.a >= 2 && p.a <= 9 && p.b <= 9 && p.a + p.b > 10)) continue;
    if (spec.valid && !spec.valid(p)) continue;
    return build(spec, p, lang, r, grade);
  }
  return null;
}

/** Word problem for the bar-model game. */
export function makeBarProblem(lang: Lang, grade: Grade, r: Rng = Math.random): Lesson {
  return makeLesson(pick(r, BAR_TOPICS[grade]), lang, grade, r);
}
