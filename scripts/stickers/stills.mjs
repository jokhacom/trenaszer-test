// The still pictures of the stickers (public/stickers/still): each is the first
// moment of the sticker's loop, so the moving one takes its place unseen.
//   npm run build && npm start   (or npm run dev), then:
//   NODE_PATH=$(npm root -g) node scripts/stickers/stills.mjs [http://localhost:3000] [one sticker]
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const site = process.argv[2] ?? "http://localhost:3000";
const IDS = ["sam", "jongler", "kitob", "hello", "nesday", "yulduz", "foto", "onlik", "globus", "jim", "zor", "raketa", "gilam"];
const only = process.argv[3];
const SIZE = 480;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${site}/privacy`);
for (const src of ["landing/clay.js", "landing/mirodil-hero.js", "heroes/live.js", "stickers/loops.js", "stickers/stiker.js"]) await page.addScriptTag({ url: `${site}/${src}` });
for (const id of only ? [only] : IDS)
  for (const look of [0, 1, 2, 3]) {
    const url = await page.evaluate(
      async ([id, look, size]) => {
        await window.Stiker.load(id, true);
        const c = document.createElement("canvas");
        c.width = c.height = size;
        window.Stiker.put(c.getContext("2d"), id, 0, 0, size, { tier: look, time: 0, tilt: [0, 0] });
        return c.toDataURL("image/webp", 0.86);
      },
      [id, look, SIZE],
    );
    writeFileSync(new URL(`../../public/stickers/still/${id}-${look}.webp`, import.meta.url), Buffer.from(url.split(",")[1], "base64"));
  }
await browser.close();
