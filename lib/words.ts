import type { Lang } from "./types";

export type Tr = Record<Lang, string>;

/** 6709 → "6 709", as in school textbooks. */
export function fmt(n: number): string {
  return Math.abs(n) >= 1000 ? n.toLocaleString("ru-RU").replace(/\s/g, "\u00a0") : String(n);
}

/** 3.07 as it is written at school: «3,07», in English "3.07". */
export function dec(lang: Lang, n: number): string {
  const s = String(Math.round(n * 100) / 100);
  return lang === "en" ? s : s.replace(".", ",");
}

/** Russian plural form: [1 яблоко, 2 яблока, 5 яблок]. */
export function ruPlural(n: number, forms: [string, string, string]): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
  return forms[2];
}

export function enPlural(n: number, forms: [string, string]): string {
  return n === 1 ? forms[0] : forms[1];
}

export interface Person {
  uz: string;
  ru: string;
  /** Russian genitive: «у Азиза», «у Малики». */
  ruGen: string;
  en: string;
  female: boolean;
}

export const PEOPLE: Person[] = [
  { uz: "Aziz", ru: "Азиз", ruGen: "Азиза", en: "Aziz", female: false },
  { uz: "Malika", ru: "Малика", ruGen: "Малики", en: "Malika", female: true },
  { uz: "Bobur", ru: "Бобур", ruGen: "Бобура", en: "Bobur", female: false },
  { uz: "Dilnoza", ru: "Дильноза", ruGen: "Дильнозы", en: "Dilnoza", female: true },
  { uz: "Jasur", ru: "Жасур", ruGen: "Жасура", en: "Jasur", female: false },
  { uz: "Madina", ru: "Мадина", ruGen: "Мадины", en: "Madina", female: true },
  { uz: "Sardor", ru: "Сардор", ruGen: "Сардора", en: "Sardor", female: false },
  { uz: "Zarina", ru: "Зарина", ruGen: "Зарины", en: "Zarina", female: true },
];

export interface Item {
  emoji: string;
  uz: string;
  /** Uzbek accusative: «olmani». */
  uzAcc: string;
  ru: [string, string, string];
  en: [string, string];
  /** Money is not counted with «ta»: «500 so‘m», «necha so‘m». */
  money?: boolean;
}

export const ITEMS: Item[] = [
  { emoji: "🍎", uz: "olma", uzAcc: "olmani", ru: ["яблоко", "яблока", "яблок"], en: ["apple", "apples"] },
  { emoji: "✏️", uz: "qalam", uzAcc: "qalamni", ru: ["карандаш", "карандаша", "карандашей"], en: ["pencil", "pencils"] },
  { emoji: "🎈", uz: "shar", uzAcc: "sharni", ru: ["шарик", "шарика", "шариков"], en: ["balloon", "balloons"] },
  { emoji: "📕", uz: "kitob", uzAcc: "kitobni", ru: ["книга", "книги", "книг"], en: ["book", "books"] },
  { emoji: "🌰", uz: "yong‘oq", uzAcc: "yong‘oqni", ru: ["орех", "ореха", "орехов"], en: ["nut", "nuts"] },
  { emoji: "🍬", uz: "konfet", uzAcc: "konfetni", ru: ["конфета", "конфеты", "конфет"], en: ["candy", "candies"] },
];

/** Things a child can have hundreds of (grade 3). */
export const COLLECTIONS: Item[] = [
  { emoji: "🏷️", uz: "marka", uzAcc: "markani", ru: ["марка", "марки", "марок"], en: ["stamp", "stamps"] },
  { emoji: "⭐", uz: "stiker", uzAcc: "stikerni", ru: ["наклейка", "наклейки", "наклеек"], en: ["sticker", "stickers"] },
  { emoji: "🔵", uz: "munchoq", uzAcc: "munchoqni", ru: ["бусина", "бусины", "бусин"], en: ["bead", "beads"] },
];

/** Things to buy (grade 4). */
export const GOODS: Item[] = [
  { emoji: "📓", uz: "daftar", uzAcc: "daftarni", ru: ["тетрадь", "тетради", "тетрадей"], en: ["notebook", "notebooks"] },
  { emoji: "🖊️", uz: "ruchka", uzAcc: "ruchkani", ru: ["ручка", "ручки", "ручек"], en: ["pen", "pens"] },
  { emoji: "🧃", uz: "sharbat", uzAcc: "sharbatni", ru: ["сок", "сока", "соков"], en: ["juice", "juices"] },
  { emoji: "🖌️", uz: "mo‘yqalam", uzAcc: "mo‘yqalamni", ru: ["кисточка", "кисточки", "кисточек"], en: ["paintbrush", "paintbrushes"] },
];

export const MONEY: Item = { emoji: "💰", uz: "so‘m", uzAcc: "so‘mni", ru: ["сум", "сума", "сумов"], en: ["so‘m", "so‘m"], money: true };

/** Uzbek question: «nechta olma», but «necha so‘m». */
export const howMany = (item: Item) => (item.money ? `necha ${item.uz}` : `nechta ${item.uz}`);

/** The difference in «на 5 больше»: money keeps its name, «на 1 200 сумов больше». */
export function byMuch(lang: Lang, n: number, item: Item): string {
  if (item.money) return count(lang, n, item);
  return lang === "uz" ? `${n} ta` : `${n}`;
}

/** Russian accusative: «отдал 21 книгу». */
export function countAcc(n: number, item: Item): string {
  return count("ru", n, item).replace(/а$/, (a) => (ruPlural(n, ["1", "2", "5"]) === "1" ? "у" : a));
}

/** «12 яблок» / «12 ta olma» / «12 apples». */
export function count(lang: Lang, n: number, item: Item): string {
  if (lang === "uz") return `${fmt(n)}${item.money ? "" : " ta"} ${item.uz}`;
  if (lang === "ru") return `${fmt(n)} ${ruPlural(n, item.ru)}`;
  return `${fmt(n)} ${enPlural(n, item.en)}`;
}
