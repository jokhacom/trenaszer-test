// Renders every still picture of Mirodil from lib/puppet.ts and public/mirodil/:
// - public/mirodil/full-*.webp (whole figure) and face-*.webp (head and shoulders);
// - the web app icons in public/icons/;
// - the launcher icons, the splash and the store icon of the Android app.
// Run after changing the drawing: node scripts/make-mirodil.mjs
// (Node 22.13+, and Playwright with Chromium: NODE_PATH=$(npm root -g)).
import { createRequire, stripTypeScriptTypes } from "node:module";
import { readFile, writeFile } from "node:fs/promises";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("../", import.meta.url);
const RES = "android/app/src/main/res/";

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (e) => { throw e; });
const sources = await Promise.all(["lib/puppet-box.ts", "lib/puppet.ts"].map((f) => readFile(new URL(f, root), "utf8")));
const code = stripTypeScriptTypes(sources.join("\n").replace(/^import .*$/gm, "").replace(/^export /gm, ""));
await page.setContent("<body></body>");
await page.addScriptTag({ content: `${code}\nwindow.puppet = { draw, REST, wave, think, cheer, praise, BOX };` });
const files = {};
for (const n of ["head", "body", "front", "body2", "front2"]) files[n] = (await readFile(new URL(`public/mirodil/${n}.webp`, root))).toString("base64");

await page.evaluate(async (files) => {
  const { draw, REST, wave, think, cheer, praise, BOX } = window.puppet;
  const parts = {};
  for (const n in files) {
    parts[n] = new Image();
    parts[n].src = `data:image/webp;base64,${files[n]}`;
    await parts[n].decode();
  }
  const poses = { happy: REST, wave: wave(0.8), think: think(2.2), cheer: { ...cheer(1.7), blink: 0 }, praise: praise(2.6), joy: { ...REST, joy: 1, open: 1, brow: 1 } };
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const figure = (mood, height) => {
    const c = canvas(Math.round((height * BOX.w) / BOX.h), height);
    draw(c.getContext("2d"), parts, poses[mood]);
    return c;
  };
  // Head and shoulders, closed with a line like the rest of the outline.
  const CROP = { x: 345, y: 38, w: 572, h: 667 };
  const bust = (mood, height, closed) => {
    const s = height / CROP.h, big = figure(mood, Math.round(BOX.h * s)), c = canvas(Math.round(CROP.w * s), height), g = c.getContext("2d");
    g.drawImage(big, (BOX.x - CROP.x) * s, (BOX.y - CROP.y) * s);
    if (closed) {
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "#010101";
      g.fillRect(0, height - 21 * s, c.width, 21 * s);
    }
    return c;
  };
  const data = (c, type = "image/webp") => c.toDataURL(type, 0.9).split(",")[1];
  // shape: "round" has round corners, "square" is full, with everything important inside the safe circle.
  const icon = (size, shape) => {
    const big = canvas(1024, 1024), g = big.getContext("2d");
    if (shape === "round") { g.beginPath(); g.roundRect(0, 0, 1024, 1024, 224); g.clip(); }
    g.fillStyle = "#f6b71a"; g.fillRect(0, 0, 1024, 1024);
    const r = shape === "round" ? 390 : 350, h = shape === "round" ? 830 : 750;
    g.beginPath(); g.arc(512, 512, r, 0, 7); g.fillStyle = "#fff7ea"; g.fill();
    const m = bust("happy", h, false);
    g.drawImage(m, 512 - m.width * 0.502, 1024 - h);
    let c = big; // halved step by step, so that small icons stay clean
    while (c.width / 2 > size) { const half = canvas(c.width / 2, c.width / 2), k = half.getContext("2d"); k.imageSmoothingQuality = "high"; k.drawImage(c, 0, 0, half.width, half.width); c = half; }
    const out = canvas(size, size), k = out.getContext("2d"); k.imageSmoothingQuality = "high"; k.drawImage(c, 0, 0, size, size);
    return data(out, "image/png");
  };
  window.make = { full: (m) => data(figure(m, 640)), face: (m) => data(bust(m, 240, true)), icon };
}, files);

const save = async (path, fn, ...args) => {
  const base64 = await page.evaluate(([f, a]) => window.make[f](...a), [fn, args]);
  await writeFile(new URL(path, root), Buffer.from(base64, "base64"));
  console.log(path);
};

for (const m of ["happy", "wave", "think", "cheer", "praise"]) await save(`public/mirodil/full-${m}.webp`, "full", m);
await save("public/mirodil/face-happy.webp", "face", "happy");
await save("public/mirodil/face-think.webp", "face", "think");
await save("public/mirodil/face-cheer.webp", "face", "joy"); // the raised hands do not fit here
for (const [name, size, shape] of [
  ["icon-192", 192, "round"],
  ["icon-512", 512, "round"],
  ["favicon-32", 32, "round"],
  ["maskable-192", 192, "square"],
  ["maskable-512", 512, "square"],
  ["apple-touch-icon", 180, "square"],
]) await save(`public/icons/${name}.png`, "icon", size, shape);
for (const [dpi, launcher, maskable, splash] of [
  ["mdpi", 48, 82, 300],
  ["hdpi", 72, 123, 450],
  ["xhdpi", 96, 164, 600],
  ["xxhdpi", 144, 246, 900],
  ["xxxhdpi", 192, 328, 1200],
]) {
  await save(`${RES}mipmap-${dpi}/ic_launcher.png`, "icon", launcher, "round");
  await save(`${RES}mipmap-${dpi}/ic_maskable.png`, "icon", maskable, "square");
  await save(`${RES}drawable-${dpi}/splash.png`, "icon", splash, "round");
}
await save("android/store_icon.png", "icon", 512, "round");
await browser.close();
