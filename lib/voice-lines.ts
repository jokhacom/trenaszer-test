// The ready texts that Mirodil reads aloud, sentence by sentence. The Russian
// and English ones are recorded once as files (public/voice, made by
// scripts/voice), so they sound the same on every device and cost nothing.

import { ENGLISH } from "./english";
import { GENTLE_WRONG, PRAISE, tr, type Key } from "./i18n";
import { STORIES } from "./stories";
import type { Lang } from "./types";
import { WORLD } from "./world";

const SAID: Key[] = [
  "hello", "helloMore", "worldLook", "worldNow", "worldGuess", "readLookAgain",
  "enFindPicture", "enRepeat", "enReadAloud", "enMissing", "enFirstLetter", "enOwn", "enBuild",
  "bondsRule", "bondsAsk", "stepRight", "nowFinal", "stepTryAgain", "pause", "notNumber", "refuse",
  "exampleIntro", "exampleNow", "otherWayAsk", "noHints", "voiceModeOn", "voiceModeOff",
  "hi", "hiMore", "tryNear", "readPick", "readFirst", "worldPick", "englishPick", "timesPick", "pickMany", "pickNext", "voiceLead", "voiceNone", "voiceWhich",
];

/** Every ready text in the language, whole. */
export function readyTexts(lang: Lang): string[] {
  const out = [...PRAISE[lang], ...GENTLE_WRONG[lang], ...SAID.map((k) => tr(lang, k))];
  for (const s of STORIES) out.push(...s.text[lang].sentences, ...s.text[lang].questions.map((q) => q.q));
  for (const w of WORLD) {
    for (const q of [w.wonder, ...w.explain]) out.push(q.q[lang], q.clue[lang]);
    out.push(...w.look.map((x) => x.text[lang]), w.sort.q[lang], ...w.sort.items.map((x) => x.clue[lang]), w.try[lang]);
  }
  for (const u of ENGLISH) {
    out.push(u.guess[lang], ...u.questions.map((q) => q.q[lang]));
    if (lang === "en") out.push(u.title, ...[...u.pages, ...u.words, ...u.sentences].map((x) => x.en), ...u.sounds.map((x) => x.word));
  }
  return out;
}
