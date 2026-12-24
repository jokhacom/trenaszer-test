import { describe, expect, it } from "vitest";
import { AGAIN, DONE, lengthOf, RIGHT } from "../lib/sound";

describe("answer sounds", () => {
  it("are short, so the lesson goes on", () => {
    expect(lengthOf(RIGHT)).toBeLessThan(0.8);
    expect(lengthOf(AGAIN)).toBeLessThan(0.8);
  });
  it("have two beats: 'ti-ding' goes up, 'du-dun' goes down", () => {
    for (const s of [RIGHT, AGAIN]) expect(new Set(s.map((t) => t.at)).size).toBe(2);
    expect(RIGHT[1].hz).toBeGreaterThan(RIGHT[0].hz);
    expect(AGAIN[1].hz).toBeLessThan(AGAIN[0].hz);
  });
  it("end a story or a game with 'ta-dam': a short chord, then a longer higher one", () => {
    const [ta, dam] = [DONE.filter((t) => t.at === 0), DONE.filter((t) => t.at > 0)];
    expect(Math.max(...ta.map((t) => t.hz))).toBeLessThan(Math.min(...dam.map((t) => t.hz)));
    expect(Math.min(...dam.map((t) => t.len))).toBeGreaterThan(3 * ta[0].len);
    expect(lengthOf(DONE)).toBeLessThan(1.3);
  });
  it("are easy to tell apart: the right one is far higher", () => {
    expect(Math.min(...RIGHT.map((t) => t.hz))).toBeGreaterThan(3 * Math.max(...AGAIN.map((t) => t.hz)));
  });
});
