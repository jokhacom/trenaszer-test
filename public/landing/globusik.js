// Globusik measures everything. This time the tape measure measures him.
(() => {
  const { scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot } = Clay;
  const L = 12.6,
    X0 = 10,
    PX = -462,
    TILT = 0.302,
    R = 203,
    CY = 349;
  const T = { hook: 1.15, h1: 2.45, h2: 3.1, snap: 4.15, stop: 6.35, read: 8.0, pop: 9.75, b1: 10.65, b2: 11.2 };
  const st = {
    x: [
      [0, X0],
      [2.45, X0],
      [2.72, X0 + 65, "lin"],
      [3.1, X0 + 65],
      [3.37, X0 + 125, "lin"],
      [T.snap, X0 + 125],
      [4.6, X0 + 60, "out"],
      [6.3, X0 + 40],
      [10.65, X0 + 40],
      [10.92, X0 + 20, "lin"],
      [L, X0],
    ],
    crouch: [
      [0, 0],
      [0.4, 0.05],
      [0.8, 0.13],
      [1.1, -0.1, "in"],
      [1.5, 0],
      [2.3, 0.15],
      [2.45, -0.08, "in"],
      [2.8, 0.05],
      [3.0, 0.14],
      [3.1, -0.08, "in"],
      [3.5, 0.02],
      [4.1, 0.04],
      [4.2, -0.12, "out"],
      [4.6, 0],
      [6.3, -0.02],
      [6.4, 0.12, "out"],
      [6.9, 0],
      [8.0, 0.05],
      [8.7, 0.03],
      [9.3, 0.13],
      [9.7, 0.16],
      [T.pop, -0.14, "in"],
      [10.2, 0],
      [L, 0],
    ],
    lean: [
      [0, 0],
      [0.5, -0.05],
      [1.15, -0.14],
      [1.5, -0.04],
      [2.2, 0.03],
      [3.4, 0.1],
      [4.1, 0.17],
      [T.snap, 0.16],
      [4.3, -0.1, "out"],
      [4.6, 0],
      [6.3, 0],
      [7.6, 0],
      [L, 0],
    ],
    look: [
      [0, [0, 0]],
      [0.4, [-14, 6]],
      [1.1, [-15, 12]],
      [1.5, [0, 0]],
      [2.3, [12, 0]],
      [3.4, [12, 0]],
      [3.6, [-14, 6]],
      [4.1, [-15, 5]],
      [4.2, [-10, 2]],
      [6.3, [0, 0]],
      [7.55, [0, 0]],
      [7.7, [-10, -4]],
      [8.0, [0, -17]],
      [8.7, [3, -17]],
      [8.95, [0, 0]],
      [9.8, [0, 4]],
      [10.3, [0, 0]],
      [L, [0, 0]],
    ],
    wide: [
      [0, 0],
      [3.55, 0],
      [3.7, 0.5],
      [4.1, 0.9],
      [4.3, 1.2, "out"],
      [6.3, 1],
      [6.5, 0],
      [7.5, 0.2],
      [7.7, 0.6, "out"],
      [8.1, 0.2],
      [8.8, 0],
      [9.6, 0.2],
      [9.8, 0],
      [L, 0],
    ],
    joy: (t) => (t > 1.4 && t < 2.2) || (t > 8.85 && t < 9.25) || (t > 9.8 && t < 10.5),
    blinks: [0.15, 0.95, 2.35, 3.3, 7.45, 7.62, 8.3, 9.45, 10.6, 11.6, 12.2],
    // how far the ball has turned, and how many loops of tape hold him
    turn: [
      [0, 0],
      [T.snap, 0],
      [4.7, 5, "in"],
      [5.7, 27, "lin"],
      [T.stop, PI * 10, "out"],
      [T.pop, PI * 10],
      [10.45, PI * 12, "out"],
      [L, PI * 12],
    ],
    wrap: [
      [0, 0],
      [4.35, 0],
      [6.0, 4, "lin"],
      [T.pop, 4],
      [10.1, 0, "out"],
      [L, 0],
    ],
    dizzy: [
      [0, 0],
      [6.2, 0],
      [6.4, 1],
      [7.1, 1],
      [7.5, 0],
      [L, 0],
    ],
    Lh: [
      [0, [-70, -104, 0]],
      [0.5, [-104, -30, 6]],
      [T.hook, [-120, 70, -8]],
      [1.5, [-100, 60, -8]],
      [2.3, [-80, -92, 6]],
      [2.6, [-104, -10, 0]],
      [4.1, [-120, 6, 0]],
      [4.3, [-110, 100, -10], "out"],
      [4.7, [-60, -96, 0]],
      [T.pop, [-60, -96, 0]],
      [9.9, [-90, 116, -10], "out"],
      [10.4, [-98, 100, -10]],
      [10.9, [-70, -100, 0]],
      [L, [-70, -104, 0]],
    ],
    Rh: [
      [0, [96, -74, -8]],
      [1.0, [90, -80, -8]],
      [1.5, [104, -56, -10]],
      [2.0, [104, -40, -10]],
      [2.4, [96, -74, -8]],
      [3.5, [112, -20, -8]],
      [4.1, [124, 14, -6]],
      [4.3, [110, 100, 10], "out"],
      [4.7, [60, -96, 0]],
      [T.pop, [60, -96, 0]],
      [9.9, [90, 116, 10], "out"],
      [10.4, [98, 100, 10]],
      [10.9, [96, -74, -8]],
      [L, [96, -74, -8]],
    ],
  };
  scene("globusik", {
    L,
    still: 7.0,
    view: { x: 0, w: 1260, h: 1000 },
    pics: ["stand", "ballA", "ballS", "ballM", "arm_gL", "arm_gR", "case", "tape", "hook", "pencil", "swirl", "star"],
    setup(C, S) {
      S.A = C.actor({ H: 600, x: X0 });
      S.w = { a: 0, v: 0 };
      S.pen = { r: 0, v: 0 };
    },
    step(C, S, t, dt, past) {
      const A = S.A;
      A.x = K(t, st.x);
      if (past(T.h1) || past(T.h2) || past(T.b1)) C.jump(A, 480);
      if (past(1.12)) C.jump(A, 520);
      if (past(T.pop)) C.jump(A, 860);
      if (past(T.snap)) {
        S.pen.v += 1.6;
        A.sv -= 3;
      }
      if (past(T.stop)) A.sv += 3;
      if (past(T.hook)) S.pen.v -= 0.5;
      C.moveBody(
        A,
        dt,
        K(t, st.crouch),
        K(t, st.lean) +
          K(t, st.dizzy) * 0.09 * sin((t - 6.2) * 6.5) +
          (t > T.snap && t < 6.3 ? 0.05 * sin(t * 26) : 0) +
          (t > 3.6 && t < T.snap ? 0.012 * sin(t * 60) : 0),
      );
      spring(S.pen, "r", "v", 0, 60, 3.2, dt);
      C.gaze(
        A,
        dt,
        K(t, st.look),
        K(t, [
          [0, 1],
          [0.3, 0],
          [1.5, 0],
          [1.7, 1],
          [2.1, 1],
          [2.3, 0],
          [8.7, 0],
          [9.0, 1],
          [9.5, 1],
          [9.7, 0],
          [10.3, 1],
          [L, 1],
        ]),
        370,
      );
      C.say(A, dt, (t > 1.12 && t < 1.5) || (t > 3.65 && t < 7.4) || (t > 7.65 && t < 7.95) || (t > 9.76 && t < 10.5) ? "open" : "smile");
    },
    render(C, S, t) {
      const A = S.A,
        br = 0.006 * sin(S.clock * 2.4),
        F = C.warp(A, { up: 0, sq: A.sq * 0.8 + br, bulge: 0.1, pivot: 0 }),
        lift = clamp(A.y / 260),
        wr = K(t, st.wrap),
        turn = K(t, st.turn),
        rate = (K(t + 0.02, st.turn) - K(t - 0.02, st.turn)) / 0.04;
      C.shade(PX, 260, 0, 0.55, 50);
      if (t > 4.4 && t < T.b2) C.shade(X0 + 440, 300, 0, 0.45 * clamp((t - 4.4) * 4) * clamp((T.b2 - t) * 5), 36);
      C.blob(A.x + 10, 4, 330 * (1 - 0.3 * lift), 62 * (1 - 0.3 * lift), 0.55 * (1 - 0.5 * lift));
      C.dust();
      const strip = (p, q, sag, wob, w = 48, n = 26, tail = 0) => {
        const dx = q[0] - p[0],
          dy = q[1] - p[1],
          l = hypot(dx, dy) || 1,
          nx = -dy / l,
          ny = dx / l;
        C.draw(
          "tape",
          (u, v) => {
            const d = -sag * 4 * u * (1 - u) + wob * sin(u * 9 - t * 30) * u * (tail ? 1 : 1 - u);
            return [p[0] + dx * u + nx * (0.5 - v) * w, p[1] + dy * u + ny * (0.5 - v) * w + d, (u * l) / 170, v];
          },
          { n, m: 1 },
        );
      };
      // the pencil he is measuring
      const pr = S.pen.r,
        pb = place(PX, 0, pr);
      {
        const m = pb(0, 262);
        C.pic("pencil", m[0], m[1], pr, 1.06);
      }
      {
        const a = F(-16 + 184, 330),
          h = K(t, st.Rh),
          q = [a[0] + h[0] + 40, a[1] + h[1] - 34],
          p = pb(0, 526);
        if (t > T.hook && t < T.snap) {
          const ten = clamp((t - 2.4) / 1.4);
          strip([p[0] + 4, p[1] - 2], q, 90 * (1 - ten) + 6, t > 3.5 ? 5 : 0);
          C.pic("hook", p[0], p[1] - 8, 0.2, 0.95);
        }
      }
      // the ball really turns: each point of the round face looks up its own place on the map
      const cx = -16,
        tw = TILT,
        ct = cos(tw),
        stt = sin(tw),
        ball = (nm, o, spin) =>
          C.draw(
            nm,
            (u, v) => {
              const la = (v - 0.5) * PI,
                lo = (u - 0.5) * PI,
                Y = sin(la),
                X = sin(lo) * cos(la),
                px = X * ct - Y * stt,
                py = X * stt + Y * ct;
              let tx = px,
                ty = py;
              if (spin) {
                let q = (lo - turn + PI / 2) / PI,
                  f = Math.floor(q);
                q -= f;
                if (f % 2) q = 1 - q;
                const X2 = sin((q - 0.5) * PI) * cos(la);
                tx = X2 * ct - Y * stt;
                ty = X2 * stt + Y * ct;
              }
              const p = F(cx + px * R, CY + py * R);
              return [p[0], p[1], 0.5 + tx * 0.495, 0.5 - ty * 0.495];
            },
            { n: 40, m: 24, ...o },
          );
      ball("ballA", { mark: 1 }, true);
      const bl = clamp((abs(rate) - 6) / 12);
      ball("ballM", { a: bl * 0.85 }, true);
      ball("ballS", {}, false);
      if (bl > 0.1)
        for (const [y, k] of [
          [96, 1],
          [18, -1],
          [-70, 1],
          [-128, -1],
        ]) {
          const q = (t * 3.1 * k + y) % 1;
          C.draw("dot", (u, v) => F(cx + (u - 0.5) * 330 * cos(y / R) + 60 * sin(t * 19 + y), CY + y + (0.5 - v) * 20), {
            tint: [1, 1, 1],
            a: 0.55 * bl,
          });
        }
      C.draw("stand", (u, v) => F(41 + (u - 0.5) * 365.5 * 1, (1 - v) * 613.5 - 2), { n: 10, m: 18 });
      const dz = K(t, st.dizzy),
        fast = bl > 0.4;
      // face; while he spins it goes round with the ball
      const go = fast ? 0 : 1;
      if (go && dz < 0.5)
        C.face(A, F, { x: cx, y: 402, eye: 76, s: 0.96, my: 326, blink: C.blink(t, st.blinks), joy: st.joy(t), wide: K(t, st.wide) });
      else if (fast) {
        const n = 2;
        for (let i = 0; i < n; i++) {
          const a = turn * 1 + i * PI,
            z = cos(a);
          if (z > 0.15)
            for (const e of [-0.36, 0.36]) {
              const lo = a + e,
                X = sin(lo) * R * 0.97;
              C.draw("eyeL", (u, v) => F(cx + X + (u - 0.5) * 82 * max(0.2, cos(lo)) * 1.5, 402 + (0.5 - v) * 104), { a: 0.8 * z });
            }
        }
      } else {
        for (const e of [-1, 1]) {
          const p = F(cx + e * 78, 404);
          C.pic("swirl", p[0], p[1], -e * t * 9 - A.lean, 0.92, { fx: e });
        }
        A.mouth === "open" && C.draw("open", (u, v) => F(cx + (u - 0.5) * (74 + 8 * sin(t * 13)), 324 + (0.5 - v) * 66), { n: 2, m: 2 });
      }
      // tape loops round the ball
      const band = (i, k) => {
        const y0 = [-140, -98, -52, 166][i],
          tl = [0.08, -0.11, 0.1, -0.16][i];
        if (k <= 0) return;
        const r = sqrtc(y0) + 7;
        C.draw(
          "tape",
          (u, v) => {
            const lo = mix(-PI / 2, -PI / 2 + PI * k, u),
              X = sin(lo) * r,
              sag = -cos(lo) * (i === 3 ? -8 : 26),
              Y = y0 + sag + X * tl + (0.5 - v) * 46 * (0.82 + 0.18 * cos(lo)),
              p = F(cx + X, CY + Y);
            return [p[0], p[1], (lo * r) / 190 + i * 0.37 - turn * 0.8, v];
          },
          { n: 22, m: 1 },
        );
        C.draw(
          "dot",
          (u, v) => {
            const lo = mix(-PI / 2, -PI / 2 + PI * k, u),
              X = sin(lo) * r;
            return F(cx + X, CY + y0 - cos(lo) * (i === 3 ? -8 : 26) + X * tl - 26 + (0.5 - v) * 26);
          },
          { n: 16, m: 1, tint: [0.05, 0.1, 0.35], a: 0.0 },
        );
      };
      const sqrtc = (y) => Math.sqrt(max(0, R * R - y * y));
      // arms, the case and the free tape
      const arms = {};
      for (const [k, s, tr] of [
        ["gL", -1, st.Lh],
        ["gR", 1, st.Rh],
      ]) {
        const a = F(cx + s * 184, 330),
          h = K(t, tr);
        arms[k] = { k, s, a, h, x: a[0] + h[0], y: a[1] + h[1] };
      }
      const HK = pb(0, 526),
        cs = arms.gR,
        cp = [cs.x + 40, cs.y - 34];
      const lhand = [arms.gL.x - 10, arms.gL.y + 6];
      const drawCase = (x, y, r) => C.pic("case", x, y, r, 0.94);
      // snapped: the loose end whips round and round
      if (wr > 0) {
        for (let i = 0; i < 4; i++) band(i, clamp(wr - i));
      }
      if (t > T.snap && t < 6.2) {
        const k = clamp((t - T.snap) / 0.25),
          a = -turn * 1 + PI,
          len = 330 * (1 - clamp((t - 4.4) / 1.8)) + 60,
          c = F(cx, CY),
          e0 = [mix(HK[0], c[0] + cos(a) * (R + len), k), mix(HK[1], c[1] + sin(a) * 0.45 * (R + len * 0.5), k)];
        const s0 = t < 4.4 ? cp : [c[0] + cos(a) * R * 0.95, c[1] + sin(a) * R * 0.4];
        strip(s0, e0, 0, 40, 48, 26, 1);
        C.pic("hook", e0[0], e0[1], a, 0.85);
      }
      if (t >= 6.2 && t < T.pop) {
        // the end hangs in front of him, so he can read it
        const p0 = F(cx + 70, CY - 82),
          w = 0.22 * sin((t - 6.2) * 7) * Math.exp(-(t - 6.2) * 0.9),
          q0 = [p0[0] + sin(w) * 150, p0[1] - cos(w) * 150];
        strip(p0, q0, 0, 0, 46, 6);
        C.pic("hook", q0[0], q0[1], w, 0.9);
      }
      if (dz > 0)
        for (let i = 0; i < 4; i++) {
          const a = t * 4 + (i * PI) / 2,
            c = F(cx + 20, CY + 262);
          C.pic("star", c[0] + cos(a) * 190, c[1] + sin(a) * 38 + 20, t * 3 + i, 0.5 + 0.1 * -sin(a), { a: dz });
        }
      if (t >= T.pop && t < T.pop + 0.75) {
        const k = (t - T.pop) / 0.75,
          c = F(cx, CY);
        for (let i = 0; i < 3; i++) {
          const a = i * 2.1 + k * 7,
            r0 = R + 60 + k * 420,
            p = [c[0] + cos(a) * r0 * 0.5, c[1] + sin(a) * r0 * 0.4],
            q = [c[0] + cos(a + 0.8) * r0, c[1] + sin(a + 0.8) * r0 * 0.7];
          C.draw(
            "tape",
            (u, v) => {
              const dx = q[0] - p[0],
                dy = q[1] - p[1],
                l = hypot(dx, dy) || 1,
                d = 46 * sin(u * 7 + k * 12) + (0.5 - v) * 46;
              return [p[0] + dx * u - (dy / l) * d, p[1] + dy * u + (dx / l) * d, (u * l) / 170, v];
            },
            { n: 16, m: 1, a: clamp((1 - k) * 2.5) },
          );
        }
      }
      const pinned = wr > 0.6 && t < T.pop;
      for (const q of [arms.gL, arms.gR]) {
        if (fast || (pinned && t > 4.7)) {
          if (pinned && !fast) {
            const hnd = F(cx + q.s * 206, 246);
            C.arm(q.k, q.a[0], q.a[1] - 10, hnd[0] + q.s * 22, hnd[1] - 40, 0, { shadow: [0.03, 0.1, 0.3], dx: -q.s * 3 });
          }
          continue;
        }
        C.arm(q.k, q.a[0], q.a[1], q.x, q.y, q.h[2], { shadow: [0.03, 0.1, 0.3], dx: -q.s * 3 });
      }
      if (pinned && !fast && t > 4.7) for (const i of [0]) band(i, clamp(wr - i));
      // the case: in his hand, on the floor, and back in his hand
      const fl0 = [X0 + 400, 78];
      if (t < T.snap) drawCase(cp[0], cp[1], -0.1);
      else if (t < 4.75) {
        const k = (t - T.snap) / 0.6,
          p = F(cx + 236, 330);
        drawCase(mix(p[0] + 60, fl0[0] + 40, k), mix(p[1], 79, k) + 4 * k * (1 - k) * 190, -k * PI * 2);
      } else if (t < T.b2) drawCase(fl0[0] + 40, 79, 0);
      else {
        const k = clamp((t - T.b2) / 0.45);
        drawCase(mix(fl0[0] + 40, cp[0], k), mix(79, cp[1], k) + 4 * k * (1 - k) * 120, -0.1 * k + PI * 2 * E.io(k));
      }
      if (t >= 4.75 - 1 && t > T.snap) {
      }
      if (t > T.b2 + 0.45 || t < T.hook) {
        const k = t < T.hook ? 1 : clamp((t - T.b2 - 0.45) / 0.5);
        strip([mix(cp[0], lhand[0], k), mix(cp[1], lhand[1], k)], cp, 50 * k, 0);
        C.pic("hook", mix(cp[0], lhand[0], k), mix(cp[1], lhand[1], k), 0.3, 0.85);
        drawCase(cp[0], cp[1], -0.1);
      }
    },
  });
})();
