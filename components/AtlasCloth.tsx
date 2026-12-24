"use client";

import { useEffect, useRef } from "react";
import { fullMotion } from "@/lib/motion";

const THREADS = ["#c8102e", "#0b7a53", "#f2b90f", "#2b3a8c"];
/** The picture is drawn at twice its size on the page. */
const TILE = { w: 390, h: 200 };
const SLICE = 6;
const FRAME_MS = 33;

/**
 * The atlas cloth at the top of the first screens. It sways like silk: thin
 * upright slices of one picture move up and down. Threads that are not woven
 * yet hang below it. Never shown while a child solves a task; it stands still
 * on weak phones and when the family asked for less motion.
 */
export default function AtlasCloth({ height, woven = 1 }: { height: number; woven?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const cloth = new Image();
    let frame = 0;
    let last = 0;
    let width = 0;

    // At least two thirds always hang there: Mirodil's words stand on the cloth.
    const length = height * (0.68 + 0.2 * woven);

    function draw(t: number) {
      g!.setTransform(scale, 0, 0, scale, 0, 0);
      g!.clearRect(0, 0, width, height);
      for (let x = 0; x < width; x += SLICE) {
        const wave = x / 59 + t * 0.9;
        const dy = Math.sin(wave) * 4.5 + Math.sin(x / 130 - t * 0.55) * 4.5;
        const end = length + dy;
        for (let y = dy - 10; y < end; y += TILE.h) {
          const h = Math.min(TILE.h, end - y);
          g!.drawImage(cloth, (x % TILE.w) * 2, 0, SLICE * 2, h * 2, x, y, SLICE + 0.5, h);
        }
        const light = Math.cos(wave) * 0.16;
        g!.fillStyle = light > 0 ? `rgba(255,255,255,${light})` : `rgba(35,26,16,${-light})`;
        g!.fillRect(x, 0, SLICE, end);
        g!.fillStyle = THREADS[(x / SLICE) % THREADS.length];
        g!.fillRect(x + 2, end, 2, height - length - 12 + 5 * Math.sin(x * 1.7));
      }
    }

    function fit() {
      width = canvas!.clientWidth;
      canvas!.width = Math.round(width * scale);
      canvas!.height = Math.round(height * scale);
      if (cloth.complete && cloth.naturalWidth) draw(last / 1000);
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      // Scrolled away: nothing to draw.
      if (window.scrollY < height) draw(now / 1000);
    }

    cloth.onload = () => {
      fit();
      if (fullMotion()) frame = requestAnimationFrame(loop);
    };
    cloth.src = "/atlas/cloth.webp";
    const size = new ResizeObserver(fit);
    size.observe(canvas);
    return () => {
      cloth.onload = null;
      cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, [height, woven]);

  return <canvas ref={ref} className="atlas-cloth" style={{ height }} aria-hidden />;
}
