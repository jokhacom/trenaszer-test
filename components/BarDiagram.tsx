// Singapore bar model: the task drawn as bars, with "?" on the unknown part.
// It never shows the answer — only the numbers from the task.

import { tr } from "@/lib/i18n";
import type { BarSpec, Lang } from "@/lib/types";
import { fmt } from "@/lib/words";

export default function BarDiagram({ spec, lang, kind = spec.kind }: { spec: BarSpec; lang: Lang; kind?: BarSpec["kind"] }) {
  const { a: a0, b: b0, nameA, nameB } = spec;
  const max = kind === "total" || kind === "more" ? a0 + b0 : a0;
  const a = fmt(a0);
  const b = fmt(b0);
  // Two pieces share the whole bar. A small one stays wide enough for its number ("+4 600").
  const least = (s: string) => (s.length >= 5 ? 30 : 14);
  const share = Math.min(Math.max((b0 / max) * 100, least(b)), 100 - least(a));
  const wB = `${share}%`;
  const wA = `${100 - share}%`;

  if (kind === "times" || kind === "share") {
    // b equal pieces: "a, b times" (whole unknown) or "a split into b parts" (one part unknown).
    const n = Math.min(Math.max(b0, 2), 10);
    const piece = `${100 / n}%`;
    // "4 500" in one of six pieces: smaller letters, or only in the line below when even they don't fit.
    const letter = kind === "times" ? Math.min(17, (210 / n - 6) / (0.6 * a.length)) : 17;
    return (
      <div className="bars">
        <div className="bar-line">
          <span>{kind === "share" ? nameA : ""}</span>
          <div className="brace">{kind === "times" ? `? — ${tr(lang, "whole")}` : a}</div>
        </div>
        <div className="bar-line">
          <span>{kind === "times" ? nameA : ""}</span>
          <div className="bar-track">
            {Array.from({ length: n }, (_, i) => (
              <div key={i} className={`seg ${kind === "share" && i === 0 ? "seg-q" : "seg-a"} seg-piece`} style={{ width: piece, fontSize: letter }}>
                {kind === "times" ? (i === 0 && letter >= 9 ? a : "") : i === 0 ? "?" : ""}
              </div>
            ))}
          </div>
        </div>
        <div className="bar-line muted">
          <span />
          <div style={{ textAlign: "center" }}>
            {kind === "times" ? `${a} × ${b}` : `${a} : ${b}`} {nameB && `· ${nameB}`}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "units") {
    // Equal pieces: nameA has b of them, nameB one; together a.
    const n = b0 + 1;
    const piece = `${100 / b0}%`;
    return (
      <div className="bars">
        <div className="bar-line">
          <span>{nameA}</span>
          <div className="bar-track">
            {Array.from({ length: b0 }, (_, i) => (
              <div key={i} className="seg seg-a seg-piece" style={{ width: piece }} />
            ))}
          </div>
        </div>
        <div className="bar-line">
          <span>{nameB}</span>
          <div className="bar-track">
            <div className="seg seg-q seg-piece" style={{ width: piece }}>?</div>
          </div>
        </div>
        <div className="bar-line" aria-label={`${n} = ${a}`}>
          <span />
          <div className="brace">
            {tr(lang, "whole")} — {a}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "diff") {
    const rest = Math.min(Math.max((b0 / a0) * 100, least(b)), 86);
    return (
      <div className="bars">
        <div className="bar-line">
          <span>{nameA}</span>
          <div className="bar-track">
            <div className="seg seg-a" style={{ width: "100%" }}>{a}</div>
          </div>
        </div>
        <div className="bar-line">
          <span>{nameB}</span>
          <div className="bar-track">
            <div className="seg seg-b" style={{ width: `${rest}%` }}>{b}</div>
            <div className="seg seg-gone seg-piece" style={{ width: `${100 - rest}%` }}>?</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "total") {
    return (
      <div className="bars">
        <div className="bar-line">
          <span />
          <div className="brace">? — {tr(lang, "whole")}</div>
        </div>
        <div className="bar-line">
          <span />
          <div className="bar-track">
            <div className="seg seg-a" style={{ width: wA }}>{a}</div>
            <div className="seg seg-b" style={{ width: wB }}>{b}</div>
          </div>
        </div>
        <div className="bar-line muted">
          <span />
          <div className="bar-track" style={{ height: "auto" }}>
            <div style={{ width: wA, textAlign: "center" }}>{nameA}</div>
            <div style={{ width: wB, textAlign: "center" }}>{nameB}</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "part") {
    // The whole is known, one part is known, the other part is "?".
    return (
      <div className="bars">
        <div className="bar-line">
          <span>{nameA}</span>
          <div className="brace">{a}</div>
        </div>
        <div className="bar-line">
          <span />
          <div className="bar-track">
            <div className="seg seg-a" style={{ width: wB }}>{b}</div>
            <div className="seg seg-q" style={{ width: wA }}>?</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "remain") {
    return (
      <div className="bars">
        <div className="bar-line">
          <span>{nameA}</span>
          <div className="brace">{a}</div>
        </div>
        <div className="bar-line">
          <span />
          <div className="bar-track">
            <div className="seg seg-q" style={{ width: wA }}>? {tr(lang, "left")}</div>
            <div className="seg seg-gone" style={{ width: wB }}>{b}</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "more") {
    return (
      <div className="bars">
        <div className="bar-line">
          <span>{nameA}</span>
          <div className="bar-track">
            <div className="seg seg-a" style={{ width: wA }}>{a}</div>
          </div>
        </div>
        <div className="bar-line">
          <span />
          <div className="brace" style={{ width: "100%" }}>?</div>
        </div>
        <div className="bar-line">
          <span>{nameB}</span>
          <div className="bar-track">
            <div className="seg seg-q" style={{ width: wA }} />
            <div className="seg seg-b" style={{ width: wB }}>+{b}</div>
          </div>
        </div>
      </div>
    );
  }

  // less
  return (
    <div className="bars">
      <div className="bar-line">
        <span>{nameA}</span>
        <div className="bar-track">
          <div className="seg seg-a" style={{ width: "100%" }}>{a}</div>
        </div>
      </div>
      <div className="bar-line">
        <span>{nameB}</span>
        <div className="bar-track">
          <div className="seg seg-q" style={{ width: wA }}>?</div>
          <div className="seg seg-gone" style={{ width: wB }}>−{b}</div>
        </div>
      </div>
    </div>
  );
}
