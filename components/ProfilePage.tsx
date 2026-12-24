"use client";

import { gradeLabel, LANG_NAMES, tr } from "@/lib/i18n";
import type { Profile } from "@/lib/progress";
import { stepOf } from "@/lib/rewards";
import { LANGS, type Grade, type Lang } from "@/lib/types";
import { Bar, Candy } from "./Art";
import Icon, { type IconName } from "./Icon";

type Target = "welcome" | "results" | "parents";

/** The profile on a phone: what the side menu and the top row show on a wide screen. No name and no photo of the child. */
export default function ProfilePage({ profile, candies, onChange, onOpen }: { profile: Profile; candies: number; onChange: (p: Partial<Profile>) => void; onOpen: (s: Target) => void }) {
  const { lang, grade } = profile;
  const step = stepOf(candies);
  const rows: { to: Target; icon: IconName; label: string }[] = [
    { to: "results", icon: "chart", label: tr(lang, "resultsTitle") },
    { to: "welcome", icon: "gear", label: tr(lang, "profileSettings") },
  ];
  return (
    <div className="stack">
      <section className="card profile-top">
        <span className="face">{profile.avatar}</span>
        <span className="list-words">
          <h2>{tr(lang, "step").replace("{n}", String(step.step))}</h2>
          <span className="muted profile-candies">
            <Candy size={22} /> {candies} / {step.to} {tr(lang, "candies")}
          </span>
          <Bar share={candies / step.to} />
        </span>
      </section>

      <section className="card menu-list">
        <label>
          <Icon name="book" size={28} />
          <span>{tr(lang, "profileGrade")}</span>
          <b>{gradeLabel(lang, grade)}</b>
          <Icon name="down" />
          <select value={grade} onChange={(e) => onChange({ grade: Number(e.target.value) as Grade })} aria-label={tr(lang, "chooseGrade")}>
            {([1, 2, 3, 4] as Grade[]).map((g) => (
              <option key={g} value={g}>
                {gradeLabel(lang, g)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <Icon name="globe" size={28} />
          <span>{tr(lang, "profileLang")}</span>
          <b>{LANG_NAMES[lang]}</b>
          <Icon name="down" />
          <select value={lang} onChange={(e) => onChange({ lang: e.target.value as Lang })} aria-label={tr(lang, "chooseLang")}>
            {LANGS.map((l) => (
              <option key={l} value={l}>
                {LANG_NAMES[l]}
              </option>
            ))}
          </select>
        </label>
      </section>

      <nav className="card menu-list">
        {rows.map((r) => (
          <button key={r.to} onClick={() => onOpen(r.to)}>
            <Icon name={r.icon} size={28} />
            <span>{r.label}</span>
            <Icon name="next" />
          </button>
        ))}
      </nav>

      <button className="subject wash-violet" onClick={() => onOpen("parents")}>
        <span className="tile tone-violet profile-parents">
          <Icon name="people" size={32} />
        </span>
        <span className="list-words">
          <b>{tr(lang, "navParents")}</b>
          <span className="muted">{tr(lang, "parentMore")}</span>
        </span>
        <Icon name="lock" />
      </button>
    </div>
  );
}
