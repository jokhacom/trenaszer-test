import { describe, expect, it } from "vitest";
import { clipFor } from "../lib/clips";
import { isWeakDevice } from "../lib/motion";

describe("isWeakDevice", () => {
  it("is true for little memory or few cores", () => {
    expect(isWeakDevice({ memory: 2, cores: 8 })).toBe(true);
    expect(isWeakDevice({ memory: 8, cores: 2 })).toBe(true);
  });

  it("is false for a usual phone, and when the browser tells nothing", () => {
    expect(isWeakDevice({ memory: 4, cores: 8 })).toBe(false);
    expect(isWeakDevice({ cores: 6 })).toBe(false);
    expect(isWeakDevice({})).toBe(false);
  });
});

describe("clipFor", () => {
  const clips = { happy: "/mirodil/idle.webp" };

  it("gives the clip of the mood to a big Mirodil only", () => {
    expect(clipFor("happy", 120, clips)).toBe("/mirodil/idle.webp");
    expect(clipFor("happy", 56, clips)).toBeNull();
  });

  it("falls back to the still drawing when there is no clip", () => {
    expect(clipFor("think", 120, clips)).toBeNull();
    expect(clipFor("happy", 120)).toBeNull();
  });
});
