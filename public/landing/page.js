// The language, the passage between the screens, the counting cubes, and the scenes that wake up as you come near.
(() => {
  const T = window.MIRODIL_LANDING; // the texts, from lib/landing.ts
  const LANG_KEY = "mirodil:landingLang";
  const $ = (q, r = document) => r.querySelector(q),
    $$ = (q) => [...document.querySelectorAll(q)],
    still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let lang = "uz",
    say = "m3a";
  // Headings are built of letters, so that a hero who lands nearby can shake them.
  const el = (n, c, t) => {
    const e = document.createElement(n);
    if (c) e.className = c;
    if (t) e.textContent = t;
    return e;
  };
  const letters = (h, text, mark) => {
    h.setAttribute("aria-label", text + (mark ? " " + mark : ""));
    const see = el("span", "see");
    see.setAttribute("aria-hidden", "true");
    h.L = [];
    const put = (box, s) =>
      s.split(" ").forEach((w, i) => {
        if (i) box.append(" ");
        const q = el("span", "wd");
        [...w].forEach((c) => {
          const s = el("i", "", c);
          q.append(s);
          h.L.push({ e: s, y: 0, v: 0, r: 0, w: 0, wait: 0, kick: 0 });
        });
        box.append(q);
      });
    put(see, text);
    if (mark) {
      const m = el("mark");
      see.append(" ", m);
      put(m, mark);
    }
    h.replaceChildren(see);
  };
  const moving = new Set();
  let lt = 0;
  const shake = (now) => {
    const dt = Math.min(0.033, (now - lt) / 1000 || 0.016);
    lt = now;
    moving.forEach((h) => {
      let alive = false;
      h.L.forEach((q, i) => {
        if (q.kick) {
          q.wait -= dt;
          if (q.wait <= 0) {
            q.v = -q.kick;
            q.w = (i % 2 ? 1 : -1) * q.kick * 0.5;
            q.kick = 0;
          }
          alive = true;
        }
        if (q.y || q.v || q.r) {
          q.v += 2600 * dt;
          q.y += q.v * dt;
          if (q.y > 0) {
            q.y = 0;
            q.v = q.v > 130 ? -q.v * 0.32 : 0;
          }
          q.w += (-420 * q.r - 14 * q.w) * dt;
          q.r += q.w * dt;
          if (!q.y && !q.v && Math.abs(q.r) < 0.3) q.r = q.w = 0;
          else alive = true;
          q.e.style.transform = q.y || q.r ? `translateY(${q.y.toFixed(1)}px) rotate(${q.r.toFixed(2)}deg)` : "";
        }
      });
      if (!alive) moving.delete(h);
    });
    if (moving.size) requestAnimationFrame(shake);
  };
  const kick = (h, f) => {
    h.L.forEach((q) => {
      const p = f(q);
      if (p) {
        q.kick = p[0];
        q.wait = p[1];
      }
    });
    if (!moving.size) {
      lt = performance.now();
      requestAnimationFrame(shake);
    }
    moving.add(h);
  };
  if (!still) {
    window.onThump = (cv, x, p) => {
      const h = cv.parentElement.querySelector("h1,h2");
      if (!h?.L) return;
      kick(h, (q) => {
        const r = q.e.getBoundingClientRect(),
          d = Math.abs(r.left + r.width / 2 - x);
        return [p * (90 + 260 * Math.exp(-d / 420)), d / 2600];
      });
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || e.target.tagName !== "I") return;
      const h = e.target.closest("h1,h2");
      if (h?.L && !e.target.style.transform) kick(h, (q) => q.e === e.target && [300, 0]);
    });
  }
  // a long word gets smaller letters, so that it never runs under the hero
  const fit = () =>
    $$(".scene h1,.scene h2").forEach((h) => {
      h.style.fontSize = "";
      const box = h.parentElement.clientWidth || h.clientWidth,
        w = Math.max(...[...h.querySelectorAll(".wd,mark")].map((e) => e.offsetWidth));
      if (w > box) h.style.fontSize = ((parseFloat(getComputedStyle(h).fontSize) * box) / w) * 0.99 + "px";
    });
  addEventListener("resize", () => fit());
  document.fonts?.ready.then(() => fit());
  const setLang = (l) => {
    lang = l;
    document.documentElement.lang = l;
    $$("[data-t]").forEach((e) =>
      /^H[12]$/.test(e.tagName)
        ? letters(e, T[l][e.dataset.t], e.dataset.t === "h1a" ? T[l].h1b : "")
        : (e.textContent = T[l][e.id === "say" ? say : e.dataset.t]),
    );
    fit();
    $$("[data-al]").forEach((e) => e.setAttribute("aria-label", T[l][e.dataset.al]));
    $$("[data-l]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === l));
    $("[data-privacy]").href = "/privacy?lang=" + l;
  };
  $$("[data-l]").forEach(
    (b) =>
      (b.onclick = () => {
        setLang(b.dataset.l);
        try {
          localStorage.setItem(LANG_KEY, b.dataset.l);
        } catch {}
      }),
  );
  let l0;
  try {
    l0 = localStorage.getItem(LANG_KEY) ?? JSON.parse(localStorage.getItem("mirodil:profile") ?? "null")?.lang;
  } catch {}
  setLang(T[l0] ? l0 : "uz");

  // a scene loads only when it is close
  const near = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        near.unobserve(e.target);
        const s = document.createElement("script");
        s.src = e.target.dataset.src;
        document.body.append(s);
      }),
    { rootMargin: "700px 0px" },
  );
  $$("canvas[data-src]").forEach((c) => near.observe(c));

  // ---------- from one screen into the next ----------
  // [picture, x from the middle (0..1 of the half width), start and end height in screens, size in screens, turn at the start, how much it turns, in front of the phone]
  const FLY = [
    ["h0S", -0.62, 0.4, -1.5, 0.34, -0.3, -5.2, 1],
    ["b1", -0.88, 0.7, -1.0, 0.15, 0.3, 1.6, 0],
    ["cy", 0.3, 0.3, -1.7, 0.15, -0.2, 2.4, 1],
    ["b3", 0.8, 0.36, -1.3, 0.17, 0.2, -1.9, 0],
    ["page1", -0.3, 1.05, -1.25, 0.2, 0.4, -2.2, 0],
    ["h1J", 0.66, 1.15, -1.1, 0.34, 0.35, -0.8, 1],
    ["star", -0.45, 1.35, -0.95, 0.1, 0, 3, 0],
    ["b2", 0.42, 1.5, -0.9, 0.15, -0.5, 2.3, 0],
    ["h2J", -0.72, 1.6, -1.15, 0.36, -0.35, 0.9, 1],
    ["camera", 0.9, 1.55, -0.85, 0.2, 0.4, -1.4, 0],
    ["star", 0.56, 1.95, -1.3, 0.12, 0.4, -3, 1],
    ["h3D", 0.5, 2.1, -1.2, 0.36, -0.4, 3.3, 1],
    ["b4", -0.36, 2.0, -0.95, 0.13, 0.2, -2.6, 0],
    ["pencil", -0.93, 2.15, -0.8, 0.3, 0.6, -1.5, 0],
    ["page2", -0.2, 2.45, -1.5, 0.11, -0.3, 3.1, 1],
    ["h4W", -0.6, 2.6, -1.05, 0.38, 2.6, -2.2, 1],
    ["page3", 0.8, 2.5, -1.0, 0.2, -0.4, 2, 0],
    ["star", -0.86, 2.75, -1.2, 0.1, 0, 3, 0],
  ];
  const flow = $(".flow"),
    phone = $(".phone"),
    white = $(".phone i"),
    how = $(".how"),
    clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    io = (k) => k * k * (3 - 2 * k);
  const pin = $(".pin"),
    STOPS = [
      [0.06, 255, 255, 255],
      [0.3, 255, 255, 255],
      [0.56, 255, 255, 255],
    ],
    shade = (q) => {
      let i = 0;
      while (i < STOPS.length - 2 && q > STOPS[i + 1][0]) i++;
      const a = STOPS[i],
        b = STOPS[i + 1],
        k = clamp((q - a[0]) / (b[0] - a[0]));
      return `rgb(${[1, 2, 3].map((j) => Math.round(a[j] + (b[j] - a[j]) * k))})`;
    };
  if (!still) {
    const it = FLY.map(([n, x, a, b, s, r, w, front]) => {
      const e = new Image();
      e.src = `/landing/img/${n}.webp`;
      e.alt = "";
      e.style.zIndex = front ? 3 : 1;
      pin.append(e);
      e.className = "fly";
      return { e, x, a, b, s, r, w };
    });
    let on = false,
      cur = -1;
    const paint = (now) => {
      if (!on) return;
      const box = flow.getBoundingClientRect(),
        W = innerWidth,
        H = innerHeight,
        p = clamp(-box.top / (box.height - H), -0.34, 1);
      cur = cur < -0.4 ? p : cur + (p - cur) * 0.22;
      const q = cur,
        m = Math.min(W * 1.5, H),
        go = io(clamp((q - 0.56) / 0.3));
      it.forEach((o, i) => {
        const k = q / 1.02,
          y = o.a + (o.b - o.a) * k + 0.012 * Math.sin(now / 700 + i * 2),
          sz = o.s * m,
          px = W / 2 + o.x * (W / 2) * (1 + go * 1.3),
          py = y * H;
        const hide = py < -sz * 1.4 || py > H + sz;
        o.e.style.visibility = hide ? "hidden" : "visible";
        if (hide) return;
        o.e.style.height = sz + "px";
        o.e.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${o.r + o.w * k + 0.04 * Math.sin(now / 900 + i)}rad) scale(${1 + go * 0.8})`;
      });
      const rise = clamp((q + 0.1) / 0.42),
        big = Math.max(W / (H * 0.62 * 0.505 * 0.84), 1 / (0.62 * 0.9)) * 1.14,
        sc = (0.62 + 0.38 * io(rise)) * Math.pow(big / 1, Math.pow(go, 1.5));
      phone.style.transform = `translateY(${(1 - io(rise)) * 0.78 * H}px) rotate(${(1 - io(clamp((q - 0.1) / 0.45))) * -0.42 + (1 - go) * 0.03 * Math.sin(now / 1100)}rad) scale(${sc})`;
      white.style.opacity = clamp((q - 0.6) / 0.12);
      const tx = io(clamp((q - 0.72) / 0.1));
      how.style.opacity = tx;
      how.style.transform = `translateY(${(1 - tx) * 60}px)`;
      pin.style.background = shade(q);
      requestAnimationFrame(paint);
    };
    new IntersectionObserver(
      ([e]) => {
        const was = on;
        on = e.isIntersecting;
        if (on && !was) requestAnimationFrame(paint);
      },
      { rootMargin: "200px 0px" },
    ).observe(flow);
  }

  // ---------- 8 cubes and 5 more: two of them hop over and make a ten ----------
  const ten = $(".ten"),
    C = 38,
    put = (e, x, y) => {
      e.style.left = `calc(var(--c)*${x})`;
      e.style.top = `calc(50% + var(--c)*${y - 1})`;
    };
  for (let i = 0; i < 10; i++) {
    const u = document.createElement("u");
    put(u, i % 5, (i / 5) | 0);
    ten.append(u);
  }
  const cube = (n, x, y, c = "") => {
    const e = new Image();
    e.src = `/landing/img/${n}.webp`;
    e.alt = "";
    e.className = c;
    put(e, x, y);
    ten.append(e);
    return e;
  };
  for (let i = 0; i < 8; i++) cube("cg", i % 5, (i / 5) | 0);
  [
    [5.4, 0],
    [6.4, 0],
    [7.4, 0],
  ].forEach(([x, y]) => cube("cy", x, y));
  const go = [cube("cy", 5.4, 1), cube("cy", 6.4, 1, "late")];
  let made = false,
    tm;
  const hop = (v) => {
    made = v;
    ten.parentNode.classList.toggle("ok", v);
    go.forEach((e, i) => (v ? put(e, 3 + i, 1) : put(e, 5.4 + i, 1)));
  };
  if (still) hop(true);
  else
    new IntersectionObserver(
      ([e]) => {
        clearInterval(tm);
        if (e.isIntersecting) tm = setInterval(() => hop(!made), 2600);
      },
      { threshold: 0.6 },
    ).observe(ten);

  // ---------- the answer is written by the child ----------
  const f = $(".eq"),
    inp = $("#ans"),
    tell = (k) => {
      say = k;
      $("#say").textContent = T[lang][k];
    };
  const check = () => {
    const v = inp.value.trim();
    f.classList.remove("good", "bad");
    if (!v) return tell("m3a");
    void f.offsetWidth;
    if (v === "13") {
      f.classList.add("good");
      tell("ok");
      burst();
    } else {
      f.classList.add("bad");
      tell("no");
    }
  };
  inp.oninput = () => {
    inp.value = inp.value.replace(/\D/g, "");
    if (inp.value.length === 2) check();
    else {
      f.classList.remove("good", "bad");
      tell("m3a");
    }
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    check();
  };
  const burst = () => {
    if (still) return;
    const r = inp.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const s = new Image();
      s.src = "/landing/img/star.webp";
      s.alt = "";
      s.className = "spark";
      s.style.left = r.left + r.width / 2 - 17 + "px";
      s.style.top = r.top + r.height / 2 - 17 + "px";
      $(".lp").append(s);
      const a = i * 0.63;
      s.animate(
        [
          { transform: "scale(.3)" },
          { transform: `translate(${Math.cos(a) * 130}px,${Math.sin(a) * 130 - 40}px) rotate(200deg)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${Math.cos(a) * 160}px,${Math.sin(a) * 150 + 60}px) rotate(320deg)`, opacity: 0 },
        ],
        { duration: 1100, easing: "cubic-bezier(.2,.7,.4,1)" },
      ).onfinish = () => s.remove();
    }
  };
})();
