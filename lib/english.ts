// English for beginners by the method of Singapore's STELLAR programme:
// a short book is looked at and read together first (Shared Book Approach),
// then its words, sounds and sentences are practised, and at the end the child
// makes a page of their own after the book's pattern (Language Experience).
// The order of the grammar follows Primary 1, term 1: naming words, "a",
// is / am, he / she, describing words, a capital letter and a full stop.
//
// STELLAR is written for children who already speak English and ours are
// beginners, so the books here are much simpler. All books and tasks are our
// own: nothing is copied from the Singapore textbooks.
// Uzbek texts must be checked by a native speaker before release.

import { GRADE_ENGLISH } from "./english-by-grade";
import { shuffled } from "./shuffle";
import type { Grade, Lang } from "./types";

type Text = Record<Lang, string>;
/** The meaning in the child's language. English needs none. */
type Meaning = { uz: string; ru: string };

export interface Word extends Meaning {
  en: string;
  emoji: string;
  /** Wrong pictures come from the words of the same kind. */
  kind: "thing" | "colour";
}

export interface Page extends Meaning {
  en: string;
  place: "yard" | "water" | "market" | "home";
  /** Pictures of the page, the first one is the biggest. */
  scene: string[];
}

/** A question about the book, in the child's language. The answers are pictures, or English lines from grade 3. */
export interface BookQuestion {
  q: Text;
  /** `name` is shown when there is no picture, and read by a screen reader. */
  options: { emoji?: string; name: string }[];
  correct: number;
  /** The page that holds the answer. */
  page: number;
}

/** A sound missing in a word: "_at" with a picture of a cat, "tr_" with a tree. */
export interface SoundTask {
  word: string;
  /** The missing letters; the first letter when not given. */
  gap?: string;
  letters: string[];
}

/** A page the child makes: the pattern of the book with words of their choice. */
export interface OwnPage {
  slots: { emoji: string; en: string }[][];
  /** The sentence for the chosen places of every slot. */
  text: (pick: number[]) => string;
}

export interface EnglishUnit {
  id: string;
  grade: Grade;
  emoji: string;
  title: string;
  /** What to look for before reading: a guess, not a test. */
  guess: Text;
  pages: Page[];
  questions: BookQuestion[];
  words: Word[];
  /** Which of the words are asked. */
  ask: string[];
  sounds: SoundTask[];
  sentences: (Meaning & { en: string; emoji: string })[];
  own: OwnPage;
}

const w = (en: string, emoji: string, uz: string, ru: string, kind: Word["kind"] = "thing"): Word => ({ en, emoji, uz, ru, kind });
const pic = (emoji: string, name: string) => ({ emoji, name });

const FAMILY = [
  { emoji: "👩", en: "mum", he: "She" },
  { emoji: "👨", en: "dad", he: "He" },
  { emoji: "👧", en: "sister", he: "She" },
  { emoji: "👦", en: "brother", he: "He" },
  { emoji: "👵", en: "grandma", he: "She" },
  { emoji: "👴", en: "grandpa", he: "He" },
];
const FEELINGS = [
  { emoji: "😊", en: "happy" },
  { emoji: "😄", en: "funny" },
  { emoji: "💛", en: "kind" },
  { emoji: "💪", en: "strong" },
];
const COLOURS = ["red", "yellow", "green", "blue"];
/** The same thing in the four colours. */
const COLOURED: { en: string; emoji: string[] }[] = [
  { en: "ball", emoji: ["🔴", "🟡", "🟢", "🔵"] },
  { en: "heart", emoji: ["❤️", "💛", "💚", "💙"] },
  { en: "book", emoji: ["📕", "📒", "📗", "📘"] },
];

const GRADE_1: EnglishUnit[] = [
  {
    id: "swim-fish",
    grade: 1,
    emoji: "🐟",
    title: "Swim, Fish, Swim!",
    guess: {
      uz: "Rasmda baliq bor. Sence, u kimdan qochadi?",
      ru: "На картинке рыбка. Как думаешь, от кого она уплывает?",
      en: "There is a fish in the picture. Who is it swimming away from?",
    },
    pages: [
      { en: "I see a cat.", place: "yard", scene: ["🐱"], uz: "Men mushukni ko‘ryapman.", ru: "Я вижу кошку." },
      { en: "I see a dog.", place: "yard", scene: ["🐶"], uz: "Men itni ko‘ryapman.", ru: "Я вижу собаку." },
      { en: "I see a hen.", place: "yard", scene: ["🐔"], uz: "Men tovuqni ko‘ryapman.", ru: "Я вижу курицу." },
      { en: "I see a fish.", place: "water", scene: ["🐟"], uz: "Men baliqni ko‘ryapman.", ru: "Я вижу рыбку." },
      { en: "Oh no! The cat sees the fish.", place: "water", scene: ["🐱", "🐟"], uz: "Voy! Mushuk baliqni ko‘rib qoldi.", ru: "Ой! Кошка увидела рыбку." },
      { en: "Swim, fish, swim!", place: "water", scene: ["🐟", "💦"], uz: "Suz, baliq, suz!", ru: "Плыви, рыбка, плыви!" },
    ],
    questions: [
      {
        q: { uz: "Baliqni kim ko‘rib qoldi?", ru: "Кто увидел рыбку?", en: "Who sees the fish?" },
        options: [pic("🐶", "dog"), pic("🐱", "cat"), pic("🐔", "hen")],
        correct: 1,
        page: 4,
      },
      {
        q: { uz: "Baliq nima qilishi kerak?", ru: "Что надо делать рыбке?", en: "What must the fish do?" },
        options: [pic("🏊", "swim"), pic("😴", "sleep"), pic("🎤", "sing")],
        correct: 0,
        page: 5,
      },
    ],
    words: [w("cat", "🐱", "mushuk", "кошка"), w("dog", "🐶", "it", "собака"), w("hen", "🐔", "tovuq", "курица"), w("fish", "🐟", "baliq", "рыбка")],
    ask: ["dog", "fish", "cat", "hen"],
    sounds: [
      { word: "cat", letters: ["c", "d", "f"] },
      { word: "dog", letters: ["h", "d", "c"] },
      { word: "hen", letters: ["f", "c", "h"] },
    ],
    sentences: [
      { en: "I see a hen.", emoji: "🐔", uz: "Men tovuqni ko‘ryapman.", ru: "Я вижу курицу." },
      { en: "The cat sees the fish.", emoji: "🐱🐟", uz: "Mushuk baliqni ko‘ryapti.", ru: "Кошка видит рыбку." },
    ],
    own: {
      slots: [
        [
          { emoji: "🐱", en: "cat" },
          { emoji: "🐶", en: "dog" },
          { emoji: "🐔", en: "hen" },
          { emoji: "🐟", en: "fish" },
          { emoji: "🐮", en: "cow" },
          { emoji: "🐴", en: "horse" },
          { emoji: "🐑", en: "sheep" },
          { emoji: "🦆", en: "duck" },
        ],
      ],
      text: ([a]) => `I see a ${GRADE_1[0].own.slots[0][a].en}.`,
    },
  },
  {
    id: "big-bag",
    grade: 1,
    emoji: "👜",
    title: "My Big Bag",
    guess: {
      uz: "Bu katta sumka. Sence, uning ichida nima bor?",
      ru: "Это большая сумка. Как думаешь, что в ней лежит?",
      en: "This is a big bag. What do you think is in it?",
    },
    pages: [
      { en: "I have a red apple.", place: "market", scene: ["🍎"], uz: "Menda qizil olma bor.", ru: "У меня есть красное яблоко." },
      { en: "I have a yellow banana.", place: "market", scene: ["🍌"], uz: "Menda sariq banan bor.", ru: "У меня есть жёлтый банан." },
      { en: "I have a green pear.", place: "market", scene: ["🍐"], uz: "Menda yashil nok bor.", ru: "У меня есть зелёная груша." },
      { en: "My bag is big.", place: "market", scene: ["👜"], uz: "Mening sumkam katta.", ru: "Моя сумка большая." },
      { en: "Look! A cat is in my bag!", place: "home", scene: ["👜", "🐱"], uz: "Qara! Sumkamda mushuk bor!", ru: "Смотри! В моей сумке кошка!" },
    ],
    questions: [
      {
        q: { uz: "Nok qanday rangda?", ru: "Какого цвета груша?", en: "What colour is the pear?" },
        options: [pic("🔴", "red"), pic("🟡", "yellow"), pic("🟢", "green")],
        correct: 2,
        page: 2,
      },
      {
        q: { uz: "Sumkada kim bor?", ru: "Кто сидит в сумке?", en: "Who is in the bag?" },
        options: [pic("🐱", "cat"), pic("🐶", "dog"), pic("🐔", "hen")],
        correct: 0,
        page: 4,
      },
    ],
    words: [
      w("apple", "🍎", "olma", "яблоко"),
      w("banana", "🍌", "banan", "банан"),
      w("pear", "🍐", "nok", "груша"),
      w("bag", "👜", "sumka", "сумка"),
      w("red", "🔴", "qizil", "красный", "colour"),
      w("yellow", "🟡", "sariq", "жёлтый", "colour"),
      w("green", "🟢", "yashil", "зелёный", "colour"),
    ],
    ask: ["apple", "green", "bag", "red", "pear"],
    sounds: [
      { word: "bag", letters: ["m", "b", "p"] },
      { word: "pear", letters: ["p", "m", "g"] },
      { word: "red", letters: ["b", "g", "r"] },
    ],
    sentences: [
      { en: "My bag is big.", emoji: "👜", uz: "Mening sumkam katta.", ru: "Моя сумка большая." },
      { en: "I have a red apple.", emoji: "🍎", uz: "Menda qizil olma bor.", ru: "У меня есть красное яблоко." },
    ],
    own: {
      slots: [COLOURS.map((en, i) => ({ en, emoji: COLOURED[0].emoji[i] })), COLOURED.map((x) => ({ en: x.en, emoji: x.emoji[0] }))],
      text: ([a, b]) => `I have a ${COLOURS[a]} ${COLOURED[b].en}.`,
    },
  },
  {
    id: "where-grandma",
    grade: 1,
    emoji: "👵",
    title: "Where Is Grandma?",
    guess: {
      uz: "Oila buvini qidiryapti. Sence, u qayerda?",
      ru: "Семья ищет бабушку. Как думаешь, где она?",
      en: "The family is looking for Grandma. Where do you think she is?",
    },
    pages: [
      { en: "This is my mum.", place: "home", scene: ["👩"], uz: "Bu mening onam.", ru: "Это моя мама." },
      { en: "This is my dad.", place: "home", scene: ["👨"], uz: "Bu mening dadam.", ru: "Это мой папа." },
      { en: "This is my sister. She is funny.", place: "home", scene: ["👧", "😄"], uz: "Bu mening singlim. U quvnoq.", ru: "Это моя сестра. Она весёлая." },
      { en: "Where is Grandma?", place: "yard", scene: ["❓", "👩", "👨", "👧"], uz: "Buvim qayerda?", ru: "Где бабушка?" },
      { en: "She is here! She has bread.", place: "home", scene: ["👵", "🍞"], uz: "U shu yerda! Unda non bor.", ru: "Она здесь! У неё хлеб." },
    ],
    questions: [
      {
        q: { uz: "Hamma kimni qidirdi?", ru: "Кого все искали?", en: "Who was everyone looking for?" },
        options: [pic("👧", "sister"), pic("👨", "dad"), pic("👵", "grandma")],
        correct: 2,
        page: 3,
      },
      {
        q: { uz: "Buvida nima bor?", ru: "Что есть у бабушки?", en: "What does Grandma have?" },
        options: [pic("🍎", "apple"), pic("🍞", "bread"), pic("👜", "bag")],
        correct: 1,
        page: 4,
      },
    ],
    words: [
      w("mum", "👩", "ona", "мама"),
      w("dad", "👨", "dada", "папа"),
      w("sister", "👧", "singil", "сестра"),
      w("grandma", "👵", "buvi", "бабушка"),
      w("bread", "🍞", "non", "хлеб"),
    ],
    ask: ["dad", "grandma", "bread", "mum", "sister"],
    sounds: [
      { word: "mum", letters: ["t", "m", "b"] },
      { word: "dad", letters: ["d", "s", "b"] },
      { word: "sister", letters: ["m", "d", "s"] },
    ],
    sentences: [
      { en: "This is my dad.", emoji: "👨", uz: "Bu mening dadam.", ru: "Это мой папа." },
      { en: "She has bread.", emoji: "👵🍞", uz: "Unda non bor.", ru: "У неё хлеб." },
    ],
    own: {
      slots: [FAMILY.map(({ emoji, en }) => ({ emoji, en })), FEELINGS],
      text: ([a, b]) => `This is my ${FAMILY[a].en}. ${FAMILY[a].he} is ${FEELINGS[b].en}.`,
    },
  },
];

export const ENGLISH: EnglishUnit[] = [...GRADE_1, ...GRADE_ENGLISH];

/** The missing letters of a sound task and the word around them. */
export function gapOf(s: SoundTask): { before: string; gap: string; after: string } {
  const gap = s.gap ?? s.word[0];
  const at = s.word.indexOf(gap);
  return { before: s.word.slice(0, at), gap, after: s.word.slice(at + gap.length) };
}

export const englishFor = (grade: Grade) => ENGLISH.filter((u) => u.grade === grade);

/** The pictures of the child's own page: a coloured thing is one picture, not two. */
export function ownPictures(u: EnglishUnit, pick: number[]): string[] {
  if (u.id === "big-bag") return [COLOURED[pick[1]].emoji[pick[0]]];
  return pick.map((p, i) => u.own.slots[i][p].emoji);
}

/** Where a picture lives: the background of the cover and of the child's own page. */
export const placeOf = (u: EnglishUnit, emoji: string): Page["place"] =>
  emoji === "🦆" ? "water" : (u.pages.find((p) => p.scene[0] === emoji)?.place ?? u.pages[0].place);

/** The parts of a lesson, in the order of STELLAR. */
export const PARTS = ["story", "words", "sounds", "sentence", "own"] as const;
export type Part = (typeof PARTS)[number];

/** One screen of a lesson. */
export type Step =
  | { kind: "look"; part: Part }
  | { kind: "page"; part: Part; page: number }
  | { kind: "question"; part: Part; n: number }
  | { kind: "word"; part: Part; word: Word; options: Word[] }
  | { kind: "sound"; part: Part; n: number }
  | { kind: "sentence"; part: Part; n: number; tiles: string[] }
  | { kind: "own"; part: Part };

/** Up to four pictures for a word, the right one among them. */
function pictures(u: EnglishUnit, word: Word): Word[] {
  const others = u.words.filter((x) => x.kind === word.kind && x.en !== word.en);
  const some = shuffled(others.length, u.id + word.en).slice(0, 3).map((i) => others[i]);
  const all = [word, ...some];
  return shuffled(all.length, word.en + u.id).map((i) => all[i]);
}

/** The words of a sentence, mixed. Never in the right order from the start. */
export function tilesOf(sentence: string): string[] {
  const words = sentence.split(" ");
  for (let n = 0; ; n++) {
    const tiles = shuffled(words.length, sentence + n).map((i) => words[i]);
    if (tiles.join(" ") !== sentence) return tiles;
  }
}

export function stepsOf(u: EnglishUnit): Step[] {
  return [
    { kind: "look", part: "story" },
    ...u.pages.map((_, page): Step => ({ kind: "page", part: "story", page })),
    ...u.questions.map((_, n): Step => ({ kind: "question", part: "story", n })),
    ...u.ask.map((en): Step => {
      const word = u.words.find((x) => x.en === en)!;
      return { kind: "word", part: "words", word, options: pictures(u, word) };
    }),
    ...u.sounds.map((_, n): Step => ({ kind: "sound", part: "sounds", n })),
    ...u.sentences.map((s, n): Step => ({ kind: "sentence", part: "sentence", n, tiles: tilesOf(s.en) })),
    { kind: "own", part: "own" },
  ];
}

/** Steps with a right and a wrong answer. */
export const isTask = (s: Step) => s.kind === "question" || s.kind === "word" || s.kind === "sound" || s.kind === "sentence";
