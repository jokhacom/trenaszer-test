import type { CSSProperties } from "react";

/**
 * How far the child is: a strip of soft atlas. A pale pattern is there from
 * the start, and each finished step fills in its part. It moves only then, so
 * it does not distract from the task.
 */
export default function Loom({ done, total, label }: { done: number; total: number; label: string }) {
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
      <span className={`loom-cloth${share === 1 ? " whole" : ""}`} />
    </div>
  );
}
