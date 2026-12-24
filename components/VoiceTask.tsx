"use client";

import { useEffect, useRef, useState } from "react";
import { fillGap, type Doubt } from "@/lib/heard";
import { LANG_NAMES, tr, type Key } from "@/lib/i18n";
import { canListen, listen, setVoiceInput, voiceInputOn, type ListenError, type Listening, type Part } from "@/lib/listen";
import { LANGS, type Lang } from "@/lib/types";
import Icon from "./Icon";
import Mirodil from "./Mirodil";
import { ParentGate } from "./Parents";

const PROBLEM: Record<ListenError, Key> = {
  denied: "voiceDenied",
  language: "voiceNoLang",
  network: "voiceNetwork",
  silence: "voiceSilence",
  failed: "voiceFailed",
};

/** The child reads the task aloud. The microphone is on only between two taps on the button. */
export default function VoiceTask({
  lang,
  message,
  onSaid,
  onPhoto,
  onType,
}: {
  lang: Lang;
  /** Why the last reading did not work. */
  message: string | null;
  onSaid: (parts: Part[], spoken: Lang) => void;
  onPhoto: () => void;
  onType: () => void;
}) {
  const t = (k: Key) => tr(lang, k);
  const [able] = useState(canListen);
  const [allowed, setAllowed] = useState(voiceInputOn);
  // A child can have a task in another language than the app.
  const [spoken, setSpoken] = useState<Lang>(lang);
  const [on, setOn] = useState(false);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<Key | null>(null);
  const session = useRef<Listening | null>(null);

  function off() {
    session.current?.cancel();
    session.current = null;
    setOn(false);
  }

  // The microphone goes off when the child leaves this step or the app.
  useEffect(() => {
    const onHide = () => document.hidden && off();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      session.current?.cancel();
      session.current = null;
    };
  }, []);

  function start() {
    setProblem(null);
    setText("");
    setOn(true);
    session.current = listen(spoken, {
      text: setText,
      end: (parts, error) => {
        session.current = null;
        setOn(false);
        if (error) setProblem(PROBLEM[error]);
        else onSaid(parts, spoken);
      },
    });
  }

  const others = (
    <div className="voice-others">
      <button className="btn btn-outline" onClick={onPhoto}>
        <Icon name="photo" size={26} /> {t("takePhoto")}
      </button>
      <button className="btn btn-outline" onClick={onType}>
        <Icon name="letters" size={26} /> {t("orType")}
      </button>
    </div>
  );

  if (able && !allowed) {
    return (
      <div className="stack">
        <ParentGate
          lang={lang}
          title={t("voiceGateTitle")}
          note={t("voiceGateNote")}
          button={t("voiceGateOpen")}
          onOpen={() => {
            setVoiceInput(true);
            setAllowed(true);
          }}
        />
        {others}
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="mirodil-row">
        <Mirodil size={72} mood={on ? "think" : "happy"} />
        <div className="bubble" role="status">
          {!able ? t("voiceNone") : on ? t("voiceListening") : problem ? t(problem) : (message ?? t("voiceLead"))}
        </div>
      </div>

      {able && (
        <section className="card voice-card">
          {!on && (
            <div className="row voice-langs">
              {LANGS.map((l) => (
                <button key={l} className={`chip${l === spoken ? " chip-on" : ""}`} onClick={() => setSpoken(l)} aria-pressed={l === spoken}>
                  {LANG_NAMES[l]}
                </button>
              ))}
            </div>
          )}
          {on && (
            <p className="voice-text" lang={spoken}>
              {text || "…"}
            </p>
          )}
          <button className={`voice-mic${on ? " on" : ""}`} onClick={on ? () => session.current?.stop() : start}>
            <i>
              <Icon name={on ? "check" : "mic"} size={56} />
            </i>
            <b>{t(on ? "voiceDone" : "voiceStart")}</b>
          </button>
          <p className="muted small-note">{t(on ? "voiceTip" : "voicePrivacy")}</p>
        </section>
      )}

      {!on && others}
    </div>
  );
}

/** A number or a word was not clear: the child says which one it is, one gap at a time. */
export function VoiceDoubts({ lang, text, doubts, onDone }: { lang: Lang; text: string; doubts: Doubt[]; onDone: (text: string) => void }) {
  const [filled, setFilled] = useState(text);
  const [n, setN] = useState(1);
  const [own, setOwn] = useState("");
  const doubt = doubts[n - 1];

  function answer(value: string) {
    const next = fillGap(filled, n, value);
    if (n === doubts.length) return onDone(next);
    setFilled(next);
    setN(n + 1);
    setOwn("");
  }

  return (
    <div className="stack">
      <div className="mirodil-row">
        <Mirodil size={72} mood="think" />
        <div className="bubble" role="status">
          {doubt.question || tr(lang, "voiceWhich")}
        </div>
      </div>
      <section className="card stack">
        <p className="voice-text">
          {filled.split(/(\{\d+\})/).map((x, i) => (/^\{\d+\}$/.test(x) ? <mark key={i} className={x === `{${n}}` ? "now" : undefined}>?</mark> : x))}
        </p>
        {doubt.options.length > 0 && (
          <div className="row voice-options">
            {doubt.options.map((o) => (
              <button key={o} className="btn btn-light" onClick={() => answer(o)}>
                {o}
              </button>
            ))}
          </div>
        )}
        <form
          className="answer-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (own.trim()) answer(own);
          }}
        >
          <input className="answer-input voice-own" value={own} onChange={(e) => setOwn(e.target.value)} placeholder={tr(lang, "voiceOwn")} aria-label={tr(lang, "voiceOwn")} autoComplete="off" />
          <button className="btn btn-primary" disabled={!own.trim()}>
            OK
          </button>
        </form>
      </section>
    </div>
  );
}
