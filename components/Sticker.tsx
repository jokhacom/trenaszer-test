"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { HERO_NAMES, heroOf } from "@/lib/heroes";
import type { Profile } from "@/lib/progress";
import { favourite, RAYS, raysOf, STICKERS, type StickerId, type StickerState } from "@/lib/stickers";
import { Avatar } from "./Hero";
import { addPlayer, fullMotion, loadStickers, stillOf } from "./stickers";

/**
 * A sticker with one of its looks. Porcelain stands still, the others move.
 * big: drawn from its parts as sharp as the screen, and turned a little by a finger or the mouse.
 */
export default function Sticker({ id, look, size, big, still }: { id: StickerId; look: number; size?: number; big?: boolean; still?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const moves = look > 0 && !still;

  useEffect(() => {
    const el = box.current;
    const c = canvas.current;
    if (!moves || !el || !c || !fullMotion()) return;
    let gone = false;
    let off: (() => void) | undefined;
    // The finger turns the sticker; without it the sticker sways by itself.
    const at = { x: 0, y: 0, tx: 0, ty: 0, on: false };
    const point = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      at.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)) * 0.55;
      at.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)) * 0.45;
      at.on = true;
    };
    const leave = () => void (at.on = false);
    if (big) {
      el.addEventListener("pointermove", point);
      el.addEventListener("pointerdown", point);
      for (const e of ["pointerleave", "pointerup", "pointercancel"] as const) el.addEventListener(e, leave);
    }
    const end = () => {
      gone = true;
      off?.();
      el.classList.remove("is-on");
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerdown", point);
      for (const e of ["pointerleave", "pointerup", "pointercancel"] as const) el.removeEventListener(e, leave);
    };
    loadStickers()
      .then(async ({ stickers }) => {
        await stickers.load(id, big);
        if (gone) return;
        // The first picture of the loop is the still one, so the change is not seen.
        let time = 0;
        off = addPlayer({
          canvas: c,
          cap: big ? 1300 : 460,
          small: !big,
          stop: end,
          draw(ctx, w, dt) {
            time += dt;
            const q = 1 - Math.exp(-dt * 7);
            at.x += ((at.on ? at.tx : 0.3 * Math.sin(time)) - at.x) * q;
            at.y += ((at.on ? at.ty : 0.18 * Math.sin(time * 0.8)) - at.y) * q;
            ctx.clearRect(0, 0, w, w);
            if (stickers.put(ctx, id, 0, 0, w, { tier: look, time, tilt: [at.x, at.y] })) el.classList.add("is-on");
          },
        });
      })
      .catch(() => {});
    return end;
  }, [id, look, big, moves]);

  const px: CSSProperties | undefined = size ? { width: size, height: size } : undefined;
  return (
    <span ref={box} className={`stk${big ? " stk-big" : ""}`} style={px}>
      <img src={stillOf(id, look)} alt="" draggable={false} />
      {moves && <canvas ref={canvas} aria-hidden />}
    </span>
  );
}

/** The favourite sticker in a circle with eight rays: each living sticker lights one, and it never goes out. */
export function RayFace({ avatar, fav, rays }: { avatar: string; fav: StickerState | null; rays: number }) {
  return (
    <span className="ray-face">
      <svg viewBox="-50 -50 100 100" aria-hidden>
        <circle r="37" />
        {Array.from({ length: RAYS }, (_, i) => (
          <path key={i} className={i < rays ? "on" : undefined} transform={`rotate(${i * 45})`} d="M-13.5 -42 Q0 -56 13.500 -42" />
        ))}
      </svg>
      {fav ? <Sticker id={fav.id} look={fav.look} /> : <Avatar avatar={avatar} />}
    </span>
  );
}

/** The child as seen in the app: the favourite sticker and its name. Until the first sticker lives, a hero stands there. */
export function Me({ profile, all, onOpen, className }: { profile: Profile; all: StickerState[]; onOpen: () => void; className?: string }) {
  const { lang } = profile;
  const fav = favourite(profile, all);
  return (
    <button className={`me${className ? ` ${className}` : ""}`} onClick={onOpen}>
      <RayFace avatar={profile.avatar} fav={fav} rays={raysOf(all)} />
      <b>{fav ? STICKERS[fav.id].name[lang] : HERO_NAMES[heroOf(profile.avatar)][lang]}</b>
    </button>
  );
}

/** The child's living stickers: the touched one goes into the circle. */
export function StickerRow({ profile, all, onPick }: { profile: Profile; all: StickerState[]; onPick: (id: StickerId) => void }) {
  const fav = favourite(profile, all);
  return (
    <div className="beside-row">
      {all
        .filter((s) => s.look > 0)
        .map((s) => (
          <button key={s.id} className={s.id === fav?.id ? "on" : undefined} aria-pressed={s.id === fav?.id} aria-label={STICKERS[s.id].name[profile.lang]} onClick={() => onPick(s.id)}>
            <Sticker id={s.id} look={s.look} />
          </button>
        ))}
    </div>
  );
}
