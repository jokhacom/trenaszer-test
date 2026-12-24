// The drawn pictures of the design: coloured tiles for the subjects, the
// medal, the candy, the crown. All are small vector drawings, so they stay
// sharp and cost a weak phone nothing.

import type { CSSProperties } from "react";
import Icon, { type IconName } from "./Icon";

export type Tone = "violet" | "blue" | "green" | "amber" | "pink";

/** The coloured square of a subject or an activity. */
export function Tile({ icon, tone, size = 56 }: { icon: IconName; tone: Tone; size?: number }) {
  return (
    <span className={`tile tone-${tone}`} style={{ width: size, height: size, borderRadius: size * 0.3 } as CSSProperties} aria-hidden>
      {icon === "math" ? <Calculator size={size * 0.62} /> : <Icon name={icon} size={Math.round(size * 0.58)} />}
    </span>
  );
}

function Calculator({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <rect x="4" y="2" width="16" height="20" rx="3.500" fill="#fff" opacity=".28" />
      <rect x="6.500" y="4.500" width="11" height="4.500" rx="1.300" fill="#bfe1ff" />
      {[11.2, 14.7, 18.2].map((y) => [6.5, 10.6, 14.7].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="2.800" height="2.200" rx=".7" fill={x === 14.7 && y > 12 ? "#ffd36b" : "#fff"} />))}
    </svg>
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

/** The big gold medal of a level. */
export function Medal({ size = 170 }: { size?: number }) {
  return (
    <svg viewBox="-24 0 148 124" width={size} height={(size * 124) / 148} aria-hidden>
      <defs>
        <linearGradient id="medal-gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffd95a" />
          <stop offset="1" stopColor="#f59a1b" />
        </linearGradient>
      </defs>
      <path d="M26 78L8 112l15-1 8 12 17-33zM74 78l18 34-15-1-8 12-17-33z" fill="#e5484f" />
      <circle cx="50" cy="52" r="47" fill="#e98712" />
      <circle cx="50" cy="49" r="47" fill="url(#medal-gold)" />
      <circle cx="50" cy="49" r="35" fill="#f39a22" />
      <path d={STAR} fill="#ffdf62" stroke="#ffc22e" strokeWidth="5" strokeLinejoin="round" />
      {[
        [-14, 34],
        [-10, 74],
        [112, 26],
        [116, 68],
      ].map(([x, y]) => (
        <path key={y} d={`M${x} ${y - 8}l2.500 5.500 5.500 2.500-5.500 2.500-2.500 5.500-2.500-5.500-5.500-2.500 5.500-2.500z`} fill="#f9bd2f" />
      ))}
    </svg>
  );
}

export function Crown({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 56" width={size} height={(size * 56) / 64} aria-hidden>
      <path d="M8 46L4 18l15 11L32 8l13 21 15-11-4 28q-24 8-48 0z" fill="#fbbf34" stroke="#ef9a1f" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="5" cy="17" r="4.500" fill="#fdd15a" />
      <circle cx="59" cy="17" r="4.500" fill="#fdd15a" />
      <circle cx="32" cy="7" r="5" fill="#fdd15a" />
      <path d="M32 31l5 6-5 6-5-6z" fill="#ef6a4b" />
    </svg>
  );
}

export function Trophy({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <path d="M24 22H10q0 26 22 30M76 22h14q0 26-22 30" fill="none" stroke="#f0a024" strokeWidth="7" strokeLinecap="round" />
      <path d="M22 12h56q2 48-28 52Q20 60 22 12z" fill="#fcc534" />
      <path d="M32 18q0 26 12 36" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      <path d="M44 62h12v14H44z" fill="#eb9722" />
      <path d="M30 76h40l4 14H26z" fill="#f7b02c" />
      <path d="M50 22l4 8 9 1.300-6.500 6.300 1.500 9L50 42.400l-8 4.200 1.500-9L37 31.300l9-1.300z" fill="#fff3c4" />
    </svg>
  );
}

/** A medal for something done; a grey one is still ahead. */
export function Badge({ icon, tone, on, size = 78 }: { icon: IconName; tone: Tone; on: boolean; size?: number }) {
  return (
    <span className={`badge tone-${tone}${on ? "" : " off"}`} style={{ width: size, height: size * 1.1 }} aria-hidden>
      <span>
        <Icon name={icon} size={Math.round(size * 0.42)} />
      </span>
    </span>
  );
}

/** A green bar of progress, `share` from 0 to 1. */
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

/** The photo screen: a camera in front of a photograph. */
export function CameraArt() {
  return (
    <svg className="camera-art" viewBox="0 0 340 270" aria-hidden>
      <defs>
        <linearGradient id="cam-body" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7d68b4" />
          <stop offset="1" stopColor="#4a3780" />
        </linearGradient>
        <linearGradient id="cam-band" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5a4692" />
          <stop offset="1" stopColor="#3b2a6c" />
        </linearGradient>
        <linearGradient id="cam-lens" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#86d97c" />
          <stop offset="1" stopColor="#43a53c" />
        </linearGradient>
        <radialGradient id="cam-glass" cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#3f8f4a" />
          <stop offset="1" stopColor="#123f2a" />
        </radialGradient>
        <linearGradient id="cam-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a9d3fb" />
          <stop offset="1" stopColor="#e3f1ff" />
        </linearGradient>
        <clipPath id="cam-photo">
          <rect x="48" y="38" width="144" height="128" rx="12" />
        </clipPath>
      </defs>
      <ellipse cx="184" cy="246" rx="118" ry="13" fill="#5b2db6" opacity=".13" />
      <g transform="rotate(-9 120 110)">
        <rect x="36" y="30" width="168" height="176" rx="22" fill="#5b2db6" opacity=".12" />
        <rect x="36" y="24" width="168" height="176" rx="22" fill="#fff" stroke="#e2d6f8" strokeWidth="2" />
        <g clipPath="url(#cam-photo)">
          <rect x="48" y="38" width="144" height="128" fill="url(#cam-sky)" />
          <circle cx="82" cy="70" r="13" fill="#ffd765" />
          <path d="M40 150l44-44 32 30 34-46 54 62v24H40z" fill="#8bbdf0" />
          <path d="M40 158q40-28 78-6t84-8v34H40z" fill="#8fd486" />
        </g>
      </g>
      <g transform="rotate(5 204 170)">
        <path d="M160 92l8-14a12 12 0 0110-6h50a12 12 0 0110 6l8 14z" fill="#6a559f" />
        <rect x="122" y="80" width="30" height="16" rx="7" fill="#f6b93b" />
        <rect x="104" y="90" width="200" height="142" rx="30" fill="url(#cam-body)" />
        <path d="M104 134h200v52H104z" fill="url(#cam-band)" />
        <path d="M120 112a18 18 0 0118-14h72" fill="none" stroke="#b3a2dc" strokeWidth="5" strokeLinecap="round" opacity=".75" />
        <rect x="262" y="104" width="26" height="18" rx="7" fill="#efe8ff" />
        <circle cx="204" cy="162" r="58" fill="#efe8ff" />
        <circle cx="204" cy="162" r="48" fill="url(#cam-lens)" />
        <circle cx="204" cy="162" r="33" fill="url(#cam-glass)" />
        <path d="M184 154a22 22 0 0116-14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".85" />
        <circle cx="217" cy="176" r="5" fill="#a9eca0" opacity=".7" />
      </g>
      <g fill="none" stroke="#f9bd2f" strokeWidth="9" strokeLinecap="round">
        <path d="M256 50l7-20M281 63l17-14M293 86l21-4" />
      </g>
    </svg>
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
