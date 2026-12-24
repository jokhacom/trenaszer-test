// The atlas of the day: every solved task or finished game weaves one row of
// the cloth that hangs on the home screen. A new day starts a new cloth;
// nothing is ever taken away for a missed day. Kept on this device only.

const KEY = "mirodil:woven";

/** With this many rows the cloth of the day hangs at its full length. */
export const FULL_ROWS = 5;

export const dayOf = (d = new Date()) => d.toISOString().slice(0, 10);

export function rowsWoven(today = dayOf()): number {
  try {
    const w = JSON.parse(localStorage.getItem(KEY) ?? "null") as { day?: string; rows?: number } | null;
    return w?.day === today ? Math.max(0, Math.floor(Number(w.rows) || 0)) : 0;
  } catch {
    return 0;
  }
}

export function weaveRow(today = dayOf()) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: today, rows: rowsWoven(today) + 1 }));
  } catch {
    // Storage is off: the cloth is not kept, the app still works.
  }
}

/** How much of the cloth is woven, from 0 to 1. */
export const wovenShare = (rows: number) => Math.min(1, Math.max(0, rows / FULL_ROWS));
