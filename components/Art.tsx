// The drawn pictures of the design: coloured tiles for the subjects, the
// candy, the star, the open book. All are small, so they stay
// sharp and cost a weak phone nothing.

import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

export type Tone = "violet" | "blue" | "green" | "amber" | "pink" | "teal" | "orange" | "grey";

/** The clay tile of a subject or an activity, with an icon or a number on it. */
export function Tile({ icon, tone, size = 56, children }: { icon?: IconName; tone: Tone; size?: number; children?: ReactNode }) {
  return (
    <span className={`tile tone-${tone}`} style={{ width: size, height: size, fontSize: size * 0.46 }} aria-hidden>
      {icon ? <Icon name={icon} size={Math.round(size * 0.5)} /> : children}
    </span>
  );
}

export function Candy({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <g transform="rotate(-24 20 20)">
        <path d="M10 20L1 12q2 8 0 16zM30 20l9-8q-2 8 0 16z" fill="#e8407a" stroke="#e8407a" strokeWidth="2.500" strokeLinejoin="round" />
        <circle cx="20" cy="20" r="12" fill="#f45c93" />
        <path d="M15.500 10q-5 10 0 20M24.500 10q-5 10 0 20" fill="none" stroke="#ffd9e6" strokeWidth="3.600" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const STAR = "M50 24l8.500 17.200 19 2.800-13.800 13.400 3.300 18.900L50 67.400l-17 8.900 3.300-18.900L22.500 44l19-2.800z";

export function StarArt({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="18 20 64 60" width={size} height={size} aria-hidden>
      <path d={STAR} fill="#fcc534" stroke="#f0982a" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

/** A bar of progress, `share` from 0 to 1. */
export function Bar({ share, label }: { share: number; label?: boolean }) {
  const p = Math.round(Math.min(1, Math.max(0, share)) * 100);
  return (
    <span className="bar-line-p" aria-hidden={!label}>
      <span className="level-track">
        <i style={{ width: `${p}%` }} />
      </span>
      {label && <b>{p}%</b>}
    </span>
  );
}

/** An open book: the textbooks screen while it is empty. */
export function OpenBookArt() {
  return (
    <svg className="open-book-art" viewBox="0 0 300 220" aria-hidden>
      <ellipse cx="150" cy="128" rx="140" ry="84" fill="#e4d8fb" />
      <g fill="none" stroke="#ffc542" strokeWidth="11" strokeLinecap="round">
        <path d="M150 14v30M108 24l12 26M192 24l-12 26" />
      </g>
      <path d="M36 94l114 22 114-22 12 92-126 18-126-18z" fill="#5b2db6" />
      <path d="M36 94l114 22v88L24 186z" fill="#7440cf" />
      <path d="M150 112c-26-28-64-34-102-28L40 172c40-6 80-2 110 20z" fill="#fff" />
      <path d="M150 112c26-28 64-34 102-28l8 88c-40-6-80-2-110 20z" fill="#f6f0ff" />
      <path d="M150 112v80" stroke="#d6c6f5" strokeWidth="4" />
      <g fill="none" stroke="#c9b6f5" strokeWidth="6" strokeLinecap="round">
        <path d="M66 104c20-1 42 3 62 16M63 124c22-1 44 4 65 17M61 145c22-1 46 4 67 17" />
        <path d="M234 104c-20-1-42 3-62 16M237 124c-22-1-44 4-65 17M239 145c-22-1-46 4-67 17" />
      </g>
    </svg>
  );
}
