"use client";

// The whole Mirodil in motion, drawn on a canvas (lib/mirodil-motion.ts). It is loaded
// only where motion is welcome; until its pictures are here, or if they fail to
// load, the still picture stays.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { figureBox, type Mood } from "@/lib/mirodil";
import { draw, player, type Sheet, type State } from "@/lib/mirodil-motion";

const STATE: Record<Mood, State> = { happy: "idle", wave: "wave", think: "think", cheer: "cheer", praise: "praise" };

type Sheets = Partial<Record<Sheet, HTMLImageElement>>;

const loading: Partial<Record<Sheet, Promise<HTMLImageElement>>> = {};
function load(name: Sheet): Promise<HTMLImageElement> {
  const image = async () => {
    const img = new Image();
    img.src = `/mirodil/${name}.avif`;
    await img.decode();
    return img;
  };
  // After a lost connection the next Mirodil tries again.
  return (loading[name] ??= image().catch((e) => {
    delete loading[name];
    throw e;
  }));
}

/** After a round a window with a sticker may hide the first jump, so joy and praise come again after a calm pause. */
const PAUSE = 6;

const seconds = () => performance.now() / 1000;

export default function MirodilMoving({ mood, size, still }: { mood: Mood; size: number; still: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [motion] = useState(player);
  const sheets = useRef<Sheets>({});
  const [ready, setReady] = useState(false);
  const box = figureBox(size).canvas;

  // The calm pose first; a gesture starts when its own frames are here.
  useEffect(() => {
    let here = true;
    const state = STATE[mood];
    const get = async (name: Sheet) => {
      const img = await load(name);
      sheets.current[name] = img;
    };
    get("calm")
      .then(() => here && setReady(true))
      .then(() => (state === "idle" ? undefined : get(state)))
      .then(() => here && motion.play(state, seconds()))
      .catch(() => undefined);
    return () => {
      here = false;
    };
  }, [mood, motion]);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!ready || !el || !c) return;
    let frame = 0;
    let odd = false;
    let calmSince: number | null = null;
    const paint = () => {
      const now = seconds();
      const shot = motion.shot(now);
      const sheet = sheets.current[shot.sheet];
      if (sheet) draw(c, sheet, shot, now);
    };
    const step = () => {
      frame = requestAnimationFrame(step);
      // Every second frame of the screen is enough and saves the battery.
      odd = !odd;
      if (odd) return;
      if (motion.state() !== "idle") calmSince = null;
      else {
        calmSince ??= seconds();
        if ((mood === "cheer" || mood === "praise") && sheets.current[mood] && seconds() - calmSince > PAUSE) motion.play(mood, seconds());
      }
      paint();
    };
    paint();
    // Scrolled away, he rests.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) step();
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ready, motion, size, mood]);

  if (!ready) return still;
  const sharp = Math.min(3, window.devicePixelRatio || 1);
  return <canvas ref={canvas} role="img" aria-label="Mirodil" width={Math.round(box.width * sharp)} height={Math.round(box.height * sharp)} style={box} />;
}
