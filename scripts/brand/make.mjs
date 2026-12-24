// The logo of Mirodil, redrawn as vectors from the family's brand board, and
// every picture made of it: public/brand/*.svg, the web icons, the Android
// icons and splash, the Google Play icon.
//
// Run: NODE_PATH=$(npm root -g) node scripts/brand/make.mjs   (needs Playwright)
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = new URL("../../", import.meta.url).pathname;

// The letter, the swoosh with the star, and the word, all in one drawing.
const M = "M909 462C985 372 1105 266 1205 266C1290 266 1322 335 1378 475C1428 602 1470 715 1493 825C1508 905 1452 955 1375 955C1272 955 1196 893 1183 812C1167 728 1143 660 1112 585L985 722C961 748 934 760 905 760C875 760 851 748 830 724L703 585C672 665 645 745 605 835C573 908 492 955 415 955C343 955 293 905 305 832C327 705 385 548 455 420C508 325 562 270 635 270C725 270 838 378 909 462Z";
const SWOOSH = "M592 857C735 858 905 806 1062 714C1165 653 1290 566 1375 475C1455 392 1498 335 1498 297C1498 262 1478 236 1444 215C1530 226 1572 278 1572 340C1572 420 1510 515 1424 600C1355 668 1262 737 1172 787C1030 866 862 918 737 918C668 918 617 896 592 857Z";
const STAR = "M1384 82Q1395 60 1406 82Q1415 100 1428 134Q1452 142 1485 148Q1510 155 1485 170Q1460 184 1430 205Q1418 232 1397 264Q1388 280 1380 264Q1370 240 1360 202Q1332 188 1299 174Q1276 163 1299 155Q1328 148 1357 140Q1368 108 1384 82Z";
const WORD = "M167 1078C167 1050 186 1035 212 1035C238 1035 254 1044 267 1067L341 1195L418 1067C431 1044 448 1035 474 1035C500 1035 519 1050 519 1078V1335A40 38 0 0 1 439 1335V1183L382 1273C371 1290 359 1298 341 1298C324 1298 312 1290 301 1273L247 1183V1335A40 38 0 0 1 167 1335ZM604 1120h4a38 38 0 0 1 38 38v176a38 38 0 0 1 -38 38h-4a38 38 0 0 1 -38 -38v-176a38 38 0 0 1 38 -38zM559 1056a45 41 0 0 1 90 0a45 41 0 0 1 -90 0zM687 1158A38 38 0 0 1 756 1137C770 1124 790 1117 814 1117C838 1117 852 1130 852 1154C852 1178 838 1191 814 1191C784 1191 767 1206 767 1240V1335A40 38 0 0 1 687 1335ZM851 1246.5a127 129.5 0 0 1 254 0a127 129.5 0 0 1 -254 0zM927.0 1245a50.5 62 0 0 0 101.0 0a50.5 62 0 0 0 -101.0 0zM1300 1057A40 39 0 0 1 1380 1057V1335A40 37 0 0 1 1305 1352C1286 1368 1262 1376 1236 1376C1172 1376 1125 1318 1125 1246C1125 1175 1172 1117 1236 1117C1262 1117 1284 1125 1300 1140ZM1203 1245a50 62 0 0 0 100 0a50 62 0 0 0 -100 0zM1462 1120h4a38 38 0 0 1 38 38v176a38 38 0 0 1 -38 38h-4a38 38 0 0 1 -38 -38v-176a38 38 0 0 1 38 -38zM1416 1056a45 41 0 0 1 90 0a45 41 0 0 1 -90 0zM1583 1016h4a38 38 0 0 1 38 38v280a38 38 0 0 1 -38 38h-4a38 38 0 0 1 -38 -38v-280a38 38 0 0 1 38 -38z";

const INK = "#2e076d";
const VIOLET = '<linearGradient id="m" gradientUnits="userSpaceOnUse" x1="560" y1="300" x2="1270" y2="980"><stop stop-color="#9a34f0"/><stop offset=".5" stop-color="#6c25bd"/><stop offset="1" stop-color="#4b1692"/></linearGradient>';
const GOLD = '<linearGradient id="s" gradientUnits="userSpaceOnUse" x1="640" y1="900" x2="1540" y2="260"><stop stop-color="#feb714"/><stop offset=".5" stop-color="#ffc62c"/><stop offset="1" stop-color="#ffc21a"/></linearGradient>';
// In one colour a gap parts the swoosh from the letter; its tail touches the left leg, as in the main logo.
const GAP = `<mask id="gap" maskUnits="userSpaceOnUse" x="200" y="0" width="1500" height="1000"><path fill="#fff" d="M200 0h1500v1000H200z"/><path stroke="#000" stroke-width="44" stroke-linejoin="round" d="${SWOOSH}"/><path fill="#fff" d="M200 0h412v1000H200z"/></mask>`;

const colour = (letter = "url(#m)") => `<path fill="${letter}" d="${M}"/><path fill="url(#s)" d="${SWOOSH}${STAR}"/>`;
const plain = (fill) => `<g fill="${fill}"><path mask="url(#gap)" d="${M}"/><path d="${SWOOSH}${STAR}"/></g>`;
const word = (fill) => `<path fill="${fill}" d="${WORD}"/>`;
// Beside the mark the word is larger and stands in its middle.
const beside = (fill) => `<g transform="translate(1636 -838) scale(1.166)">${word(fill)}</g>`;

const MARK = "303 66 1270 889";
const MAIN = "167 66 1458 1310";
const ROW = "303 66 3228 889";
const svg = (box, inside) => {
  const [, , w, h] = box.split(" ");
  const defs = [VIOLET, GOLD, GAP].filter((d) => inside.includes(`url(#${d.match(/id="(\w+)"/)[1]})`)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}">${defs}${inside}</svg>\n`;
};

/** The app icon: a white letter on violet. `size` is the share of the icon that the mark takes. */
const icon = (size, radius) => {
  const k = (1024 * size) / 1270;
  const x = 512 - 940 * k;
  const y = 512 - 528 * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><linearGradient id="bg" x2=".35" y2="1"><stop stop-color="#8f38e4"/><stop offset="1" stop-color="#4c1b98"/></linearGradient>${GOLD}<rect width="1024" height="1024" rx="${radius}" fill="url(#bg)"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(4)})">${colour("#fff")}</g></svg>\n`;
};

// The ornament of the family's banner: a scalloped edge of an arch with
// four-petal flowers behind it, for the bottom right corner of a dark surface.
const quarter = (a) => `<path transform="rotate(${a})" d="M0 -280C-35 -237 -102 -197 -102 -102L0 0L102 -102C102 -197 35 -237 0 -280Z"/>`;
const flower = (x, y, fill) =>
  `<g transform="translate(${x} ${y})" fill="${fill}" mask="url(#hole)">${[0, 90, 180, 270].map(quarter).join("")}<path d="M-103 -103h206v206h-206z"/></g>`;
const HOLE = '<mask id="hole" maskUnits="userSpaceOnUse" x="-290" y="-290" width="580" height="580"><path fill="#fff" d="M-290 -290h580v580h-580z"/><path d="M0 -74C15 -55 67 -46 67 0S15 55 0 74C-15 55 -67 46 -67 0S-15 -55 0 -74Z"/></mask>';
const STEP = 350;
const edge = (() => {
  const n = [-2, -1, 0, 1, 2];
  const out = n.map(() => `c14 -195 155 -336 ${STEP} -${STEP}`).join("");
  const back = n.map(() => `c-200 0 -${STEP} 150 -${STEP} ${STEP}`).join("");
  return `<path fill="#7742c4" d="M${475 - 2 * STEP} ${825 + 2 * STEP}${out}l100 100${back}z"/>`;
})();
const ornament = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-230 -230 1510 1510" width="1510" height="1510">${HOLE}${edge}${flower(925, 925, "#a47dd1")}${flower(1275, 575, "#8f60cc")}${flower(575, 1275, "#8f60cc")}${flower(1275, 1275, "#6a3ab8")}</svg>\n`;

const LOGOS = {
  ornament,
  mark: svg(MARK, colour()),
  "mark-white": svg(MARK, plain("#fff")),
  "mark-light": svg(MARK, colour("#fff")),
  logo: svg(MAIN, colour() + word(INK)),
  "logo-mono": svg(MAIN, plain(INK) + word(INK)),
  "logo-white": svg(MAIN, plain("#fff") + word("#fff")),
  "logo-light": svg(MAIN, colour("#fff") + word("#fff")),
  "logo-row": svg(ROW, colour() + beside(INK)),
  icon: icon(0.73, 236),
};
mkdirSync(`${ROOT}public/brand`, { recursive: true });
for (const [name, text] of Object.entries(LOGOS)) writeFileSync(`${ROOT}public/brand/${name}.svg`, text);

const rounded = LOGOS.icon;
// Phones cut this one to their own shape: the mark stays inside the safe circle.
const full = icon(0.66, 0);
const res = `${ROOT}android/app/src/main/res/`;
// The splash: the logo on dark violet (backgroundColor in twa-manifest.json) with three flowers of the ornament under it.
const small = (x, fill) => `<g transform="translate(${x} 1720) scale(.42)">${flower(0, 0, fill)}</g>`;
const splash = svg("-204 -219 2200 2200", HOLE + colour("#fff") + word("#fff") + small(646, "#8f60cc") + small(896, "#a47dd1") + small(1146, "#8f60cc"));
const files = [
  ["public/icons/icon-192.png", 192, rounded],
  ["public/icons/icon-512.png", 512, rounded],
  ["public/icons/favicon-32.png", 32, icon(0.8, 236)],
  ["public/icons/maskable-192.png", 192, full],
  ["public/icons/maskable-512.png", 512, full],
  ["public/icons/apple-touch-icon.png", 180, icon(0.73, 0)],
  ["android/store_icon.png", 512, full],
].map(([p, size, text]) => [ROOT + p, size, text]);
for (const [dpi, k] of [["mdpi", 1], ["hdpi", 1.5], ["xhdpi", 2], ["xxhdpi", 3], ["xxxhdpi", 4]]) {
  files.push([`${res}mipmap-${dpi}/ic_launcher.png`, 48 * k, rounded], [`${res}mipmap-${dpi}/ic_maskable.png`, 82 * k, full], [`${res}drawable-${dpi}/splash.png`, 300 * k, splash]);
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [path, size, text] of files) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${text}`);
  await page.screenshot({ path, omitBackground: true });
}
await browser.close();
