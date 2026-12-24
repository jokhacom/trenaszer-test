// Which picture of Mirodil to show, and how big. The pictures are made by
// scripts/make-mirodil.mjs, the movements are in lib/puppet.ts.

import { BOX } from "./puppet-box";

export type Mood = "happy" | "wave" | "think" | "cheer" | "praise";

/** Beside a task Mirodil is smaller than this and stays still, so nothing distracts the child. */
const BIG = 72;
export const isBig = (size: number) => size >= BIG;

/** Height to width of the head-and-shoulders picture. */
export const FACE_RATIO = 667 / 572;

/** Head and shoulders have three moods: the hands of the other two would not fit. */
export function stillFor(mood: Mood, size: number): string {
  if (isBig(size)) return `/mirodil/full-${mood}.webp`;
  return `/mirodil/face-${mood === "think" || mood === "cheer" ? mood : "happy"}.webp`;
}

/** The standing figure in the drawing: from the top of the doppi to the boots, and its middle. */
const FIGURE = { top: 42, bottom: 1138, middle: 631 };

/**
 * The room a whole Mirodil takes in the page, and where his picture lies in it.
 * The picture is larger than the room: raised arms and jumps go over its edges.
 */
export function figureBox(size: number) {
  const height = Math.round(size * 1.5);
  const k = height / (FIGURE.bottom - FIGURE.top);
  return {
    height,
    canvas: { left: size / 2 - (FIGURE.middle - BOX.x) * k, top: (BOX.y - FIGURE.top) * k, width: BOX.w * k, height: BOX.h * k },
  };
}
