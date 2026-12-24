import { beforeEach, describe, expect, it } from "vitest";
import { recordWorld, solvedCount, subjectProgress, tasksSolved, worldTopics } from "@/lib/progress";
import { merge } from "@/lib/sync";
import type { Grade } from "@/lib/types";
import { WORLD, worldFor, worldSteps, type Text } from "@/lib/world";

const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage;

const LANGS = ["uz", "ru", "en"] as const;
const same = (x: Text) => x.ru.toLowerCase();

describe.each(WORLD)("the topic $id", (x) => {
  const questions = [x.wonder, ...x.explain];

  it("has every text in three languages", () => {
    const texts = [x.title, x.try, x.sort.q, ...x.look.map((l) => l.text), ...x.sort.groups.map((g) => g.name), ...x.sort.items.flatMap((i) => [i.name, i.clue]), ...questions.flatMap((q) => [q.q, q.clue, ...q.options])];
    for (const t of texts) for (const l of LANGS) expect(t[l].trim()).not.toBe("");
  });

  it("has a right answer among different ones", () => {
    for (const q of questions) {
      expect(q.options[q.correct]).toBeDefined();
      for (const l of LANGS) expect(new Set(q.options.map((o) => o[l])).size).toBe(q.options.length);
    }
  });

  it("never gives the answer in a clue", () => {
    for (const q of questions) for (const l of LANGS) expect(q.clue[l].toLowerCase()).not.toContain(q.options[q.correct][l].toLowerCase());
    for (const i of x.sort.items) for (const l of LANGS) {
      const words: string[] = i.clue[l].toLowerCase().match(/[\p{L}‘’]+/gu) ?? [];
      expect(words).not.toContain(x.sort.groups[i.group].name[l].toLowerCase());
    }
  });

  it("puts something into every group", () => {
    expect(new Set(x.sort.items.map((i) => i.group))).toEqual(new Set(x.sort.groups.map((_, n) => n)));
  });
});

describe("the world around us", () => {
  beforeEach(() => store.clear());

  it("has its own topics in every grade; the syllabus begins in grade 3", () => {
    for (const g of [1, 2, 3, 4] as Grade[]) {
      expect(worldFor(g).length).toBeGreaterThanOrEqual(2);
      for (const x of worldFor(g)) expect(Boolean(x.moePage)).toBe(g >= 3);
    }
    expect(new Set(WORLD.map((x) => x.id)).size).toBe(WORLD.length);
    const tasks = WORLD.flatMap((x) => [x.wonder, ...x.explain]).map((q) => same(q.q));
    expect(new Set(tasks).size).toBe(tasks.length);
  });

  it("counts a topic once", () => {
    recordWorld("magnets", 5);
    recordWorld("magnets", 3);
    expect(worldTopics()).toEqual({ magnets: 5 });
    expect(subjectProgress(3).world).toEqual({ done: 1, total: 2, share: 0.5 });
    expect(solvedCount()).toBe(1);
    expect(tasksSolved()).toBe(0);
    expect(merge({ "mirodil:world": { magnets: 5 } }, { "mirodil:world": { living: 2 } })["mirodil:world"]).toEqual({ magnets: 5, living: 2 });
  });

  it("starts with a guess and ends with the same question", () => {
    const s = worldSteps(WORLD[0]);
    expect(s[0].kind).toBe("guess");
    expect(s[s.length - 1].kind).toBe("found");
  });
});
