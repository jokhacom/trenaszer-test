// What the child did on each day: for the three goals of today and the
// parent's chart of the last week. The counts only grow and hold no texts.

export const DAILY_KEY = "mirodil:daily";
export const DAILY_MAX = 60;

export interface Day {
  math?: number;
  read?: number;
  photo?: number;
  english?: number;
  world?: number;
  stickers?: number;
  /** From before the living stickers. */
  candies?: number;
}
export type Daily = Record<string, Day>;

export const dayKey = (at = Date.now()) => new Date(at).toISOString().slice(0, 10);

export function loadDaily(): Daily {
  try {
    const d = JSON.parse(localStorage.getItem(DAILY_KEY) ?? "null") as Daily | null;
    return d && typeof d === "object" && !Array.isArray(d) ? d : {};
  } catch {
    return {};
  }
}

export function countToday(what: keyof Day, n = 1, day = dayKey()) {
  if (n <= 0) return;
  const all = loadDaily();
  all[day] = { ...all[day], [what]: (all[day]?.[what] ?? 0) + n };
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(trimDaily(all)));
  } catch {
    // Storage is off: today's goals are not kept, the app still works.
  }
}

/** The newest days only. */
export function trimDaily(all: Daily): Daily {
  return Object.fromEntries(
    Object.entries(all)
      .filter(([d]) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-DAILY_MAX),
  );
}

/** How many days had work in two subjects or more. A photo can be of any subject, so it is not counted here. */
export const broadDays = () => Object.values(loadDaily()).filter((d) => [d.math, d.read, d.english, d.world].filter((n) => (n ?? 0) > 0).length >= 2).length;

export const tasksOf = (d: Day | undefined) => (d?.math ?? 0) + (d?.read ?? 0) + (d?.photo ?? 0) + (d?.english ?? 0) + (d?.world ?? 0);

/** Tasks done on each of the last `n` days, the oldest first. */
export function lastDays(n = 7, now = Date.now()): { day: string; tasks: number }[] {
  const all = loadDaily();
  return Array.from({ length: n }, (_, i) => {
    const day = dayKey(now - (n - 1 - i) * 86_400_000);
    return { day, tasks: tasksOf(all[day]) };
  });
}

export type Goal = { id: "math" | "read" | "sticker" | "photo"; done: boolean };

/** Three small goals for today. When every sticker is gold (`full`), a task of the child's own takes the place of a new look. */
export function goalsToday(full: boolean, day = dayKey()): Goal[] {
  const d = loadDaily()[day] ?? {};
  return [
    { id: "math", done: (d.math ?? 0) >= 2 },
    { id: "read", done: (d.read ?? 0) >= 1 },
    full && !d.stickers ? { id: "photo", done: (d.photo ?? 0) >= 1 } : { id: "sticker", done: (d.stickers ?? 0) >= 1 },
  ];
}
