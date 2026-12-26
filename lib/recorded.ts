// Finding the recording of a text: one file per sentence, named by its words.

import type { Lang } from "./types";

/** Sentences of a text prepared by forSpeech. "Молодец!. Дальше" (joined bubbles) is two of them. */
export function sentencesOf(words: string): string[] {
  return words
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\d]/u.test(s));
}

/** File name of a sentence. The mark at its end does not count: bubbles add their own full stops. */
export function clipName(sentence: string, lang: Lang): string {
  const text = `${lang}|${sentence.toLowerCase().replace(/[\s.!?]+$/, "")}`;
  // cyrb53, a small well-spread hash: 53 bits are plenty for a few thousand names.
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** The recordings of the whole text in order, or null when any sentence has none. */
export function clipsOf(words: string, lang: Lang, have: ReadonlySet<string>): string[] | null {
  const names = sentencesOf(words).map((s) => clipName(s, lang));
  return names.length > 0 && names.every((n) => have.has(n)) ? names.map((n) => `/voice/${lang}/${n}.mp3`) : null;
}
