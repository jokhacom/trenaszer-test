// Pictures for the Singapore concrete → pictorial → abstract approach:
// ten frames, place-value blocks, groups, objects, bars and the column method.

import type React from "react";
import type { BlockRow, Lang, Visual as V } from "@/lib/types";
import { fmt } from "@/lib/words";
import BarDiagram from "./BarDiagram";
import MathText from "./MathText";
import { Angle, Cells, Chart, Clocks, Figure, GaugePicture, Hundreds, Money, Net, Picto, Pie, Queue, Ruler, Shapes, Table } from "./VisualMore";

export default function Visual({ v, lang }: { v: V; lang: Lang }) {
  switch (v.kind) {
    case "tenframe":
      return <TenFrames a={v.a} b={v.b} move={v.move ?? 0} bond={v.bond} />;
    case "blocks":
      return (
        <div className="vis vis-blocks">
          {v.rows.map((r, i) => (
            <Blocks key={i} row={r} />
          ))}
        </div>
      );
    case "column":
      return <Column {...v} />;
    case "groups":
      return (
        <div className="vis vis-groups">
          {Array.from({ length: v.groups }, (_, g) => (
            <div key={g} className="group" style={{ "--i": g } as React.CSSProperties}>
              {v.emoji.repeat(v.each)}
            </div>
          ))}
        </div>
      );
    case "objects":
      return <Objects emoji={v.emoji} counts={v.counts} crossed={v.crossed ?? 0} />;
    case "bond":
      return <Bond whole={v.whole} parts={v.parts} />;
    case "places":
      return <Places n={v.n} digits={v.digits} lang={lang} />;
    case "seq":
      return <Seq items={v.items} gap={v.gap} />;
    case "fraction":
      return <Strips rows={v.rows} total={v.total} />;
    case "line":
      return <NumberLine {...v} />;
    case "queue":
      return <Queue {...v} />;
    case "money":
      return <Money {...v} />;
    case "ruler":
      return <Ruler {...v} lang={lang} />;
    case "gauge":
      return <GaugePicture {...v} lang={lang} />;
    case "clock":
      return <Clocks times={v.times} />;
    case "shapes":
      return <Shapes {...v} />;
    case "figure":
      return <Figure {...v} />;
    case "angle":
      return <Angle deg={v.deg} />;
    case "cells":
      return <Cells {...v} />;
    case "net":
      return <Net cells={v.cells} />;
    case "picto":
      return <Picto {...v} />;
    case "chart":
      return <Chart {...v} />;
    case "table":
      return <Table head={v.head} rows={v.rows} />;
    case "pie":
      return <Pie {...v} />;
    case "hundred":
      return <Hundreds rows={v.rows} />;
    case "bar":
      return <BarDiagram spec={v.spec} lang={lang} />;
  }
}

/** "9 + 2" with 2 split into 1 and 1 under it, as in the textbook; the ring shows which two numbers make ten. */
function SplitSum({ a, b, ring }: { a: number; b: number; ring: boolean }) {
  const k = 10 - a;
  return (
    <svg className="split-sum" viewBox="0 0 220 124" role="img" aria-label={`${a} + ${b}, ${b} = ${k} + ${b - k}${ring ? `, ${a} + ${k} = 10` : ""}`}>
      {ring && <ellipse cx="86" cy="60" rx="62" ry="23" transform="rotate(53 86 60)" />}
      <line x1="142" y1="44" x2="122" y2="74" />
      <line x1="158" y1="44" x2="178" y2="74" />
      <text x="60" y="37" className="one">{a}</text>
      <text x="105" y="36">+</text>
      <text x="150" y="37" className="two">{b}</text>
      <text x="112" y="104" className="two">{k}</text>
      <text x="188" y="104" className="two">{b - k}</text>
      {ring && <text x="36" y="104">10</text>}
    </svg>
  );
}

function TenFrames({ a, b, move, bond }: { a: number; b: number; move: number; bond?: "split" | "ten" }) {
  // First frame: a dots plus the moved ones. Second frame: what is left of b.
  const first = Array.from({ length: 10 }, (_, i) => (i < a ? "dot" : i < a + move ? "dot moved" : ""));
  const second = Array.from({ length: 10 }, (_, i) => (i < b - move ? "dot two" : i < b ? "ghost" : ""));
  return (
    <div className="vis vis-frames" aria-label={`${a} + ${b}`}>
      {bond && <SplitSum a={a} b={b} ring={bond === "ten"} />}
      {[first, second].map((cells, f) => (
        <div key={f} className="tenframe">
          {cells.map((c, i) => (
            <span key={i} className="cell">
              {c && <i className={c} style={{ "--i": f * 10 + i } as React.CSSProperties} />}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Blocks({ row }: { row: BlockRow }) {
  const crossT = row.crossTens ?? 0;
  const crossO = row.crossOnes ?? 0;
  const fromTen = row.fromTen ?? 0;
  const cubes = (from: number, to: number) =>
    Array.from({ length: Math.max(to - from, 0) }, (_, j) => {
      const i = from + j;
      const cls = `cube${i >= row.ones - fromTen ? " from-ten" : ""}${i >= row.ones - crossO ? " crossed" : ""}`;
      return <span key={i} className={cls} />;
    });
  return (
    <div className="block-row">
      {row.label && <b className="block-label">{row.label}</b>}
      <div className="block-items">
        {Array.from({ length: row.tens }, (_, i) => (
          <span key={`t${i}`} className={`rod${i >= row.tens - crossT ? " crossed" : ""}`} />
        ))}
        {row.ringTen ? (
          <>
            <span className="ones ring">{cubes(0, Math.min(10, row.ones))}</span>
            <span className="ones">{cubes(10, row.ones)}</span>
          </>
        ) : (
          <span className="ones">{cubes(0, row.ones)}</span>
        )}
      </div>
    </div>
  );
}

function Column({ a, b, op, result, carry, marks }: { a: number; b: number; op: string; result?: string; carry?: string; marks?: string }) {
  const width = Math.max(`${a}`.length, `${b}`.length, result?.length ?? 0);
  const pad = (s: string) => s.padStart(width, " ").split("");
  const top = pad(`${a}`);
  return (
    <div className="vis vis-column" role="img" aria-label={`${a} ${op} ${b}`}>
      <div className={`col-grid${width >= 5 ? " col-long" : ""}`} style={{ gridTemplateColumns: `1.2em repeat(${width}, 1.2em)` }}>
        {/* carry / borrow line */}
        <span />
        {pad("").map((_, i) => (
          <span key={`c${i}`} className="col-carry">
            {marks ? marks[i]?.trim() : carry && i === width - 2 ? carry : ""}
          </span>
        ))}
        <span />
        {top.map((d, i) => (
          <span key={`a${i}`} className={op === "−" && carry && i === width - 2 ? "struck" : ""}>
            {d.trim()}
          </span>
        ))}
        <span>{op}</span>
        {pad(`${b}`).map((d, i) => (
          <span key={`b${i}`}>{d.trim()}</span>
        ))}
        <span className="col-line" style={{ gridColumn: `1 / span ${width + 1}` }} />
        <span />
        {pad(result ?? "?".repeat(width)).map((d, i) => (
          <span key={`r${i}`} className={d === "?" ? "col-box" : ""}>
            {d === "?" ? "" : d.trim()}
          </span>
        ))}
      </div>
    </div>
  );
}

function Objects({ emoji, counts, crossed }: { emoji: string; counts: number[]; crossed: number }) {
  const total = counts.reduce((x, y) => x + y, 0);
  let k = 0;
  return (
    <div className="vis vis-objects">
      {counts.map((n, g) => (
        <div key={g} className="obj-group">
          {Array.from({ length: n }, (_, i) => {
            const idx = k++;
            return (
              <span key={i} className={idx >= total - crossed ? "obj crossed" : "obj"} style={{ "--i": idx } as React.CSSProperties}>
                {emoji}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const orAsk = (n: number | null) => (n === null ? "?" : fmt(n));

/** The whole on top, its parts below. */
function Bond({ whole, parts }: { whole: number | null; parts: (number | null)[] }) {
  const width = Math.max(260, parts.length * 86);
  const mid = width / 2;
  const gap = parts.length > 2 ? 84 : 110;
  const xs = parts.map((_, i) => mid + (i - (parts.length - 1) / 2) * gap);
  // "10 000" must fit into its circle.
  const size = (n: number | null) => ({ fontSize: orAsk(n).length > 5 ? 17 : orAsk(n).length > 3 ? 20 : undefined });
  return (
    <div className="vis vis-bond">
      <svg viewBox={`0 0 ${width} 150`} role="img" aria-label={`${orAsk(whole)} = ${parts.map(orAsk).join(" + ")}`}>
        {xs.map((x, i) => (
          <line key={i} x1={mid} y1="40" x2={x} y2="112" />
        ))}
        {[{ x: mid, y: 36, n: whole }, ...parts.map((n, i) => ({ x: xs[i], y: 112, n }))].map((c, i) => (
          <g key={i} className={c.n === null ? "ask" : i === 0 ? "whole" : "part"}>
            <circle cx={c.x} cy={c.y} r="32" />
            <text x={c.x} y={c.y + 9} style={size(c.n)}>
              {orAsk(c.n)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const PLACE_HEADS: Record<Lang, string[]> = {
  uz: ["birl.", "o‘nl.", "yuzl.", "ming", "o‘n ming"],
  ru: ["ед.", "дес.", "сот.", "тыс.", "дес. тыс."],
  en: ["ones", "tens", "hund.", "thou.", "ten th."],
};

/** Place-value discs: as many in a column as its digit says. */
function Places({ n, digits, lang }: { n: number; digits?: boolean; lang: Lang }) {
  const ds = String(n).split("").map(Number);
  return (
    <div className="vis">
      <div className="places" style={{ gridTemplateColumns: `repeat(${ds.length}, minmax(0, 1fr))` }}>
        {ds.map((_, i) => (
          <span key={`h${i}`} className="place-head">
            {PLACE_HEADS[lang][ds.length - 1 - i]}
          </span>
        ))}
        {ds.map((d, i) => (
          <span key={`d${i}`} className={`place-discs p${ds.length - 1 - i}`}>
            {Array.from({ length: d }, (_, k) => (
              <i key={k} />
            ))}
          </span>
        ))}
        {digits &&
          ds.map((d, i) => (
            <b key={`n${i}`} className="place-digit">
              {d}
            </b>
          ))}
      </div>
    </div>
  );
}

function Seq({ items, gap }: { items: (number | null)[]; gap?: string }) {
  return (
    <div className="vis vis-seq">
      {items.map((n, i) => (
        <span key={i} className="seq-item">
          {gap && i > 0 && <small>{gap}</small>}
          <b className={n === null ? "ask" : undefined}>{orAsk(n)}</b>
        </span>
      ))}
    </div>
  );
}

function Strips({ rows, total }: { rows: { parts: number; shaded: number; label?: string }[]; total?: string }) {
  const labels = rows.some((r) => r.label);
  return (
    <div className="vis vis-strips">
      {total && <div className="brace">{total}</div>}
      {rows.map((r, i) => (
        <div key={i} className="strip-row">
          {labels && (
            <b className="strip-label">
              <MathText>{r.label ?? ""}</MathText>
            </b>
          )}
          <span className="strip">
            {Array.from({ length: r.parts }, (_, k) => (
              <i key={k} className={k < r.shaded ? "on" : undefined} />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function NumberLine({ from, to, mark, ends, text }: { from: number; to: number; mark: number; ends?: boolean; text?: string[] }) {
  const [a, m, b] = text ?? [from, mark, to].map(fmt);
  const x = (n: number) => 40 + ((n - from) / (to - from)) * 220;
  // The number over the mark stays inside the picture.
  const label = Math.min(Math.max(x(mark), 44), 256);
  return (
    <div className="vis vis-line">
      <svg viewBox="0 0 300 96" role="img" aria-label={`${ends ? a : "?"} … ${m} … ${ends ? b : "?"}`}>
        <line x1="24" y1="54" x2="276" y2="54" />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={40 + i * 22} x2={40 + i * 22} y1={i % 5 === 0 ? 42 : 48} y2={i % 5 === 0 ? 66 : 60} />
        ))}
        <circle cx={x(mark)} cy="54" r="7" />
        <text x={label} y="28" className="mark">
          {m}
        </text>
        <text x="42" y="88">{ends ? a : "?"}</text>
        <text x="258" y="88">{ends ? b : "?"}</text>
      </svg>
    </div>
  );
}
