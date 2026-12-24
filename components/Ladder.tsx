"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GENTLE_WRONG, PRAISE, tr, type Key } from "@/lib/i18n";
import { matchesText } from "@/lib/answers";
import { classifyInput, sameNumber, vary, WRONG_BEFORE_STEP_UP, type Level } from "@/lib/ladder";
import { helpOrder, preferredHelp, recordHelp, type Method } from "@/lib/methods";
import { WORD_TOPICS } from "@/lib/problems";
import { recordFeel, recordWay, type Feel, type Way } from "@/lib/reflect";
import { award, onAward, type Award } from "@/lib/rewards";
import { speak, stopSpeaking } from "@/lib/speech";
import { playAgain, playRight } from "@/lib/sound";
import type { Frame, Grade, Lang, Lesson, Step, Visual as V } from "@/lib/types";
import Slides from "./Slides";
import Visual from "./Visual";
import { Candy, StarArt } from "./Art";
import Icon from "./Icon";
import Listen from "./Listen";
import MathText from "./MathText";
import type { Mood } from "@/lib/mirodil";
import Mirodil from "./Mirodil";

const HELP_RANK: Record<Method, number> = { example: 1, hint: 1, question: 2, together: 3 };

export type Game = "bar" | "bonds" | "times";

/** A game that teaches the same thing another way, for a child who is stuck; null outside maths. */
export function gameFor(lesson: Lesson): Game | null {
  if (lesson.topic !== "other") {
    if (WORD_TOPICS.includes(lesson.topic)) return "bar";
    if (["mult", "div", "mult2d", "multBig", "divBig", "divRem", "mult22", "factor", "multiple", "fracSet"].includes(lesson.topic)) return "times";
    // The games have nothing on fractions, patterns or equal groups yet.
    return ["bonds", "add10", "sub10", "add3", "addEasy", "subEasy", "addCarry", "subBorrow", "addBig", "subBig"].includes(lesson.topic) ? "bonds" : null;
  }
  if (lesson.subject && lesson.subject !== "math") return null;
  if (lesson.bar || lesson.own?.kind === "bar") return "bar";
  return /[×:÷]|умнож|дел|ko‘payt|bo‘l|times|divide/i.test(lesson.task) ? "times" : "bonds";
}

const WAYS: [Way, Key][] = [
  ["picture", "wayPicture"],
  ["steps", "waySteps"],
  ["rule", "wayRule"],
  ["guess", "wayGuess"],
];
const FEELS: [Feel, Key][] = [
  ["easy", "feelEasy"],
  ["ok", "feelOk"],
  ["hard", "feelHard"],
];

interface Msg {
  from: "mirodil" | "kid";
  text: string;
  title?: string;
  lines?: string[];
  frames?: Frame[];
  visual?: V;
  good?: boolean;
  /** Only says whether the answer was right: a short sound tells that, the voice does not read it. */
  verdict?: boolean;
}

type Pending = { kind: "question" } | { kind: "together"; i: number } | null;

export interface LadderResult {
  solved: boolean;
  /** Highest help level used: 0 = none, 1 = example, 2 = question, 3 = solved together. */
  maxLevel: number;
}

const TITLE: Record<Exclude<Level, "try">, Key> = {
  hint: "levelHint",
  question: "levelQuestion",
  example: "levelExample",
  together: "levelTogether",
};

export default function Ladder({
  lesson,
  grade,
  onDone,
  onNext,
  nextLabel,
  onGame,
}: {
  lesson: Lesson;
  grade: Grade;
  onDone: (r: LadderResult) => void;
  onNext?: () => void;
  nextLabel?: string;
  /** Opens a game when the child is stuck (the ladder offers it after two calls for help). */
  onGame?: (g: Game) => void;
}) {
  const lang: Lang = lesson.lang;
  const t = (k: Key) => tr(lang, k);
  // When the child is stuck, a solved similar example with pictures comes first
  // (Singapore: concrete → pictorial → abstract). Without an example, a hint.
  const hasExample = (lesson.exampleFrames?.length ?? 0) > 0 || lesson.example.length > 0;
  // The kind of help that worked for this child before comes first.
  const [levels] = useState<Level[]>(() => [
    "try",
    ...helpOrder([hasExample ? "example" : "hint", "question", "together"], preferredHelp()),
  ]);
  const kind = lesson.answerKind ?? "number";

  const [level, setLevel] = useState<Level>("try");
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "mirodil", text: t(lesson.answerKind === "choice" ? "tryChoose" : "tryAlone") }]);
  const [pending, setPending] = useState<Pending>(null);
  const [wrong, setWrong] = useState(0);
  const [solved, setSolved] = useState(false);
  const [paused, setPaused] = useState(false);
  const [otherShown, setOtherShown] = useState(false);
  // How many times the child went up the ladder (asked for help, said "I don't know", or missed twice).
  const [ups, setUps] = useState(0);
  const [way, setWay] = useState<Way | null>(null);
  const [feel, setFeel] = useState<Feel | null>(null);
  const game = onGame ? gameFor(lesson) : null;
  const [input, setInput] = useState("");
  // The answer card the child has chosen; it is answered with "Check".
  const [picked, setPicked] = useState<number | null>(null);
  const form = useId();
  const [mood, setMood] = useState<Mood>("happy");
  const reported = useRef(false);
  // What this task brought, shown under it.
  const [won, setWon] = useState<Award | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const seed = useRef(0);

  const levelIndex = levels.indexOf(level);
  // How much help was used, by its kind (not by its place in the order): 1 example or hint, 2 question, 3 together.
  const shown = levels.slice(1, levelIndex + 1) as Method[];
  const helpUsed = Math.max(0, ...shown.map((m) => HELP_RANK[m]));

  // First-graders often can't read yet: Mirodil reads new questions and help aloud.
  const lastSpoken = useRef(-1);
  useEffect(() => {
    const i = msgs.length - 1;
    const m = msgs[i];
    if (grade === 1 && m.from === "mirodil" && !m.verdict && i !== lastSpoken.current) {
      lastSpoken.current = i;
      speak([m.text, ...(m.lines ?? [])].join(". "), lang);
    }
    if (i > 0) bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, grade, lang]);

  useEffect(() => () => stopSpeaking(), []);

  function report(r: LadderResult) {
    if (reported.current) return;
    reported.current = true;
    recordHelp(shown, r.solved);
    const off = onAward(setWon);
    onDone(r);
    off();
  }

  const say = (...m: Msg[]) => {
    setPicked(null);
    setMsgs((xs) => [...xs, ...m]);
  };

  function stepPrompt(s: Step): Msg {
    return { from: "mirodil", text: s.prompt, visual: s.visual };
  }

  /** Moves one rung up the ladder. Never reveals the answer. */
  function stepUp(lead?: Msg) {
    const extra: Msg[] = lead ? [lead] : [];
    setUps((n) => n + 1);
    setWrong(0);
    setMood("think");
    if (levelIndex === levels.length - 1) {
      // Top of the ladder: suggest a break instead of the answer.
      setPaused(true);
      const cur = pending?.kind === "together" ? lesson.together[pending.i] : null;
      say(...extra, { from: "mirodil", verdict: lead !== undefined, text: t("pause") }, ...(cur ? [stepPrompt(cur)] : []));
      return;
    }
    const next = levels[Math.min(levelIndex + 1, levels.length - 1)];
    setLevel(next);
    if (next === "hint") {
      say(...extra, { from: "mirodil", title: t(TITLE.hint), text: lesson.hint });
      setPending(null);
    } else if (next === "question") {
      say(...extra, { from: "mirodil", title: t(TITLE.question), text: lesson.question.prompt, visual: lesson.question.visual });
      setPending({ kind: "question" });
    } else if (next === "example") {
      say(
        ...extra,
        lesson.exampleFrames?.length
          ? { from: "mirodil", title: t(TITLE.example), text: t("exampleIntro"), frames: lesson.exampleFrames }
          : { from: "mirodil", title: t(TITLE.example), text: t("exampleNow"), lines: lesson.example },
      );
      setPending(null);
    } else if (next === "together") {
      say(...extra, { from: "mirodil", title: t(TITLE.together), text: lesson.together[0].prompt, visual: lesson.together[0].visual });
      setPending({ kind: "together", i: 0 });
    }
  }

  function win() {
    playRight();
    setSolved(true);
    setPending(null);
    setMood("cheer");
    say({
      from: "mirodil",
      good: true,
      verdict: true,
      text: `${vary(PRAISE[lang], seed.current++)} ${t(helpUsed === 0 ? "praiseAlone" : helpUsed < 3 ? "praiseAfterHelp" : "praiseTogether")}`,
    });
    report({ solved: true, maxLevel: helpUsed });
  }

  function answerNumber(value: number, shown: string) {
    say({ from: "kid", text: shown });
    if (pending?.kind === "question") {
      if (sameNumber(value, lesson.question.expect)) {
        playRight();
        setWrong(0);
        setPending(null);
        setMood("happy");
        say({ from: "mirodil", good: true, verdict: true, text: `${t("stepRight")} ${t("nowFinal")}` });
      } else if (wrong + 1 >= WRONG_BEFORE_STEP_UP) {
        playAgain();
        stepUp({ from: "mirodil", text: t("stepTryAgain") });
      } else {
        playAgain();
        setWrong(wrong + 1);
        say({ from: "mirodil", verdict: true, text: t("stepTryAgain") });
      }
      return;
    }
    if (pending?.kind === "together") {
      const step = lesson.together[pending.i];
      if (sameNumber(value, step.expect)) {
        setWrong(0);
        if (pending.i === lesson.together.length - 1) {
          win();
        } else {
          playRight();
          setPending({ kind: "together", i: pending.i + 1 });
          setMood("happy");
          say({ from: "mirodil", good: true, text: t("stepRight") }, stepPrompt(lesson.together[pending.i + 1]));
        }
      } else {
        playAgain();
        setWrong(wrong + 1);
        say({ from: "mirodil", verdict: true, text: wrong + 1 >= 3 ? `${t("stepTryAgain")}\n${t("pause")}` : t("stepTryAgain") });
        if (wrong + 1 >= 3) setPaused(true);
      }
      return;
    }
    // The child's own final answer (for "choice" lessons, the index of the option).
    if (sameNumber(value, lesson.answer)) win();
    else wrongFinal();
  }

  function wrongFinal() {
    playAgain();
    if (wrong + 1 >= WRONG_BEFORE_STEP_UP) {
      stepUp({ from: "mirodil", text: vary(GENTLE_WRONG[lang], seed.current++) });
    } else {
      setWrong(wrong + 1);
      setMood("think");
      say({ from: "mirodil", verdict: true, text: vary(GENTLE_WRONG[lang], seed.current++) });
    }
  }

  function submit(raw: string) {
    // A written answer (a word or phrase) for the child's own task.
    if (!pending && kind === "text") {
      const text = raw.trim();
      setInput("");
      if (!text) return;
      say({ from: "kid", text });
      if (matchesText(text, lesson.accepted ?? [])) return win();
      const c = classifyInput(text);
      if (c.kind === "askAnswer") return stepUp({ from: "mirodil", text: t("refuse") });
      if (c.kind === "stuck") return stepUp({ from: "mirodil", text: t("stuck") });
      return wrongFinal();
    }
    const c = classifyInput(raw);
    setInput("");
    if (c.kind === "empty") return;
    if (c.kind === "number") return answerNumber(c.value, raw.trim());
    say({ from: "kid", text: raw.trim() });
    if (c.kind === "askAnswer") return stepUp({ from: "mirodil", text: t("refuse") });
    if (c.kind === "stuck") return stepUp({ from: "mirodil", text: t("stuck") });
    say({ from: "mirodil", text: t("notNumber") });
  }

  function leave() {
    if (!solved) report({ solved: false, maxLevel: helpUsed });
    onNext?.();
  }

  // Buttons instead of typing: a step with options, or a "choice" lesson's final answer.
  const options =
    (pending?.kind === "question" ? lesson.question.options : pending?.kind === "together" ? lesson.together[pending.i].options : undefined) ??
    (!solved && !pending && kind === "choice" ? (lesson.choices ?? []).map((label, value) => ({ label, value })) : undefined);
  const step: Step | null =
    pending?.kind === "question" ? lesson.question : pending?.kind === "together" ? lesson.together[pending.i] : null;
  // The first words stand beside the big Mirodil, the rest of the talk under the task.
  const [first, ...talk] = msgs;
  // Mirodil's face stands by the last of the messages in a row.
  const hasFace = (i: number) => i === talk.length - 1 || talk[i + 1]?.from === "kid";
  const ownPicture: V | undefined = lesson.own ?? (lesson.bar ? { kind: "bar", spec: lesson.bar } : undefined);

  return (
    <div className="stack">
      <div className="mirodil-row lesson-top">
        <Mirodil size={132} mood={talk.length ? mood : "think"} bust />
        <div className="bubble">{first.text}</div>
      </div>
      <div className="task-card lesson-card">
        <div className="task-head">
          <div className={`task-text${lesson.task.length > 40 ? " long" : lesson.task.length <= 16 ? " short" : ""}`}><MathText>{lesson.task}</MathText></div>
          <Listen text={lesson.task} lang={lang} />
        </div>
        {lesson.figure && <Visual v={lesson.figure} lang={lang} />}
        {levelIndex > 0 && ownPicture && <Visual v={ownPicture} lang={lang} />}

        <div className={`chat${talk.length ? "" : " empty"}`} aria-live="polite">
        {talk.map((m, i) =>
          m.from === "kid" ? (
            <div key={i} className="bubble bubble-kid">
              {m.text}
            </div>
          ) : (
            <div key={i} className="mirodil-row">
              {hasFace(i) ? <Mirodil size={56} mood={mood} /> : <div style={{ width: 56 }} />}
              <div className={`bubble${m.good ? " bubble-good" : ""}`}>
                {m.title && <span className="bubble-title">{m.title}</span>}
                <MathText>{m.text}</MathText>
                {m.frames && <Slides frames={m.frames} lang={lang} autoSpeak={grade === 1} />}
                {m.visual && <Visual v={m.visual} lang={lang} />}
                {m.lines && (
                  <ul className="example-lines">
                    {m.lines.map((l, j) => (
                      <li key={j}>{l}</li>
                    ))}
                  </ul>
                )}
                {/* Mirodil beside the bubble, or the slides in it, already have a 🔊; a second one would only confuse. */}
                {!hasFace(i) && !m.frames && (
                  <div style={{ marginTop: 8 }}>
                    <Listen text={[m.text, ...(m.lines ?? [])].join(". ")} lang={lang} hideIfUnavailable />
                  </div>
                )}
              </div>
            </div>
          ),
        )}
          <div ref={bottom} />
        </div>

        {options ? (
          <div className="options" role="group" aria-label={t("tryChoose")}>
            {options.map((o) => (
              <button key={o.value} type="button" className={`option${picked === o.value ? " on" : ""}`} aria-pressed={picked === o.value} onClick={() => setPicked(o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        ) : solved && kind === "choice" ? (
          <div className="options">
            {(lesson.choices ?? []).map((label, value) => (
              <button key={value} type="button" className={`option${value === lesson.answer ? " right" : ""}`} disabled>
                {label}
                {value === lesson.answer && <Icon name="check" size={22} />}
              </button>
            ))}
          </div>
        ) : solved ? null : (
          <form
            id={form}
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
          >
            <input
              className="answer-input"
              inputMode="text"
              autoComplete="off"
              placeholder={t("answerPlaceholder")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label={t("answerPlaceholder")}
            />
          </form>
        )}
      </div>

      {!solved && (
        <div className="stack">
          <div className="action-row">
            <button className="round-btn hint-btn" onClick={() => stepUp()} aria-label={t("helpMe")} title={t("helpMe")}>
              <Icon name="bulb" size={28} />
            </button>
            {options ? (
              <button
                className="btn btn-primary"
                disabled={picked === null}
                onClick={() => {
                  const o = options.find((x) => x.value === picked);
                  if (o) answerNumber(o.value, o.label);
                }}
              >
                {t("check")} <Icon name="arrow" />
              </button>
            ) : (
              <button className="btn btn-primary" type="submit" form={form} disabled={!input.trim()}>
                {t("check")} <Icon name="arrow" />
              </button>
            )}
          </div>
          <button className="link-btn dont-know" onClick={() => submit(t("dontKnow"))}>
            {t("dontKnow")}
          </button>
          {game && (ups >= 2 || paused) && (
            <button className="btn btn-pink btn-wide" onClick={() => onGame!(game)}>
              {t("stuckGame")}
            </button>
          )}
          {paused && onNext && (
            <button className="btn btn-pink btn-wide" onClick={leave}>
              {nextLabel ?? t("skip")}
            </button>
          )}
        </div>
      )}

      {won && (
        <div className="won" role="status">
          <span>
            <Candy size={34} /> +{won.added} {t("candies")}
          </span>
          {won.stickers.length > 0 && (
            <span>
              <StarArt size={30} /> +{won.stickers.length} {t("earnedSticker")}
            </span>
          )}
        </div>
      )}

      {/* Thinking about one's own thinking: how did you solve it, how did it feel (Singapore syllabus: metacognition). */}
      {solved && !feel && (
        <div className="card stack reflect">
          <b>{t(way ? "reflectFeel" : "reflectWay")}</b>
          <div className="row">
            {(way ? FEELS : WAYS).map(([k, label]) => (
              <button
                key={k}
                className="btn btn-light btn-small"
                onClick={() => {
                  const topic = lesson.topic;
                  if (!way) {
                    setWay(k as Way);
                    recordWay(topic, k as Way);
                    return;
                  }
                  setFeel(k as Feel);
                  recordFeel(topic, k as Feel);
                  const reply: Key = way === "guess" ? "afterGuess" : k === "hard" ? "afterHard" : k === "easy" ? "afterEasy" : "afterOk";
                  say({ from: "mirodil", text: t(reply) });
                }}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </div>
      )}

      {solved && lesson.otherWay && !otherShown && (
        <button
          className="btn btn-light btn-wide"
          onClick={() => {
            setOtherShown(true);
            // A candy for curiosity: looking for another way is part of the Singapore approach.
            award(1);
            say({ from: "mirodil", title: t("otherWayTitle"), text: lesson.otherWay! });
          }}
        >
          {t("otherWayAsk")}
        </button>
      )}

      {solved && onNext && (
        <button className="btn btn-primary btn-wide" onClick={leave}>
          {nextLabel ?? t("another")} →
        </button>
      )}
    </div>
  );
}
