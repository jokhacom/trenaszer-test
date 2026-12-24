"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useBackSteps } from "@/lib/back";
import { englishFor, isTask, ownPictures, PARTS, placeOf, stepsOf, type EnglishUnit, type Page, type Part, type Step } from "@/lib/english";
import { GENTLE_WRONG, PRAISE, tr, type Key } from "@/lib/i18n";
import { vary } from "@/lib/ladder";
import { englishBooks, recordEnglish } from "@/lib/progress";
import { playAgain, playDone, playRight } from "@/lib/sound";
import { speak, stopSpeaking } from "@/lib/speech";
import type { Grade, Lang } from "@/lib/types";
import Icon from "./Icon";
import Listen, { useVoice } from "./Listen";
import Mirodil from "./Mirodil";
import Steps from "./Steps";

const PART_NAMES: Record<Part, Key> = {
  story: "enPartStory",
  words: "enPartWords",
  sounds: "enPartSounds",
  sentence: "enPartSentence",
  own: "enPartOwn",
};

/**
 * English by the method of Singapore's STELLAR: a book read together, then its
 * words, sounds and sentences, then the child's own page. A wrong answer sends
 * the child back to the book or to the sound; the right one is never named.
 */
export default function EnglishLesson({ lang, grade }: { lang: Lang; grade: Grade }) {
  const [unit, setUnit] = useState<EnglishUnit | null>(null);
  // From a book back to the list.
  useBackSteps(1, unit ? 1 : 0, () => setUnit(null));
  if (unit) return <Book key={unit.id} unit={unit} lang={lang} onClose={() => setUnit(null)} />;

  const finished = englishBooks();
  return (
    <div className="stack">
      <div className="mirodil-row">
        <Mirodil size={72} />
        <div className="bubble">{tr(lang, "englishPick")}</div>
      </div>
      <div className="stack">
        {englishFor(grade).map((u) => (
          <button key={u.id} className="list-card" onClick={() => setUnit(u)}>
            <span>
              <span style={{ fontSize: 30, marginRight: 10 }} aria-hidden>
                {u.emoji}
              </span>
              <span lang="en">{u.title}</span>
            </span>
            {u.id in finished ? (
              <span className="en-read">
                <Icon name="check" size={22} />
                <span className="sr-only">{tr(lang, "englishRead")}</span>
              </span>
            ) : (
              <span aria-hidden>→</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function EnglishLine({ text }: { text: string }) {
  return (
    <div className="en-line">
      <p lang="en">{text}</p>
      <Listen text={text} lang="en" />
    </div>
  );
}

/** A page of the book: a picture and one or two short sentences. */
function BookPage({ page, lang }: { page: Page; lang: Lang }) {
  const [meaning, setMeaning] = useState(false);
  return (
    <div className="en-page">
      <Scene place={page.place} pictures={page.scene} />
      <EnglishLine text={page.en} />
      {lang !== "en" &&
        (meaning ? (
          <p className="en-meaning">{page[lang]}</p>
        ) : (
          <button className="link-btn" onClick={() => setMeaning(true)}>
            {tr(lang, "enMeaning")}
          </button>
        ))}
    </div>
  );
}

function Scene({ place, pictures }: { place: Page["place"]; pictures: string[] }) {
  return (
    <div className={`en-scene ${place}`} aria-hidden>
      {pictures.map((p, i) => (
        <span key={i}>{p}</span>
      ))}
    </div>
  );
}

function Book({ unit, lang, onClose }: { unit: EnglishUnit; lang: Lang; onClose: () => void }) {
  const steps = useMemo(() => stepsOf(unit), [unit]);
  const [at, setAt] = useState(0);
  // The first answer of every task: true when it was right. "Back" does not change it.
  const [first, setFirst] = useState<Record<number, boolean>>({});
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [pick, setPick] = useState<number[]>(() => unit.own.slots.map(() => 0));
  const [done, setDone] = useState(false);
  const step = steps[at];
  // Every screen starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [at, done]);
  const total = steps.filter(isTask).length;
  const firstTry = Object.values(first).filter(Boolean).length;

  function go(to: number, praise?: string) {
    setAt(to);
    setWrong([]);
    setBuilt([]);
    setNote(praise ? { text: praise, good: true } : null);
  }
  // Inside the book: one screen back. From the last screen: to the list.
  useBackSteps(2, done ? 0 : at, () => go(at - 1));

  // The English text of the screen is read by itself: a beginner needs to hear it.
  const heard = heardOn(unit, step);
  useEffect(() => {
    if (heard && !done) speak(heard, "en");
    return () => stopSpeaking();
  }, [heard, at, done]);

  function right() {
    playRight();
    setFirst((f) => (at in f ? f : { ...f, [at]: true }));
    go(at + 1, vary(PRAISE[lang], at));
  }

  function notYet(answer: string, hint: string) {
    playAgain();
    setFirst((f) => (at in f ? f : { ...f, [at]: false }));
    setWrong((x) => [...x, answer]);
    setMistakes((m) => m + 1);
    setNote({ text: `${vary(GENTLE_WRONG[lang], mistakes)} ${hint}`, good: false });
  }

  function finish() {
    setDone(true);
    playDone();
    recordEnglish(unit.id, firstTry);
  }

  if (done) {
    return (
      <div className="stack">
        <div className="card stack" style={{ textAlign: "center", justifyItems: "center" }}>
          <Mirodil size={96} mood={firstTry === total ? "cheer" : "praise"} />
          <h2>{tr(lang, "englishFinished")}</h2>
          <p style={{ margin: 0 }}>
            {tr(lang, "readFirstTry")} {firstTry} / {total}
          </p>
        </div>
        <OwnCard unit={unit} pick={pick} lang={lang} />
        <button className="btn btn-primary btn-wide" onClick={onClose}>
          {tr(lang, "englishOther")} →
        </button>
      </div>
    );
  }

  const say = (text: ReactNode, spoken?: string) => (
    <div className="mirodil-row">
      <Mirodil size={56} mood={note && !note.good ? "think" : "happy"} />
      <div className={`bubble${note?.good ? " bubble-good" : ""}`}>
        {note && <div style={{ marginBottom: 6 }}>{note.text}</div>}
        <b>{text}</b>
        {spoken && (
          <div style={{ marginTop: 8 }}>
            <Listen text={spoken} lang={lang} hideIfUnavailable />
          </div>
        )}
      </div>
    </div>
  );
  const next = (label: string) => (
    <button className="btn btn-primary btn-wide" onClick={() => go(at + 1)}>
      {label} →
    </button>
  );

  return (
    <div className="stack">
      <Steps done={PARTS.indexOf(step.part)} total={PARTS.length} label={tr(lang, PART_NAMES[step.part])} word={tr(lang, PART_NAMES[step.part])} />

      {step.kind === "look" && (
        <>
          <div className="en-page">
            <Scene place={placeOf(unit, unit.emoji)} pictures={[unit.emoji]} />
            <div className="en-line">
              <h2 lang="en">{unit.title}</h2>
              <Listen text={unit.title} lang="en" />
            </div>
          </div>
          {say(unit.guess[lang], unit.guess[lang])}
          <section className="card stack">
            <h3>{tr(lang, "enTapWords")}</h3>
            <div className="en-words">
              {unit.words.map((x) => (
                <button key={x.en} onClick={() => speak(x.en, "en")}>
                  <span aria-hidden>{x.emoji}</span>
                  <b lang="en">{x.en}</b>
                  {lang !== "en" && <small>{x[lang]}</small>}
                </button>
              ))}
            </div>
          </section>
          {next(tr(lang, "enOpenBook"))}
        </>
      )}

      {step.kind === "page" && (
        <>
          <BookPage key={step.page} page={unit.pages[step.page]} lang={lang} />
          <RepeatLine lang={lang} say={say} />
          {next(tr(lang, "next"))}
        </>
      )}

      {step.kind === "question" && (
        <>
          {say(unit.questions[step.n].q[lang], unit.questions[step.n].q[lang])}
          <div className="en-pictures three">
            {unit.questions[step.n].options.map((o, i) => (
              <button
                key={o.name}
                className="option"
                aria-label={o.name}
                disabled={wrong.includes(o.name)}
                onClick={() => (i === unit.questions[step.n].correct ? right() : notYet(o.name, tr(lang, "enLookBook")))}
              >
                {o.emoji}
              </button>
            ))}
          </div>
          {wrong.length > 0 && (
            // The sentence that holds the answer, without its picture: the picture would tell it.
            <div className="en-page">
              <EnglishLine text={unit.pages[unit.questions[step.n].page].en} />
            </div>
          )}
        </>
      )}

      {step.kind === "word" && (
        <>
          <div className="task-card en-word">
            <b lang="en">{step.word.en}</b>
            <Listen text={step.word.en} lang="en" />
          </div>
          {say(tr(lang, "enFindPicture"))}
          <div className={`en-pictures${step.options.length === 3 ? " three" : ""}`}>
            {step.options.map((o) => (
              <button
                key={o.en}
                className="option"
                aria-label={lang === "en" ? o.en : o[lang]}
                disabled={wrong.includes(o.en)}
                onClick={() => {
                  if (o.en === step.word.en) return right();
                  // The wrong picture gets its own name: one more word learned, the right one still to find.
                  notYet(o.en, tr(lang, "enThisIs").replace("{a}", o.en));
                  speak(o.en, "en");
                }}
              >
                {o.emoji}
              </button>
            ))}
          </div>
        </>
      )}

      {step.kind === "sound" && (
        <>
          <div className="task-card en-word">
            <span className="en-big" aria-hidden>
              {unit.words.find((x) => x.en === unit.sounds[step.n].word)?.emoji}
            </span>
            <b lang="en">
              <i>?</i>
              {unit.sounds[step.n].word.slice(1)}
            </b>
            <Listen text={unit.sounds[step.n].word} lang="en" />
          </div>
          {say(tr(lang, "enFirstLetter"), tr(lang, "enFirstLetter"))}
          <div className="en-pictures three letters">
            {unit.sounds[step.n].letters.map((l) => (
              <button
                key={l}
                className="option"
                lang="en"
                disabled={wrong.includes(l)}
                onClick={() => {
                  if (l === unit.sounds[step.n].word[0]) return right();
                  notYet(l, tr(lang, "enSayWord"));
                  speak(unit.sounds[step.n].word, "en");
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </>
      )}

      {step.kind === "sentence" && (
        <Builder
          key={at}
          unit={unit}
          step={step}
          lang={lang}
          built={built}
          onBuilt={setBuilt}
          say={say}
          onRight={right}
          onWrong={() => {
            notYet("", tr(lang, "enBuildHint"));
            speak(unit.sentences[step.n].en, "en");
          }}
        />
      )}

      {step.kind === "own" && (
        <>
          {say(tr(lang, "enOwn"), tr(lang, "enOwn"))}
          <OwnCard unit={unit} pick={pick} lang={lang} />
          {unit.own.slots.map((slot, s) => (
            <div key={s} className="en-words choose" style={{ gridTemplateColumns: `repeat(${slot.length % 3 ? 4 : 3}, minmax(0, 1fr))` }}>
              {slot.map((o, i) => (
                <button
                  key={o.en}
                  className={pick[s] === i ? "on" : undefined}
                  aria-pressed={pick[s] === i}
                  onClick={() => {
                    const p = pick.map((x, j) => (j === s ? i : x));
                    setPick(p);
                    speak(unit.own.text(p), "en");
                  }}
                >
                  <span aria-hidden>{o.emoji}</span>
                  <b lang="en">{o.en}</b>
                </button>
              ))}
            </div>
          ))}
          <button className="btn btn-primary btn-wide" onClick={finish}>
            {tr(lang, "enOwnDone")}
          </button>
        </>
      )}
    </div>
  );
}

/** With an English voice the child repeats after it, without one reads alone. */
function RepeatLine({ lang, say }: { lang: Lang; say: (text: ReactNode) => ReactNode }) {
  return say(tr(lang, useVoice("en") ? "enRepeat" : "enReadAloud"));
}

/** What is read aloud when a screen opens. */
function heardOn(u: EnglishUnit, s: Step): string | null {
  if (s.kind === "look") return u.title;
  if (s.kind === "page") return u.pages[s.page].en;
  if (s.kind === "word") return s.word.en;
  if (s.kind === "sound") return u.sounds[s.n].word;
  if (s.kind === "sentence") return u.sentences[s.n].en;
  return null;
}

function Builder({
  unit,
  step,
  lang,
  built,
  onBuilt,
  say,
  onRight,
  onWrong,
}: {
  unit: EnglishUnit;
  step: Extract<Step, { kind: "sentence" }>;
  lang: Lang;
  /** Places of the chosen tiles, in the order of the sentence. */
  built: number[];
  onBuilt: (b: number[]) => void;
  say: (text: ReactNode, spoken?: string) => ReactNode;
  onRight: () => void;
  onWrong: () => void;
}) {
  const s = unit.sentences[step.n];
  function add(i: number) {
    const all = [...built, i];
    if (all.length < step.tiles.length) return onBuilt(all);
    if (all.map((x) => step.tiles[x]).join(" ") === s.en) return onRight();
    // Words that already stand right from the start stay, the rest go back.
    const words = s.en.split(" ");
    let keep = 0;
    while (step.tiles[all[keep]] === words[keep]) keep++;
    onBuilt(all.slice(0, keep));
    onWrong();
  }
  return (
    <>
      <div className="task-card en-word">
        <span className="en-big" aria-hidden>
          {s.emoji}
        </span>
        <Listen text={s.en} lang="en" />
        {lang !== "en" && <span className="en-goal">{s[lang]}</span>}
      </div>
      {say(tr(lang, "enBuild"), tr(lang, "enBuild"))}
      <div className="en-built" lang="en">
        {built.length === 0 && (
          <span className="muted" lang={lang}>
            {tr(lang, "enBuildEmpty")}
          </span>
        )}
        {built.map((i, n) => (
          <button key={i} className="en-tile" onClick={() => onBuilt(built.filter((_, k) => k !== n))}>
            {step.tiles[i]}
          </button>
        ))}
      </div>
      <div className="en-tiles" lang="en">
        {step.tiles.map((t, i) => (
          <button key={i} className="en-tile" disabled={built.includes(i)} onClick={() => add(i)}>
            {t}
          </button>
        ))}
      </div>
    </>
  );
}

/** The page the child has made. */
function OwnCard({ unit, pick, lang }: { unit: EnglishUnit; pick: number[]; lang: Lang }) {
  const text = unit.own.text(pick);
  const pictures = ownPictures(unit, pick);
  return (
    <div className="en-page" aria-label={tr(lang, "enPartOwn")}>
      <Scene place={placeOf(unit, pictures[0])} pictures={pictures} />
      <EnglishLine text={text} />
    </div>
  );
}
