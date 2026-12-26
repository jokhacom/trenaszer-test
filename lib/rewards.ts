// The first rewards of the app: candies, simple stickers, levels and avatars.
// The living stickers (lib/stickers.ts) took their place. Nothing new is given
// here, but what a child has earned stays in the album for good.

const KEY = "mirodil:rewards";

const LEVELS = [
  { at: 30, medal: "🥉", avatars: ["🐲", "🦄"] },
  { at: 100, medal: "🥈", avatars: ["🦚", "🐬"] },
  { at: 250, medal: "🥇", avatars: ["👑", "🚀"] },
];

const PICTURES = [
  "🍉", "🍞", "🫖", "🐪", "🍇", "🕌", "🪁", "🍑", "🐎", "🦚",
  "🌷", "🏔️", "🥟", "🐑", "🌸", "🎈", "⚽", "🚀", "🌈", "🦄",
  "🐬", "🦋", "🌻", "🎨", "🏀", "🐲", "🍰", "🎁", "🦁", "👑",
];
const CANDIES_PER_PICTURE = 8;

export function candiesKept(): number {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? "null") as { candies?: unknown } | null;
    return Math.max(0, Math.floor(Number(r?.candies) || 0));
  } catch {
    return 0;
  }
}

/** The rocket of the last level: its owner gets the living rocket at once. */
export const hasRocket = (): boolean => candiesKept() >= LEVELS[LEVELS.length - 1].at;

export const picturesFor = (candies: number): string[] => PICTURES.slice(0, Math.floor(candies / CANDIES_PER_PICTURE));

/** The best level reached: its medal. */
export const levelFor = (candies: number): string | null => LEVELS.filter((l) => candies >= l.at).at(-1)?.medal ?? null;

/** Avatars unlocked with the levels. They stay in the album; in the circle stand the heroes. */
export const avatarsFor = (candies: number): string[] => LEVELS.filter((l) => candies >= l.at).flatMap((l) => l.avatars);
