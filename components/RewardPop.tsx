"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useBackSteps } from "@/lib/back";
import { tr } from "@/lib/i18n";
import { fullMotion } from "@/lib/motion";
import { LEVEL_AVATARS, LEVEL_NAMES, LEVELS, onAward, type Award } from "@/lib/rewards";
import type { Lang } from "@/lib/types";
import Celebrate from "./Celebrate";

interface Flight {
  id: number;
  n: number;
  /** From the "+3 🍬" note to the counter, in pixels. */
  dx: number;
  dy: number;
}

/** The way from the note at the bottom to the counter; when the page is scrolled down, to the top edge under it. */
function flightTo(added: number, id: number): Flight | null {
  const target = document.querySelector("[data-candies]")?.getBoundingClientRect();
  if (!target || !fullMotion()) return null;
  return {
    id,
    n: Math.min(added, 5),
    dx: target.left + target.width / 2 - document.documentElement.clientWidth / 2,
    dy: Math.max(target.top + target.height / 2, 0) - (window.innerHeight - 50),
  };
}

/**
 * Shows what the child just earned: a short "+3 🍬" note, and a big card with
 * confetti for a new sticker or a new level.
 */
export default function RewardPop({ lang }: { lang: Lang }) {
  const [toast, setToast] = useState<Award | null>(null);
  const [big, setBig] = useState<Award | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const flights = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () =>
      onAward((a) => {
        setToast(a);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setToast(null);
          setFlight(null);
        }, 2600);
        if (a.stickers.length || a.level) setBig(a);
        else setFlight(flightTo(a.added, ++flights.current));
      }),
    [],
  );

  // The big card already showed the candies: no small note after it.
  const close = () => {
    setBig(null);
    setToast(null);
  };
  useBackSteps(0, big ? 1 : 0, close);

  const medal = big?.level ? LEVELS.find((l) => l.level === big.level)?.medal : null;

  return (
    <>
      {toast && !big && (
        <div className="toast" role="status">
          <span className="toast-candy">🍬</span> +{toast.added}
          {toast.dayBonus && <small>{tr(lang, "dayBonus")}</small>}
        </div>
      )}
      {flight && !big && (
        <div key={flight.id} className="candy-flight" style={{ "--dx": `${flight.dx}px`, "--dy": `${flight.dy}px` } as CSSProperties} aria-hidden>
          {Array.from({ length: flight.n }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 70}ms` }}>
              🍬
            </i>
          ))}
        </div>
      )}
      {big && (
        <div className="pop-backdrop" role="dialog" aria-modal="true" onClick={close}>
          <Celebrate />
          <div className="pop-card" onClick={(e) => e.stopPropagation()}>
            {big.level && medal ? (
              <>
                <div className="sticker-big">{medal}</div>
                <h2 style={{ margin: 0 }}>
                  {tr(lang, "newLevel")} {LEVEL_NAMES[big.level][lang]}
                </h2>
                <p style={{ margin: 0 }}>
                  {tr(lang, "newAvatars")} <span style={{ fontSize: 32 }}>{LEVEL_AVATARS[big.level].join(" ")}</span>
                </p>
              </>
            ) : (
              <>
                <div className="sticker-big">{big.stickers[big.stickers.length - 1]}</div>
                <h2 style={{ margin: 0 }}>{tr(lang, "newSticker")}</h2>
              </>
            )}
            <p className="muted" style={{ margin: 0 }}>
              🍬 {big.total} {tr(lang, "candies")}
            </p>
            <button className="btn btn-primary btn-wide" onClick={close} autoFocus>
              {tr(lang, "hooray")} 🎉
            </button>
          </div>
        </div>
      )}
    </>
  );
}
