// Nolik thinks a zero means nothing. Then a one comes to stand beside him, and together they are ten.
(() => {
  const { scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot } = Clay;
  const X0 = 186,
    X1 = -304,
    L = 12;
  // the one hops in, nudges, and hops away again
  // -9 stands for the edge of the screen; a wide screen gives him a longer way, right along the words
  const WAY = [
    [1.42, 1.84, -9, -3],
    [1.96, 2.38, -3, -2],
    [2.5, 2.92, -2, -620],
    [3.0, 3.42, -620, -460],
    [3.5, 3.92, -460, X1],
    [10.35, 10.77, X1, -620],
    [10.85, 11.27, -620, -2],
    [11.35, 11.9, -2, -9],
  ];
  let edge = -830;
  const at = (v) => (v > -10 ? mix(-760, edge, { 9: 1, 3: 0.62, 2: 0.3 }[-v]) : v);
  const T = { nudge: 4.75, get: 5.55, both: 6.25, pop: 7.5, catch: 8.42, toss: 9.3, back: 9.95 };
  const st = {
    crouch: [
      [0, 0.05],
      [0.4, 0.14],
      [1.0, 0.14],
      [1.45, -0.03],
      [1.6, -0.03],
      [2.2, 0.17],
      [3.0, 0.15],
      [3.6, 0.1],
      [4.1, 0.02],
      [4.9, 0.02],
      [5.5, 0],
      [5.95, 0],
      [6.15, 0.2],
      [6.25, -0.1, "in"],
      [6.6, 0],
      [6.9, 0.05],
      [7.45, -0.06],
      [7.55, -0.04],
      [7.9, 0],
      [8.4, 0],
      [8.6, 0.1],
      [9.1, 0.06],
      [9.6, 0],
      [10.4, 0],
      [11.4, 0],
      [L, 0.05],
    ],
    lean: [
      [0, 0.02],
      [0.5, 0.05],
      [2.4, 0.05],
      [3.0, -0.03],
      [4.0, -0.05],
      [4.72, -0.03],
      [4.84, 0.13, "out"],
      [5.2, -0.02],
      [5.6, -0.05],
      [6.2, 0],
      [7.4, 0],
      [7.8, -0.04],
      [8.4, -0.07],
      [9.4, -0.05],
      [10, 0],
      [L, 0.02],
    ],
    look: [
      [0, [0, -10]],
      [1.0, [4, -14]],
      [1.5, [2, 4]],
      [2.2, [0, -14]],
      [2.72, [0, -14]],
      [2.86, [-15, -2], "out"],
      [4.6, [-14, 4]],
      [5.0, [-14, 4]],
      [5.2, [0, 0]],
      [5.55, [0, 0]],
      [5.7, [-14, 3], "out"],
      [6.0, [0, 4]],
      [7.55, [0, 4]],
      [7.75, [-6, 13], "out"],
      [8.4, [-14, 9]],
      [9.3, [-14, 5]],
      [9.6, [-7, 13]],
      [9.95, [0, 9]],
      [10.2, [0, 0]],
      [10.5, [-14, 0]],
      [11.6, [-14, 0]],
      [L, [0, -10]],
    ],
    sad: [
      [0, 1],
      [2.8, 1],
      [3.1, 0.3],
      [4.6, 0.2],
      [5.2, 0],
      [11.6, 0],
      [L, 1],
    ],
    wide: [
      [0, 0],
      [2.78, 0],
      [2.92, 0.8, "out"],
      [3.6, 0.4],
      [4.4, 0],
      [4.76, 0],
      [4.86, 0.8, "out"],
      [5.3, 0],
      [5.5, 0],
      [5.62, 1, "out"],
      [6.0, 0],
      [7.5, 0],
      [7.62, 1, "out"],
      [8.4, 0.5],
      [8.7, 0],
      [L, 0],
    ],
    // the hole is his mouth: [width, height, how much it smiles]
    hole: [
      [0, [0.62, 0.5, -1]],
      [1.4, [0.6, 0.5, -1]],
      [1.6, [0.5, 0.34, 0]],
      [2.2, [0.62, 0.5, -1]],
      [2.8, [0.62, 0.5, -1]],
      [2.94, [0.86, 0.8, 0], "out"],
      [3.7, [0.8, 0.55, 0]],
      [4.5, [0.9, 0.5, 0.6]],
      [4.78, [0.9, 0.5, 0.6]],
      [4.88, [0.8, 0.9, 0], "out"],
      [5.4, [0.8, 0.5, 0]],
      [5.62, [1.0, 1.02, 0], "back"],
      [6.0, [1.25, 0.62, 1]],
      [6.9, [1.3, 0.56, 1]],
      [7.5, [1.34, 0.5, 1.1]],
      [7.62, [0.8, 0.82, 0], "out"],
      [8.4, [0.85, 0.7, 0]],
      [8.7, [1.2, 0.55, 0.9]],
      [9.9, [1.2, 0.55, 0.9]],
      [10.02, [1.3, 0.66, 1], "out"],
      [11.4, [1.15, 0.5, 0.8]],
      [L, [0.62, 0.5, -1]],
    ],
    puff: [
      [0, 1],
      [6.55, 1],
      [7.45, 1.13],
      [7.55, 1.02, "out"],
      [L, 1],
    ],
    joy: (t) => (t > 6.3 && t < 7.4) || (t > 8.75 && t < 9.25) || (t > 10.0 && t < 10.4),
    blinks: [0.7, 1.5, 2.1, 3.3, 4.3, 5.25, 5.4, 8.6, 10.5, 11.7],
    Lh: [
      [0, [-34, -122, 0]],
      [1.2, [-34, -122, 0]],
      [1.5, [-66, -96, 8]],
      [2.1, [-34, -122, 0]],
      [2.9, [-40, -118, 0]],
      [4.2, [-60, -108, 4]],
      [5.4, [-76, -96, 6]],
      [6.1, [-94, -66, 10]],
      [6.3, [-88, 116, -12], "out"],
      [6.62, [-92, 104, -12]],
      [6.95, [-108, -56, 20]],
      [7.5, [-116, -40, 20]],
      [7.64, [-120, 40, -10], "out"],
      [8.4, [-116, 30, -10]],
      [8.7, [-60, -108, 6]],
      [9.3, [-64, -106, 6]],
      [9.8, [-104, 78, -12]],
      [10.1, [-104, 78, -12]],
      [10.5, [-90, 108, -12]],
      [11.3, [-90, 108, -12]],
      [11.7, [-50, -114, 0]],
      [L, [-34, -122, 0]],
    ],
    Rh: [
      [0, [34, -122, 0]],
      [1.2, [34, -122, 0]],
      [1.5, [66, -96, -8]],
      [2.1, [34, -122, 0]],
      [2.9, [40, -118, 0]],
      [5.4, [56, -108, 0]],
      [6.1, [94, -66, -10]],
      [6.3, [88, 116, 12], "out"],
      [6.62, [92, 104, 12]],
      [6.95, [108, -56, -20]],
      [7.5, [116, -40, -20]],
      [7.64, [120, 40, 10], "out"],
      [8.4, [90, -70, -8]],
      [9.3, [60, -108, -4]],
      [9.8, [104, 78, 12]],
      [10.1, [104, 78, 12]],
      [10.5, [60, -108, -4]],
      [L, [34, -122, 0]],
    ],
  };
  const oneCrouch = [
      [0, 0],
      [2.4, 0],
      [4.55, 0],
      [4.72, 0.06],
      [5.0, 0],
      [6.0, 0],
      [6.15, 0.18],
      [6.25, -0.1, "in"],
      [6.6, 0],
      [T.catch, 0],
      [9.05, 0],
      [9.2, 0.2],
      [T.toss, -0.12, "in"],
      [9.6, 0],
      [10.2, 0],
      [L, 0],
    ],
    oneLean = [
      [0, 0],
      [2.5, 0.05],
      [3.9, 0.05],
      [4.1, 0],
      [4.55, -0.06],
      [4.75, 0.16, "in"],
      [5.05, 0],
      [6.7, 0],
      [7.5, 0],
      [8.0, 0.03],
      [10.2, 0],
      [10.4, -0.07],
      [11.8, -0.07],
      [L, 0],
    ];
  scene("nolik", {
    L,
    still: 7.2,
    view: { x: 16, w: 1160, h: 960 },
    pics: ["hatG", "tassel", "lash", "zeroB", "one", "arm_zL", "arm_zR", "zFootL", "zFootR", "star"],
    setup(C, S) {
      S.A = C.actor({ x: X0, H: 562 });
      S.O = C.actor({ x: X1 - 500, H: 527 });
      S.st = [];
    },
    wrap(C, S) {
      S.st = [];
    },
    step(C, S, t, dt, past) {
      const A = S.A,
        O = S.O;
      if (past(T.both)) {
        C.jump(A, 760);
        C.jump(O, 800);
        S.st = [...Array(9)].map((_, i) => ({
          x: -20,
          y: 520,
          vx: (i - 4) * 150,
          vy: 700 + ((i * 37) % 5) * 90,
          r: i,
          vr: (i % 2 ? 1 : -1) * 5,
          s: 0.34 + (i % 3) * 0.1,
        }));
      }
      S.st.forEach((p) => {
        p.vy -= 1500 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        if (p.y < 22) {
          p.y = 22;
          p.vy = p.vy < -200 ? p.vy * -0.45 : 0;
          p.vx *= 0.6;
          p.vr *= 0.4;
        }
      });
      if (past(T.nudge)) {
        A.lv += 1.1;
        A.bv -= 2;
      }
      if (past(T.pop)) {
        A.sv += 2.4;
      }
      if (past(T.back)) A.sv += 4.6;
      if (past(T.catch)) O.sv += 4;
      C.moveBody(A, dt, K(t, st.crouch), K(t, st.lean));
      C.gaze(
        A,
        dt,
        K(t, st.look),
        K(t, [
          [5.0, 0],
          [5.2, 1],
          [5.5, 1],
          [5.6, 0],
          [6.6, 0],
          [6.8, 1],
          [7.4, 1],
          [7.5, 0],
          [L, 0],
        ]),
        440,
        0.7,
      );
      // the one
      if (C.view) edge = min(-830, C.view.x - C.view.hw - 230);
      const ONE = WAY.map((q) => [q[0], q[1], at(q[2]), at(q[3])]),
        h = ONE.find((q) => t >= q[0] && t < q[1]);
      for (const q of ONE) {
        if (past(q[1]) && q[3] > edge + 9) {
          O.sv += 6.5;
          C.puff(q[3], 6, 0.7);
          C.thump(q[3], 0.9);
        }
        if (past(q[0] - 0.1)) O.sv += 2;
      }
      let y = 0;
      if (h) {
        const k = (t - h[0]) / (h[1] - h[0]);
        O.x = mix(h[2], h[3], k);
        y = 4 * k * (1 - k) * (130 + clamp((abs(h[3] - h[2]) - 180) / 400) * 150);
      } else {
        const d = ONE.filter((q) => q[1] <= t).pop();
        O.x = d ? d[3] : edge;
      }
      S.oy = y;
      C.moveBody(O, dt, K(t, oneCrouch) + (S.A.tap >= 0 ? 0.1 : 0), K(t, oneLean));
      C.gaze(
        O,
        dt,
        K(t, [
          [0, [7, 0]],
          [4.6, [7, 0]],
          [5.0, [7, 2]],
          [5.2, [0, 0]],
          [5.6, [7, 3], "out"],
          [6.0, [0, 2]],
          [7.5, [0, 2]],
          [7.7, [6, 10], "out"],
          [T.catch, [3, 13]],
          [8.6, [3, 11]],
          [8.9, [0, 0]],
          [9.3, [7, 9]],
          [9.95, [7, 4]],
          [10.3, [0, 0]],
          [10.4, [-7, 0]],
          [L, [-7, 0]],
        ]),
        0.2,
        380,
        0.7,
      );
    },
    render(C, S, t) {
      const A = S.A,
        O = S.O,
        br = 0.008 * sin(S.clock * 2.4),
        F = C.warp(A, { up: 42 - max(0, A.sq) * 26, sq: A.sq + br, grow: K(t, st.puff), bulge: 0.22 });
      const oy = S.oy || 0;
      if (O.x > edge + 5) {
        C.shade(O.x, 400, oy + O.y, 0.5, 70);
      }
      const lift = clamp(A.y / 260);
      C.blob(A.x + 6, 4, 470 * (1 - 0.3 * lift), 80 * (1 - 0.3 * lift), 0.5 * (1 - 0.5 * lift));
      C.dust();
      S.st.forEach((p) => {
        const a = clamp((8.3 - t) * 2);
        C.pic("star", p.x, p.y, p.r, p.s, { a });
      });
      // the one, with a simple face
      const OF = C.warp(O, { up: oy, sq: O.sq - br, bulge: 0.18 });
      if (O.x > edge + 5) C.draw("one", (u, v) => OF((u - 0.5) * 392, (1 - v) * 527.5 - 2), { n: 10, m: 12 });
      if (O.x > edge + 5)
        C.face(O, OF, {
          x: 10,
          y: 398,
          eye: 37,
          s: 0.56,
          my: 330,
          blink: C.blink(t, [3.2, 4.35, 5.3, 7.0, 8.95, 10.3]),
          joy: (t > 6.3 && t < 7.3) || (t > 8.55 && t < 8.9),
          mx: 10,
          mouth: (t > 6.2 && t < 6.7) || (t > 7.6 && t < 8.5) ? "open" : "smile",
        });
      // feet
      const fy = A.y > 0 ? max(0, A.y - min(30, A.y * 0.3)) : 0,
        dg = min(0.3, A.y / 260);
      [
        ["zFootL", -1],
        ["zFootR", 1],
      ].forEach(([n, s]) => {
        const p = place(A.x + s * (92 + max(0, A.sq) * 50) - A.lean * 20, fy, s * -dg * 0.9);
        C.draw(n, (u, v) => p((u - 0.5) * 163, (1 - v) * 121.5 - 2), { mark: 2 });
      });
      const b = F(0, 0);
      C.blob(b[0], b[1] + 10, 330, 90, 0.5, [0.45, 0.08, 0.1], { inside: 2 });
      // the ring: the hole changes its shape, the outside stays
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
        { n: 46, m: 52, mark: 1 },
      );
      C.face(A, F, {
        y: 470,
        eye: 66,
        s: 0.78,
        my: 0,
        blink: C.blink(t, st.blinks),
        joy: st.joy(t),
        wide: K(t, st.wide),
        sad: K(t, st.sad),
        mouth: "none",
        girl: 1,
      });
      // worried brows, only while he is sad
      const sad = K(t, st.sad);
      if (sad > 0.02)
        for (const s of [-1, 1])
          C.draw(
            "smile",
            (u, v) => {
              const px = (u - 0.5) * 62,
                py = (0.5 - v) * -20,
                a = s * -0.42,
                x = s * 70 + A.ex * 0.6 + px * cos(a) - py * sin(a),
                y = 530 + A.ey * 0.5 + px * sin(a) + py * cos(a);
              return F(x, y);
            },
            { n: 3, m: 2, a: sad },
          );
      // the skullcap: on him, up like a cork, on the one, and back
      const on = (A_, f, x, y, tilt, s) => {
        const p = f(x, y),
          q = f(x + 20, y);
        return [p[0], p[1] + A_.hat, Math.atan2(q[1] - p[1], q[0] - p[0]) + A_.hr + tilt, s];
      };
      const mine = on(A, F, 6, 512, 0.03, 0.66),
        his = on(O, OF, 34, 480, -0.06, 0.6);
      const fly = (a, b, k, h, sp) => [
        mix(a[0], b[0], k),
        mix(a[1], b[1], k) + 4 * k * (1 - k) * h,
        mix(a[2], b[2], k) + sp * PI * 2 * E.io(k),
        mix(a[3], b[3], k),
      ];
      const p =
          t < T.pop
            ? mine
            : t < T.catch
              ? fly(mine, his, (t - T.pop) / (T.catch - T.pop), 230, 1)
              : t < T.toss
                ? his
                : t < T.back
                  ? fly(his, mine, (t - T.toss) / (T.back - T.toss), 190, -1)
                  : mine,
        free = (t > T.pop && t < T.catch) || (t > T.toss && t < T.back);
      C.hat(p[0], p[1], p[2], p[3], {
        under: !free && p === mine,
        sa: 0.5,
        shadow: [0.45, 0.06, 0.08],
        q: free ? 0 : clamp(-A.sv * 0.012, -0.05, 0.09),
        girl: 1,
        swing: clamp(-A.hr * 1.6 - A.lv * 0.1 + 0.05 * sin(S.clock * 2.2), -0.7, 0.7),
      });
      for (const [k, s, tr] of [
        ["zL", -1, st.Lh],
        ["zR", 1, st.Rh],
      ]) {
        const a = F(s * 196, 262),
          h = K(t, tr);
        let x = a[0] + h[0],
          y = a[1] + h[1];
        if (s < 0 && t > 10.5 && t < 11.4) {
          x += 32 * sin((t - 10.5) * 20) * clamp((t - 10.5) * 6) * clamp((11.4 - t) * 6);
        }
        C.arm(k, a[0], a[1], x, y, h[2], { shadow: [0.5, 0.06, 0.1], dx: -s * 3 });
      }
    },
  });
})();
