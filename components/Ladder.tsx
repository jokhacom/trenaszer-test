"use client";

import { useContext, useEffect, useId, useRef, useState } from "react";
import { GENTLE_WRONG, PRAISE, tr, type Key } from "@/lib/i18n";
import { matchesText } from "@/lib/answers";
import { classifyInput, sameNumber, vary, WRONG_BEFORE_STEP_UP, type Level } from "@/lib/ladder";
import { helpOrder, preferredHelp, recordHelp, type Method } from "@/lib/methods";
import { WORD_TOPICS } from "@/lib/problems";
import { recordFeel, recordWay, type Feel, type Way } from "@/lib/reflect";
import { LOOKS, onAward, STICKERS, type Award } from "@/lib/stickers";
import { weaveRow } from "@/lib/atlas";
import { stopSpeaking } from "@/lib/speech";
import { playAgain, playRight } from "@/lib/sound";
import type { Frame, Lang, Lesson, Step, Visual as V } from "@/lib/types";
import Slides from "./Slides";
import Visual from "./Visual";
import { StarArt, Tile } from "./Art";
import Sticker from "./Sticker";
import NumberPad from "./NumberPad";
import Icon from "./Icon";
import Listen from "./Listen";
import MathText from "./MathText";
import type { Mood } from "@/lib/mirodil";
import Mirodil, { GuideHero } from "./Mirodil";
import { useKeyboard } from "./useKeyboard";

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
  onDone,
  onNext,
  nextLabel,
  onGame,
}: {
  lesson: Lesson;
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
  // Only Mirodil teases with the answer; the hero of a subject has his own words.
  const guide = useContext(GuideHero);

  const [level, setLevel] = useState<Level>("try");
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "mirodil", text: t(lesson.answerKind === "choice" ? "tryChoose" : guide ? "tryNear" : "tryAlone") }]);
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
  const keyboard = useKeyboard();
  const field = useRef<HTMLInputElement>(null);
  const [mood, setMood] = useState<Mood>("happy");
  const reported = useRef(false);
  // What this task brought, shown under it.
  const [won, setWon] = useState<Award | null>(null);
  const talkEnd = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  // Messages after the winning one: how the child solved it, another way.
  const [wonAt, setWonAt] = useState(0);
  const seed = useRef(0);

  const levelIndex = levels.indexOf(level);
  // How much help was used, by its kind (not by its place in the order): 1 example or hint, 2 question, 3 together.
  const shown = levels.slice(1, levelIndex + 1) as Method[];
  const helpUsed = Math.max(0, ...shown.map((m) => HELP_RANK[m]));

  // The voice reads only on the 🔊 button or with the voice mode on, never by itself.
  useEffect(() => {
    if (msgs.length < 2) return;
    // On a phone the answer and the number pad stand under the talk and must stay in sight; on a wide screen it is beside.
    const wide = window.matchMedia("(min-width: 900px)").matches;
    if (msgs[wonAt]?.good && wonAt === msgs.length - 1) window.scrollTo({ top: 0 });
    else (wide ? talkEnd : end).current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, wonAt]);

  // On a computer the child can type at once, also after asking for help.
  useEffect(() => {
    if (!keyboard) return;
    field.current?.focus({ preventScroll: true });
    // After a click somewhere else (the slides, a 🔊) a digit goes to the answer all the same.
    const toField = (e: globalThis.KeyboardEvent) => {
      if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as Element).closest("input, textarea, select")) field.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", toField);
    return () => window.removeEventListener("keydown", toField);
  }, [keyboard, msgs]);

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
      say(...extra, { from: "mirodil", text: t("pause") }, ...(cur ? [stepPrompt(cur)] : []));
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

  /** The child's answer is already in the talk as a message, just before this one. */
  function win() {
    playRight();
    setSolved(true);
    setPending(null);
    setMood("cheer");
    setWonAt(msgs.length + 1);
    say({
      from: "mirodil",
      good: true,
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
        say({ from: "mirodil", good: true, text: `${t("stepRight")} ${t("nowFinal")}` });
      } else if (wrong + 1 >= WRONG_BEFORE_STEP_UP) {
        playAgain();
        stepUp({ from: "mirodil", text: t("stepTryAgain") });
      } else {
        playAgain();
        setWrong(wrong + 1);
        say({ from: "mirodil", text: t("stepTryAgain") });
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
        say({ from: "mirodil", text: wrong + 1 >= 3 ? `${t("stepTryAgain")}\n${t("pause")}` : t("stepTryAgain") });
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
      say({ from: "mirodil", text: vary(GENTLE_WRONG[lang], seed.current++) });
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

  const numbers = !options && !solved && (!!pending || kind === "number");
  const decimals = ![lesson.answer, lesson.question.expect, ...lesson.together.map((x) => x.expect)].every(Number.isInteger);

  const message = (m: Msg, i: number, face: boolean) =>
    m.from === "kid" ? (
      <div key={i} className="bubble bubble-kid">
        {m.text}
      </div>
    ) : (
      <div key={i} className="mirodil-row">
        {face ? <Mirodil size={56} mood={mood} /> : <div style={{ width: 56 }} />}
        <div className={`bubble${m.good ? " bubble-good" : ""}`}>
          {m.title && <span className="bubble-title">{m.title}</span>}
          <MathText>{m.text}</MathText>
          {m.frames && <Slides frames={m.frames} lang={lang} />}
          {m.visual && <Visual v={m.visual} lang={lang} />}
          {m.lines && (
            <ul className="example-lines">
              {m.lines.map((l, j) => (
                <li key={j}>{l}</li>
              ))}
            </ul>
          )}
          {/* Mirodil beside the bubble, or the slides in it, already have a 🔊; a second one would only confuse. */}
          {!face && !m.frames && (
            <div style={{ marginTop: 8 }}>
              <Listen text={[m.text, ...(m.lines ?? [])].join(". ")} lang={lang} hideIfUnavailable />
            </div>
          )}
        </div>
      </div>
    );

  if (solved) {
    const after = msgs.slice(wonAt + 1);
    return (
      <div className="stack solved">
        <Mirodil size={250} mood="cheer" live />
        <h1>{t("rightTitle")}</h1>
        <p className="solved-task">
          <MathText>{lesson.task}</MathText> <b>{msgs[wonAt - 1]?.text}</b>
        </p>
        <p role="status">{msgs[wonAt]?.text}</p>
        {won && (
          <div className="won" role="status">
            {won.grown.slice(0, 1).map((s) => (
              <span key={s.id}>
                <Sticker id={s.id} look={s.look} size={64} still />
                <span>
                  {STICKERS[s.id].name[lang]}
                  <small>{s.next ? `${s.have} / ${s.next}` : LOOKS[3][lang]}</small>
                </span>
              </span>
            ))}
            {helpUsed === 0 && (
              <span>
                <StarArt size={36} /> {t("noHints")}
              </span>
            )}
          </div>
        )}
        {won && <p>{t("newRow")}</p>}

        {/* Thinking about one's own thinking: how did you solve it, how did it feel (Singapore syllabus: metacognition). */}
        {!feel && (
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
        {after.length > 0 && (
          <div className="chat" aria-live="polite">
            {after.map((m, i) => message(m, i, i === after.length - 1))}
          </div>
        )}
        {lesson.otherWay && !otherShown && (
          <button
            className="btn btn-light btn-wide"
            onClick={() => {
              setOtherShown(true);
              // A row of the atlas for curiosity: looking for another way is part of the Singapore approach.
              weaveRow();
              say({ from: "mirodil", title: t("otherWayTitle"), text: lesson.otherWay! });
            }}
          >
            {t("otherWayAsk")}
          </button>
        )}
        {onNext && (
          <button className="btn btn-primary btn-wide" onClick={leave}>
            {nextLabel ?? t("another")}
          </button>
        )}
        <div ref={end} />
      </div>
    );
  }

  return (
    <div className="lesson">
      <div className="mirodil-row lesson-top">
        <Mirodil size={150} mood={talk.length ? mood : "think"} />
        <div className="bubble">{first.text}</div>
        <button className="hint-btn" onClick={() => stepUp()} aria-label={t("helpMe")} title={t("helpMe")}>
          <Tile icon="bulb" tone="amber" size={52} />
        </button>
      </div>

      <div className="task-card lesson-card">
        <div className="task-head">
          <div className={`task-text${lesson.task.length > 40 ? " long" : lesson.task.length <= 16 ? " short" : ""}`}>
            <MathText>{lesson.task}</MathText>
          </div>
          <Listen text={lesson.task} lang={lang} />
        </div>
        {lesson.figure && <Visual v={lesson.figure} lang={lang} />}
        {levelIndex > 0 && ownPicture && <Visual v={ownPicture} lang={lang} />}

        <div className={`chat${talk.length ? "" : " empty"}`} aria-live="polite">
          {talk.map((m, i) => message(m, i, hasFace(i)))}
          <div ref={talkEnd} />
        </div>

        {options && (
          <div className="options" role="group" aria-label={t("tryChoose")}>
            {options.map((o) => (
              <button key={o.value} type="button" className={`option${picked === o.value ? " on" : ""}`} aria-pressed={picked === o.value} onClick={() => setPicked(o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="lesson-act">
        {/* The answer stands with Mirodil and the keys, never under a long hint. */}
        {!options && (
          <form
            id={form}
            className="answer-box"
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
          >
            <label htmlFor={`${form}-answer`}>{t("yourAnswer")}</label>
            {/* With the number pad the phone's own keyboard stays closed. */}
            <input
              id={`${form}-answer`}
              ref={field}
              className={`answer-input${numbers ? " by-pad" : ""}`}
              inputMode={numbers && !keyboard ? "none" : "text"}
              autoComplete="off"
              placeholder={keyboard ? t("writeHere") : numbers ? "?" : t("answerPlaceholder")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </form>
        )}
        {options ? (
          <button
            className="btn btn-primary btn-wide"
            disabled={picked === null}
            onClick={() => {
              const o = options.find((x) => x.value === picked);
              if (o) answerNumber(o.value, o.label);
            }}
          >
            {t("check")} <Icon name="arrow" />
          </button>
        ) : numbers && !keyboard ? (
          <NumberPad lang={lang} form={form} value={input} onChange={setInput} decimals={decimals} />
        ) : (
          <button className="btn btn-primary btn-wide" type="submit" form={form} disabled={!input.trim()}>
            {t("check")} <Icon name="arrow" />
          </button>
        )}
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
        <div ref={end} />
      </div>
    </div>
  );
}
