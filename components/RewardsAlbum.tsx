"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { tr } from "@/lib/i18n";
import { medals } from "@/lib/medals";
import type { Profile } from "@/lib/progress";
import { avatarsFor, candiesKept, levelFor, picturesFor } from "@/lib/rewards";
import { favourite, LOOKS, medalsKept, STICKERS, wakeNow, type Look, type StickerId, type StickerState } from "@/lib/stickers";
import { Bar, Tile } from "./Art";
import Icon from "./Icon";
import Sticker, { Me } from "./Sticker";

const ShareSticker = dynamic(() => import("./ShareSticker"), { ssr: false });

/** The collection of living stickers: the chosen one large, and all the others. */
export default function RewardsAlbum({ profile, all, first, onFavourite }: { profile: Profile; all: StickerState[]; /** The sticker to begin with. */ first?: StickerId; onFavourite: (id: StickerId) => void }) {
  const { lang } = profile;
  const fav = favourite(profile, all);
  const [chosen, setChosen] = useState<StickerId>(first ?? fav?.id ?? "sam");
  const [share, setShare] = useState(false);
  const top = useRef<HTMLElement>(null);
  const one = all.find((s) => s.id === chosen) ?? all[0];
  const info = STICKERS[one.id];
  const alive = all.filter((s) => s.look > 0).length;

  const choose = (s: StickerState) => {
    setChosen(s.id);
    if (s.waits) wakeNow(s.id, (s.look + 1) as Look);
    const box = top.current?.getBoundingClientRect();
    if (box && box.top < 0) top.current!.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="stack">
      <div className="album">
        <section className="album-top wash-violet" ref={top}>
          {fav && <Me profile={profile} all={all} />}
          <Sticker key={`${one.id}${one.look}`} id={one.id} look={one.look} big />
          <h2>{info.name[lang]}</h2>
          <p>{info.deed[lang]}</p>
          <div className="looks">
            {info.at.map((n, i) => (
              <span key={n} className={one.look > i ? "on" : undefined}>
                <Sticker id={one.id} look={i + 1} still />
                <b>{LOOKS[i + 1][lang]}</b>
                <small>{one.look > i ? <Icon name="check" size={18} /> : `${Math.min(one.have, n)} / ${n}`}</small>
              </span>
            ))}
          </div>
          {one.waits ? (
            <button className="btn btn-primary btn-wide" onClick={() => choose(one)}>
              {tr(lang, "wakeButton")}
            </button>
          ) : one.look > 0 ? (
            <div className="album-do">
              {fav?.id === one.id ? (
                <span className="beside-now">
                  <Icon name="check" size={22} /> {tr(lang, "besideNow")}
                </span>
              ) : (
                <button className="btn btn-primary" onClick={() => onFavourite(one.id)}>
                  {tr(lang, "putBeside")}
                </button>
              )}
              <button className="btn btn-light" onClick={() => setShare(true)}>
                {tr(lang, "share")}
              </button>
            </div>
          ) : (
            <Bar share={one.have / info.at[0]} />
          )}
        </section>

        <section className="stack">
          <h2 className="head-line">
            {tr(lang, "stickersTitle")}
            <span>
              {alive} / {all.length}
            </span>
          </h2>
          <div className="sticker-grid">
            {all.map((s) => (
              <button key={s.id} className={`${s.id === one.id ? "on" : ""}${s.waits ? " waits" : ""}`} aria-pressed={s.id === one.id} onClick={() => choose(s)}>
                <Sticker id={s.id} look={s.look} />
                <b>{STICKERS[s.id].name[lang]}</b>
                <small className="muted">{s.waits ? tr(lang, "wakeButton") : s.next === null ? LOOKS[3][lang] : `${s.have} / ${s.next}`}</small>
              </button>
            ))}
          </div>
          <p className="muted small-note">{tr(lang, "howEarn")}</p>
          <FirstRewards lang={lang} />
        </section>
      </div>
      {share && one.look > 0 && <ShareSticker lang={lang} id={one.id} look={one.look} onClose={() => setShare(false)} />}
    </div>
  );
}

/** What the child earned before the living stickers: it stays for good. */
function FirstRewards({ lang }: { lang: Profile["lang"] }) {
  // Read after the first drawing: the numbers are on this device only.
  const [kept, setKept] = useState<{ candies: number; medals: string[] } | null>(null);
  useEffect(() => setKept({ candies: candiesKept(), medals: medalsKept() }), []);
  if (!kept || (!kept.candies && !kept.medals.length)) return null;
  const level = levelFor(kept.candies);
  return (
    <details className="card first-rewards">
      <summary>{tr(lang, "firstRewards")}</summary>
      <p>
        {level && `${level} `}
        {kept.candies} 🍬
      </p>
      {kept.medals.length > 0 && (
        <div className="badges">
          {medals()
            .filter((m) => kept.medals.includes(m.id))
            .map((m) => (
              <div key={m.id}>
                <Tile icon={m.icon} tone={m.tone} size={58} />
                <span>{tr(lang, m.title)}</span>
              </div>
            ))}
        </div>
      )}
      <p className="first-pictures">{[...new Set([...picturesFor(kept.candies), ...avatarsFor(kept.candies)])].join(" ")}</p>
    </details>
  );
}
