// The living stickers: thirteen loops of two seconds. The parts are those of the landing page and the app
// (public/landing/clay.js, mirodil-hero.js, public/heroes/live.js); components/stickers.ts loads all of it.
// Every pose is a pure function of the phase, so a loop has no seam.
(() => {
  const { place, sin, cos, PI, max, min, abs, atan2, clamp, mix } = Clay,
    D = LiveHeroes.DRAW,
    TAU = PI * 2,
    L = 2;
  const wrap = (p) => p - Math.round(p),
    bump = (p, c, w) => Math.exp(-((wrap(p - c) / w) ** 2));
  const hop = (p, a, b, h) => {
    const u = (p - a) / (b - a);
    return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0;
  };
  const jumpy = (A, p, h, a = 0.2, b = 0.66) => {
    A.y = hop(p, a, b, h);
    A.sq =
      0.2 * bump(p, a - 0.07, 0.06) -
      0.09 * bump(p, a + 0.06, 0.05) +
      0.2 * bump(p, b + 0.04, 0.045) -
      0.05 * bump(p, b + 0.16, 0.05);
    A.hat = 26 * bump(p, b - 0.08, 0.09);
  };
  const M = Clay.mirodil.pics,
    LIST = {
      sam: {
        H: 880,
        view: [0, 1330, 1330],
        pics: M,
        draw(C, A, p) {
          jumpy(A, p, 170);
          A.mouth = "open";
          const s = 20 * sin(TAU * 4 * p),
            q = bump(p, 0.12, 0.07);
          Clay.mirodil(C, A, {
            L: [-108 + s, 150 - 130 * q, -14],
            R: [108 + s, 150 - 130 * q, 14],
            joy: 1,
            brow: 0.6,
            gleam: 0.7 + 0.3 * sin(TAU * p),
          });
        },
      },
      jim: {
        H: 880,
        view: [0, 1130, 1130],
        pics: M,
        draw(C, A, p) {
          const q = 0.75 + 0.25 * sin(TAU * p);
          A.lean = 0.014 * sin(TAU * 12 * p) * q;
          A.ex = 16 * Math.tanh(3 * sin(TAU * p + 0.6));
          A.ey = 3;
          Clay.mirodil(C, A, {
            hush: 1,
            puff: 1.05 * q,
            wide: 0.45,
            brow: 0.5,
            worry: 0.8 * q,
            gleam: 0.35 + 0.3 * q,
            br: 0.012 * sin(TAU * p),
            blink: C.blink(p, [0.42, 0.92]),
          });
        },
      },
      foto: {
        H: 880,
        view: [40, 1240, 1240],
        pics: [...M, "phone", "photo"],
        draw(C, A, p) {
          const f = bump(p, 0.5, 0.035),
            n = bump(p, 0.5, 0.09);
          A.lean = 0.04 * sin(TAU * p) - 0.03;
          A.sq = 0.07 * n;
          A.mouth = "open";
          Clay.mirodil(C, A, {
            L: [-92 + 26 * sin(TAU * 3 * p), 120, -12],
            R: [118, 40 + 10 * sin(TAU * p), 10],
            joy: p > 0.5 && p < 0.86,
            brow: 0.5,
            gleam: n,
            br: 0.01 * sin(TAU * p),
            blink: C.blink(p, [0.2]),
          });
          C.pic("phone", 452, 590 + 10 * sin(TAU * p), -0.16 + 0.05 * sin(TAU * p), 0.98);
          if (f > 0.02) {
            C.blob(446, 610, 330, 330, f, [1, 1, 0.92]);
          }
        },
      },
      jongler: {
        H: 436,
        view: [0, 940, 940],
        pics: ["body", "arm_bL", "arm_bR", "footL", "footR", "b1", "b2", "b3", "hat"],
        draw(C, A, p) {
          A.lean = 0.05 * sin(TAU * p * 3);
          A.sq = 0.05 * sin(TAU * p * 3 + 1);
          A.ex = 9 * sin(TAU * p * 3 + 2);
          A.ey = 13;
          A.mouth = "open";
          const w = TAU * p * 3;
          const cubes = (back) =>
            [1, 2, 3].forEach((n, i) => {
              const q = (p + i / 3) % 1,
                up = 0.74;
              if (back !== q >= up) return;
              let x, y;
              if (q < up) {
                const k = q / up;
                x = mix(292, -292, k);
                y = 350 + 4 * 400 * k * (1 - k);
              } else {
                const k = (q - up) / (1 - up);
                x = mix(-292, 292, k);
                y = 350 - 4 * 62 * k * (1 - k);
              }
              C.pic("b" + n, x, y, TAU * q, 150 / C.T.b1.h);
            });
          cubes(true);
          D.kubik(C, A, { L: [-108, 34 + 34 * sin(w + 2.4), 10], R: [108, 34 + 34 * sin(w), -10], wide: 0.3 });
          cubes(false);
        },
      },
      nesday: {
        H: 600,
        view: [0, 860, 860],
        pics: ["stand", "ballA", "ballS", "ballM", "arm_gL", "arm_gR", "swirl", "star"],
        draw(C, A, p) {
          A.lean = 0.1 * sin(TAU * p);
          A.sq = 0.03 * sin(TAU * 2 * p);
          A.mouth = "open";
          const st = (k) => {
            const a = TAU * (p + k / 3),
              front = sin(a) < 0;
            return [front, -10 + 250 * cos(a), 640 + 52 * sin(a) - A.lean * 200, a];
          };
          const stars = (f) =>
            [0, 1, 2].forEach((k) => {
              const q = st(k);
              if (q[0] === f) C.pic("star", q[1] + A.lean * 600, q[2], q[3], 0.92);
            });
          stars(false);
          D.globusik(C, A, {
            L: [-104, -40 + 30 * sin(TAU * p), 0],
            R: [104, -40 - 30 * sin(TAU * p), 0],
            turn: 0.25 * sin(TAU * p),
            eyes: 0,
          });
          const F = C.warp(A, { sq: A.sq * 0.8, bulge: 0.1, pivot: 0 });
          for (const s of [-1, 1]) {
            const e = F(-16 + s * 78, 404);
            C.pic("swirl", e[0], e[1], -TAU * p * s, 0.92);
          }
          stars(true);
        },
      },
      onlik: {
        H: 562,
        view: [30, 1120, 1120],
        pics: ["one", "hatG", "tassel", "lash", "zeroB", "arm_zL", "arm_zR", "zFootL", "zFootR", "hat"],
        draw(C, A, p) {
          const o = place(-240, 0, 0.05 * sin(TAU * p) - 0.03),
            sq = 0.03 * sin(TAU * 2 * p);
          C.draw("one", (u, v) => o((u - 0.5) * 392 * 1.12 * (1 + sq), (1 - v) * 527 * 1.12 * (1 - sq)), { n: 2, m: 4 });
          A.x = 205;
          jumpy(A, p, 95);
          A.sq *= 0.8;
          const F = C.warp(A, { up: 34 - max(0, A.sq) * 20, sq: A.sq, bulge: 0.22 }),
            fy = max(0, A.y - 26);
          for (const [n, s] of [
            ["zFootL", -1],
            ["zFootR", 1],
          ]) {
            const q = place(A.x + s * 88, fy);
            C.draw(n, (u, v) => q((u - 0.5) * 163, (1 - v) * 121.5 - 2), { mark: 2 });
          }
          const b = F(0, 0);
          C.blob(b[0], b[1] + 10, 330, 90, 0.5, [0.45, 0.08, 0.1], { inside: 2 });
          const glad = clamp(A.y / 40),
            H0 = 283,
            hw = mix(1.1, 1.3, glad),
            hh = mix(0.55, 0.66, glad),
            ring = (x, y) => {
              const X = x / 69,
                Y = (y - H0) / 124,
                w = 1 - Clay.E.io(clamp((Math.hypot(X, Y) - 0.9) / 1.15));
              return [x + w * (hw - 1) * x, y + w * ((hh - 1) * (y - H0) + 0.95 * (X * X - 0.45) * 46)];
            };
          C.draw(
            "zeroB",
            (u, v) => {
              const q = ring((u - 0.5) * 449.5, (1 - v) * 566 - 2);
              return F(q[0], q[1]);
            },
            { n: 40, m: 46, mark: 1 },
          );
          C.face(A, F, { girl: 1, y: 470, eye: 66, s: 0.78, my: 0, joy: A.y > 4, blink: C.blink(p, [0.02]), mouth: "none" });
          const h = F(6, 512),
            h2 = F(26, 512);
          C.hat(h[0], h[1] + A.hat * 0.6, atan2(h2[1] - h[1], h2[0] - h[0]) + 0.03, 0.66, {
            under: 1,
            shadow: [0.45, 0.06, 0.08],
            girl: 1,
            swing: 0.28 * sin(TAU * p + 1),
          });
          for (const [k, s, H] of [
            ["zL", -1, [-70, 92 + 16 * sin(TAU * 2 * p), -12]],
            ["zR", 1, [96 + 14 * sin(TAU * 4 * p), 104, 12]],
          ]) {
            const a = F(s * 196, 262);
            C.arm(k, a[0], a[1], a[0] + H[0], a[1] + H[1], H[2], { shadow: [0.5, 0.06, 0.1], dx: -s * 3 });
          }
        },
      },
      kitob: {
        H: 578,
        view: [20, 1360, 1360, -300],
        pics: ["bookB", "wing", "kFootL", "kFootR"],
        draw(C, A, p) {
          A.y = 60 + 34 * sin(TAU * 2 * p - 0.8);
          A.lean = 0.09 * sin(TAU * p);
          A.mouth = "open";
          C.flyBook(A, TAU * 2 * p, { up: 0.45, face: { joy: p > 0.3 && p < 0.8, blink: C.blink(p, [0.1]) } });
        },
      },
      globus: {
        H: 600,
        view: [0, 860, 860],
        pics: ["stand", "ballA", "ballS", "ballM", "arm_gL", "arm_gR"],
        draw(C, A, p) {
          jumpy(A, p, 70, 0.3, 0.7);
          A.lean = 0.03 * sin(TAU * p);
          A.mouth = "open";
          D.globusik(C, A, {
            L: [-112, 62 + 26 * sin(TAU * 2 * p), -10],
            R: [112, 62 + 26 * sin(TAU * 2 * p + 1), 10],
            turn: TAU * p,
            joy: A.y > 4,
          });
        },
      },
      hello: {
        H: 574,
        view: [30, 1120, 1120],
        pics: ["camelB", "leg0", "leg1", "leg2", "leg3", "tail", "bubble"],
        draw(C, A, p) {
          A.mouth = p < 0.62 ? "open" : "smile";
          A.sq = 0.025 * sin(TAU * 2 * p);
          D.karavan(C, A, {
            head: { r: 0.09 * sin(TAU * 2 * p), y: 8 * sin(TAU * 2 * p + 1) },
            tail: 0.45 * sin(TAU * 2 * p),
            joy: p > 0.1 && p < 0.55,
            blink: C.blink(p, [0.8]),
          });
          C.pic("bubble", 196, 716 + 12 * sin(TAU * p), 0.05 + 0.045 * sin(TAU * p + 1), 1.62);
        },
      },
      yulduz: {
        H: 500,
        view: [120, 1100, 1100, -110],
        pics: ["starB", "tube", "star"],
        draw(C, A, p) {
          A.x = -20;
          A.lean = 0.05 + 0.04 * sin(TAU * p);
          A.sq = 0.03 * sin(TAU * 2 * p);
          A.ex = 14;
          A.ey = 6;
          const g = 0.34 + 0.1 * sin(TAU * p),
            F = C.warp(A, { sq: A.sq, bulge: 0.16, pivot: 0 });
          C.draw("starB", (u, v) => F((u - 0.5) * 534.5, (1 - v) * 524.5 - 2), {
            n: 12,
            m: 12,
            mark: 1,
            glow: 0.1 + 0.08 * sin(TAU * p),
          });
          C.face(A, F, { y: 296, eye: 68, s: 0.86, my: 222, joy: 0, squint: -1, blink: C.blink(p, [0.7]), wide: 0.3 });
          const t = place(236, 372, g);
          const m = t(80, 0);
          C.pic("tube", m[0], m[1], g, 1.18);
          for (const [x, y, k] of [
            [430, 660, 0],
            [250, 720, 0.33],
            [620, 420, 0.66],
          ]) {
            const z = 0.75 + 0.35 * sin(TAU * (p + k));
            C.pic("star", x, y, 0.3 * sin(TAU * (p + k)), z);
          }
        },
      },
      zor: {
        H: 574,
        view: [30, 960, 960],
        pics: ["camelB", "leg0", "leg1", "leg2", "leg3", "tail", "glasses"],
        draw(C, A, p) {
          A.sq = 0.04 * sin(TAU * 2 * p);
          A.lean = 0.035 * sin(TAU * p);
          A.mouth = "smile";
          A.ex = 0;
          D.karavan(C, A, { head: { r: 0, y: 0 }, tail: 0.5 * sin(TAU * 2 * p), eyes: 0 });
          const F = C.warp(A, { up: 128 - max(0, A.sq) * 150, sq: A.sq * 0.75, bulge: 0.1, pivot: 0 }),
            e = F(-172, 498);
          C.pic("glasses", e[0], e[1] + 6 * bump(p, 0.5, 0.06), -A.lean - 0.05, 0.98);
        },
      },
      raketa: {
        H: 880,
        pics: [...M, "rocket", "flame", "star"],
        draw(C, A, p) {
          // He flies up and to the right; the rocket sways round its middle.
          const a = 0.42 + 0.035 * sin(TAU * p),
            R = place(12 * sin(TAU * p + 1), 22 * sin(TAU * p), a),
            at = (n, x, y, w, h, wave = 0) =>
              C.draw(n, (u, v) => R(x + (u - 0.5) * w, y + (0.5 - v) * h + wave * (1 - u) ** 2 * sin(TAU * (3 * p + u * 0.8))), {
                n: 12,
                m: 4,
              });
          // stars pass by
          for (const [x, y, k, s] of [
            [760, -420, 0, 1.15],
            [820, 430, 0.5, 1],
          ]) {
            const q = (p + k) % 1,
              e = R(x - 900 * q, y);
            C.pic("star", e[0], e[1], TAU * q, s * clamp(7 * min(q, 1 - q)) ** 2);
          }
          const f = 1 + 0.13 * sin(TAU * 6 * p) + 0.07 * sin(TAU * 4 * p + 1);
          at("flame", -540 - 165 * f, 0, 380 * f, 270 * (1.04 - 0.1 * (f - 1)), 26);
          const o = R(-60, 20);
          C.g = { x: o[0], y: o[1], s: 0.84, r: a * 0.42, mid: 0 };
          A.lean = 0.05 * sin(TAU * p + 2.2);
          A.sq = 0.03 * sin(TAU * 2 * p + 1);
          A.mouth = "open";
          A.ex = 8;
          A.ey = 6;
          Clay.mirodil(C, A, {
            L: [-128, 96 + 46 * sin(TAU * 2 * p), -14],
            R: [112, 150 + 14 * sin(TAU * 2 * p + 1), 14],
            joy: p > 0.18 && p < 0.72,
            wide: 0.25,
            brow: 0.7,
            gleam: 0.7 + 0.3 * sin(TAU * p),
          });
          C.g = null;
          // the rocket hides his feet: he sits in it
          at("rocket", 0, 0, 1420, 760);
        },
      },
      gilam: {
        H: 880,
        view: [0, 1560, 1560, -330],
        pics: [...M, "carpet", "star"],
        draw(C, A, p) {
          const y0 = 26 * sin(TAU * p),
            W = 1240,
            wave = (u, v) => 34 * sin(TAU * (p * 2 - u * 1.15) + v) * (0.35 + abs(u - 0.5) * 1.5),
            at =
              (dy, q = 0) =>
              (u, v) => {
                const w = W * mix(0.8, 1.06, v);
                return [(u - 0.5) * w + 46 * (v - 0.5), y0 + 70 - v * 250 + wave(u, v) + dy];
              };
          const rim = (dy, tint) => C.draw("carpet", at(dy), { n: 28, m: 6, ...(tint ? { tint } : {}) });
          rim(-40, [0.25, 0.08, 0.5]);
          rim(-26, [0.86, 0.55, 0.1]);
          rim(0);
          A.y = 0;
          const lift = y0 + 6 * sin(TAU * 2 * p);
          C.blob(20, lift - 30, 620, 120, 0.5, [0.15, 0.03, 0.35]);
          const g = { x: 10, y: lift - 40, s: 0.98 };
          C.g = g;
          A.lean = 0.05 * sin(TAU * p + 0.7);
          A.mouth = "open";
          A.sq = 0.025 * sin(TAU * 2 * p + 1);
          Clay.mirodil(C, A, {
            L: [-128, 60 + 40 * sin(TAU * 2 * p), -14],
            R: [128, 60 + 40 * sin(TAU * 2 * p + 1.6), 14],
            joy: 1,
            brow: 0.7,
            gleam: 0.8 + 0.2 * sin(TAU * p),
          });
          C.g = null;
        },
      },
    };
  const CROP = {
    sam: [-8.3, 571.0, 671.2],
    jim: [1.8, 491.5, 577.4],
    foto: [84.6, 485.1, 652.9],
    jongler: [2.9, 421.2, 492.0],
    nesday: [-14.8, 369.8, 447.5],
    onlik: [56.2, 383.5, 612.5],
    kitob: [1.9, 406.6, 710.8],
    globus: [-15.5, 343.6, 445.5],
    hello: [64.1, 433.4, 508.4],
    yulduz: [189.6, 375.5, 556.0],
    zor: [70.5, 360.5, 471.0],
    raketa: [-70, 230, 865],
    gilam: [21.9, 337.9, 770.2],
  };
  // One hidden canvas draws any sticker at any size, straight from the parts, so nothing is enlarged and nothing jumps.
  let studio;
  const ready = {},
    face = ["hat", "hatS", "eyeL", "eyeR", "joyL", "joyR", "smile", "open"];
  window.Studio = {
    need: (id) =>
      (ready[id] ??= (studio ??= Clay.scene(document.createElement("canvas"), {
        studio: true,
        L,
        view: { x: 0, w: 1, h: 1 },
        setup: (C, S) => (S.A = C.actor({})),
      }))
        .need([...new Set([...face, ...LIST[id].pics])])
        .then(() => (ready[id].ok = true))),
    ok: (id) => !!ready[id]?.ok && !studio.lost(),
    frame: (id, size, phase) =>
      studio.frame(size, CROP[id], (C, S) => {
        const d = LIST[id];
        S.clock = phase * L;
        d.draw(
          C,
          Object.assign(S.A, {
            x: 0,
            y: 0,
            sq: 0,
            lean: 0,
            bend: 0,
            lv: 0,
            sv: 0,
            hat: 0,
            hr: 0,
            ex: 0,
            ey: 0,
            mz: 1,
            mouth: "smile",
            H: d.H,
            jel: undefined,
          }),
          phase,
        );
      }),
  };
})();
