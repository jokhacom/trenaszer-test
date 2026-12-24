"use client";

import { useMemo } from "react";

const COLORS = ["#c8102e", "#f2b90f", "#2b3a8c", "#0b7a53", "#0b7285"];

export default function Celebrate() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        delay: `${(i % 9) * 0.08}s`,
        color: COLORS[i % COLORS.length],
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <i key={i} style={{ left: p.left, animationDelay: p.delay, background: p.color }} />
      ))}
    </div>
  );
}
