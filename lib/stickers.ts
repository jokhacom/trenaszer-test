// The living stickers: one collection of thirteen, made of the heroes. Each has
// four looks — still white as porcelain, alive, pearl, gold — and each look is
// reached with the child's own work, by a count that is seen from the start.
//
// Rules from motivation research (self-determination theory, Dweck's praise
// studies): reward the child's own work and persistence, not speed or
// guessing; never take anything away; no chance and no streaks that punish a
// missed day. All counts only grow, so a sticker never goes back.

import { weaveRow } from "./atlas";
import { broadDays, countToday } from "./daily";
import { earned, medals } from "./medals";
import { englishBooks, loadPhotoStat, loadProgress, loadReading, practiceDays, saveSynced, tasksSolved, TOPIC_GOAL, worldTopics, type Profile } from "./progress";
import { hasRocket } from "./rewards";
import type { Lang } from "./types";

type Words = Record<Lang, string>;
/** 0 porcelain (waits), 1 alive, 2 pearl, 3 gold. */
export type Look = 0 | 1 | 2 | 3;

export const LOOKS: Words[] = [
  { uz: "Kutyapti", ru: "Ждёт", en: "Waiting" },
  { uz: "Jonli", ru: "Живой", en: "Alive" },
  { uz: "Sadaf", ru: "Перламутр", en: "Pearl" },
  { uz: "Oltin", ru: "Золото", en: "Gold" },
];

export type StickerId = "sam" | "jongler" | "kitob" | "hello" | "nesday" | "yulduz" | "foto" | "onlik" | "globus" | "jim" | "zor" | "raketa" | "gilam";

interface Info {
  name: Words;
  /** What the child does for it. */
  deed: Words;
  /** How many times for the living, the pearl and the golden look. */
  at: [number, number, number];
  /** The two large lines on the picture for Stories, and the small one under them ({n}: the count). */
  proud: Record<Lang, [string, string]>;
  line: Words;
}

const SOLVED: Record<Lang, [string, string]> = { uz: ["Men o‘zim", "yechdim!"], ru: ["Моё решение", "верное!"], en: ["I solved it", "myself!"] };

export const STICKERS: Record<StickerId, Info> = {
  sam: {
    name: { uz: "Mening javobim", ru: "Мой ответ", en: "My answer" },
    deed: { uz: "Masala yech", ru: "Решай задачи", en: "Solve problems" },
    at: [1, 25, 100],
    proud: SOLVED,
    line: { uz: "Yechilgan masalalar: {n}", ru: "Решено задач: {n}", en: "Problems solved: {n}" },
  },
  jongler: {
    name: { uz: "Jonglyor", ru: "Жонглёр", en: "Juggler" },
    deed: { uz: "Kubik mavzularini o‘rgan", ru: "Проходи темы Кубика", en: "Learn Kubik's topics" },
    at: [1, 5, 15],
    proud: { uz: ["Matematika", "menga oson!"], ru: ["Математика?", "Легко!"], en: ["Maths?", "Easy!"] },
    line: { uz: "O‘rganilgan mavzular: {n}", ru: "Пройдено тем: {n}", en: "Topics learned: {n}" },
  },
  kitob: {
    name: { uz: "Uchar kitob", ru: "Полёт книги", en: "Flying book" },
    deed: { uz: "Hikoya o‘qi", ru: "Читай истории", en: "Read stories" },
    at: [1, 5, 15],
    proud: { uz: ["Men o‘zim", "o‘qidim!"], ru: ["Читаю", "без мамы!"], en: ["I read it", "myself!"] },
    line: { uz: "O‘qilgan hikoyalar: {n}", ru: "Прочитано историй: {n}", en: "Stories read: {n}" },
  },
  hello: {
    name: { uz: "Hello!", ru: "Hello!", en: "Hello!" },
    deed: { uz: "Ingliz tili darsini o‘t", ru: "Проходи уроки английского", en: "Do English lessons" },
    at: [1, 5, 15],
    proud: { uz: ["Men inglizcha", "o‘rganyapman!"], ru: ["Я говорю", "по-английски!"], en: ["I speak", "English!"] },
    line: { uz: "Ingliz tili darslari: {n}", ru: "Уроков английского: {n}", en: "English lessons: {n}" },
  },
  nesday: {
    name: { uz: "Taslim bo‘lmayman", ru: "Не сдаюсь", en: "Never give up" },
    deed: { uz: "Qiyin bo‘lsa ham yech", ru: "Трудно, а всё равно реши", en: "It is hard, solve it anyway" },
    at: [1, 15, 50],
    proud: { uz: ["Men taslim", "bo‘lmayman!"], ru: ["Я никогда", "не сдаюсь!"], en: ["I never", "give up!"] },
    line: { uz: "Yengilgan qiyin masalalar: {n}", ru: "Трудных задач решено: {n}", en: "Hard ones solved: {n}" },
  },
  yulduz: {
    name: { uz: "Yulduzshunos", ru: "Звездочёт", en: "Stargazer" },
    deed: { uz: "Istalgan kuni shug‘ullan", ru: "Занимайся в любые дни", en: "Study on any days" },
    at: [3, 15, 40],
    proud: { uz: ["Men har kuni", "o‘sayapman!"], ru: ["Я расту", "каждый день!"], en: ["I grow", "every day!"] },
    line: { uz: "Mashg‘ulot kunlari: {n}", ru: "Дней занятий: {n}", en: "Days of study: {n}" },
  },
  foto: {
    name: { uz: "Masala ovchisi", ru: "Охотник за задачами", en: "Task hunter" },
    deed: { uz: "O‘z masalangni suratga ol va yech", ru: "Сфотографируй задачу и реши", en: "Take a photo of a task and solve it" },
    at: [1, 10, 30],
    proud: SOLVED,
    line: { uz: "O‘z masalalarim: {n}", ru: "Своих задач решено: {n}", en: "My own tasks solved: {n}" },
  },
  onlik: {
    name: { uz: "O‘nlik", ru: "Десятка", en: "Ten" },
    deed: { uz: "Sonlar o‘yinini o‘yna", ru: "Играй в игры с числами", en: "Play number games" },
    at: [1, 10, 30],
    proud: { uz: ["Sonlar bilan", "do‘stman!"], ru: ["Дружу", "с числами!"], en: ["Numbers are", "my friends!"] },
    line: { uz: "Sonlar o‘yinlari: {n}", ru: "Игр с числами: {n}", en: "Number games: {n}" },
  },
  globus: {
    name: { uz: "Dunyo bo‘ylab", ru: "Вокруг света", en: "Round the world" },
    deed: { uz: "Dunyo haqida bil", ru: "Узнавай про мир", en: "Learn about the world" },
    at: [1, 5, 12],
    proud: { uz: ["Men dunyoni", "kashf qilaman!"], ru: ["Я открываю", "мир!"], en: ["I explore", "the world!"] },
    line: { uz: "Dunyo darslari: {n}", ru: "Уроков о мире: {n}", en: "World lessons: {n}" },
  },
  jim: {
    name: { uz: "Lom-mim demaydi", ru: "Ни слова!", en: "Not a word!" },
    deed: { uz: "Maslahatsiz yech", ru: "Решай без подсказок", en: "Solve without hints" },
    at: [5, 25, 75],
    proud: { uz: ["Maslahatsiz", "yechdim!"], ru: ["Без единой", "подсказки!"], en: ["Not a single", "hint!"] },
    line: { uz: "Maslahatsiz yechilgan: {n}", ru: "Решено без подсказок: {n}", en: "Solved without hints: {n}" },
  },
  zor: {
    name: { uz: "Zo‘r", ru: "Круто!", en: "Cool!" },
    deed: { uz: "10 daqiqalik darsni o‘t", ru: "Проходи уроки на 10 минут", en: "Do 10-minute lessons" },
    at: [1, 10, 30],
    proud: { uz: ["10 daqiqa", "va tayyor!"], ru: ["10 минут,", "и готово!"], en: ["10 minutes", "and done!"] },
    line: { uz: "10 daqiqalik darslar: {n}", ru: "Уроков на 10 минут: {n}", en: "10-minute lessons: {n}" },
  },
  raketa: {
    name: { uz: "Raketa", ru: "Ракета", en: "Rocket" },
    deed: { uz: "Bir kunda ikki xil fandan shug‘ullan", ru: "Занимайся двумя предметами в один день", en: "Study two subjects in one day" },
    at: [1, 7, 20],
    proud: { uz: ["Yulduzlarga", "uchyapman!"], ru: ["Я лечу", "к звёздам!"], en: ["I fly", "to the stars!"] },
    line: { uz: "Parvozlar: {n}", ru: "Полётов: {n}", en: "Flights: {n}" },
  },
  gilam: {
    name: { uz: "Uchar gilam", ru: "Ковёр-самолёт", en: "Flying carpet" },
    deed: { uz: "Boshqa stikerlarni jonlantir", ru: "Оживляй другие стикеры", en: "Bring other stickers to life" },
    at: [4, 8, 11],
    proud: { uz: ["Mening jonli", "to‘plamim!"], ru: ["Моя живая", "коллекция!"], en: ["My living", "collection!"] },
    line: { uz: "Jonli stikerlar: {n}", ru: "Живых стикеров: {n}", en: "Living stickers: {n}" },
  },
};
export const STICKER_IDS = Object.keys(STICKERS) as StickerId[];
export const isSticker = (id: unknown): id is StickerId => typeof id === "string" && Object.hasOwn(STICKERS, id);

// ---------- the counts ----------
export const DEEDS_KEY = "mirodil:deeds";
export const STICKERS_KEY = "mirodil:stickers";

/** Counts that no other part of the app keeps. */
export type Deed = "alone" | "fought" | "own" | "games" | "sessions" | "english" | "world" | "broad";

function read<T extends object>(key: string): T | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    return v && typeof v === "object" && !Array.isArray(v) ? (v as T) : null;
  } catch {
    return null;
  }
}
const num = (n: unknown) => Math.max(0, Math.floor(Number(n) || 0));

const deeds = () => read<Partial<Record<Deed, number>>>(DEEDS_KEY) ?? {};
/** `from`: what is already known from before these counts began. */
export function countDeed(what: Deed, from = 0) {
  const d = deeds();
  saveSynced(DEEDS_KEY, { ...d, [what]: Math.max(num(d[what]), from) + 1 });
}

export type Counts = Record<StickerId, number>;

export function counts(): Counts {
  const d = deeds();
  const c: Counts = {
    sam: tasksSolved(),
    jongler: Object.values(loadProgress()).filter((s) => (s?.selfSolved ?? 0) >= TOPIC_GOAL).length,
    kitob: num(loadReading().stories),
    // The same book can be read again: it counts too.
    hello: Math.max(Object.keys(englishBooks()).length, num(d.english)),
    nesday: num(d.fought),
    yulduz: practiceDays().length,
    foto: num(loadPhotoStat().selfSolved) + num(d.own),
    onlik: num(d.games),
    globus: Math.max(Object.keys(worldTopics()).length, num(d.world)),
    jim: num(d.alone),
    zor: num(d.sessions),
    // Days with two subjects, and one flight for the rocket of the old rewards.
    raketa: Math.max(num(d.broad), broadDays()) + Number(hasRocket()),
    gilam: 0,
  };
  c.gilam = STICKER_IDS.filter((id) => id !== "gilam" && lookFor(id, c[id]) > 0).length;
  return c;
}

/** The look that this many deeds give. */
export const lookFor = (id: StickerId, have: number): Look => STICKERS[id].at.filter((n) => have >= n).length as Look;

// ---------- the collection ----------
interface Saved {
  /** The looks the child has already woken. */
  seen: Partial<Record<StickerId, number>>;
  /** Medals from before the stickers, by their ids. They stay in the album. */
  medals?: string[];
}
const saved = (): Saved | null => {
  const s = read<Saved>(STICKERS_KEY);
  return s ? { ...s, seen: s.seen && typeof s.seen === "object" ? s.seen : {} } : null;
};

export interface StickerState {
  id: StickerId;
  have: number;
  /** The look on the screen: the last one the child has woken. */
  look: Look;
  /** A new look is reached and waits to be woken by a touch. */
  waits: boolean;
  /** Deeds needed for the next look; null after gold. */
  next: number | null;
}

export function collection(): StickerState[] {
  const c = counts();
  const seen = saved()?.seen ?? {};
  return STICKER_IDS.map((id) => {
    const reached = lookFor(id, c[id]);
    const look = Math.min(3, num(seen[id])) as Look;
    return { id, have: c[id], look, waits: reached > look, next: STICKERS[id].at[Math.max(look, reached)] ?? null };
  });
}

/** Looks reached and not woken yet, the lowest first: [id, look]. */
export function waiting(): [StickerId, Look][] {
  return collection()
    .filter((s) => s.waits)
    // Every look has its own moment: after "alive" comes "pearl", then "gold".
    .map((s) => [s.id, (s.look + 1) as Look]);
}

export function wake(id: StickerId, look: Look) {
  const s = saved() ?? { seen: {} };
  saveSynced(STICKERS_KEY, { ...s, seen: { ...s.seen, [id]: Math.max(num(s.seen[id]), look) } });
}

export const medalsKept = (): string[] => {
  const m = saved()?.medals;
  return Array.isArray(m) ? m : [];
};

/**
 * The first start with stickers: all the work done before counts at once, so
 * that a child does not open twenty stickers in a row, and the medals earned
 * are written down for good. Gives how many stickers came alive this way.
 */
export function beginStickers(): number {
  if (saved()) return 0;
  const c = counts();
  const seen: Saved["seen"] = {};
  for (const id of STICKER_IDS) {
    const look = lookFor(id, c[id]);
    if (look) seen[id] = look;
  }
  const old = medals().filter(earned).map((m) => m.id);
  saveSynced(STICKERS_KEY, { seen, ...(old.length ? { medals: old } : {}) });
  return Object.keys(seen).length;
}

/** The sticker beside the hero: the child's choice, or the brightest one. Null while none is alive. */
export function favourite(profile: Pick<Profile, "sticker">, all = collection()): StickerState | null {
  const alive = all.filter((s) => s.look > 0);
  return alive.find((s) => s.id === profile.sticker) ?? alive.reduce<StickerState | null>((best, s) => (best && best.look >= s.look ? best : s), null);
}

/** Rays round the hero: one for each living sticker, eight in all. */
export const RAYS = 8;
export const raysOf = (all = collection()) => Math.min(RAYS, all.filter((s) => s.look > 0).length);

/** The sticker to show the child next: one that waits to be woken, or the nearest to its next look. Null when everything is gold. */
export function nearest(all = collection()): StickerState | null {
  const share = (s: StickerState) => (s.waits ? 2 : s.have / s.next!);
  return all.filter((s) => s.waits || s.next !== null).reduce<StickerState | null>((best, s) => (best && share(best) >= share(s) ? best : s), null);
}

// ---------- after a task ----------
export interface Award {
  /** Stickers that this work moved on, the nearest to a new look first. */
  grown: StickerState[];
  /** New looks to wake. */
  opened: [StickerId, Look][];
  /** The child asked for it in the album: no waiting for the praise after a task. */
  now?: boolean;
}
const listeners = new Set<(a: Award) => void>();

/** The app shows what has grown and the new looks. */
export function onAward(fn: (a: Award) => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** The child touched a sticker that waits in the album. */
export const wakeNow = (id: StickerId, look: Look) => listeners.forEach((fn) => fn({ grown: [], opened: [[id, look]], now: true }));

/** Call after work is written down. `before`: the counts before it. */
export function award(before: Counts, { row = true } = {}): Award {
  if (row) weaveRow();
  const now = counts();
  const grown = collection()
    .filter((s) => now[s.id] > before[s.id])
    .sort((a, b) => Number(b.waits) - Number(a.waits) || (b.next ? b.have / b.next : 0) - (a.next ? a.have / a.next : 0));
  countToday("stickers", STICKER_IDS.filter((id) => lookFor(id, now[id]) > lookFor(id, before[id])).length);
  const a: Award = { grown, opened: waiting() };
  listeners.forEach((fn) => fn(a));
  return a;
}
