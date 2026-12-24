import { beforeEach, describe, expect, it, vi } from "vitest";

/** A browser history good enough for these tests: go() answers later, as in a browser. */
function fakeWindow() {
  const entries: unknown[] = [null];
  let at = 0;
  const listeners = new Set<() => void>();
  const go = (n: number) =>
    setTimeout(() => {
      if (at + n < 0 || at + n >= entries.length) return;
      at += n;
      listeners.forEach((cb) => cb());
    }, 5);
  return {
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
    history: {
      get state() {
        return entries[at];
      },
      pushState(s: unknown) {
        entries.splice(++at, Infinity, s);
      },
      go,
    },
    at: () => at,
  };
}

const wait = () => new Promise((r) => setTimeout(r, 20));

describe("one step back", () => {
  let win: ReturnType<typeof fakeWindow>;
  let back: typeof import("@/lib/back");
  const log: string[] = [];

  /** A screen with some steps inside; each "back" takes one off. */
  function layer(name: string, order: number, count: number) {
    let left = count;
    const l = back.addLayer(order, () => {
      log.push(name);
      l.setCount(--left);
    });
    l.setCount(count);
    return l;
  }

  beforeEach(async () => {
    vi.resetModules();
    log.length = 0;
    win = fakeWindow();
    vi.stubGlobal("window", win);
    back = await import("@/lib/back");
  });

  it("the system Back goes through every step, the top one first, and stays in the app", async () => {
    // Inner parts register before the screen they are in, as React does it.
    layer("inside", 11, 2);
    layer("screen", 10, 1);
    await wait();
    expect(win.at()).toBe(3);
    for (let i = 0; i < 3; i++) {
      win.history.go(-1);
      await wait();
    }
    expect(log).toEqual(["inside", "inside", "screen"]);
    expect(win.at()).toBe(0);
  });

  it("the on-screen button does the same and keeps the history in step", async () => {
    layer("screen", 10, 2);
    await wait();
    back.goBack();
    await wait();
    expect(log).toEqual(["screen"]);
    expect(win.at()).toBe(1);
    win.history.go(-1);
    await wait();
    expect(log).toEqual(["screen", "screen"]);
    expect(win.at()).toBe(0);
  });

  it("closing a screen another way takes its entries off without a second step back", async () => {
    layer("low", 10, 1);
    const top = layer("top", 20, 2);
    await wait();
    top.remove();
    await wait();
    expect(win.at()).toBe(1);
    expect(log).toEqual([]);
  });
});
