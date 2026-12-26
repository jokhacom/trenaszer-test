// Which picture of Mirodil to show. The pictures are stills of the clay hero of
// the landing page (public/landing/mirodil-hero.js), in two sizes.

export type Mood = "happy" | "wave" | "think" | "cheer" | "praise";

/** "think": he knows the answer and keeps his mouth shut with both hands. */
const POSE: Record<Mood, string> = { happy: "stand", wave: "wave", think: "hush", cheer: "cheer", praise: "show" };

/** Up to this width the small picture is sharp also on a phone with a dense screen. */
const SMALL = 90;

export const pictureOf = (mood: Mood, size: number) => `/heroes/mirodil-${POSE[mood]}${size <= SMALL ? "-s" : ""}.webp`;

/** Height to width: every pose stands in the same box, so that a new mood moves nothing on the page. */
export const RATIO = 1.18;
