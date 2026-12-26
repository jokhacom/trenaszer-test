// What the cloud keeps for a family, and how two copies are joined: the
// progress from this phone and the progress already in the cloud (from
// another phone, or from before the parent logged in).

import { trimDaily, type Daily } from "./daily";
import { mergeHistory, type HistoryEntry } from "./history";
import type { TopicStat } from "./progress";

/** localStorage keys that travel to the cloud. */
export const SYNCED_KEYS = [
  "mirodil:profile",
  "mirodil:progress",
  "mirodil:reading",
  "mirodil:days",
  "mirodil:photo",
  "mirodil:rewards",
  "mirodil:methods",
  "mirodil:reflect",
  "mirodil:history",
  "mirodil:stories",
  "mirodil:daily",
  "mirodil:english",
  "mirodil:world",
  "mirodil:deeds",
  "mirodil:stickers",
] as const;

export type Snapshot = Partial<Record<(typeof SYNCED_KEYS)[number], unknown>>;

type Counts = Record<string, number>;

/** Field by field, the bigger number: counts only grow, so neither copy loses work. */
function maxCounts(a: unknown, b: unknown): Counts | undefined {
  const x = (a ?? {}) as Counts;
  const y = (b ?? {}) as Counts;
  if (!a && !b) return undefined;
  const out: Counts = {};
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) out[k] = Math.max(Number(x[k]) || 0, Number(y[k]) || 0);
  return out;
}

export function merge(local: Snapshot, remote: Snapshot): Snapshot {
  const out: Snapshot = {};
  // The profile on this phone wins: the child chose it here.
  const profile = local["mirodil:profile"] ?? remote["mirodil:profile"];
  if (profile) out["mirodil:profile"] = profile;

  const lp = (local["mirodil:progress"] ?? {}) as Record<string, TopicStat>;
  const rp = (remote["mirodil:progress"] ?? {}) as Record<string, TopicStat>;
  const progress: Record<string, Counts> = {};
  for (const topic of new Set([...Object.keys(lp), ...Object.keys(rp)])) {
    progress[topic] = maxCounts(lp[topic], rp[topic])!;
  }
  if (Object.keys(progress).length) out["mirodil:progress"] = progress;

  // Candies only grow, so the larger count is right; the later bonus day too.
  const lr = local["mirodil:rewards"] as { candies?: number; bonusDay?: string } | undefined;
  const rr = remote["mirodil:rewards"] as { candies?: number; bonusDay?: string } | undefined;
  if (lr || rr) {
    const days = [lr?.bonusDay, rr?.bonusDay].filter((d): d is string => typeof d === "string").sort();
    out["mirodil:rewards"] = {
      candies: Math.max(Number(lr?.candies) || 0, Number(rr?.candies) || 0),
      ...(days.length ? { bonusDay: days[days.length - 1] } : {}),
    };
  }

  // Counts per kind of help, and the child's own "how I solved it / how it felt".
  for (const key of ["mirodil:methods", "mirodil:reflect"] as const) {
    const l = (local[key] ?? {}) as Record<string, Counts>;
    const r = (remote[key] ?? {}) as Record<string, Counts>;
    const joined: Record<string, Counts> = {};
    for (const m of new Set([...Object.keys(l), ...Object.keys(r)])) joined[m] = maxCounts(l[m], r[m])!;
    if (Object.keys(joined).length) out[key] = joined;
  }

  for (const key of ["mirodil:reading", "mirodil:photo", "mirodil:english", "mirodil:world", "mirodil:deeds"] as const) {
    const m = maxCounts(local[key], remote[key]);
    if (m) out[key] = m;
  }

  // Stickers: the brighter look, and the old medals from both phones.
  const lk = local["mirodil:stickers"] as { seen?: unknown; medals?: unknown } | undefined;
  const rk = remote["mirodil:stickers"] as { seen?: unknown; medals?: unknown } | undefined;
  if (lk || rk) {
    const medals = [...new Set([lk?.medals, rk?.medals].flatMap((m) => (Array.isArray(m) ? m : [])))].filter((x) => typeof x === "string" && x.length < 20).slice(0, 20);
    out["mirodil:stickers"] = { seen: maxCounts(lk?.seen, rk?.seen) ?? {}, ...(medals.length ? { medals } : {}) };
  }

  // "My tasks": one entry per task, newest first.
  const lh = local["mirodil:history"];
  const rh = remote["mirodil:history"];
  if (Array.isArray(lh) || Array.isArray(rh)) {
    const joined = mergeHistory(Array.isArray(lh) ? (lh as HistoryEntry[]) : [], Array.isArray(rh) ? (rh as HistoryEntry[]) : []);
    if (joined.length) out["mirodil:history"] = joined;
  }

  const ls = local["mirodil:stories"];
  const rs = remote["mirodil:stories"];
  const stories = [...new Set([...(Array.isArray(ls) ? ls : []), ...(Array.isArray(rs) ? rs : [])])].filter((x) => typeof x === "string" && x.length < 60).slice(0, 200);
  if (stories.length) out["mirodil:stories"] = stories;

  const ld = (local["mirodil:daily"] ?? {}) as Record<string, unknown>;
  const rd = (remote["mirodil:daily"] ?? {}) as Record<string, unknown>;
  const daily = trimDaily(Object.fromEntries([...new Set([...Object.keys(ld), ...Object.keys(rd)])].map((d) => [d, maxCounts(ld[d], rd[d]) ?? {}])) as Daily);
  if (Object.keys(daily).length) out["mirodil:daily"] = daily;

  const days = [...new Set([...((local["mirodil:days"] as string[]) ?? []), ...((remote["mirodil:days"] as string[]) ?? [])])]
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .slice(-60);
  if (days.length) out["mirodil:days"] = days;
  return out;
}
