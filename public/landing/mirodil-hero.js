// Mirodil, the main hero, built from Jokha's parts sheet. All sizes are pixels of the sheet, his feet stand on y = 0.
(() => {
  const { K, clamp, mix, place, sin, cos, PI, max, min, abs, hypot } = Clay;
  const UP = 94,
    SL = -0.097; // how high the body sits on the feet, and the tilt of the face
  // The skin trembles after every move, more at the top and at the sides than at the feet.
  const tremble = (C, A) => {
    const J = (A.jel ??= { x: 0, v: 0, y: 0, w: 0, c: C.S.clock, l: 0, s: 0 });
    let n = min(24, Math.round((C.S.clock - J.c) * 240));
    J.c = C.S.clock;
    J.v -= (A.lv - J.l) * 0.36;
    J.w += clamp(A.sv - J.s, -6, 6) * 0.3;
    J.l = A.lv;
    J.s = A.sv;
    while (n-- > 0) {
      J.v += (-300 * J.x - 9 * J.v) / 240;
      J.x += J.v / 240;
      J.w += (-380 * J.y - 10 * J.w) / 240;
      J.y += J.w / 240;
    }
    J.x = clamp(J.x, -0.3, 0.3);
    J.y = clamp(J.y, -0.2, 0.2);
    return J;
  };
  // L, R: hands from the shoulders. puff: cheeks full of air. joy, wide, blink: eyes. brow: raised or worried eyebrows. gleam: light of the star.
  Clay.mirodil = (
    C,
    A,
    {
      L = [-70, -120, 0],
      R = [70, -120, 0],
      puff = 0,
      joy = 0,
      wide = 0,
      blink = 0,
      brow = 0,
      worry = 0,
      gleam = 0,
      star = 1,
      br = 0,
      hush = 0,
      mid,
      reach,
    },
  ) => {
    const J = tremble(C, A),
      T = C.T,
      sq = A.sq + br,
      F0 = C.warp(A, { up: UP - max(0, sq) * 60, sq, bulge: 0.3, pivot: 20 }),
      fy = A.y > 0 ? max(0, A.y - min(46, A.y * 0.3)) : 0;
    const F = (x, y) => {
      const h = y / 880,
        c = puff * Math.exp(-(((h - 0.45) / 0.25) ** 2));
      return F0(x * (1 + c * 0.15 + J.y * 0.5 * sin(PI * 2 * h)) + J.x * 130 * h * h, y * (1 - J.y * 0.2));
    };
    [
      ["pFootL", -1],
      ["pFootR", 1],
    ].forEach(([n, s]) => {
      const q = place(s * (146 + max(0, sq) * 60) - A.lean * 30, fy, A.y > 0 ? s * -0.1 : 0);
      C.draw(n, (u, v) => q((u - 0.5) * 206, (1 - v) * 215 - 4), { mark: 2 });
    });
    {
      const b = F(0, 0);
      C.blob(b[0], b[1] + 14, 560, 120, 0.5, [0.12, 0.1, 0.5], { inside: 2 });
    }
    C.draw("pBody", (u, v) => F((u - 0.5) * 704, (1 - v) * 883.5 - 2), { n: 18, m: 22, mark: 5 });
    const pic = (n, x, y, w, h, a = 0, o = {}) => {
      const c = cos(a),
        s = sin(a);
      C.draw(
        n,
        (u, v) => {
          const X = (u - 0.5) * w,
            Y = (0.5 - v) * h;
          return F(x + X * c - Y * s, y + X * s + Y * c);
        },
        { n: 4, m: 4, ...o },
      );
    };
    // the star: a soft shadow, the star itself and its gleam
    {
      const k = 0.88 * star * (1 + 0.1 * gleam),
        y = 237;
      C.draw("pStar", (u, v) => F(6 + (u - 0.5) * 246 * k * 1.04, y - 14 + (0.5 - v) * 243.5 * k * 1.04), {
        n: 4,
        m: 4,
        tint: [0.3, 0.1, 0.55],
        a: 0.38,
      });
      if (gleam > 0.01)
        C.draw("dot", (u, v) => F((u - 0.5) * 520, y + (0.5 - v) * 520), { n: 4, m: 4, tint: [1, 0.84, 0.35], a: gleam * 0.6 });
      pic("pStar", 1, y, 246 * k, 243.5 * k, 0.05 * sin(C.S.clock * 1.6), { lit: 1 + gleam * 0.08 });
    }
    // the face
    const ex = A.ex * 1.1,
      ey = A.ey * 1.1,
      my = 416 + ey * 0.5,
      mz = A.mz;
    for (const [n, j, b, x, y, s] of [
      ["pEyeL", "pJoyL", "pBrowL", -102, 484, -1],
      ["pEyeR", "pJoyR", "pBrowR", 146, 460, 1],
    ]) {
      const X = x + ex + puff * s * 10,
        Y = y + ey + wide * 8;
      if (joy) pic(j, X, Y + 6, 122, 56 * (1 - 0.7 * blink), SL);
      else pic(n, X, Y - blink * 8, 100 * (1 + wide * 0.13 + blink * 0.14), 127 * (1 + wide * 0.16) * (1 - 0.9 * blink), SL);
      pic(
        b,
        x + (s < 0 ? 6 : 16) + ex * 0.8,
        y + 119 + ey * 1.2 + brow * 26 + wide * 14 + (joy ? 6 : 0) - worry * 12,
        72,
        40,
        SL * 0.6 + s * -worry * 0.42,
      );
    }
    const m = A.mouth,
      mx = 20 + ex * 0.7;
    if (m === "open") pic("pOpen", mx, my + wide * 4, 98 * mix(1, mz, 0.5) * (1 + wide * 0.1), 76 * mz * (1 + wide * 0.3), SL);
    else if (m === "o") pic("pO", mx, my - 2, 50 * mz, 52 * mz, 0);
    else pic("pSmile", mx, my - 4, 96 * mix(1, mz, 0.5), 40 * mz, SL);
    // reach = [x, y, bend, strength]: the right hand goes exactly to that place, whatever the body does.
    // mid draws a friend who stands in front of him and of his hands.
    // Arms: the shoulder rises with the hand. When he keeps silent, both hands close the mouth.
    for (const [k, s, h0] of [
      ["pL", -1, L],
      ["pR", 1, R],
    ]) {
      const to = s > 0 && reach,
        q = to ? to[3] : 0,
        h = to ? [mix(h0[0], to[0] - 256, q), mix(h0[1], to[1] - 430, q), mix(h0[2], to[2], q)] : h0,
        up = clamp((h[1] + 40) / 160) * (1 - hush),
        a = F(s * mix(mix(252, 262, up), 214, hush), mix(mix(304, 372, up), 318, hush)),
        m = F(20 + s * 58, 392);
      C.arm(
        k,
        a[0],
        a[1],
        mix(to ? mix(a[0] + h[0], to[0], q) : a[0] + h[0], m[0], hush),
        mix(to ? mix(a[1] + h[1], to[1], q) : a[1] + h[1], m[1], hush),
        mix(h[2], s * -34, hush),
        { shadow: [0.24, 0.08, 0.5], dx: s * -5, dy: -14, thick: 1.12, sa: 0.42, melt: 0.34 * q },
      );
    }
    mid?.();
  };
  Clay.mirodil.pics = [
    "pBody",
    "pStar",
    "arm_pL",
    "arm_pR",
    "pFootL",
    "pFootR",
    "pEyeL",
    "pEyeR",
    "pJoyL",
    "pJoyR",
    "pBrowL",
    "pBrowR",
    "pOpen",
    "pSmile",
    "pO",
  ];
})();
