"use client";

// The engine of the living stickers (public/stickers): what it can do, and one
// clock for every sticker on the screen. A sticker is a still picture first;
// the picture stays on a weak phone, without WebGL, without a connection, and
// where the family asked for less motion.

import { fullMotion } from "@/lib/motion";
import type { StickerId } from "@/lib/stickers";
import { addScripts, loadHeroes } from "./live";

interface Paint {
  /** 0 porcelain, 1 alive, 2 pearl, 3 gold; anything between is a change from one to the next. */
  tier: number;
  time: number;
  tilt?: [number, number];
  /** How far the colour has run out over the porcelain, 0 to 1. */
  wake?: number;
}
interface StickerEngine {
  load(id: StickerId, big?: boolean): Promise<unknown>;
  ready(id: StickerId, big?: boolean): boolean;
  lost(): boolean;
  paint(id: StickerId, size: number, o: Paint): HTMLCanvasElement | null;
  put(ctx: CanvasRenderingContext2D, id: StickerId, x: number, y: number, size: number, o: Paint): boolean;
}
export interface StoryWords {
  head: [string, string];
  line: string;
  site: string;
  font: string;
  paint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, o: Paint): void;
}
interface StoryEngine {
  ready(): Promise<unknown>;
  /** The wake-up of a sticker, `t` seconds after the touch. */
  wake(t: number): { wake: number; x: number; flip: number; scale: number; light: number; flash: number };
  rays(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, a: number): void;
  sparks(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void;
  /** The picture for Stories, `t` from 0 to 7 seconds. */
  draw(ctx: CanvasRenderingContext2D, width: number, id: StickerId, tier: number, t: number, words: StoryWords): void;
}
declare global {
  interface Window {
    Stiker?: StickerEngine;
    Story?: StoryEngine;
  }
}

export interface Engines {
  stickers: StickerEngine;
  story: StoryEngine;
}
let engine: Promise<Engines> | undefined;
export function loadStickers(): Promise<Engines> {
  engine ??= loadHeroes()
    .then(() => addScripts(["/stickers/loops.js", "/stickers/stiker.js", "/stickers/story.js"]))
    .then(() => {
      if (!window.Stiker || !window.Story) throw new Error("no WebGL");
      return { stickers: window.Stiker, story: window.Story };
    });
  // No connection now: try again the next time a sticker appears.
  engine.catch(() => (engine = undefined));
  return engine;
}

export const stillOf = (id: StickerId, look: number) => `/stickers/still/${id}-${look}.webp`;

// ---------- one clock for all ----------
interface Player {
  canvas: HTMLCanvasElement;
  /** The widest it is drawn, in pixels. */
  cap: number;
  /** Small ones take turns, so that a phone keeps up. */
  small: boolean;
  draw(ctx: CanvasRenderingContext2D, width: number, dt: number): void;
  /** The phone cannot keep up, or the graphics are gone: back to the picture. */
  stop(): void;
  seen: boolean;
  rest: number;
}
const players = new Set<Player>();
// A slow phone gets fewer pixels, never a jerky picture.
let fine = 1;
let raf = 0;
let last = 0;
let slow = 0;
let n = 0;
let turn = 0;

const eye = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((es) => es.forEach((e) => players.forEach((p) => p.canvas === e.target && (p.seen = e.isIntersecting))), { rootMargin: "60px" });

/** Makes the canvas as sharp as the screen; gives its width, 0 while it is hidden. */
export function fit(c: HTMLCanvasElement, cap: number, k = 1): number {
  const w = Math.min(cap, Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1) * k));
  if (!w) return 0;
  const h = Math.round((w * c.clientHeight) / c.clientWidth);
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return w;
}

function stopAll() {
  document.documentElement.dataset.motion = "lite";
  [...players].forEach((p) => p.stop());
}

function tick(now: number) {
  raf = players.size ? requestAnimationFrame(tick) : 0;
  const ms = last ? now - last : 16;
  last = now;
  const dt = Math.min(0.05, ms / 1000);
  turn++;
  let i = 0;
  let drawn = 0;
  for (const p of players) {
    p.rest += dt;
    if (!p.seen || (p.small && (i++ + turn) % 2)) continue;
    const w = fit(p.canvas, p.cap, fine);
    const ctx = w && p.canvas.getContext("2d");
    if (!ctx) continue;
    p.draw(ctx, w, p.rest);
    p.rest = 0;
    drawn++;
  }
  if (window.Stiker?.lost()) return stopAll();
  // The time between pictures says nothing after a pause or in a hidden tab.
  if (!drawn || ms > 400 || document.hidden) return;
  slow += ms;
  if (++n < 40) return;
  const mean = slow / n;
  slow = n = 0;
  if (mean <= 34) return;
  if (fine > 0.5) fine *= 0.8;
  else if (mean > 60) stopAll();
}

export function addPlayer(p: Pick<Player, "canvas" | "cap" | "small" | "draw" | "stop">): () => void {
  const player: Player = { ...p, seen: true, rest: 0 };
  players.add(player);
  eye?.observe(p.canvas);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  return () => {
    players.delete(player);
    eye?.unobserve(p.canvas);
  };
}

export { fullMotion };
