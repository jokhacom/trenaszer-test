import { beforeEach, describe, expect, it } from "vitest";
import { countToday, dayKey, goalsToday, lastDays, loadDaily, trimDaily } from "@/lib/daily";
import { earned, medals } from "@/lib/medals";
import { recordPhotoTask, recordReading, recordResult, storiesRead, subjectProgress, tasksSolved, topicShare } from "@/lib/progress";
import { award, stepOf } from "@/lib/rewards";
import { TOPICS_BY_GRADE } from "@/lib/problems";
import { storiesFor } from "@/lib/stories";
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

const done = (candies = 0) => goalsToday(candies).filter((g) => g.done).map((g) => g.id);

describe("today's goals", () => {
  beforeEach(() => store.clear());

  it("come from work really done today", () => {
    expect(done()).toEqual([]);
    recordResult("add10", false, 3);
    expect(done()).toEqual([]);
    recordResult("add10", true, 0);
    recordResult("add10", true, 0);
    // 3 + 3 candies and the bonus of the day make 8: the first sticker.
    expect(done(8)).toEqual(["math", "sticker"]);
    recordReading(storiesFor(1)[0].id, 1, 3);
    expect(done(10)).toEqual(["math", "read", "sticker"]);
  });

  it("ask for candies when every sticker is collected", () => {
    expect(goalsToday(1000)[2]).toEqual({ id: "candies", done: false });
    countToday("candies", 10);
    expect(goalsToday(1000)[2].done).toBe(true);
  });

  it("show the last seven days, empty ones too", () => {
    recordResult("add10", true, 0);
    recordPhotoTask(true, 1);
    const week = lastDays(7);
    expect(week).toHaveLength(7);
    expect(week[6]).toEqual({ day: dayKey(), tasks: 2 });
    expect(week[0].tasks).toBe(0);
  });

  it("keep sixty days and survive broken storage", () => {
    const many = Object.fromEntries(Array.from({ length: 80 }, (_, i) => [dayKey(Date.UTC(2026, 0, 1 + i)), { math: 1 }]));
    expect(Object.keys(trimDaily({ ...many, bad: {} }))).toHaveLength(60);
    store.set("mirodil:daily", "[1");
    expect(loadDaily()).toEqual({});
  });
});

describe("progress of the subjects", () => {
  beforeEach(() => store.clear());

  it("grows with tasks solved alone and never passes the whole", () => {
    for (let i = 0; i < 7; i++) recordResult("add10", true, 0);
    recordResult("sub10", true, 3);
    expect(topicShare("add10")).toBe(1);
    expect(topicShare("sub10")).toBe(0);
    const total = TOPICS_BY_GRADE[1].length;
    expect(subjectProgress(1).math).toEqual({ done: 1, total, share: 1 / total });
  });

  it("counts a story once, however often it is read", () => {
    const id = storiesFor(2)[0].id;
    recordReading(id, 1, 3);
    recordReading(id, 3, 3);
    expect(storiesRead()).toEqual([id]);
    expect(subjectProgress(2).reading.done).toBe(1);
    expect(tasksSolved()).toBe(0);
  });
});

describe("medals and levels", () => {
  beforeEach(() => store.clear());

  it("are earned by work only", () => {
    expect(medals().some(earned)).toBe(false);
    for (let i = 0; i < 10; i++) recordResult("add10", true, 0);
    expect(medals().filter(earned).map((m) => m.id)).toEqual(["first", "ten", "topic"]);
    // Failing later takes nothing away.
    for (let i = 0; i < 20; i++) recordResult("add10", false, 3);
    expect(medals().filter(earned)).toHaveLength(3);
  });

  it("a level is every 25 candies", () => {
    expect(stepOf(0)).toEqual({ step: 1, from: 0, to: 25 });
    expect(stepOf(281)).toEqual({ step: 12, from: 275, to: 300 });
    award(3);
    expect(loadDaily()[dayKey()].candies).toBe(5);
  });
});

describe("two phones", () => {
  it("join the days and the stories", () => {
    const out = merge(
      { "mirodil:daily": { "2026-12-23": { math: 2 }, bad: { math: 1 } }, "mirodil:stories": ["a", "b"] },
      { "mirodil:daily": { "2026-12-23": { math: 1, read: 1 }, "2026-12-24": { photo: 1 } }, "mirodil:stories": ["b", "c", 5] },
    );
    expect(out["mirodil:daily"]).toEqual({ "2026-12-23": { math: 2, read: 1 }, "2026-12-24": { photo: 1 } });
    expect(out["mirodil:stories"]).toEqual(["a", "b", "c"]);
  });
});
