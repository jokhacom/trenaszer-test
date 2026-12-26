// Yulduz looks for the answer through a big telescope, and the answer sits on her own skullcap.
(() => {
  const { scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot } = Clay;
  const X0 = -120,
    L = 12.4,
    TP = [270, 392],
    CARD = [-318, 800],
    Q = [-112, 800];
  const T = { knock: 4.5, hide: 5.35, see: 7.45, fly: 8.35, in: 9.15, back: 11.15, home: 11.95 };
  const st = {
    crouch: [
      [0, 0.04],
      [1.6, 0.05],
      [2.6, 0.03],
      [3.3, 0],
      [3.5, -0.05],
      [3.75, 0.06],
      [4.2, 0],
      [5.5, 0],
      [6.1, 0.05],
      [6.7, 0.05],
      [7.0, 0],
      [7.4, 0.02],
      [7.5, -0.1, "out"],
      [8.0, -0.02],
      [8.2, 0.17],
      [8.35, -0.1, "in"],
      [8.8, 0],
      [9.3, 0],
      [9.55, 0.2],
      [9.67, -0.1, "in"],
      [10.2, 0],
      [L, 0.04],
    ],
    lean: [
      [0, 0.1],
      [2.8, 0.11],
      [3.2, 0],
      [4.45, 0],
      [4.9, -0.03],
      [5.3, -0.06],
      [5.6, 0.04],
      [6.0, 0.1],
      [6.75, 0.11],
      [7.0, 0],
      [7.4, -0.02],
      [8.2, -0.02],
      [8.4, -0.06],
      [9.4, -0.04],
      [10, 0],
      [11.7, 0],
      [L, 0.1],
    ],
    look: [
      [0, [15, 4]],
      [2.8, [15, 4]],
      [3.1, [0, 0]],
      [3.5, [0, 2]],
      [4.45, [0, 0]],
      [4.6, [10, 13], "out"],
      [4.95, [12, 12]],
      [5.15, [-14, 12], "out"],
      [5.5, [-14, 6]],
      [5.8, [14, 5]],
      [6.8, [15, 5]],
      [7.05, [0, 0]],
      [7.4, [0, 6]],
      [7.5, [0, 15], "out"],
      [8.3, [2, 15]],
      [8.6, [-12, 14], "out"],
      [9.3, [-15, 11]],
      [9.6, [0, 4]],
      [11.1, [0, 0]],
      [11.3, [-9, 12]],
      [11.9, [0, 14]],
      [12.1, [14, 4]],
      [L, [15, 4]],
    ],
    free: [
      [0, 0],
      [3.1, 0],
      [3.3, 1],
      [4.4, 1],
      [4.5, 0],
      [9.6, 0],
      [9.9, 1],
      [11.0, 1],
      [11.2, 0],
      [L, 0],
    ],
    wide: [
      [0, 0],
      [4.48, 0],
      [4.56, 0.8, "out"],
      [5.3, 0.3],
      [5.7, 0],
      [7.42, 0],
      [7.54, 1.2, "out"],
      [8.3, 0.7],
      [9.2, 0.3],
      [9.5, 0],
      [L, 0],
    ],
    tube: [
      [0, 0.32],
      [0.8, 0.4],
      [1.5, 0.22],
      [2.3, 0.44],
      [2.9, 0.32],
      [5.6, 0.3],
      [6.2, 0.12],
      [6.6, 0.36],
      [6.9, 0.3],
      [7.2, 0.3],
      [8.0, 0.24],
      [L, 0.32],
    ],
    hold: [
      [0, 1],
      [2.85, 1],
      [3.15, 0],
      [5.6, 0],
      [5.95, 1],
      [6.8, 1],
      [7.05, 0],
      [11.8, 0],
      [12.2, 1],
      [L, 1],
    ],
    glow: [
      [0, 0],
      [7.45, 0],
      [7.8, 0.55, "out"],
      [8.3, 0.4],
      [9.1, 0.4],
      [9.25, 1, "out"],
      [10.4, 0.7],
      [11.4, 0],
      [L, 0],
    ],
    joy: (t) => t > 9.62 && t < 10.9,
    blinks: [3.0, 3.35, 4.05, 5.05, 5.6, 6.95, 7.2, 7.32, 9.5, 11.2, 12.0],
    // her two side rays are her arms: how far each one is lifted, and how long it reaches
    Lr: [
      [0, [-0.34, 1.12]],
      [2.9, [-0.34, 1.12]],
      [3.3, [-0.45, 1]],
      [3.52, [0.5, 1.26], "back"],
      [3.95, [0.45, 1.22]],
      [4.3, [-0.34, 1.12]],
      [7.4, [-0.34, 1.12]],
      [7.58, [0.55, 1.3], "out"],
      [8.2, [0.4, 1.2]],
      [8.45, [0.55, 1.36], "out"],
      [9.3, [0.62, 1.4]],
      [9.55, [-0.5, 1]],
      [9.74, [0.92, 1.42], "out"],
      [10.9, [0.8, 1.34]],
      [11.3, [-0.3, 1.12]],
      [L, [-0.34, 1.12]],
    ],
    Rr: [
      [0, [0.34, 1.2]],
      [2.9, [0.34, 1.2]],
      [3.3, [-0.45, 1]],
      [3.52, [0.5, 1.26], "back"],
      [3.95, [0.45, 1.22]],
      [4.3, [-0.34, 1.12]],
      [5.6, [-0.34, 1.12]],
      [5.95, [0.34, 1.2]],
      [6.8, [0.34, 1.2]],
      [7.05, [-0.34, 1.12]],
      [7.4, [-0.34, 1.12]],
      [7.58, [0.55, 1.3], "out"],
      [8.2, [0.4, 1.2]],
      [8.5, [-0.2, 1]],
      [9.55, [-0.5, 1]],
      [9.74, [0.92, 1.42], "out"],
      [10.9, [0.8, 1.34]],
      [11.3, [-0.3, 1.12]],
      [11.8, [-0.3, 1.12]],
      [12.2, [0.34, 1.2]],
      [L, [0.34, 1.2]],
    ],
  };
  // A ray bends like an arm: the further from the body, the more it turns. The body itself stays where it is.
  const RX = 0.983,
    RY = 0.184,
    CYR = 262,
    S0 = 92,
    S1 = 250,
    sm = (a, b, v) => E.io(clamp((v - a) / (b - a)));
  const ray = (ang, len) => {
    const N = 28,
      H = 9,
      P = [[S0, 0, 0]];
    let x = S0,
      y = 0;
    for (let i = 1; i <= N; i++) {
      const s = S0 + (i - 0.5) * H,
        a = ang * sm(S0, S1, s),
        l = mix(1, len, sm(S0, S1, s));
      x += cos(a) * H * l;
      y += sin(a) * H * l;
      P.push([x, y, ang * sm(S0, S1, S0 + i * H)]);
    }
    return (s, w) => {
      if (s <= S0) return [s, w];
      const q = min(N - 0.001, (s - S0) / H),
        i = Math.floor(q),
        k = q - i,
        A = P[i],
        B = P[i + 1],
        a = mix(A[2], B[2], k),
        W = 1 - (w > 0 ? sm(104, 168, w) : sm(84, 140, -w));
      return [mix(s, mix(A[0], B[0], k) - sin(a) * w, W), mix(w, mix(A[1], B[1], k) + cos(a) * w, W)];
    };
  };
  scene("yulduz", {
    L,
    still: 10.2,
    view: { x: 0, w: 1260, h: 1040 },
    pics: ["starB", "tube", "tripod", "card", "q", "c13", "n13", "star"],
    setup(C, S) {
      S.A = C.actor({ x: X0, H: 500 });
      S.c = { h: 0, hv: 0, sq: 0, sv: 0 };
      S.card = { r: 0, v: 0, y: 0, w: 0 };
      S.sp = [];
      S.ar = [
        { a: 0, v: 0 },
        { a: 0, v: 0 },
      ];
    },
    step(C, S, t, dt, past) {
      const A = S.A,
        c = S.c,
        cd = S.card;
      if (past(3.5)) A.sv += 1.2;
      if (past(8.35)) C.jump(A, 560);
      if (past(9.67)) C.jump(A, 820);
      if (past(10.45)) C.jump(A, 640);
      C.moveBody(A, dt, K(t, st.crouch), K(t, st.lean));
      C.gaze(A, dt, K(t, st.look), K(t, st.free), 300, 0.9);
      C.say(A, dt, (t > 4.5 && t < 5.4) || (t > 7.45 && t < 8.3) || (t > 9.6 && t < 10.95) ? "open" : "smile");
      [st.Lr, st.Rr].forEach((tr, i) => {
        const q = S.ar[i],
          g = K(t, tr);
        q.l = g[1];
        let to = g[0] - A.vy * 0.00035;
        if (i === 0 && t > 10 && t < 10.9) to += 0.22 * sin((t - 10) * 21);
        spring(q, "a", "v", to, 330, 15, dt);
      });
      // the answer hops on the skullcap: it knocks, hides, and waves
      if ((past(1.0) || past(1.35) || past(2.2) || past(4.2) || past(4.45) || past(6.25) || past(6.5) || past(7.3)) && c.h === 0)
        c.hv = t > 4 && t < 5 ? 620 : 470;
      if (c.hv || c.h > 0) {
        c.h += c.hv * dt;
        c.hv -= G * dt;
        if (c.h <= 0) {
          c.sv += -c.hv * 0.009;
          if (c.hv < -500) A.sv += 2.6;
          c.h = c.hv = 0;
        }
      }
      spring(c, "sq", "sv", 0, 700, 18, dt);
      spring(cd, "r", "v", 0, 130, 5, dt);
      spring(cd, "y", "w", 0, 260, 11, dt);
      if (past(T.in)) {
        cd.v += 1.5;
        cd.w -= 420;
        c.sv += 6;
        S.sp = [...Array(10)].map((_, i) => ({
          x: Q[0],
          y: Q[1],
          vx: cos(i * 0.63) * 420,
          vy: sin(i * 0.63) * 420 + 260,
          r: i,
          s: 0.26 + (i % 3) * 0.09,
          a: 1,
        }));
      }
      if (past(T.home)) {
        c.sv += 5;
        A.sv += 1.5;
      }
      S.sp = S.sp.filter((p) => ((p.vy -= 1300 * dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.r += 4 * dt), (p.a -= dt * 0.8), p.a > 0));
    },
    render(C, S, t) {
      const A = S.A,
        br = 0.008 * sin(S.clock * 2.4),
        F = C.warp(A, { up: -max(0, A.sq) * 6, sq: A.sq + br, bulge: 0.16, pivot: 0 }),
        c = S.c,
        cd = S.card;
      // the task card hangs in the air
      const cy = CARD[1] + 8 * sin(S.clock * 1.5) + cd.y,
        cr = 0.02 * sin(S.clock * 1.1) + cd.r,
        P = place(CARD[0], cy, cr, 1.15);
      {
        const p = P(0, 0);
        C.pic("card", p[0], p[1], cr, 1.15);
      }
      const qp = P(180, 0),
        qo = t > T.in - 0.1 && t < T.back ? 0 : t < T.in ? clamp((T.in - t) * 10) : E.back(clamp((t - T.back - 0.1) * 5));
      if (qo > 0) C.pic("q", qp[0], qp[1], cr + 0.08 * sin(S.clock * 3), 1.12 * qo);
      // the telescope
      C.shade(TP[0], 330, 0, 0.5, 60);
      C.pic("tripod", TP[0], 190, 0, 1.04);
      const lift = clamp(A.y / 260);
      C.blob(A.x, 4, 470 * (1 - 0.3 * lift), 76 * (1 - 0.3 * lift), 0.5 * (1 - 0.5 * lift));
      C.dust();
      const gl = K(t, st.glow);
      if (gl > 0) {
        const m = F(0, 260),
          z = 1 + 0.04 * sin(S.clock * 6);
        C.blob(m[0], m[1], 1080 * z, 1080 * z, 0.55 * gl, [1, 0.86, 0.32]);
        C.blob(m[0], m[1], 760 * z, 760 * z, 0.6 * gl, [1, 0.97, 0.7]);
      }
      const arm = [ray(S.ar[0].a, S.ar[0].l), ray(S.ar[1].a, S.ar[1].l)],
        body = (x, y) => {
          const g = x < 0 ? -1 : 1,
            X = abs(x),
            Y = y - CYR,
            q = arm[x < 0 ? 0 : 1](X * RX + Y * RY, Y * RX - X * RY);
          return F(g * (q[0] * RX - q[1] * RY), CYR + q[0] * RY + q[1] * RX);
        };
      C.draw("starB", (u, v) => body((u - 0.5) * 534.5, (1 - v) * 524.5 - 2), { n: 48, m: 44, mark: 1, glow: gl * 0.28 });
      const hold = K(t, st.hold),
        shut = hold > 0.75;
      C.face(A, F, {
        y: 296,
        eye: 68,
        s: 0.86,
        my: 226,
        blink: C.blink(t, st.blinks),
        joy: st.joy(t),
        wide: K(t, st.wide),
        squint: shut ? -1 : 0,
      });
      // the skullcap on the top ray, and the answer on top of it
      const a = F(0, 440),
        b = F(0, 500),
        r = Math.atan2(b[1] - a[1], b[0] - a[0]) - PI / 2 - 0.1 + A.hr,
        hp = F(-2, 430),
        hx = hp[0],
        hy = hp[1] + A.hat;
      const seat = place(hx, hy, r)(0, 34),
        hid = K(t, [
          [0, 0],
          [T.hide - 0.3, 0],
          [T.hide - 0.12, 1],
          [5.75, 1],
          [5.95, 0],
          [L, 0],
        ]);
      const cube = (x, y, r, s, o = {}) => {
        const q = c.sq,
          w = 1 + q * 0.5,
          h = 1 - q;
        C.pic("c13", x, y - 158 * s * q, r, s, { fx: w, fy: h });
        C.pic("n13", x, y - 158 * s * q, r, s * 0.86, { fx: w, fy: h });
      };
      const CS = 0.62,
        on = [seat[0] - sin(r) * (50 + c.h), seat[1] + cos(r) * (50 + c.h) - hid * 8, r + 0.1 + 0.05 * sin(S.clock * 5) * (1 - hid)],
        tgt = [qp[0], qp[1], cr];
      const fly = (p, q, k, h) => [mix(p[0], q[0], k), mix(p[1], q[1], k) + 4 * k * (1 - k) * h, mix(p[2], q[2], k) + PI * 2 * E.io(k)];
      const tube = () => {
        const g = K(t, st.tube),
          m = place(TP[0], TP[1], g)(44, 26);
        C.pic("tube", m[0], m[1], g, 1.3);
      };
      const cs = CS + 0.02;
      let p =
        t < T.fly
          ? on
          : t < T.in
            ? fly(on, tgt, (t - T.fly) / (T.in - T.fly), 40)
            : t < T.back
              ? tgt
              : t < T.home
                ? fly(tgt, on, (t - T.back) / (T.home - T.back), 60)
                : on;
      cube(p[0], p[1], p[2], cs);
      tube();
      S.sp.forEach((q) => C.pic("star", q.x, q.y, q.r, q.s, { a: clamp(q.a * 2) }));
    },
  });
})();
