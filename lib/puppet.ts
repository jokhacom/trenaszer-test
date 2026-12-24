// Mirodil as a paper puppet. The head and the body are pieces of the family's
// own drawing (public/mirodil/, cut by scripts/mirodil/parts.py); the moving arm and the face
// are drawn over them, so they stay smooth and sharp at any size.
// The movements follow the family's own animations.
// Coordinates are those of the 1254x1254 drawing.

import { BOX } from "./puppet-box";

type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];
/** Angles of the arm in degrees, the rest mostly from 0 to 1. */
export type Pose = Record<string, number>;
export type Parts = Record<"head" | "body" | "front" | "body2" | "front2", HTMLImageElement>;

const PART = { x: 330, y: 30, w: 600, h: 1130 };
const INK = "#010101", SKIN = "#fec9a2", RAD = Math.PI / 180, SEAM = 965;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const REST: Pose = { up: 115.7, fore: 98.8, hand: 0, tilt: 0, breath: 0, sway: 0, smile: 0, blink: 0, brow: 0, open: 0, twist: 0, reach: 0, fist: 0, over: 0, look: 0, gaze: 0, lift: 0, crouch: 0, tuck: 0, joy: 0, both: 0, nod: 0, thumbs: 0 };

// Smooth value through [time, value] keys (monotone at the turning points).
function track(keys: number[][], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const k = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return lerp(keys[i - 1][1], keys[i][1], ease(k));
  }
  return keys[keys.length - 1][1];
}
const blinkAt = (t: number, at: number) => { const d = Math.abs(t - at) / 0.1; return d < 1 ? 1 - d * d * d : 0; };

const IDLE = 6;
export function idle(t: number): Pose {
  t %= IDLE;
  // From the family's GIF: the head tilts, comes back, two blinks; then a calm pause.
  const w = (2 * Math.PI) / IDLE, breath = (1 - Math.cos(2 * w * t)) / 2;
  return { ...REST, breath, tilt: track([[0.3, 0], [1.25, 4.2], [1.7, 4], [2.6, 0], [3.9, -0.9], [5.4, 0]], t), sway: 0.005 * Math.sin(w * t),
    up: REST.up + 1.5 * breath, brow: track([[0.4, 0], [1.2, 0.5], [1.8, 0.4], [2.5, 0]], t), blink: Math.max(blinkAt(t, 2.15), blinkAt(t, 2.62)) };
}
// The poses and the rhythm of the wave: three swings, from the family's own GIF.
export const WAVE = 3.4;
const UP = [[0, 115.7], [0.18, 112], [0.62, 200], [0.78, 195], [1.08, 176], [1.38, 196], [1.68, 177], [1.98, 196], [2.28, 180], [2.42, 176], [2.86, 113], [3.06, 117], [3.25, 115.7]];
const FORE = [[0, 98.8], [0.2, 96], [0.66, 232], [0.86, 228], [1.16, 172], [1.46, 230], [1.76, 173], [2.06, 228], [2.42, 178], [2.92, 95], [3.12, 101], [3.3, 98.8]];
export function wave(t: number): Pose {
  t %= WAVE;
  const f = track(FORE, t), late = track(FORE, t - 0.07);
  return { ...REST, up: track(UP, t), fore: f, twist: (late - f) * 0.45, hand: track([[0.15, 0], [0.5, 1], [2.45, 1], [2.85, 0]], t),
    open: track([[0.22, 0], [0.5, 1], [2.35, 1], [2.75, 0]], t), brow: track([[0.15, 0], [0.45, 1], [2.3, 1], [2.8, 0]], t),
    tilt: track([[0, 0], [0.2, 1.2], [0.7, -4], [1.16, -2], [1.46, -4.2], [1.76, -2], [2.06, -4], [2.8, 0.8], [3.2, 0]], t),
    sway: track([[0, 0], [0.2, -0.008], [0.7, 0.022], [2.1, 0.02], [2.8, -0.006], [3.2, 0]], t),
    breath: track([[0, 0], [0.18, -0.9], [0.6, 1.6], [0.9, 0.8], [2.2, 1], [2.85, -0.5], [3.2, 0]], t), blink: Math.max(blinkAt(t, 0.3), blinkAt(t, 2.62)) };
}

// The hand goes up to the chin once; then only the thinking pose goes on, as long as the wait lasts.
export const THINK_IN = 1.1, THINK_LOOP = 5;
export function think(t: number): Pose {
  const w = (2 * Math.PI) / THINK_LOOP, q = Math.max(0, t - THINK_IN), l = q % THINK_LOOP, on = ease(q / 0.8), slow = Math.sin(w * q) * on;
  return { ...REST, up: track([[0, 115.7], [0.3, 139], [0.7, 131], [0.95, 126], [1.1, 127.5]], t) + 0.8 * slow, fore: track([[0, 98.8], [0.28, 112], [0.8, -36], [0.98, -30], [1.1, -32]], t) + 1.2 * slow,
    reach: track([[0.3, 0], [0.8, 44]], t), fist: track([[0.25, 0], [0.6, 1]], t), over: t > 0.42 ? 1 : 0,
    tilt: track([[0, 0], [0.2, -1], [0.9, 9.5], [1.1, 8.5]], t) + 1.1 * slow, breath: ((1 - Math.cos(2 * w * q)) / 2) * on, sway: 0.004 * slow + track([[0.3, 0], [1, -0.008]], t),
    look: track([[0.6, 0], [1, 1]], t), gaze: 3 * Math.sin(w * q + 1) * on, brow: track([[0.5, 0], [1, 0.9]], t), blink: Math.max(blinkAt(t, 0.55), blinkAt(l, 2.1), blinkAt(l, 4.4)) };
}

// A crouch, a jump with both arms up and eyes closed with joy, a small second hop.
export const CHEER = 2.9;
export function cheer(t: number): Pose {
  t = Math.min(t, CHEER);
  const hop = (a: number, b: number) => (t > a && t < b ? 4 * ((t - a) / (b - a)) * (1 - (t - a) / (b - a)) : 0), h1 = hop(0.42, 0.94), h2 = hop(1.14, 1.46);
  return { ...REST, both: 1, lift: 112 * h1 + 40 * h2, tuck: ease(h1 * 1.4) + 0.45 * h2,
    crouch: track([[0.05, 0], [0.28, 26], [0.42, 0], [0.94, 0], [1.03, 24], [1.14, 4], [1.46, 0], [1.54, 13], [1.74, 0]], t),
    up: track([[0.06, 115.7], [0.2, 128], [0.52, 222], [0.9, 214], [1.06, 205], [1.3, 218], [1.55, 209], [1.75, 212], [2.35, 113], [2.6, 115.7]], t),
    fore: track([[0.06, 98.8], [0.24, 118], [0.58, 232], [0.94, 222], [1.12, 206], [1.36, 230], [1.62, 212], [1.8, 216], [2.42, 95], [2.7, 98.8]], t),
    hand: track([[0.1, 0], [0.42, 1], [1.8, 1], [2.25, 0]], t), open: track([[0.15, 0], [0.42, 1], [1.8, 1], [2.2, 0]], t),
    joy: t > 0.4 && t < 1.82 ? 1 : 0, blink: Math.max(blinkAt(t, 0.4), blinkAt(t, 1.82)), brow: track([[0.1, 0], [0.4, 1.2], [1.8, 1], [2.3, 0]], t),
    tilt: track([[0, 0], [0.5, -2], [1, 2], [1.35, -2.5], [1.9, 0.5], [2.4, 0]], t), breath: track([[0, 0], [0.5, 2], [1.7, 1], [2.4, 0]], t) };
}

// Two nods, then a thumbs up held long enough for a child to notice.
export const PRAISE = 4.4;
export function praise(t: number): Pose {
  t = Math.min(t, PRAISE);
  const nod = track([[0.1, 0], [0.36, 1], [0.62, 0], [0.7, 0], [0.96, 1], [1.24, 0]], t), pump = track([[1.95, 0], [2.12, 1], [2.32, 0], [2.5, 0.7], [2.72, 0]], t);
  return { ...REST, nod, blink: Math.max(clamp(nod * 1.7 - 0.45), blinkAt(t, 2.95), blinkAt(t, 3.75)),
    up: track([[1.2, 115.7], [1.62, 146], [1.85, 141], [3.45, 141], [3.95, 114], [4.2, 115.7]], t) + 3 * pump, fore: track([[1.2, 98.8], [1.62, 172], [1.85, 164], [3.45, 164], [3.95, 96], [4.2, 98.8]], t) + 8 * pump,
    reach: track([[1.25, 0], [1.75, -88], [3.45, -88], [3.9, 0]], t), thumbs: track([[1.4, 0], [1.72, 1.12], [1.88, 1], [3.45, 1], [3.75, 0]], t),
    open: track([[1.3, 0], [1.7, 1], [3.4, 1], [3.8, 0]], t), brow: track([[1.25, 0], [1.65, 1], [3.4, 0.8], [3.9, 0]], t),
    tilt: track([[1.2, 0], [1.75, -3.6], [2.6, -3], [3.4, -3.4], [4, 0]], t), sway: track([[1.2, 0], [1.75, 0.014], [3.4, 0.012], [4, 0]], t), breath: track([[1.2, 0], [1.75, 1.2], [2.5, 0.4], [3.4, 1], [4, 0]], t) };
}

function line(c: Ctx, pts: Pt[], w: number, color?: string) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineWidth = w; c.strokeStyle = color || INK; c.lineCap = c.lineJoin = "round"; c.stroke();
}
function poly(c: Ctx, pts: Pt[], color: string) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = color; c.fill(); }

// The ikat of the sleeve, from its outer edge to the inner one, with feathered edges.
const BANDS: [number, string][] = [[-1, "#42b483"], [-0.5, "#ffe0a0"], [0.02, "#2f9d5e"], [0.16, "#cb1a30"], [0.58, "#35a873"]];
const CUFF = 0.66;
const LAYERS: [number, string][] = [[21, INK], [0, SKIN]];

function arm(c: Ctx, p: Pose) {
  const h = p.hand, S: Pt = [lerp(517, 537, h), lerp(578, 586, h)], u = p.up * RAD, f = p.fore * RAD;
  const E: Pt = [S[0] + 150 * Math.cos(u), S[1] + 150 * Math.sin(u)];
  const L = lerp(150, 124, h) + p.reach, H: Pt = [E[0] + L * Math.cos(f), E[1] + L * Math.sin(f)];
  // Centre line: straight, a round elbow, straight.
  const A: Pt = [lerp(S[0], E[0], 0.35), lerp(S[1], E[1], 0.35)], B: Pt = [lerp(E[0], H[0], 0.6), lerp(E[1], H[1], 0.6)];
  const P: Pt[] = [];
  for (let i = 0; i < 12; i++) P.push([lerp(S[0], A[0], i / 12), lerp(S[1], A[1], i / 12)]);
  for (let i = 0; i <= 28; i++) { const t = i / 28, q = 1 - t; P.push([q * q * A[0] + 2 * q * t * E[0] + t * t * B[0], q * q * A[1] + 2 * q * t * E[1] + t * t * B[1]]); }
  for (let i = 1; i <= 12; i++) P.push([lerp(B[0], H[0], i / 12), lerp(B[1], H[1], i / 12)]);
  const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = len.map((l) => l / len[len.length - 1]);
  const N = P.map((_, i): Pt => { const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, P.length - 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
  const width = (t: number) => (t < CUFF ? lerp(lerp(36, 50, h), lerp(42, 47, h), t / CUFF) : lerp(lerp(41, 38, h), lerp(31, 34, h), (t - CUFF) / (1 - CUFF)));
  const at = (i: number, v: number): Pt => [P[i][0] + N[i][0] * width(T[i]) * v, P[i][1] + N[i][1] * width(T[i]) * v];
  const cuff = T.findIndex((t) => t >= CUFF), n = P.length - 1;
  const side = (v: number, a: number, b: number) => { const r: Pt[] = []; for (let i = a; i <= b; i++) r.push(at(i, v)); return r; };

  // Hand and forearm.
  const g = f + p.twist * RAD, X: Pt = [Math.cos(g), Math.sin(g)], Y: Pt = [-X[1], X[0]];
  const loc = (x: number, y: number): Pt => [H[0] + X[0] * x + Y[0] * y, H[1] + X[1] * x + Y[1] * y];
  const fing = [-33, -11, 11, 33].map((d, i): Pt[] => { const a = d * RAD * h, r = lerp(12, [58, 66, 66, 57][i], h); return [loc(lerp(6, 20, h) * Math.cos(a), lerp([-6, -2, 2, 6][i], [-25, -9, 9, 25][i], h)), loc(r * Math.cos(a), r * Math.sin(a) + lerp(0, [-7, -3, 3, 7][i], h))]; });
  const thumb = p.fist > 0 ? [loc(-4, -10 * p.fist), loc(16, -46 * p.fist)] : [loc(-8, lerp(2, 22, h)), loc(lerp(4, 16, h), lerp(4, 62, h))];
  const palm = lerp(30, 40, Math.max(h, p.fist));
  const fore = [...side(-1, cuff, n), ...side(1, cuff, n).reverse()];
  const flesh = (grow: number, color: string) => {
    poly(c, fore, color); if (grow) line(c, [...fore, fore[0]], grow * 2, color);
    c.beginPath(); c.arc(H[0], H[1], palm + grow, 0, 7); c.fillStyle = color; c.fill();
    fing.forEach((s) => line(c, s, lerp(14, 27, h) + grow * 2, color)); line(c, thumb, lerp(14, 30, Math.max(h, p.fist)) + grow * 2, color);
  };
  flesh(20, INK); flesh(0, SKIN);
  if (h > 0.3) { c.globalAlpha = clamp((h - 0.3) / 0.4); [0, 1, 2].forEach((i) => { const m = (k: number): Pt => [(fing[i][k][0] + fing[i + 1][k][0]) / 2, (fing[i][k][1] + fing[i + 1][k][1]) / 2]; const a = m(0), b = m(1); line(c, [[lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.45)], b], 5, "#7a3d22"); }); c.globalAlpha = 1; }

  // Sleeve.
  // Hanging down, its stripes meet at the shoulder; raised, it covers the seam of the coat.
  const K = [553, 513], top = [541, 545];
  const sew = (i: number, v: number): Pt => { const q = at(i, v), k = lerp(ease(T[i] / 0.3), 1, ease(h * 1.6)); return [lerp(top[0], q[0], k), lerp(top[1], q[1], k)]; };
  const hem = (v: number) => { const e: Pt[] = []; for (let i = cuff; i >= 0; i--) e.push(sew(i, v)); return e; };
  const outer: Pt[] = []; { const b = at(5, -1), m = [lerp(K[0], b[0], 0.45) - 4, lerp(K[1], b[1], 0.4) - 5]; for (let i = 0; i <= 10; i++) { const t = i / 10, q = 1 - t; outer.push([q * q * K[0] + 2 * q * t * m[0] + t * t * b[0], q * q * K[1] + 2 * q * t * m[1] + t * t * b[1]]); } outer.push(...side(-1, 6, cuff)); }
  poly(c, [...outer, ...hem(1)], "#42b483");
  BANDS.forEach(([v, color], b) => {
    if (!b) return;
    const edge: Pt[] = []; for (let i = 0; i <= cuff; i++) { const s = len[i] / [0, 46, 34, 41, 38][b] + b * 0.37, saw = s - Math.floor(s); edge.push(sew(i, clamp((v + (saw - 0.5) * 0.13 + 1) / 2) * 2 - 1)); }
    poly(c, [...edge, ...hem(1)], color);
  });
  line(c, outer, 21);
  line(c, side(1, Math.round(lerp(15, 6, h)), cuff), 21);
  const q0 = at(cuff, -1), q1 = at(cuff, 1), d = [P[cuff][0] - N[cuff][1] * 14, P[cuff][1] + N[cuff][0] * 14];
  c.beginPath(); c.moveTo(...q0); c.quadraticCurveTo(d[0], d[1], ...q1); c.lineWidth = lerp(12, 17, h); c.strokeStyle = INK; c.stroke();
  if (p.thumbs > 0) { // the fist faces us, the thumb points straight up
    const g = p.thumbs, k = lerp(0.72, 1, g), z = (x: number, y: number): Pt => [H[0] + x * k, H[1] + y * k], fist = [z(-13, -13), z(16, -13), z(18, 15), z(-12, 17)];
    LAYERS.forEach(([o, color]) => { line(c, [z(6, -18), z(10, lerp(-18, -74, g))], 31 * k + 2 * o, color); line(c, [...fist, fist[0]], 62 * k + 2 * o, color); });
    c.globalAlpha = clamp(g * 2 - 1); [-14, 5, 24].forEach((y, i) => line(c, [z(20 - i, y), z(41 - 2 * i, y + 1)], 5, "#7a3d22")); line(c, [z(-14, -36), z(-2, -33)], 5, "#7a3d22"); c.globalAlpha = 1;
  }
}

// The arm bent in front of the chest: the upper sleeve below, the forearm over it.
function folded(c: Ctx, p: Pose) {
  const S: Pt = [535, 580], u = p.up * RAD, f = p.fore * RAD, E: Pt = [517 + 150 * Math.cos(u), 578 + 150 * Math.sin(u)];
  const X: Pt = [Math.cos(f), Math.sin(f)], Y: Pt = [-X[1], X[0]], L = 150 + p.reach, loc = (x: number, y: number): Pt => [E[0] + X[0] * x + Y[0] * y, E[1] + X[1] * x + Y[1] * y];
  // Upper sleeve, from the collar to the elbow.
  const ux = Math.cos(u), uy = Math.sin(u), n = [uy, -ux], K: Pt = [553, 513], w = 46, a: Pt = [E[0] - n[0] * w, E[1] - n[1] * w], b: Pt = [E[0] + n[0] * w, E[1] + n[1] * w];
  const out = a[0] < b[0] ? a : b, inn = a[0] < b[0] ? b : a, mid: Pt = [lerp(K[0], out[0], 0.42) - 12, lerp(K[1], out[1], 0.4) - 10];
  const sleeve = (k: number) => { c.beginPath(); c.moveTo(...K); c.quadraticCurveTo(mid[0] + 60 * k, mid[1] + 30 * k, lerp(out[0], inn[0], k), lerp(out[1], inn[1], k)); c.lineTo(...inn); c.lineTo(S[0] + 12, S[1] + 40); c.closePath(); };
  ([[0, "#42b483"], [0.28, "#ffe0a0"], [0.52, "#2f9d5e"], [0.62, "#cb1a30"], [0.84, "#35a873"]] as [number, string][]).forEach(([k, color]) => { sleeve(k); c.fillStyle = color; c.fill(); });
  c.beginPath(); c.moveTo(...K); c.quadraticCurveTo(mid[0], mid[1], ...out); c.lineWidth = 21; c.lineCap = "round"; c.strokeStyle = INK; c.stroke();
  // Fist and wrist.
  const R = 40, cut = L * 0.6, wrist = [loc(cut - 10, -27), loc(L, -27), loc(L, 27), loc(cut - 10, 27)], thumb = [loc(L - 6, -12), loc(L + 13, -45)], knuckles = [loc(L + 14, -13), loc(L + 18, 8), loc(L + 8, 24)];
  LAYERS.forEach(([g, color]) => {
    poly(c, wrist, color); if (g) line(c, wrist, g * 2, color);
    c.beginPath(); c.arc(...loc(L, 0), R - 4 + g, 0, 7); c.fillStyle = color; c.fill();
    line(c, knuckles, 44 + 2 * g, color); line(c, thumb, 30 + 2 * g, color);
  });
  [[-5, 24], [13, 20]].forEach(([y, x]) => { line(c, [loc(L + x, y), loc(L + x + 13, y + 1)], 5, "#7a3d22"); });
  // Forearm sleeve with a round elbow.
  const W = 50, V = 43, shape = () => { c.beginPath(); c.moveTo(...loc(cut, -V)); c.lineTo(...loc(0, -W)); c.arc(E[0], E[1], W, f - Math.PI / 2, f + Math.PI / 2, true); c.lineTo(...loc(cut, V)); c.quadraticCurveTo(...loc(cut + 15, 0), ...loc(cut, -V)); c.closePath(); };
  shape(); c.lineWidth = 42; c.lineJoin = "round"; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#42b483"; c.fill();
  c.save(); shape(); c.clip();
  ([[-30, "#ffe0a0"], [-5, "#2f9d5e"], [3, "#cb1a30"], [27, "#ffdc6a"], [38, "#35a873"]] as [number, string][]).forEach(([y, color], k) => {
    const e: Pt[] = []; for (let x = -60; x <= cut + 20; x += 3) { const s = x / [38, 31, 42, 35, 40][k] + k * 0.37; e.push(loc(x, y + (s - Math.floor(s) - 0.5) * 8)); }
    poly(c, [...e, loc(cut + 20, 70), loc(-60, 70)], color);
  });
  c.restore();
  c.beginPath(); c.moveTo(...loc(cut, -V)); c.quadraticCurveTo(...loc(cut + 15, 0), ...loc(cut, V)); c.lineWidth = 14; c.strokeStyle = INK; c.stroke();
}

function face(c: Ctx, p: Pose) {
  const o = p.open;
  for (const s of [-1, 1]) {
    const x = 632 + 77 * s, k = 1 - p.blink;
    if (p.joy && k > 0.15) { // closed with joy
      c.beginPath(); c.moveTo(x - 31, 347); c.quadraticCurveTo(x, 347 - 66 * k, x + 31, 347); c.lineWidth = 13; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
    } else if (k > 0.22) {
      c.beginPath(); c.ellipse(x, 334 + 8 * p.blink, 29, 36 * k, 0, 0, 7); c.fillStyle = INK; c.fill();
      c.beginPath(); c.arc(x - 3, 322 + 14 * p.blink, 8.5 * k, 0, 7); c.fillStyle = "#fff"; c.fill();
      if (p.look > 0) { // the eyes turn up: the white shows under the pupil
        const q = p.look, e = 334 + 8 * p.blink;
        c.save(); c.globalAlpha = Math.min(1, q * 2); c.beginPath(); c.ellipse(x, e, 21, 28 * k, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.clip();
        c.globalAlpha = 1; c.beginPath(); c.ellipse(x + 7 * q + p.gaze, e - 12 * q * k, lerp(29, 19, q), lerp(36, 21, q) * k, 0, 0, 7); c.fillStyle = INK; c.fill();
        c.beginPath(); c.arc(x + 4 * q + p.gaze, e - 19 * q * k, 6.5 * k, 0, 7); c.fillStyle = "#fff"; c.fill(); c.restore();
      }
    } else { c.beginPath(); c.moveTo(x - 27, 339); c.quadraticCurveTo(x, 356, x + 27, 339); c.lineWidth = 11; c.strokeStyle = INK; c.lineCap = "round"; c.stroke(); }
    const y = -9 * p.brow + 5 * p.blink;
    c.beginPath(); c.moveTo(x - 25 - 2 * s, 268 + y + (s < 0 ? 5 : -2)); c.quadraticCurveTo(x + 1, 246 + y, x + 25 - 2 * s, 268 + y + (s < 0 ? -2 : 5)); c.lineWidth = 11; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
  }
  const l: Pt = [lerp(566, 572, o), lerp(412, 408, o)], r: Pt = [lerp(697, 691, o), l[1]], top = lerp(478, 414, o), bot = lerp(478, 560, o);
  if (o > 0.03) {
    c.beginPath(); c.moveTo(...l); c.quadraticCurveTo(631, top, ...r); c.bezierCurveTo(r[0] - 4, lerp(440, 455, o), 668, lerp(445, 484, o), 631, lerp(445, 484, o)); c.bezierCurveTo(594, lerp(445, 484, o), l[0] + 4, lerp(440, 455, o), ...l); c.closePath();
    c.save(); c.fillStyle = "#1b0508"; c.fill(); c.clip(); c.beginPath(); c.ellipse(631, 487, 42, 34 * o, 0, 0, 7); c.fillStyle = "#e2424b"; c.fill(); c.restore();
    c.lineWidth = 11; c.lineJoin = "round"; c.strokeStyle = INK;
    c.beginPath(); c.moveTo(...l); c.quadraticCurveTo(631, top, ...r); c.bezierCurveTo(r[0] - 4, lerp(440, 455, o), 668, lerp(445, 484, o), 631, lerp(445, 484, o)); c.bezierCurveTo(594, lerp(445, 484, o), l[0] + 4, lerp(440, 455, o), ...l); c.closePath(); c.stroke();
  } else { c.beginPath(); c.moveTo(...l); c.quadraticCurveTo(631, 482, ...r); c.lineWidth = 11.5; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); }
}

export function draw(c: Ctx, parts: Parts, p: Pose) {
  const s = c.canvas.height / BOX.h, img = (i: HTMLImageElement) => c.drawImage(i, PART.x, PART.y, PART.w, PART.h);
  const body = p.both ? parts.body2 : parts.body, front = p.both ? parts.front2 : parts.front;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(s, 0, 0, s, -BOX.x * s, -BOX.y * s); c.imageSmoothingQuality = "high";
  if (p.lift > 0) c.translate(0, -p.lift);
  // Everything above the hem breathes and leans, the boots stand still.
  const sy = 1 + 0.011 * p.breath - p.crouch * 0.0012, lean = -p.sway, down = p.crouch;
  const upper = (fn: () => void) => { c.save(); c.transform(1, 0, -lean, sy, lean * SEAM, SEAM - SEAM * sy + down); fn(); c.restore(); };
  for (const side of [-1, 1]) { // in the air the legs bend and the toes point down
    c.save(); if (p.tuck) { c.translate(631 + side * 60, SEAM - 30 - 15 * p.tuck); c.rotate(side * 7 * p.tuck * RAD); c.scale(1, 1 - 0.16 * p.tuck); c.translate(-631 - side * 60, 30 - SEAM); }
    c.beginPath(); c.rect(side < 0 ? 0 : 631, SEAM + (p.tuck > 0 ? 2 : 0), side < 0 ? 631 : 623, 300); c.clip(); img(body); c.restore();
  }
  const arms = () => {
    if (p.fist > 0 && p.over) return folded(c, p);
    arm(c, p);
    if (p.both) { c.save(); c.translate(1262, 0); c.scale(-1, 1); arm(c, p); c.restore(); }
  };
  upper(() => {
    c.save(); c.beginPath(); c.rect(0, 0, 1254, SEAM + 0.8); c.clip(); img(body); c.restore();
    if (!p.over) arms();
    c.save(); c.beginPath(); c.rect(0, 0, 1254, SEAM + 0.8); c.clip(); img(front); c.restore();
  });
  c.save(); // the head keeps its shape: it only rides on the neck
  const nx = 631 + lean * (SEAM - 505), ny = SEAM - (SEAM - 505) * sy + down;
  c.translate(nx, ny); c.rotate(p.tilt * RAD); c.translate(-631, -505); if (p.nod) { c.translate(0, 505 + 15 * p.nod); c.scale(1, 1 - 0.025 * p.nod); c.translate(0, -505); } img(parts.head); c.translate(0, 13 * p.nod); face(c, p); c.restore();
  if (p.over) upper(arms);
}
// Plays one state after another: a single gesture ends in the calm pose, thinking lowers the hand first.
const ONCE: Record<string, [(t: number) => Pose, number]> = { wave: [wave, WAVE], cheer: [cheer, CHEER], praise: [praise, PRAISE] };
const FLAGS = ["both", "over", "joy"];

export type State = "idle" | "wave" | "think" | "cheer" | "praise";

/** All times are in seconds. */
export function player() {
  let state: State | "out" = "idle";
  let start: number | null = null;
  let from: Pose | null = null;
  let next: State | null = null;
  let last = REST;
  const go = (name: State, now: number) => {
    state = name;
    start = now;
    from = last;
    next = null;
  };
  return {
    play(name: State, now: number) {
      if (state === "think" && name === "think") return;
      if (state === "think") {
        start = now - (THINK_IN - Math.min(now - (start ?? now), THINK_IN));
        state = "out";
      }
      if (state === "out") next = name;
      else go(name, now);
    },
    pose(now: number): Pose {
      start ??= now;
      let t = now - start;
      if (state === "out" && t >= THINK_IN) {
        last = REST;
        go(next ?? "idle", now);
        t = 0;
      }
      if (ONCE[state] && t >= ONCE[state][1]) {
        last = REST;
        go("idle", now);
        t = 0;
      }
      const p = state === "idle" ? idle(t) : state === "think" ? think(t) : state === "out" ? think(THINK_IN - t) : ONCE[state][0](t);
      const k = ease(t / 0.22);
      if (from && k < 1 && state !== "out") for (const i in p) if (!FLAGS.includes(i)) p[i] = lerp(from[i], p[i], k);
      return (last = p);
    },
    state: () => state,
  };
}
