"use client";

import { useRef, type CSSProperties } from "react";

/**
 * How far the child is: a strip of atlas on the loom. The dyed threads are
 * there from the start, and each finished step weaves its part of the strip.
 * It moves only then, so it does not distract from the task.
 */
export default function Loom({ done, total, label }: { done: number; total: number; label: string }) {
  const first = useRef(done);
  const share = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <div
      className="loom"
      style={{ "--woven": `${share * 100}%` } as CSSProperties}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={Math.min(done, total)}
    >
      <span className="loom-threads" />
      <span className="loom-cloth" />
      {share < 1 && (
        <span className="loom-edge">
          <i key={done} className={done !== first.current ? "go" : undefined} />
        </span>
      )}
    </div>
  );
}
