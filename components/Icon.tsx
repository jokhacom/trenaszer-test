import type { ReactNode } from "react";

const PATHS = {
  home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  book: <path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14" />,
  letters: <path d="M2.500 18.500L8 5.500l5.500 13M4.600 14h6.800M21 11v7.500M21 14.700a3 3.600 0 11-6 0 3 3.600 0 016 0" />,
  star: <path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4l-5.6 3 1.1-6.3L3 9.7l6.2-.9z" />,
  people: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6zM16 5a3.2 3.2 0 010 6.200M18 14.500c2.2.8 3.5 2.7 3.5 5.5" />
    </>
  ),
  trophy: <path d="M7 4h10v5a5 5 0 01-10 0zM7 5H3.500c0 4 1.500 5.500 4 6M17 5h3.500c0 4-1.500 5.500-4 6M12 14v4M8 20.500h8M9.500 18h5" />,
  chart: <path d="M4 20V13h4v7zM10 20V8h4v12zM16 20V4h4v16z" />,
  calendar: <path d="M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4M8 15l2.500 2.500L16 13" />,
  lock: <path d="M5 11h14v9H5zM8 11V8a4 4 0 018 0v3M12 14.500v2" />,
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14c1 2 2.500 3 4 3s3-1 4-3M9 9.500v.01M15 9.500v.01" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.800l1.5 2.9 3.2-.8.9 3.1 3 1.3-1.4 2.7 1.4 2.7-3 1.3-.9 3.1-3.2-.8-1.5 2.9-1.5-2.9-3.2.8-.9-3.1-3-1.3 1.4-2.7-1.4-2.7 3-1.3.9-3.1 3.2.8z" />
    </>
  ),
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.900c.6.5.9 1.1.9 1.900h5.200c0-.8.3-1.4.9-1.900A6 6 0 0012 3z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z" />
    </>
  ),
  leaf: <path d="M20 4C11 4 5 7.500 5 13.500c0 3 2 5 5 5C16.500 18.500 20 13 20 4zM4 21c1.500-5 5-8.500 10-10.500" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.500 20.500c0-4.200 3.300-6.500 7.500-6.500s7.500 2.300 7.500 6.500" />
    </>
  ),
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  down: <path d="M6 9l6 6 6-6" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  check: <path d="M5 12.500l4.5 4.500L19 7.5" />,
  erase: <path d="M9 5h12v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5" />,
  sound: <path d="M4 9.500v5h3.500L12 19V5L7.5 9.500zM15.5 9a4.5 4.5 0 010 6M18.2 6.500a8 8 0 010 11" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.500 11a6.500 6.500 0 0013 0M12 17.500V21M9 21h6" />
    </>
  ),
  photo: (
    <>
      <path d="M3 8h4.500L9 5h6l1.5 3H21v11H3z" />
      <circle cx="12" cy="13" r="3.4" />
    </>
  ),
  image: (
    <>
      <rect x="3.500" y="4.500" width="17" height="15" rx="3" />
      <circle cx="9" cy="9.500" r="1.500" />
      <path d="M4 17l4.500-4 3.500 3 3.500-4 5 5" />
    </>
  ),
  flash: <path d="M13 3L5.500 13.500H11L10 21l8-11h-5.500z" />,
  math: <path d="M3.5 7h6M6.5 4v6M14.5 7h6M4.4 15l4.2 4.200M8.6 15l-4.2 4.200M14.5 17h6M17.5 14v.01M17.5 20v.01" />,
  timer: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l3 2M9 2h6" />
    </>
  ),
  bar: <path d="M3 6h18v5H3zM3 14h11v5H3zM12 6v5" />,
  bonds: <path d="M4 11l8-7 8 7v9H4zM12 13v7M4 13h16" />,
  times: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  swap: <path d="M4 9a8 8 0 0114-3.500L20 8M20 3.500V8h-4.500M20 15a8 8 0 01-14 3.500L4 16M4 20.500V16h4.500" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.500M12 7.500v.01" />
    </>
  ),
  games: <path d="M8 7h8a5 5 0 015 5v2a3.5 3.5 0 01-6.5 1.800h-5A3.5 3.5 0 013 14v-2a5 5 0 015-5zM8 10v4M6 12h4M16 11v.01M17.5 13v.01" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

/** The line icons of the app, all of one weight. */
export default function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
