// The logo of Mirodil, redrawn as vectors from the picture the family chose, and
// every picture made of it: public/brand/*.svg, the web icons, the Android
// icons and splash, the Google Play icon.
//
// Run: NODE_PATH=$(npm root -g) node scripts/brand/make.mjs   (needs Playwright)
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = new URL("../../", import.meta.url).pathname;

// The letter, the swoosh with the star, and the word, all in one drawing.
const M = "M777 290Q782 296 787 290C842 217 908 163 965 163C1003 163 1027 183 1050 220C1067 247 1081 274 1094 303C1107 329 1118 352 1128 377C1144 417 1161 464 1172 506C1177 526 1181 541 1181 554C1181 605 1140 642 1086 642C1046 642 1010 624 987 593C967 566 954 535 947 507C942 480 936 453 929 430L911 381Q908 374 902 380L833 461C813 484 795 495 770 495C745 495 727 484 706 461C682 435 660 408 639 383Q633 376 628 384C605 430 590 474 570 521C558 549 548 572 533 591C508 624 468 644 428 644C378 644 344 610 344 562C344 545 348 527 354 506C371 446 398 386 424 332C444 291 466 254 489 221C513 184 545 163 583 163C645 163 720 213 777 290Z";
const SWOOSH = "M569 572C688 577 815 503 929 430C986 389 1042 346 1094 303C1138 262 1162 225 1162 193C1162 172 1151 156 1135 140C1130 135 1133 131 1140 132C1181 137 1210 172 1210 222C1210 275 1177 330 1128 377C1075 425 1011 469 947 507C847 566 735 611 650 611C611 611 580 601 564 581C560 576 564 572 569 572Z";
const STAR = "M1080 37C1084 29 1092 29 1096 37L1110 70Q1112 76 1118 78L1152 92C1160 96 1160 102 1152 106L1118 120Q1112 122 1110 128L1096 163C1092 171 1084 171 1080 163L1066 128Q1064 122 1058 120L1023 106C1015 102 1015 96 1023 92L1058 78Q1064 76 1066 70Z";
const WORD = "M242 718C242 694 260 679 283 679C299 679 310 685 319 698L383 796Q388 803 393 796L455 698C464 685 475 679 491 679C514 679 531 694 531 718V902.500A35.500 35.500 0 0 1 460 902.500V805Q459 800 455 804L414 867C407 878 398 883 386.500 883C375 883 366 878 359 867L318 804Q314 800 313 805V902.500A35.500 35.500 0 0 1 242 902.500ZM555 783.5a31.5 31.5 0 0 1 63 0v123a31.5 31.5 0 0 1 -63 0zM641 783A31 31 0 0 1 696 765Q699 769 703 765C713 757 723 753 736 753C753 753 764 764 764 778C764 793 753 804 737 804C715 804 703 818 703 841V907A31 31 0 0 1 641 907ZM762.5 843.5a89.5 95 0 0 1 179.0 0a89.5 95 0 0 1 -179.0 0zM818.5 843a33.5 40.5 0 0 0 67.0 0a33.5 40.5 0 0 0 -67.0 0zM1078 711A30 30 0 0 1 1138 711V907A30 30 0 0 1 1084 925Q1080 920 1075 924C1063 933 1049 938 1034 938C988 938 952 896 952 843C952 790 988 748 1034 748C1050 748 1064 752 1078 762ZM1009.5 843.5a34.5 41.5 0 0 0 69.0 0a34.5 41.5 0 0 0 -69.0 0zM1162 783.75a31.75 31.75 0 0 1 63.5 0v122.5a31.75 31.75 0 0 1 -63.5 0zM1249 701A31 31 0 0 1 1311 701V856C1311 868 1313 876 1319 881C1327 888 1331 896 1331 905C1331 924 1316 938 1295 938C1267 938 1249 919 1249 887Z";

const DOTS = "M554 707.5a33 32.5 0 0 1 66 0a33 32.5 0 0 1 -66 0zM1160.5 707.5a33 32.5 0 0 1 66 0a33 32.5 0 0 1 -66 0z";

const INK = "#2e006b";
const CORAL = "#ff4f5b";
const VIOLET = '<linearGradient id="m" gradientUnits="userSpaceOnUse" x1="530" y1="180" x2="880" y2="660"><stop stop-color="#902fff"/><stop offset=".45" stop-color="#6416cf"/><stop offset="1" stop-color="#430893"/></linearGradient>';
const GOLD = '<linearGradient id="s" gradientUnits="userSpaceOnUse" x1="860" y1="430" x2="900" y2="560"><stop stop-color="#ffcb05"/><stop offset="1" stop-color="#fdba03"/></linearGradient>';
// In one colour a gap parts the swoosh from the letter.
const GAP = `<mask id="gap" maskUnits="userSpaceOnUse" x="300" y="0" width="950" height="700"><path fill="#fff" d="M300 0h950v700H300z"/><path stroke="#000" stroke-width="30" stroke-linejoin="round" d="${SWOOSH}"/><path fill="#fff" d="M300 0h300v700H300z"/></mask>`;

const colour = (letter = "url(#m)") => `<path fill="${letter}" d="${M}"/><path fill="url(#s)" d="${SWOOSH}${STAR}"/>`;
const plain = (fill) => `<g fill="${fill}"><path mask="url(#gap)" d="${M}"/><path d="${SWOOSH}${STAR}"/></g>`;
const word = (fill, dots = CORAL) => `<path fill="${fill}" d="${WORD}"/><path fill="${dots}" d="${DOTS}"/>`;
// Beside the mark the word is larger and stands in its middle.
const beside = (fill) => `<g transform="translate(1102 -489) scale(1.065)">${word(fill)}</g>`;

const MARK = "344 31 866 613";
const MAIN = "242 31 1089 907";
const ROW = "344 31 2176 613";
const svg = (box, inside) => {
  const [, , w, h] = box.split(" ");
  const defs = [VIOLET, GOLD, GAP].filter((d) => inside.includes(`url(#${d.match(/id="(\w+)"/)[1]})`)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}">${defs}${inside}</svg>\n`;
};

/** The app icon: a white letter on violet. `size` is the share of the icon that the mark takes. */
const icon = (size, radius) => {
  const k = (1024 * size) / 866;
  const x = 512 - 777 * k;
  const y = 512 - 337 * k;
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
  "logo-mono": svg(MAIN, plain(INK) + word(INK, INK)),
  "logo-white": svg(MAIN, plain("#fff") + word("#fff", "#fff")),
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
const small = (x, fill) => `<g transform="translate(${x} 1195) scale(.314)">${flower(0, 0, fill)}</g>`;
const splash = svg("-35 -182 1643 1643", HOLE + colour("#fff") + word("#fff") + small(599, "#8f60cc") + small(786, "#a47dd1") + small(973, "#8f60cc"));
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
