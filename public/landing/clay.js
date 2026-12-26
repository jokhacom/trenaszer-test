// The soft-clay engine all the heroes share. Every picture part is a mesh, so it bends, squashes and springs.
// World units are picture pixels, y goes up, the floor is y = 0.
(() => {
  const { sin, cos, PI, abs, min, max, hypot, sqrt, exp, atan2 } = Math;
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
  const spring = (o, p, v, to, k, d, dt) => {
    o[v] += (-k * (o[p] - to) - d * o[v]) * dt;
    o[p] += o[v] * dt;
  };
  // In a wide scene the canvas covers the whole section, so nothing is cut off beside the words.
  // The .stage block only says where the hero stands: its bottom edge is the floor under his feet.
  const wide = (cv, w, h) => {
    const st = cv.parentElement?.querySelector(":scope>.stage");
    if (!st) return null;
    const a = cv.getBoundingClientRect(),
      b = st.getBoundingClientRect(),
      k = min(b.width / w, b.height / h) || 1;
    return {
      k,
      hw: a.width / 2 / k,
      hh: a.height / 2 / k,
      dx: (a.left + a.right - (b.left + b.right)) / 2 / k,
      cy: (b.bottom - (a.top + a.bottom) / 2) / k,
    };
  };
  const density = (cv) => min(2, devicePixelRatio || 1, sqrt(4.2e6 / (cv.clientWidth * cv.clientHeight || 1)));
  // a landing shakes the words beside the hero
  const thump = (cv, view, x, p) => {
    if (!view || !window.onThump) return;
    const a = cv.getBoundingClientRect();
    window.onThump(cv, a.left + a.width / 2 + (x - (view.x ?? 0)) * view.k, p);
  };
  const place = (x, y, r = 0, fx = 1, fy = fx) => {
    const c = cos(r),
      s = sin(r);
    return (X, Y) => [x + X * fx * c - Y * fy * s, y + X * fx * s + Y * fy * c];
  };
  const G = 3500,
    DT = 1 / 240;
  // Arm pictures: where the shoulder and the hand are inside each one.
  const ARMS = {
    sL: { o: [152.5, 51.5], h: [73, 155], w: 203.5, H: 225 },
    sR: { o: [53, 54], h: [119, 153], w: 197, H: 225.5 },
    zL: { o: [142.5, 55], h: [75.5, 157], w: 196.5, H: 229.5 },
    zR: { o: [55, 56.5], h: [117.5, 156.5], w: 196.5, H: 232 },
    kL: { o: [145, 56], h: [76, 158], w: 200.5, H: 230.5 },
    kR: { o: [57, 58], h: [119, 158], w: 197.5, H: 234 },
    gL: { o: [145.5, 56], h: [76.5, 158], w: 201, H: 231 },
    bL: { o: [144, 51.5], h: [73, 156.5], w: 194.5, H: 228.5 },
    bR: { o: [50, 52], h: [116, 157], w: 190, H: 229 },
    pL: { o: [96, 80], h: [90, 206], w: 179, H: 296.5, W: 164, r0: 68, r1: 78 },
    pR: { o: [84, 80], h: [91, 206], w: 180, H: 296, W: 164, r0: 68, r1: 78 },
    gR: { o: [56.5, 58], h: [119.5, 158], w: 198.5, H: 234 },
  };

  // id: a canvas or its id. Inside the app (public/heroes/live.js) a scene can also have:
  // once: it plays one time after play() and rests; ready, done, slow: calls back to the app.
  function scene(id, def) {
    const cv = typeof id === "string" ? document.getElementById(id) : id,
      off = new AbortController(),
      { signal } = off,
      gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, stencil: true });
    // no WebGL 2 on this device: a still picture stands in
    if (!gl) {
      const st = cv.parentElement?.querySelector(".stage");
      if (st)
        st.style.cssText = `position: relative; z-index: 1; background: url(/landing/img/still-${cv.id}.webp) center bottom / contain no-repeat`;
      return;
    }
    const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      },
      pr = gl.createProgram();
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
precision highp float;in vec2 uv;in float fd;uniform sampler2D tex;uniform vec4 col;uniform float cut,lit,glow,op;out vec4 o;
void main(){vec4 c=texture(tex,uv);if(cut>0.&&c.a<cut)discard;c*=fd;o=(col.a<0.?vec4(mix(c.rgb*lit,vec3(1.,.97,.7)*c.a,glow),c.a):vec4(col.rgb,1)*c.a*col.a)*op;}`,
      ),
    );
    gl.linkProgram(pr);
    gl.useProgram(pr);
    const U = (n) => gl.getUniformLocation(pr, n),
      uView = U("view"),
      uCol = U("col"),
      uCut = U("cut"),
      uLit = U("lit"),
      uGlow = U("glow"),
      uOp = U("op"),
      loc = ["p", "q", "f"].map((n) => gl.getAttribLocation(pr, n));
    // Every shape of a frame has its own buffer; grids of one size share their triangles.
    const pool = [],
      grids = {},
      T = {};
    let used = 0;
    const slot = () => {
      const i = used++;
      if (!pool[i]) {
        const vao = gl.createVertexArray(),
          vb = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        [
          [2, 0],
          [2, 8],
          [1, 16],
        ].forEach(([c, o], j) => {
          gl.enableVertexAttribArray(loc[j]);
          gl.vertexAttribPointer(loc[j], c, gl.FLOAT, false, 20, o);
        });
        pool[i] = { vao, vb };
      }
      return pool[i];
    };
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
    const texture = (src, rep) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { tex: t, w: src.width / 2, h: src.height / 2 };
    };
    // a blurred copy of an arm: its shadow on the body
    function soft(n) {
      const s = T[n].src,
        q = document.createElement("canvas");
      q.width = (s.width + 56) / 4;
      q.height = (s.height + 56) / 4;
      const x = q.getContext("2d");
      x.filter = "blur(3px)";
      x.drawImage(s, 7, 7, s.width / 4, s.height / 4);
      T[n + "S"] = texture(q);
    }
    // a round soft spot: shadows, light and dust
    function dot() {
      const q = document.createElement("canvas");
      q.width = q.height = 128;
      const x = q.getContext("2d"),
        g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(1 - E.io(i / 10)).toFixed(3)})`);
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
      return q;
    }
    const C = { T, view: null, thump: (x, p) => thump(cv, C.view, x, p) };
    // Draws a picture over a grid. at(u, v) gives the place of each grid point, optionally with its own picture point and strength.
    const draw = (C.draw = (name, at, { n = 1, m = 1, tint, a = 1, inside = 0, mark = 0, lit = 1, glow = 0 } = {}) => {
      if (a <= 0 || window.CLAY_HIDE?.(name, tint)) return;
      const g = C.g,
        V = new Float32Array((n + 1) * (m + 1) * 5);
      let k = 0;
      for (let j = 0; j <= m; j++)
        for (let i = 0; i <= n; i++) {
          const u = i / n,
            v = j / m,
            r = at(u, v);
          if (g?.r) {
            const c = cos(g.r),
              z = sin(g.r),
              X = r[0],
              Y = r[1] - g.mid;
            r[0] = X * c - Y * z;
            r[1] = g.mid + X * z + Y * c;
          }
          V[k++] = g ? g.x + r[0] * g.s : r[0];
          V[k++] = g ? g.y + r[1] * g.s : r[1];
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
      gl.uniform1f(uOp, tint ? 1 : a);
      gl.uniform1f(uLit, lit);
      gl.uniform1f(uGlow, glow);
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
    });
    const blob = (C.blob = (x, y, w, h, a, tint = [0.23, 0.1, 0.45], o = {}) =>
      draw("dot", (u, v) => [x + (u - 0.5) * w, y + (0.5 - v) * h], { tint, a, ...o }));
    // A flat picture, centred at x, y, turned by r. ox, oy move the point it turns around.
    C.pic = (name, x, y, r = 0, s = 1, { fx = 1, fy = 1, ox = 0, oy = 0, ...o } = {}) => {
      const { w, h } = T[name],
        p = place(x, y, r, s * fx, s * fy);
      draw(name, (u, v) => p((u - 0.5) * w - ox, (0.5 - v) * h - oy), o);
    };
    C.shade = (x, w, y = 0, a = 0.55, h = 40) => {
      const q = clamp(y / 420);
      blob(x, 3, w * (1.3 - 0.45 * q), h * (1 - 0.3 * q), a * (1 - q));
    };

    // ---------- one hero's body ----------
    const S = (C.S = { t: 0, clock: 0, look: null, dust: [], bits: [] });
    C.actor = (o = {}) =>
      Object.assign(
        {
          x: 0,
          y: 0,
          vy: 0,
          sq: 0,
          sv: 0,
          lean: 0,
          lv: 0,
          bend: 0,
          bv: 0,
          ex: 0,
          ey: 0,
          mz: 1,
          mv: 0,
          mouth: "smile",
          tap: -1,
          hat: 0,
          hhv: 0,
          hr: 0,
          hrv: 0,
          top: null,
          H: 436,
          foot: 0,
        },
        o,
      );
    C.puff = (x, n, s, y = 10) => {
      for (let i = 0; i < n; i++) {
        const d = i % 2 ? 1 : -1;
        S.dust.push({
          x: x + d * (30 + 14 * i),
          y,
          vx: d * (120 + 45 * (i % 4)) * s,
          vy: (40 + 24 * (i % 3)) * s,
          r: (24 + 7 * (i % 3)) * s,
          a: 1,
        });
      }
    };
    C.jump = (A, v) => {
      if (A.y === 0) {
        A.vy = v;
        A.sv -= 3;
      }
    };
    C.moveBody = (A, dt, crouch, lean, { tapV = 820, hard = 1 } = {}) => {
      if (A.tap >= 0) {
        A.tap += dt;
        if (A.tap > 0.11 && A.y === 0) {
          A.vy = tapV;
          A.sv -= 3;
          A.tap = -1;
        }
      }
      if (A.vy || A.y > 0) {
        A.y += A.vy * dt;
        A.vy -= G * dt;
        if (A.y <= 0) {
          const v = -A.vy;
          A.y = A.vy = 0;
          A.sv += v * 0.0088 * hard;
          C.puff(A.g ? A.g.x : A.x, 8, clamp(v / 900, 0.3, 1) * (A.g ? A.g.s : 1), A.g ? A.g.y + 10 : 10);
          C.thump(A.g ? A.g.x : A.x, clamp(v / 900, 0.3, 1.2));
          A.landed?.(v);
        }
      }
      spring(A, "sq", "sv", crouch + (A.tap >= 0 ? 0.2 : 0) - (A.vy > 0 ? 0.06 : 0), 560, 17, dt);
      A.sq = clamp(A.sq, -0.3, 0.45);
      const l0 = A.lv;
      spring(A, "lean", "lv", lean, 420, 26, dt);
      spring(A, "bend", "bv", ((A.lv - l0) / dt) * -0.012, 260, 13, dt);
      // the skullcap is a loose thing: it floats when the head drops and lands a moment later
      const top = A.y + A.H * (1 - A.sq),
        vt = A.top === null ? 0 : (top - A.top) / dt;
      A.top = top;
      A.vt = vt;
      A.hhv -= 7000 * dt;
      A.hat += (A.hhv - vt) * dt;
      if (A.hat < 0) {
        if (A.hat < 0 && A.hhv < vt) A.hhv = max(A.hhv, min(vt, A.vy + 200));
        A.hat = 0;
        if (A.air) A.hrv -= 0.8;
        A.air = false;
      }
      if (A.hat > 7) A.air = true;
      A.hat = min(A.hat, 60);
      spring(A, "hr", "hrv", -A.lean * 0.12 - A.lv * 0.035, 240, 11, dt);
    };
    // eyes: the story leads, and between the beats they follow the finger
    C.gaze = (A, dt, lk, free, cy, amp = 1) => {
      let gx = lk[0],
        gy = lk[1];
      const f = S.look ? max(free, 0.3) : 0;
      if (S.look) {
        const o = A.g,
          dx = o ? (S.look[0] - o.x) / o.s : S.look[0] - A.x,
          dy = (o ? (S.look[1] - o.y) / o.s : S.look[1]) - cy - A.y,
          d = hypot(dx, dy) || 1,
          g = min(1, d / 260);
        gx = mix(gx, (dx / d) * 16 * g * amp, f);
        gy = mix(gy, (dy / d) * 13 * g * amp, f);
      }
      const q = 1 - exp(-dt * 26);
      A.ex += (gx - A.ex) * q;
      A.ey += (gy - A.ey) * q;
    };
    C.say = (A, dt, m) => {
      if (m !== A.mouth) {
        A.mouth = m;
        A.mz = 0.55;
        A.mv = 0;
      }
      spring(A, "mz", "mv", 1, 900, 30, dt);
    };
    // squash, bulge, bend and lean, as one map from picture places to the world
    C.warp = (A, { up = 0, sq = A.sq, grow = 1, bulge = 0.34, pivot = 14 } = {}) => {
      const c = cos(A.lean),
        s = sin(A.lean),
        base = up + A.y;
      return (x, y) => {
        const h = y / A.H,
          X = grow * x * (1 + sq * 0.5 + sq * bulge * sin(PI * clamp(h * 0.8 + 0.06))) - A.bend * h * h * 60,
          Y = grow * y * (1 - sq);
        return [A.x + X * c + Y * s - A.lean * pivot, base - X * s + Y * c];
      };
    };
    C.blink = (t, list) =>
      E.io(
        max(
          0,
          ...list.map((b) => {
            const q = t - b;
            return q < -0.07 || q > 0.1 ? 0 : q < 0 ? 1 + q / 0.07 : 1 - q / 0.1;
          }),
        ),
      );
    // Eyes and mouth on the body. slope tilts the face, as on the book's cover.
    C.face = (
      A,
      F,
      {
        x = 0,
        y,
        eye = 82,
        s = 1,
        my,
        slope = 0,
        blink = 0,
        joy = 0,
        wide = 0,
        mouth = A.mouth,
        ms = 1,
        sad = 0,
        near = 1,
        eyes = 1,
        mx = 0,
        squint = 0,
        girl = 0,
      },
    ) => {
      const spr = (n, X, Y, w, h, flip = 1) =>
        draw(
          n,
          (u, v) => {
            const px = X + (u - 0.5) * w,
              py = Y + (0.5 - v) * h * flip;
            return F(x + px, py + px * slope);
          },
          { n: 3, m: 3 },
        );
      if (eyes)
        for (const [q, n, j] of [
          [-1, "eyeL", "joyL"],
          [1, "eyeR", "joyR"],
        ]) {
          const e = s * (q > 0 ? near : 1),
            X = q * eye * (1 + wide * 0.05) + A.ex,
            Y = y + A.ey + wide * 8;
          if (joy || squint === q) spr(j, X, Y + 2 - blink * 8, 112 * e, 52 * e * (1 - 0.7 * blink));
          else
            spr(
              n,
              X,
              Y - blink * 6,
              78 * e * (1 + wide * 0.16 + blink * 0.12),
              112 * e * (1 + wide * 0.2 - sad * 0.16) * (1 - 0.9 * blink),
            );
          if (girl) {
            const up = joy ? -4 : 40 * e * (1 - 1.1 * blink),
              w = 58 * e;
            draw(
              "lash",
              (u, v) => {
                const px = X + q * (34 * e + (u - 0.3) * w),
                  py = Y + up + (0.62 - v) * w * (joy ? 0.8 : 1 - 0.5 * blink);
                return F(x + px, py);
              },
              { n: 2, m: 2 },
            );
            draw("dot", (u, v) => F(x + X + q * 20 * e + (u - 0.5) * 92 * e, y - 84 * e + (0.5 - v) * 58 * e), {
              tint: [1, 0.56, 0.7],
              a: 0.75,
            });
          }
        }
      if (mouth === "none") return;
      const mz = A.mz * ms,
        Y = my + A.ey * 0.6 - wide * 6;
      if (mouth === "open") spr("open", mx + A.ex * 0.7, Y + wide * 10, 64 * s * mix(1, mz, 0.6), 78 * s * mz);
      else spr("smile", mx + A.ex * 0.7, Y, 92 * s * mix(1, mz, 0.5), 48 * s * mz, mouth === "sad" ? -1 : 1);
    };
    // An arm is a bean bent along a curve from the shoulder to the hand.
    // melt > 0 lets the shoulder flow into the body, so the arm grows out of it.
    C.arm = (
      k,
      sx,
      sy,
      hx,
      hy,
      bend = 0,
      { thick = 1, shadow = [0.3, 0.1, 0.35], dx = 0, dy = -12, sa = 0.4, melt = 0 } = {},
    ) => {
      const A = ARMS[k],
        ax = A.h[0] - A.o[0],
        ay = A.h[1] - A.o[1],
        l0 = hypot(ax, ay),
        X = hx - sx,
        Y = hy - sy,
        l = hypot(X, Y) || 1,
        cx = sx + X / 2 - (Y / l) * bend,
        cy = sy + Y / 2 + (X / l) * bend,
        st = clamp(sqrt(l0 / l), 0.78, 1.18) * thick,
        r0 = (A.r0 ?? 48) / l0,
        r1 = (A.r1 ?? 64) / l0;
      const pass = (dx, dy, o) => {
        const g = o.soft ? 0.22 : 0,
          p = o.soft ? 14 : 0;
        draw(
          "arm_" + k + (o.soft ? "S" : ""),
          (u, v) => {
            const s = -r0 - g + v * (1 + r0 + r1 + 2 * g),
              w = (u - 0.5) * ((A.W ?? 138) + g * 230),
              k = clamp(s),
              i = 1 - k;
            let px = i * i * sx + 2 * i * k * cx + k * k * hx,
              py = i * i * sy + 2 * i * k * cy + k * k * hy,
              tx = 2 * i * (cx - sx) + 2 * k * (hx - cx),
              ty = 2 * i * (cy - sy) + 2 * k * (hy - cy);
            const tl = hypot(tx, ty) || 1;
            tx /= tl;
            ty /= tl;
            const e = (s - k) * l0;
            px += tx * e;
            py += ty * e;
            return [
              px - ty * w * st + dx,
              py + tx * w * st + dy,
              (A.o[0] + ax * s + (ay / l0) * w + p) / (A.w + 2 * p),
              (A.o[1] + ay * s - (ax / l0) * w + p) / (A.H + 2 * p),
              p ? 1 : E.io(clamp((s + r0) / (r0 * 0.95 + melt))),
            ];
          },
          { n: 6, m: 16, ...o },
        );
      };
      if (sa) pass(dx, dy, { tint: shadow, a: sa, soft: 1, inside: 1 });
      pass(0, 0, {});
    };
    // the skullcap; px, py is the middle of its lower edge
    C.hat = (px, py, r, s, { under = 0, sa = 0.5, shadow = [0.4, 0.14, 0.05], q = 0, girl = 0, swing = 0 } = {}) => {
      const f = place(px, py, r, s),
        go = (dx, dy, o) =>
          draw(
            o ? "hatS" : girl ? "hatG" : "hat",
            (u, v) =>
              f((u - 0.5) * (o ? 395.5 : 339.5) * (1 - q * 0.5) + dx, ((1 - v) * (o ? 259 : 203) - (o ? 28 : 0)) * (1 + q) + dy),
            { n: 4, m: 4, ...o },
          );
      if (under) go(5, -15, { tint: shadow, a: sa, inside: 1 });
      go(0, 0);
      if (girl) {
        const c = f(166, 70),
          p = place(c[0], c[1], r * 0.3 + swing + 0.42, s);
        draw(
          "tassel",
          (u, v) => {
            const b = swing * 0.5 * v * v;
            return p((u - 0.5) * 62 + b * 60, -v * 168 + 8);
          },
          { n: 2, m: 6 },
        );
      }
    };
    // Kitob in the air: his pages are his wings. ph is the beat of the wings (one turn = one flap), up lifts them for joy.
    C.flyBook = (A, ph, { up = 0, face = {} } = {}) => {
      const F = C.warp(A, { sq: A.sq + 0.02 * sin(ph), bulge: 0.16 }),
        beat = sin(ph),
        late = sin(ph - 0.9);
      for (const q of [-1, 1]) {
        const o = F(q < 0 ? -188 : 196, 372);
        for (let i = 0; i < 5; i++) {
          const w = i / 4,
            a = -0.42 + w * 1.2 + mix(late, beat, w) * 0.62 + up * 0.25,
            len = [0.66, 0.84, 0.97, 1, 0.9][i] * 1.36;
          C.pic("wing", o[0], o[1], q * (a - PI / 2) - A.lean, len, { fx: 1.02, oy: -T.wing.h / 2 + 12, lit: 0.9 + 0.1 * w });
        }
      }
      [
        [-1, "kFootL"],
        [1, "kFootR"],
      ].forEach(([q, n]) => {
        const o = F(8 + q * 92, 24),
          p = place(o[0], o[1], -A.lean * 1.5 + q * 0.12 + 0.16 * sin(ph - 1.4 - q * 0.4));
        draw(n, (u, v) => p((u - 0.5) * 150, -v * 112 + 34), { mark: 2 });
      });
      draw("bookB", (u, v) => F((u - 0.5) * 466, (1 - v) * 582 - 2), { n: 12, m: 14, mark: 3 });
      C.face(A, F, { x: 44, y: 386, eye: 78, s: 0.96, near: 0.96, my: 310, slope: 0.045, ...face });
    };
    C.dust = () => S.dust.forEach((p) => blob(p.x, p.y + p.r * 0.4, p.r * 2.6, p.r * 2.2, 0.75 * p.a, [1, 1, 1]));

    // ---------- running ----------
    const L = def.L,
      box = def.view;
    def.setup(C, S);
    // The studio of the stickers (public/stickers): no scene and no clock, one picture of any size when asked.
    // view is the middle and the half width of the square to show.
    if (def.studio) {
      const got = {};
      const one = (n) =>
        (got[n] ??= (async () => {
          const i = new Image();
          i.src = `/landing/img/${/^arm_/.test(n) ? n[4] + "Arm" + n[5] : n}.webp`;
          await i.decode();
          T[n] = texture(i);
          T[n].src = i;
          if (/^arm_/.test(n)) soft(n);
        })());
      T.dot = texture(dot());
      return {
        need: (names) => Promise.all(names.map(one)),
        lost: () => gl.isContextLost(),
        frame(size, [x, y, half], paint) {
          used = 0;
          if (cv.width !== size) cv.width = cv.height = size;
          gl.viewport(0, 0, size, size);
          gl.clearColor(0, 0, 0, 0);
          gl.clearStencil(0);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
          gl.uniform4f(uView, x, y, 1 / half, 1 / half);
          C.g = null;
          paint(C, S);
          return cv;
        },
      };
    }
    let view = null,
      playing = !def.once;
    const step = (dt) => {
      const t0 = S.t;
      S.t += dt;
      S.clock += dt;
      if (S.t >= L) {
        S.t -= L;
        def.wrap?.(C, S);
        if (def.once) {
          S.t = 0;
          playing = false;
          def.done?.();
        }
      }
      const t = S.t;
      def.step(C, S, t, dt, (e) => t0 < e && (t >= e || t < t0));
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
    };
    const render = () => {
      used = 0;
      const d = density(cv),
        W = Math.round(cv.clientWidth * d),
        H = Math.round(cv.clientHeight * d);
      if (!W || !H) return;
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const g = wide(cv, box.w, box.h - 70),
        k = g ? g.k * d : min(W / box.w, H / box.h),
        hw = W / k / 2,
        hh = H / k / 2,
        cy = g ? g.cy : -70 + hh,
        cx = box.x + (g ? g.dx : 0);
      view = C.view = { k: k / d, x: cx, y: cy, hw, hh };
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.uniform4f(uView, cx, cy, 1 / hw, 1 / hh);
      def.render(C, S, S.t);
    };
    const toWorld = (e) => {
      if (!view) return null;
      const r = cv.getBoundingClientRect();
      return [view.x + (e.clientX - r.left - r.width / 2) / view.k, view.y - (e.clientY - r.top - r.height / 2) / view.k];
    };
    const hop = (e) => {
      const p = e?.clientX !== undefined && toWorld(e),
        A = (p && def.pick?.(S, p)) || S.A;
      if (A.y === 0 && A.tap < 0) A.tap = 0;
    };
    addEventListener("pointermove", (e) => (S.look = toWorld(e)), { signal });
    addEventListener(
      "pointerup",
      (e) => {
        if (e.pointerType !== "mouse") setTimeout(() => (S.look = null), 900);
      },
      { signal },
    );
    document.addEventListener("pointerleave", () => (S.look = null), { signal });
    const zone = cv.parentElement?.querySelector(":scope>.stage") ? cv.parentElement : cv;
    zone.addEventListener("pointerdown", (e) => (S.look = toWorld(e)));
    zone.addEventListener("click", (e) => e.target.closest("a,button,input,.cards") || hop(e));
    cv.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hop();
      }
    });
    const api = ((window.HEROES ??= {})[cv.id] = {
      S,
      L,
      C,
      to(t) {
        while (S.clock < t) step(DT);
        render();
      },
      hop,
      play() {
        playing = true;
      },
      // the screen is closed: give the graphics memory back
      stop() {
        off.abort();
        delete window.HEROES[cv.id];
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      },
    });
    const names = def.bare
      ? def.pics
      : [...new Set(["hat", "hatS", "eyeL", "eyeR", "joyL", "joyR", "smile", "open", ...def.pics])];
    Promise.all(
      names.map(async (n) => {
        const i = new Image();
        i.src = `/landing/img/${/^arm_/.test(n) ? n[4] + "Arm" + n[5] : n}.webp`;
        await i.decode();
        T[n] = texture(i, n === "tape");
        T[n].src = i;
      }),
    ).then(() => {
      if (signal.aborted) return;
      names.filter((n) => /^arm_/.test(n)).forEach((n) => soft(n));
      T.dot = texture(dot());
      cv.dataset.ready = 1;
      if (/#t=([\d.]+)/.test(location.hash)) return api.to(+RegExp.$1);
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
        api.to(def.still);
        addEventListener("resize", render);
        return;
      }
      let last = 0,
        rest = 0,
        on = true,
        late = 0;
      const seen = new IntersectionObserver(([e]) => {
        on = e.isIntersecting;
        last = 0;
      });
      seen.observe(cv);
      signal.addEventListener("abort", () => seen.disconnect());
      if (def.once) {
        render();
        new ResizeObserver(() => signal.aborted || playing || render()).observe(cv);
      }
      def.ready?.();
      requestAnimationFrame(function go(now) {
        if (signal.aborted) return;
        if (!playing) last = 0;
        if (on && playing) {
          // a phone that cannot keep up: under 20 pictures a second for a while
          if (def.slow && last) {
            late = now - last > 50 ? late + 1 : max(0, late - 1);
            if (late > 40) return def.slow();
          }
          rest += last ? min(0.05, (now - last) / 1000) : 0;
          last = now;
          while (rest >= DT && playing) {
            step(DT);
            rest -= DT;
          }
          render();
        }
        requestAnimationFrame(go);
      });
    });
    return api;
  }
  window.Clay = { wide, density, thump, scene, K, E, clamp, mix, spring, place, G, sin, cos, PI, abs, min, max, hypot, atan2 };
})();
