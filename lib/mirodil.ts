// Which picture of Mirodil to show, and how big. The pictures are made by
// scripts/mirodil/make.py, the movements are in lib/mirodil-motion.ts.

import { CANVAS } from "./mirodil-clips";

export type Mood = "happy" | "wave" | "think" | "cheer" | "praise";

/** Beside a task Mirodil is smaller than this and stays still, so nothing distracts the child. */
const BIG = 72;
export const isBig = (size: number) => size >= BIG;

/** Height to width of the head-and-shoulders picture. */
export const FACE_RATIO = 184 / 172;

/** Head and shoulders have three moods: the hands of the other two would not fit. */
export function stillFor(mood: Mood, whole: boolean): string {
  if (whole) return `/mirodil/full-${mood}.webp`;
  return `/mirodil/face-${mood === "think" || mood === "cheer" ? mood : "happy"}.webp`;
}

/**
 * The room a whole Mirodil takes in the page, and where his picture lies in it.
 * The picture is larger than the room: raised arms go over its edges.
 */
export function figureBox(size: number) {
  const height = Math.round(size * 1.5);
  const k = height / CANVAS.tall;
  return {
    height,
    canvas: { left: size / 2 - CANVAS.middle * k, top: height - CANVAS.ground * k, width: CANVAS.w * k, height: CANVAS.h * k },
  };
}
