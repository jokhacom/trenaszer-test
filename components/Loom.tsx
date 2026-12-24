"use client";

import { useEffect, useState, type CSSProperties } from "react";

/**
 * How far the child is in a lesson: a narrow loom. The atlas grows from the
 * left when a step is done and stands still otherwise, so it does not
 * distract from the task.
 */
export default function Loom({ done, total, label, word, at = done + 1 }: { done: number; total: number; label: string; word?: string; /** The step the child is at now. */ at?: number }) {
  const share = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <div className="loom-row">
      <div
        className="loom"
        style={{ "--woven": `${share * 100}%` } as CSSProperties}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(done, total)}
      >
        <span className="loom-threads">
          <span className="loom-cloth" />
        </span>
      </div>
      <span className="loom-count" aria-hidden>
        {word}
        <b>
          {Math.min(at, total)} / {total}
        </b>
      </span>
    </div>
  );
}

/** The cloth the child saw last: the new rows grow from there when the home screen opens again. */
let seen: number | null = null;

/** The big loom of the home screen; `share` of its cloth is woven (0 to 1). */
export function BigLoom({ share }: { share: number }) {
  const [shown, setShown] = useState(seen !== null && seen < share ? seen : share);
  useEffect(() => {
    seen = share;
    // After the first picture, so that the browser has something to move from.
    const timer = setTimeout(() => setShown(share), 250);
    return () => clearTimeout(timer);
  }, [share]);
  return (
    <span className="big-loom" aria-hidden>
      <span style={{ clipPath: `inset(0 0 ${(1 - shown) * 100}% 0)` }} />
    </span>
  );
}
