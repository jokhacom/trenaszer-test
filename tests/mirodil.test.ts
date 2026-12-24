import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { figureBox, stillFor, type Mood } from "../lib/mirodil";
import { CLIPS } from "../lib/mirodil-clips";
import { HAND, lasts, player, type Sheet, type State } from "../lib/mirodil-motion";

const MOODS: Mood[] = ["happy", "wave", "think", "cheer", "praise"];

describe("stillFor", () => {
  it("has a picture for every mood, small and big", () => {
    for (const mood of MOODS) for (const whole of [true, false]) expect(existsSync(`public${stillFor(mood, whole)}`), `${mood} ${whole}`).toBe(true);
  });

  it("keeps the mood in both sizes", () => {
    expect(stillFor("cheer", false)).toContain("face-cheer");
    expect(stillFor("cheer", true)).toContain("full-cheer");
  });
});

describe("figureBox", () => {
  it("stands on the bottom edge, with room for raised arms on both sides", () => {
    const { height, canvas } = figureBox(120);
    expect(canvas.top + canvas.height).toBeGreaterThanOrEqual(height);
    expect(canvas.left).toBeLessThan(0);
    expect(canvas.left + canvas.width).toBeGreaterThan(120);
  });
});

describe("player", () => {
  it("returns to the calm pose after one gesture", () => {
    const p = player();
    p.play("cheer", 0);
    expect(p.shot(1).sheet).toBe("cheer");
    expect(p.shot(lasts("cheer") + 0.01)).toEqual({ sheet: "calm", frame: 0 });
    expect(p.state()).toBe("idle");
  });

  it("keeps the hand at the chin as long as he thinks", () => {
    const p = player();
    p.play("think", 0);
    expect(p.shot(0.1).sheet).toBe("think");
    for (const t of [2, 10, 60]) {
      expect(p.shot(t).sheet).toBe("calm");
      expect(p.shot(t).frame).toBeGreaterThanOrEqual(2);
    }
  });

  it("lowers the hand before the next gesture", () => {
    const p = player();
    p.play("think", 0);
    p.shot(5);
    p.play("cheer", 5);
    expect(p.shot(5)).toEqual({ sheet: "think", frame: CLIPS.think.count - 1 });
    p.shot(5 + HAND + 0.01);
    expect(p.state()).toBe("cheer");
  });

  it("asks only for frames that exist, and never skips more than one", () => {
    for (const name of ["idle", "wave", "think", "cheer", "praise"] as State[]) {
      const p = player();
      p.play(name, 0);
      let last = p.shot(0);
      for (let t = 1 / 30; t < 9; t += 1 / 30) {
        const now = p.shot(t);
        expect(now.frame).toBeGreaterThanOrEqual(0);
        expect(now.frame).toBeLessThan(CLIPS[now.sheet as Sheet].count);
        if (now.sheet === last.sheet && now.sheet !== "calm") expect(Math.abs(now.frame - last.frame), `${name} at ${t}`).toBeLessThanOrEqual(1);
        last = now;
      }
    }
  });
});
