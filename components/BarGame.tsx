"use client";

import { useMemo, useState } from "react";
import { GENTLE_WRONG, PRAISE, tr } from "@/lib/i18n";
import { classifyInput, sameNumber, vary } from "@/lib/ladder";
import { makeBarProblem } from "@/lib/problems";
import { recordResult } from "@/lib/progress";
import { playAgain, playRight } from "@/lib/sound";
import type { BarSpec, Grade, Lang, Topic } from "@/lib/types";
import { fmt } from "@/lib/words";
import BarDiagram from "./BarDiagram";
import Listen from "./Listen";
import Mirodil from "./Mirodil";

type Kind = BarSpec["kind"];
/** The pictures to choose from: the usual mix-ups are "5 more" with "5 times as many". */
const CHOICES: Partial<Record<Kind, Kind[]>> = {
  total: ["remain", "more", "less"],
  remain: ["total", "more", "less"],
  more: ["total", "remain", "less"],
  less: ["total", "remain", "more"],
  diff: ["total", "more", "less"],
  times: ["share", "more", "less"],
  share: ["times", "more", "remain"],
};
const OPS = [
  { sign: "+", kinds: ["total", "more"], name: { uz: "qo‘shish", ru: "сложить", en: "add" } },
  { sign: "−", kinds: ["remain", "less", "diff"], name: { uz: "ayirish", ru: "вычесть", en: "subtract" } },
  { sign: "×", kinds: ["times"], name: { uz: "ko‘paytirish", ru: "умножить", en: "multiply" } },
  { sign: ":", kinds: ["share"], name: { uz: "bo‘lish", ru: "разделить", en: "divide" } },
];

function shuffle<T>(xs: T[]): T[] {
  return [...xs].sort(() => Math.random() - 0.5);
}

export default function BarGame({ lang, grade }: { lang: Lang; grade: Grade }) {
  const [round, setRound] = useState(0);
  const lesson = useMemo(() => makeBarProblem(lang, grade), [lang, grade, round]);
  const bar = lesson.bar!;
  const choices = useMemo(() => shuffle([bar.kind, ...shuffle(CHOICES[bar.kind] ?? []).slice(0, 2)]), [bar.kind, round]);

  const [stage, setStage] = useState<"pick" | "op" | "calc" | "done">("pick");
  const [wrongPicks, setWrongPicks] = useState<BarSpec["kind"][]>([]);
  const [note, setNote] = useState<string>(tr(lang, "barStep1"));
  const [mistakes, setMistakes] = useState(0);
  const [input, setInput] = useState("");

  const sign = OPS.find((o) => o.kinds.includes(bar.kind))!.sign;
  // Multiplying and dividing join the choice from grade 3.
  const ops = grade >= 3 ? OPS : OPS.slice(0, 2);

  function next() {
    setRound((r) => r + 1);
    setStage("pick");
    setWrongPicks([]);
    setNote(tr(lang, "barStep1"));
    setMistakes(0);
    setInput("");
  }

  function pickDiagram(k: BarSpec["kind"]) {
    if (k === bar.kind) {
      playRight();
      setStage("op");
      setNote(tr(lang, "barStep2"));
    } else {
      playAgain();
      setWrongPicks((w) => [...w, k]);
      setMistakes((m) => m + 1);
      setNote(tr(lang, "barWrong"));
    }
  }

  function pickOp(v: string) {
    if (v === sign) {
      playRight();
      setStage("calc");
      setNote(tr(lang, "barStep3"));
    } else {
      playAgain();
      setMistakes((m) => m + 1);
      setNote(tr(lang, "barOpWrong"));
    }
  }

  function check() {
    const c = classifyInput(input);
    setInput("");
    if (c.kind !== "number") {
      setNote(tr(lang, "notNumber"));
      return;
    }
    if (sameNumber(c.value, lesson.answer)) {
      playRight();
      setStage("done");
      setNote(`${vary(PRAISE[lang], round)} ${tr(lang, "solvedSelf")}`);
      recordResult(lesson.topic as Topic, true, Math.min(mistakes, 3));
    } else {
      playAgain();
      setMistakes((m) => m + 1);
      setNote(vary(GENTLE_WRONG[lang], mistakes));
    }
  }

  return (
    <div className="stack">
      <div className="task-card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
          <span className="muted" style={{ fontWeight: 600 }}>{tr(lang, "yourTask")}</span>
          <Listen text={lesson.task} lang={lang} label />
        </div>
        <div className="task-text long">{lesson.task}</div>
      </div>

      <div className="mirodil-row">
        <Mirodil size={56} mood={stage === "done" ? "cheer" : mistakes > 0 ? "think" : "happy"} />
        <div className={`bubble${stage === "done" ? " bubble-good" : ""}`}>{note}</div>
      </div>

      {stage === "pick" ? (
        <div className="stack">
          {choices.map((k) => (
            <button
              key={k}
              className={`diagram-choice${wrongPicks.includes(k) ? " wrong" : ""}`}
              onClick={() => pickDiagram(k)}
              disabled={wrongPicks.includes(k)}
            >
              <BarDiagram spec={bar} lang={lang} kind={k} />
            </button>
          ))}
        </div>
      ) : (
        <div className="diagram-choice right">
          <BarDiagram spec={bar} lang={lang} />
        </div>
      )}

      {stage === "op" && (
        <div className="options">
          {ops.map((o) => (
            <button key={o.sign} className="option" onClick={() => pickOp(o.sign)}>
              {o.sign} {o.name[lang]}
            </button>
          ))}
        </div>
      )}

      {stage === "calc" && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <div className="task-text" style={{ textAlign: "center" }}>
            {fmt(bar.a)} {sign} {fmt(bar.b)} = ?
          </div>
          <div className="answer-row">
            <input
              className="answer-input"
              autoComplete="off"
              placeholder={tr(lang, "answerPlaceholder")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label={tr(lang, "answerPlaceholder")}
            />
            <button className="btn btn-primary" type="submit" disabled={!input.trim()}>
              {tr(lang, "check")}
            </button>
          </div>
        </form>
      )}

      {stage === "done" && (
        <button className="btn btn-primary btn-wide" onClick={next}>
          {tr(lang, "another")} →
        </button>
      )}
    </div>
  );
}
