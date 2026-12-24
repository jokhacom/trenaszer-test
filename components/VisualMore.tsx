// Pictures for measuring, shapes, graphs and decimals. Each draws only what
// the task says; none of them writes the answer.

import { Fragment } from "react";
import type { Lang, ShapeKind, Visual } from "@/lib/types";
import { fmt } from "@/lib/words";
import MathText from "./MathText";

type Of<K extends Visual["kind"]> = Extract<Visual, { kind: K }>;

const COLORS = ["var(--accent)", "var(--sand)", "var(--turq)", "var(--terracotta)"];
/** A point on a circle; 0° is up, clockwise. */
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))];
};
// The same digits on the server and in the browser.
const round = (n: number) => Math.round(n * 100) / 100;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Queue({ items, from, mark }: Omit<Of<"queue">, "kind">) {
  return (
    <div className="vis vis-queue">
      <div className={`queue-arrow ${from}`} aria-hidden="true">
        {from === "left" ? "→" : "←"}
      </div>
      <div className="queue-items">
        {items.map((e, i) => (
          <span key={i} className={i === mark ? "on" : undefined}>
            {e}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Money({ items, coins }: Omit<Of<"money">, "kind">) {
  return (
    <div className="vis vis-money">
      {items.map((x, i) => (
        <span key={i} className={coins ? "coin" : "note"}>
          {x}
        </span>
      ))}
    </div>
  );
}

const CM: Record<Lang, string> = { uz: "sm", ru: "см", en: "cm" };

export function Ruler({ from, to, max, lang }: Omit<Of<"ruler">, "kind"> & { lang: Lang }) {
  const x = (n: number) => 14 + n * 20;
  const tip = x(to) - 16;
  return (
    <div className="vis vis-svg">
      <svg viewBox={`0 0 ${x(max) + 14} 104`} role="img" aria-label={CM[lang]}>
        <path d={`M${x(from)} 12H${tip}V36H${x(from)}Z`} fill="var(--sand)" stroke="var(--ink)" strokeWidth="2" />
        <path d={`M${tip} 12L${x(to)} 24L${tip} 36Z`} fill="var(--terracotta)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
        {[from, to].map((n) => (
          <line key={n} x1={x(n)} y1="24" x2={x(n)} y2="52" className="guide" />
        ))}
        <rect x="2" y="50" width={x(max) + 10} height="50" rx="6" fill="#fff" stroke="var(--ink)" strokeWidth="2" />
        {range(max + 1).map((n) => (
          <g key={n}>
            <line x1={x(n)} y1="50" x2={x(n)} y2="66" stroke="var(--ink)" strokeWidth="2" />
            <text x={x(n)} y="84" fontSize="14">
              {n}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const G: Record<Lang, string> = { uz: "g", ru: "г", en: "g" };
const ML: Record<Lang, string> = { uz: "ml", ru: "мл", en: "ml" };

export function GaugePicture({ shape, max, major, minor, value, lang }: Omit<Of<"gauge">, "kind"> & { lang: Lang }) {
  const marks = range(max / minor + 1).map((i) => i * minor);
  if (shape === "jug") {
    const y = (n: number) => 206 - (n / max) * 180;
    return (
      <div className="vis vis-svg small">
        <svg viewBox="0 0 220 220" role="img" aria-label={ML[lang]}>
          <rect x="72" y={y(value)} width="116" height={206 - y(value)} fill="#a9cdf2" />
          <path d="M70 12V200Q70 208 78 208H182Q190 208 190 200V12" fill="none" stroke="var(--ink)" strokeWidth="4" />
          {marks.slice(1).map((n) => (
            <line key={n} x1="72" x2={n % major ? 90 : 106} y1={y(n)} y2={y(n)} stroke="var(--ink)" strokeWidth={n % major ? 1.5 : 3} />
          ))}
          {marks.filter((n) => n && n % major === 0).map((n) => (
            <text key={n} x="62" y={y(n) + 5} fontSize="16" textAnchor="end">
              {fmt(n)}
            </text>
          ))}
          <text x="172" y="28" fontSize="16">
            {ML[lang]}
          </text>
        </svg>
      </div>
    );
  }
  // The scale goes almost all the way round; a gap at the bottom keeps 0 and the end apart.
  const deg = (n: number) => -150 + (n / max) * 300;
  const [hx, hy] = polar(120, 120, 84, deg(value));
  return (
    <div className="vis vis-svg small">
      <svg viewBox="0 0 240 232" role="img" aria-label={G[lang]}>
        <circle cx="120" cy="120" r="108" fill="#fff" stroke="var(--ink)" strokeWidth="4" />
        {marks.map((n) => {
          const [x1, y1] = polar(120, 120, 102, deg(n));
          const [x2, y2] = polar(120, 120, n % major ? 94 : 86, deg(n));
          return <line key={n} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth={n % major ? 1.5 : 3} />;
        })}
        <line x1="120" y1="120" x2={hx} y2={hy} stroke="var(--terracotta)" strokeWidth="4" strokeLinecap="round" />
        {marks.filter((n) => n % major === 0).map((n) => {
          const [x, y] = polar(120, 120, 68, deg(n));
          return (
            <text key={n} x={x} y={y + 5} fontSize="14" className="halo">
              {n}
            </text>
          );
        })}
        <circle cx="120" cy="120" r="7" fill="var(--terracotta)" />
        <text x="120" y="206" fontSize="18">
          {G[lang]}
        </text>
      </svg>
    </div>
  );
}

function Clock({ h, m }: { h: number; m: number }) {
  const [hx, hy] = polar(100, 100, 44, (h % 12) * 30 + m / 2);
  const [mx, my] = polar(100, 100, 82, m * 6);
  return (
    <svg viewBox="0 0 200 200" role="img" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="var(--ink)" strokeWidth="4" />
      {range(60).map((i) => {
        const [x1, y1] = polar(100, 100, 92, i * 6);
        const [x2, y2] = polar(100, 100, i % 5 ? 87 : 83, i * 6);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth={i % 5 ? 1 : 2.5} />;
      })}
      <line x1="100" y1="100" x2={hx} y2={hy} stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
      <line x1="100" y1="100" x2={mx} y2={my} stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
      {range(12).map((i) => {
        const [x, y] = polar(100, 100, 71, (i + 1) * 30);
        return (
          <text key={i} x={x} y={y + 6} fontSize="17">
            {i + 1}
          </text>
        );
      })}
      <circle cx="100" cy="100" r="6" fill="var(--ink)" />
    </svg>
  );
}

export function Clocks({ times }: { times: { h: number; m: number }[] }) {
  return (
    <div className="vis vis-clocks">
      {times.map((x, i) => (
        <Fragment key={i}>
          {i > 0 && <b aria-hidden="true">→</b>}
          <Clock {...x} />
        </Fragment>
      ))}
    </div>
  );
}

const regular = (n: number, turn = 0) => range(n).map((i) => polar(30, 30, 25, (i * 360) / n + turn).join(",")).join(" ");

const SHAPE_COLOR: Record<ShapeKind, string> = {
  circle: "#a9cdf2",
  halfCircle: "#c9e8c3",
  triangle: "var(--sand)",
  square: "var(--lilac)",
  pentagon: "#c9e8c3",
  hexagon: "#f2c3d2",
  cube: "var(--lilac)",
  cylinder: "#a9cdf2",
  cone: "var(--sand)",
  sphere: "#f2c3d2",
};

function Shape({ kind }: { kind: ShapeKind }) {
  switch (kind) {
    case "circle":
      return <circle cx="30" cy="30" r="24" />;
    case "halfCircle":
      return <path d="M5 42A25 25 0 0 1 55 42Z" />;
    case "triangle":
      return <polygon points="30,6 56,52 4,52" />;
    case "square":
      return <rect x="9" y="9" width="42" height="42" />;
    case "pentagon":
      return <polygon points={regular(5)} />;
    case "hexagon":
      return <polygon points={regular(6, 30)} />;
    case "cube":
      return (
        <>
          <path d="M7 20L20 7H53V40L40 53H7Z" />
          <path d="M7 20H40V53M40 20L53 7" fill="none" />
        </>
      );
    case "cylinder":
      return <path d="M10 13V47A20 7 0 0 0 50 47V13A20 7 0 0 0 10 13A20 7 0 0 0 50 13" />;
    case "cone":
      return <path d="M30 5L8 46A22 8 0 0 0 52 46Z" />;
    case "sphere":
      return (
        <>
          <circle cx="30" cy="30" r="24" />
          <path d="M6 30A24 8 0 0 0 54 30" fill="none" />
        </>
      );
  }
}

const SOLID: ShapeKind[] = ["cube", "cylinder", "cone", "sphere"];

export function Shapes({ items, mark, row }: Omit<Of<"shapes">, "kind">) {
  return (
    <div className={`vis vis-shapes${row ? " row" : ""}`}>
      {items.map((s, i) => {
        // Flat shapes in a mix are turned and of two sizes: a turned triangle is still a triangle.
        const loose = !row && s !== null && !SOLID.includes(s);
        return (
          <span key={i} className={`${mark?.includes(i) ? "on" : ""}${s === null ? " ask" : ""}`}>
            {s === null ? (
              "?"
            ) : (
              <svg viewBox="0 0 60 60" style={{ transform: loose ? `rotate(${(i * 47) % 360}deg) scale(${i % 3 ? 0.92 : 0.7})` : undefined }} fill={SHAPE_COLOR[s]} stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true">
                <Shape kind={s} />
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function Figure({ points, grid, sides, cuts, right, parallel }: Omit<Of<"figure">, "kind">) {
  const w = Math.max(...points.map((q) => q[0]));
  const h = Math.max(...points.map((q) => q[1]));
  const u = Math.min(30, 270 / Math.max(w, 6), 200 / Math.max(h, 1));
  const pad = sides ? 38 : 14;
  const at = ([x, y]: [number, number]): [number, number] => [round(pad + x * u), round(pad + y * u)];
  const pts = points.map(at);
  const n = pts.length;
  // Sides parallel to each other share a colour.
  const vec = range(n).map((i) => [points[(i + 1) % n][0] - points[i][0], points[(i + 1) % n][1] - points[i][1]]);
  const twins = range(n).map((i) => range(n).filter((j) => vec[i][0] * vec[j][1] === vec[i][1] * vec[j][0]));
  const groups = [...new Set(twins.filter((g) => g.length > 1).map((g) => g[0]))];
  return (
    <div className="vis vis-svg figure">
      <svg viewBox={`0 0 ${round(w * u + pad * 2)} ${round(h * u + pad * 2)}`} style={{ maxWidth: round(w * u + pad * 2) }} role="img" aria-hidden="true">
        <polygon points={pts.map((q) => q.join(",")).join(" ")} fill="#e3d9fa" />
        {grid && (
          <g stroke="#b9aed6" strokeWidth="1">
            {range(w + 1).map((i) => (
              <line key={`x${i}`} x1={pad + i * u} x2={pad + i * u} y1={pad} y2={pad + h * u} />
            ))}
            {range(h + 1).map((i) => (
              <line key={`y${i}`} y1={pad + i * u} y2={pad + i * u} x1={pad} x2={pad + w * u} />
            ))}
          </g>
        )}
        {right &&
          range(n).map((i) => {
            const a = vec[i];
            const b = vec[(i + n - 1) % n];
            if (a[0] * b[0] + a[1] * b[1] !== 0) return null;
            const len = (v: number[]) => Math.hypot(v[0], v[1]) / 12;
            const [x, y] = pts[i];
            const p = [x + a[0] / len(a), y + a[1] / len(a)];
            const q = [x - b[0] / len(b), y - b[1] / len(b)];
            return <path key={i} d={`M${round(p[0])} ${round(p[1])}L${round(p[0] + q[0] - x)} ${round(p[1] + q[1] - y)}L${round(q[0])} ${round(q[1])}`} fill="none" stroke="var(--terracotta)" strokeWidth="3" />;
          })}
        {range(n).map((i) => {
          const g = parallel && twins[i].length > 1 ? groups.indexOf(twins[i][0]) : -1;
          const [a, b] = [pts[i], pts[(i + 1) % n]];
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={g >= 0 ? ["var(--terracotta)", "var(--blue)", "var(--green)"][g] : "var(--ink)"} strokeWidth={g >= 0 ? 6 : 3.5} strokeLinecap="round" />;
        })}
        {cuts?.map(([a, b], i) => {
          const [p, q] = [at(a), at(b)];
          return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--terracotta)" strokeWidth="3" strokeDasharray="7 6" />;
        })}
        {sides?.map((s, i) => {
          if (!s) return null;
          const [a, b] = [pts[i], pts[(i + 1) % n]];
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          // Points go clockwise, so the outside is on the left of a side.
          const x = (a[0] + b[0]) / 2 + ((b[1] - a[1]) / len) * 19;
          const y = (a[1] + b[1]) / 2 - ((b[0] - a[0]) / len) * 19;
          return (
            <text key={i} x={round(x)} y={round(y) + 6} fontSize="19">
              {s}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function Angle({ deg }: { deg: number }) {
  // Protractor degrees run from the right, against the clock.
  const p = (r: number, a: number) => polar(150, 150, r, 90 - a);
  const [x, y] = p(138, deg);
  const [ax, ay] = p(36, deg);
  return (
    <div className="vis vis-svg">
      <svg viewBox="0 0 300 166" role="img" aria-hidden="true">
        <path d="M30 150A120 120 0 0 1 270 150Z" fill="#fff" stroke="var(--ink)" strokeWidth="2.5" />
        {range(37).map((i) => {
          const a = i * 5;
          const [x1, y1] = p(120, a);
          const [x2, y2] = p(a % 30 === 0 ? 104 : a % 10 === 0 ? 109 : 113, a);
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth={a % 30 === 0 ? 2.5 : 1.2} />;
        })}
        {range(7).map((i) => {
          const [tx, ty] = p(90, i * 30);
          return (
            <text key={i} x={tx} y={i % 6 === 0 ? 144 : ty + 5} fontSize="13">
              {i * 30}
            </text>
          );
        })}
        <path d={`M186 150A36 36 0 0 0 ${ax} ${ay}`} fill="none" stroke="var(--terracotta)" strokeWidth="4" />
        <line x1="150" y1="150" x2="288" y2="150" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
        <line x1="150" y1="150" x2={x} y2={y} stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function Cells({ cols, rows, on, added }: Omit<Of<"cells">, "kind">) {
  const u = 34;
  const cell = ([x, y]: [number, number], fill: string) => <rect key={`${x}-${y}`} x={4 + x * u} y={8 + y * u} width={u} height={u} fill={fill} />;
  return (
    <div className="vis vis-svg small">
      <svg viewBox={`0 0 ${cols * u + 8} ${rows * u + 16}`} role="img" aria-hidden="true">
        <rect x="4" y="8" width={cols * u} height={rows * u} fill="#fff" />
        {on.map((c) => cell(c, "var(--violet)"))}
        {added?.map((c) => cell(c, "var(--sand)"))}
        <g stroke="#b9aed6" strokeWidth="1.5">
          {range(cols + 1).map((i) => (
            <line key={`x${i}`} x1={4 + i * u} x2={4 + i * u} y1="8" y2={8 + rows * u} />
          ))}
          {range(rows + 1).map((i) => (
            <line key={`y${i}`} y1={8 + i * u} y2={8 + i * u} x1="4" x2={4 + cols * u} />
          ))}
        </g>
        <line x1={4 + (cols / 2) * u} x2={4 + (cols / 2) * u} y1="1" y2={rows * u + 15} stroke="var(--terracotta)" strokeWidth="4" strokeDasharray="9 5" />
      </svg>
    </div>
  );
}

export function Net({ cells }: { cells: Of<"net">["cells"] }) {
  const u = 50;
  const w = Math.max(...cells.map((c) => c.at[0])) + 1;
  const h = Math.max(...cells.map((c) => c.at[1])) + 1;
  return (
    <div className="vis vis-svg figure">
      <svg viewBox={`0 0 ${w * u + 6} ${h * u + 6}`} style={{ maxWidth: w * u + 6 }} role="img" aria-hidden="true">
        {cells.map(({ at: [x, y], n, mark }) => (
          <g key={n}>
            <rect x={3 + x * u} y={3 + y * u} width={u} height={u} fill={mark ? "var(--sand)" : "#fff"} stroke="var(--ink)" strokeWidth="2.5" />
            <text x={3 + (x + 0.5) * u} y={3 + (y + 0.5) * u + 8} fontSize="23">
              {n}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Picto({ emoji, each, rows }: Omit<Of<"picto">, "kind">) {
  return (
    <div className="vis vis-picto">
      {rows.map((r, i) => (
        <div key={i} className="picto-row">
          <b>{r.label}</b>
          <span>
            {range(r.n).map((k) => (
              <i key={k}>{emoji}</i>
            ))}
          </span>
        </div>
      ))}
      {each > 1 && (
        <div className="picto-key">
          {emoji} = {each}
        </div>
      )}
    </div>
  );
}

export function Chart({ type, labels, values, step, mark }: Omit<Of<"chart">, "kind">) {
  const steps = Math.ceil(Math.max(...values) / step) + (type === "line" ? 0 : 1);
  const [left, top, w, h] = [40, 10, 252, 168];
  const y = (v: number) => round(top + h - (v / (steps * step)) * h);
  const x = (i: number) => round(left + ((i + 0.5) * w) / labels.length);
  return (
    <div className="vis vis-svg">
      <svg viewBox="0 0 300 206" role="img" aria-hidden="true">
        {range(steps + 1).map((i) => (
          <g key={i}>
            <line x1={left} x2={left + w} y1={y(i * step)} y2={y(i * step)} stroke="#cfc6e6" strokeWidth="1" />
            <text x={left - 6} y={y(i * step) + 5} fontSize="13" textAnchor="end">
              {i * step}
            </text>
          </g>
        ))}
        {type === "bar" ? (
          values.map((v, i) => <rect key={i} x={x(i) - 15} y={y(v)} width="30" height={top + h - y(v)} fill={mark?.includes(i) ? "var(--sand)" : "var(--violet)"} stroke="var(--ink)" strokeWidth="1.5" />)
        ) : (
          <>
            {/* Dotted lines down to the weeks help to read a point. */}
            {values.map((v, i) => (
              <line key={`v${i}`} x1={x(i)} x2={x(i)} y1={y(v)} y2={top + h} stroke="#cfc6e6" strokeDasharray="3 4" />
            ))}
            <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinejoin="round" />
            {values.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r={mark?.includes(i) ? 8 : 6} fill={mark?.includes(i) ? "var(--sand)" : "var(--accent)"} stroke="var(--ink)" strokeWidth="1.5" />
            ))}
          </>
        )}
        <path d={`M${left} ${top}V${top + h}H${left + w}`} fill="none" stroke="var(--ink)" strokeWidth="2.5" />
        {labels.map((s, i) => (
          <text key={i} x={x(i)} y={top + h + 19} fontSize="15">
            {s}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="vis vis-table">
      <table>
        <thead>
          <tr>
            {head.map((s, i) => (
              <th key={i}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((s, j) => (j === 0 ? <th key={j}>{s}</th> : <td key={j} className={s === "?" ? "ask" : undefined}>{s}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pie({ parts, mark }: Omit<Of<"pie">, "kind">) {
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((s, q) => s + q.a / q.b, 0) * 360);
  return (
    <div className="vis vis-pie">
      <svg viewBox="0 0 160 160" role="img" aria-hidden="true">
        {parts.map((q, i) => {
          const size = (q.a / q.b) * 360;
          const [x1, y1] = polar(80, 80, 76, starts[i]);
          const [x2, y2] = polar(80, 80, 76, starts[i] + size);
          return <path key={i} d={`M80 80L${x1} ${y1}A76 76 0 ${size > 180 ? 1 : 0} 1 ${x2} ${y2}Z`} fill={COLORS[i]} stroke="#fff" strokeWidth={mark === i ? 6 : 3} opacity={mark === undefined || mark === i ? 1 : 0.45} />;
        })}
      </svg>
      <div className="pie-key">
        {parts.map((q, i) => (
          <div key={i}>
            <i style={{ background: COLORS[i] }} />
            <MathText>{`${q.a}/${q.b}`}</MathText>
            <span>{q.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Whole squares, then the started one: full columns are tenths, single cells hundredths. */
export function Hundreds({ rows }: { rows: number[] }) {
  const small = rows.reduce((n, x) => n + Math.ceil(x / 100), 0) > 4;
  return (
    <div className={`vis vis-hundred${small ? " many" : ""}`}>
      {rows.map((n, i) => (
        <div key={i} className="hundred-row">
          {range(Math.max(1, Math.ceil(n / 100))).map((k) => {
            const on = Math.min(100, n - k * 100);
            const tens = Math.floor(on / 10);
            return (
              <svg key={k} viewBox="0 0 102 102" aria-hidden="true">
                <rect x="1" y="1" width="100" height="100" fill="#fff" />
                <rect x="1" y="1" width={tens * 10} height="100" fill={on === 100 ? "var(--violet)" : "var(--lilac)"} />
                {on % 10 > 0 && <rect x={1 + tens * 10} y="1" width="10" height={(on % 10) * 10} fill="var(--sand)" />}
                <path d={range(9).map((j) => `M${11 + j * 10} 1V101M1 ${11 + j * 10}H101`).join("")} stroke="rgb(42 26 85 / 0.28)" strokeWidth="0.8" />
                <rect x="1" y="1" width="100" height="100" fill="none" stroke="var(--ink)" strokeWidth="2" />
              </svg>
            );
          })}
        </div>
      ))}
    </div>
  );
}
