// Renders the PNG app icons from public/icons/*.svg.
// Run after changing an SVG: node scripts/make-icons.mjs  (needs Playwright with Chromium)
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";

const { chromium } = createRequire(import.meta.url)("playwright");

const dir = new URL("../public/icons/", import.meta.url);
const out = [
  ["icon.svg", "icon-192.png", 192],
  ["icon.svg", "icon-512.png", 512],
  ["maskable.svg", "maskable-192.png", 192],
  ["maskable.svg", "maskable-512.png", 512],
  ["maskable.svg", "apple-touch-icon.png", 180],
  ["icon.svg", "favicon-32.png", 32],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, name, size] of out) {
  const svg = await readFile(new URL(src, dir), "utf8");
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await page.screenshot({ path: new URL(name, dir).pathname, omitBackground: true });
  console.log(name);
}
await browser.close();
