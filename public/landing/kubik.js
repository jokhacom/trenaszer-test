// Kubik, brought to life from Jokha's own pictures. Every part is a soft mesh, so it bends, squashes and springs like clay.
// World units are picture pixels, y goes up, the floor is y = 0, Kubik stands at x = 0.
(() => {
  const cv = document.getElementById("kubik"),
    gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, stencil: true });
  if (!gl) {
    const st = cv.parentElement.querySelector(".stage");
    if (st) st.style.cssText = `position: relative; z-index: 1; background: url(/landing/img/still-${cv.id}.webp) center bottom / contain no-repeat`;
    return;
  }
  const { sin, cos, PI, abs, min, max, hypot, sqrt, exp } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v)),
    mix = (a, b, k) => a + (b - a) * k;
  const E = {
    io: (k) => k * k * (3 - 2 * k),
    in: (k) => k * k,
    out: (k) => 1 - (1 - k) * (1 - k),
    out3: (k) => 1 - (1 - k) ** 3,
    lin: (k) => k,
    back: (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
    hold: () => 0,
  };
  // A track: [time, value, how it arrives there]. Values are numbers or arrays.
  const K = (t, keys) => {
    let i = 0;
    while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
    const a = keys[i],
      b = keys[i + 1];
    if (!b || t <= a[0]) return a[1];
    const k = E[b[2] || "io"](clamp((t - a[0]) / (b[0] - a[0])));
    return Array.isArray(a[1]) ? a[1].map((v, j) => mix(v, b[1][j], k)) : mix(a[1], b[1], k);
  };

  // ---------- drawing ----------
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const pr = gl.createProgram();
  gl.attachShader(
    pr,
    sh(
      gl.VERTEX_SHADER,
      `#version 300 es
in vec2 p,q;in float f;uniform vec4 view;out vec2 uv;out float fd;void main(){uv=q;fd=f;gl_Position=vec4((p-view.xy)*view.zw,0,1);}`,
    ),
  );
  gl.attachShader(
    pr,
    sh(
      gl.FRAGMENT_SHADER,
      `#version 300 es
precision highp float;in vec2 uv;in float fd;uniform sampler2D tex;uniform vec4 col;uniform float blur,cut,lit;out vec4 o;
void main(){vec4 c=texture(tex,uv,blur);if(cut>0.&&c.a<cut)discard;c*=fd;o=col.a<0.?vec4(c.rgb*lit,c.a):vec4(col.rgb,1)*c.a*col.a;}`,
    ),
  );
  gl.linkProgram(pr);
  gl.useProgram(pr);
  const U = (n) => gl.getUniformLocation(pr, n),
    uView = U("view"),
    uCol = U("col"),
    uBlur = U("blur"),
    uCut = U("cut"),
    uLit = U("lit");
  // Every shape of a frame has its own buffer, and grids of one size share their triangles. Nothing is rewritten while it may still be drawn.
  const pool = [];
  let used = 0;
  const grids = {},
    loc = ["p", "q", "f"].map((n) => gl.getAttribLocation(pr, n));
  const slot = () =>
    (pool[used++] ??= (() => {
      const vao = gl.createVertexArray(),
        vb = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      [
        [2, 0],
        [2, 8],
        [1, 16],
      ].forEach(([c, o], i) => {
        gl.enableVertexAttribArray(loc[i]);
        gl.vertexAttribPointer(loc[i], c, gl.FLOAT, false, 20, o);
      });
      return (pool[used - 1] = { vao, vb });
    })());
  const grid = (n, m) =>
    (grids[n + "x" + m] ??= (() => {
      const I = new Uint16Array(n * m * 6);
      let w = 0;
      for (let j = 0; j < m; j++)
        for (let i = 0; i < n; i++) {
          const q = j * (n + 1) + i;
          I.set([q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1], w);
          w += 6;
        }
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
      return { b, w };
    })());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const T = {},
    texture = (src) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
  // Draws a picture over a grid. at(u, v) gives the place of each grid point, optionally with its own picture point and strength.
  function draw(name, at, { n = 1, m = 1, tint, a = 1, blur = 0, inside = 0, mark = 0, lit = 1 } = {}) {
    const V = new Float32Array((n + 1) * (m + 1) * 5);
    let k = 0;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m,
          r = at(u, v);
        V[k++] = r[0];
        V[k++] = r[1];
        V[k++] = r[2] ?? u;
        V[k++] = r[3] ?? v;
        V[k++] = r[4] ?? 1;
      }
    const B = slot();
    gl.bindVertexArray(B.vao);
    const { b, w } = grid(n, m);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
    gl.bindTexture(gl.TEXTURE_2D, T[name].tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, B.vb);
    gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW);
    if (tint) gl.uniform4f(uCol, ...tint, a);
    else gl.uniform4f(uCol, 0, 0, 0, -1);
    gl.uniform1f(uBlur, blur);
    gl.uniform1f(uLit, lit);
    gl.uniform1f(uCut, 0);
    if (inside) {
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, inside, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    }
    gl.drawElements(gl.TRIANGLES, w, gl.UNSIGNED_SHORT, 0);
    if (mark) {
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.ALWAYS, mark, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.colorMask(false, false, false, false);
      gl.uniform1f(uCut, 0.5);
      gl.drawElements(gl.TRIANGLES, w, gl.UNSIGNED_SHORT, 0);
      gl.colorMask(true, true, true, true);
    }
    gl.disable(gl.STENCIL_TEST);
  }
  const place = (x, y, r, fx = 1, fy = fx) => {
    const c = cos(r),
      s = sin(r);
    return (X, Y) => [x + X * fx * c - Y * fy * s, y + X * fx * s + Y * fy * c];
  };
  const blob = (x, y, w, h, a, tint = [0.23, 0.1, 0.45], o = {}) =>
    draw("dot", (u, v) => [x + (u - 0.5) * w, y + (0.5 - v) * h], { tint, a, ...o });

  // ---------- the story, in seconds ----------
  const L = 9.6,
    G = 3500,
    TX = 462,
    BIG = 185,
    SM = 126,
    HOME = -372;
  const THROW = 1.14,
    LANDS = 1.96,
    HOP = 2.32,
    SLAM = 4.36,
    BONK = 6.62,
    PUSH = 8.24;
  const story = {
    crouch: [
      [0, 0],
      [0.22, 0.03],
      [0.5, 0.17],
      [0.88, 0.2],
      [1.08, -0.13, "in"],
      [1.5, 0],
      [2.06, 0],
      [2.24, 0.2],
      [2.32, -0.1, "in"],
      [2.6, 0],
      [3.0, -0.03],
      [3.7, -0.03],
      [3.82, -0.1, "out"],
      [4.14, -0.09],
      [4.28, 0.1],
      [4.36, -0.02, "in"],
      [4.6, 0.07],
      [5.0, 0.05],
      [5.3, 0],
      [6.0, -0.02],
      [6.3, -0.045],
      [BONK, -0.045],
      [7.2, 0],
      [7.9, 0],
      [8.14, 0.2],
      [8.24, -0.08, "in"],
      [8.5, 0],
      [L, 0],
    ],
    lean: [
      [0, 0],
      [0.2, -0.05],
      [0.52, 0.2],
      [0.9, 0.24],
      [1.12, -0.1, "in"],
      [1.5, -0.05],
      [1.96, -0.03],
      [2.2, 0],
      [3.0, 0.035],
      [3.72, 0.035],
      [3.84, 0.06, "out"],
      [4.12, 0.07],
      [4.27, 0.13],
      [SLAM, -0.13, "in"],
      [4.9, -0.1],
      [5.3, -0.055],
      [BONK, -0.05],
      [6.95, 0.05],
      [7.4, -0.04],
      [7.8, 0.02],
      [8.1, 0],
      [L, 0],
    ],
    look: [
      [0, [0, 0]],
      [0.1, [-13, -8], "out"],
      [0.9, [-14, -9]],
      [1.08, [-12, 8]],
      [1.5, [6, 13]],
      [1.94, [14, 9]],
      [2.2, [13, 8]],
      [2.4, [0, 4]],
      [3.62, [0, 0]],
      [3.72, [15, 7], "out"],
      [5.02, [14, 5]],
      [5.14, [0, 0], "out"],
      [8.42, [0, 0]],
      [8.78, [0, 0]],
      [8.9, [-13, -9], "out"],
      [9.35, [-13, -9]],
      [L, [0, 0]],
    ],
    free: [
      [0, 0],
      [5.1, 0],
      [5.3, 1],
      [6.5, 1],
      [6.6, 0],
      [L, 0],
    ], // how much the eyes follow the finger
    wide: [
      [0, 0],
      [1.2, 0],
      [1.4, 0.3],
      [1.96, 0.3],
      [2.2, 0],
      [3.7, 0],
      [3.8, 1, "out"],
      [4.3, 1],
      [4.7, 0.5],
      [5.1, 0],
      [8.2, 0],
      [8.3, 0.5, "out"],
      [8.8, 0],
      [L, 0],
    ],
    sway: [
      [0, 0],
      [LANDS, 0],
      [2.06, -0.018],
      [2.2, 0.012],
      [2.4, 0],
      [2.86, 0],
      [3.0, -0.03],
      [3.28, 0.045],
      [3.6, -0.075],
      [SLAM, 0.2, "in"],
      [4.46, 0.015, "out"],
      [4.6, 0.07],
      [4.76, 0.035],
      [4.95, 0.05],
      [BONK, 0.05],
      [6.8, 0.062],
      [7.05, -0.028],
      [7.3, 0.016],
      [7.55, -0.007],
      [7.8, 0],
      [L, 0],
    ],
    mouth: (t) =>
      t < 1.08
        ? "smile"
        : t < 1.5
          ? "open"
          : t < HOP - 0.08
            ? "smile"
            : t < 2.86
              ? "open"
              : t < 3.74
                ? "smile"
                : t < 5.08
                  ? "open"
                  : t < BONK
                    ? "smile"
                    : t < 7.12
                      ? "open"
                      : "smile",
    mouthSize: [
      [0, 1],
      [3.74, 1],
      [3.75, 1.15],
      [4.3, 1.15],
      [4.4, 0.8],
      [5.05, 0.7],
      [5.08, 1],
      [L, 1],
    ],
    joy: (t) => (t > 2.98 && t < 3.62) || (t > 6.0 && t < 7.1),
    blinks: [0.02, 0.95, 2.06, 2.96, 3.64, 5.08, 5.62, 5.98, 8.62, 8.8, 9.3],
    // hands: where the hand is from the shoulder, and how round the elbow is
    L: [
      [0, [-60, -112, 0]],
      [0.24, [-96, -60, -10]],
      [0.55, [-90, -150, 0]],
      [1.2, [-95, 150, 14], "hold"],
      [1.3, [-70, 178, 18]],
      [1.5, [-104, 60, 12]],
      [1.85, [-62, -108, 0]],
      [2.2, [-104, -78, 12]],
      [2.4, [-80, 128, -12], "out"],
      [2.74, [-86, 116, -12]],
      [2.98, [-88, -80, 18]],
      [3.7, [-88, -80, 18]],
      [3.82, [-122, -14, 6], "out"],
      [4.2, [-126, 6, 8]],
      [SLAM, [-116, 48, -8]],
      [4.8, [-104, -72, 10]],
      [5.25, [-66, -104, 4]],
      [5.45, [-86, 112, -14], "back"],
      [6.0, [-86, 112, -14]],
      [6.24, [-90, -78, 18]],
      [BONK, [-90, -78, 18]],
      [6.74, [-128, 34, -10], "out"],
      [7.1, [-104, -52, 8]],
      [7.7, [-58, -110, 0]],
      [8.1, [-96, -66, 10]],
      [8.32, [-108, 64, -10], "out"],
      [8.5, [-108, 52, -8]],
      [8.9, [-60, -112, 0]],
      [L, [-60, -112, 0]],
    ],
    R: [
      [0, [60, -112, 0]],
      [0.5, [96, -66, -10]],
      [0.9, [104, -48, -10]],
      [1.14, [84, -90, 0]],
      [1.96, [60, -110, 0]],
      [2.2, [104, -78, -12]],
      [2.4, [80, 128, 12], "out"],
      [2.74, [86, 116, 12]],
      [2.98, [88, -80, -18]],
      [3.7, [88, -80, -18]],
      [3.82, [112, 10, -6], "out"],
      [4.14, [112, 20, -8]],
      [4.27, [84, 62, -10]],
      [SLAM, [130, 50, 0], "in"],
      [BONK, [130, 50, 0]],
      [6.74, [128, 40, 10], "out"],
      [7.1, [104, -52, -8]],
      [7.7, [58, -110, 0]],
      [8.1, [96, -66, -10]],
      [8.32, [108, 64, 10], "out"],
      [8.5, [108, 52, 8]],
      [8.9, [60, -112, 0]],
      [L, [60, -112, 0]],
    ],
    onTower: [
      [0, 0],
      [4.27, 0],
      [SLAM, 1, "in"],
      [BONK, 1],
      [6.72, 0],
      [L, 0],
    ],
  };
  const hold = (t) =>
    K(t, [
      [0.5, [-282, 74]],
      [0.86, [-300, 66]],
      [1.0, [-348, 230], "in"],
      [THROW, [-296, 452], "lin"],
      [1.2, [-286, 470], "out"],
    ]);
  const holdW = [
      [0, 0],
      [0.3, 0],
      [0.54, 1],
      [1.16, 1],
      [1.3, 0],
      [L, 0],
    ],
    holdA = [
      [0, PI],
      [0.88, PI],
      [THROW, PI * 0.53],
      [2, PI * 0.5],
    ];
  const wrap = (t) => ((t % L) + L) % L;

  // ---------- the soft body ----------
  const S = {
    t: 0,
    clock: 0,
    y: 0,
    vy: 0,
    sq: 0,
    sv: 0,
    lean: 0,
    lv: 0,
    bend: 0,
    bv: 0,
    hat: 0,
    hv: 0,
    hr: 0.02,
    hrv: 0,
    down: false,
    mouth: "smile",
    mz: 1,
    mv: 0,
    tc: 0,
    tcv: 0,
    kick: 0,
    tap: -1,
    ex: 0,
    ey: 0,
    cube: { x: HOME, y: SM / 2, r: 0, vx: 0, vy: 0, vr: 0, sq: 0, sv: 0, on: true },
    dust: [],
    look: null,
    prevTop: 436,
  };
  const spring = (o, p, v, to, k, d, dt) => {
    o[v] += (-k * (o[p] - to) - d * o[v]) * dt;
    o[p] += o[v] * dt;
  };
  const puff = (x, n, s) => {
    for (let i = 0; i < n; i++) {
      const d = i % 2 ? 1 : -1;
      S.dust.push({
        x: x + d * (30 + 14 * i),
        y: 10,
        vx: d * (120 + 45 * (i % 4)) * s,
        vy: (40 + 24 * (i % 3)) * s,
        r: (24 + 7 * (i % 3)) * s,
        a: 1,
      });
    }
  };
  const land = (v) => {
    S.sv += v * 0.0092;
    S.hrv += 0.6;
    puff(0, 8, clamp(v / 900, 0.4, 1));
    view.k && Clay.thump(cv, { x: view.cx, k: view.k }, 0, clamp(v / 900, 0.4, 1.2));
  };
  function tower(t) {
    // three cubes, each leaning a little more than the one below
    const a = K(t, story.sway) + (t > SLAM + 0.1 && t < 5.1 ? 0.006 * sin(t * 70) * (5.1 - t) : 0),
      out = [];
    let x = TX + a * -26,
      y = 0;
    [0.35, 0.8, 1.2].forEach((c, i) => {
      const r = a * c,
        q = S.tc * (1 - i * 0.18),
        h = BIG * (1 - q) - 3;
      out.push({ x, y, r, q });
      x -= sin(r) * h;
      y += cos(r) * h;
    });
    out.top = { x, y, r: a * 1.25 };
    return out;
  }
  function step(dt) {
    const t0 = S.t;
    S.t += dt;
    S.clock += dt;
    const past = (e) => t0 < e && S.t >= e;
    let t = S.t;
    const c = S.cube;
    if (t >= L) {
      S.t = t -= L;
      Object.assign(c, { x: HOME, y: SM / 2, r: 0, vx: 0, vy: 0, on: true });
    }
    // taps: a little dip, then a hop
    if (S.tap >= 0) {
      S.tap += dt;
      if (S.tap > 0.11 && S.y === 0) {
        S.vy = 860;
        S.sv -= 3;
        S.tap = -1;
      }
    }
    if (past(HOP) && S.y === 0) {
      S.vy = 900;
    }
    if (S.vy || S.y > 0) {
      S.y += S.vy * dt;
      S.vy -= G * dt;
      if (S.y <= 0) {
        const v = -S.vy;
        S.y = S.vy = 0;
        land(v);
        if (abs(S.t - 2.85) < 0.1) S.tcv += 1.1;
      }
    }
    spring(S, "sq", "sv", K(t, story.crouch) + (S.tap >= 0 ? 0.2 : 0) - (S.vy > 0 ? 0.06 : 0), 560, 17, dt);
    S.sq = clamp(S.sq, -0.26, 0.42);
    const lv0 = S.lv;
    spring(S, "lean", "lv", K(t, story.lean), 420, 26, dt);
    spring(S, "bend", "bv", ((S.lv - lv0) / dt) * -0.012, 260, 13, dt);
    // the skullcap is a loose thing: it floats when the head drops and lands a moment later
    const top = S.y + 436 * (1 - S.sq),
      vTop = (top - S.prevTop) / dt;
    S.prevTop = top;
    if (past(PUSH) && S.down) {
      S.down = false;
      S.hv = vTop + 1380;
      S.hrv -= 2.6;
      S.vy = 470;
      S.sv -= 3;
    }
    const floor = S.down ? -92 : 0;
    S.hv -= 7000 * dt;
    if (S.hat < 0 && S.hv - vTop < -330) S.hv = vTop - 330;
    S.hat += (S.hv - vTop) * dt;
    if (S.late > 0) {
      S.late -= dt;
      S.hat = 0;
      S.hv = vTop;
      if (S.late <= 0) {
        S.hv = min(vTop, 0) + 760;
        S.hat = 2;
        S.hrv += 3.2;
        S.down = true;
      }
    }
    if (S.hat > floor + 7) S.air = true;
    const rising = S.hv > vTop && !S.down;
    if (S.hat < floor && !(rising && S.hat < -1)) {
      S.hat = floor;
      if (S.air && floor === 0) S.hrv -= 0.8;
      S.air = false;
      S.hv = max(S.hv, min(vTop, S.vy + 200));
    }
    S.hat = min(S.hat, 130);
    spring(S, "hr", "hrv", (S.down ? 0.11 : 0.015) - S.lean * 0.12 - S.lv * 0.035, 240, 11, dt);
    spring(S, "tc", "tcv", 0, 700, 20, dt);
    if (past(SLAM)) {
      S.tcv += 0.6;
      S.sv += 1.2;
      Object.assign(c, { vy: 1980, vx: -120, vr: 7 });
    }
    // the little cube
    spring(c, "sq", "sv", 0, 700, 20, dt);
    if (t < THROW) {
      const w = K(t, holdW);
      if (t > 0.54) {
        const h = hold(t),
          a = K(t, holdA);
        c.x = h[0] + cos(a) * 88;
        c.y = max(SM / 2, h[1] + sin(a) * 88);
        c.r = (PI - a) * -0.35;
      } else {
        c.x = HOME;
        c.y = SM / 2;
        c.r = 0;
      }
    } else if (t < LANDS) {
      const a = hold(THROW),
        b = K(THROW, holdA),
        x0 = a[0] + cos(b) * 88,
        y0 = a[1] + sin(b) * 88,
        k = (t - THROW) / (LANDS - THROW),
        D = LANDS - THROW,
        tp = tower(t).top,
        y1 = tp.y + SM / 2,
        g = 2500,
        v = (y1 - y0 + (g / 2) * D * D) / D,
        q = t - THROW;
      c.x = mix(x0, tp.x, k);
      c.y = y0 + v * q - (g / 2) * q * q;
      c.r = mix((PI - b) * -0.35, -PI * 2, E.out(k));
      c.sq = -0.08 * sin(PI * k);
    } else if (t < SLAM) {
      if (past(LANDS)) {
        c.sv = 5;
        S.tcv += 1.3;
        c.r = 0;
      }
      const p = tower(t).top;
      c.r = p.r;
      c.x = p.x - (sin(p.r) * SM) / 2 - max(0, K(t, story.sway)) * 90;
      c.y = p.y + ((cos(p.r) * SM) / 2) * (1 - c.sq);
    } else if (t < BONK - 0.32) {
      c.vy -= G * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.r += c.vr * dt;
      if (c.y > 1060) c.on = false;
      c.fresh = true;
    } else {
      if (c.fresh) {
        Object.assign(c, { fresh: false, on: true, x: -6, y: 1010, vx: 0, vy: -640, r: 0.5, vr: -1.4, hit: false });
      }
      if (!c.rest) {
        c.vy -= G * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.r += c.vr * dt;
      }
      const hy = 38 + top + S.hat + 100 + SM / 2;
      if (!c.hit && c.y < hy) {
        c.hit = true;
        c.y = hy;
        c.vy = 880;
        const T0 = (c.vy + sqrt(c.vy * c.vy + 2 * G * (hy - SM / 2))) / G;
        c.vx = (HOME + 34 - c.x) / T0;
        c.vr = (PI * 2.5 - c.r) / T0;
        c.sv = 6;
        S.sv += 11.5;
        S.late = 0.085;
        S.kick = 1;
      }
      if (c.hit && c.y < SM / 2 && c.vy < 0) {
        c.y = SM / 2;
        c.sv = 5;
        if (c.vy < -500) {
          puff(c.x, 4, 0.55);
          c.vy = 430;
          c.vx = -34 / (860 / G);
          c.vr = -PI / 2 / (860 / G);
        } else {
          c.vx = c.vy = c.vr = 0;
          c.y = SM / 2;
          c.x = HOME;
          c.r = 0;
          c.rest = true;
        }
      }
    }
    if (t < BONK - 0.4) c.rest = false;
    S.kick = max(0, S.kick - dt * 2.6);
    const m = story.mouth(t);
    if (m !== S.mouth) {
      S.mouth = m;
      S.mz = 0.55;
      S.mv = 0;
    }
    spring(S, "mz", "mv", 1, 900, 30, dt);
    // eyes: the story leads, and between the beats they follow the finger
    const lk = K(t, story.look),
      f = S.look ? max(K(t, story.free), 0.35) : 0;
    let gx = lk[0],
      gy = lk[1];
    if (S.look) {
      const dx = S.look[0],
        dy = S.look[1] - 300 - S.y,
        d = hypot(dx, dy) || 1,
        g = min(1, d / 260);
      gx = mix(gx, (dx / d) * 16 * g, f);
      gy = mix(gy, (dy / d) * 13 * g, f);
    }
    S.ex += (gx - S.ex) * (1 - exp(-dt * 26));
    S.ey += (gy - S.ey) * (1 - exp(-dt * 26));
    S.dust = S.dust.filter(
      (d) => (
        (d.x += d.vx * dt),
        (d.y += d.vy * dt),
        (d.vx *= 1 - 3.4 * dt),
        (d.vy *= 1 - 3 * dt),
        (d.r += 34 * dt),
        (d.a -= dt * 2.3),
        d.a > 0
      ),
    );
  }

  // ---------- one picture ----------
  let view = { x: 64, y: 390, w: 1140, h: 950 };
  function render() {
    used = 0;
    const t = S.t,
      d = Clay.density(cv),
      W = Math.round(cv.clientWidth * d),
      H = Math.round(cv.clientHeight * d);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    const g = Clay.wide(cv, view.w, view.h - 96),
      k = g ? g.k * d : min(W / view.w, H / view.h),
      hw = W / k / 2,
      hh = H / k / 2,
      cy = g ? g.cy : -96 + hh;
    view.k = k / d;
    view.cx = view.x + (g ? g.dx : 0);
    view.cy = cy;
    view.hw = hw;
    view.hh = hh;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniform4f(uView, view.cx, cy, 1 / hw, 1 / hh);
    const breathe = 0.008 * sin(S.clock * 2.4),
      sq = S.sq + breathe,
      c = S.cube,
      TW = tower(t);
    // floor shadows
    const lift = clamp(S.y / 260);
    blob(8, 4, 560 * (1 - 0.3 * lift) * (1 + max(0, sq) * 0.4), 84 * (1 - 0.3 * lift), 0.5 * (1 - 0.55 * lift));
    blob(TX - 6, 4, 260, 54, 0.55);
    if (c.on && c.y < 420) {
      const q = clamp((c.y - SM / 2) / 360);
      blob(c.x, 2, SM * (1.45 - 0.5 * q), 34, 0.55 * (1 - q));
    }
    S.dust.forEach((p) => blob(p.x, p.y + p.r * 0.4, p.r * 2.6, p.r * 2.2, 0.75 * p.a, [1, 1, 1]));
    // the tower
    const box = (n, x, y, r, s, q = 0, lit = 1) => {
      const w = s * (1 + q * 0.55),
        h = s * (1 - q),
        f = place(x, y, r);
      draw(n, (u, v) => f((u - 0.5) * w * 1.028, (0.5 - v) * h * 1.028), { lit });
    };
    TW.forEach((b, i) => {
      const h = BIG * (1 - b.q);
      if (i) {
        const p = place(b.x, b.y, b.r);
        draw("dot", (u, v) => p((u - 0.5) * BIG * 0.9, (0.5 - v) * 34 - 2), { tint: [0.12, 0.05, 0.3], a: 0.5 });
      }
      box("b" + (i + 1), b.x - (sin(b.r) * h) / 2, b.y + (cos(b.r) * h) / 2, b.r, BIG, b.q);
    });
    const small = () => box("b4", c.x, c.y - (SM / 2) * c.sq, c.r, SM, c.sq);
    const onTop = t >= LANDS - 0.12 && t < SLAM;
    if (c.on && onTop) {
      const p = place(TW.top.x, TW.top.y, TW.top.r);
      draw("dot", (u, v) => p((u - 0.5) * SM * 0.9, (0.5 - v) * 26), { tint: [0.12, 0.05, 0.3], a: 0.45 * clamp((t - LANDS + 0.1) * 8) });
      small();
    }
    // feet stay on the floor while the body leans, and dangle in a jump
    const fy = S.y > 0 ? max(0, S.y - min(30, S.y * 0.3)) : 0,
      dg = S.y > 0 ? min(0.3, S.y / 260) : 0,
      spread = 90 + max(0, sq) * 60;
    [
      ["footL", -1],
      ["footR", 1],
    ].forEach(([n, s]) => {
      const p = place(s * spread - S.lean * 20, fy, s * -dg * 0.9 + 0);
      draw(n, (u, v) => p((u - 0.5) * 158, (1 - v) * 116 * (1 - max(0, sq) * 0.15) - 2), { mark: 2 });
    });
    // body: squash, bulge, bend, lean
    const base = 38 + S.y - max(0, sq) * 26,
      cl = cos(-S.lean * -1),
      sl = sin(S.lean);
    const F = (x, y) => {
      const h = y / 436,
        X = x * (1 + sq * 0.5 + sq * 0.34 * sin(PI * clamp(h * 0.8 + 0.06))) + -S.bend * h * h * 60,
        Y = y * (1 - sq);
      return [X * cl - Y * sl - S.lean * 14, base + X * sl + Y * cl];
    };
    const bot = F(0, 0);
    blob(bot[0], bot[1] + 8, 400, 92, 0.5, [0.45, 0.2, 0.0], { inside: 2 });
    draw("body", (u, v) => F((u - 0.5) * 432.5, (1 - v) * 439.5 - 2), { n: 14, m: 14, mark: 1 });
    // face
    const spr = (n, x, y, w, h, o) => draw(n, (u, v) => F(x + (u - 0.5) * w, y + (0.5 - v) * h), { n: 3, m: 3, ...o });
    const hidden = S.hat < -45,
      joy = story.joy(t),
      wide = K(t, story.wide),
      age = (b) => {
        const q = t - b;
        return q < -0.07 || q > 0.1 ? 0 : q < 0 ? 1 + q / 0.07 : 1 - q / 0.1;
      };
    let blink = max(0, ...story.blinks.map(age));
    if (S.kick > 0.75) blink = 1;
    blink = E.io(blink);
    const EX = 82,
      EY = 277,
      fx = S.ex,
      fyy = S.ey;
    if (!hidden)
      for (const [s, n, j] of [
        [-1, "eyeL", "joyL"],
        [1, "eyeR", "joyR"],
      ]) {
        const x = s * EX * (1 + wide * 0.05) + fx,
          y = EY + fyy + wide * 8;
        if (joy) spr(j, x, y + 2 - blink * 8, 112 * (1 - 0.06 * blink), 52 * (1 - 0.7 * blink));
        else spr(n, x, y - blink * 6, 78 * (1 + wide * 0.16 + blink * 0.12), 112 * (1 + wide * 0.2) * (1 - 0.9 * blink));
      }
    const mz = S.mz * K(t, story.mouthSize),
      my = 208 + fyy * 0.6 - wide * 6;
    if (S.mouth === "open") spr("open", fx * 0.7, my + wide * 13, 64 * mix(1, mz, 0.6), 78 * mz);
    else spr("smile", fx * 0.7, my, 92 * mix(1, mz, 0.5), 48 * mz);
    // skullcap with its shadow on the forehead
    const h0 = F(-8, 400),
      h1 = F(12, 400),
      ha = Math.atan2(h1[1] - h0[1], h1[0] - h0[0]) + S.hr,
      hs = clamp(-S.sv * 0.012, -0.05, 0.09),
      hp = F(-8, 336.5 + 32),
      hf = place(hp[0] - sin(ha) * (S.hat - 32), hp[1] + cos(ha) * (S.hat - 32), ha);
    const hat = (dx, dy, o) =>
      draw(
        o ? "hatS" : "hat",
        (u, v) => hf((u - 0.5) * (o ? 395.5 : 339.5) * (1 - hs * 0.5) + dx, ((1 - v) * (o ? 259 : 203) - (o ? 28 : 0)) * (1 + hs) + dy),
        { n: 4, m: 4, ...o },
      );
    hat(5, -15 - max(0, S.hat) * 0.5, { tint: [0.42, 0.17, 0], a: 0.5 * (1 - clamp(S.hat / 70)), inside: 1 });
    hat(0, 0);
    // arms
    const arms = [
      ["L", -1],
      ["R", 1],
    ].map(([n, s]) => {
      const sh = F(s * 190, 222),
        p = K(t, story[n]);
      let h = [sh[0] + p[0], sh[1] + p[1]],
        bend = p[2];
      if (n === "L") {
        const w = K(t, holdW),
          g = hold(max(0.5, t));
        h = [mix(h[0], g[0], w), mix(h[1], g[1], w)];
        if (t > 5.45 && t < 6.05) {
          const q = clamp((t - 5.45) * 6) * clamp((6.05 - t) * 6);
          h[0] += 34 * sin((t - 5.45) * 21) * q;
          bend += 10 * sin((t - 5.45) * 21 - 0.9) * q;
        }
      } else {
        const w = K(t, story.onTower),
          b = TW[1],
          q = place(b.x, b.y, b.r)(-BIG / 2 - 40, BIG * 0.72);
        h = [mix(h[0], q[0], w), mix(h[1], q[1], w)];
      }
      return { n, s, sh, h, bend };
    });
    const AX = { L: { o: [144, 51.5], h: [73, 156.5], w: 194.5, H: 228.5 }, R: { o: [50, 52], h: [116, 157], w: 190, H: 229 } };
    const arm = (a, dx, dy, o) => {
      const A = AX[a.n],
        ax = A.h[0] - A.o[0],
        ay = A.h[1] - A.o[1],
        l0 = hypot(ax, ay),
        x0 = a.sh[0],
        y0 = a.sh[1],
        X = a.h[0] - x0,
        Y = a.h[1] - y0,
        l = hypot(X, Y) || 1,
        cx = x0 + X / 2 - (Y / l) * a.bend,
        cyy = y0 + Y / 2 + (X / l) * a.bend,
        st = clamp(sqrt(l0 / l), 0.78, 1.18),
        r0 = 46 / l0,
        r1 = 62 / l0;
      const g = o?.soft ? 0.22 : 0;
      draw(
        "arm" + a.n + (o?.soft ? "S" : ""),
        (u, v) => {
          const s = -r0 - g + v * (1 + r0 + r1 + 2 * g),
            w = (u - 0.5) * (136 + g * 230),
            k = clamp(s),
            i = 1 - k;
          let px = i * i * x0 + 2 * i * k * cx + k * k * a.h[0],
            py = i * i * y0 + 2 * i * k * cyy + k * k * a.h[1],
            tx = 2 * i * (cx - x0) + 2 * k * (a.h[0] - cx),
            ty = 2 * i * (cyy - y0) + 2 * k * (a.h[1] - cyy);
          const tl = hypot(tx, ty) || 1;
          tx /= tl;
          ty /= tl;
          const e = (s - k) * l0;
          px += tx * e;
          py += ty * e;
          return [
            px - ty * w * st + dx,
            py + tx * w * st + dy,
            (A.o[0] + ax * s + (ay / l0) * w + (o?.soft ? 14 : 0)) / (A.w + (o?.soft ? 28 : 0)),
            (A.o[1] + ay * s - (ax / l0) * w + (o?.soft ? 14 : 0)) / (A.H + (o?.soft ? 28 : 0)),
            o?.soft ? 1 : E.io(clamp((s + r0) / (r0 * 0.95))),
          ];
        },
        { n: 6, m: 16, ...o },
      );
    };
    arms.forEach((a) => {
      arm(a, -a.s * 3, -12, { tint: [0.5, 0.22, 0], a: 0.42, soft: 1, inside: 1 });
      arm(a, 0, 0);
    });
    if (c.on && !onTop) small();
  }

  // ---------- life ----------
  const toWorld = (e) => {
    if (!view.k) return null;
    const r = cv.getBoundingClientRect();
    return [view.cx + (e.clientX - r.left - r.width / 2) / view.k, view.cy - (e.clientY - r.top - r.height / 2) / view.k];
  };
  const hop = () => {
    if (S.y === 0 && S.tap < 0) S.tap = 0;
  };
  addEventListener("pointermove", (e) => (S.look = toWorld(e)));
  addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") setTimeout(() => (S.look = null), 900);
  });
  document.addEventListener("pointerleave", () => (S.look = null));
  const zone = cv.parentElement?.querySelector(":scope>.stage") ? cv.parentElement : cv;
  zone.addEventListener("pointerdown", (e) => (S.look = toWorld(e)));
  zone.addEventListener("click", (e) => e.target.closest("a,button,input") || hop());
  cv.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      hop();
    }
  });
  const names = [
    "body",
    "hat",
    "hatS",
    "armLS",
    "armRS",
    "armL",
    "armR",
    "footL",
    "footR",
    "eyeL",
    "eyeR",
    "joyL",
    "joyR",
    "smile",
    "open",
    "b1",
    "b2",
    "b3",
    "b4",
  ];
  const DT = 1 / 240;
  window.KUBIK = (window.HEROES ??= {}).kubik = {
    S,
    L,
    to(t) {
      while (S.clock < t) step(DT);
      render();
    },
    hop,
  };
  Promise.all(
    names.map(async (n) => {
      const i = new Image();
      i.src = `/landing/img/${n}.webp`;
      await i.decode();
      T[n] = { tex: texture(i) };
    }),
  ).then(() => {
    const q = document.createElement("canvas");
    q.width = q.height = 128;
    const x = q.getContext("2d"),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(1 - E.io(i / 10)).toFixed(3)})`);
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    T.dot = { tex: texture(q) };
    cv.dataset.ready = 1;
    if (/#t=([\d.]+)/.test(location.hash)) return KUBIK.to(+RegExp.$1);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      KUBIK.to(3.3);
      addEventListener("resize", render);
      return;
    }
    let last = 0,
      rest = 0,
      on = true;
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      last = 0;
    }).observe(cv);
    requestAnimationFrame(function go(now) {
      if (on) {
        rest += last ? min(0.05, (now - last) / 1000) : 0;
        last = now;
        while (rest >= DT) {
          step(DT);
          rest -= DT;
        }
        render();
      }
      requestAnimationFrame(go);
    });
  });
})();
