"use client";

// Mirodil — the violet clay helper with a golden star. In a subject its own hero
// stands in his place (GuideHero): Kubik, Kitob, Globusik or Karavanchik. Next to a speech bubble,
// tapping him reads the bubble aloud, so a child who cannot read yet, or a blind
// parent, can listen to it. Beside a task he stands still, so that nothing takes
// the child from it; only the big one on the home screen and after a right answer moves.

import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { HERO_NAMES, type Guide } from "@/lib/heroes";
import { tr } from "@/lib/i18n";
import { pictureOf, RATIO, type Mood } from "@/lib/mirodil";
import { canSpeak, isSpeaking, onVoicesReady, speak, stopSpeaking } from "@/lib/speech";
import { LANGS, type Lang } from "@/lib/types";
import { useLive, type LiveName } from "./live";

const pageLang = (): Lang => {
  const l = document.documentElement.lang as Lang;
  return LANGS.includes(l) ? l : "uz";
};

/** The hero of the open subject; null: Mirodil himself. */
export const GuideHero = createContext<Guide | null>(null);

/** Which scene the hero plays in this mood. */
function sceneOf(mood: Mood, guide: Guide | null): LiveName | null {
  if (mood !== "wave" && mood !== "cheer") return null;
  if (!guide) return `mirodil-${mood}`;
  return mood === "cheer" && guide === "kubik" ? "kubik-joy" : guide;
}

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

/** live: he moves (on the home screen all the time, after a right answer once) and jumps when touched. */
export default function Mirodil({ size = 96, mood = "happy", live }: { size?: number; mood?: Mood; live?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const guide = useContext(GuideHero);
  const scene = live ? sceneOf(mood, guide) : null;
  const hop = useLive(img, scene, mood === "wave" && !guide ? "loop" : "once");
  // A moving hero begins with the first picture of his scene.
  const src = guide && scene ? `/heroes/${scene}.webp` : pictureOf(mood, size, guide);
  const [lang, setLang] = useState<Lang | null>(null);
  const [voice, setVoice] = useState(false);
  const name = guide ? HERO_NAMES[guide][lang ?? "uz"] : "Mirodil";

  // Only Mirodil beside a bubble talks; the logo and lone pictures do not.
  useEffect(() => {
    const row = ref.current?.closest(".mirodil-row");
    if (!row) return;
    const l = pageLang();
    setLang(l);
    return onVoicesReady(() => setVoice(canSpeak(l, rowText(row))));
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

  return (
    <span
      ref={ref}
      className={`mirodil${guide ? " guide" : ""}${talks ? " mirodil-talk" : ""}`}
      role={talks ? "button" : undefined}
      tabIndex={talks ? 0 : undefined}
      aria-label={talks && lang ? `${name} — ${tr(lang, "listen")}` : undefined}
      title={talks && lang ? tr(lang, "listen") : undefined}
      onPointerDown={live ? hop : undefined}
      onClick={talks ? talk : undefined}
      onKeyDown={talks ? onKey : undefined}
    >
      <img ref={img} src={src} alt={talks ? "" : name} width={size} height={Math.round(size * RATIO)} />
    </span>
  );
}
