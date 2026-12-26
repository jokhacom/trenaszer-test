"use client";

import { useEffect, useRef, useState } from "react";
import { BackLevel, useBackSteps } from "@/lib/back";
import { canFilm, HEIGHT, makeFilm, WIDTH } from "@/lib/film";
import { tr } from "@/lib/i18n";
import { SITE_DOMAIN } from "@/lib/site";
import { STICKERS, type Look, type StickerId } from "@/lib/stickers";
import type { Lang } from "@/lib/types";
import Icon from "./Icon";
import { ParentGate } from "./Parents";
import { addPlayer, fullMotion, loadStickers, type Engines, type StoryWords } from "./stickers";

/** The moment of the film that makes the best picture. */
const BEST = 4;

/** Gives a file to the phone's own "share" window; where there is none, saves it. */
async function send(blob: Blob, name: string) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      // Closed without sending: that is fine.
      if ((e as Error).name !== "AbortError") throw e;
    }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

/**
 * The picture and the film for Stories and Telegram. Only a grown-up gets here,
 * past the parents' question. No name and no photo of the child is on them.
 */
export default function ShareSticker(props: { lang: Lang; id: StickerId; look: Look; onClose: () => void }) {
  return (
    <BackLevel.Provider value={90}>
      <Window {...props} />
    </BackLevel.Provider>
  );
}

function Window({ lang, id, look, onClose }: { lang: Lang; id: StickerId; look: Look; onClose: () => void }) {
  const [adult, setAdult] = useState(false);
  useBackSteps(0, 1, onClose);
  return (
    <div className="share" role="dialog" aria-modal="true" aria-label={tr(lang, "share")}>
      <button className="round-btn" onClick={onClose} aria-label={tr(lang, "back")}>
        <Icon name="back" />
      </button>
      {adult ? <Story lang={lang} id={id} look={look} /> : <ParentGate lang={lang} title={tr(lang, "shareGate")} note={tr(lang, "shareNote")} button={tr(lang, "next")} onOpen={() => setAdult(true)} />}
    </div>
  );
}

function Story({ lang, id, look }: { lang: Lang; id: StickerId; look: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tools = useRef<{ engines: Engines; words: StoryWords } | null>(null);
  const [picture, setPicture] = useState<Blob | null>(null);
  const [film, setFilm] = useState<Blob | null>(null);
  const [films, setFilms] = useState(false);
  const [share, setShare] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const stop = useRef(new AbortController());
  // While the film is made, the picture on the screen rests.
  const busy = useRef(false);

  useEffect(() => {
    const ac = (stop.current = new AbortController());
    let off: (() => void) | undefined;
    (async () => {
      const engines = await loadStickers();
      const font = getComputedStyle(document.body).fontFamily;
      const info = STICKERS[id];
      const head = info.proud[lang];
      const line = info.line[lang].replace("{n}", String(info.at[look - 1]));
      // The font of the site is ready before drawing. The spare one in the list is missing on many phones, and that is fine.
      const letters = (weight: number, text: string) => document.fonts.load(`${weight} 40px ${font}`, text).catch(() => {});
      await Promise.all([engines.stickers.load(id, true), engines.story.ready(), letters(900, head.join("") + SITE_DOMAIN), letters(800, line)]);
      const words: StoryWords = {
        head,
        line,
        site: SITE_DOMAIN,
        font,
        paint(ctx, x, y, size, o) {
          // As many pixels as the picture really has.
          const px = Math.round((size * ctx.canvas.width) / WIDTH);
          const pic = engines.stickers.paint(id, px, o);
          if (pic) ctx.drawImage(pic, 0, 0, px, px, x, y, size, size);
        },
      };
      if (ac.signal.aborted) return;
      tools.current = { engines, words };

      // The picture is ready before the button is pressed: the "share" window opens only right after a touch.
      const big = document.createElement("canvas");
      big.width = WIDTH;
      big.height = HEIGHT;
      engines.story.draw(big.getContext("2d")!, WIDTH, id, look, BEST, words);
      big.toBlob((b) => !ac.signal.aborted && setPicture(b), "image/jpeg", 0.93);
      canFilm().then((ok) => !ac.signal.aborted && setFilms(ok));

      let t = fullMotion() ? 0 : BEST;
      const moves = fullMotion();
      off = addPlayer({
        canvas: canvas.current!,
        cap: WIDTH,
        small: false,
        stop: () => {},
        draw(ctx, w, dt) {
          if (busy.current) return;
          if (moves) t = (t + dt) % 9;
          engines.story.draw(ctx, w, id, look, t, words);
        },
      });
    })().catch(() => !ac.signal.aborted && setFailed(true));
    return () => {
      ac.abort();
      off?.();
    };
  }, [id, look, lang]);

  async function shoot() {
    const x = tools.current;
    if (!x || share !== null) return;
    setShare(0);
    busy.current = true;
    setFailed(false);
    try {
      setFilm(await makeFilm((ctx, t) => x.engines.story.draw(ctx, WIDTH, id, look, t, x.words), setShare, stop.current.signal));
    } catch {
      if (!stop.current.signal.aborted) setFailed(true);
    }
    busy.current = false;
    setShare(null);
  }
  const give = (b: Blob, name: string) => send(b, name).catch(() => setFailed(true));

  return (
    <div className="share-body">
      <canvas ref={canvas} className="share-story" role="img" aria-label={`${STICKERS[id].proud[lang].join(" ")} ${SITE_DOMAIN}`} />
      <div className="stack">
        <h2>{tr(lang, "shareTitle")}</h2>
        <p>{tr(lang, "shareNote")}</p>
        <button className="btn btn-primary btn-wide" disabled={!picture} onClick={() => picture && give(picture, "mirodil.jpg")}>
          <Icon name="image" /> {tr(lang, "sharePicture")}
        </button>
        {films &&
          (film ? (
            <button className="btn btn-primary btn-wide" onClick={() => give(film, "mirodil.mp4")}>
              {tr(lang, "shareFilm")}
            </button>
          ) : (
            <button className="btn btn-light btn-wide" disabled={share !== null} onClick={shoot}>
              {share === null ? tr(lang, "makeFilm") : `${tr(lang, "makingFilm")} ${Math.round(share * 100)}%`}
            </button>
          ))}
        {failed && <p role="alert">{tr(lang, "shareFailed")}</p>}
      </div>
    </div>
  );
}
