"use client";

import { useEffect, useState } from "react";
import { tr } from "@/lib/i18n";
import { speak } from "@/lib/speech";
import { keepTogether, splitEquation } from "@/lib/equation";
import { slideText } from "@/lib/slides";
import type { Frame, Lang } from "@/lib/types";
import Listen from "./Listen";
import MathText from "./MathText";
import Visual from "./Visual";

/** "40 000 + 5 000 + 300 = 45 300" may go to a second line, but only before a sign, never inside a number. */
const breakable = (eq: string) => eq.replace(/ (?=\d)/g, "\u00a0");

/** A solved example shown step by step, like a short presentation. */
export default function Slides({ frames, lang, autoSpeak }: { frames: Frame[]; lang: Lang; autoSpeak: boolean }) {
  const [i, setI] = useState(0);
  const f = frames[i];
  const text = slideText(f.text);
  const last = i === frames.length - 1;
  // The equation goes on its own line, in big print, so "300 + 50 = 350" is never split.
  const { words, equations } = splitEquation(text);

  useEffect(() => {
    if (autoSpeak) speak(text, lang);
  }, [i, autoSpeak, text, lang]);

  return (
    <div className="slides">
      {words && <div style={{ fontWeight: 600 }}><MathText>{keepTogether(words)}</MathText></div>}
      {equations.map((eq) => (
        <div key={eq} className={`equation${eq.length > 17 ? " long" : ""}`}>
          {breakable(eq)}
        </div>
      ))}
      {f.visual && <Visual v={f.visual} lang={lang} />}
      <div className="slide-nav">
        <button className="btn btn-light btn-small" onClick={() => setI(i - 1)} disabled={i === 0} aria-label={tr(lang, "back")}>
          ←
        </button>
        <div className="slide-dots" aria-label={`${i + 1} / ${frames.length}`}>
          {frames.map((_, j) => (
            <i key={j} className={j === i ? "on" : ""} />
          ))}
        </div>
        <Listen text={text} lang={lang} hideIfUnavailable />
        {last ? (
          <span style={{ width: 64 }} />
        ) : (
          <button className="btn btn-primary btn-small" onClick={() => setI(i + 1)}>
            {tr(lang, "next")} →
          </button>
        )}
      </div>
      {last && <p style={{ margin: "10px 0 0", fontWeight: 600, color: "var(--green)" }}>{tr(lang, "exampleNow")}</p>}
    </div>
  );
}
