// Karavanchik takes a picture of the task. The camera turns round, and the picture is mostly nose.
(() => {
  const { scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot } = Clay;
  const L = 12.6,
    CX = -262,
    CY = 486,
    T = { press: 2.3, flash: 4.75, print: 5.35, front: 5.75, nod: 8.55, away: 10.35, turn: 10.75 };
  const st = {
    x: [
      [0, 250],
      [1.6, 250],
      [2.05, 200],
      [2.3, 200],
      [2.75, 262],
      [3.7, 262],
      [4.4, 236],
      [4.75, 236],
      [5.0, 290, "out"],
      [6.6, 280],
      [7.3, 270],
      [10.2, 274],
      [11.4, 250],
      [L, 250],
    ],
    crouch: [
      [0, 0],
      [1.6, 0],
      [2.2, 0.03],
      [2.35, 0.08],
      [2.7, -0.02],
      [3.6, 0],
      [4.4, 0.05],
      [4.74, 0.05],
      [4.8, -0.12, "out"],
      [5.3, 0],
      [7.0, 0.03],
      [8.4, -0.03],
      [T.nod, 0],
      [10, 0],
      [L, 0],
    ],
    lean: [
      [0, 0],
      [1.5, 0.02],
      [2.2, -0.035],
      [2.7, 0.03],
      [4.4, -0.04],
      [4.75, -0.04],
      [4.88, 0.08, "out"],
      [5.5, 0.02],
      [7.2, -0.02],
      [8.4, 0.015],
      [L, 0],
    ],
    // the neck: turn, reach forward, stretch up
    head: [
      [0, [0, 0, 0]],
      [0.5, [-0.1, 0, 14]],
      [1.2, [-0.12, 0, 16]],
      [1.6, [0, 0, 6]],
      [1.95, [-0.1, -20, 96]],
      [2.16, [-0.02, -52, 104]],
      [T.press, [0.12, -58, 58], "in"],
      [2.42, [0.08, -50, 64]],
      [2.75, [-0.1, 10, 22], "out"],
      [3.55, [-0.06, 6, 14]],
      [4.0, [0.04, -10, 0]],
      [4.45, [0.1, -44, -12]],
      [T.flash, [0.1, -46, -12]],
      [4.86, [-0.3, 34, 34], "out"],
      [5.3, [-0.16, 16, 16]],
      [5.8, [-0.06, 8, 8]],
      [6.3, [0.2, -4, 0]],
      [6.75, [0.2, -4, 0]],
      [7.0, [-0.2, 0, 6]],
      [7.4, [-0.2, 0, 6]],
      [7.75, [0.06, -26, -4]],
      [8.3, [0.06, -26, -4]],
      [8.5, [-0.14, 0, 18]],
      [8.75, [0.16, -6, -4], "in"],
      [8.98, [-0.1, 0, 14]],
      [9.22, [0.16, -6, -4], "in"],
      [9.45, [-0.1, 0, 14]],
      [9.7, [0.12, -4, 0], "in"],
      [10.0, [-0.06, 0, 8]],
      [10.4, [-0.14, 0, 10]],
      [11.3, [-0.02, 0, 4]],
      [L, [0, 0, 0]],
    ],
    look: [
      [0, [0, 0]],
      [1.55, [0, 0]],
      [1.7, [-9, -5], "out"],
      [2.7, [-9, -2]],
      [3.4, [-10, 0]],
      [T.flash, [-9, 2]],
      [5.4, [-7, 2]],
      [5.6, [-9, 8]],
      [6.2, [-9, 0]],
      [6.6, [-9, 5]],
      [7.0, [-9, -6]],
      [7.8, [-9, -1]],
      [8.4, [-9, 0]],
      [9.9, [0, 0]],
      [10.3, [0, 0]],
      [10.45, [-9, 10], "out"],
      [11.0, [-8, 0]],
      [11.5, [0, 0]],
      [L, [0, 0]],
    ],
    wide: [
      [0, 0],
      [2.6, 0],
      [2.7, 0.7, "out"],
      [3.5, 0.3],
      [4.3, 0.1],
      [4.76, 0],
      [4.86, 1.1, "out"],
      [5.4, 0.5],
      [5.7, 0.8],
      [6.4, 0.2],
      [7.8, 0.4],
      [8.3, 0],
      [L, 0],
    ],
    joy: (t) => (t > 0.55 && t < 1.25) || (t > 8.45 && t < 10.0),
    turns: [
      [0, 0],
      [2.38, 0],
      [2.6, 0.6, "in"],
      [3.35, 3, "back"],
      [T.turn, 3],
      [11.5, 4, "back"],
      [L, 4],
    ],
    photo: [
      [T.print, [CX, 560, 0.3, 0]],
      [T.front, [CX, 760, 0.52, 0.06], "out"],
      [6.15, [CX - 40, 545, 1.36, -0.06], "back"],
      [T.away - 0.25, [CX - 40, 545, 1.36, -0.06]],
      [T.away, [CX - 40, 505, 1.36, -0.1]],
      [T.away + 0.55, [CX - 260, 1420, 1.2, -0.7], "in"],
    ],
    blinks: [0.3, 1.45, 3.45, 4.2, 5.05, 5.2, 6.85, 7.95, 8.15, 10.2, 11.7],
  };
  const LEGS = [
    ["leg0", -128, 1],
    ["leg3", 128, 1],
    ["leg2", -24, 0],
    ["leg1", 214, 0],
  ];
  scene("karavan", {
    L,
    still: 8.0,
    view: { x: 4, w: 1350, h: 1110 },
    pics: ["camelB", "leg0", "leg1", "leg2", "leg3", "tail", "camera", "tripod", "card", "q", "photo"],
    setup(C, S) {
      S.A = C.actor({ H: 574, x: 250 });
      S.cam = { r: 0, v: 0, sq: 0, sv: 0 };
      S.tl = { r: 0, v: 0 };
      S.hd = { r: 0, rv: 0, x: 0, xv: 0, y: 0, yv: 0 };
      S.ph = { r: 0, v: 0 };
    },
    step(C, S, t, dt, past) {
      const A = S.A,
        c = S.cam,
        h = S.hd,
        v0 = A.lv;
      A.x = K(t, st.x);
      if (past(T.flash)) {
        C.jump(A, 620);
        S.tl.v += 6;
        c.sv += 3;
      }
      if (past(T.press)) {
        c.sv += 7;
        c.v += 1.2;
      }
      if (past(3.3)) c.v -= 1.4;
      if (past(T.print)) c.sv += 4;
      if (past(T.front)) c.sv -= 3;
      if (past(6.12)) S.ph.v += 2.2;
      if (past(T.nod)) S.tl.v += 7;
      if (past(9.3)) S.tl.v -= 7;
      C.moveBody(A, dt, K(t, st.crouch), K(t, st.lean), { tapV: 700 });
      spring(c, "r", "v", 0, 150, 6, dt);
      spring(c, "sq", "sv", 0, 600, 15, dt);
      spring(S.ph, "r", "v", 0, 60, 3, dt);
      const g = K(t, st.head);
      spring(h, "r", "rv", g[0] - A.vy * 0.00008, 300, 19, dt);
      spring(h, "x", "xv", g[1], 300, 21, dt);
      spring(h, "y", "yv", g[2] + (A.tap >= 0 ? -22 : 0), 300, 19, dt);
      spring(S.tl, "r", "v", 0.1 * sin(S.clock * 2) - A.vy * 0.0004, 70, 4.5, dt);
      C.gaze(
        A,
        dt,
        K(t, st.look),
        K(t, [
          [0, 1],
          [1.4, 1],
          [1.6, 0],
          [9.9, 0],
          [10.05, 0.8],
          [10.25, 0.8],
          [10.4, 0],
          [11.5, 0],
          [11.7, 1],
          [L, 1],
        ]),
        620,
        0.5,
      );
      C.say(A, dt, (t > 2.62 && t < 3.3) || (t > 4.78 && t < 5.5) || (t > 5.95 && t < 6.7) || (t > 9.4 && t < 9.95) ? "open" : "smile");
    },
    render(C, S, t) {
      const A = S.A,
        h = S.hd,
        c = S.cam,
        br = 0.006 * sin(S.clock * 2.2),
        up = 128 - max(0, A.sq) * 150,
        F = C.warp(A, { up, sq: (A.sq + br) * 0.75, bulge: 0.1, pivot: 0 }),
        sm = (a, b, v) => E.io(clamp((v - a) / (b - a)));
      // the neck and the head turn softly, the back stays
      const cr = cos(h.r),
        sr = sin(h.r),
        H = (x, y) => {
          const xe = mix(-62, 6, sm(330, 420, y)) + 38 * sm(464, 482, y),
            w = sm(235, 420, y) * (1 - sm(xe, xe + 26, x));
          if (w <= 0) return F(x, y);
          const X = x + 120,
            Y = y - 300;
          return F(x + w * (X * cr - Y * sr - X + h.x), y + w * (X * sr + Y * cr - Y + h.y));
        };
      // the task he wants to photograph
      const cb = 9 * sin(S.clock * 1.5),
        cd = place(-548, 520 + cb, 0.03 * sin(S.clock * 1.2));
      {
        const p = cd(0, 0);
        C.pic("card", p[0], p[1], 0.03 * sin(S.clock * 1.2), 0.43);
        const q = cd(75, 0);
        C.pic("q", q[0], q[1], 0, 0.42);
      }
      const lift = clamp(A.y / 260);
      C.shade(CX, 380, 0, 0.5, 56);
      C.blob(A.x + 30, 4, 560 * (1 - 0.3 * lift), 84, 0.5 * (1 - 0.5 * lift));
      C.dust();
      C.pic("tripod", CX, 190, 0, 1.02);
      // the camera on its tripod; it can turn right round
      const camera = () => {
        const tn = K(t, st.turns),
          fx = cos(tn * PI),
          sgn = fx < 0 ? -1 : 1,
          ff = sgn * max(0.16, abs(fx)),
          wob = (t > 2.4 && t < 3.6) || (t > 10.8 && t < 11.5) ? 0.05 * sin(t * 22) : 0;
        C.pic("camera", CX, CY - 40 - 100 * c.sq, c.r * 0.2 + wob, 1.16, {
          fx: ff * (1 + c.sq * 0.4),
          fy: 1 - c.sq,
          lit: mix(0.8, 1, abs(fx)),
        });
        const beep = t > 3.6 && t < T.flash ? (sin((t - 3.6) * (8 + (t - 3.6) * 14)) > 0.2 ? 1 : 0) : 0;
        if (beep) {
          C.blob(CX - 62, CY + 12, 100, 100, 0.9, [0.5, 1, 0.6]);
          C.blob(CX - 62, CY + 12, 46, 46, 1, [1, 1, 1]);
        }
      };
      if (t < 2.62 && t >= 1.6) camera(); // his chin comes down on the button
      // tail and legs
      {
        const p = F(300, 300),
          q = place(p[0], p[1], S.tl.r + 0.12);
        C.draw("tail", (u, v) => q((u - 0.42) * 112, -v * 233 + 26), { n: 2, m: 6 });
      }
      const leg = ([n, lx, far]) => {
        const top = F(lx, 74),
          dn = A.y > 0 ? A.y * 0.82 : 0,
          bx = A.x + lx + (far ? -4 : 0),
          w = 153,
          hh = top[1] - dn;
        C.draw(
          n,
          (u, v) => [
            mix(top[0], bx, v) + (u - 0.5) * w * (1 + max(0, A.sq) * 0.3),
            dn + (1 - v) * hh - 2,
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
      // face, close to the muzzle and a little to the side
      const joy = st.joy(t),
        bk = C.blink(t, st.blinks);
      for (const [x, y, w] of [
        [-284, 446, 15],
        [-246, 440, 18],
      ])
        C.draw("dot", (u, v) => H(x + A.ex * 0.7 + (u - 0.5) * w * 1.9, y + A.ey * 0.4 + (0.5 - v) * w * 2.3), {
          tint: [0.36, 0.15, 0.04],
          a: 1,
        });
      C.face(A, H, { x: -166, y: 492, eye: 43, s: 0.6, near: 1.1, my: 398, mx: -66, blink: bk, joy, wide: K(t, st.wide) });
      // the picture slides out of the camera
      const photo = t > T.print && t < T.away + 0.55 ? K(t, st.photo) : null,
        dr = () => {
          const [x, y, s, r] = photo,
            a = r + S.ph.r * 0.5 + (t > 6.2 && t < T.away ? 0.02 * sin(S.clock * 2) : 0);
          C.draw("dot", (u, v) => [x + 14 + (u - 0.5) * 280 * s * 1.45, y - 26 + (0.5 - v) * 320 * s * 1.4], {
            tint: [0.3, 0.12, 0.5],
            a: 0.3 * clamp((s - 0.6) * 3),
          });
          C.pic("photo", x, y, a, s, { oy: 0 });
        };
      if (photo && t < T.front) dr();
      if (t >= 2.62 || t < 1.6) camera();
      const fl = t > T.flash ? Math.exp(-(t - T.flash) * 6.5) : 0;
      if (fl > 0.01) {
        C.blob(CX + 170, CY, 1500, 1500, fl, [1, 1, 0.94]);
        C.blob(CX + 170, CY, 2600, 2400, fl * 0.85, [1, 1, 1]);
      }
      if (photo && t >= T.front) dr();
    },
  });
})();
