// The heroes of the "City of discoveries": each subject has its own.

import type { Lang, Subject } from "./types";

export type HeroId = "kubik" | "kitob" | "globusik" | "karavan" | "nolik" | "yulduz";

export const HERO_NAMES: Record<HeroId, Record<Lang, string>> = {
  kubik: { uz: "Kubik", ru: "Кубик", en: "Kubik" },
  kitob: { uz: "Kitob", ru: "Китоб", en: "Kitob" },
  globusik: { uz: "Globusik", ru: "Глобусик", en: "Globusik" },
  karavan: { uz: "Karvoncha", ru: "Караванчик", en: "Karavanchik" },
  nolik: { uz: "Nolik", ru: "Нолик", en: "Nolik" },
  yulduz: { uz: "Yulduz", ru: "Юлдуз", en: "Yulduz" },
};

/** A hero who leads a subject and stands in it in place of Mirodil. */
export type Guide = "kubik" | "kitob" | "globusik" | "karavan";

/** Mathematics, with its games and its 10-minute lesson, reading, the world and English. Everywhere else it is Mirodil. */
const SCREENS: Record<string, Guide> = {
  topics: "kubik",
  practice: "kubik",
  session: "kubik",
  bar: "kubik",
  bonds: "kubik",
  times: "kubik",
  read: "kitob",
  world: "globusik",
  english: "karavan",
};
export const guideOf = (screen: string): Guide | null => (Object.hasOwn(SCREENS, screen) ? SCREENS[screen] : null);

/** The lessons from a textbook. */
export const BOOK_GUIDES: Record<Subject, Guide> = { math: "kubik", language: "kitob", reading: "kitob", world: "globusik", english: "karavan" };

/**
 * The hero in the circle until the first sticker lives: the one chosen in an
 * older version, or Kubik. Older profiles may also keep an emoji.
 */
export const heroOf = (avatar: string): HeroId => (Object.hasOwn(HERO_NAMES, avatar) ? (avatar as HeroId) : "kubik");
