// The first screen. In the middle stands Mirodil, the main hero (mirodil-hero.js); the team is gathered round him.
// Three levels: Kitob flies on wings of pages, Nolik sits on the phone, Kubik and Globusik stand on the ground.
// Kubik presses the camera, the task appears, and everyone looks at you, because the answer is yours.
(() => {
  const { scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot } = Clay;
  const L = 11,
    PH = [440, 314],
    Z = 0.85;
  const T = { press: 2.2, ask: 2.75 };
  const M = { x: -46, y: 112, s: 0.66 },
    B = { x: 150, y: 0, s: 0.7 },
    N = { x: 440, y: 610, s: 0.53 },
    Q0 = { x: -418, y: 725 },
    Q = { ...Q0, s: 0.47, r: 0, mid: 300 },
    W = { x: -345, y: 26, h: 350 };
  const st = {
    bc: [
      [0, 0],
      [1.4, 0.05],
      [1.75, 0.12],
      [2.1, 0],
      [2.6, 0],
      [5.0, 0.05],
      [5.2, -0.05],
      [5.7, 0],
      [7.0, 0.16],
      [7.12, -0.1, "in"],
      [7.6, 0],
      [L, 0],
    ],
    bl: [
      [0, 0],
      [1.5, 0.02],
      [T.press, 0.15],
      [2.35, 0.15],
      [2.7, 0.02],
      [3.2, 0.05],
      [3.9, 0.05],
      [4.1, -0.05],
      [4.8, -0.05],
      [5.2, 0],
      [L, 0],
    ],
    bk: [
      [0, [0, 0]],
      [1.3, [0, 0]],
      [1.45, [15, -6], "out"],
      [2.6, [15, 0]],
      [2.8, [15, 10], "out"],
      [3.8, [15, 10]],
      [3.95, [-13, 13], "out"],
      [4.9, [-13, 13]],
      [5.1, [0, 0], "out"],
      [L, [0, 0]],
    ],
    bL: [
      [0, [-60, -112, 0]],
      [0.4, [-86, 108, -14], "back"],
      [1.2, [-86, 108, -14]],
      [1.55, [-62, -108, 0]],
      [4.9, [-62, -108, 0]],
      [5.2, [-112, 18, 10], "back"],
      [6.6, [-108, 6, 10]],
      [7.0, [-90, -70, 6]],
      [7.2, [-84, 116, -10], "out"],
      [7.5, [-90, 100, -10]],
      [8.1, [-60, -112, 0]],
      [L, [-60, -112, 0]],
    ],
    bR: [
      [0, [60, -112, 0]],
      [1.4, [60, -112, 0]],
      [1.8, [96, -40, -10]],
      [T.press, [156, -52, 6], "in"],
      [2.34, [156, -52, 6]],
      [2.6, [80, -96, 0]],
      [4.9, [62, -108, 0]],
      [5.2, [112, 18, -10], "back"],
      [6.6, [108, 6, -10]],
      [7.0, [90, -70, -6]],
      [7.2, [84, 116, 10], "out"],
      [7.5, [90, 100, 10]],
      [8.1, [60, -112, 0]],
      [L, [60, -112, 0]],
    ],
    nc: [
      [0, 0],
      [1.8, 0],
      [2.0, -0.05],
      [2.6, 0],
      [4.3, 0],
      [5.0, 0.06],
      [5.2, -0.05],
      [5.7, 0],
      [6.6, 0.17],
      [6.72, -0.1, "in"],
      [7.2, 0],
      [L, 0],
    ],
    nl: [
      [0, 0],
      [1.9, 0.05],
      [2.6, 0.04],
      [3.2, 0.1],
      [3.9, 0.1],
      [4.3, 0.06],
      [5.2, 0],
      [L, 0],
    ],
    nk: [
      [0, [0, 0]],
      [1.5, [0, 0]],
      [1.8, [-9, -13]],
      [2.5, [-9, -13]],
      [2.85, [2, -15], "out"],
      [3.9, [2, -15]],
      [4.05, [-14, -6]],
      [4.9, [-14, -6]],
      [5.15, [0, 0], "out"],
      [L, [0, 0]],
    ],
    hole: [
      [0, [1.1, 0.55, 0.9]],
      [2.7, [1.1, 0.55, 0.9]],
      [2.9, [0.8, 0.8, 0], "out"],
      [3.9, [0.7, 0.55, 0]],
      [4.8, [0.7, 0.5, -0.4]],
      [5.3, [1.15, 0.55, 0.9], "back"],
      [6.7, [1.3, 0.66, 1]],
      [7.4, [1.3, 0.66, 1]],
      [7.8, [1.1, 0.55, 0.9]],
      [L, [1.1, 0.55, 0.9]],
    ],
    nL: [
      [0, [-34, -122, 0]],
      [1.7, [-34, -122, 0]],
      [1.95, [-90, 104, -12], "back"],
      [2.6, [-90, 104, -12]],
      [3.0, [-44, -118, 0]],
      [4.95, [-44, -118, 0]],
      [5.2, [-112, 18, 10], "back"],
      [6.3, [-108, 6, 10]],
      [6.6, [-90, -70, 6]],
      [6.8, [-88, 116, -12], "out"],
      [7.2, [-92, 104, -12]],
      [7.8, [-34, -122, 0]],
      [L, [-34, -122, 0]],
    ],
    nR: [
      [0, [34, -122, 0]],
      [4.95, [44, -118, 0]],
      [5.2, [100, 10, -10], "back"],
      [6.3, [96, 0, -10]],
      [6.6, [90, -70, -6]],
      [6.8, [88, 116, 12], "out"],
      [7.2, [92, 104, 12]],
      [7.8, [34, -122, 0]],
      [L, [34, -122, 0]],
    ],
    qc: [
      [0, 0],
      [2.0, -0.04],
      [2.6, 0],
      [5.0, 0.05],
      [5.2, -0.05],
      [5.7, 0],
      [6.8, 0.16],
      [6.92, -0.1, "in"],
      [7.4, 0],
      [L, 0],
    ],
    ql: [
      [0, 0],
      [2.6, 0],
      [3.1, 0.06],
      [3.9, 0.06],
      [4.4, -0.05],
      [4.9, 0.04],
      [5.2, 0],
      [L, 0],
    ],
    qk: [
      [0, [0, 0]],
      [2.6, [0, 0]],
      [2.85, [15, -8], "out"],
      [3.9, [15, -8]],
      [4.1, [13, -12]],
      [4.95, [13, -12]],
      [5.15, [0, 0], "out"],
      [L, [0, 0]],
    ],
    wide: [
      [0, 0],
      [2.75, 0],
      [2.9, 0.9, "out"],
      [3.8, 0.4],
      [5.0, 0],
      [5.15, 0.5, "out"],
      [6.2, 0.2],
      [7.5, 0],
      [L, 0],
    ],
    free: [
      [0, 1],
      [1.2, 1],
      [1.4, 0],
      [5.2, 0],
      [5.6, 1],
      [L, 1],
    ],
  };
  const glad = (t) => t > 6.6 && t < 8;
  const joyAt = (t, a) => t > a && t < a + 0.75;
  // Mirodil knows the answer at once, shuts his mouth with both hands and swells. When the team has it, he lets go and jumps.
  const HU = 3.3,
    OUT = 7.15,
    dn = (s) => [s * 74, -122, 0],
    hi = (s) => [s * 108, 150, s * 14];
  const hands = {
    L: [
      [0, dn(-1)],
      [0.4, dn(-1)],
      [0.7, hi(-1), "back"],
      [1.7, hi(-1)],
      [2.1, dn(-1)],
      [OUT - 0.1, dn(-1)],
      [OUT + 0.15, hi(-1), "out"],
      [8.8, hi(-1)],
      [9.3, dn(-1)],
      [L, dn(-1)],
    ],
    R: [
      [0, dn(1)],
      [2.8, dn(1)],
      [2.98, [128, 120, 10], "back"],
      [HU - 0.1, [128, 120, 10]],
      [OUT - 0.1, dn(1)],
      [OUT + 0.15, hi(1), "out"],
      [8.8, hi(1)],
      [9.3, dn(1)],
      [L, dn(1)],
    ],
    hush: [
      [0, 0],
      [HU, 0],
      [HU + 0.16, 1, "out"],
      [OUT - 0.06, 1],
      [OUT + 0.06, 0, "out"],
      [L, 0],
    ],
    puff: [
      [0, 0],
      [HU + 0.1, 0],
      [HU + 0.5, 0.45, "out"],
      [4.8, 0.5],
      [5.0, 0.85, "out"],
      [6.0, 0.85],
      [6.2, 1.2, "out"],
      [OUT - 0.05, 1.3],
      [OUT + 0.1, 0, "out"],
      [L, 0],
    ],
  };
  function main(C, S, t) {
    C.g = M;
    const A = S.M,
      l = K(t, hands.L).slice();
    if (t > 0.7 && t < 1.7) l[0] += 34 * sin((t - 0.7) * 17);
    Clay.mirodil(C, A, {
      L: l,
      R: K(t, hands.R),
      hush: K(t, hands.hush),
      puff: K(t, hands.puff),
      br: 0.009 * sin(S.clock * 2),
      blink: C.blink(t, [2.3, 4.2, 4.45, 6.5, 9.6]),
      joy: (t > OUT && t < 9) || (t > 0.8 && t < 1.5),
      wide: K(t, [
        [0, 0],
        [2.75, 0],
        [2.9, 1, "out"],
        [HU + 0.4, 0.5],
        [4.4, 0.15],
        [6.3, 0.2],
        [6.5, 0.8, "out"],
        [OUT, 0.9],
        [OUT + 0.2, 0],
        [L, 0],
      ]),
      brow: K(t, [
        [0, 0],
        [2.8, 0.6],
        [HU + 0.4, 0.3],
        [OUT, 0.9],
        [9, 0.2],
        [L, 0],
      ]),
      worry: K(t, [
        [0, 0],
        [HU, 0],
        [HU + 0.3, 0.7],
        [OUT - 0.1, 1],
        [OUT + 0.1, 0],
        [L, 0],
      ]),
      gleam: K(t, [
        [0, 0],
        [2.75, 0],
        [3, 1, "out"],
        [HU + 0.4, 0.35],
        [OUT - 0.1, 0.5],
        [OUT + 0.15, 1, "out"],
        [9, 0],
        [L, 0],
      ]),
    });
    C.g = null;
  }
  scene("hero", {
    L,
    still: 6.3,
    view: { x: -14, w: 1340, h: 1040 },
    pics: [
      "hatG",
      "tassel",
      "lash",
      "body",
      "arm_bL",
      "arm_bR",
      "footL",
      "footR",
      "zeroB",
      "arm_zL",
      "arm_zR",
      "zFootL",
      "zFootR",
      "bookB",
      "wing",
      "h3N",
      "h3J",
      "kFootL",
      "kFootR",
      "phone",
      "q",
      "tsk",
      "star",
      ...Clay.mirodil.pics,
    ],
    setup(C, S) {
      S.B = C.actor({ H: 436, g: B });
      S.N = C.actor({ H: 562, g: N });
      S.Q = C.actor({ H: 578, g: Q });
      S.A = S.B;
      S.M = C.actor({ H: 880, g: M });
      S.p = { r: 0, v: 0, q: 1, w: 0, b: 0, bv: 0 };
      S.sp = [];
      S.ph = 0;
      S.up = 0;
      S.uv = 0;
      S.w = { y: 0, v: 0, q: 0, qv: 0 };
      S.N.landed = (v) => {
        S.p.v -= 0.5;
        S.p.q = 0.8;
      };
    },
    pick: (S, p) =>
      p[0] < -190
        ? p[1] > 600
          ? S.Q
          : (S.w.y || (S.w.v = 760), { y: 1, tap: 0 })
        : p[1] > 560 && p[0] > 250
          ? S.N
          : p[1] > 370 && p[0] < 140
            ? S.M
            : S.B,
    step(C, S, t, dt, past) {
      const { B, N, Q } = S,
        p = S.p;
      if (past(T.press)) {
        p.bv = 12;
        p.v -= 0.9;
        B.sv += 1;
      }
      if (past(T.ask)) {
        p.q = 0.2;
        p.w = 6;
      }
      if (past(2.3)) {
        C.jump(N, 620);
      }
      if (past(6.72)) C.jump(N, 760);
      if (past(6.82)) S.w.v = 820;
      if (past(7.12)) {
        C.jump(B, 800);
        S.sp = [...Array(8)].map((_, i) => ({
          x: B.x,
          y: 330,
          vx: (i - 3.5) * 170,
          vy: 560 + ((i * 53) % 200),
          r: i,
          s: 0.3 + (i % 3) * 0.1,
          a: 1.3,
        }));
      }
      S.sp = S.sp.filter((q) => ((q.vy -= 1300 * dt), (q.x += q.vx * dt), (q.y += q.vy * dt), (q.r += 4 * dt), (q.a -= dt), q.a > 0));
      // the wings beat faster when he is happy; on the great day he turns a somersault
      const glad = t > 6.5 && t < 8.1 ? 1 : 0;
      spring(S, "up", "uv", glad, 60, 12, dt);
      S.ph += dt * (7.2 + 7 * S.up);
      const g = Q.g,
        c = S.clock;
      const free =
        1 -
        K(t, [
          [0, 0],
          [6.4, 0],
          [6.7, 1],
          [7.7, 1],
          [8.3, 0],
          [L, 0],
        ]); // his own free path above everybody: a lazy eight, and he leans into every turn
      g.x = Q0.x + free * 46 * sin(c * 0.9);
      g.y =
        Q0.y +
        free * 26 * sin(c * 1.8 + 0.5) -
        13 * sin(S.ph - 0.6) +
        K(t, [
          [0, 0],
          [6.4, 0],
          [6.7, -26],
          [7.25, 40, "out"],
          [8.2, 0],
          [L, 0],
        ]);
      g.r =
        0.13 -
        0.17 * free * cos(c * 0.9) +
        0.05 * sin(c * 2.3) -
        2 *
          PI *
          K(t, [
            [0, 0],
            [6.7, 0],
            [7.6, 1],
            [L, 1],
          ]);
      {
        const w = S.w;
        if (w.v || w.y > 0) {
          w.y += w.v * dt;
          w.v -= 2900 * dt;
          if (w.y <= 0) {
            w.qv += 3.4;
            w.y = w.v = 0;
            C.puff(W.x, 6, 0.6, W.y);
          }
        }
        spring(w, "q", "qv", w.y > 0 ? -0.05 : 0, 420, 13, dt);
      }
      spring(p, "r", "v", 0, 120, 6, dt);
      spring(p, "q", "w", 1, 260, 11, dt);
      spring(p, "b", "bv", 0, 500, 20, dt);
      {
        const A = S.M,
          p = K(t, hands.puff);
        if (past(2.8)) C.jump(A, 620);
        if (past(OUT + 0.06)) C.jump(A, 1150);
        C.moveBody(
          A,
          dt,
          K(t, [
            [0, 0],
            [2.6, 0],
            [2.78, 0.1],
            [2.9, 0],
            [HU, 0],
            [HU + 0.12, 0.1, "out"],
            [HU + 0.5, 0],
            [OUT - 0.25, 0.05],
            [OUT, 0.22],
            [OUT + 0.1, -0.12, "in"],
            [8, 0],
            [L, 0],
          ]),
          (t > HU + 0.2 && t < OUT ? 0.012 * p * sin(t * 46) : 0) + 0.025 * sin(S.clock * 1.4),
          { tapV: 1150 },
        );
        C.gaze(
          A,
          dt,
          K(t, [
            [0, [0, 0]],
            [2.5, [0, 0]],
            [2.75, [17, -4], "out"],
            [3.4, [17, -4]],
            [3.7, [0, 0], "out"],
            [4.6, [0, 0]],
            [4.8, [-17, -4], "out"],
            [5.5, [-17, -4]],
            [5.7, [17, -6], "out"],
            [6.9, [17, -6]],
            [7.4, [0, 0]],
            [L, [0, 0]],
          ]),
          K(t, st.free),
          460,
        );
        C.say(A, dt, (t > 0.5 && t < 1.8) || (t > 2.75 && t < HU + 0.1) || (t > OUT && t < 9) ? "open" : "smile");
      }
      const f = K(t, st.free);
      C.moveBody(B, dt, K(t, st.bc), K(t, st.bl));
      C.gaze(B, dt, K(t, st.bk), f, 300);
      C.say(B, dt, (t > 2.8 && t < 3.6) || (t > 5.15 && t < 7.7) || (t > 0.4 && t < 1.1) ? "open" : "smile");
      C.moveBody(N, dt, K(t, st.nc), K(t, st.nl));
      C.gaze(N, dt, K(t, st.nk), f, 440, 0.7);
      C.moveBody(Q, dt, K(t, st.qc), K(t, st.ql));
      C.gaze(Q, dt, K(t, st.qk), f, 400);
      C.say(Q, dt, (t > 2.85 && t < 3.8) || (t > 6.6 && t < 8) ? "open" : "smile");
    },
    render(C, S, t) {
      const p = S.p,
        br = 0.008 * sin(S.clock * 2.4),
        wd = K(t, st.wide);
      C.blob(PH[0], 6, 390, 60, 0.5);
      C.blob(M.x, M.y - 10, 560, 130, 0.32);
      C.blob(W.x, W.y + 2, 250, 54, 0.5 * (1 - clamp(S.w.y / 300)));
      C.blob(B.x, 2, 350, 56, 0.5);
      C.dust();
      // Kitob flies behind Mirodil, so that his wings never cover the main hero
      C.g = Q;
      C.flyBook(S.Q, S.ph, {
        up: S.up,
        face: { blink: C.blink(t, [1.1, 3.95, 4.62, 8.6, 10.2]), joy: glad(t) || (t > 2.0 && t < 2.6), wide: wd },
      });
      C.g = null;
      main(C, S, t);
      // Globusik on the ground
      {
        const w = S.w,
          T = C.T.h3N,
          k = W.h / (T.h * 2),
          wW = T.w * 2 * k,
          rl = 0.05 * sin(S.clock * 1.7) + (w.y > 0 ? 0.08 * sin(t * 18) : 0),
          q = w.q + 0.008 * sin(S.clock * 2.2);
        C.draw(
          w.y > 0 || glad(t) ? "h3J" : "h3N",
          (u, v) => {
            const X = (u - 0.5) * wW * (1 + q * 0.6),
              Y = (1 - v) * W.h * (1 - q);
            return [W.x + X + rl * Y, W.y + w.y + Y];
          },
          { n: 4, m: 8 },
        );
      }
      // the phone: a photo of the task, and a question mark that waits
      const tilt = -0.045 + p.r * 0.25 + 0.008 * sin(S.clock * 1.3),
        P = place(PH[0], PH[1], tilt),
        at = (n, x, y, s, r = 0) => {
          const q = P(x * Z, y * Z);
          C.pic(n, q[0], q[1], tilt + r, s * Z);
        };
      at("phone", 0, 0, 1.26);
      at("tsk", -32, 78, 0.53);
      at("q", 92, 78, 0.68 * p.q * (1 + 0.05 * sin(S.clock * 4)), 0.1 * sin(S.clock * 2.2));
      {
        const z = P(0, -216 * Z);
        if (p.b > 0.01) C.blob(z[0], z[1], 136, 110, clamp(p.b * 3), [0.2, 0.05, 0.4]);
      }
      const fl = t > 2.3 ? Math.exp(-(t - 2.3) * 7) : 0;
      if (fl > 0.01) C.blob(PH[0], 430, 1500, 1400, fl * 0.95, [1, 1, 1]);
      // Nolik sits on the upper edge of the phone and swings her feet
      {
        const top = P(6, ((582 * 1.26) / 2) * Z - 6);
        N.x = top[0];
        N.y = top[1];
        C.blob(N.x, N.y - 6, 200, 30, 0.4);
        C.g = N;
        const A = S.N,
          F = C.warp(A, { up: 4 - max(0, A.sq) * 10, sq: A.sq + br, bulge: 0.22 }),
          fy = A.y > 0 ? max(0, A.y - min(30, A.y * 0.3)) : 0;
        [
          ["zFootL", -1],
          ["zFootR", 1],
        ].forEach(([n, s]) => {
          const q = place(s * 88 - A.lean * 20, fy + 34, 0.2 * sin(S.clock * 3 + s * 0.9) + s * 0.06);
          C.draw(n, (u, v) => q((u - 0.5) * 163, -v * 121.5), { mark: 2 });
        });
        const b = F(0, 0);
        C.blob(b[0], b[1] + 10, 330, 90, 0.5, [0.45, 0.08, 0.1], { inside: 2 });
        const [hw, hh, sm] = K(t, st.hole),
          H0 = 283,
          ring = (x, y) => {
            const X = x / 69,
              Y = (y - H0) / 124,
              q = hypot(X, Y),
              w = 1 - E.io(clamp((q - 0.9) / 1.15));
            return [x + w * (hw - 1) * x, y + w * ((hh - 1) * (y - H0) + sm * (X * X - 0.45) * 46)];
          };
        C.draw(
          "zeroB",
          (u, v) => {
            const q = ring((u - 0.5) * 449.5, (1 - v) * 566 - 2);
            return F(q[0], q[1]);
          },
          { n: 40, m: 46, mark: 1 },
        );
        C.face(A, F, {
          girl: 1,
          y: 470,
          eye: 66,
          s: 0.78,
          my: 0,
          blink: C.blink(t, [0.9, 3.4, 4.7, 8.2, 9.9]),
          joy: joyAt(t, 6.75) || (t > 1.95 && t < 2.6),
          wide: wd,
          mouth: "none",
        });
        const h = F(6, 512),
          h2 = F(26, 512);
        C.hat(h[0], h[1] + A.hat, Math.atan2(h2[1] - h[1], h2[0] - h[0]) + A.hr + 0.03, 0.66, {
          under: 1,
          shadow: [0.45, 0.06, 0.08],
          q: clamp(-A.sv * 0.012, -0.05, 0.09),
          girl: 1,
          swing: clamp(-A.hr * 1.6 - A.lv * 0.1 + 0.05 * sin(S.clock * 2.2), -0.7, 0.7),
        });
        for (const [k, s, tr] of [
          ["zL", -1, st.nL],
          ["zR", 1, st.nR],
        ]) {
          const a = F(s * 196, 262),
            h = K(t, tr);
          C.arm(k, a[0], a[1], a[0] + h[0], a[1] + h[1], h[2], { shadow: [0.5, 0.06, 0.1], dx: -s * 3 });
        }
        C.g = null;
      }
      // Kubik
      {
        C.g = B;
        const A = S.B,
          sq = A.sq + br,
          F = C.warp(A, { up: 38 - max(0, sq) * 26, sq, bulge: 0.34 }),
          fy = A.y > 0 ? max(0, A.y - min(30, A.y * 0.3)) : 0;
        [
          ["footL", -1],
          ["footR", 1],
        ].forEach(([n, s]) => {
          const q = place(s * (90 + max(0, sq) * 60) - A.lean * 20, fy, 0);
          C.draw(n, (u, v) => q((u - 0.5) * 158, (1 - v) * 116 - 2), { mark: 2 });
        });
        const b = F(0, 0);
        C.blob(b[0], b[1] + 8, 400, 92, 0.5, [0.45, 0.2, 0], { inside: 2 });
        C.draw("body", (u, v) => F((u - 0.5) * 432.5, (1 - v) * 439.5 - 2), { n: 14, m: 14, mark: 4 });
        C.face(A, F, { y: 277, eye: 82, my: 208, blink: C.blink(t, [1.35, 3.85, 5.05, 8.9, 9.05]), joy: joyAt(t, 7.15), wide: wd });
        for (const [k, s, tr] of [
          ["bL", -1, st.bL],
          ["bR", 1, st.bR],
        ]) {
          const a = F(s * 190, 222),
            h = K(t, tr);
          let x = a[0] + h[0];
          if (s < 0 && t > 0.45 && t < 1.2) x += 32 * sin((t - 0.45) * 20) * clamp((t - 0.45) * 6) * clamp((1.2 - t) * 6);
          C.arm(k, a[0], a[1], x, a[1] + h[1], h[2], { shadow: [0.5, 0.22, 0], dx: -s * 3 });
        }
        C.g = null;
      }
      S.sp.forEach((q) => C.pic("star", q.x, q.y, q.r, q.s, { a: clamp(q.a * 2) }));
    },
  });
})();
