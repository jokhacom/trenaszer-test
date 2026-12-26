import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clipName, clipsOf, sentencesOf } from "../lib/recorded";
import { forReading, forSpeech } from "../lib/speech";
import type { Lang } from "../lib/types";
import { readyTexts } from "../lib/voice-lines";

const words = (text: string, lang: Lang) => forSpeech(forReading(text), lang);

describe("recordings", () => {
  const index = JSON.parse(readFileSync("public/voice/index.json", "utf8")) as Partial<Record<Lang, string[]>>;

  it("has exactly the files that the index names", () => {
    for (const [lang, names] of Object.entries(index)) {
      expect(readdirSync(`public/voice/${lang}`).sort()).toEqual(names.map((n) => `${n}.mp3`).sort());
    }
  });
  it("covers nearly all ready texts in Russian and English", () => {
    for (const lang of ["ru", "en"] as const) {
      const have = new Set(index[lang]);
      const texts = readyTexts(lang);
      const read = texts.filter((t) => clipsOf(words(t, lang), lang, have));
      expect(read.length / texts.length).toBeGreaterThan(0.9);
    }
  });
  it("names two sentences differently and ignores the mark at the end", () => {
    expect(clipName("Молодец!", "ru")).toBe(clipName("молодец", "ru"));
    expect(clipName("Молодец", "ru")).not.toBe(clipName("Молодец", "uz"));
    const all = (["ru", "en", "uz"] as const).flatMap((l) => readyTexts(l).flatMap((t) => sentencesOf(words(t, l)).map((s) => `${l}|${s.toLowerCase().replace(/[\s.!?]+$/, "")}`)));
    const texts = new Set(all);
    expect(new Set([...texts].map((x) => clipName(x.slice(3), x.slice(0, 2) as Lang))).size).toBe(texts.size);
  });

  // For scripts/voice/record.py: writes what has to be recorded.
  const dir = process.env.VOICE_LINES;
  it.skipIf(!dir || !existsSync(dir))("writes the lines to record", () => {
    for (const lang of ["ru", "en", "uz"] as const) {
      const lines = new Map<string, string>();
      for (const t of readyTexts(lang)) for (const s of sentencesOf(words(t, lang))) if (!lines.has(clipName(s, lang))) lines.set(clipName(s, lang), s);
      writeFileSync(`${dir}/lines-${lang}.json`, JSON.stringify([...lines].map(([name, text]) => ({ name, text }))));
    }
  });
});
