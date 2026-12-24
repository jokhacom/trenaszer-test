"use client";

import { useEffect, useState, type CSSProperties } from "react";

/** The cloth the child saw last: the new rows grow from there when the loom is on screen again. */
let seen: number | null = null;

/**
 * The loom of the atlas of knowledge: wood around bare threads, the cloth
 * grows from the left. `share` of it is woven (0 to 1).
 */
export default function Loom({ share }: { share: number }) {
  const [shown, setShown] = useState(seen !== null && seen < share ? seen : share);
  useEffect(() => {
    seen = share;
    // After the first picture, so that the browser has something to move from.
    const timer = setTimeout(() => setShown(share), 250);
    return () => clearTimeout(timer);
  }, [share]);
  return (
    <span className="loom" style={{ "--woven": `${shown * 100}%` } as CSSProperties} aria-hidden>
      <span className="loom-threads">
        <span className="loom-cloth" />
      </span>
    </span>
  );
}
