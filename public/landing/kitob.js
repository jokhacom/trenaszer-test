// Kitob recites with such feeling that the pages fly off. One of them comes back.
(() => {
  const { scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot } = Clay;
  const L = 12.2,
    SL = 0.045,
    T = { burst: 4.35, grab: 6.1, plap: 7.75, blow: [8.75, 9.35], off: 9.95 };
  // each strong word sends one page up: [time, side, picture]
  const WORDS = [
    [1.02, 1, 1],
    [1.86, -1, 2],
    [2.7, 1, 3],
    [3.4, -1, 1],
    [T.burst, 1, 2],
    [T.burst + 0.05, -1, 3],
    [T.burst + 0.09, 1, 1],
    [T.burst + 0.14, -1, 2],
    [T.burst + 0.2, 1, 3],
  ];
  const st = {
    crouch: [
      [0, 0],
      [0.35, -0.09],
      [0.55, -0.09],
      [0.95, 0.09],
      [1.05, -0.05, "in"],
      [1.7, 0.06],
      [1.88, -0.06],
      [2.5, 0.08],
      [2.72, -0.06],
      [3.25, 0.08],
      [3.42, -0.06],
      [3.7, 0],
      [4.2, 0.22],
      [T.burst, -0.16, "in"],
      [4.9, -0.05],
      [5.4, 0],
      [6.0, 0],
      [6.6, -0.02],
      [7.0, 0.16],
      [7.5, 0.18],
      [T.plap, 0.14],
      [8.0, 0],
      [8.6, -0.08],
      [8.74, 0.06, "out"],
      [8.95, 0],
      [9.2, -0.09],
      [9.34, 0.08, "out"],
      [9.55, 0],
      [9.8, -0.14],
      [T.off, 0.12, "out"],
      [10.3, 0],
      [L, 0],
    ],
    lean: [
      [0, 0],
      [0.6, -0.03],
      [1.05, 0.11],
      [1.5, 0.06],
      [1.88, -0.13],
      [2.3, -0.07],
      [2.72, 0.12],
      [3.1, 0.06],
      [3.42, -0.11],
      [3.8, 0],
      [4.35, 0],
      [5.0, 0.02],
      [5.35, -0.05],
      [5.95, 0.04],
      [6.3, 0.02],
      [6.7, 0],
      [7.05, 0.2],
      [7.55, 0.21],
      [T.plap, 0.16],
      [7.95, -0.09],
      [8.3, 0.06],
      [8.6, -0.04],
      [9.7, -0.03],
      [9.82, -0.08],
      [T.off, 0.08, "out"],
      [10.4, 0],
      [11.2, 0],
      [L, 0],
    ],
    look: [
      [0, [0, 0]],
      [0.5, [0, 8]],
      [3.6, [0, 6]],
      [4.9, [0, 4]],
      [5.05, [-12, 12], "out"],
      [5.35, [-12, 4]],
      [5.5, [13, 12], "out"],
      [6.1, [14, 8]],
      [6.5, [6, 0]],
      [6.8, [0, 0]],
      [9.95, [0, 4]],
      [10.1, [-13, 12], "out"],
      [10.6, [-14, 2]],
      [10.9, [0, 0]],
      [L, [0, 0]],
    ],
    wide: [
      [0, 0],
      [4.9, 0],
      [5.0, 1, "out"],
      [6.1, 0.7],
      [6.4, 0],
      [10.0, 0],
      [10.1, 0.5, "out"],
      [10.7, 0],
      [L, 0],
    ],
    joy: (t) => (t > 0.62 && t < 4.85) || (t > 6.45 && t < T.plap) || (t > 11.15 && t < 11.85),
    blinks: [0.2, 5.4, 6.3, 10.05, 10.75, 12.0],
    Lh: [
      [0, [-56, -110, 0]],
      [0.4, [-92, -70, 8]],
      [0.9, [-64, -100, 0]],
      [1.5, [-60, -100, 0]],
      [1.7, [-90, -80, 0]],
      [1.9, [-108, 74, -14], "back"],
      [2.45, [-116, 50, -14]],
      [2.75, [-70, -100, 4]],
      [3.2, [-90, -80, 0]],
      [3.44, [-100, 88, -14], "back"],
      [3.8, [-108, 40, -10]],
      [4.2, [-84, -92, 6]],
      [4.38, [-84, 118, -10], "out"],
      [4.8, [-92, 104, -10]],
      [5.2, [-104, -20, 4]],
      [5.9, [-66, -104, 0]],
      [6.5, [-70, -100, 0]],
      [7.0, [-104, -74, 10]],
      [T.plap, [-104, -74, 10]],
      [7.86, [-120, 36, -8], "out"],
      [8.6, [-114, 10, -8]],
      [9.6, [-104, -50, 0]],
      [9.96, [-88, -92, 0]],
      [10.4, [-60, -108, 0]],
      [11.1, [-60, -108, 0]],
      [11.4, [-104, -52, 12]],
      [11.8, [-104, -52, 12]],
      [L, [-56, -110, 0]],
    ],
    Rh: [
      [0, [56, -110, 0]],
      [0.4, [92, -70, -8]],
      [0.85, [80, -90, 0]],
      [1.07, [108, 74, 14], "back"],
      [1.6, [116, 50, 14]],
      [1.95, [70, -100, -4]],
      [2.5, [88, -84, 0]],
      [2.74, [100, 88, 14], "back"],
      [3.2, [112, 44, 12]],
      [3.5, [66, -100, 0]],
      [4.2, [84, -92, -6]],
      [4.38, [84, 118, 10], "out"],
      [4.8, [92, 104, 10]],
      [5.2, [104, -20, -4]],
      [5.75, [96, 60, 8]],
      [6.05, [84, 116, 8], "in"],
      [6.4, [104, 66, 10]],
      [6.75, [104, 30, 10]],
      [7.05, [64, -100, 0]],
      [T.plap, [64, -100, 0]],
      [7.86, [120, 36, 8], "out"],
      [8.6, [114, 10, 8]],
      [9.6, [104, -50, 0]],
      [9.96, [88, -92, 0]],
      [10.4, [60, -108, 0]],
      [L, [56, -110, 0]],
    ],
  };
  const talk = [1.02, 1.3, 1.55, 1.86, 2.1, 2.35, 2.7, 2.95, 3.15, 3.4, 3.62, T.burst, 4.6];
  scene("kitob", {
    L,
    still: 4.62,
    view: { x: 8, w: 1180, h: 1000 },
    pics: ["bookB", "arm_kL", "arm_kR", "kFootL", "kFootR", "page1", "page2", "page3"],
    setup(C, S) {
      S.A = C.actor({ H: 578 });
      S.p = [];
      S.fl = { a: 0, v: 0 };
    },
    step(C, S, t, dt, past) {
      const A = S.A;
      for (const [w, s, n] of WORDS)
        if (past(w))
          S.p.push({
            x: s * 30,
            y: 560,
            vx: s * (230 + ((S.p.length * 61) % 210)),
            vy: 1150 + ((S.p.length * 67) % 260),
            r: s * -0.2,
            w: -s * (1 + (S.p.length % 3) * 0.5),
            f: 0,
            fw: 3 + (S.p.length % 3),
            n,
            age: 0,
            ph: S.p.length,
          });
      if (past(T.burst)) C.jump(A, 700);
      if (past(T.plap)) {
        A.sv += 3;
        A.lv -= 1.4;
        S.fl.v += 9;
      }
      for (const b of T.blow)
        if (past(b)) {
          S.fl.v += 17;
          A.sv += 1.5;
        }
      if (past(T.off)) {
        A.sv += 3;
        const q = S.face || [0, 330];
        S.p.push({ x: q[0], y: q[1], vx: -620, vy: 760, r: 0.05, w: 3, f: 0, fw: 6, n: 1, age: 1, ph: 2, s: 1.16 });
      }
      S.fl.v += (-260 * S.fl.a - 9 * S.fl.v) * dt;
      S.fl.a = max(0, S.fl.a + S.fl.v * dt);
      // paper: thrown up fast, then it swings down slowly
      S.p = S.p.filter((p) => {
        p.age += dt;
        const d = p.vy > 0 ? 1.2 : 3.6;
        p.vy += (-1500 - d * p.vy) * dt;
        if (p.vy < 0) {
          p.vx += (sin(p.age * 3 + p.ph) * 520 - p.vx * 1.6 + (abs(p.x) < 400 ? (p.x < 0 ? -1 : 1) * 1500 : 0)) * dt;
          p.r += (sin(p.age * 3 + p.ph + 1) * 0.5 - p.r) * dt * 3;
        } else {
          p.r += p.w * dt;
          p.vx -= p.vx * 0.4 * dt;
        }
        p.f += p.fw * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < 14) {
          p.y = 14;
          p.lie = (p.lie || 0) + dt;
        }
        return !(p.lie > 1.1) && abs(p.x) < 1100;
      });
      C.moveBody(A, dt, K(t, st.crouch), K(t, st.lean));
      C.gaze(
        A,
        dt,
        K(t, st.look),
        K(t, [
          [0, 1],
          [0.3, 1],
          [0.5, 0],
          [6.5, 0],
          [10.8, 0],
          [11, 1],
          [L, 1],
        ]),
        380,
      );
      const near = talk.filter((b) => b <= t).pop(),
        sp = t > 1 && t < 4.95 && near && t - near < (t > T.burst ? 0.5 : 0.17);
      C.say(A, dt, sp || (t > 4.95 && t < 5.9) || (t > T.off && t < 10.7) ? "open" : "smile");
    },
    render(C, S, t) {
      const A = S.A,
        br = 0.008 * sin(S.clock * 2.4),
        F = C.warp(A, { up: 40 - max(0, A.sq) * 28, sq: A.sq + br, bulge: 0.16 }),
        lift = clamp(A.y / 260);
      C.blob(4, 4, 540 * (1 - 0.3 * lift), 84 * (1 - 0.3 * lift), 0.5 * (1 - 0.5 * lift));
      C.dust();
      // a page is a soft sheet: it curls while it flies and lies flat on the floor
      const page = (p) => {
        const s = p.s || 0.62,
          w = 210 * s,
          h = 270 * s,
          g = clamp((p.lie || 0) * 6),
          fx = mix(cos(p.f) * 0.35 + 0.75, 1, g),
          cu = mix(1, 0, g) * 38,
          al = clamp((1.1 - (p.lie || 0)) * 3),
          q = place(p.x, p.y + (1 - g) * 60, p.r * (1 - g));
        if (p.lie || p.y < 260) C.shade(p.x, w, max(0, p.y - 14), 0.4 * al, 26);
        C.draw(
          "page" + p.n,
          (u, v) => {
            const X = (u - 0.5) * w * fx + (v - 0.5) * g * 46,
              Y = (0.5 - v) * h * mix(1, 0.16, g) + sin(u * PI + p.f) * cu * (0.4 + v);
            return q(X, Y);
          },
          { n: 7, m: 7, a: al, lit: mix(0.93 + 0.07 * cos(p.f), 1, g) },
        );
      };
      S.p.filter((p) => p.age < 0.24 || p.lie).forEach(page);
      const fy = A.y > 0 ? max(0, A.y - min(30, A.y * 0.3)) : 0,
        dg = min(0.3, A.y / 260);
      [
        ["kFootL", -1],
        ["kFootR", 1],
      ].forEach(([n, s]) => {
        const p = place(10 + s * (100 + max(0, A.sq) * 50) - A.lean * 20, fy, s * -dg * 0.9);
        C.draw(n, (u, v) => p((u - 0.5) * 164, (1 - v) * 122 - 2), { mark: 2 });
      });
      const b = F(0, 0);
      C.blob(b[0], b[1] + 14, 420, 90, 0.5, [0.18, 0.05, 0.3], { inside: 2 });
      C.draw("bookB", (u, v) => F((u - 0.5) * 466, (1 - v) * 582 - 2), { n: 14, m: 16, mark: 1 });
      C.face(A, F, {
        x: 44,
        y: 366,
        eye: 78,
        s: 0.96,
        near: 0.96,
        my: 290,
        slope: SL,
        blink: C.blink(t, st.blinks),
        joy: st.joy(t),
        wide: K(t, st.wide),
        mx: 0,
        ...(t > T.plap && t < T.off ? { mouth: "none", eyes: 0 } : {}),
      });
      // the page he catches, reads, and then wears on his nose
      if (t > 5.2 && t < T.off) {
        const a = F(214, 262),
          h = K(t, st.Rh),
          hand = [a[0] + h[0] + 46, a[1] + h[1] + 104, -0.12],
          fc = F(44, 336),
          fa = F(100, 339),
          face = [fc[0], fc[1], Math.atan2(fa[1] - fc[1], fa[0] - fc[0])];
        S.face = face;
        const k1 = clamp((t - 5.2) / (T.grab - 5.2)),
          fall = [
            mix(420, hand[0], k1) + sin(k1 * 7) * 46 * (1 - k1),
            mix(1130, hand[1], k1),
            sin(k1 * 7 + 1) * 0.4 * (1 - k1) - 0.12 * k1,
          ],
          k2 = clamp((t - 6.85) / (T.plap - 6.85)),
          up = [
            mix(hand[0], face[0], E.in(k2)) + 90 * sin(PI * k2),
            mix(hand[1], face[1], E.in(k2)) + 420 * 4 * k2 * (1 - k2) * 0.5,
            mix(-0.12, face[2] - PI * 2, E.io(k2)),
          ];
        const p = t < T.grab ? fall : t < 6.85 ? hand : t < T.plap ? up : face,
          on = t > T.plap,
          s = on ? 1.16 : mix(0.74, 1.16, k2),
          w = 210 * s,
          H = 270 * s,
          fl = S.fl.a,
          q = place(p[0], p[1], p[2]);
        const sheet = (dx, dy, o = {}) =>
          C.draw(
            "page1",
            (u, v) => {
              const X = (u - 0.5) * w,
                Y = (0.5 - v) * H;
              if (on) {
                const lf = fl * v * v,
                  bump = 5 * sin(PI * u) * sin(PI * v);
                return q(X * (1 + lf * 0.12) + dx, Y + lf * 120 + bump + dy);
              }
              return q(
                X * (t < T.grab ? 0.8 + 0.2 * cos(t * 7) : 1) + dx,
                Y + sin(u * PI + t * 5) * 14 * (t < 6.85 && t > T.grab ? 0.5 : 1) + dy,
              );
            },
            { n: 8, m: 10, ...o },
          );
        if (on) sheet(8, -16, { tint: [0.16, 0.03, 0.3], a: 0.32, inside: 1 });
        sheet(0, 0);
        // under the paper his eyes still show as two soft bumps
        if (on)
          for (const e of [-1, 1]) {
            const z = q(e * 66, 26);
            C.blob(z[0], z[1], 58, 74, 0.13, [0.3, 0.12, 0.4]);
          }
      }
      for (const [k, s, tr, x, y] of [
        ["kL", -1, st.Lh, -212, 258],
        ["kR", 1, st.Rh, 214, 268],
      ]) {
        const a = F(x, y),
          h = K(t, tr);
        let hx = a[0] + h[0],
          hy = a[1] + h[1];
        if (t > 7.85 && t < 9.5) {
          const q = clamp((t - 7.85) * 6) * clamp((9.5 - t) * 4);
          hy += 34 * sin(t * 24 + s) * q;
          hx += 10 * cos(t * 24) * q;
        }
        C.arm(k, a[0], a[1], hx, hy, h[2], { shadow: [0.16, 0.03, 0.3], dx: -s * 3 });
      }
      S.p.filter((p) => p.age >= 0.24 && !p.lie).forEach(page);
    },
  });
})();
