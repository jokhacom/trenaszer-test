// The last screen: Mirodil strokes Karavanchik. When he stops, the camel nudges him with the nose: more, please!
(() => {
  const { scene, K, E, clamp, mix, spring, place, sin, cos, PI, abs, max } = Clay;
  const QX = 162,
    L = 11.2,
    M = { x: -335, y: 0, s: 0.75 },
    Q = { x: QX, y: 0, s: 1.03, r: 0, mid: 300 },
    WALK = 1.5,
    NUDGE = 6.35;
  const LEGS = [
    ["leg0", -128, 1],
    ["leg3", 128, 1],
    ["leg2", -24, 0],
    ["leg1", 214, 0],
  ];
  const dn = (s) => [s * 74, -122, 0],
    sm = (a, b, v) => E.io(clamp((v - a) / (b - a)));
  const st = {
    // the camel's neck: turn, reach, height
    head: [
      [0, [0, 26, 0]],
      [1.6, [0, 26, 0]],
      [2.5, [0.07, 54, -4]],
      [4.9, [0.07, 54, -4]],
      [5.6, [-0.04, 10, 4]],
      [6.05, [-0.1, 44, 0]],
      [NUDGE, [0.1, -22, -14], "in"],
      [6.65, [0.06, 0, -10], "out"],
      [7.5, [0.09, 54, -6]],
      [9.6, [0.09, 54, -6]],
      [10.5, [0, 26, 0]],
      [L, [0, 26, 0]],
    ],
    pet: [
      [0, 0],
      [1.75, 0],
      [2.3, 1],
      [5.0, 1],
      [5.5, 0],
      [6.7, 0],
      [7.2, 1],
      [9.9, 1],
      [10.4, 0],
      [L, 0],
    ],
    ml: [
      [0, 0],
      [1.8, 0],
      [2.3, 0.05],
      [5.0, 0.05],
      [5.4, 0],
      [NUDGE - 0.02, 0],
      [NUDGE + 0.13, -0.12, "out"],
      [6.8, 0.03],
      [7.2, 0.06],
      [9.4, 0.06],
      [10, 0],
      [L, 0],
    ],
    mk: [
      [0, [14, 7]],
      [1.4, [14, 7]],
      [2, [14, 6]],
      [3.6, [14, 6]],
      [3.8, [0, 0], "out"],
      [4.4, [0, 0]],
      [4.6, [14, 6], "out"],
      [5.2, [14, 6]],
      [5.5, [-3, 0], "out"],
      [NUDGE, [-3, 0]],
      [NUDGE + 0.15, [15, 8], "out"],
      [9.6, [14, 6]],
      [10, [0, 0]],
      [10.8, [0, 0]],
      [L, [14, 7]],
    ],
    mw: [
      [0, 0],
      [NUDGE, 0],
      [NUDGE + 0.1, 1, "out"],
      [6.8, 0.3],
      [7, 0],
      [L, 0],
    ],
    ck: [
      [0, [-9, -6]],
      [1.6, [-9, -6]],
      [5.1, [-9, -5]],
      [5.5, [-10, -7], "out"],
      [6.8, [-10, -6]],
      [9.8, [-9, -5]],
      [10.3, [0, 0]],
      [L, [-9, -6]],
    ],
    cw: [
      [0, 0],
      [5.15, 0],
      [5.35, 0.7, "out"],
      [NUDGE, 0.5],
      [6.8, 0],
      [L, 0],
    ],
  };
  // His hand goes behind the camel's neck, like a hug.
  // One stroke: the hand glides slowly down, lifts a little and comes back up. [way down 0..1, lift, phase]
  const stroke = (t) => {
    const p = ((((t - (t < 6 ? 2.3 : 7.2)) / 1.35) % 1) + 1) % 1,
      d = 0.66;
    return p < d ? [E.io(p / d), 0, p] : [1 - E.io((p - d) / (1 - d)), sin((PI * (p - d)) / (1 - d)), p];
  };
  const happy = (t) => (t > 2.3 && t < 5.1) || (t > 7.15 && t < 9.65);
  scene("final", {
    L,
    still: 3.2,
    view: { x: -45, w: 1230, h: 890 },
    pics: ["camelB", "leg0", "leg1", "leg2", "leg3", "tail", ...Clay.mirodil.pics],
    setup(C, S) {
      S.M = C.actor({ H: 880, g: M });
      S.A = C.actor({ H: 574, g: Q });
      S.hd = { r: 0, rv: 0, x: 0, xv: 0, y: 0, yv: 0 };
      S.tl = { r: 0, v: 0 };
    },
    pick: (S, p) => (p[0] < 0 ? S.M : S.A),
    step(C, S, t, dt, past) {
      const { M: B, A, hd: h, tl } = S,
        w = happy(t),
        c = S.clock;
      if (past(NUDGE)) B.sv += 1.6;
      if (past(7.0)) C.jump(B, 420);
      C.moveBody(
        B,
        dt,
        K(t, [
          [0, 0],
          [6.8, 0],
          [6.95, 0.1],
          [7.1, 0],
          [L, 0],
        ]),
        K(t, st.ml) + 0.012 * sin(c * 1.4) + 0.014 * K(t, st.pet) * sin(2 * PI * stroke(t)[2]),
        { tapV: 1150 },
      );
      C.gaze(B, dt, K(t, st.mk), 0.15, 460);
      C.say(B, dt, (t > 0.3 && t < 1.5) || (t > 3.8 && t < 4.5) || (t > NUDGE && t < 8.4) ? "open" : "smile");
      C.moveBody(A, dt, w ? 0.025 + 0.02 * sin(t * 5) : 0, 0.012 * sin(c * 1.3) + (w ? -0.02 : 0), { tapV: 700 });
      C.gaze(A, dt, K(t, st.ck), 0.15, 620, 0.5);
      C.say(A, dt, (t > 0.4 && t < 1.4) || (t > 7.2 && t < 9) ? "open" : "smile");
      // under the hand the head rocks a little
      const g = K(t, st.head),
        k = K(t, st.pet),
        q = k * sin(2 * PI * stroke(t)[2] - 0.6);
      spring(h, "r", "rv", g[0] + 0.03 * q - A.vy * 0.00008, 300, 19, dt);
      spring(h, "x", "xv", g[1] - 6 * q, 300, 21, dt);
      spring(h, "y", "yv", g[2] - 5 * q, 300, 19, dt);
      spring(tl, "r", "v", (w ? 0.42 * sin(t * 9) : 0.1 * sin(c * 2)) - A.vy * 0.0004, 90, 7, dt);
    },
    render(C, S, t) {
      const { M: B, A, hd: h } = S,
        c = S.clock,
        come = E.out(clamp(c / WALK)),
        walk = come < 1 ? abs(sin(c * 10)) * 16 * (1 - come * 0.6) : 0;
      Q.x = mix(C.view.x + C.view.hw + 420, QX, come);
      Q.y = walk;
      // the camel: the same body as in his own scene
      const F = C.warp(A, { up: 128 - max(0, A.sq) * 150, sq: (A.sq + 0.006 * sin(c * 2.2)) * 0.75, bulge: 0.1, pivot: 0 }),
        cr = cos(h.r),
        sr = sin(h.r);
      const H = (x, y) => {
        const xe = mix(-62, 6, sm(330, 420, y)) + 38 * sm(464, 482, y),
          w = sm(235, 420, y) * (1 - sm(xe, xe + 26, x));
        if (w <= 0) return F(x, y);
        const X = x + 120,
          Y = y - 300;
        return F(x + w * (X * cr - Y * sr - X + h.x), y + w * (X * sr + Y * cr - Y + h.y));
      };
      const camel = () => {
        C.g = Q;
        const p = F(300, 300),
          q = place(p[0], p[1], S.tl.r + 0.12);
        C.draw("tail", (u, v) => q((u - 0.42) * 112, -v * 233 + 26), { n: 2, m: 6 });
        const leg = ([n, lx, far], i) => {
          const top = F(lx, 74),
            d = A.y > 0 ? A.y * 0.82 : 0,
            sw = come < 1 ? 26 * sin(c * 10 + lx) * (1 - come) : 0,
            hh = top[1] - d;
          C.draw(
            n,
            (u, v) => [
              mix(top[0], lx + sw, v) + (u - 0.5) * 153 * (1 + max(0, A.sq) * 0.3),
              d + (1 - v) * hh - 2,
              u,
              v,
              far ? 1 : E.io(clamp(v * 3.4)),
            ],
            { n: 2, m: 10, lit: far ? 0.93 : 1 },
          );
        };
        LEGS.slice(0, 2).forEach(leg);
        C.draw("camelB", (u, v) => H((u - 0.5) * 631.5, (1 - v) * 574 - 2), { n: 34, m: 32, mark: 1 });
        LEGS.slice(2).forEach(leg);
        for (const [x, y, w] of [
          [-284, 446, 15],
          [-246, 440, 18],
        ])
          C.draw("dot", (u, v) => H(x + A.ex * 0.7 + (u - 0.5) * w * 1.9, y + A.ey * 0.4 + (0.5 - v) * w * 2.3), {
            tint: [0.36, 0.15, 0.04],
          });
        C.face(A, H, {
          x: -166,
          y: 492,
          eye: 43,
          s: 0.6,
          near: 1.1,
          my: 398,
          mx: -66,
          blink: C.blink(t, [0.7, 5.9, 10.6]),
          joy: happy(t),
          wide: K(t, st.cw),
        });
        C.g = M;
      };
      C.blob(M.x, 4, 480, 80, 0.5 * (1 - clamp(B.y / 500)));
      C.blob(Q.x + 20, 4, 520, 76, 0.5 * (1 - clamp(A.y / 400)));
      C.dust();
      // The arm keeps its usual length; only its angle changes, and the hand is hidden behind the neck.
      const k = K(t, st.pet),
        [z, lift] = stroke(t),
        an = mix(0.5, 0.02, z),
        len = 160 - lift * 8,
        reach = [262 + len * cos(an), 440 + len * sin(an), 12, k];
      const wave = c > 0.3 && c < 1.5 ? E.io(clamp((c - 0.3) * 5)) * E.io(clamp((1.5 - c) * 5)) : 0,
        lf = dn(-1);
      lf[0] += wave * (-34 + 34 * sin(c * 17));
      lf[1] += wave * 272;
      C.g = M;
      Clay.mirodil(C, B, {
        L: lf,
        R: dn(1),
        reach,
        br: 0.009 * sin(c * 2),
        blink: C.blink(t, [1.7, 3.7, 5.45, 10.1]),
        joy: (t > 2.6 && t < 3.6) || (t > 7 && t < 9.3),
        wide: K(t, st.mw),
        brow: K(t, st.mw) * 0.8,
        gleam: happy(t) ? 0.3 : 0,
        mid: camel,
      });
      C.g = null;
    },
  });
})();
