import { beforeEach, describe, expect, it } from "vitest";
import { helpOrder, preferredHelp } from "@/lib/methods";
import { avatarsFor, candiesKept, levelFor, picturesFor } from "@/lib/rewards";

// A tiny localStorage for the tests.
const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage;

describe("the first rewards", () => {
  beforeEach(() => store.clear());

  it("from before the stickers stay as they were", () => {
    store.set("mirodil:rewards", JSON.stringify({ candies: 120, bonusDay: "2026-12-20" }));
    expect(candiesKept()).toBe(120);
    expect(levelFor(120)).toBe("🥈");
    expect(avatarsFor(120)).toEqual(["🐲", "🦄", "🦚", "🐬"]);
    expect(picturesFor(120)).toHaveLength(15);
    expect(picturesFor(1000)).toHaveLength(30);
  });

  it("are empty for a new child and with broken storage", () => {
    expect(candiesKept()).toBe(0);
    store.set("mirodil:rewards", "{oops");
    expect(candiesKept()).toBe(0);
    expect(levelFor(29)).toBeNull();
    expect(avatarsFor(10)).toEqual([]);
  });
});

describe("kind of help that works", () => {
  it("needs two solved tasks before changing the order", () => {
    expect(preferredHelp({ question: { shown: 1, solved: 1 } })).toBeNull();
    expect(preferredHelp({ question: { shown: 3, solved: 2 }, example: { shown: 5, solved: 2 } })).toBe("question");
  });

  it("puts the best kind first", () => {
    expect(helpOrder(["example", "question", "together"], "together")).toEqual(["together", "example", "question"]);
    expect(helpOrder(["example", "question", "together"], "hint")).toEqual(["example", "question", "together"]);
    expect(helpOrder(["example", "question", "together"], null)).toEqual(["example", "question", "together"]);
  });
});

describe("number bonds", async () => {
  const { answerOf, choicesFor, makeBond } = await import("@/lib/bonds");
  it("makes valid houses for every grade with the answer among three choices", () => {
    for (const g of [1, 2, 3, 4] as const) {
      for (let i = 0; i < 300; i++) {
        const b = makeBond(g);
        expect(b.a).toBeGreaterThan(0);
        expect(b.b).toBeGreaterThan(0);
        expect(b.a + b.b).toBe(b.whole);
        const c = choicesFor(b);
        expect(c).toContain(answerOf(b));
        expect(new Set(c).size).toBe(c.length);
        expect(c.length).toBeGreaterThanOrEqual(2);
        expect(c.every((n) => n > 0)).toBe(true);
      }
    }
    expect(Math.max(...Array.from({ length: 200 }, () => makeBond(1).whole))).toBeLessThanOrEqual(10);
  });
});
