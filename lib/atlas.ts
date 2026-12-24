// The atlas of knowledge: every solved task or finished game weaves one row of
// the cloth on the home screen's loom. Ten rows make a whole cloth, then a new
// one starts; nothing is ever taken away. The rows are kept on this device; on
// a new one they start from the solved tasks that came with the progress.

const KEY = "mirodil:woven";

/** Rows in a whole cloth. */
export const CLOTH_ROWS = 10;

export function rowsWoven(): number {
  try {
    const w = JSON.parse(localStorage.getItem(KEY) ?? "null") as { rows?: number } | null;
    return Math.max(0, Math.floor(Number(w?.rows) || 0));
  } catch {
    return 0;
  }
}

function keep(rows: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ rows }));
  } catch {
    // Storage is off: the cloth is not kept, the app still works.
  }
}

export const weaveRow = () => keep(rowsWoven() + 1);

/** Tasks known to be solved are never fewer rows than that. */
export function catchUp(solved: number) {
  if (solved > rowsWoven()) keep(solved);
}

/** The cloth on the loom now, and how many whole ones came before it. A finished cloth stays until the next row. */
export function clothOf(rows: number): { rows: number; finished: number } {
  const finished = Math.floor(rows / CLOTH_ROWS);
  const left = rows % CLOTH_ROWS;
  return left === 0 && finished > 0 ? { rows: CLOTH_ROWS, finished } : { rows: left, finished };
}
