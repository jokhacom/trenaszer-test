// The heroes of the "City of discoveries": each subject has its own, and a
// child can choose one as the picture of the profile.

import type { Lang } from "./types";

export type HeroId = "kubik" | "kitob" | "globusik" | "karavan" | "nolik" | "yulduz";

export const HERO_NAMES: Record<HeroId, Record<Lang, string>> = {
  kubik: { uz: "Kubik", ru: "Кубик", en: "Kubik" },
  kitob: { uz: "Kitob", ru: "Китоб", en: "Kitob" },
  globusik: { uz: "Globusik", ru: "Глобусик", en: "Globusik" },
  karavan: { uz: "Karvoncha", ru: "Караванчик", en: "Karavanchik" },
  nolik: { uz: "Nolik", ru: "Нолик", en: "Nolik" },
  yulduz: { uz: "Yulduz", ru: "Юлдуз", en: "Yulduz" },
};

/** The heroes a child can choose from the first day. Yulduz lives in the rewards. */
export const AVATARS: HeroId[] = ["kubik", "kitob", "globusik", "karavan", "nolik"];

/** An avatar is a hero, or an emoji: from an older profile or unlocked with a level. */
export const heroOf = (avatar: string): HeroId | null => (Object.hasOwn(HERO_NAMES, avatar) ? (avatar as HeroId) : null);
