"use client";

import { useState } from "react";
import { loadSession } from "@/lib/cloud";
import { gradeLabel, tr } from "@/lib/i18n";
import { setVoiceInput, voiceInputOn } from "@/lib/listen";
import type { Profile } from "@/lib/progress";
import { favourite, raysOf, type StickerState } from "@/lib/stickers";
import type { Lang } from "@/lib/types";
import CloudCard from "./CloudCard";
import Icon, { type IconName } from "./Icon";
import Results from "./Results";
import { RayFace } from "./Sticker";

const example = () => {
  const n = () => 12 + Math.floor(Math.random() * 8);
  return [n(), n()] as const;
};

/** A question that a child of grades 1–4 does not answer quickly: the parents' section stays closed for them. */
export function ParentGate({ lang, title, note, button, onOpen }: { lang: Lang; title?: string; note?: string; button?: string; onOpen: () => void }) {
  const [q, setQ] = useState(example);
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <form
      className="card stack gate"
      onSubmit={(e) => {
        e.preventDefault();
        if (Number(text.trim()) === q[0] * q[1]) return onOpen();
        setWrong(true);
        setText("");
        setQ(example());
      }}
    >
      <span className="gate-lock">
        <Icon name="lock" size={40} />
      </span>
      <h2>{title ?? tr(lang, "gateTitle")}</h2>
      {note && (
        <p>
          {note} <a href={`/privacy?lang=${lang}`}>{tr(lang, "privacyLink")}</a>
        </p>
      )}
      <p role="status">{tr(lang, wrong ? "gateWrong" : note ? "voiceGateSolve" : "gateText")}</p>
      <label>
        <b>
          {q[0]} × {q[1]} =
        </b>
        <input className="answer-input" inputMode="numeric" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} aria-label={`${q[0]} × ${q[1]}`} />
      </label>
      <button className="btn btn-primary btn-wide" disabled={!text.trim()}>
        {button ?? tr(lang, "gateOpen")} <Icon name="arrow" />
      </button>
    </form>
  );
}

/** The parents' section: the child's results, the detailed report, the history, the settings and the account. */
export default function Parents({
  profile,
  all,
  cloud,
  notice,
  askPassword,
  onLoggedIn,
  onOpen,
}: {
  profile: Profile;
  all: StickerState[];
  /** Parents can log in and keep progress in the cloud. */
  cloud: boolean;
  /** Logged in by a "forgot password" letter: open the new-password form. */
  askPassword?: boolean;
  onLoggedIn?: () => void;
  /** A message after the login link brought the parent back. */
  notice?: string | null;
  onOpen: (s: "report" | "history" | "welcome" | "mybooks") => void;
}) {
  const { lang } = profile;
  // The numbers are read again after the cloud copy arrives.
  const [, setSynced] = useState(0);
  const [voice, setVoice] = useState(voiceInputOn);
  const rows: { to: "report" | "history" | "welcome" | "mybooks"; icon: IconName; label: string }[] = [
    { to: "report", icon: "chart", label: tr(lang, "reportTitle") },
    { to: "history", icon: "timer", label: tr(lang, "historyTitle") },
    { to: "mybooks", icon: "book", label: tr(lang, "bookShelf") },
    { to: "welcome", icon: "gear", label: tr(lang, "settings") },
  ];
  return (
    <div className="stack">
      {(notice || askPassword) && cloud && <CloudCard lang={lang} notice={notice} askPassword={askPassword} onLoggedIn={onLoggedIn} onSynced={() => setSynced((n) => n + 1)} />}
      <button className="subject" onClick={() => onOpen("welcome")}>
        <RayFace avatar={profile.avatar} fav={favourite(profile, all)} rays={raysOf(all)} />
        <span className="list-words">
          <b>{gradeLabel(lang, profile.grade)}</b>
          <span className="muted">{tr(lang, "parentMore")}</span>
        </span>
        <Icon name="next" />
      </button>
      <Results profile={profile} />
      <nav className="card menu-list">
        {rows.map((r) => (
          <button key={r.to} onClick={() => onOpen(r.to)}>
            <Icon name={r.icon} size={28} />
            <span>{r.label}</span>
            <Icon name="next" />
          </button>
        ))}
        {voice && (
          <button
            onClick={() => {
              setVoiceInput(false);
              setVoice(false);
            }}
          >
            <Icon name="mic" size={28} />
            <span>{tr(lang, "voiceTurnOff")}</span>
          </button>
        )}
      </nav>
      {cloud && !(notice || askPassword) && <CloudCard lang={lang} onLoggedIn={onLoggedIn} onSynced={() => setSynced((n) => n + 1)} />}
      {!cloud && (
        // Login is not set up on this site yet: tell the owner where to look instead of hiding it silently.
        <p className="muted small-note">
          ☁️ {tr(lang, "cloudNotSetUp")} <a href="/check">/check</a>
        </p>
      )}
      <p className="muted small-note">🔒 {tr(lang, cloud && loadSession() ? "parentPrivacyCloud" : "parentPrivacy")}</p>
    </div>
  );
}
