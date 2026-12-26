import { existsSync, readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { recordEnglish, recordGame, recordReading, recordResult, recordSession } from "@/lib/progress";
import { award, beginStickers, collection, counts, favourite, lookFor, medalsKept, nearest, onAward, raysOf, STICKER_IDS, STICKERS, wake, waiting, type Award, type StickerId } from "@/lib/stickers";
import { merge } from "@/lib/sync";
import { LANGS } from "@/lib/types";

const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage;

const state = (id: StickerId) => collection().find((s) => s.id === id)!;
const solve = (n: number, help = 0) => {
  for (let i = 0; i < n; i++) recordResult("add10", true, help);
};

describe("the stickers", () => {
  it("have a picture for every look and words in every language", () => {
    for (const id of STICKER_IDS) {
      for (const look of [0, 1, 2, 3]) expect(existsSync(`public/stickers/still/${id}-${look}.webp`), `${id} ${look}`).toBe(true);
      expect(existsSync(`public/stickers/fr/${id}.webp`)).toBe(true);
      const s = STICKERS[id];
      for (const l of LANGS) for (const words of [s.name[l], s.deed[l], ...s.proud[l], s.line[l]]) expect(words, `${id}/${l}`).toBeTruthy();
      expect([...s.at].sort((a, b) => a - b)).toEqual(s.at);
    }
  });
});

describe("the engine", () => {
  it("knows every sticker in each of its lists", () => {
    const lists = { "stiker.js": 1, "story.js": 1, "loops.js": 2 };
    for (const [file, times] of Object.entries(lists)) {
      const code = readFileSync(`public/stickers/${file}`, "utf8");
      for (const id of STICKER_IDS) expect(code.match(new RegExp(`^ +${id}: [[{]`, "gm")), `${id} in ${file}`).toHaveLength(times);
    }
  });
});

describe("the collection", () => {
  beforeEach(() => {
    store.clear();
    beginStickers();
  });

  it("begins white, and the first solved task wakes the first sticker", () => {
    expect(collection().every((s) => s.look === 0 && !s.waits)).toBe(true);
    expect(favourite({})).toBeNull();
    const got: Award[] = [];
    const off = onAward((a) => got.push(a));
    solve(1);
    off();
    expect(got).toHaveLength(1);
    expect(got[0].opened).toEqual([["sam", 1]]);
    expect(got[0].grown[0]).toMatchObject({ id: "sam", have: 1, waits: true });
    // It stays white until the child touches it.
    expect(state("sam")).toMatchObject({ look: 0, waits: true });
    wake("sam", 1);
    expect(state("sam")).toMatchObject({ look: 1, waits: false, next: 25 });
    expect(waiting()).toEqual([]);
    expect(raysOf()).toBe(1);
  });

  it("opens the looks one after another", () => {
    solve(25);
    expect(waiting()).toContainEqual(["sam", 1]);
    wake("sam", 1);
    expect(waiting()).toContainEqual(["sam", 2]);
    wake("sam", 2);
    expect(waiting().some(([id]) => id === "sam")).toBe(false);
  });

  it("tells work without hints from not giving up", () => {
    solve(2, 0);
    solve(3, 2);
    recordResult("add10", true, 3);
    recordResult("add10", false, 3);
    expect(counts()).toMatchObject({ sam: 5, jim: 2, nesday: 4 });
  });

  it("counts games, lessons, stories, a book read again, and own tasks", () => {
    recordGame();
    recordSession();
    recordReading("x", 1, 3);
    recordEnglish("b", 3);
    recordEnglish("b", 5);
    recordResult("add10", true, 0, true);
    expect(counts()).toMatchObject({ onlik: 1, zor: 1, kitob: 1, hello: 2, foto: 1 });
  });

  it("sends the rocket up on a day with two subjects, once a day", () => {
    solve(3);
    recordReading("x", 1, 3);
    expect(counts().raketa).toBe(1);
    recordEnglish("b", 3);
    solve(1);
    expect(counts().raketa).toBe(1);
    // Flights stay when the old days are gone.
    store.delete("mirodil:daily");
    expect(counts().raketa).toBe(1);
  });

  it("counts the days with two subjects from before the rocket", () => {
    store.set("mirodil:daily", JSON.stringify({ "2026-12-20": { math: 1, read: 1 }, "2026-12-21": { math: 4, photo: 2 }, "2026-12-22": { world: 1, english: 1 } }));
    expect(counts().raketa).toBe(2);
    solve(1);
    recordReading("x", 1, 3);
    expect(counts().raketa).toBe(3);
  });

  it("never goes back", () => {
    solve(1);
    wake("sam", 1);
    wake("sam", 0);
    for (let i = 0; i < 20; i++) recordResult("add10", false, 3);
    expect(state("sam").look).toBe(1);
  });

  it("keeps the child's choice beside the hero", () => {
    solve(5);
    wake("sam", 1);
    wake("jim", 1);
    expect(favourite({ sticker: "jim" })?.id).toBe("jim");
    // One that is not alive yet cannot stand there.
    expect(favourite({ sticker: "gilam" })?.id).toBe("sam");
  });

  it("shows the sticker nearest to its next look", () => {
    expect(nearest()?.id).toBe("sam");
    solve(4);
    expect(nearest()?.id).toBe("sam");
    wake("sam", 1);
    wake("nesday", 1);
    wake("jongler", 0);
    expect(nearest()?.id).toBe("jim");
  });
});

describe("work from before the stickers", () => {
  beforeEach(() => store.clear());

  it("counts at once, without opening them one by one, and the medals stay", () => {
    store.set("mirodil:progress", JSON.stringify({ add10: { tries: 30, selfSolved: 26, helpSum: 4 } }));
    store.set("mirodil:reading", JSON.stringify({ stories: 5, firstTry: 9, questions: 15 }));
    store.set("mirodil:english", JSON.stringify({ a: 3 }));
    expect(beginStickers()).toBe(4 + 1);
    expect(state("sam").look).toBe(2);
    expect(state("kitob").look).toBe(2);
    expect(waiting()).toEqual([]);
    expect(medalsKept()).toEqual(["first", "story", "ten", "topic", "reader"]);
    // Only once.
    expect(beginStickers()).toBe(0);
    recordEnglish("a", 3);
    expect(counts().hello).toBe(2);
  });

  it("gives the living rocket to whoever earned the old one, also after the first start", () => {
    beginStickers();
    store.set("mirodil:rewards", '{"candies":249}');
    expect(state("raketa").waits).toBe(false);
    store.set("mirodil:rewards", '{"candies":250}');
    expect(waiting()).toEqual([["raketa", 1]]);
    wake("raketa", 1);
    expect(state("raketa")).toMatchObject({ look: 1, waits: false, next: 7 });
  });

  it("survives broken storage", () => {
    store.set("mirodil:stickers", "[1");
    store.set("mirodil:deeds", '{"alone":"x"}');
    expect(collection()).toHaveLength(13);
    expect(award(counts()).grown).toEqual([]);
  });
});

describe("stickers on two phones", () => {
  it("keep the brighter look and all the medals", () => {
    const out = merge(
      { "mirodil:stickers": { seen: { sam: 2 }, medals: ["first"] }, "mirodil:deeds": { alone: 3 } },
      { "mirodil:stickers": { seen: { sam: 1, jim: 1 }, medals: ["first", "ten", 5] }, "mirodil:deeds": { alone: 1, games: 2 } },
    );
    expect(out["mirodil:stickers"]).toEqual({ seen: { sam: 2, jim: 1 }, medals: ["first", "ten"] });
    expect(out["mirodil:deeds"]).toEqual({ alone: 3, games: 2 });
    expect(lookFor("jim", 5)).toBe(1);
  });
});
