// Which picture of Mirodil, or of the hero of a subject, to show. The pictures are stills of the clay hero of
// the landing page (public/landing/mirodil-hero.js, public/heroes/live.js), in two sizes.

import type { Guide } from "./heroes";

export type Mood = "happy" | "wave" | "think" | "cheer" | "praise";

/** "think": Mirodil knows the answer and keeps his mouth shut with both hands. */
const POSE: Record<Mood, string> = { happy: "stand", wave: "wave", think: "hush", cheer: "cheer", praise: "show" };

/** Up to this width the small picture is sharp also on a phone with a dense screen. */
const SMALL = 90;

export function pictureOf(mood: Mood, size: number, guide: Guide | null = null): string {
  const small = size <= SMALL ? "-s" : "";
  if (!guide) return `/heroes/mirodil-${POSE[mood]}${small}.webp`;
  // The first picture of the scene that he plays (public/heroes/live.js).
  if (mood === "wave") return `/heroes/${guide}.webp`;
  return `/heroes/${guide}-${mood === "think" ? "think" : POSE[mood]}${small}.webp`;
}

/** Height to width: every pose stands in the same box, so that a new mood moves nothing on the page. */
export const RATIO = 1.18;
