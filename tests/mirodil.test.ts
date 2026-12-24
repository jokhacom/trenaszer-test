import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { figureBox, stillFor, type Mood } from "../lib/mirodil";
import { CHEER, player, REST, THINK_IN, type State } from "../lib/puppet";

const MOODS: Mood[] = ["happy", "wave", "think", "cheer", "praise"];

describe("stillFor", () => {
  it("has a picture for every mood, small and big", () => {
    for (const mood of MOODS) for (const size of [28, 56, 72, 120]) expect(existsSync(`public${stillFor(mood, size)}`), `${mood} ${size}`).toBe(true);
  });

  it("shows the whole figure only when he is big", () => {
    expect(stillFor("cheer", 56)).toContain("face-cheer");
    expect(stillFor("cheer", 72)).toContain("full-cheer");
  });
});

describe("figureBox", () => {
  it("leaves room over the figure for the jump, and stands on the bottom edge", () => {
    const { height, canvas } = figureBox(120);
    expect(canvas.top).toBeLessThan(-20);
    expect(canvas.top + canvas.height).toBeGreaterThanOrEqual(height);
  });
});

describe("player", () => {
  it("returns to the calm pose after one gesture", () => {
    const p = player();
    p.play("cheer", 0);
    expect(p.pose(0.68).lift).toBeGreaterThan(50);
    expect(p.pose(CHEER + 0.1).lift).toBe(0);
    expect(p.state()).toBe("idle");
  });

  it("keeps the hand at the chin as long as he thinks", () => {
    const p = player();
    p.play("think", 0);
    for (const t of [2, 10, 60]) expect(p.pose(t).fist).toBe(1);
  });

  it("lowers the hand before the next gesture", () => {
    const p = player();
    p.play("think", 0);
    p.pose(5);
    p.play("cheer", 5);
    expect(p.pose(5.05).fist).toBeGreaterThan(0.9);
    p.pose(5 + THINK_IN + 0.01);
    expect(p.state()).toBe("cheer");
  });

  it("never jumps from one pose to another", () => {
    for (const name of ["idle", "wave", "think", "cheer", "praise"] as State[]) {
      const p = player();
      p.play(name, 0);
      let last = p.pose(0);
      for (const k of ["up", "fore", "tilt"]) expect(Math.abs(last[k] - REST[k]), `${name} ${k}`).toBeLessThan(1);
      for (let t = 1 / 60; t < 8; t += 1 / 60) {
        const now = p.pose(t);
        for (const k of ["up", "fore", "tilt", "lift"]) expect(Math.abs(now[k] - last[k]), `${name} ${k} at ${t.toFixed(2)}`).toBeLessThan(20);
        last = now;
      }
    }
  });
});
