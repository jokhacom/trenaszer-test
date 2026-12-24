import { beforeEach, describe, expect, it } from "vitest";
import { tasksOf, loadDaily, dayKey } from "@/lib/daily";
import { ENGLISH, englishFor, isTask, ownPictures, stepsOf, tilesOf } from "@/lib/english";
import { englishBooks, recordEnglish, solvedCount, subjectProgress, tasksSolved } from "@/lib/progress";
import { merge } from "@/lib/sync";

const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage;

const wordsIn = (text: string) => text.toLowerCase().match(/[a-z]+/g) ?? [];

describe.each(ENGLISH)("the English book $id", (u) => {
  const inBook = new Set(u.pages.flatMap((p) => wordsIn(p.en)));

  it("teaches only words that are in the book", () => {
    for (const x of u.words) expect(inBook).toContain(x.en);
    for (const en of u.ask) expect(u.words.map((x) => x.en)).toContain(en);
    for (const s of u.sentences) for (const x of wordsIn(s.en)) expect(inBook).toContain(x);
  });

  it("is short enough for a beginner of grade 1", () => {
    for (const p of u.pages) for (const s of p.en.split(/(?<=[.!?])\s/)) expect(wordsIn(s).length).toBeLessThanOrEqual(6);
  });

  it("has one right answer for every sound, and different letters", () => {
    for (const s of u.sounds) {
      expect(s.letters.filter((l) => l === s.word[0])).toHaveLength(1);
      expect(new Set(s.letters).size).toBe(s.letters.length);
      expect(u.words.map((x) => x.en)).toContain(s.word);
    }
  });

  it("asks about pages that exist", () => {
    for (const q of u.questions) {
      expect(u.pages[q.page]).toBeDefined();
      expect(q.options[q.correct]).toBeDefined();
      expect(new Set(q.options.map((o) => o.name)).size).toBe(q.options.length);
    }
  });

  it("shows the right picture once among different ones", () => {
    for (const s of stepsOf(u)) {
      if (s.kind !== "word") continue;
      expect(s.options.filter((o) => o.en === s.word.en)).toHaveLength(1);
      expect(new Set(s.options.map((o) => o.emoji)).size).toBe(s.options.length);
      expect(s.options.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("mixes the words of a sentence and loses none", () => {
    for (const s of u.sentences) {
      const tiles = tilesOf(s.en);
      expect(tiles.join(" ")).not.toBe(s.en);
      expect([...tiles].sort()).toEqual(s.en.split(" ").sort());
    }
  });

  it("makes a sentence and a picture from every choice of the child", () => {
    const slots = u.own.slots;
    for (let a = 0; a < slots[0].length; a++)
      for (let b = 0; b < (slots[1]?.length ?? 1); b++) {
        const pick = slots[1] ? [a, b] : [a];
        expect(u.own.text(pick)).toMatch(/^[A-Z][A-Za-z. ]+\.$/);
        expect(ownPictures(u, pick).every(Boolean)).toBe(true);
      }
  });
});

describe("progress in English", () => {
  beforeEach(() => store.clear());

  it("counts a book once and keeps the best result", () => {
    const u = englishFor(1)[0];
    recordEnglish(u.id, 9);
    recordEnglish(u.id, 4);
    expect(englishBooks()).toEqual({ [u.id]: 9 });
    expect(subjectProgress(1).english).toEqual({ done: 1, total: englishFor(1).length, share: 1 / englishFor(1).length });
    expect(tasksOf(loadDaily()[dayKey()])).toBe(2);
    expect(solvedCount()).toBe(1);
    expect(tasksSolved()).toBe(0);
  });

  it("does not lower the whole for grades without books", () => {
    expect(englishFor(3)).toEqual([]);
    expect(subjectProgress(3).english.total).toBe(0);
  });

  it("joins two phones", () => {
    expect(merge({ "mirodil:english": { a: 3 } }, { "mirodil:english": { a: 5, b: 1 } })["mirodil:english"]).toEqual({ a: 5, b: 1 });
  });

  it("has tasks to answer in every book", () => {
    for (const u of ENGLISH) expect(stepsOf(u).filter(isTask).length).toBeGreaterThanOrEqual(11);
  });
});
