// Shapes, angles, perimeter and area, symmetry and nets. Every figure is
// generated on a grid; its angles and sides are counted from the points.

import type { Lang, ShapeKind, Visual } from "../types";
import type { Tr } from "../words";
import { answerWord, int, pick, t, type Rng, type TopicSpec } from "./spec";

const shuffled = <T>(r: Rng, xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- How many triangles? How many cylinders? ----------

interface Mix {
  items: ShapeKind[];
  target: ShapeKind;
}

const SHAPE: Record<ShapeKind, { many: Tr; corners?: number }> = {
  circle: { many: { uz: "doira", ru: "кругов", en: "circles" } },
  triangle: { many: { uz: "uchburchak", ru: "треугольников", en: "triangles" }, corners: 3 },
  square: { many: { uz: "kvadrat", ru: "квадратов", en: "squares" }, corners: 4 },
  pentagon: { many: { uz: "beshburchak", ru: "пятиугольников", en: "pentagons" }, corners: 5 },
  hexagon: { many: { uz: "oltiburchak", ru: "шестиугольников", en: "hexagons" }, corners: 6 },
  halfCircle: { many: { uz: "yarim doira", ru: "полукругов", en: "half circles" } },
  cube: { many: { uz: "kub", ru: "кубов", en: "cubes" } },
  cylinder: { many: { uz: "silindr", ru: "цилиндров", en: "cylinders" } },
  cone: { many: { uz: "konus", ru: "конусов", en: "cones" } },
  sphere: { many: { uz: "shar", ru: "шаров", en: "spheres" } },
};

function findAll(topic: "shapes" | "solids", kinds: ShapeKind[], name: Tr, other: Tr, hint: Tr): TopicSpec<Mix> {
  const n = (p: Mix) => p.items.filter((s) => s === p.target).length;
  const pic = (p: Mix, mark = false): Visual => ({ kind: "shapes", items: p.items, mark: mark ? p.items.flatMap((s, i) => (s === p.target ? [i] : [])) : undefined });
  const spec: TopicSpec<Mix> = {
    topic,
    name,
    other,
    gen(r) {
      const target = pick(r, kinds);
      const rest = kinds.filter((k) => k !== target);
      return { target, items: shuffled(r, [...Array<ShapeKind>(int(r, 2, 7)).fill(target), ...Array.from({ length: int(r, 4, 7) }, () => pick(r, rest))]) };
    },
    answer: n,
    task: (p, l) => t(l, { uz: `Rasmda nechta ${SHAPE[p.target].many.uz} bor?`, ru: `Сколько на рисунке ${SHAPE[p.target].many.ru}?`, en: `How many ${SHAPE[p.target].many.en} are in the picture?` }),
    hint: (_p, l) => t(l, hint),
    question: (p, l) => spec.together(p, l)[0],
    together: (p, l) => [
      { prompt: t(l, { uz: "Rasmda hammasi nechta shakl bor?", ru: "Сколько на рисунке всего фигур?", en: "How many shapes are there altogether?" }), expect: p.items.length },
      { prompt: t(l, { uz: "Bizga kerak bo‘lmaganlari nechta?", ru: "Сколько из них нам не подходит?", en: "How many of them are not what we need?" }), expect: p.items.length - n(p) },
      { prompt: t(l, { uz: `Qolganlari: ${p.items.length} − ${p.items.length - n(p)} = ?`, ru: `Остались нужные: ${p.items.length} − ${p.items.length - n(p)} = ?`, en: `The ones we need: ${p.items.length} − ${p.items.length - n(p)} = ?` }), expect: n(p) },
    ],
    figure: (p) => pic(p),
    frames: (p, l) => [
      { text: t(l, { uz: `Izlaymiz: ${SHAPE[p.target].many.uz}.`, ru: `Ищем, сколько здесь ${SHAPE[p.target].many.ru}.`, en: `We are looking for ${SHAPE[p.target].many.en}.` }), visual: pic(p) },
      { text: t(l, { uz: "Kerakli shakllarni belgilaymiz.", ru: "Отмечаем подходящие фигуры.", en: "Mark the shapes we need." }), visual: pic(p, true) },
      { text: t(l, { uz: `Belgilanganlarni sanaymiz: ${n(p)}.`, ru: `Считаем отмеченные: ${n(p)}.`, en: `Count the marked ones: ${n(p)}.` }), visual: pic(p, true) },
    ],
  };
  return spec;
}

const shapes = findAll(
  "shapes",
  ["circle", "triangle", "square", "halfCircle"],
  { uz: "Yassi shakllar", ru: "Плоские фигуры", en: "Flat shapes" },
  { uz: "Boshqa yo‘l: har bir shakl turini alohida sanab, jadval tuzish.", ru: "Другой способ: посчитать каждый вид фигур отдельно и записать.", en: "Another way: count every kind of shape and write the numbers down." },
  { uz: "Burchaklari va tomonlariga qara. Shakl burilgan bo‘lsa ham, turi o‘zgarmaydi.", ru: "Смотри на углы и стороны. Если фигуру повернуть, она останется такой же.", en: "Look at the corners and sides. A turned shape is still the same shape." },
);

const solids = findAll(
  "solids",
  ["cube", "cylinder", "cone", "sphere"],
  { uz: "Hajmli shakllar", ru: "Объёмные фигуры", en: "Solid shapes" },
  { uz: "Boshqa yo‘l: atrofdan o‘xshashini top: banka — silindr, koptok — shar.", ru: "Другой способ: вспомни похожие вещи: банка — цилиндр, мяч — шар.", en: "Another way: think of things around you: a tin is a cylinder, a ball is a sphere." },
  { uz: "Qaysi shaklning uchi bor, qaysi biri dumalaydi, qaysi birining tomonlari kvadrat?", ru: "У какой фигуры есть острый верх, какая катится, а у какой грани-квадраты?", en: "Which one has a point, which one rolls, which one has square faces?" },
);

// ---------- Which shape is missing in the pattern? ----------

interface Pattern {
  unit: ShapeKind[];
  /** How many shapes are shown. */
  len: number;
  gap: number;
}

const patternPic = (p: Pattern, solved = false): Visual => ({
  kind: "shapes",
  row: true,
  items: Array.from({ length: p.len }, (_, i) => (i === p.gap && !solved ? null : p.unit[i % p.unit.length])),
  mark: solved ? [p.gap] : undefined,
});
const missing = (p: Pattern) => p.unit[p.gap % p.unit.length];

const shapePattern: TopicSpec<Pattern> = {
  topic: "shapePattern",
  name: { uz: "Shakllar naqshi", ru: "Узоры из фигур", en: "Shape patterns" },
  other: {
    uz: "Boshqa yo‘l: naqshni oxiridan boshiga qarab o‘qish.",
    ru: "Другой способ: прочитать узор с конца к началу.",
    en: "Another way: read the pattern from the end to the start.",
  },
  gen(r) {
    const unit = shuffled<ShapeKind>(r, ["circle", "triangle", "square", "pentagon", "hexagon"]).slice(0, int(r, 2, 4));
    // Sometimes a shape comes twice in a row.
    if (unit.length < 4 && r() < 0.5) unit.push(unit[unit.length - 1]);
    const len = unit.length * 2 + int(r, 1, 3);
    return { unit, len, gap: int(r, unit.length, len - 1) };
  },
  valid: (p) => missing(p) !== "circle",
  answer: (p) => SHAPE[missing(p)].corners!,
  task: (_p, l) =>
    t(l, {
      uz: "Shakllar takrorlanadi. Savol belgisi o‘rnidagi shaklning nechta burchagi bor?",
      ru: "Фигуры повторяются. Сколько углов у фигуры на месте знака вопроса?",
      en: "The shapes repeat. How many corners does the shape in place of the question mark have?",
    }),
  hint: (_p, l) => t(l, { uz: "Qaysi qism takrorlanayotganini top va uni davom ettir.", ru: "Найди часть, которая повторяется, и продолжи её.", en: "Find the part that repeats and carry it on." }),
  question: (p, l) => shapePattern.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Takrorlanadigan qismda nechta shakl bor?", ru: "Сколько фигур в части, которая повторяется?", en: "How many shapes are in the part that repeats?" }), expect: p.unit.length },
    { prompt: t(l, { uz: "Naqshni davom ettir. Yo‘qolgan shaklning nechta burchagi bor?", ru: "Продолжи узор. Сколько углов у пропавшей фигуры?", en: "Carry the pattern on. How many corners does the missing shape have?" }), expect: SHAPE[missing(p)].corners! },
  ],
  figure: (p) => patternPic(p),
  frames: (p, l) => [
    { text: t(l, { uz: "Naqshga qaraymiz: qaysi qismi takrorlanadi?", ru: "Смотрим на узор: какая часть повторяется?", en: "Look at the pattern: which part repeats?" }), visual: patternPic(p) },
    { text: t(l, { uz: "Mana shu qism yana va yana keladi.", ru: "Вот эта часть идёт снова и снова.", en: "This part comes again and again." }), visual: { kind: "shapes", row: true, items: p.unit } },
    { text: t(l, { uz: `Bo‘sh joyni to‘ldiramiz. Burchaklari: ${SHAPE[missing(p)].corners}.`, ru: `Заполняем пропуск. Углов у фигуры: ${SHAPE[missing(p)].corners}.`, en: `Fill the gap. Corners: ${SHAPE[missing(p)].corners}.` }), visual: patternPic(p, true) },
  ],
};

// ---------- Right angles and parallel sides ----------

type Pt = [number, number];
interface Poly {
  pts: Pt[];
}

/** Corner shapes on a grid; stretched, turned and flipped before use. */
const POLYGONS: Pt[][] = [
  [[0, 0], [4, 0], [4, 3], [0, 3]],
  [[0, 0], [5, 0], [0, 3]],
  [[0, 0], [5, 0], [3, 3], [0, 3]],
  [[0, 0], [6, 0], [4, 3], [1, 3]],
  [[0, 0], [4, 0], [6, 3], [2, 3]],
  [[0, 0], [4, 0], [4, 3], [2, 4], [0, 3]],
  [[0, 0], [5, 0], [5, 2], [3, 4], [0, 4]],
  [[2, 0], [5, 0], [5, 2], [3, 4], [0, 4], [0, 1]],
  [[1, 0], [4, 0], [5, 2], [4, 4], [1, 4], [0, 2]],
  [[0, 0], [5, 0], [4, 3], [1, 4]],
];

const minus = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const sidesOf = (pts: Pt[]) => pts.map((q, i) => minus(pts[(i + 1) % pts.length], q));
const rightAngles = (pts: Pt[]) => sidesOf(pts).reduce((n, s, i, all) => {
  const prev = all[(i + all.length - 1) % all.length];
  return n + (s[0] * prev[0] + s[1] * prev[1] === 0 ? 1 : 0);
}, 0);
const parallelPairs = (pts: Pt[]) => {
  const s = sidesOf(pts);
  return s.reduce((n, a, i) => n + s.slice(i + 1).filter((b) => a[0] * b[1] === a[1] * b[0]).length, 0);
};

function genPoly(r: Rng): Poly {
  const [sx, sy] = [pick(r, [1, 2]), pick(r, [1, 2])];
  const flip = r() < 0.5;
  const turn = r() < 0.5;
  const pts = pick(r, POLYGONS).map(([x, y]): Pt => {
    const q: Pt = [x * sx * (flip ? -1 : 1), y * sy];
    return turn ? [q[1], q[0]] : q;
  });
  const [mx, my] = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1]))];
  return { pts: pts.map(([x, y]) => [x - mx, y - my]) };
}

const onGrid = (p: Poly): Visual => ({ kind: "figure", points: p.pts, grid: true });

const angles: TopicSpec<Poly> = {
  topic: "angles",
  name: { uz: "To‘g‘ri burchaklar", ru: "Прямые углы", en: "Right angles" },
  other: {
    uz: "Boshqa yo‘l: qog‘oz varag‘ining burchagini qo‘yib tekshirish.",
    ru: "Другой способ: приложить к углу уголок листа бумаги.",
    en: "Another way: check each angle with the corner of a sheet of paper.",
  },
  gen: genPoly,
  valid: (p) => rightAngles(p.pts) > 0,
  answer: (p) => rightAngles(p.pts),
  task: (_p, l) => t(l, { uz: "Shaklda nechta to‘g‘ri burchak bor?", ru: "Сколько прямых углов у фигуры?", en: "How many right angles does the figure have?" }),
  hint: (_p, l) =>
    t(l, {
      uz: "To‘g‘ri burchak — daftar varag‘ining burchagidek. Katak chiziqlariga solishtir.",
      ru: "Прямой угол такой, как у листа тетради. Сравни углы с клетками.",
      en: "A right angle is like the corner of a page. Compare the angles with the grid.",
    }),
  question: (p, l) => angles.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Shaklning hammasi nechta burchagi bor?", ru: "Сколько у фигуры всего углов?", en: "How many angles does the figure have altogether?" }), expect: p.pts.length },
    { prompt: t(l, { uz: "Ulardan nechtasi varaq burchagidan kichik yoki katta?", ru: "Сколько из них меньше или больше, чем угол листа?", en: "How many of them are smaller or bigger than the corner of a page?" }), expect: p.pts.length - rightAngles(p.pts) },
    { prompt: t(l, { uz: "Nechtasi to‘g‘ri burchak?", ru: "Сколько прямых?", en: "How many are right angles?" }), expect: rightAngles(p.pts) },
  ],
  figure: onGrid,
  frames: (p, l) => [
    { text: t(l, { uz: "Har bir burchakni varaq burchagi bilan solishtiramiz.", ru: "Сравниваем каждый угол с уголком листа.", en: "Compare every angle with the corner of a page." }), visual: onGrid(p) },
    { text: t(l, { uz: "To‘g‘ri burchaklarni belgilaymiz.", ru: "Отмечаем прямые углы.", en: "Mark the right angles." }), visual: { kind: "figure", points: p.pts, grid: true, right: true } },
    { text: t(l, { uz: `To‘g‘ri burchaklar: ${rightAngles(p.pts)}.`, ru: `Прямых углов: ${rightAngles(p.pts)}.`, en: `Right angles: ${rightAngles(p.pts)}.` }), visual: { kind: "figure", points: p.pts, grid: true, right: true } },
  ],
};

const parallel: TopicSpec<Poly> = {
  topic: "parallel",
  name: { uz: "Parallel tomonlar", ru: "Параллельные стороны", en: "Parallel sides" },
  other: {
    uz: "Boshqa yo‘l: chizg‘ichni bir tomondan ikkinchisiga burmasdan surish.",
    ru: "Другой способ: сдвинуть линейку от одной стороны к другой, не поворачивая.",
    en: "Another way: slide a ruler from one side to the other without turning it.",
  },
  gen: genPoly,
  valid: (p) => parallelPairs(p.pts) > 0,
  answer: (p) => parallelPairs(p.pts),
  task: (_p, l) => t(l, { uz: "Shaklda nechta juft parallel tomon bor?", ru: "Сколько у фигуры пар параллельных сторон?", en: "How many pairs of parallel sides does the figure have?" }),
  hint: (_p, l) =>
    t(l, {
      uz: "Parallel tomonlar temiryo‘l izlariday: orasi hamma joyda bir xil, ular uchrashmaydi.",
      ru: "Параллельные стороны как рельсы: расстояние между ними одинаковое, они не встретятся.",
      en: "Parallel sides are like rails: always the same distance apart, they never meet.",
    }),
  question: (p, l) => parallel.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Shaklning nechta tomoni bor?", ru: "Сколько у фигуры сторон?", en: "How many sides does the figure have?" }), expect: p.pts.length },
    { prompt: t(l, { uz: "Har bir tomonga juft izla. Nechta juft parallel?", ru: "Ищи пару каждой стороне. Сколько пар параллельны?", en: "Look for a partner for every side. How many pairs are parallel?" }), expect: parallelPairs(p.pts) },
  ],
  figure: onGrid,
  frames: (p, l) => [
    { text: t(l, { uz: "Bir tomonni olib, unga parallelini izlaymiz.", ru: "Берём одну сторону и ищем параллельную ей.", en: "Take one side and look for a side parallel to it." }), visual: onGrid(p) },
    { text: t(l, { uz: "Har bir juftni o‘z rangi bilan bo‘yaymiz.", ru: "Каждую пару красим своим цветом.", en: "Give every pair its own colour." }), visual: { kind: "figure", points: p.pts, grid: true, parallel: true } },
    { text: t(l, { uz: `Parallel juftlar: ${parallelPairs(p.pts)}.`, ru: `Пар параллельных сторон: ${parallelPairs(p.pts)}.`, en: `Pairs of parallel sides: ${parallelPairs(p.pts)}.` }), visual: { kind: "figure", points: p.pts, grid: true, parallel: true } },
  ],
};

// ---------- Perimeter and area ----------

interface Rect {
  a: number;
  b: number;
}

const rect = (a: number, b: number): Pt[] => [[0, 0], [a, 0], [a, b], [0, b]];
const cm = (l: Lang) => t(l, { uz: "sm", ru: "см", en: "cm" });
/** A rectangle drawn in sensible proportions, whatever its sides. */
const drawn = (p: Rect, labels: string[]): Visual => ({ kind: "figure", points: rect(6, Math.max(2, Math.min(5, Math.round((6 * p.b) / p.a)))), sides: labels });

const perimeter: TopicSpec<Rect> = {
  topic: "perimeter",
  name: { uz: "Perimetr", ru: "Периметр", en: "Perimeter" },
  other: {
    uz: "Boshqa yo‘l: har bir tomonni ikkiga ko‘paytirib, keyin qo‘shish.",
    ru: "Другой способ: удвоить каждую сторону и сложить.",
    en: "Another way: double each side and then add.",
  },
  gen(r) {
    const b = int(r, 3, 40);
    return { b, a: b + int(r, 2, 40) };
  },
  answer: (p) => 2 * (p.a + p.b),
  task: (p, l) =>
    t(l, {
      uz: `To‘g‘ri to‘rtburchakning tomonlari ${p.a} sm va ${p.b} sm. Perimetri necha santimetr?`,
      ru: `Стороны прямоугольника ${p.a} см и ${p.b} см. Сколько сантиметров его периметр?`,
      en: `The sides of a rectangle are ${p.a} cm and ${p.b} cm. How many centimetres is its perimeter?`,
    }),
  hint: (_p, l) => t(l, { uz: "Perimetr — shakl atrofidagi butun yo‘l. Hamma tomonni qo‘sh.", ru: "Периметр — это весь путь вокруг фигуры. Сложи все стороны.", en: "The perimeter is the whole way around the figure. Add all the sides." }),
  question: (p, l) => perimeter.together(p, l)[0],
  together: (p, l) => [
    { prompt: `${t(l, { uz: "Uzun va qisqa tomon birga:", ru: "Длинная и короткая стороны вместе:", en: "A long and a short side together:" })} ${p.a} + ${p.b} = ?`, expect: p.a + p.b },
    { prompt: `${t(l, { uz: "Bunday juft ikkita:", ru: "Таких пар две:", en: "There are two such pairs:" })} ${p.a + p.b} × 2 = ?`, expect: 2 * (p.a + p.b) },
  ],
  own: (p) => drawn(p, [`${p.a}`, `${p.b}`, "", ""]),
  frames: (p, l) => [
    { text: t(l, { uz: "Qarama-qarshi tomonlar teng.", ru: "Противоположные стороны равны.", en: "Opposite sides are equal." }), visual: drawn(p, [`${p.a}`, `${p.b}`, `${p.a}`, `${p.b}`]) },
    { text: `${t(l, { uz: "Uzun va qisqa tomonni qo‘shamiz.", ru: "Складываем длинную и короткую.", en: "Add a long and a short side." })} ${p.a} + ${p.b} = ${p.a + p.b}`, visual: drawn(p, [`${p.a}`, `${p.b}`, "", ""]) },
    { text: `${t(l, { uz: "Bunday juft ikkita.", ru: "Таких пар две.", en: "There are two such pairs." })} ${p.a + p.b} × 2 = ${2 * (p.a + p.b)}`, visual: drawn(p, [`${p.a}`, `${p.b}`, `${p.a}`, `${p.b}`]) },
  ],
};

const tiles = (p: Rect): Visual => ({ kind: "figure", points: rect(p.a, p.b), grid: true });

const area: TopicSpec<Rect> = {
  topic: "area",
  name: { uz: "Yuza", ru: "Площадь", en: "Area" },
  other: {
    uz: "Boshqa yo‘l: qatorlar o‘rniga ustunlarni sanab ko‘paytirish.",
    ru: "Другой способ: считать не по рядам, а по столбцам.",
    en: "Another way: count by columns instead of rows.",
  },
  gen: (r) => ({ a: int(r, 3, 10), b: int(r, 2, 8) }),
  valid: (p) => p.a !== p.b,
  answer: (p) => p.a * p.b,
  task: (_p, l) =>
    t(l, {
      uz: "Bitta katak — 1 kvadrat santimetr. Shaklning yuzasi necha kvadrat santimetr?",
      ru: "Одна клетка — 1 квадратный сантиметр. Сколько квадратных сантиметров площадь фигуры?",
      en: "One square is 1 square centimetre. How many square centimetres is the area of the figure?",
    }),
  hint: (_p, l) => t(l, { uz: "Bir qatordagi kataklarni sana. Keyin qatorlar soniga ko‘paytir.", ru: "Посчитай клетки в одном ряду. Потом умножь на число рядов.", en: "Count the squares in one row. Then multiply by the number of rows." }),
  question: (p, l) => area.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Bir qatorda nechta katak bor?", ru: "Сколько клеток в одном ряду?", en: "How many squares are in one row?" }), expect: p.a },
    { prompt: t(l, { uz: "Nechta qator bor?", ru: "Сколько рядов?", en: "How many rows are there?" }), expect: p.b },
    { prompt: `${p.a} × ${p.b} = ?`, expect: p.a * p.b },
  ],
  figure: tiles,
  frames: (p, l) => [
    { text: t(l, { uz: `Bir qatorda kataklar: ${p.a}.`, ru: `Клеток в одном ряду: ${p.a}.`, en: `Squares in one row: ${p.a}.` }), visual: { kind: "figure", points: rect(p.a, 1), grid: true } },
    { text: t(l, { uz: `Bunday qatorlar: ${p.b}.`, ru: `Таких рядов: ${p.b}.`, en: `Rows like this: ${p.b}.` }), visual: tiles(p) },
    { text: `${t(l, { uz: "Ko‘paytiramiz.", ru: "Умножаем.", en: "Multiply." })} ${p.a} × ${p.b} = ${p.a * p.b}`, visual: tiles(p) },
  ],
};

interface Unknown extends Rect {
  /** What is known besides side `a`. */
  by: "area" | "perimeter";
}

const missingSide: TopicSpec<Unknown> = {
  topic: "missingSide",
  name: { uz: "Noma’lum tomon", ru: "Неизвестная сторона", en: "The missing side" },
  other: {
    uz: "Boshqa yo‘l: tekshirish. Topgan tomoning bilan yuzani yoki perimetrni qayta hisobla.",
    ru: "Другой способ: проверка. Посчитай с найденной стороной площадь или периметр заново.",
    en: "Another way: check. Use the side you found to work out the area or the perimeter again.",
  },
  gen: (r) => (r() < 0.5 ? { by: "area", a: int(r, 3, 9), b: int(r, 11, 45) } : { by: "perimeter", a: int(r, 12, 60), b: int(r, 11, 60) }),
  valid: (p) => p.a !== p.b,
  answer: (p) => p.b,
  task(p, l) {
    const S = p.a * p.b;
    const P = 2 * (p.a + p.b);
    return p.by === "area"
      ? t(l, {
          uz: `To‘g‘ri to‘rtburchakning yuzasi ${S} kvadrat santimetr, bir tomoni ${p.a} sm. Ikkinchi tomoni necha santimetr?`,
          ru: `Площадь прямоугольника ${S} кв. см, одна сторона ${p.a} см. Сколько сантиметров другая сторона?`,
          en: `The area of a rectangle is ${S} square cm and one side is ${p.a} cm. How many centimetres is the other side?`,
        })
      : t(l, {
          uz: `To‘g‘ri to‘rtburchakning perimetri ${P} sm, bir tomoni ${p.a} sm. Ikkinchi tomoni necha santimetr?`,
          ru: `Периметр прямоугольника ${P} см, одна сторона ${p.a} см. Сколько сантиметров другая сторона?`,
          en: `The perimeter of a rectangle is ${P} cm and one side is ${p.a} cm. How many centimetres is the other side?`,
        });
  },
  hint: (p, l) =>
    p.by === "area"
      ? t(l, { uz: "Yuza — tomonlar ko‘paytmasi. Yuzani ma’lum tomonga bo‘l.", ru: "Площадь — это стороны, умноженные друг на друга. Раздели её на известную сторону.", en: "The area is one side times the other. Divide it by the side you know." })
      : t(l, { uz: "Perimetrning yarmi — uzun va qisqa tomon birga.", ru: "Половина периметра — это длинная и короткая стороны вместе.", en: "Half of the perimeter is a long and a short side together." }),
  question: (p, l) => missingSide.together(p, l)[0],
  together(p, l) {
    const div = l === "en" ? "÷" : ":";
    const ones = p.b % 10;
    const tens = p.b - ones;
    if (p.by === "area")
      return [
        { prompt: `${t(l, { uz: "Avval yaxlit qism:", ru: "Сначала круглая часть:", en: "First a round part:" })} ${p.a} × ${tens} = ?`, expect: p.a * tens },
        ...(ones
          ? [
              { prompt: `${t(l, { uz: "Yuzadan qancha qoldi?", ru: "Сколько осталось от площади?", en: "How much of the area is left?" })} ${p.a * p.b} − ${p.a * tens} = ?`, expect: p.a * ones },
              { prompt: `${p.a * ones} ${div} ${p.a} = ?`, expect: ones },
              { prompt: `${t(l, { uz: "Tomon:", ru: "Сторона:", en: "The side:" })} ${tens} + ${ones} = ?`, expect: p.b },
            ]
          : [{ prompt: `${p.a * p.b} ${div} ${p.a} = ?`, expect: p.b }]),
      ];
    return [
      { prompt: `${t(l, { uz: "Perimetrning yarmi:", ru: "Половина периметра:", en: "Half of the perimeter:" })} ${2 * (p.a + p.b)} ${div} 2 = ?`, expect: p.a + p.b },
      { prompt: `${t(l, { uz: "Ma’lum tomonni ayiramiz:", ru: "Вычитаем известную сторону:", en: "Take away the side you know:" })} ${p.a + p.b} − ${p.a} = ?`, expect: p.b },
    ];
  },
  own: (p) => ({ kind: "figure", points: rect(6, 3), sides: ["?", `${p.a}`, "", ""] }),
  frames(p, l) {
    const div = l === "en" ? "÷" : ":";
    const ask: Visual = { kind: "figure", points: rect(6, 3), sides: ["?", `${p.a}`, "", ""] };
    const done: Visual = { kind: "figure", points: rect(6, 3), sides: [`${p.b}`, `${p.a}`, "", ""] };
    const first = { text: missingSide.task(p, l), visual: ask };
    if (p.by === "area")
      return [
        first,
        { text: t(l, { uz: `Bir tomonni ikkinchisiga ko‘paytirsak, ${p.a * p.b} chiqadi.`, ru: `Одна сторона, умноженная на другую, даёт ${p.a * p.b}.`, en: `One side times the other makes ${p.a * p.b}.` }), visual: ask },
        { text: `${t(l, { uz: "Bo‘lamiz.", ru: "Делим.", en: "Divide." })} ${p.a * p.b} ${div} ${p.a} = ${p.b}`, visual: done },
      ];
    return [
      first,
      { text: `${t(l, { uz: "Perimetrning yarmini topamiz.", ru: "Находим половину периметра.", en: "Find half of the perimeter." })} ${2 * (p.a + p.b)} ${div} 2 = ${p.a + p.b}`, visual: ask },
      { text: `${t(l, { uz: "Ma’lum tomonni ayiramiz.", ru: "Вычитаем известную сторону.", en: "Take away the side we know." })} ${p.a + p.b} − ${p.a} = ${p.b}`, visual: done },
    ];
  },
};

/** An L-shape: a lower rectangle w × low and an upper one top × (h − low). */
interface Ell {
  w: number;
  low: number;
  top: number;
  h: number;
}

const ellPts = (p: Ell): Pt[] => [[0, 0], [p.top, 0], [p.top, p.h - p.low], [p.w, p.h - p.low], [p.w, p.h], [0, p.h]];
const ell = (p: Ell, cut: boolean): Visual => ({
  kind: "figure",
  points: ellPts(p),
  sides: [`${p.top}`, "", "", `${p.low}`, `${p.w}`, `${p.h}`],
  cuts: cut ? [[[0, p.h - p.low], [p.top, p.h - p.low]]] : undefined,
});

const composite: TopicSpec<Ell> = {
  topic: "composite",
  name: { uz: "Murakkab shakl yuzasi", ru: "Площадь составной фигуры", en: "Area of a composite figure" },
  other: {
    uz: "Boshqa yo‘l: katta to‘rtburchakka to‘ldirib, ortiqcha bo‘lakni ayirish.",
    ru: "Другой способ: достроить до большого прямоугольника и вычесть лишний кусок.",
    en: "Another way: complete it to a big rectangle and take the extra piece away.",
  },
  gen(r) {
    const w = int(r, 6, 12);
    const h = int(r, 5, 10);
    return { w, h, top: int(r, 2, w - 3), low: int(r, 2, h - 2) };
  },
  answer: (p) => p.w * p.low + p.top * (p.h - p.low),
  task: (_p, l) =>
    t(l, {
      uz: "O‘lchamlar santimetrda. Shaklning yuzasi necha kvadrat santimetr?",
      ru: "Размеры даны в сантиметрах. Сколько квадратных сантиметров площадь фигуры?",
      en: "The sides are in centimetres. How many square centimetres is the area of the figure?",
    }),
  hint: (_p, l) => t(l, { uz: "Shaklni ikkita to‘g‘ri to‘rtburchakka bo‘l. Ularning yuzalarini qo‘sh.", ru: "Разрежь фигуру на два прямоугольника. Сложи их площади.", en: "Cut the figure into two rectangles. Add their areas." }),
  question: (p, l) => composite.together(p, l)[0],
  together: (p, l) => [
    { prompt: `${t(l, { uz: "Pastdagi to‘rtburchak:", ru: "Нижний прямоугольник:", en: "The lower rectangle:" })} ${p.w} × ${p.low} = ?`, expect: p.w * p.low, visual: ell(p, true) },
    { prompt: `${t(l, { uz: "Yuqoridagisining balandligi:", ru: "Высота верхнего:", en: "The height of the upper one:" })} ${p.h} − ${p.low} = ?`, expect: p.h - p.low },
    { prompt: `${t(l, { uz: "Uning yuzasi:", ru: "Его площадь:", en: "Its area:" })} ${p.top} × ${p.h - p.low} = ?`, expect: p.top * (p.h - p.low) },
    { prompt: `${t(l, { uz: "Hammasi:", ru: "Всего:", en: "Altogether:" })} ${p.w * p.low} + ${p.top * (p.h - p.low)} = ?`, expect: composite.answer(p) },
  ],
  figure: (p) => ell(p, false),
  frames: (p, l) => [
    { text: t(l, { uz: "Shaklni ikkita to‘g‘ri to‘rtburchakka bo‘lamiz.", ru: "Разрезаем фигуру на два прямоугольника.", en: "Cut the figure into two rectangles." }), visual: ell(p, true) },
    { text: `${t(l, { uz: "Pastdagisi.", ru: "Нижний.", en: "The lower one." })} ${p.w} × ${p.low} = ${p.w * p.low}`, visual: ell(p, true) },
    { text: `${t(l, { uz: "Yuqoridagisining balandligi.", ru: "Высота верхнего.", en: "The height of the upper one." })} ${p.h} − ${p.low} = ${p.h - p.low}`, visual: ell(p, true) },
    { text: `${t(l, { uz: "Uning yuzasi.", ru: "Его площадь.", en: "Its area." })} ${p.top} × ${p.h - p.low} = ${p.top * (p.h - p.low)}`, visual: ell(p, true) },
    { text: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add." })} ${p.w * p.low} + ${p.top * (p.h - p.low)} = ${composite.answer(p)}`, visual: ell(p, true) },
  ],
};

// ---------- Degrees ----------

interface Deg {
  deg: number;
}

const degrees: TopicSpec<Deg> = {
  topic: "degrees",
  name: { uz: "Burchak gradusda", ru: "Углы в градусах", en: "Angles in degrees" },
  other: {
    uz: "Boshqa yo‘l: to‘g‘ri burchak (90°) bilan solishtirib, farqini topish.",
    ru: "Другой способ: сравнить с прямым углом (90°) и найти разницу.",
    en: "Another way: compare with a right angle (90°) and find the difference.",
  },
  gen: (r) => ({ deg: int(r, 7, 34) * 5 }),
  valid: (p) => p.deg % 30 !== 0,
  answer: (p) => p.deg,
  task: (_p, l) => t(l, { uz: "Transportirda burchak necha gradus?", ru: "Сколько градусов показывает транспортир?", en: "How many degrees does the protractor show?" }),
  hint: (_p, l) =>
    t(l, {
      uz: "O‘ng tomondagi noldan sana. Kichik bo‘linma — besh gradus.",
      ru: "Считай от нуля справа. Маленькое деление — пять градусов.",
      en: "Count from the zero on the right. One small mark is five degrees.",
    }),
  question: (_p, l) => ({
    prompt: t(l, { uz: "Bu burchak to‘g‘ri burchakdan kichikmi yoki kattami?", ru: "Этот угол меньше прямого или больше?", en: "Is this angle smaller or bigger than a right angle?" }),
    expect: _p.deg < 90 ? 1 : 2,
    options: [
      { label: t(l, { uz: "kichik", ru: "меньше", en: "smaller" }), value: 1 },
      { label: t(l, { uz: "katta", ru: "больше", en: "bigger" }), value: 2 },
    ],
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: "Nur qaysi yozilgan sondan oxirgi bo‘lib o‘tdi?", ru: "Какое подписанное число луч прошёл последним?", en: "Which number on the scale did the ray pass last?" }), expect: Math.floor(p.deg / 30) * 30 },
    { prompt: t(l, { uz: "Undan keyin yana necha gradus?", ru: "Сколько градусов после него?", en: "How many degrees after it?" }), expect: p.deg % 30 },
    { prompt: `${Math.floor(p.deg / 30) * 30} + ${p.deg % 30} = ?`, expect: p.deg },
  ],
  figure: (p) => ({ kind: "angle", deg: p.deg }),
  frames(p, l) {
    const visual: Visual = { kind: "angle", deg: p.deg };
    const base = Math.floor(p.deg / 30) * 30;
    return [
      { text: p.deg < 90 ? t(l, { uz: "Burchak to‘g‘ri burchakdan kichik, demak, 90° dan kam.", ru: "Угол меньше прямого, значит, меньше 90°.", en: "The angle is smaller than a right angle, so it is less than 90°." }) : t(l, { uz: "Burchak to‘g‘ri burchakdan katta, demak, 90° dan ko‘p.", ru: "Угол больше прямого, значит, больше 90°.", en: "The angle is bigger than a right angle, so it is more than 90°." }), visual },
      { text: t(l, { uz: `Oxirgi yozilgan son — ${base}. Undan keyin ${p.deg - base}°.`, ru: `Последнее подписанное число ${base}. После него ещё ${p.deg - base}°.`, en: `The last number is ${base}. After it there are ${p.deg - base}° more.` }), visual },
      { text: `${t(l, { uz: "Qo‘shamiz.", ru: "Складываем.", en: "Add." })} ${base} + ${p.deg - base} = ${p.deg}`, visual },
    ];
  },
};

// ---------- Symmetry: finish the picture ----------

const HALF = 3;
const ROWS = 4;

interface Mirror {
  /** Coloured cells on the left (0 … HALF·ROWS − 1). */
  left: number[];
  /** Those of them that already have a partner on the right. */
  done: number[];
}

const at = (c: number): Pt => [c % HALF, Math.floor(c / HALF)];
const partner = (c: number): Pt => [2 * HALF - 1 - (c % HALF), Math.floor(c / HALF)];
const mirror = (p: Mirror, ghost = false): Visual => ({
  kind: "cells",
  cols: 2 * HALF,
  rows: ROWS,
  on: [...p.left.map(at), ...p.done.map(partner)],
  added: ghost ? p.left.filter((c) => !p.done.includes(c)).map(partner) : undefined,
});

const symmetry: TopicSpec<Mirror> = {
  topic: "symmetry",
  name: { uz: "Simmetriya", ru: "Симметрия", en: "Symmetry" },
  other: {
    uz: "Boshqa yo‘l: rasmni chiziq bo‘yicha buklashni tasavvur qil. Kataklar ustma-ust tushishi kerak.",
    ru: "Другой способ: представь, что листок сложили по линии. Клетки должны совпасть.",
    en: "Another way: imagine folding the page along the line. The squares must match.",
  },
  gen(r) {
    const left = shuffled(r, Array.from({ length: HALF * ROWS }, (_, i) => i)).slice(0, int(r, 5, 9));
    return { left, done: left.slice(0, int(r, 1, 3)) };
  },
  answer: (p) => p.left.length - p.done.length,
  task: (_p, l) =>
    t(l, {
      uz: "Rasm chiziqqa nisbatan simmetrik bo‘lishi uchun o‘ngda yana nechta katak bo‘yash kerak?",
      ru: "Сколько клеток справа надо ещё закрасить, чтобы рисунок стал симметричным?",
      en: "How many more squares on the right must be coloured to make the picture symmetrical?",
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Chapdagi har bir katakning o‘ngda jufti bor: o‘sha qatorda, chiziqdan shuncha masofada.",
      ru: "У каждой клетки слева есть пара справа: в том же ряду и так же далеко от линии.",
      en: "Every square on the left has a partner on the right: in the same row and just as far from the line.",
    }),
  question: (p, l) => symmetry.together(p, l)[0],
  together: (p, l) => [
    { prompt: t(l, { uz: "Chapda nechta katak bo‘yalgan?", ru: "Сколько клеток закрашено слева?", en: "How many squares are coloured on the left?" }), expect: p.left.length },
    { prompt: t(l, { uz: "O‘ngda nechtasi allaqachon bo‘yalgan?", ru: "Сколько уже закрашено справа?", en: "How many are already coloured on the right?" }), expect: p.done.length },
    { prompt: `${p.left.length} − ${p.done.length} = ?`, expect: p.left.length - p.done.length },
  ],
  figure: (p) => mirror(p),
  frames: (p, l) => [
    { text: t(l, { uz: `Chapda bo‘yalgan kataklar: ${p.left.length}. O‘ngda ham shuncha bo‘lishi kerak.`, ru: `Слева закрашено клеток: ${p.left.length}. Справа должно быть столько же.`, en: `Coloured on the left: ${p.left.length}. The right side needs the same.` }), visual: mirror(p) },
    { text: t(l, { uz: `O‘ngda hozircha: ${p.done.length}.`, ru: `Справа пока: ${p.done.length}.`, en: `On the right so far: ${p.done.length}.` }), visual: mirror(p) },
    { text: `${t(l, { uz: "Yetishmaganini bo‘yaymiz.", ru: "Закрашиваем недостающие.", en: "Colour the missing ones." })} ${p.left.length} − ${p.done.length} = ${p.left.length - p.done.length}`, visual: mirror(p, true) },
  ],
};

// ---------- Nets of a cube ----------

/** Four squares in a strip, one above it and one below: folds into a cube. */
interface Net {
  up: number;
  down: number;
  turned: boolean;
  /** Numbers on the squares: the strip, then the upper one, then the lower one. */
  nums: number[];
  /** Which square of the strip we ask about. */
  ask: number;
}

const net = (p: Net, mark: number[] = []): Visual => {
  const cells: Pt[] = [[0, 1], [1, 1], [2, 1], [3, 1], [p.up, 0], [p.down, 2]];
  return { kind: "net", cells: cells.map(([x, y], i) => ({ at: p.turned ? [y, x] : [x, y], n: p.nums[i], mark: mark.includes(i) })) };
};
const opposite = (p: Net) => (p.ask + 2) % 4;

const nets: TopicSpec<Net> = {
  topic: "nets",
  name: { uz: "Kub yoyilmasi", ru: "Развёртка кубика", en: "Nets of a cube" },
  other: {
    uz: "Boshqa yo‘l: yoyilmani qog‘ozdan qirqib, buklab ko‘rish.",
    ru: "Другой способ: вырезать такую развёртку из бумаги и сложить.",
    en: "Another way: cut the net out of paper and fold it.",
  },
  gen: (r) => ({ up: int(r, 0, 3), down: int(r, 0, 3), turned: r() < 0.5, nums: shuffled(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), ask: int(r, 0, 3) }),
  answer: (p) => p.nums[opposite(p)],
  task: (p, l) =>
    t(l, {
      uz: `Shu yoyilmadan kub yig‘ildi. ${p.nums[p.ask]} sonining qarshisida qaysi son turadi?`,
      ru: `Из этой развёртки сложили кубик. Какое число окажется напротив числа ${p.nums[p.ask]}?`,
      en: `This net is folded into a cube. Which number is opposite the number ${p.nums[p.ask]}?`,
    }),
  hint: (_p, l) =>
    t(l, {
      uz: "Ketma-ket kvadratlar qatoriga qara. Yonidagilar qo‘shni tomon bo‘ladi, qarshisidagi esa bitta oralab turadi.",
      ru: "Посмотри на полосу квадратов подряд. Соседние станут соседними гранями, а напротив окажется тот, что через один.",
      en: "Look at the squares in a strip. Next to each other become neighbours, and the opposite one is one square further.",
    }),
  question: (p, l) => ({
    prompt: t(l, { uz: "Bir qatorda ketma-ket nechta kvadrat turibdi?", ru: "Сколько квадратов стоят подряд в одной полосе?", en: "How many squares are in one straight strip?" }),
    expect: 4,
  }),
  together: (p, l) => [
    { prompt: t(l, { uz: `${p.nums[p.ask]} sonidan qator bo‘ylab, kvadratlar ko‘proq tomonga yur. Birinchi uchragan son qaysi?`, ru: `Иди по полосе от числа ${p.nums[p.ask]} туда, где квадратов больше. Какое число первое?`, en: `Go along the strip from ${p.nums[p.ask]} to the side with more squares. Which number comes first?` }), expect: p.nums[p.ask < 2 ? p.ask + 1 : p.ask - 1] },
    { prompt: t(l, { uz: "Ikkinchi uchragan son qarshi tomonda bo‘ladi. U qaysi son?", ru: "Второе окажется напротив. Какое это число?", en: "The second one will be opposite. Which number is it?" }), expect: p.nums[opposite(p)] },
  ],
  figure: (p) => net(p),
  frames(p, l) {
    const mid = p.ask < 2 ? p.ask + 1 : p.ask - 1;
    return [
      { text: t(l, { uz: `${p.nums[p.ask]} sonli kvadratni topamiz.`, ru: `Находим квадрат с числом ${p.nums[p.ask]}.`, en: `Find the square with the number ${p.nums[p.ask]}.` }), visual: net(p, [p.ask]) },
      { text: t(l, { uz: `Yonidagi ${p.nums[mid]} buklanganda qo‘shni tomon bo‘ladi.`, ru: `Соседний квадрат с числом ${p.nums[mid]} станет соседней гранью.`, en: `The next square, ${p.nums[mid]}, becomes a neighbouring face.` }), visual: net(p, [p.ask, mid]) },
      { text: t(l, { uz: `Bitta oralab turgani qarshida bo‘ladi: ${p.nums[opposite(p)]}.`, ru: `Тот, что через один, окажется напротив: ${p.nums[opposite(p)]}.`, en: `The one after that is opposite: ${p.nums[opposite(p)]}.` }), visual: net(p, [p.ask, opposite(p)]) },
      { text: `${answerWord(l)}: ${p.nums[opposite(p)]}.` },
    ];
  },
};

export const SHAPE_SPECS = { shapes, solids, shapePattern, angles, parallel, perimeter, area, missingSide, composite, degrees, symmetry, nets };
