import { describe, expect, it } from "vitest";
import { AGAIN, lengthOf, RIGHT } from "../lib/sound";

const loudest = (t: typeof RIGHT) => Math.max(...t.map((x) => x.vol));

describe("answer sounds", () => {
  it("are short, so the lesson goes on", () => {
    expect(lengthOf(RIGHT)).toBeLessThan(0.8);
    expect(lengthOf(AGAIN)).toBeLessThan(0.8);
  });
  it("differ: a right answer goes up, 'try again' goes gently down", () => {
    expect(RIGHT.at(-1)!.hz).toBeGreaterThan(RIGHT[0].hz);
    expect(AGAIN.at(-1)!.hz).toBeLessThan(AGAIN[0].hz);
  });
  it("the wrong-answer sound is quieter and lower than the right one", () => {
    expect(loudest(AGAIN)).toBeLessThan(loudest(RIGHT));
    expect(AGAIN[0].hz).toBeLessThan(RIGHT[0].hz);
  });
});
