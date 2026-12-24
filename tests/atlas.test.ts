import { beforeEach, describe, expect, it, vi } from "vitest";
import { rowsWoven, weaveRow, wovenShare } from "../lib/atlas";
import { award } from "../lib/rewards";

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
});

describe("the atlas of the day", () => {
  it("grows by a row for every solved task", () => {
    award(3, "2026-12-24");
    award(1, "2026-12-24");
    expect(rowsWoven("2026-12-24")).toBe(2);
  });

  it("does not grow when nothing was solved", () => {
    award(0, "2026-12-24");
    expect(rowsWoven("2026-12-24")).toBe(0);
  });

  it("starts anew the next day", () => {
    weaveRow("2026-12-24");
    expect(rowsWoven("2026-12-25")).toBe(0);
    weaveRow("2026-12-25");
    expect(rowsWoven("2026-12-25")).toBe(1);
  });

  it("survives broken storage", () => {
    localStorage.setItem("mirodil:woven", "{oops");
    expect(rowsWoven()).toBe(0);
  });

  it("is never longer than the whole cloth", () => {
    expect(wovenShare(0)).toBe(0);
    expect(wovenShare(2)).toBe(0.4);
    expect(wovenShare(40)).toBe(1);
  });
});
