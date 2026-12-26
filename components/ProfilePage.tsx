"use client";

import { gradeLabel, LANG_NAMES, tr } from "@/lib/i18n";
import { AVATARS, HERO_NAMES, heroOf } from "@/lib/heroes";
import type { Profile } from "@/lib/progress";
import { favourite, STICKERS, type StickerState } from "@/lib/stickers";
import { LANGS, type Grade, type Lang } from "@/lib/types";
import { Tile } from "./Art";
import { Hero } from "./Hero";
import Icon, { type IconName } from "./Icon";
import Sticker, { Me } from "./Sticker";

type Target = "welcome" | "results" | "parents";

/** The profile on a phone: what the side menu and the top row show on a wide screen. No name and no photo of the child. */
export default function ProfilePage({ profile, all, onChange, onOpen }: { profile: Profile; all: StickerState[]; onChange: (p: Partial<Profile>) => void; onOpen: (s: Target) => void }) {
  const { lang, grade } = profile;
  const hero = heroOf(profile.avatar);
  const alive = all.filter((s) => s.look > 0);
  const fav = favourite(profile, all);
  const rows: { to: Target; icon: IconName; label: string }[] = [
    { to: "results", icon: "chart", label: tr(lang, "resultsTitle") },
    { to: "welcome", icon: "gear", label: tr(lang, "profileSettings") },
  ];
  return (
    <div className="stack">
      <section className="profile-top wash-blue">
        <Me profile={profile} all={all} />
        <span>
          {gradeLabel(lang, grade)}, {tr(lang, "stickersOf").replace("{a}", String(alive.length)).replace("{b}", String(all.length))}
        </span>
      </section>

      {alive.length > 0 && (
        <section className="stack">
          <h2>{tr(lang, "stickerBeside")}</h2>
          <div className="beside-row">
            {alive.map((s) => (
              <button key={s.id} className={s.id === fav?.id ? "on" : undefined} aria-pressed={s.id === fav?.id} aria-label={STICKERS[s.id].name[lang]} onClick={() => onChange({ sticker: s.id })}>
                <Sticker id={s.id} look={s.look} />
              </button>
            ))}
          </div>
        </section>
      )}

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
        {/* The landing page. The parent stays signed in. */}
        <a href="/">
          <Icon name="home" size={28} />
          <span>{tr(lang, "toLanding")}</span>
          <Icon name="next" />
        </a>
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
