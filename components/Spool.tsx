import type { CSSProperties, ReactNode } from "react";

export type SpoolIcon = "photo" | "session" | "bar" | "bonds" | "times" | "read";

const ICONS: Record<SpoolIcon, ReactNode> = {
  photo: (
    <>
      <path d="M4 8h4l2-3h4l2 3h4v11H4z" />
      <circle cx="12" cy="13" r="3.4" />
    </>
  ),
  session: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l3 2M9 2h6" />
    </>
  ),
  bar: <path d="M3 6h18v5H3zM3 14h11v5H3zM12 6v5" />,
  bonds: <path d="M4 11l8-7 8 7v9H4zM12 13v7M4 13h16" />,
  times: <path d="M6 6l12 12M18 6L6 18" />,
  read: <path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14" />,
};

/** One thing to do on the home screen: a spool, whose own thread comes down from the cloth. */
export default function Spool({
  icon,
  color,
  place,
  of,
  title,
  text,
  onOpen,
}: {
  icon: SpoolIcon;
  color: string;
  place: number;
  of: number;
  title: string;
  text: string;
  onOpen: () => void;
}) {
  return (
    <button className="spool" style={{ "--c": color, "--row": place, "--lane": of - 1 - place } as CSSProperties} onClick={onOpen}>
      <span className="spool-thread" aria-hidden />
      <span className="spool-body" aria-hidden>
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[icon]}
        </svg>
      </span>
      <span className="spool-words">
        <b>{title}</b>
        <span>{text}</span>
      </span>
    </button>
  );
}
