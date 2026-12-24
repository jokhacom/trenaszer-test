import { describe, expect, it } from "vitest";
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
