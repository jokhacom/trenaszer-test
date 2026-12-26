// The heroes inside the app, alive. The same clay engine and the same parts as on the landing page
// (public/landing/clay.js, mirodil-hero.js); here each hero has a short scene of its own.
// Every scene begins and ends in the pose of its still picture (/heroes/*.webp), so the change is not seen.
// components/LiveHero.tsx starts them.
(() => {
  const { K, E, clamp, mix, place, sin, cos, PI, max, min, abs, atan2 } = Clay;
  const swing = (t, a, b, speed, size) => (t > a && t < b ? size * sin((t - a) * speed) * min(1, (t - a) * 6, (b - t) * 6) : 0);
  const between = (t, a, b) => t > a && t < b;

  // ---------- Mirodil ----------
  const down = (s) => [s * 74, -122, 0],
    high = (s) => [s * 108, 150, s * 14],
    WAVE = [122, 140, 12];

  // The home screen: he waves, looks round, thinks of the answer, shuts his mouth, and jumps because he did not say it.
  const HU = 7.2,
    OUT = 9.4,
    LW = 13;
  const wave = {
    L: LW,
    pose: { x: 0, w: 1010, h: 1250 },
    lean: -0.05,
    move(C, S, t, dt, past) {
      const A = S.A;
      if (past(HU - 0.35)) C.jump(A, 560);
      if (past(OUT)) C.jump(A, 1050);
      const puff = K(t, S.puff);
      C.moveBody(
        A,
        dt,
        K(t, [[0, 0], [HU - 0.6, 0], [HU - 0.4, 0.09], [HU - 0.2, 0], [OUT - 0.25, 0.05], [OUT - 0.03, 0.2], [OUT + 0.1, -0.12, "in"], [OUT + 0.9, 0], [LW, 0]]),
        K(t, [[0, -0.05], [2.4, -0.05], [3, 0.02], [4.4, 0.03], [5.2, -0.03], [HU, 0], [OUT + 1.4, 0], [LW - 0.6, -0.05], [LW, -0.05]]) +
          (between(t, HU + 0.2, OUT) ? 0.012 * puff * sin(t * 46) : 0),
        { tapV: 1050 },
      );
      const free = K(t, [[0, 0], [2.4, 0], [2.8, 1], [HU - 0.7, 1], [HU - 0.4, 0], [OUT + 1, 0], [OUT + 1.6, 1], [LW - 0.5, 0], [LW, 0]]);
      C.gaze(A, dt, K(t, [[0, [0, 0]], [3, [0, 0]], [3.2, [-15, 2], "out"], [4.3, [-15, 2]], [4.5, [14, -6], "out"], [5.6, [14, -6]], [5.8, [0, 0], "out"], [HU + 0.6, [0, 0]], [HU + 0.8, [15, 6], "out"], [OUT - 0.4, [15, 6]], [OUT, [0, 0]], [LW, [0, 0]]]), free, 460);
      C.say(A, dt, t < 2.5 || between(t, HU - 0.4, HU + 0.1) || t > OUT ? "open" : "smile");
    },
    puff: [[0, 0], [HU + 0.1, 0], [HU + 0.5, 0.5, "out"], [OUT - 0.6, 0.9], [OUT - 0.05, 1.2], [OUT + 0.1, 0, "out"], [LW, 0]],
    hands(S, t) {
      const R = K(t, [[0, WAVE], [2.4, WAVE], [2.9, down(1)], [OUT - 0.1, down(1)], [OUT + 0.15, high(1), "out"], [OUT + 1.2, high(1)], [OUT + 1.7, WAVE], [LW, WAVE]]).slice();
      R[0] += swing(t, 0.1, 2.3, 15, 34) + swing(t, OUT + 1.8, LW - 0.1, 15, 34);
      return {
        L: K(t, [[0, down(-1)], [OUT - 0.1, down(-1)], [OUT + 0.15, high(-1), "out"], [OUT + 1.1, high(-1)], [OUT + 1.6, down(-1)], [LW, down(-1)]]),
        R,
        hush: K(t, [[0, 0], [HU, 0], [HU + 0.16, 1, "out"], [OUT - 0.06, 1], [OUT + 0.06, 0, "out"], [LW, 0]]),
        puff: K(t, S.puff),
        joy: t < 2.4 || t > OUT,
        wide: K(t, [[0, 0], [HU - 0.5, 0], [HU - 0.35, 1, "out"], [HU + 0.5, 0.4], [OUT, 0.5], [OUT + 0.1, 0], [LW, 0]]),
        brow: K(t, [[0, 0.4], [2.6, 0], [HU - 0.4, 0.6], [OUT, 0.8], [LW, 0.4]]),
        worry: K(t, [[0, 0], [HU, 0], [HU + 0.3, 0.7], [OUT - 0.1, 1], [OUT + 0.1, 0], [LW, 0]]),
        gleam: K(t, [[0, 0], [HU - 0.5, 0], [HU - 0.3, 1, "out"], [HU + 0.4, 0.3], [OUT - 0.1, 0.4], [OUT + 0.15, 1, "out"], [OUT + 1.6, 0], [LW, 0]]),
        blinks: [3.1, 4.4, 5.7, 5.95, HU + 1],
      };
    },
  };
  // A right answer: two jumps with both hands up, once.
  const cheer = {
    L: 3.4,
    once: true,
    pose: { x: 0, w: 1100, h: 1400 },
    lean: 0,
    move(C, S, t, dt, past) {
      if (past(0.32)) C.jump(S.A, 1150);
      if (past(1.32)) C.jump(S.A, 860);
      C.moveBody(S.A, dt, K(t, [[0, 0], [0.28, 0.2], [0.4, -0.1, "in"], [1, 0], [1.28, 0.14], [1.4, -0.06, "in"], [2, 0], [3.4, 0]]), swing(t, 1.9, 3, 7, 0.05), { hard: 0.6 });
      C.gaze(S.A, dt, [0, 0], 0, 460);
      C.say(S.A, dt, "open");
    },
    hands(S, t) {
      const q = K(t, [[0, 0], [0.28, 1], [0.42, 0, "out"], [3.4, 0]]),
        s = swing(t, 0.6, 3.2, 14, 22);
      return {
        L: [-108 + s, mix(150, 20, q), -14],
        R: [108 + s, mix(150, 20, q), 14],
        joy: 1,
        brow: 0.6,
        gleam: K(t, [[0, 0.6], [0.45, 1], [3.4, 0.6]]),
      };
    },
  };

  const mirodil = (o) => ({
    L: o.L,
    once: o.once,
    bare: true,
    view: o.pose,
    pics: [...Clay.mirodil.pics],
    setup(C, S) {
      S.A = C.actor({ H: 880, mouth: "open", lean: o.lean });
      S.puff = o.puff;
    },
    step: o.move,
    render(C, S, t) {
      C.blob(0, 4, 560 * (1 - 0.3 * clamp(S.A.y / 300)), 90, 0.5);
      C.dust();
      const hands = o.hands(S, t);
      Clay.mirodil(C, S.A, { br: o.once ? 0 : 0.009 * sin(S.clock * 2), ...hands, blink: C.blink(t, hands.blinks ?? []) });
    },
  });

  // ---------- Kubik ----------
  // feet, body, face, skullcap and arms; L and R are the hands from the shoulders
  function kubik(C, A, { L, R, ...face }) {
    const sq = A.sq,
      F = C.warp(A, { up: 38 - max(0, sq) * 26, sq, bulge: 0.34 }),
      fy = A.y > 0 ? max(0, A.y - min(30, A.y * 0.3)) : 0;
    for (const [n, s] of [["footL", -1], ["footR", 1]]) {
      const q = place(s * (90 + max(0, sq) * 60) - A.lean * 20, fy);
      C.draw(n, (u, v) => q((u - 0.5) * 158, (1 - v) * 116 - 2), { mark: 2 });
    }
    const b = F(0, 0);
    C.blob(b[0], b[1] + 8, 400, 92, 0.5, [0.45, 0.2, 0], { inside: 2 });
    C.draw("body", (u, v) => F((u - 0.5) * 432.5, (1 - v) * 439.5 - 2), { n: 14, m: 14, mark: 1 });
    C.face(A, F, { y: 277, eye: 82, my: 208, ...face });
    const h = F(0, 402),
      h2 = F(20, 402);
    C.hat(h[0], h[1] + A.hat, atan2(h2[1] - h[1], h2[0] - h[0]) + A.hr, 1, { under: 1, q: clamp(-A.sv * 0.012, -0.05, 0.09) });
    for (const [k, s, hand] of [["bL", -1, L], ["bR", 1, R]]) {
      const a = F(s * 190, 222);
      C.arm(k, a[0], a[1], a[0] + hand[0], a[1] + hand[1], hand[2], { shadow: [0.5, 0.22, 0], dx: -s * 3 });
    }
  }
  const KUBIK_PICS = ["body", "arm_bL", "arm_bR", "footL", "footR", "b1"];

  // The card of maths: he throws a cube up and catches it with his head.
  const REST = (s) => [s * 60, -104, 0],
    HOLD = [-104, 30, 10],
    CATCH = 1.65;
  const toss = {
    L: 3.6,
    once: true,
    view: { x: 0, w: 1000, h: 1080 },
    pics: KUBIK_PICS,
    setup: (C, S) => (S.A = C.actor({ H: 436 })),
    step(C, S, t, dt, past) {
      if (past(CATCH)) S.A.sv += 2.4;
      if (past(2.75)) C.jump(S.A, 560);
      C.moveBody(S.A, dt, K(t, [[0, 0], [0.75, 0.08], [0.95, -0.07, "out"], [1.5, 0], [2.6, 0], [2.72, 0.1], [2.85, -0.05], [3.2, 0], [3.6, 0]]), K(t, [[0, 0], [0.8, -0.05], [1.2, 0], [3.6, 0]]) + swing(t, 1.7, 2.7, 9, 0.05));
      C.gaze(S.A, dt, K(t, [[0, [0, 0]], [0.35, [-14, 0], "out"], [0.95, [-12, 10]], [1.3, [-4, 15]], [2.5, [0, 15]], [2.8, [0, 0]], [3.6, [0, 0]]]), 0, 300);
      C.say(S.A, dt, between(t, CATCH, 2.1) || between(t, 2.7, 3.2) ? "open" : "smile");
    },
    render(C, S, t) {
      const A = S.A;
      C.blob(0, 2, 430 * (1 - 0.3 * clamp(A.y / 260)), 66, 0.5);
      C.dust();
      const aside = (s) => [[1.5, [s * 80, -90, 0]], [1.8, [s * 112, 30, s * -8], "back"], [2.6, [s * 112, 24, s * -8]], [2.85, [s * 90, 104, s * 10], "out"], [3.05, [s * 90, 104, s * 10]], [3.45, REST(s)], [3.6, REST(s)]];
      kubik(C, A, {
        L: K(t, [[0, REST(-1)], [0.4, HOLD], [0.75, [-104, 6, 10]], [0.95, [-100, 96, 10], "out"], ...aside(-1)]),
        R: K(t, [[0, REST(1)], ...aside(1)]),
        blink: C.blink(t, [0.25, CATCH]),
        joy: between(t, 2.75, 3.3),
      });
      // the cube: out of his hand, up, and down on the skullcap
      const size = K(t, [[0.25, 0], [0.45, 1, "back"], [2.95, 1], [3.2, 0, "in"], [3.6, 0]]),
        k = clamp((t - 0.95) / (CATCH - 0.95)),
        hand = 330 - 24 * K(t, [[0.4, 0], [0.75, 1], [0.95, -1]]),
        head = A.y + A.hat + 640 * (1 - A.sq) + 55,
        tilt = -A.lean * 640;
      if (size > 0.01) C.pic("b1", mix(-318, -tilt, k), mix(hand, head, k) + 760 * k * (1 - k), k < 1 ? PI * 2 * k : A.lean * -1, (150 / C.T.b1.h) * size);
    },
  };

  // The tower: he is glad to stand on the top, hands up.
  const UP = (s) => [s * 90, 104, s * 10];
  const tower = {
    L: 2.8,
    once: true,
    view: { x: 0, w: 1000, h: 1000 },
    pics: KUBIK_PICS,
    setup: (C, S) => (S.A = C.actor({ H: 436, mouth: "open" })),
    step(C, S, t, dt, past) {
      if (past(0.4)) C.jump(S.A, 900);
      if (past(1.3)) C.jump(S.A, 700);
      C.moveBody(S.A, dt, K(t, [[0, 0], [0.35, 0.16], [0.5, -0.08, "in"], [1, 0], [1.25, 0.12], [1.4, -0.06, "in"], [1.9, 0], [2.8, 0]]), swing(t, 1.7, 2.6, 8, 0.05));
      C.gaze(S.A, dt, [0, 0], 0, 300);
      C.say(S.A, dt, "open");
    },
    render(C, S, t) {
      const s = swing(t, 0.4, 2.6, 15, 20),
        q = K(t, [[0, 0], [0.35, 1], [0.5, 0, "out"], [2.8, 0]]);
      C.blob(0, 2, 430 * (1 - 0.3 * clamp(S.A.y / 260)), 66, 0.5);
      C.dust();
      kubik(C, S.A, { L: [-90 + s, 104 - 120 * q, -10], R: [90 + s, 104 - 120 * q, 10], joy: between(t, 0.45, 2.1), blink: C.blink(t, [2.4]) });
    },
  };

  // ---------- Kitob ----------
  function book(C, A, { L, R, ...face }) {
    const F = C.warp(A, { up: 40 - max(0, A.sq) * 28, sq: A.sq, bulge: 0.16 });
    for (const [n, s] of [["kFootL", -1], ["kFootR", 1]]) {
      const p = place(10 + s * (100 + max(0, A.sq) * 50) - A.lean * 20, 0);
      C.draw(n, (u, v) => p((u - 0.5) * 164, (1 - v) * 122 - 2), { mark: 2 });
    }
    const b = F(0, 0);
    C.blob(b[0], b[1] + 14, 420, 90, 0.5, [0, 0.15, 0.2], { inside: 2 });
    C.draw("bookB", (u, v) => F((u - 0.5) * 466, (1 - v) * 582 - 2), { n: 14, m: 16, mark: 1 });
    C.face(A, F, { x: 44, y: 366, eye: 78, s: 0.96, near: 0.96, my: 290, slope: 0.045, ...face });
    for (const [k, s, x, y, h] of [["kL", -1, -212, 258, L], ["kR", 1, 214, 268, R]]) {
      const a = F(x, y);
      C.arm(k, a[0], a[1], a[0] + h[0], a[1] + h[1], h[2], { shadow: [0, 0.16, 0.2], dx: -s * 3 });
    }
  }
  // He reads aloud, and two pages fly up.
  const kitob = {
    L: 3.6,
    once: true,
    view: { x: 0, w: 1100, h: 1150 },
    pics: ["bookB", "arm_kL", "arm_kR", "kFootL", "kFootR", "page1", "page2"],
    setup: (C, S) => (S.A = C.actor({ H: 578, mouth: "open" })),
    step(C, S, t, dt) {
      C.moveBody(S.A, dt, K(t, [[0, 0], [0.4, 0.1], [0.55, -0.08, "in"], [1.1, 0.08], [1.25, -0.08, "in"], [1.8, 0], [3.6, 0]]), K(t, [[0, 0], [0.55, 0.09], [1.0, 0.05], [1.25, -0.1], [1.9, -0.03], [2.6, 0.03], [3.2, 0], [3.6, 0]]));
      C.gaze(S.A, dt, K(t, [[0, [0, 0]], [1.7, [0, 0]], [1.9, [-12, 12], "out"], [2.5, [-12, 0]], [2.8, [0, 0]], [3.6, [0, 0]]]), 0, 380);
      C.say(S.A, dt, t < 0.15 || t > 2.9 || (between(t, 0.4, 1.7) && t % 0.3 < 0.18) ? "open" : "smile");
    },
    render(C, S, t) {
      const page = (n, at, side) => {
          const a = t - at;
          if (a < 0 || a > 2) return;
          const y = a < 0.55 ? mix(500, 860, E.out(a / 0.55)) : 860 - 330 * (a - 0.55),
            q = place(side * (60 + 190 * E.out(clamp(a / 1.2))) + 46 * sin(a * 5), y, side * -0.25 + 0.3 * sin(a * 5 + 1)),
            fx = 0.75 + 0.35 * cos(a * 6);
          C.draw(n, (u, v) => q((u - 0.5) * 150 * fx, (0.5 - v) * 194 + sin(u * PI + a * 6) * 24 * (0.4 + v)), { n: 7, m: 7, a: clamp((2 - a) * 2.5), lit: 0.95 + 0.05 * cos(a * 6) });
        };
      C.blob(4, 4, 540, 84, 0.5);
      if (t < 1) page("page1", 0.5, 1);
      if (t < 1.7) page("page2", 1.2, -1);
      const right = [112, 50, 12],
        R = K(t, [[0, right], [0.35, [100, -30, 0]], [0.55, [96, 100, 14], "back"], [1.1, right], [3.6, right]]).slice();
      R[0] += swing(t, 2.5, 3.5, 14, 14);
      book(C, S.A, {
        L: K(t, [[0, [-60, -104, 0]], [0.9, [-80, -90, 0]], [1.25, [-104, 78, -14], "back"], [2, [-110, 50, -14]], [2.7, [-60, -104, 0]], [3.6, [-60, -104, 0]]]),
        R,
        joy: t < 1.7 || t > 2.8,
        blink: C.blink(t, [2.3]),
      });
      if (t >= 1) page("page1", 0.5, 1);
      if (t >= 1.7) page("page2", 1.2, -1);
    },
  };

  // ---------- Globusik ----------
  // He spins round very fast, stops, and jumps for joy.
  const R0 = 203,
    CY = 349,
    CX = -16,
    TILT = 0.302;
  // turn: how far the ball has turned; fast: how much the map is smeared, and then the face is gone
  function globe(C, A, { L, R, turn = 0, fast = 0, ...face }) {
    const F = C.warp(A, { sq: A.sq * 0.8, bulge: 0.1, pivot: 0 }),
      ct = cos(TILT),
      st = sin(TILT);
    // each point of the round face looks up its own place on the map
    const ball = (name, spin, o) =>
      C.draw(
        name,
        (u, v) => {
          const la = (v - 0.5) * PI,
            lo = (u - 0.5) * PI,
            Y = sin(la),
            X = sin(lo) * cos(la),
            px = X * ct - Y * st,
            py = X * st + Y * ct;
          let tx = px,
            ty = py;
          if (spin) {
            let q = (lo - turn + PI / 2) / PI,
              f = Math.floor(q);
            q -= f;
            if (f % 2) q = 1 - q;
            const X2 = sin((q - 0.5) * PI) * cos(la);
            tx = X2 * ct - Y * st;
            ty = X2 * st + Y * ct;
          }
          const p = F(CX + px * R0, CY + py * R0);
          return [p[0], p[1], 0.5 + tx * 0.495, 0.5 - ty * 0.495];
        },
        { n: 40, m: 24, ...o },
      );
    ball("ballA", true, { mark: 1 });
    ball("ballM", true, { a: fast * 0.85 });
    ball("ballS", false, {});
    C.draw("stand", (u, v) => F(41 + (u - 0.5) * 365.5, (1 - v) * 613.5 - 2), { n: 10, m: 18 });
    if (fast < 0.4) C.face(A, F, { x: CX, y: 402, eye: 76, s: 0.96, my: 326, ...face });
    for (const [k, s, h] of [["gL", -1, L], ["gR", 1, R]]) {
      const a = F(CX + s * 184, 330);
      C.arm(k, a[0], a[1], a[0] + h[0], a[1] + h[1], h[2], { shadow: [0.03, 0.1, 0.3], dx: -s * 3 });
    }
  }
  const spinAt = (t) => K(t, [[0, 0], [0.45, -0.25], [1.1, PI * 3.4, "in"], [1.6, PI * 7, "lin"], [2.2, PI * 8, "out"], [3.6, PI * 8]]);
  const globusik = {
    L: 3.6,
    once: true,
    view: { x: 0, w: 1000, h: 1000 },
    pics: ["stand", "ballA", "ballS", "ballM", "arm_gL", "arm_gR"],
    setup: (C, S) => (S.A = C.actor({ H: 600 })),
    step(C, S, t, dt, past) {
      if (past(2.35)) C.jump(S.A, 620);
      C.moveBody(S.A, dt, K(t, [[0, 0], [0.45, 0.1], [0.8, -0.05], [2.1, 0], [2.3, 0.12], [2.45, -0.08, "in"], [3, 0], [3.6, 0]]), swing(t, 0.6, 2, 26, 0.03) + swing(t, 1.9, 3.2, 7, 0.05));
      C.gaze(S.A, dt, [0, 0], 0, 370);
      C.say(S.A, dt, between(t, 0.5, 3.1) ? "open" : "smile");
    },
    render(C, S, t) {
      const rest = (s) => [s * 96, -66, s * -8],
        up = (s) => [s * 100, 96, s * 10],
        out = (s) => [s * 120, 20, 0],
        hand = (s) => K(t, [[0, rest(s)], [0.45, [s * 80, -92, 0]], [0.9, out(s)], [1.9, out(s)], [2.3, [s * 90, -40, 0]], [2.5, up(s), "out"], [2.9, up(s)], [3.4, rest(s)], [3.6, rest(s)]]);
      C.blob(10, 4, 330 * (1 - 0.3 * clamp(S.A.y / 260)), 62, 0.55);
      C.dust();
      globe(C, S.A, {
        L: hand(-1),
        R: hand(1),
        turn: spinAt(t),
        fast: clamp((abs(spinAt(t + 0.02) - spinAt(t - 0.02)) / 0.04 - 6) / 12),
        joy: between(t, 2.4, 3.2),
        wide: between(t, 1.7, 2.4) ? 0.8 : 0,
        blink: C.blink(t, [0.25, 3.35]),
      });
    },
  };

  // ---------- Karavanchik ----------
  // He nods hello, wags his tail and hops.
  const LEGS = [["leg0", -128, 1], ["leg3", 128, 1], ["leg2", -24, 0], ["leg1", 214, 0]];
  // head: how the neck is turned and raised; tail: how it swings
  function camel(C, A, { head: h = { r: 0, y: 0 }, tail = 0, ...face }) {
    const F = C.warp(A, { up: 128 - max(0, A.sq) * 150, sq: A.sq * 0.75, bulge: 0.1, pivot: 0 }),
      sm = (a, b, v) => E.io(clamp((v - a) / (b - a))),
      cr = cos(h.r),
      sr = sin(h.r);
    // the neck and the head turn softly, the back stays
    const H = (x, y) => {
      const xe = mix(-62, 6, sm(330, 420, y)) + 38 * sm(464, 482, y),
        w = sm(235, 420, y) * (1 - sm(xe, xe + 26, x));
      if (w <= 0) return F(x, y);
      const X = x + 120,
        Y = y - 300;
      return F(x + w * (X * cr - Y * sr - X), y + w * (X * sr + Y * cr - Y + h.y));
    };
    const p = F(300, 300),
      q = place(p[0], p[1], tail + 0.12);
    C.draw("tail", (u, v) => q((u - 0.42) * 112, -v * 233 + 26), { n: 2, m: 6 });
    const leg = ([n, x, far]) => {
      const top = F(x, 74),
        low = A.y > 0 ? A.y * 0.82 : 0;
      C.draw(n, (u, v) => [mix(top[0], x + (far ? -4 : 0), v) + (u - 0.5) * 153 * (1 + max(0, A.sq) * 0.3), low + (1 - v) * (top[1] - low) - 2, u, v, far ? 1 : E.io(clamp(v * 3.4))], { n: 2, m: 10, lit: far ? 0.93 : 1 });
    };
    LEGS.slice(0, 2).forEach(leg);
    C.draw("camelB", (u, v) => H((u - 0.5) * 631.5, (1 - v) * 574 - 2), { n: 34, m: 32, mark: 1 });
    LEGS.slice(2).forEach(leg);
    for (const [x, y, w] of [[-284, 446, 15], [-246, 440, 18]])
      C.draw("dot", (u, v) => H(x + A.ex * 0.7 + (u - 0.5) * w * 1.9, y + A.ey * 0.4 + (0.5 - v) * w * 2.3), { tint: [0.36, 0.15, 0.04], a: 1 });
    C.face(A, H, { x: -166, y: 492, eye: 43, s: 0.6, near: 1.1, my: 398, mx: -66, ...face });
  }
  const karavan = {
    L: 3.6,
    once: true,
    view: { x: 20, w: 1100, h: 1050 },
    pics: ["camelB", "leg0", "leg1", "leg2", "leg3", "tail"],
    setup(C, S) {
      S.A = C.actor({ H: 574 });
      S.tail = { r: 0, v: 0 };
      S.head = { r: 0, rv: 0, y: 0, yv: 0 };
    },
    step(C, S, t, dt, past) {
      const A = S.A;
      if (past(0.3)) S.tail.v += 7;
      if (past(0.9)) S.tail.v -= 8;
      if (past(1.5)) S.tail.v += 8;
      if (past(1.95)) C.jump(A, 700);
      C.moveBody(A, dt, K(t, [[0, 0], [1.75, 0], [1.92, 0.1], [2.1, -0.06, "in"], [2.6, 0], [3.6, 0]]), 0);
      Clay.spring(S.head, "r", "rv", K(t, [[0, 0], [0.3, -0.14], [0.55, 0.16, "in"], [0.8, -0.12], [1.05, 0.16, "in"], [1.35, -0.1], [1.7, 0.04], [2.05, -0.16, "out"], [2.6, 0], [3.6, 0]]) - A.vy * 0.00008, 300, 19, dt);
      Clay.spring(S.head, "y", "yv", K(t, [[0, 0], [0.3, 14], [1.3, 8], [1.7, 0], [2.1, 26, "out"], [2.7, 0], [3.6, 0]]), 300, 19, dt);
      Clay.spring(S.tail, "r", "v", 0, 70, 6, dt);
      C.gaze(A, dt, K(t, [[0, [0, 0]], [2.5, [0, 0]], [2.7, [-8, 3], "out"], [3.1, [-8, 3]], [3.3, [0, 0]], [3.6, [0, 0]]]), 0, 620, 0.5);
      C.say(A, dt, between(t, 0.35, 1.2) || between(t, 1.95, 2.6) ? "open" : "smile");
    },
    render(C, S, t) {
      C.blob(30, 4, 560 * (1 - 0.3 * clamp(S.A.y / 260)), 84, 0.5);
      C.dust();
      camel(C, S.A, { head: S.head, tail: S.tail.r, joy: between(t, 0.35, 1.3) || between(t, 2, 2.6), blink: C.blink(t, [0.2, 1.6, 2.9]) });
    },
  };

  const SCENES = { "mirodil-wave": mirodil(wave), "mirodil-cheer": mirodil(cheer), kubik: toss, "kubik-joy": tower, kitob, globusik, karavan };
  /** The heroes without a scene: for the still pictures of their other poses. */
  const DRAW = { kubik, kitob: book, globusik: globe, karavan: camel };
  /** Puts a hero into a canvas. on: what to do when he is ready, has played his scene, or the phone is too slow. */
  window.LiveHeroes = { SCENES, DRAW, start: (canvas, name, on) => Clay.scene(canvas, { ...SCENES[name], ...on }) };
})();
