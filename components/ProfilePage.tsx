"use client";

import { gradeLabel, LANG_NAMES, tr } from "@/lib/i18n";
import { AVATARS, HERO_NAMES, heroOf } from "@/lib/heroes";
import type { Profile } from "@/lib/progress";
import { stepOf } from "@/lib/rewards";
import { LANGS, type Grade, type Lang } from "@/lib/types";
import { Bar, Tile } from "./Art";
import { Avatar, Hero } from "./Hero";
import Icon, { type IconName } from "./Icon";

type Target = "welcome" | "results" | "parents";

/** The profile on a phone: what the side menu and the top row show on a wide screen. No name and no photo of the child. */
export default function ProfilePage({ profile, candies, onChange, onOpen }: { profile: Profile; candies: number; onChange: (p: Partial<Profile>) => void; onOpen: (s: Target) => void }) {
  const { lang, grade } = profile;
  const step = stepOf(candies);
  const hero = heroOf(profile.avatar);
  const rows: { to: Target; icon: IconName; label: string }[] = [
    { to: "results", icon: "chart", label: tr(lang, "resultsTitle") },
    { to: "welcome", icon: "gear", label: tr(lang, "profileSettings") },
  ];
  return (
    <div className="stack">
      <section className="profile-top wash-blue">
        <span className="face">
          <Avatar avatar={profile.avatar} />
        </span>
        <span className="list-words">
          <h2>{hero ? HERO_NAMES[hero][lang] : tr(lang, "yourHero")}</h2>
          <span>{tr(lang, "step").replace("{n}", String(step.step))}</span>
          <Bar share={(candies - step.from) / (step.to - step.from)} />
        </span>
      </section>

      <section className="stack">
        <h2>{tr(lang, "chooseAvatar")}</h2>
        <div className="hero-row">
          {AVATARS.map((a) => (
            <button key={a} className={a === hero ? "on" : undefined} aria-pressed={a === hero} aria-label={HERO_NAMES[a][lang]} onClick={() => onChange({ avatar: a })}>
              <Hero id={a} />
            </button>
          ))}
        </div>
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
        <Tile icon="people" tone="violet" size={58} />
        <span className="list-words">
          <b>{tr(lang, "navParents")}</b>
          <span className="muted">{tr(lang, "parentMore")}</span>
        </span>
        <Icon name="lock" />
      </button>
    </div>
  );
}
