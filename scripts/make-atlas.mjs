// Draws the atlas (ikat) cloth of the design into public/atlas/:
// - cloth.webp hangs on the home screen, strip.webp (turned) is woven in a lesson.
// In real abr weaving the threads are dyed before they are woven, so every
// thread has its own soft, jagged edge: here each column gets its own shift.
// Both pictures repeat without a seam. Run: node scripts/make-atlas.mjs
// (needs Playwright with Chromium: NODE_PATH=$(npm root -g)).
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage();

const draw = ({ along, across, period, turned }) => {
  const STEP = 4; // one group of threads
  const COLORS = [[0.13, "#fff3cf"], [0.3, "#c8102e"], [0.42, "#f2b90f"], [0.62, "#0b7a53"], [0.7, "#fff3cf"], [0.86, "#2b3a8c"], [0.95, "#f2b90f"], [9, "#c8102e"]];
  const c = document.createElement("canvas");
  c.width = turned ? along : across;
  c.height = turned ? across : along;
  const g = c.getContext("2d");
  const random = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const put = (x, y, w, h) => (turned ? g.fillRect(y, x, h, w) : g.fillRect(x, y, w, h));
  for (let x = 0; x < across; x += STEP) {
    const side = Math.abs(((x % period) - period / 2) / (period / 2));
    for (let y = 0; y < along; y += 2) {
      const v = Math.abs((((y + 90) % along) / along) - 0.5) * 2;
      const wing = side > 0.72 ? 0.5 - Math.abs(v - 0.55) * 1.2 : 0;
      const d = v * 0.72 + side * 0.5 - wing * 0.35;
      let k = 0;
      while (d + (random(x / STEP, k) - 0.5) * 0.085 > COLORS[k][0]) k++;
      g.fillStyle = COLORS[k][1];
      put(x, y, STEP, 2);
    }
  }
  g.fillStyle = "rgba(35,26,16,.07)"; // the weft across the threads
  for (let y = 0; y < along; y += 8) put(0, y, across, 2);
  return c.toDataURL("image/webp", 1);
};

for (const [name, size] of [
  ["cloth", { along: 400, across: 780, period: 260, turned: false }],
  ["strip", { along: 400, across: 392, period: 392, turned: true }],
]) {
  const url = await page.evaluate(draw, size);
  await writeFile(new URL(`../public/atlas/${name}.webp`, import.meta.url), Buffer.from(url.split(",")[1], "base64"));
}
await browser.close();
