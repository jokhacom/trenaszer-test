// Animated clips of Mirodil. Until a clip is here, the still drawing is shown.
//
// To add one: remove the green background, save it as an animated WebP with
// transparency (square, looping, about 360 px) to public/mirodil/, and write
// its address below, for example  happy: "/mirodil/idle.webp".
// Two more clips are planned, a wave and an encouragement after a mistake;
// they need a mood of their own in Mirodil.tsx.

import type { Mood } from "@/components/Mirodil";

const CLIPS: Partial<Record<Mood, string>> = {};

/** Beside a task Mirodil is smaller than this and stays still, so nothing distracts the child. */
const MIN_SIZE = 72;

export function clipFor(mood: Mood, size: number, clips = CLIPS): string | null {
  return size >= MIN_SIZE ? (clips[mood] ?? null) : null;
}
