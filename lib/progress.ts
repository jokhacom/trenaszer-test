// Child profile and progress, kept in the browser for the prototype.
// The full version moves this to the database (accounts for child and parent).

import { broadDays, countToday } from "./daily";
import { englishFor } from "./english";
import { TOPICS_BY_GRADE } from "./problems";
import { award, countDeed, counts, type StickerId } from "./stickers";
import { storiesFor } from "./stories";
import type { Grade, Lang, Topic } from "./types";
import { worldFor } from "./world";

export interface Profile {
  lang: Lang;
  avatar: string;
  grade: Grade;
  /** The sticker chosen to live beside the hero. */
  sticker?: StickerId;
}

export interface TopicStat {
  tries: number;
  /** Solved without reaching the "solve together" step. */
  selfSolved: number;
  /** Sum of the highest ladder level used (0 = no help, 1 = example, 2 = question, 3 = together). */
  helpSum: number;
}

type Progress = Partial<Record<Topic, TopicStat>>;

const PROFILE_KEY = "mirodil:profile";
const PROGRESS_KEY = "mirodil:progress";

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();

/** Called after progress is saved, e.g. to copy it to the cloud. */
export function onSaved(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    listeners.forEach((fn) => fn());
  } catch {
    // Private mode or storage is full: the app still works, progress just isn't kept.
  }
}

/** Saves a value that travels to the cloud (the auto-save hears about it). */
export function saveSynced(key: string, value: unknown) {
  write(key, value);
}

export const loadProfile = () => read<Profile>(PROFILE_KEY);
export const saveProfile = (p: Profile) => write(PROFILE_KEY, p);

export function loadProgress(): Progress {
  return read<Progress>(PROGRESS_KEY) ?? {};
}

const READING_KEY = "mirodil:reading";
const DAYS_KEY = "mirodil:days";

/** Marks today as a day with practice (for the parent report). */
export function markToday() {
  const days = read<string[]>(DAYS_KEY) ?? [];
  const today = new Date().toISOString().slice(0, 10);
  if (!days.includes(today)) write(DAYS_KEY, [...days, today].slice(-60));
}

/** Every day with practice that is still known, up to 60. */
export const practiceDays = (): string[] => read<string[]>(DAYS_KEY) ?? [];

/** Days with practice among the last `n` days. */
export function activeDays(n = 7): number {
  const days = read<string[]>(DAYS_KEY) ?? [];
  const since = new Date(Date.now() - (n - 1) * 86_400_000).toISOString().slice(0, 10);
  return days.filter((d) => d >= since).length;
}

export interface ReadingStat {
  stories: number;
  firstTry: number;
  questions: number;
}

export function loadReading(): ReadingStat {
  return read<ReadingStat>(READING_KEY) ?? { stories: 0, firstTry: 0, questions: 0 };
}

/** Work in one subject. The second subject of a day makes it a day of flight. */
function studied(what: "math" | "read" | "english" | "world") {
  const days = broadDays();
  countToday(what);
  if (broadDays() > days) countDeed("broad", days);
}

const STORIES_KEY = "mirodil:stories";

/** The stories read to the end, by their ids. */
export function storiesRead(): string[] {
  const ids = read<string[]>(STORIES_KEY);
  return Array.isArray(ids) ? ids : [];
}

export function recordReading(storyId: string, firstTry: number, questions: number) {
  const before = counts();
  const r = loadReading();
  write(READING_KEY, { stories: r.stories + 1, firstTry: r.firstTry + firstTry, questions: r.questions + questions });
  if (!storiesRead().includes(storyId)) write(STORIES_KEY, [...storiesRead(), storyId]);
  studied("read");
  markToday();
  award(before);
}

const ENGLISH_KEY = "mirodil:english";

const WORLD_KEY = "mirodil:world";

/** Finished lessons by their ids, with the most answers right on the first try. */
function finished(key: string): Record<string, number> {
  const all = read<Record<string, number>>(key);
  return all && typeof all === "object" && !Array.isArray(all) ? all : {};
}
export const englishBooks = () => finished(ENGLISH_KEY);
export const worldTopics = () => finished(WORLD_KEY);

function recordFinished(key: string, what: "english" | "world", id: string, firstTry: number) {
  const before = counts();
  const all = finished(key);
  countDeed(what, Object.keys(all).length);
  write(key, { ...all, [id]: Math.max(all[id] ?? 0, firstTry) });
  studied(what);
  markToday();
  award(before);
}
export const recordEnglish = (id: string, firstTry: number) => recordFinished(ENGLISH_KEY, "english", id, firstTry);
export const recordWorld = (id: string, firstTry: number) => recordFinished(WORLD_KEY, "world", id, firstTry);

const PHOTO_KEY = "mirodil:photo";

/** Tasks from photos (any subject) — counted together for the parent report. */
export function loadPhotoStat(): TopicStat {
  return read<TopicStat>(PHOTO_KEY) ?? { tries: 0, selfSolved: 0, helpSum: 0 };
}

export function recordPhotoTask(solved: boolean, maxLevel: number) {
  const before = counts();
  const s = loadPhotoStat();
  write(PHOTO_KEY, { tries: s.tries + 1, selfSolved: s.selfSolved + (solved && maxLevel < 3 ? 1 : 0), helpSum: s.helpSum + maxLevel });
  markToday();
  if (!solved) return;
  countToday("photo");
  countDeed(maxLevel > 0 ? "fought" : "alone");
  award(before);
}

/** Tasks solved by the child alone, in maths and from photos. */
export const tasksSolved = () => [...Object.values(loadProgress()), loadPhotoStat()].reduce((n, s) => n + (s?.selfSolved ?? 0), 0);

/** Tasks solved by the child, stories and English books read, topics of the world explored, in all the time. */
export const solvedCount = () => tasksSolved() + loadReading().stories + Object.keys(englishBooks()).length + Object.keys(worldTopics()).length;

/** Tasks of one topic solved by the child alone that make the topic learned. */
export const TOPIC_GOAL = 5;

/** How far a topic is, 0 to 1. It only grows. */
export const topicShare = (t: Topic) => Math.min(1, (loadProgress()[t]?.selfSolved ?? 0) / TOPIC_GOAL);

export interface SubjectProgress {
  done: number;
  total: number;
  share: number;
}

/** Topics of the grade learned in maths, stories and English books read, topics of the world explored. */
export function subjectProgress(grade: Grade): { math: SubjectProgress; reading: SubjectProgress; english: SubjectProgress; world: SubjectProgress; all: number } {
  const shares = TOPICS_BY_GRADE[grade].map(topicShare);
  const have = storiesRead();
  const stories = storiesFor(grade);
  const read = stories.filter((s) => have.includes(s.id)).length;
  const books = englishFor(grade);
  const booksDone = englishBooks();
  const english = books.filter((b) => b.id in booksDone).length;
  const topics = worldFor(grade);
  const topicsDone = worldTopics();
  const world = topics.filter((x) => x.id in topicsDone).length;
  const sum = shares.reduce((a, b) => a + b, 0);
  return {
    math: { done: shares.filter((x) => x >= 1).length, total: shares.length, share: sum / Math.max(shares.length, 1) },
    reading: { done: read, total: stories.length, share: read / Math.max(stories.length, 1) },
    english: { done: english, total: books.length, share: english / Math.max(books.length, 1) },
    world: { done: world, total: topics.length, share: world / Math.max(topics.length, 1) },
    all: (sum + read + english + world) / Math.max(shares.length + stories.length + books.length + topics.length, 1),
  };
}

/** Topics the child handles well: mostly solved without the "together" step. */
export function strongTopics(grade: Grade): Topic[] {
  const all = loadProgress();
  return TOPICS_BY_GRADE[grade].filter((t) => {
    const s = all[t];
    return !!s && s.tries >= 2 && s.selfSolved / s.tries >= 0.7 && s.helpSum / s.tries < 2;
  });
}

/** `own`: a task the child brought, not one from the app. */
export function recordResult(topic: Topic, solved: boolean, maxLevel: number, own = false) {
  const before = counts();
  markToday();
  const all = loadProgress();
  const s = all[topic] ?? { tries: 0, selfSolved: 0, helpSum: 0 };
  s.tries += 1;
  if (solved && maxLevel < 3) s.selfSolved += 1;
  s.helpSum += maxLevel;
  all[topic] = s;
  write(PROGRESS_KEY, all);
  if (!solved) return;
  studied("math");
  countDeed(maxLevel > 0 ? "fought" : "alone");
  if (own && maxLevel < 3) countDeed("own");
  award(before);
}

/** A number game played to the end. */
export function recordGame() {
  const before = counts();
  countDeed("games");
  markToday();
  award(before);
}

/** A 10-minute lesson done to the end. Its tasks are counted one by one already, so the atlas does not grow again. */
export function recordSession() {
  const before = counts();
  countDeed("sessions");
  award(before, { row: false });
}

/** Topics that need more practice: low self-solved share or a lot of help. */
export function weakTopics(grade: Grade): Topic[] {
  const all = loadProgress();
  return TOPICS_BY_GRADE[grade].filter((t) => {
    const s = all[t];
    if (!s || s.tries < 2) return false;
    return s.selfSolved / s.tries < 0.6 || s.helpSum / s.tries >= 2;
  });
}

/** How many topics not learned yet are open at the same time. */
const OPEN_TOPICS = 3;

/**
 * Topics for a 10-minute session, in the order of the programme: weak topics
 * come back first (mastery), then up to three next topics that are not learned
 * yet, then topics met before (spiral review). A child never jumps to
 * fractions before numbers.
 */
export function sessionTopics(grade: Grade, n: number, r: () => number = Math.random): Topic[] {
  const all = TOPICS_BY_GRADE[grade];
  const progress = loadProgress();
  const out = weakTopics(grade).slice(0, Math.ceil(n / 2));
  const add = (ts: Topic[]) => {
    for (const t of ts) if (out.length < n && !out.includes(t)) out.push(t);
  };
  const next = all.filter((t) => topicShare(t) < 1).slice(0, OPEN_TOPICS);
  add(next);
  add(all.filter((t) => (progress[t]?.tries ?? 0) > 0).sort(() => r() - 0.5));
  // A new child knows few topics: the same ones again, with other numbers.
  const base = [...out];
  for (let i = 0; out.length < n; i++) out.push(base[i % base.length]);
  return out;
}
