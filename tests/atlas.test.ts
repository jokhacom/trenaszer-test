import { beforeEach, describe, expect, it, vi } from "vitest";
import { catchUp, clothOf, rowsWoven } from "../lib/atlas";
import { recordGame, recordReading, recordResult, recordSession, solvedCount } from "../lib/progress";

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
});

describe("the atlas of knowledge", () => {
  it("grows by a row for every solved task and game", () => {
    recordResult("add10", true, 0);
    recordGame();
    // The tasks of a 10-minute lesson have woven their rows already.
    recordSession();
    expect(rowsWoven()).toBe(2);
  });

  it("does not grow when nothing was solved", () => {
    recordResult("add10", false, 3);
    expect(rowsWoven()).toBe(0);
  });

  it("on a new phone starts from the progress, and never shrinks", () => {
    catchUp(7);
    expect(rowsWoven()).toBe(7);
    catchUp(3);
    expect(rowsWoven()).toBe(7);
    recordGame();
    expect(rowsWoven()).toBe(8);
  });

  it("counts solved tasks and stories, not the given-up ones", () => {
    recordResult("add10", true, 0);
    recordResult("add10", false, 3);
    recordReading("x", 1, 3);
    expect(solvedCount()).toBe(2);
    expect(rowsWoven()).toBe(2);
  });

  it("survives broken storage", () => {
    localStorage.setItem("mirodil:woven", "{oops");
    expect(rowsWoven()).toBe(0);
  });

  it("a finished cloth stays on the loom until the next row", () => {
    expect(clothOf(0)).toEqual({ rows: 0, finished: 0 });
    expect(clothOf(6)).toEqual({ rows: 6, finished: 0 });
    expect(clothOf(10)).toEqual({ rows: 10, finished: 1 });
    expect(clothOf(11)).toEqual({ rows: 1, finished: 1 });
  });
});
