// The movements of Mirodil. The frames come from the family's own animations
// (scripts/mirodil/make.py); here is only when to show which.
// Every gesture starts and ends in the calm pose, so one can follow another.

import { CANVAS, CLIPS } from "./mirodil-clips";

export type State = "idle" | "wave" | "think" | "cheer" | "praise";
export type Sheet = keyof typeof CLIPS;
export type Shot = { sheet: Sheet; frame: number };

/** Seconds per frame. */
const TICK = 0.055;
/** A calm breath, in seconds. */
export const BREATH = 4.5;
const BLINK = 0.13;
const BLINK_EVERY = 3.7;

/** The fist stays up long enough for a child to notice. */
const PRAISE_HOLD = 14;

const up = (n: number) => Array.from({ length: n }, (_, i) => i);
const praise = up(CLIPS.praise.count);
const FRAMES: Record<Exclude<State, "idle" | "think">, number[]> = {
  wave: up(CLIPS.wave.count),
  cheer: up(CLIPS.cheer.count),
  praise: [...praise, ...Array<number>(PRAISE_HOLD).fill(praise.length - 1), ...[...praise].reverse()],
};

/** How long a gesture lasts, in seconds; thinking has no end. */
export const lasts = (s: keyof typeof FRAMES) => FRAMES[s].length * TICK;
/** How long the hand goes up to the chin, or down again. */
export const HAND = CLIPS.think.count * TICK;

/** In the sheet "calm": the calm pose, the same with closed eyes, the thinking pose, the same with closed eyes. */
const resting = (t: number, thinking: boolean): Shot => ({ sheet: "calm", frame: (thinking ? 2 : 0) + (t % BLINK_EVERY > BLINK_EVERY - BLINK ? 1 : 0) });

/** All times are in seconds. */
export function player() {
  let state: State | "down" = "idle";
  let start: number | null = null;
  let next: State | null = null;

  return {
    play(name: State, now: number) {
      if (state === name && name !== "idle") return;
      if (state === "think") {
        // The hand comes down from where it is.
        start = now - (HAND - Math.min(now - (start ?? now), HAND));
        state = "down";
      }
      if (state === "idle") {
        state = name;
        start = now;
      } else next = name; // the gesture is finished first
    },
    shot(now: number): Shot {
      start ??= now;
      let t = now - start;
      if (state !== "idle" && state !== "think" && t >= (state === "down" ? HAND : lasts(state))) {
        state = next ?? "idle";
        next = null;
        start = now;
        t = 0;
      }
      const tick = Math.floor(t / TICK + 1e-6);
      if (state === "idle") return resting(t, false);
      if (state === "think") return t < HAND ? { sheet: "think", frame: tick } : resting(t - HAND, true);
      if (state === "down") return { sheet: "think", frame: CLIPS.think.count - 1 - Math.min(tick, CLIPS.think.count - 1) };
      return { sheet: state, frame: FRAMES[state][Math.min(tick, FRAMES[state].length - 1)] };
    },
    state: () => state,
  };
}

/** Draws one frame. He breathes all the time; his boots stay on the ground. */
export function draw(c: CanvasRenderingContext2D, sheet: CanvasImageSource, { sheet: name, frame }: Shot, now: number) {
  const { cols, w, h, at } = CLIPS[name];
  const k = c.canvas.height / CANVAS.h;
  const breath = 1 + 0.004 * (1 - Math.cos((2 * Math.PI * now) / BREATH));
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(k, 0, 0, k, 0, 0);
  c.imageSmoothingQuality = "high";
  c.beginPath();
  c.ellipse(CANVAS.middle, CANVAS.ground - 3, 150, 14, 0, 0, 2 * Math.PI);
  c.fillStyle = "rgba(62, 42, 62, 0.13)";
  c.fill();
  c.translate(0, CANVAS.ground * (1 - breath));
  c.scale(1, breath);
  c.drawImage(sheet, (frame % cols) * w, Math.floor(frame / cols) * h, w, h, at[0], at[1], at[2], at[3]);
}
