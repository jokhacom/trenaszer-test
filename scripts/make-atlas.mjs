// Draws the soft atlas (ikat) of the design into public/atlas/:
// - cloth.webp is the header of the first screens, strip.webp (turned) fills in a lesson.
// In real abr weaving the threads are dyed before they are woven, so colours
// run into each other along the threads: here every fine thread gets its own
// small shift, then the picture is blurred along the threads and a little across.
// Both pictures repeat without a seam. Run: node scripts/make-atlas.mjs
// (needs Playwright with Chromium: NODE_PATH=$(npm root -g)).
// To compare other looks: node scripts/make-atlas.mjs <folder> writes every one of LOOKS there.
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage();

// [cream, crimson, saffron, green, indigo], blur along and across the threads in pixels (the pictures are twice their size on the page).
const LOOKS = {
  silk: { colors: ["#fbf1d6", "#c4404e", "#e8b84a", "#43906f", "#54619f"], along: 9, across: 1 },
  haze: { colors: ["#fcf5e2", "#cf6670", "#efcb7c", "#74ab91", "#7c88b8"], along: 18, across: 6 },
  watercolour: { colors: ["#fdf9ee", "#e3a3a6", "#f5dfab", "#afd0c0", "#b4bcd8"], along: 30, across: 18 },
};
const CHOSEN = "haze";

const draw = ({ length, width, period, turned, look }) => {
  const [cream, crimson, saffron, green, indigo] = look.colors;
  const BANDS = [[0.13, cream], [0.3, crimson], [0.42, saffron], [0.62, green], [0.7, cream], [0.86, indigo], [0.95, saffron], [9, crimson]];
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const random = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // Neighbouring threads shift together, so an edge is feathered, not stepped.
  const shift = (x, k) => {
    const n = width / 10, a = Math.floor(x / 10), t = x / 10 - a, e = t * t * (3 - 2 * t);
    return (random(a % n, k) * (1 - e) + random((a + 1) % n, k) * e) * 0.7 + random(x, k + 9) * 0.3 - 0.5;
  };
  const tile = canvas(width, length), g = tile.getContext("2d");
  for (let x = 0; x < width; x++) {
    const side = Math.abs(((x % period) - period / 2) / (period / 2));
    for (let y = 0; y < length; y += 2) {
      const v = Math.abs((((y + 90) % length) / length) - 0.5) * 2;
      const wing = side > 0.72 ? 0.5 - Math.abs(v - 0.55) * 1.2 : 0;
      const d = v * 0.72 + side * 0.5 - wing * 0.35;
      let k = 0;
      while (d + shift(x, k) * 0.12 > BANDS[k][0]) k++;
      g.fillStyle = BANDS[k][1];
      g.fillRect(x, y, 1, 2);
    }
  }
  // Blurred with its neighbours around it, so that the seam stays invisible.
  const around = canvas(width * 3, length * 3), a = around.getContext("2d");
  for (let i = 0; i < 9; i++) a.drawImage(tile, (i % 3) * width, Math.floor(i / 3) * length);
  const soft = canvas(width * 3, length * 3), s = soft.getContext("2d");
  const steps = 24;
  for (let i = 0; i <= steps; i++) { // along the threads
    s.globalAlpha = 1 / (i + 1);
    s.drawImage(around, 0, Math.round((i / steps - 0.5) * 2 * look.along));
  }
  const out = canvas(turned ? length : width, turned ? width : length), o = out.getContext("2d");
  if (turned) o.transform(0, 1, 1, 0, 0, 0);
  o.filter = `blur(${look.across}px)`;
  o.drawImage(soft, -width, -length);
  return out.toDataURL("image/webp", 0.86);
};

const folder = process.argv[2];
for (const [name, look] of Object.entries(LOOKS)) {
  if (!folder && name !== CHOSEN) continue;
  for (const [file, size] of [
    ["cloth", { length: 400, width: 780, period: 260, turned: false }],
    ["strip", { length: 400, width: 390, period: 390, turned: true }],
  ]) {
    const url = await page.evaluate(draw, { ...size, look });
    const to = folder ? `${folder}/${file}-${name}.webp` : new URL(`../public/atlas/${file}.webp`, import.meta.url);
    await writeFile(to, Buffer.from(url.split(",")[1], "base64"));
  }
}
await browser.close();
