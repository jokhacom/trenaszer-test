"use client";

// The moving heroes (public/heroes/live.js). A hero is a still picture first; when the clay
// engine is ready, a canvas takes its place. The picture stays for good on a weak phone,
// without WebGL, without a connection, and where the family asked for less motion.

import { useEffect, useRef, type RefObject } from "react";
import { fullMotion } from "@/lib/motion";

export type LiveName = "mirodil-wave" | "mirodil-cheer" | "kubik" | "kubik-joy" | "kitob" | "globusik" | "karavan";

interface Hero {
  play(): void;
  hop(): void;
  stop(): void;
}
interface Engine {
  SCENES: Record<LiveName, { view: { w: number; h: number } }>;
  start(canvas: HTMLCanvasElement, name: LiveName, on: { ready(): void; done(): void; slow(): void }): Hero | undefined;
}
declare global {
  interface Window {
    LiveHeroes?: Engine;
  }
}

/** Where the still picture lies in the scene: left, top, right, bottom, as parts of the canvas. Each picture is the first frame of its scene, cut to the hero and his shadow. */
const STILL: Record<LiveName, [number, number, number, number]> = {
  "mirodil-wave": [0.0871, 0.1688, 0.9337, 0.9712],
  "mirodil-cheer": [0.1000, 0.2543, 0.9009, 0.9743],
  kubik: [0.1920, 0.3417, 0.8090, 0.9593],
  "kubik-joy": [0.1650, 0.2890, 0.8350, 0.9560],
  kitob: [0.1973, 0.4017, 0.8518, 0.9670],
  globusik: [0.1420, 0.3200, 0.8280, 0.9530],
  karavan: [0.1964, 0.2686, 0.8309, 0.9638],
};

/** Adds the scripts one after another: each uses the one before it. */
export async function addScripts(list: string[]) {
  for (const src of list)
    await new Promise<void>((done, fail) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => done();
      s.onerror = () => fail(new Error(src));
      document.head.append(s);
    });
}

let engine: Promise<Engine> | undefined;
export function loadHeroes(): Promise<Engine> {
  engine ??= addScripts(["/landing/clay.js", "/landing/mirodil-hero.js", "/heroes/live.js"]).then(() => window.LiveHeroes!);
  // No connection now: try again the next time a hero appears.
  engine.catch(() => (engine = undefined));
  return engine;
}

// The heroes of the subjects take turns, so that only one of them moves at a time.
interface Player {
  img: HTMLElement;
  play(): void;
}
const PAUSE = 1400;
const players: Player[] = [];
let busy: Player | null = null;
let last = -1;
let timer = 0;

const inSight = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.top >= 0 && r.bottom <= window.innerHeight;
};

function next() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (busy || !players.length) return;
    for (let i = 1; i <= players.length; i++) {
      const at = (last + i) % players.length;
      if (inSight(players[at].img)) {
        last = at;
        return play(players[at]);
      }
    }
    next();
  }, PAUSE);
}
function play(p: Player) {
  if (busy) return;
  busy = p;
  p.play();
}
function free(p: Player) {
  if (busy !== p) return;
  busy = null;
  next();
}

/**
 * Brings the hero of a picture to life.
 * how: "loop" moves all the time, "once" plays one time, "turns" waits for its turn among the others.
 * Gives a function that makes the hero jump.
 */
export function useLive(img: RefObject<HTMLImageElement | null>, name: LiveName | null, how: "loop" | "once" | "turns") {
  const hero = useRef<Hero | undefined>(undefined);

  useEffect(() => {
    const pic = img.current;
    if (!pic || !name || !fullMotion()) return;
    let gone = false;
    let canvas: HTMLCanvasElement | null = null;
    let player: Player | null = null;
    const sizes = new ResizeObserver(() => place());

    function place() {
      if (!canvas || !pic!.naturalWidth) return;
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h, naturalWidth: nw, naturalHeight: nh } = pic!;
      const k = Math.min(w / nw, h / nh);
      const low = getComputedStyle(pic!).objectPosition.endsWith("100%") ? 1 : 0.5;
      const [l, t, r, b] = STILL[name!];
      const W = (nw * k) / (r - l);
      const H = (nh * k) / (b - t);
      Object.assign(canvas.style, {
        left: `${x + (w - nw * k) / 2 - l * W}px`,
        top: `${y + (h - nh * k) * low - t * H}px`,
        width: `${W}px`,
        height: `${H}px`,
      });
    }

    function end() {
      gone = true;
      sizes.disconnect();
      pic!.classList.remove("is-live");
      hero.current?.stop();
      hero.current = undefined;
      canvas?.remove();
      if (player) {
        players.splice(players.indexOf(player), 1);
        free(player);
        pic!.closest("button")?.removeEventListener("pointerenter", over);
      }
    }
    // With a mouse: the hero answers when the pointer comes to its card.
    function over(e: PointerEvent) {
      if (e.pointerType === "mouse" && player) play(player);
    }

    loadHeroes()
      .then(async (live) => {
        await pic.decode();
        if (gone) return;
        canvas = document.createElement("canvas");
        canvas.className = "live-hero";
        canvas.setAttribute("aria-hidden", "true");
        pic.after(canvas);
        place();
        sizes.observe(pic);
        hero.current = live.start(canvas, name, {
          ready() {
            if (gone) return;
            pic.classList.add("is-live");
            canvas!.classList.add("on");
            if (how === "once") hero.current?.play();
            if (how === "turns") {
              player = { img: pic, play: () => hero.current?.play() };
              players.push(player);
              pic.closest("button")?.addEventListener("pointerenter", over);
              if (!busy) next();
            }
          },
          done: () => player && free(player),
          slow() {
            document.documentElement.dataset.motion = "lite";
            end();
          },
        });
        // No WebGL: the picture stays.
        if (!hero.current) end();
      })
      .catch(() => {});
    return end;
  }, [img, name, how]);

  return () => hero.current?.hop();
}
