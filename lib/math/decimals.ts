// Decimals (grade 4). Every number is kept in hundredths as a whole number,
// so nothing is ever rounded by the computer. The picture is always the same:
// a square is one, a column of it a tenth, a small square a hundredth.

import type { Lang, Visual } from "../types";
import { dec } from "../words";
import { int, pick, t, type TopicSpec } from "./spec";

const d = (l: Lang, hundredths: number) => dec(l, hundredths / 100);
const squares = (...rows: number[]): Visual => ({ kind: "hundred", rows });
const by = (l: Lang) => (l === "en" ? "÷" : ":");

/** Tenths when that is enough, otherwise hundredths. */
const partOf = (...ns: number[]) => (ns.every((n) => n % 10 === 0) ? 10 : 1);
const partName = (l: Lang, part: number) =>
  t(l, part === 10 ? { uz: "o‘ndan bir", ru: "десятых", en: "tenths" } : { uz: "yuzdan bir", ru: "сотых", en: "hundredths" });
const howManyParts = (l: Lang, n: number, part: number) =>
  t(l, { uz: `${d(l, n)} da nechta ${partName(l, part)} bor?`, ru: `Сколько ${partName(l, part)} в числе ${d(l, n)}?`, en: `How many ${partName(l, part)} are in ${d(l, n)}?` });
const asDecimal = (l: Lang, n: number, part: number) =>
  t(l, { uz: `${n / part} ta ${partName(l, part)}ni o‘nli kasr qilib yoz.`, ru: `Запиши десятичной дробью: ${partName(l, part)} — ${n / part}.`, en: `Write it as a decimal: ${n / part} ${partName(l, part)}.` });
/** "315 hundredths are 3.15" for a solved example. */
const isDecimal = (l: Lang, n: number, part: number) =>
  t(l, { uz: `${n / part} ta ${partName(l, part)} — bu ${d(l, n)}.`, ru: `Всего ${partName(l, part)} ${n / part}, это ${d(l, n)}.`, en: `${n / part} ${partName(l, part)} make ${d(l, n)}.` });

interface One {
  n: number;
}

// ---------- Ones, tenths, hundredths ----------

const digits = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];

const decPlace: TopicSpec<One> = {
  topic: "decPlace",
  name: { uz: "O‘ndan va yuzdan birlar", ru: "Десятые и сотые", en: "Tenths and hundredths" },
  other: {
    uz: "Boshqa yo‘l: metr bilan o‘ylash: 3,47 m — 3 metr, 4 detsimetr va 7 santimetr.",
    ru: "Другой способ: подумать про метры. 3,47 м — это 3 метра, 4 дециметра и 7 сантиметров.",
    en: "Another way: think of metres. 3.47 m is 3 metres, 4 decimetres and 7 centimetres.",
  },
  // A zero in the middle (3,07) is the hard case, so it comes often.
  gen: (r) => ({ n: int(r, 1, 3) * 100 + (r() < 0.35 ? 0 : int(r, 1, 9)) * 10 + int(r, 1, 9) }),
  answer: (p) => p.n / 100,
  task(p, l) {
    const [a, b, c] = digits(p.n);
    return t(l, {
      uz: `Birlar — ${a}, o‘ndan birlar — ${b}, yuzdan birlar — ${c}. Bu qaysi son?`,
      ru: `Единиц ${a}, десятых ${b}, сотых ${c}. Какое это число?`,
      en: `Ones: ${a}, tenths: ${b}, hundredths: ${c}. What number is it?`,
    });
  },
  hint: (_p, l) =>
    t(l, {
      uz: "Birlardan keyin vergul qo‘y. Verguldan keyin avval o‘ndan birlar, keyin yuzdan birlar.",
      ru: "После единиц поставь запятую. За ней сначала десятые, потом сотые.",
      en: "Put the point after the ones. Then come the tenths, then the hundredths.",
    }),
  question: (p, l) => decPlace.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Verguldan oldin qaysi raqam turadi?", ru: "Какая цифра стоит до запятой?", en: "Which digit comes before the point?" }), expect: digits(p.n)[0] },
    { prompt: t(l, { uz: "Verguldan keyin birinchi qaysi raqam?", ru: "Какая цифра первая после запятой?", en: "Which digit comes first after the point?" }), expect: digits(p.n)[1] },
    { prompt: t(l, { uz: "Endi sonni to‘liq yoz.", ru: "Теперь запиши число целиком.", en: "Now write the whole number." }), expect: p.n / 100 },
  ],
  own: (p) => squares(p.n),
  frames(p, l) {
    const [a, b, c] = digits(p.n);
    return [
      { text: t(l, { uz: `Butun kvadratlar — birlar: ${a}.`, ru: `Целые квадраты — это единицы: ${a}.`, en: `Whole squares are the ones: ${a}.` }), visual: squares(a * 100) },
      { text: t(l, { uz: `Ustunlar — o‘ndan birlar: ${b}. Mayda kataklar — yuzdan birlar: ${c}.`, ru: `Столбики — десятые: ${b}. Маленькие клетки — сотые: ${c}.`, en: `Columns are tenths: ${b}. Small squares are hundredths: ${c}.` }), visual: squares(p.n) },
      { text: t(l, { uz: `Son: ${d(l, p.n)}.`, ru: `Число: ${d(l, p.n)}.`, en: `The number: ${d(l, p.n)}.` }), visual: squares(p.n) },
    ];
  },
};

// ---------- 3/4 = 75/100 = 0,75 ----------

interface Frac {
  a: number;
  b: number;
}

const base = (p: Frac) => (10 % p.b === 0 ? 10 : 100);
const top = (p: Frac) => (p.a * base(p)) / p.b;

const decFrac: TopicSpec<Frac> = {
  topic: "decFrac",
  name: { uz: "Kasrdan o‘nli kasrga", ru: "Из дроби в десятичную", en: "From a fraction to a decimal" },
  other: {
    uz: "Boshqa yo‘l: yuz katakli kvadratda bo‘yalgan kataklarni sanash.",
    ru: "Другой способ: закрасить часть квадрата из ста клеток и посчитать клетки.",
    en: "Another way: colour the part on a hundred square and count the squares.",
  },
  gen(r) {
    const b = pick(r, [2, 4, 5, 10, 20, 25, 50, 100, 100]);
    return { b, a: int(r, 1, b - 1) };
  },
  answer: (p) => p.a / p.b,
  task: (p, l) => t(l, { uz: `${p.a}/${p.b} ni o‘nli kasr qilib yoz.`, ru: `Запиши ${p.a}/${p.b} десятичной дробью.`, en: `Write ${p.a}/${p.b} as a decimal.` }),
  hint: (_p, l) =>
    t(l, {
      uz: "Pastdagi son 10 yoki 100 bo‘lsin. Shunda yuqoridagi son o‘ndan yoki yuzdan birlarni bildiradi.",
      ru: "Сделай внизу 10 или 100. Тогда верхнее число — это десятые или сотые.",
      en: "Make the bottom number 10 or 100. Then the top number is tenths or hundredths.",
    }),
  question: (p, l) => decFrac.together(p, l)[0],
  together: (p, l) => [
    p.b === base(p)
      ? { prompt: t(l, { uz: `Bu nechta ${partName(l, 100 / p.b)}?`, ru: `Сколько это ${partName(l, 100 / p.b)}?`, en: `How many ${partName(l, 100 / p.b)} is it?` }), expect: p.a }
      : { prompt: `${p.a}/${p.b} = ?/${base(p)}`, expect: top(p) },
    { prompt: asDecimal(l, top(p) * (100 / base(p)), 100 / base(p)), expect: p.a / p.b },
  ],
  own: (p) => squares((p.a * 100) / p.b),
  frames(p, l) {
    const n = (p.a * 100) / p.b;
    const D = base(p);
    return [
      { text: t(l, { uz: `Kvadratning ${p.a}/${p.b} qismini bo‘yaymiz.`, ru: `Закрасим ${p.a}/${p.b} квадрата.`, en: `Colour ${p.a}/${p.b} of the square.` }), visual: squares(n) },
      { text: p.b === D ? t(l, { uz: `Sanaymiz, ${partName(l, 100 / D)}lar: ${p.a}.`, ru: `Считаем ${D === 10 ? "десятые" : "сотые"}: ${p.a}.`, en: `Count the ${partName(l, 100 / D)}: ${p.a}.` }) : `${p.a}/${p.b} = ${top(p)}/${D}.`, visual: squares(n) },
      { text: isDecimal(l, n, 100 / D), visual: squares(n) },
    ];
  },
};

// ---------- 0,7 or 0,65? ----------

interface Pair {
  a: number;
  b: number;
}

const decCompare: TopicSpec<Pair> = {
  topic: "decCompare",
  name: { uz: "O‘nli kasrlarni solishtirish", ru: "Сравнение десятичных", en: "Comparing decimals" },
  other: {
    uz: "Boshqa yo‘l: raqamlarni chapdan o‘ngga solishtirish: avval birlar, keyin o‘ndan birlar.",
    ru: "Другой способ: сравнивать цифры слева направо: сначала единицы, потом десятые.",
    en: "Another way: compare the digits from the left: first the ones, then the tenths.",
  },
  // One number is short (0,7) and one long (0,65): longer does not mean bigger.
  gen(r) {
    const whole = int(r, 0, 2) * 100;
    const short = whole + int(r, 1, 9) * 10;
    const long = whole + int(r, 11, 98);
    return r() < 0.5 ? { a: short, b: long } : { a: long, b: short };
  },
  valid: (p) => p.a !== p.b && Math.abs(p.a - p.b) < 30 && (p.a % 10 !== 0 || p.b % 10 !== 0),
  answer: (p) => Math.max(p.a, p.b) / 100,
  task: (p, l) =>
    t(l, {
      uz: `Qaysi son katta: ${d(l, p.a)} yoki ${d(l, p.b)}? O‘sha sonni yoz.`,
      ru: `Какое число больше: ${d(l, p.a)} или ${d(l, p.b)}? Напиши его.`,
      en: `Which number is bigger: ${d(l, p.a)} or ${d(l, p.b)}? Write it.`,
    }),
  hint: (_p, l) => t(l, { uz: "Raqamlar ko‘p bo‘lsa, son katta degani emas. Ikkalasini ham yuzdan birlarda o‘yla.", ru: "Больше цифр не значит больше число. Представь оба числа в сотых.", en: "More digits do not mean a bigger number. Think of both in hundredths." }),
  question: (p, l) => ({ prompt: howManyParts(l, Math.min(p.a, p.b), 1), expect: Math.min(p.a, p.b) }),
  together: (p, l) => [
    { prompt: howManyParts(l, p.a, 1), expect: p.a },
    { prompt: howManyParts(l, p.b, 1), expect: p.b },
    { prompt: t(l, { uz: "Qaysi biri ko‘p? O‘sha sonni vergul bilan yoz.", ru: "Чего больше? Напиши это число с запятой.", en: "Which is more? Write that number with the point." }), expect: Math.max(p.a, p.b) / 100 },
  ],
  own: (p) => squares(p.a, p.b),
  frames(p, l) {
    const [lo, hi] = [Math.min(p.a, p.b), Math.max(p.a, p.b)];
    return [
      { text: t(l, { uz: `${d(l, p.a)} — yuzdan birlar: ${p.a}.`, ru: `В числе ${d(l, p.a)} сотых: ${p.a}.`, en: `Hundredths in ${d(l, p.a)}: ${p.a}.` }), visual: squares(p.a) },
      { text: t(l, { uz: `${d(l, p.b)} — yuzdan birlar: ${p.b}.`, ru: `В числе ${d(l, p.b)} сотых: ${p.b}.`, en: `Hundredths in ${d(l, p.b)}: ${p.b}.` }), visual: squares(p.b) },
      { text: t(l, { uz: `${hi} soni ${lo} dan katta. Demak, katta son: ${d(l, hi)}.`, ru: `${hi} больше, чем ${lo}. Значит, больше ${d(l, hi)}.`, en: `${hi} is more than ${lo}. So the bigger number is ${d(l, hi)}.` }), visual: squares(p.a, p.b) },
    ];
  },
};

// ---------- Rounding ----------

interface Round {
  n: number;
  /** 100: to a whole number, 10: to tenths. */
  to: 100 | 10;
}

const rounded = (p: Round) => Math.floor((p.n + p.to / 2) / p.to) * p.to;
const nextDigit = (p: Round) => Math.floor((p.n % p.to) / (p.to / 10));
const lineOf = (p: Round, l: Lang, ends: boolean): Visual => {
  const from = Math.floor(p.n / p.to) * p.to;
  return { kind: "line", from: from / 100, to: (from + p.to) / 100, mark: p.n / 100, ends, text: [from, p.n, from + p.to].map((x) => d(l, x)) };
};

const decRound: TopicSpec<Round> = {
  topic: "decRound",
  name: { uz: "O‘nli kasrlarni yaxlitlash", ru: "Округление десятичных", en: "Rounding decimals" },
  other: {
    uz: "Boshqa yo‘l: sonlar o‘qida qaysi yaxlit son yaqinroq ekanini ko‘rish.",
    ru: "Другой способ: посмотреть на числовой прямой, какое круглое число ближе.",
    en: "Another way: see on the number line which round number is closer.",
  },
  gen(r) {
    return r() < 0.5 ? { to: 100, n: int(r, 11, 199) * 10 } : { to: 10, n: int(r, 101, 1999) };
  },
  valid: (p) => p.n % p.to !== 0,
  answer: (p) => rounded(p) / 100,
  task: (p, l) =>
    p.to === 100
      ? t(l, { uz: `${d(l, p.n)} ni butun songacha yaxlitla.`, ru: `Округли ${d(l, p.n)} до целого числа.`, en: `Round ${d(l, p.n)} to the nearest whole number.` })
      : t(l, { uz: `${d(l, p.n)} ni o‘ndan birlargacha yaxlitla.`, ru: `Округли ${d(l, p.n)} до десятых.`, en: `Round ${d(l, p.n)} to the nearest tenth.` }),
  hint: (_p, l) =>
    t(l, {
      uz: "Keyingi raqamga qara. U beshdan kichik bo‘lsa, pastga yaxlitla, bo‘lmasa — yuqoriga.",
      ru: "Посмотри на следующую цифру. Если она меньше пяти, округляй вниз, иначе вверх.",
      en: "Look at the next digit. If it is less than five, round down, otherwise round up.",
    }),
  question: (p, l) => ({
    prompt: p.to === 100 ? t(l, { uz: "O‘ndan birlar xonasida qaysi raqam bor?", ru: "Какая цифра стоит в десятых?", en: "Which digit is in the tenths place?" }) : t(l, { uz: "Yuzdan birlar xonasida qaysi raqam bor?", ru: "Какая цифра стоит в сотых?", en: "Which digit is in the hundredths place?" }),
    expect: nextDigit(p),
  }),
  together: (p, l) => [
    decRound.question(p, l),
    {
      prompt: t(l, { uz: "Pastga yaxlitlaymizmi yoki yuqorigami?", ru: "Округляем вниз или вверх?", en: "Do we round down or up?" }),
      expect: nextDigit(p) < 5 ? 1 : 2,
      options: [
        { label: t(l, { uz: "pastga", ru: "вниз", en: "down" }), value: 1 },
        { label: t(l, { uz: "yuqoriga", ru: "вверх", en: "up" }), value: 2 },
      ],
    },
    { prompt: t(l, { uz: "Qaysi son chiqadi?", ru: "Какое число получится?", en: "Which number do we get?" }), expect: rounded(p) / 100 },
  ],
  own: (p, l) => lineOf(p, l, false),
  frames(p, l) {
    const from = Math.floor(p.n / p.to) * p.to;
    return [
      { text: t(l, { uz: `${d(l, p.n)} soni ${d(l, from)} va ${d(l, from + p.to)} orasida.`, ru: `${d(l, p.n)} стоит между ${d(l, from)} и ${d(l, from + p.to)}.`, en: `${d(l, p.n)} is between ${d(l, from)} and ${d(l, from + p.to)}.` }), visual: lineOf(p, l, true) },
      { text: nextDigit(p) < 5 ? t(l, { uz: `Keyingi raqam ${nextDigit(p)}, u beshdan kichik. Pastga.`, ru: `Следующая цифра ${nextDigit(p)}, она меньше пяти. Округляем вниз.`, en: `The next digit is ${nextDigit(p)}, less than five. Round down.` }) : t(l, { uz: `Keyingi raqam ${nextDigit(p)}, u beshdan kichik emas. Yuqoriga.`, ru: `Следующая цифра ${nextDigit(p)}, она не меньше пяти. Округляем вверх.`, en: `The next digit is ${nextDigit(p)}, not less than five. Round up.` }), visual: lineOf(p, l, true) },
      { text: `${d(l, p.n)} ≈ ${d(l, rounded(p))}.`, visual: lineOf(p, l, true) },
    ];
  },
};

// ---------- The four operations: count in tenths or hundredths ----------

interface Sum extends Pair {
  op: "+" | "−";
}

const sumRes = (p: Sum) => (p.op === "+" ? p.a + p.b : p.a - p.b);

const decAdd: TopicSpec<Sum> = {
  topic: "decAdd",
  name: { uz: "O‘nli kasrlarni qo‘shish va ayirish", ru: "Сложение и вычитание десятичных", en: "Adding and subtracting decimals" },
  other: {
    uz: "Boshqa yo‘l: ustun shaklida, vergul vergul ostida.",
    ru: "Другой способ: столбиком, запятая под запятой.",
    en: "Another way: in columns, with one point under the other.",
  },
  gen(r) {
    const place = () => (r() < 0.5 ? 10 : 1);
    const number = () => {
      const k = place();
      return k === 10 ? int(r, 3, 29) * 10 : int(r, 12, 290);
    };
    return { a: number(), b: number(), op: r() < 0.5 ? "+" : "−" };
  },
  valid: (p) => sumRes(p) > 0 && sumRes(p) < 400 && p.a % 100 !== 0 && p.b % 100 !== 0 && sumRes(p) % 100 !== 0,
  answer: (p) => sumRes(p) / 100,
  task: (p, l) => `${d(l, p.a)} ${p.op} ${d(l, p.b)} =\u00a0?`,
  hint: (p, l) => {
    const name = partName(l, partOf(p.a, p.b));
    return t(l, { uz: `Ikkala sonni ham ${name}larda hisobla, keyin vergulni qaytar.`, ru: `Посчитай оба числа в ${partOf(p.a, p.b) === 10 ? "десятых" : "сотых"}, а потом верни запятую.`, en: `Count both numbers in ${name}, then put the point back.` });
  },
  question: (p, l) => decAdd.together(p, l)[0],
  together(p, l) {
    const k = partOf(p.a, p.b);
    return [
      { prompt: howManyParts(l, p.a, k), expect: p.a / k },
      { prompt: howManyParts(l, p.b, k), expect: p.b / k },
      { prompt: `${p.a / k} ${p.op} ${p.b / k} = ?`, expect: sumRes(p) / k },
      { prompt: asDecimal(l, sumRes(p), k), expect: sumRes(p) / 100 },
    ];
  },
  own: (p) => squares(p.a, p.b),
  frames(p, l) {
    const k = partOf(p.a, p.b);
    return [
      { text: `${d(l, p.a)} ${p.op} ${d(l, p.b)}. ${t(l, { uz: `Sonlarni ${partName(l, k)}larda sanaymiz.`, ru: `Считаем в ${k === 10 ? "десятых" : "сотых"}.`, en: `Count in ${partName(l, k)}.` })}`, visual: squares(p.a, p.b) },
      { text: `${p.a / k} ${p.op} ${p.b / k} = ${sumRes(p) / k}`, visual: squares(p.a, p.b) },
      { text: isDecimal(l, sumRes(p), k), visual: squares(sumRes(p)) },
    ];
  },
};

interface Times {
  n: number;
  k: number;
}

const decMult: TopicSpec<Times> = {
  topic: "decMult",
  name: { uz: "O‘nli kasrni ko‘paytirish", ru: "Умножение десятичных", en: "Multiplying decimals" },
  other: {
    uz: "Boshqa yo‘l: butun qismini va kasr qismini alohida ko‘paytirib, qo‘shish.",
    ru: "Другой способ: умножить отдельно целую часть и часть после запятой, потом сложить.",
    en: "Another way: multiply the whole part and the part after the point separately, then add.",
  },
  gen: (r) => (r() < 0.6 ? { n: int(r, 2, 19) * 10, k: int(r, 2, 6) } : { n: int(r, 11, 99), k: int(r, 2, 6) }),
  valid: (p) => p.n % 100 !== 0 && (p.n * p.k) % 100 !== 0 && p.n * p.k < 900,
  answer: (p) => (p.n * p.k) / 100,
  task: (p, l) => `${d(l, p.n)} × ${p.k} =\u00a0?`,
  hint: (p, l) =>
    t(l, {
      uz: `Avval ${partName(l, partOf(p.n))}larni butun sonlardek ko‘paytir, keyin vergulni qaytar.`,
      ru: `Сначала умножь ${partOf(p.n) === 10 ? "десятые" : "сотые"} как обычные числа, а потом верни запятую.`,
      en: `First multiply the ${partName(l, partOf(p.n))} like whole numbers, then put the point back.`,
    }),
  question: (p, l) => decMult.together(p, l)[0],
  together(p, l) {
    const k = partOf(p.n);
    return [
      { prompt: howManyParts(l, p.n, k), expect: p.n / k },
      { prompt: `${p.n / k} × ${p.k} = ?`, expect: (p.n * p.k) / k },
      { prompt: asDecimal(l, p.n * p.k, k), expect: (p.n * p.k) / 100 },
    ];
  },
  own: (p) => squares(...Array<number>(p.k).fill(p.n)),
  frames(p, l) {
    const k = partOf(p.n);
    return [
      { text: t(l, { uz: `${d(l, p.n)} ni ${p.k} marta olamiz.`, ru: `Берём ${d(l, p.n)} несколько раз: ${p.k}.`, en: `Take ${d(l, p.n)} this many times: ${p.k}.` }), visual: squares(...Array<number>(p.k).fill(p.n)) },
      { text: `${t(l, { uz: `Sanaymiz: ${partName(l, k)}lar.`, ru: `Считаем в ${k === 10 ? "десятых" : "сотых"}.`, en: `Count in ${partName(l, k)}.` })} ${p.n / k} × ${p.k} = ${(p.n * p.k) / k}`, visual: squares(...Array<number>(p.k).fill(p.n)) },
      { text: isDecimal(l, p.n * p.k, k), visual: squares(p.n * p.k) },
    ];
  },
};

const decDiv: TopicSpec<Times> = {
  topic: "decDiv",
  name: { uz: "O‘nli kasrni bo‘lish", ru: "Деление десятичных", en: "Dividing decimals" },
  other: {
    uz: "Boshqa yo‘l: ko‘paytirish bilan tekshirish.",
    ru: "Другой способ: проверить умножением.",
    en: "Another way: check with multiplication.",
  },
  // n is the answer, k the divisor.
  gen: (r) => (r() < 0.6 ? { n: int(r, 2, 19) * 10, k: int(r, 2, 9) } : { n: int(r, 11, 60), k: int(r, 2, 9) }),
  valid: (p) => p.n % 100 !== 0 && p.n * p.k < 600 && (p.n * p.k) % 100 !== 0 && partOf(p.n) === partOf(p.n * p.k),
  answer: (p) => p.n / 100,
  task: (p, l) => `${d(l, p.n * p.k)} ${by(l)} ${p.k} =\u00a0?`,
  hint: (p, l) =>
    t(l, {
      uz: `Avval ${partName(l, partOf(p.n))}larni butun sonlardek bo‘l, keyin vergulni qaytar.`,
      ru: `Сначала раздели ${partOf(p.n) === 10 ? "десятые" : "сотые"} как обычные числа, а потом верни запятую.`,
      en: `First divide the ${partName(l, partOf(p.n))} like whole numbers, then put the point back.`,
    }),
  question: (p, l) => decDiv.together(p, l)[0],
  together(p, l) {
    const k = partOf(p.n);
    return [
      { prompt: howManyParts(l, p.n * p.k, k), expect: (p.n * p.k) / k },
      { prompt: `${(p.n * p.k) / k} ${by(l)} ${p.k} = ?`, expect: p.n / k },
      { prompt: asDecimal(l, p.n, k), expect: p.n / 100 },
    ];
  },
  own: (p) => squares(p.n * p.k),
  frames(p, l) {
    const k = partOf(p.n);
    return [
      { text: t(l, { uz: `${d(l, p.n * p.k)} ni teng bo‘lamiz. Qismlar: ${p.k}.`, ru: `Делим ${d(l, p.n * p.k)} поровну. Частей: ${p.k}.`, en: `Share ${d(l, p.n * p.k)} equally. Parts: ${p.k}.` }), visual: squares(p.n * p.k) },
      { text: `${t(l, { uz: `Sanaymiz: ${partName(l, k)}lar.`, ru: `Считаем в ${k === 10 ? "десятых" : "сотых"}.`, en: `Count in ${partName(l, k)}.` })} ${(p.n * p.k) / k} ${by(l)} ${p.k} = ${p.n / k}`, visual: squares(p.n * p.k) },
      { text: isDecimal(l, p.n, k), visual: squares(...Array<number>(p.k).fill(p.n)) },
    ];
  },
};

export const DECIMAL_SPECS = { decPlace, decFrac, decCompare, decRound, decAdd, decMult, decDiv };
