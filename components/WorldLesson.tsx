"use client";

import { useEffect, useMemo, useState } from "react";
import { useBackSteps } from "@/lib/back";
import { GENTLE_WRONG, PRAISE, tr, type Key } from "@/lib/i18n";
import { vary } from "@/lib/ladder";
import { recordWorld, worldTopics } from "@/lib/progress";
import { playAgain, playDone, playRight } from "@/lib/sound";
import { stopSpeaking } from "@/lib/speech";
import type { Grade, Lang } from "@/lib/types";
import { WORLD_PARTS, worldFor, worldSteps, type WorldPart, type WorldTopic } from "@/lib/world";
import Icon from "./Icon";
import Listen from "./Listen";
import Mirodil from "./Mirodil";
import Steps from "./Steps";

const PART_NAMES: Record<WorldPart, Key> = {
  guess: "wPartGuess",
  look: "wPartLook",
  sort: "wPartSort",
  explain: "wPartExplain",
  found: "wPartFound",
};

/**
 * The world around us by inquiry (Singapore Science): a guess, a close look,
 * sorting, explaining, and the first question again. A wrong answer gets
 * something to think about, never the right answer.
 */
export default function WorldLesson({ lang, grade }: { lang: Lang; grade: Grade }) {
  const [topic, setTopic] = useState<WorldTopic | null>(null);
  // From a topic back to the list.
  useBackSteps(1, topic ? 1 : 0, () => setTopic(null));
  if (topic) return <Inquiry key={topic.id} topic={topic} lang={lang} onClose={() => setTopic(null)} />;

  const finished = worldTopics();
  return (
    <div className="stack">
      <div className="mirodil-row">
        <Mirodil size={110} mood="wave" live />
        <div className="bubble">{tr(lang, "worldPick")}</div>
      </div>
      <div className="stack">
        {worldFor(grade).map((x) => (
          <button key={x.id} className="list-card" onClick={() => setTopic(x)}>
            <span>
              <span style={{ fontSize: 30, marginRight: 10 }} aria-hidden>
                {x.emoji}
              </span>
              {x.title[lang]}
            </span>
            {x.id in finished ? (
              <span className="en-read">
                <Icon name="check" size={22} />
                <span className="sr-only">{tr(lang, "worldLearned")}</span>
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

function Inquiry({ topic, lang, onClose }: { topic: WorldTopic; lang: Lang; onClose: () => void }) {
  const steps = useMemo(() => worldSteps(topic), [topic]);
  const [at, setAt] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  // The first answer of every task: true when it was right. "Back" does not change it.
  const [first, setFirst] = useState<Record<number, boolean>>({});
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const step = steps[at];
  // The guess and the look have no right answer.
  const total = steps.length - 2;

  function go(to: number, praise?: string) {
    setAt(to);
    setWrong([]);
    setNote(praise ? { text: praise, good: true } : null);
  }
  // Inside the topic: one screen back. From the last screen: to the list.
  useBackSteps(2, done ? 0 : at, () => go(at - 1));

  // Every screen starts at the top, and the voice of the last one stops.
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => stopSpeaking();
  }, [at, done]);

  function answer(chosen: number, correct: number, clue: string) {
    const ok = chosen === correct;
    const results = at in first ? first : { ...first, [at]: ok };
    setFirst(results);
    if (!ok) {
      playAgain();
      setWrong((x) => [...x, chosen]);
      setMistakes((m) => m + 1);
      setNote({ text: `${vary(GENTLE_WRONG[lang], mistakes)} ${clue}`, good: false });
    } else if (at + 1 < steps.length) {
      playRight();
      go(at + 1, vary(PRAISE[lang], at));
    } else {
      setDone(true);
      playDone();
      recordWorld(topic.id, Object.values(results).filter(Boolean).length);
    }
  }

  if (done) {
    const firstTry = Object.values(first).filter(Boolean).length;
    return (
      <div className="stack">
        <div className="card stack" style={{ textAlign: "center", justifyItems: "center" }}>
          <Mirodil size={96} mood={firstTry === total ? "cheer" : "praise"} />
          <h2>{tr(lang, "worldFinished")}</h2>
          <p style={{ margin: 0 }}>
            {tr(lang, "readFirstTry")} {firstTry} / {total}
          </p>
        </div>
        <section className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h3>{tr(lang, "worldTry")}</h3>
            <Listen text={topic.try[lang]} lang={lang} hideIfUnavailable />
          </div>
          <p style={{ margin: 0 }}>{topic.try[lang]}</p>
        </section>
        <button className="btn btn-primary btn-wide" onClick={onClose}>
          {tr(lang, "worldOther")} →
        </button>
      </div>
    );
  }

  const say = (text: string) => (
    <div className="mirodil-row">
      <Mirodil size={56} mood={note && !note.good ? "think" : "happy"} />
      <div className={`bubble${note?.good ? " bubble-good" : ""}`}>
        {note && <div style={{ marginBottom: 6 }}>{note.text}</div>}
        <b>{text}</b>
        <div style={{ marginTop: 8 }}>
          <Listen text={note && !note.good ? `${note.text} ${text}` : text} lang={lang} hideIfUnavailable />
        </div>
      </div>
    </div>
  );
  const part = WORLD_PARTS.indexOf(step.kind);
  const question = step.kind === "explain" ? topic.explain[step.n] : topic.wonder;
  const thing = step.kind === "sort" ? topic.sort.items[step.n] : null;

  return (
    <div className="stack">
      <Steps done={part} total={WORLD_PARTS.length} label={tr(lang, PART_NAMES[step.kind])} word={tr(lang, PART_NAMES[step.kind])} />

      {step.kind === "guess" && (
        <>
          <div className="task-card world-cover">
            <span aria-hidden>{topic.emoji}</span>
            <h2>{topic.title[lang]}</h2>
          </div>
          {say(question.q[lang])}
          <p className="muted" style={{ margin: 0 }}>
            {tr(lang, "worldGuess")}
          </p>
          <div className="stack">
            {question.options.map((o, i) => (
              <button
                key={i}
                className={`option world-option${guess === i ? " on" : ""}`}
                onClick={() => {
                  setGuess(i);
                  go(1);
                }}
              >
                {o[lang]}
              </button>
            ))}
          </div>
        </>
      )}

      {step.kind === "look" && (
        <>
          {say(tr(lang, "worldLook"))}
          <div className="world-look">
            {topic.look.map((x) => (
              <div key={x.emoji} className="card">
                <span aria-hidden>{x.emoji}</span>
                <p>{x.text[lang]}</p>
                <Listen text={x.text[lang]} lang={lang} hideIfUnavailable />
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-wide" onClick={() => go(at + 1)}>
            {tr(lang, "next")} →
          </button>
        </>
      )}

      {thing && (
        <>
          <div className="task-card world-cover">
            <span aria-hidden>{thing.emoji}</span>
            <b>{thing.name[lang]}</b>
          </div>
          {say(topic.sort.q[lang])}
          <div className={`en-pictures${topic.sort.groups.length === 3 ? " three" : " two"} world-groups`}>
            {topic.sort.groups.map((g, i) => (
              <button key={i} className="option" disabled={wrong.includes(i)} onClick={() => answer(i, thing.group, thing.clue[lang])}>
                <span aria-hidden>{g.emoji}</span>
                {g.name[lang]}
              </button>
            ))}
          </div>
        </>
      )}

      {(step.kind === "explain" || step.kind === "found") && (
        <>
          {step.kind === "found" && guess !== null && (
            <div className="card">
              <span className="muted">{tr(lang, "worldYourGuess")}</span>
              <div>{topic.wonder.options[guess][lang]}</div>
            </div>
          )}
          {say(step.kind === "found" ? `${tr(lang, "worldNow")} ${question.q[lang]}` : question.q[lang])}
          <div className="stack">
            {question.options.map((o, i) => (
              <button key={i} className="option world-option" disabled={wrong.includes(i)} onClick={() => answer(i, question.correct, question.clue[lang])}>
                {o[lang]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
