"use client";

// Mirodil — the helper character in a doppi and a striped chapan, from the
// family's own drawing. Small, he is a head and shoulders that stand still, so
// nothing distracts the child beside a task; big, he is drawn whole and moves.
// Next to a speech bubble, tapping Mirodil reads the bubble aloud, so a child
// who cannot read yet, or a blind parent, can listen to it.

import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { tr } from "@/lib/i18n";
import { fullMotion } from "@/lib/motion";
import { FACE_RATIO, figureBox, isBig, stillFor, type Mood } from "@/lib/mirodil";
import { canSpeak, isSpeaking, onVoicesReady, speak, stopSpeaking } from "@/lib/speech";
import { LANGS, type Lang } from "@/lib/types";

const MirodilMoving = lazy(() => import("./MirodilMoving"));

const pageLang = (): Lang => {
  const l = document.documentElement.lang as Lang;
  return LANGS.includes(l) ? l : "uz";
};

/** The words in Mirodil's bubble: what a reader would see, without buttons, pictures and slides (each slide has its own 🔊). */
function rowText(row: Element): string {
  const copy = row.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".mirodil, .slides, button, input, select, textarea, svg, [aria-hidden='true']").forEach((n) => n.remove());
  // Measured off screen, so line breaks between blocks become pauses.
  copy.style.cssText = "position:fixed;left:-9999px;top:0;width:600px";
  document.body.appendChild(copy);
  const text = copy.innerText;
  copy.remove();
  return text.replace(/\s*\n+\s*/g, ". ").replace(/\s+/g, " ").trim();
}

type Props = {
  size?: number;
  mood?: Mood;
  /** Beside a task: he never moves, however big he is. */
  still?: boolean;
  /** Head and shoulders also when he is big. They never move. */
  bust?: boolean;
};

export default function Mirodil({ size = 96, mood = "happy", still: calm = false, bust = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [lang, setLang] = useState<Lang | null>(null);
  const [voice, setVoice] = useState(false);
  const big = isBig(size) && !bust;
  // null until the page knows whether motion is welcome here.
  const [moves, setMoves] = useState<boolean | null>(null);
  useEffect(() => setMoves(!calm && fullMotion()), [calm]);

  // Only Mirodil beside a bubble talks; the logo and lone pictures do not.
  useEffect(() => {
    if (!ref.current?.closest(".mirodil-row")) return;
    const l = pageLang();
    setLang(l);
    return onVoicesReady(() => setVoice(canSpeak(l)));
  }, []);

  const talks = lang !== null && voice;

  function talk() {
    const row = ref.current?.closest(".mirodil-row");
    if (!row) return;
    if (isSpeaking()) return stopSpeaking();
    const text = rowText(row);
    if (text) speak(text, pageLang());
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      talk();
    }
  }

  // A moving Mirodil starts from the calm pose; one that stays still shows the mood at once.
  const box = figureBox(size);
  const still = (
    <img
      src={stillFor(big && !calm && moves !== false ? "happy" : mood, big)}
      alt={talks ? "" : "Mirodil"}
      {...(big ? { style: box.canvas } : { width: size, height: Math.round(size * FACE_RATIO) })}
    />
  );

  return (
    <span
      ref={ref}
      className={`mirodil${talks ? " mirodil-talk" : ""}${big ? "" : " portrait"}`}
      role={talks ? "button" : undefined}
      tabIndex={talks ? 0 : undefined}
      aria-label={talks && lang ? `Mirodil — ${tr(lang, "listen")}` : undefined}
      title={talks && lang ? tr(lang, "listen") : undefined}
      onClick={talks ? talk : undefined}
      onKeyDown={talks ? onKey : undefined}
    >
      {big ? (
        <span className="mirodil-stage" style={{ width: size, height: figureBox(size).height }}>
          {moves ? (
            <Suspense fallback={still}>
              <MirodilMoving mood={mood} size={size} still={still} />
            </Suspense>
          ) : (
            still
          )}
        </span>
      ) : (
        still
      )}
    </span>
  );
}
