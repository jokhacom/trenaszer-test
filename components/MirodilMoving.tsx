"use client";

// The whole Mirodil in motion, drawn on a canvas (lib/puppet.ts). It is loaded
// only where motion is welcome; until its pictures are here, or if they fail to
// load, the still picture stays.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { figureBox, type Mood } from "@/lib/mirodil";
import { draw, player, type Parts, type State } from "@/lib/puppet";

const STATE: Record<Mood, State> = { happy: "idle", wave: "wave", think: "think", cheer: "cheer", praise: "praise" };

let loading: Promise<Parts> | null = null;
function loadParts(): Promise<Parts> {
  loading ??= Promise.all(
    (["head", "body", "front", "body2", "front2"] as const).map(async (name) => {
      const img = new Image();
      img.src = `/mirodil/${name}.webp`;
      await img.decode();
      return [name, img] as const;
    }),
  ).then((list) => Object.fromEntries(list) as Parts);
  // After a lost connection the next Mirodil tries again.
  loading.catch(() => (loading = null));
  return loading;
}

/** After a round a window with a sticker may hide the first jump, so joy and praise come again after a calm pause. */
const PAUSE = 6;

const seconds = () => performance.now() / 1000;

export default function MirodilMoving({ mood, size, still }: { mood: Mood; size: number; still: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [puppet] = useState(player);
  const [parts, setParts] = useState<Parts | null>(null);
  const box = figureBox(size).canvas;

  useEffect(() => {
    let here = true;
    loadParts().then((p) => here && setParts(p), () => undefined);
    return () => {
      here = false;
    };
  }, []);

  useEffect(() => {
    if (parts) puppet.play(STATE[mood], seconds());
  }, [parts, puppet, mood]);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!parts || !el || !c) return;
    let frame = 0;
    let odd = false;
    let calmSince: number | null = null;
    const step = () => {
      frame = requestAnimationFrame(step);
      // The calm pose moves slowly: every second frame is enough and saves the battery.
      odd = !odd;
      if (puppet.state() !== "idle") calmSince = null;
      else {
        calmSince ??= seconds();
        if ((mood === "cheer" || mood === "praise") && seconds() - calmSince > PAUSE) puppet.play(STATE[mood], seconds());
      }
      if (odd && puppet.state() === "idle") return;
      draw(c, parts, puppet.pose(seconds()));
    };
    draw(c, parts, puppet.pose(seconds()));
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
  }, [parts, puppet, size, mood]);

  if (!parts) return still;
  const sharp = Math.min(3, window.devicePixelRatio || 1);
  return <canvas ref={canvas} role="img" aria-label="Mirodil" width={Math.round(box.width * sharp)} height={Math.round(box.height * sharp)} style={box} />;
}
