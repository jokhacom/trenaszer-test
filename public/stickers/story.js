// The picture for Stories and Telegram, 1080 x 1920. The same drawing makes the short film: t goes from 0 to 7 seconds.
(() => {
  const { min, max, PI, sin, cos } = Math,
    clamp = (v, a = 0, b = 1) => min(b, max(a, v)),
    io = (k) => k * k * (3 - 2 * k),
    out = (k) => 1 - (1 - k) ** 3,
    back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2,
    seg = (t, a, b) => clamp((t - a) / (b - a));
  const BG = {
    sam: ["#7d3ff0", "#3a14a0"],
    jim: ["#7d3ff0", "#3a14a0"],
    foto: ["#7d3ff0", "#3a14a0"],
    jongler: ["#ffb52a", "#f07a12"],
    nesday: ["#35a0ff", "#1550c8"],
    onlik: ["#ff7c6b", "#d42f55"],
    kitob: ["#17bfae", "#067a80"],
    globus: ["#35a0ff", "#1550c8"],
    hello: ["#ff9f45", "#e0592a"],
    yulduz: ["#5a3be0", "#1d1470"],
    zor: ["#ff9f45", "#e0592a"],
    raketa: ["#4a5cf0", "#1d1b86"],
    gilam: ["#7d3ff0", "#26108a"],
  };
  const pic = (src) => {
      const i = new Image();
      i.src = src;
      return i;
    },
    logo = pic("/brand/logo-white.svg"),
    star = pic("/landing/img/star.webp");
  const rays = (x, cx, cy, r, turn, a) => {
    const g = x.createRadialGradient(cx, cy, 60, cx, cy, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.beginPath();
    for (let i = 0; i < 16; i++) {
      const q = turn + (i * PI) / 8;
      x.moveTo(cx, cy);
      x.arc(cx, cy, r, q, q + PI / 16);
    }
    x.fill();
  };
  const Story = (window.Story = {
    ready: () => Promise.all([logo.decode(), star.decode()]),
    rays,
    star,
    io,
    out,
    back,
    seg,
    clamp,
    // The wake-up of a sticker, in seconds from the touch: still porcelain, a shiver, colour from the heart, a turn, a landing.
    wake(t) {
      const shiver = seg(t, 0.1, 0.9),
        w = io(seg(t, 0.75, 1.55)),
        spin = out(seg(t, 1.2, 2.3)),
        pop = t < 1.2 ? 1 + 0.05 * shiver - 0.1 * io(seg(t, 0.95, 1.2)) : back(seg(t, 1.2, 1.85)) * 0.32 + 0.73;
      return {
        wake: w,
        x: t < 1.2 ? sin(t * 62) * 0.012 * shiver : 0,
        flip: cos(PI * 4 * spin),
        scale: pop,
        light: seg(t, 0.75, 1.3) * (1 - 0.45 * io(seg(t, 1.6, 2.6))),
        flash: t > 1.12 ? Math.exp(-(t - 1.12) * 5.5) * seg(t, 1.12, 1.18) : 0,
      };
    },
    sparks(x, cx, cy, r, t) {
      if (t < 1.15 || t > 3) return;
      const q = t - 1.15;
      for (let i = 0; i < 14; i++) {
        const a = i * 2.399,
          v = (0.75 + 0.5 * (((i * 37) % 11) / 11)) * r * 1.5,
          k = out(clamp(q / 1.2)),
          z = r * (0.1 + 0.07 * (i % 3)) * (1 - io(clamp((q - 0.7) / 1.1)));
        if (z < 1) continue;
        x.save();
        x.translate(cx + cos(a) * v * k, cy + sin(a) * v * k + q * q * r * 0.35);
        x.rotate(a + q * 4);
        x.drawImage(star, -z, -z, z * 2, z * 2);
        x.restore();
      }
    },
    draw(x, W, id, tier, t, { head, line, paint, site, font }) {
      const k = W / 1080;
      x.save();
      x.scale(k, k);
      const [c1, c2] = BG[id],
        cx = 540,
        cy = 880,
        W0 = Story.wake(t - 0.1);
      const g = x.createRadialGradient(cx, cy, 80, cx, cy, 1250);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      x.fillStyle = g;
      x.fillRect(0, 0, 1080, 1920);
      rays(x, cx, cy, 1250, t * 0.16, 0.1 + 0.22 * W0.light);
      const h = x.createRadialGradient(cx, cy, 0, cx, cy, 620);
      h.addColorStop(0, `rgba(255,250,225,${0.62 * W0.light})`);
      h.addColorStop(1, "rgba(255,250,225,0)");
      x.fillStyle = h;
      x.fillRect(0, 0, 1080, 1920);
      x.drawImage(logo, 415, 205, 250, 250 * (logo.naturalHeight / logo.naturalWidth || 0.8));
      Story.sparks(x, cx, cy, 480, t - 0.1);
      const s = 900 * W0.scale,
        f = W0.flip,
        wx = max(0.03, Math.abs(f)),
        tilt = t < 2.6 ? [f * 0.1 + 0.2 * sin(t * 2), 0.05] : [0.24 * sin((t - 2.6) * 1.5 + 0.5), 0.15 * cos((t - 2.6) * 1.5)];
      x.save();
      x.translate(cx + W0.x * 900, cy + (t > 2.4 ? 10 * sin((t - 2.4) * 2) : 0));
      x.scale(wx, 1);
      paint(x, -s / 2, -s / 2, s, {
        tier: W0.wake >= 1 ? tier : W0.wake > 0 ? 1 + (tier - 1) * io(seg(t, 1.25, 1.7)) : 0,
        wake: W0.wake,
        time: t,
        tilt,
      });
      x.restore();
      x.textAlign = "center";
      x.fillStyle = "#fff";
      const pop = (txt, y, size, a, w = 900) => {
        const q = seg(t, a, a + 0.45);
        if (!q) return;
        x.save();
        x.translate(540, y);
        const z = back(q);
        x.scale(z, z);
        x.globalAlpha = min(1, q * 3);
        x.font = `${w} ${size}px ${font}`;
        const long = x.measureText(txt).width;
        if (long > 980) x.scale(980 / long, 980 / long);
        x.fillText(txt, 0, 0);
        x.restore();
      };
      pop(head[0], 1430, 118, 2.0);
      pop(head[1], 1552, 118, 2.2);
      pop(line, 1630, 50, 2.55, 800);
      pop(site, 1740, 44, 2.8, 800);
      if (W0.flash > 0.01) {
        x.fillStyle = `rgba(255,255,255,${0.9 * W0.flash})`;
        x.fillRect(0, 0, 1080, 1920);
      }
      x.restore();
    },
  });
})();
