// The light background of the first screens: a sky over an old Uzbek city,
// slow clouds and a kite (varrak). Never shown while a child solves a task.

function Cloud({ className }: { className: string }) {
  return (
    <svg className={`sky-cloud ${className}`} viewBox="0 0 100 45">
      <path d="M14 44a13 13 0 0 1 2-26 18 18 0 0 1 33-7 14 14 0 0 1 24 8 13 13 0 0 1 13 25z" fill="#fff" />
    </svg>
  );
}

export default function Sky() {
  return (
    <div className="sky" aria-hidden>
      <span className="sky-sun" />
      <Cloud className="a" />
      <Cloud className="b" />
      <Cloud className="c" />
      <span className="sky-city" />
      <svg className="sky-hill" viewBox="0 0 390 60" preserveAspectRatio="none">
        <path d="M0 22Q110 -16 210 16T390 4V60H0z" fill="#fff7ea" />
      </svg>
      <svg className="sky-kite" viewBox="0 0 60 120">
        <path d="M30 2L56 34 30 66 4 34z" fill="#d81b6a" stroke="#2b2340" strokeWidth="3" strokeLinejoin="round" />
        <path d="M30 14L46 34 30 54 14 34z" fill="#f6b71a" />
        <path d="M30 24L38 34 30 44 22 34z" fill="#1e6bd6" />
        <path d="M30 66q14 14 0 26t4 26" stroke="#2b2340" strokeWidth="2" fill="none" />
        <path d="M22 84l16 6-1-9-14 11zM24 104l15 4-2-8-12 10z" fill="#d81b6a" />
      </svg>
    </div>
  );
}
