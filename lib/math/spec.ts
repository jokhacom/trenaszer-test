// What a built-in maths topic consists of, and small helpers shared by all topics.

import type { BarSpec, Frame, Grade, Lang, Step, Topic, Visual } from "../types";
import { enPlural, ruPlural, type Tr } from "../words";

export type Rng = () => number;

export function int(r: Rng, lo: number, hi: number): number {
  return lo + Math.floor(r() * (hi - lo + 1));
}

export function pick<T>(r: Rng, xs: T[]): T {
  return xs[Math.floor(r() * xs.length)];
}

export function two<T>(r: Rng, xs: T[]): [T, T] {
  const i = Math.floor(r() * xs.length);
  const j = (i + 1 + Math.floor(r() * (xs.length - 1))) % xs.length;
  return [xs[i], xs[j]];
}

export const t = (lang: Lang, s: Tr) => s[lang];

/** Operation choice for word problems: 1 = add, 2 = subtract. */
export const ADD = 1;
export const SUB = 2;
export function opOptions(lang: Lang): Step["options"] {
  return [
    { label: t(lang, { uz: "+ qo‘shish", ru: "+ сложить", en: "+ add" }), value: ADD },
    { label: t(lang, { uz: "− ayirish", ru: "− вычесть", en: "− subtract" }), value: SUB },
  ];
}

export function tensOnes(lang: Lang, tens: number, ones: number): string {
  if (lang === "uz") return `${tens} ta o‘nlik va ${ones} ta birlik`;
  if (lang === "ru")
    return `${tens} ${ruPlural(tens, ["десяток", "десятка", "десятков"])} и ${ones} ${ruPlural(ones, ["единица", "единицы", "единиц"])}`;
  return `${tens} ${enPlural(tens, ["ten", "tens"])} and ${ones} ${enPlural(ones, ["one", "ones"])}`;
}

export function assembleStep(lang: Lang, tens: number, ones: number, answer: number): Step {
  return {
    prompt: t(lang, {
      uz: `Javobni yig‘: ${tensOnes(lang, tens, ones)}. Bu qaysi son?`,
      ru: `Собери ответ: ${tensOnes(lang, tens, ones)}. Какое это число?`,
      en: `Put it together: ${tensOnes(lang, tens, ones)}. What number is it?`,
    }),
    expect: answer,
  };
}

export const similar = (lang: Lang) => t(lang, { uz: "O‘xshash misol", ru: "Похожий пример", en: "A similar example" });
export const similarTask = (lang: Lang) => t(lang, { uz: "O‘xshash masala", ru: "Похожая задача", en: "A similar problem" });
export const answerWord = (lang: Lang) => t(lang, { uz: "Javob", ru: "Ответ", en: "Answer" });

export interface Spec<P> {
  topic: Topic;
  gen(r: Rng, g: Grade): P;
  answer(p: P): number;
  task(p: P, l: Lang): string;
  hint(p: P, l: Lang): string;
  question(p: P, l: Lang): Step;
  together(p: P, l: Lang): Step[];
  /** Full solution of a task with these params, shown as a similar example. Without it, the texts of `frames`. */
  solved?(p: P, l: Lang): string[];
  bar?(p: P, l: Lang): BarSpec;
  /** The solved example as slides with pictures (concrete → pictorial → abstract). */
  frames?(p: P, l: Lang): Frame[];
  /** A picture that is part of the task itself (a strip to look at), always shown with it. */
  figure?(p: P, l: Lang): Visual;
  /** The child's own task as a picture, without the answer. Shown with the first help. */
  own?(p: P, l: Lang): Visual;
  /** Extra constraints so ladder texts can never reveal the answer. */
  valid?(p: P): boolean;
}

/** A topic that brings its own name and "another way" (see TOPIC_NAMES and OTHER_WAY). */
export interface TopicSpec<P> extends Spec<P> {
  name: Tr;
  other: Tr;
  frames(p: P, l: Lang): Frame[];
}
