"use client";

import { earned, medals } from "@/lib/medals";
import { tr, type Key } from "@/lib/i18n";
import {
  CANDIES_PER_STICKER,
  LEVEL_AVATARS,
  LEVEL_NAMES,
  LEVELS,
  nextLevel,
  stepOf,
  STICKERS,
  stickersFor,
  type Rewards,
} from "@/lib/rewards";
import type { Lang } from "@/lib/types";
import { Badge, Bar, Candy, Crown, Medal } from "./Art";

export type AlbumTab = "medals" | "stickers" | "levels";
const TABS: [AlbumTab, Key][] = [
  ["medals", "medalsTab"],
  ["stickers", "stickersTitle"],
  ["levels", "levelsTab"],
];

/** The achievements: medals for work done, stickers, and levels with their avatars. */
export default function RewardsAlbum({
  lang,
  rewards,
  avatar,
  tab,
  onTab,
  onAvatar,
}: {
  lang: Lang;
  rewards: Rewards;
  avatar: string;
  tab: AlbumTab;
  onTab: (t: AlbumTab) => void;
  onAvatar: (a: string) => void;
}) {
  const { candies } = rewards;
  const have = stickersFor(candies).length;
  const step = stepOf(candies);
  const next = nextLevel(candies);
  const all = medals();

  return (
    <div className="stack">
      <div className="segments" role="group">
        {TABS.map(([id, label]) => (
          <button key={id} className={id === tab ? "on" : undefined} aria-pressed={id === tab} onClick={() => onTab(id)}>
            {tr(lang, label)}
          </button>
        ))}
      </div>

      <div className="album">
        <section className="album-top">
          <Medal />
          <h2>{tr(lang, "step").replace("{n}", String(step.step))}</h2>
          <div className="card candy-bar">
            <span>
              <Candy size={30} /> {candies} / {step.to} {tr(lang, "candies")}
            </span>
            <Bar share={(candies - step.from) / (step.to - step.from)} />
          </div>
        </section>

        {tab === "medals" && (
          <section className="card stack">
            <h2>
              {tr(lang, "medalsMine")} <span className="muted">· {all.filter(earned).length} / {all.length}</span>
            </h2>
            <div className="badges">
              {[...all].sort((a, b) => Number(earned(b)) - Number(earned(a))).map((m) => (
                <div key={m.id}>
                  <Badge icon={m.icon} tone={m.tone} on={earned(m)} />
                  <span>{tr(lang, m.title)}</span>
                  {!earned(m) && (
                    <small className="muted">
                      {m.have} / {m.need}
                    </small>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "stickers" && (
          <section className="card stack">
            <h2>
              {tr(lang, "stickersTitle")} <span className="muted">· {have} / {STICKERS.length}</span>
            </h2>
            <small className="muted">{tr(lang, "stickerEvery").replace("{n}", String(CANDIES_PER_STICKER))}</small>
            <div className="sticker-grid">
              {STICKERS.map((s, i) => (
                <span key={i} className={`sticker${i < have ? "" : " locked"}`} aria-label={i < have ? s : "?"}>
                  {i < have ? s : "?"}
                </span>
              ))}
            </div>
          </section>
        )}

        {tab === "levels" && (
          <section className="card stack">
            <h2>{tr(lang, "avatarsTitle")}</h2>
            {LEVELS.map((l) => {
              const open = candies >= l.at;
              return (
                <div key={l.level} className={`row level-row${open ? "" : " locked"}`}>
                  <span className="medal">{l.medal}</span>
                  <b style={{ flex: 1 }}>
                    {LEVEL_NAMES[l.level][lang]} <span className="muted">· {l.at} 🍬</span>
                  </b>
                  {open ? (
                    LEVEL_AVATARS[l.level].map((a) => (
                      <button key={a} className={`pick hero-pick${a === avatar ? " on" : ""}`} aria-pressed={a === avatar} onClick={() => onAvatar(a)}>
                        {a}
                      </button>
                    ))
                  ) : (
                    <span style={{ fontSize: 28 }} title={tr(lang, "lockedAt").replace("{level}", LEVEL_NAMES[l.level][lang])}>
                      🔒
                    </span>
                  )}
                </div>
              );
            })}
            {candies >= LEVELS[0].at && <small className="muted">{tr(lang, "pickHero")}</small>}
          </section>
        )}
      </div>

      {next && (
        <section className="card next-goal">
          <Crown />
          <span className="list-words">
            <b>{tr(lang, "nextGoal")}</b>
            <span>{tr(lang, "toNext").replace("{level}", LEVEL_NAMES[next.level][lang]).replace("{n}", String(next.need))}</span>
            <Bar share={candies / (candies + next.need)} />
          </span>
        </section>
      )}
      <p className="muted small-note">{tr(lang, "howEarn")}</p>
    </div>
  );
}
