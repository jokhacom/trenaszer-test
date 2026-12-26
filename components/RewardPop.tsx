"use client";

import { useEffect, useRef, useState } from "react";
import { useBackSteps } from "@/lib/back";
import { tr, type Key } from "@/lib/i18n";
import type { Profile } from "@/lib/progress";
import { hasRocket } from "@/lib/rewards";
import { playDone } from "@/lib/sound";
import { collection, favourite, LOOKS, onAward, RAYS, STICKERS, wake, waiting, wakeNow, type Look, type StickerId, type StickerState } from "@/lib/stickers";
import Sticker from "./Sticker";
import { addPlayer, fullMotion, loadStickers } from "./stickers";

/** Seconds from the touch until the sticker has landed. */
const LANDED = 1.9;
const TITLES: Record<Exclude<Look, 0>, [Key, Key]> = { 1: ["wakeAlive", "wakeAliveDone"], 2: ["wakePearl", "wakePearlDone"], 3: ["wakeGold", "wakeGoldDone"] };

/**
 * What the child's work has just moved on: a short note, and for a new look the
 * sticker itself, which comes alive under the child's finger.
 * hello: how many stickers came from the old rewards on the first start.
 */
export default function RewardPop({ profile, hello, onHello, onFavourite, onAlbum }: { profile: Profile; hello: number; onHello: () => void; onFavourite: (id: StickerId) => void; onAlbum: () => void }) {
  const { lang } = profile;
  const [toast, setToast] = useState<StickerState | null>(null);
  const [open, setOpen] = useState<[StickerId, Look] | null>(null);
  const [woken, setWoken] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const later = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const off = onAward((a) => {
      const show = () => {
        setToast(null);
        setWoken(false);
        setOpen(a.opened[0]);
      };
      if (later.current) clearTimeout(later.current);
      if (a.now) return show();
      if (a.grown.length) {
        setToast(a.grown[0]);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast(null), 2600);
      }
      // First the praise for the task, then the sticker.
      if (a.opened.length) later.current = setTimeout(show, 1300);
    });
    // Whoever has earned the rocket gets the living one at once.
    if (hasRocket() && waiting().some(([id, look]) => id === "raketa" && look === 1)) wakeNow("raketa", 1);
    return () => {
      off();
      if (later.current) clearTimeout(later.current);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  // The old rewards have become stickers: the brightest one is woken once more, for the child to see it.
  const best = hello && !open ? favourite(profile) : null;
  const shown: [StickerId, Look] | null = open ?? (best ? [best.id, best.look] : null);

  // The rocket earned with the old rewards.
  const gift = !woken && shown?.[0] === "raketa" && shown[1] === 1 && hasRocket();

  function touch() {
    if (!shown || woken) return;
    wake(shown[0], shown[1]);
    playDone();
    setWoken(true);
  }
  function next() {
    if (!open) return leave();
    // Several looks at once: one after another.
    const more = woken ? waiting()[0] : undefined;
    setWoken(false);
    setOpen(more ?? null);
  }
  function leave() {
    setWoken(false);
    setOpen(null);
    if (!open) onHello();
  }
  useBackSteps(0, shown ? 1 : 0, leave);

  return (
    <>
      {toast && !shown && (
        <div className="toast" role="status">
          <Sticker id={toast.id} look={toast.look} size={52} still />
          <span>
            {STICKERS[toast.id].name[lang]}
            <small>{toast.next ? `${toast.have} / ${toast.next}` : LOOKS[3][lang]}</small>
          </span>
        </div>
      )}
      {shown && (
        <Ceremony
          key={shown.join()}
          id={shown[0]}
          look={shown[1]}
          title={tr(lang, gift ? "rocketBack" : open ? TITLES[shown[1] as 1][woken ? 1 : 0] : woken ? "helloStickersDone" : "helloStickers")}
          text={
            !woken
              ? tr(lang, open ? "wakeTouch" : "helloStickersMore").replace("{n}", String(hello))
              : open && shown[1] === 1 && collection().filter((s) => s.look > 0).length <= RAYS
                ? tr(lang, "wakeRay")
                : STICKERS[shown[0]].name[lang]
          }
          button={tr(lang, "wakeButton")}
          woken={woken}
          onTouch={touch}
        >
          {open ? (
            <>
              <button className="btn btn-primary btn-wide" onClick={next} autoFocus>
                {tr(lang, "hooray")}
              </button>
              {favourite(profile)?.id !== shown[0] && (
                <button
                  className="btn btn-light btn-wide"
                  onClick={() => {
                    onFavourite(shown[0]);
                    next();
                  }}
                >
                  {tr(lang, "putBeside")}
                </button>
              )}
            </>
          ) : (
            <button
              className="btn btn-primary btn-wide"
              autoFocus
              onClick={() => {
                leave();
                onAlbum();
              }}
            >
              {tr(lang, "seeAll")}
            </button>
          )}
        </Ceremony>
      )}
    </>
  );
}

/** The sticker in the middle of the screen. A touch: a shiver, the colour runs out from its heart, it turns and lands. */
function Ceremony({
  id,
  look,
  title,
  text,
  button,
  woken,
  onTouch,
  children,
}: {
  id: StickerId;
  look: Look;
  title: string;
  text: string;
  button: string;
  woken: boolean;
  onTouch: () => void;
  children: React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const place = useRef<HTMLButtonElement>(null);
  const [plain, setPlain] = useState(true);
  const [landed, setLanded] = useState(false);
  const touched = useRef(false);
  touched.current = woken;

  useEffect(() => {
    if (!woken) return;
    const t = setTimeout(() => setLanded(true), plain ? 0 : LANDED * 1000);
    return () => clearTimeout(t);
  }, [woken, plain]);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !fullMotion()) return;
    let gone = false;
    let off: (() => void) | undefined;
    loadStickers()
      .then(async ({ stickers, story }) => {
        await Promise.all([stickers.load(id, true), story.ready()]);
        if (gone) return;
        setPlain(false);
        let clock = 0;
        let t = -1;
        off = addPlayer({
          canvas: c,
          cap: 1300,
          small: false,
          stop() {
            off?.();
            setPlain(true);
          },
          draw(x, w, dt) {
            const spot = place.current?.getBoundingClientRect();
            if (!spot) return;
            clock += dt;
            if (touched.current) t = t < 0 ? 0 : t + dt;
            const r = c.getBoundingClientRect();
            const k = w / r.width;
            const H = c.height / k;
            const cx = spot.left - r.left + spot.width / 2;
            const cy = spot.top - r.top + spot.height / 2;
            const W = t < 0 ? { wake: 0, x: 0, flip: 1, scale: 1, light: 0.12 + 0.05 * Math.sin(clock * 2), flash: 0 } : story.wake(t);
            x.setTransform(k, 0, 0, k, 0, 0);
            x.clearRect(0, 0, r.width, H);
            const far = spot.width;
            const g = x.createRadialGradient(cx, cy, 0, cx, cy, far);
            g.addColorStop(0, `rgba(255,214,92,${0.75 * W.light})`);
            g.addColorStop(1, "rgba(255,214,92,0)");
            x.fillStyle = g;
            x.fillRect(0, 0, r.width, H);
            if (W.light > 0.2) {
              x.save();
              x.globalAlpha = W.light;
              story.rays(x, cx, cy, far * 1.2, clock * 0.2, 0.9);
              x.restore();
            }
            story.sparks(x, cx, cy, far * 0.5, t);
            const s = spot.width * W.scale;
            const px = Math.round(s * k);
            // From porcelain the colour runs out; from a living look the plate grows into the next one.
            const pic = stickers.paint(id, px, {
              tier: look === 1 ? (W.wake > 0 ? 1 : 0) : look - 1 + W.wake,
              wake: look === 1 ? W.wake : 1,
              time: look === 1 && !W.wake ? 0 : clock,
              tilt: [0.25 * Math.sin(clock) + W.flip * 0.1, 0.1],
            });
            if (pic) {
              x.save();
              x.translate(cx + W.x * spot.width, cy + (t < 0 || t > 2.4 ? 5 * Math.sin(clock * 1.8) : 0));
              x.scale(Math.max(0.03, Math.abs(W.flip)), 1);
              x.drawImage(pic, 0, 0, px, px, -s / 2, -s / 2, s, s);
              x.restore();
            }
            if (W.flash > 0.01) {
              x.fillStyle = `rgba(255,255,255,${W.flash})`;
              x.fillRect(0, 0, r.width, H);
            }
          },
        });
      })
      .catch(() => {});
    return () => {
      gone = true;
      off?.();
    };
  }, [id, look]);

  return (
    <div className="wake" role="dialog" aria-modal="true" aria-label={title}>
      <canvas ref={canvas} aria-hidden hidden={plain} />
      <button ref={place} className="wake-spot" onClick={onTouch} aria-label={button} disabled={woken}>
        {plain && <Sticker key={String(woken)} id={id} look={woken ? look : look - 1} still />}
      </button>
      <div className="wake-words">
        <h2 role="status">{!woken || landed ? title : " "}</h2>
        <p>{!woken || landed ? text : " "}</p>
        {!woken ? (
          <button className="btn btn-primary btn-wide" onClick={onTouch} autoFocus>
            {button}
          </button>
        ) : (
          <div className="stack" style={landed ? undefined : { visibility: "hidden" }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
