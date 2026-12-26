"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useBackSteps } from "@/lib/back";
import { tr, type Key } from "@/lib/i18n";
import { pictureOf } from "@/lib/mirodil";
import { shrinkPhoto, turnPhoto } from "@/lib/image";
import { authHeader, loginAgain } from "@/lib/cloud";
import { gapCount, isMatching } from "@/lib/drill";
import type { Doubt, HeardTask } from "@/lib/heard";
import { addToHistory, loadHistory, markSolved, type HistoryEntry } from "@/lib/history";
import type { Part } from "@/lib/listen";
import { recordPhotoTask, recordResult } from "@/lib/progress";
import type { Drill as DrillData, Grade, Lang, Lesson, Topic } from "@/lib/types";
import { Tile } from "./Art";
import Camera from "./Camera";
import Drill from "./Drill";
import Icon from "./Icon";
import Ladder, { type Game } from "./Ladder";
import ReportLesson from "./ReportLesson";
import Mirodil from "./Mirodil";
import VoiceTask, { VoiceDoubts } from "./VoiceTask";

type Busy = "reading" | "hearing" | "thinking";

type Stage =
  | { s: "start" }
  /** Without a photo: type the task, open an earlier one, or find it in a textbook. */
  | { s: "other" }
  /** The child reads the task aloud, then says which number it was where it was not clear. */
  | { s: "voice" }
  | { s: "doubts"; text: string; doubts: Doubt[] }
  | { s: "busy"; what: Busy }
  | { s: "pick" }
  | { s: "confirm"; text: string; gaps?: boolean; voice?: boolean }
  | { s: "lesson"; lesson: Lesson; key?: string }
  | { s: "drill"; drill: DrillData; key?: string };

/** Many gaps of one kind or pairs to match (from the photo reader, or seen in the text) → one rule + a mini-game. */
const isDrill = (text: string, gaps?: boolean) => Boolean(gaps) || gapCount(text) >= 2 || isMatching(text);

type PostResult = { ok: boolean; status: number; data: Record<string, unknown> };

/** Busy messages change while the child waits, so a long wait doesn't look frozen. */
const WAIT_STEPS: Record<Busy, [number, Key][]> = {
  reading: [[0, "reading"], [4_000, "reading2"], [15_000, "almost"]],
  hearing: [[0, "hearing"], [6_000, "almost"]],
  thinking: [[0, "thinking"], [4_000, "thinking2"], [10_000, "thinking3"], [22_000, "almost"]],
};

function Waiting({ lang, what }: { lang: Lang; what: Busy }) {
  const [shown, setShown] = useState<Key>(what);
  useEffect(() => {
    const timers = WAIT_STEPS[what].map(([ms, key]) => setTimeout(() => setShown(key), ms));
    return () => timers.forEach(clearTimeout);
  }, [what]);
  return <>{tr(lang, shown)}</>;
}

/** What the child already did on the home screen: tapped "Take a photo" or "Read aloud", or chose a picture. */
export type Begin = "camera" | "voice" | Blob;

/** What the page around shows: the first step, reading aloud, or the rest. */
export type PhotoStep = "start" | "voice" | "more";

const hasCamera = () => typeof navigator.mediaDevices?.getUserMedia === "function";

/** One exercise from the photo: its number and instruction as printed, and the full text. */
interface PhotoTask {
  title: string;
  text: string;
  /** Many gaps of one kind, or pairs to match: one rule + a mini-game. */
  gaps?: boolean;
}

/** A page of a textbook with its exercises: the child chooses one of them at once. */
export interface BookPage {
  n: number;
  image: string;
  tasks: PhotoTask[];
  cut?: string[];
}

/** Photo (or typed) task → "Is this your problem?" → help ladder. */
export default function PhotoFlow({
  lang,
  grade,
  ai,
  onHome,
  onGame,
  onStep,
  onBooks,
  begin,
  page,
  onLeave,
}: {
  lang: Lang;
  grade: Grade;
  ai: boolean;
  onHome: () => void;
  onGame?: (g: Game) => void;
  onStep?: (step: PhotoStep) => void;
  /** Opens the textbooks. */
  onBooks?: () => void;
  begin?: Begin;
  /** The exercises come from this page of a textbook; `onLeave` goes back to the book. */
  page?: BookPage;
  onLeave?: () => void;
}) {
  const t = (k: Key) => tr(lang, k);
  const [stage, setStage] = useState<Stage>(page ? { s: "pick" } : begin instanceof Blob ? { s: "busy", what: "reading" } : { s: begin === "voice" ? "voice" : "start" });
  // The steps the child came through, the nearest last. Waiting is not a step to return to.
  const [trail, setTrail] = useState<Stage[]>([]);
  // Goes up when the child leaves a waiting screen: the late answer is then ignored.
  const run = useRef(0);
  const [photo, setPhoto] = useState<string | null>(page?.image ?? null);
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  // A photo can hold several questions; the child solves them one by one.
  const [tasks, setTasks] = useState<PhotoTask[]>(page?.tasks ?? []);
  const [current, setCurrent] = useState<number | null>(null);
  // Exercises that are only partly in the photo, by their printed numbers.
  const [cut, setCut] = useState<string[]>(page?.cut ?? []);
  // The "My tasks" entry of the lesson on screen, marked solved when the child solves it.
  const historyId = useRef<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  useEffect(() => setHistory(loadHistory()), [stage.s]);
  const [done, setDone] = useState<number[]>([]);
  const [camera, setCamera] = useState(begin === "camera" && hasCamera());
  // The camera came straight from the home screen: closing it goes back there.
  const fromHome = useRef(begin === "camera");
  const fromHomeVoice = begin === "voice";
  const begun = useRef(false);
  useEffect(() => {
    if (begun.current) return;
    begun.current = true;
    if (begin instanceof Blob) onFile(begin);
    else if (begin === "camera" && !hasCamera()) phoneCameraRef.current?.click();
    // Only once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A list to come back to after a task; the exercises of a textbook page are always one.
  const several = Boolean(page) || tasks.length > 1;
  const [over, setOver] = useState(false);
  const galleryRef = useRef<HTMLInputElement>(null);
  const phoneCameraRef = useRef<HTMLInputElement>(null);
  const voice = stage.s === "voice" || stage.s === "doubts" || (stage.s === "busy" && stage.what === "hearing") || (stage.s === "confirm" && Boolean(stage.voice));
  const step: PhotoStep = stage.s === "start" ? "start" : voice ? "voice" : "more";
  useLayoutEffect(() => onStep?.(step), [step, onStep]);
  // The lesson for the first question starts building while the child is
  // still checking the text, so "Yes" usually opens it at once.
  const prefetch = useRef<{ text: string; result: Promise<PostResult> } | null>(null);

  /** Opens a step after the current one. */
  function forward(next: Stage) {
    setTrail(stage.s === "busy" ? trail : [...trail, stage]);
    setStage(next);
  }

  /** Back to the first step: the photo button, or the textbook. */
  function restart() {
    if (page) return onLeave?.();
    setTrail([]);
    setStage({ s: "start" });
  }

  /** Back to the ways without a photo. */
  function toOther() {
    setTrail([{ s: "start" }]);
    setStage({ s: "other" });
  }

  /** Our own camera with the frame; an old browser opens the phone's camera. */
  function openCamera() {
    if (hasCamera()) setCamera(true);
    else phoneCameraRef.current?.click();
  }

  function closeCamera() {
    setCamera(false);
    if (fromHome.current) onHome();
  }

  /** From the camera, which the home screen opens directly, to "My tasks" under the photo buttons. */
  function showMyTasks() {
    fromHome.current = false;
    setCamera(false);
  }

  // From the lesson to the list of questions (or the text), from there to the photo button.
  useBackSteps(1, trail.length, () => {
    run.current++;
    const to = trail[trail.length - 1];
    setTrail(trail.slice(0, -1));
    setStage(to);
    setMessage(null);
    if (to.s === "start") setPhoto(null);
  });

  /** POST with a time limit. Returns the JSON reply, or an error code to show the user. */
  async function post(url: string, body: unknown): Promise<PostResult> {
    const ctrl = new AbortController();
    // A bit longer than the server's own AI time limits.
    const timer = setTimeout(() => ctrl.abort(), 125_000);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      // A timeout on the hosting side returns an HTML page, not JSON.
      const data = (await res.json().catch(() => ({ error: "ai_error", code: `http-${res.status}` }))) as Record<string, unknown>;
      if (res.status === 401 && data.error === "logged_out") loginAgain();
      return { ok: res.ok, status: res.status, data };
    } catch (e) {
      return { ok: false, status: 0, data: { error: "ai_error", code: e instanceof DOMException && e.name === "AbortError" ? "timeout" : "network" } };
    } finally {
      clearTimeout(timer);
    }
  }

  function showError(r: { status: number; data: Record<string, unknown> }) {
    const e = r.data.error;
    if (e === "ai_off") return setMessage(t("aiOffWord"));
    // Why the AI declined is for us, not for the child: it is in the server log.
    if (e === "unsupported") return setMessage(t("notSupported"));
    if (r.status === 429 || e === "limit") return setMessage(t("busy"));
    setMessage(`${t("error")} (${t("errorCode")}: ${String(r.data.code ?? r.status)})`);
  }

  async function onFile(file: Blob | undefined) {
    if (!file) return;
    fromHome.current = false;
    setCamera(false);
    setMessage(null);
    let dataUrl: string;
    try {
      dataUrl = await shrinkPhoto(file);
    } catch {
      setMessage(`${t("error")} (${t("errorCode")}: photo)`);
      if (stage.s === "busy") restart();
      return;
    }
    prefetch.current = null;
    if (!ai) {
      setMessage(t("aiOff"));
      toOther();
      return;
    }
    setPhoto(dataUrl);
    setCut([]);
    // A new photo starts over, also when it is taken again from the "Is this it?" step.
    setTrail([{ s: "start" }]);
    setStage({ s: "busy", what: "reading" });
    const mine = ++run.current;
    const r = await post("/api/read-task", { image: dataUrl });
    if (mine !== run.current) return;
    const found = ((r.data.tasks as (PhotoTask | string)[] | undefined) ?? []).map((x) =>
      typeof x === "string" ? { title: "", text: x } : x,
    );
    setTasks(found);
    setDone([]);
    setCurrent(null);
    if (!r.ok) {
      showError(r);
      restart();
    } else if (!r.data.readable || found.length === 0) {
      setMessage(`${t("notSupported")} (${t("errorCode")}: unreadable)`);
      restart();
    } else {
      const turn = r.data.turn as 90 | 180 | 270 | undefined;
      // A page taken sideways is shown the way the child reads it.
      const upright = turn ? await turnPhoto(dataUrl, turn).catch(() => dataUrl) : dataUrl;
      if (mine !== run.current) return;
      setPhoto(upright);
      setCut((r.data.cut as string[] | undefined) ?? []);
      showTasks(found, upright);
    }
  }

  /** The task was read aloud: the AI corrects what was heard, the child checks it. */
  async function onSaid(parts: Part[], spoken: Lang) {
    setMessage(null);
    setPhoto(null);
    setTasks([]);
    setCurrent(null);
    prefetch.current = null;
    if (!ai) {
      setMessage(t("aiOffWord"));
      toOther();
      return;
    }
    const before = trail;
    forward({ s: "busy", what: "hearing" });
    const mine = ++run.current;
    const r = await post("/api/hear-task", { parts, lang: spoken });
    if (mine !== run.current) return;
    const task = r.data as unknown as HeardTask;
    if (!r.ok || !task.heard) {
      if (r.ok) setMessage(t("voiceUnclear"));
      else showError(r);
      setTrail(before);
      setStage({ s: "voice" });
    } else if (task.doubts.length > 0) setStage({ s: "doubts", text: task.text, doubts: task.doubts });
    else setStage({ s: "confirm", text: task.text, voice: true });
  }

  /** Back to the microphone, to read the task again. */
  function readAgain() {
    setMessage(null);
    setTrail(fromHomeVoice ? [] : [{ s: "start" }]);
    setStage({ s: "voice" });
  }

  /** Tasks from a photo or a textbook: confirm one, or pick among several. */
  function showTasks(found: PhotoTask[], image: string | null) {
    setTasks(found);
    setDone([]);
    setCurrent(null);
    setMessage(null);
    const first = found[0].text;
    const mode = isDrill(first, found[0].gaps) ? "drill" : undefined;
    // The lesson for the first question starts building while the child checks the text.
    prefetch.current = { text: first, result: post("/api/lesson", { text: first, lang, grade, image: image ?? undefined, mode }) };
    setTrail([{ s: "start" }]);
    setStage(found.length === 1 ? { s: "confirm", text: first, gaps: found[0].gaps } : { s: "pick" });
  }

  async function buildLesson(text: string, withPhoto: boolean, gaps?: boolean) {
    const mode = isDrill(text, gaps) ? "drill" : undefined;
    setMessage(null);
    forward({ s: "busy", what: "thinking" });
    const mine = ++run.current;
    const early = withPhoto && prefetch.current?.text === text ? prefetch.current : null;
    // The photo goes along so the AI can read numbers from pictures and diagrams.
    const fresh = () => post("/api/lesson", { text, lang, grade, image: withPhoto ? (photo ?? undefined) : undefined, mode });
    let r = await (early?.result ?? fresh());
    if (mine !== run.current) return;
    if (!r.ok && early) {
      // The early request failed (often a busy AI): ask once more before showing an error.
      prefetch.current = null;
      if (r.data.error !== "unsupported") r = await fresh();
      if (mine !== run.current) return;
    }
    if (r.ok) {
      // Saved in "My tasks": opening it again later costs no AI call.
      const title = (current !== null ? tasks[current]?.title : tasks.length === 1 && withPhoto && tasks[0].title) || text.replace(/\s+/g, " ").slice(0, 160);
      // A step-by-step lesson may come instead of a mini-game: "My tasks" reopens what came.
      const came = r.data.drill ? mode : undefined;
      historyId.current = addToHistory({ title, text: text.slice(0, 2000), lang, grade, mode: came, key: r.data.key as string | undefined });
      const key = r.data.key as string | undefined;
      if (r.data.drill) return setStage({ s: "drill", drill: r.data.drill as DrillData, key });
      return setStage({ s: "lesson", lesson: r.data.lesson as Lesson, key });
    }
    showError(r);
    // If the photo had several questions, let the child pick another one.
    if (withPhoto && several) toPick();
    else if (withPhoto) restart();
    else toOther();
  }

  /** Opens a task from "My tasks": the saved lesson comes from the cloud, without the AI. */
  async function reopen(e: HistoryEntry) {
    setMessage(null);
    setTasks([]);
    setCurrent(null);
    setPhoto(null);
    forward({ s: "busy", what: "thinking" });
    const mine = ++run.current;
    const r = await post("/api/lesson", { text: e.text, lang: e.lang, grade: e.grade, mode: e.mode, key: e.key });
    if (mine !== run.current) return;
    if (r.ok) {
      historyId.current = addToHistory({ title: e.title, text: e.text, lang: e.lang, grade: e.grade, mode: e.mode, key: (r.data.key as string | undefined) ?? e.key });
      const key = (r.data.key as string | undefined) ?? e.key;
      if (r.data.drill) return setStage({ s: "drill", drill: r.data.drill as DrillData, key });
      return setStage({ s: "lesson", lesson: r.data.lesson as Lesson, key });
    }
    showError(r);
    restart();
  }

  /** Back to the questions of the same photo. */
  function toPick() {
    setTrail(page ? [] : [{ s: "start" }]);
    setStage({ s: "pick" });
  }

  // More questions from the same photo: back to the list; otherwise start over.
  function afterTask() {
    if (several) return toPick();
    setPhoto(null);
    setTyped("");
    restart();
  }

  // Lessons made by the AI (they have a key) can be reported; built-in ones cannot.
  const report = (stage.s === "drill" || stage.s === "lesson") && stage.key ? <ReportLesson key={stage.key} lang={lang} lessonKey={stage.key} /> : null;

  if (stage.s === "drill") {
    return (
      <div className="stack">
        <Drill
          drill={stage.drill}
          onDone={(r) => {
            recordPhotoTask(r.solved, r.maxLevel);
            if (r.solved && current !== null) setDone((d) => [...d, current]);
            if (r.solved && historyId.current) markSolved(historyId.current);
          }}
          onNext={afterTask}
          nextLabel={several ? t("nextQuestion") : undefined}
        />
        {report}
      </div>
    );
  }

  if (stage.s === "lesson") {
    return (
      <div className="stack">
        <Ladder
          lesson={stage.lesson}
          onGame={onGame}
          onDone={(r) => {
            if (stage.lesson.topic !== "other") recordResult(stage.lesson.topic as Topic, r.solved, r.maxLevel, true);
            else recordPhotoTask(r.solved, r.maxLevel);
            if (r.solved && current !== null) setDone((d) => [...d, current]);
            if (r.solved && historyId.current) markSolved(historyId.current);
          }}
          onNext={afterTask}
          nextLabel={several ? t("nextQuestion") : undefined}
        />
        {report}
      </div>
    );
  }

  // The files and the camera, for the first step and for "Take another photo".
  const picker = (
    <>
      {[galleryRef, phoneCameraRef].map((ref) => (
        <input
          key={ref === galleryRef ? "gallery" : "camera"}
          ref={ref}
          className="file-hidden"
          type="file"
          accept="image/*"
          capture={ref === phoneCameraRef ? "environment" : undefined}
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      ))}
      {camera && <Camera lang={lang} onPhoto={onFile} onClose={closeCamera} onTasks={stage.s === "start" && history.length > 0 ? showMyTasks : undefined} />}
    </>
  );

  if (stage.s === "start") {
    return (
      <div className={history.length > 0 ? "photo-start with-tasks" : "photo-start"}>
        {message && (
          <div className="mirodil-row" role="status">
            <Mirodil size={72} mood="think" />
            <div className="bubble">{message}</div>
          </div>
        )}
        <section
          className={over ? "photo-drop over" : "photo-drop"}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            onFile(e.dataTransfer.files[0]);
          }}
        >
          <div className="photo-pic">
            <span className="photo-scene" aria-hidden>
              <img src={pictureOf("praise", 220)} alt="" />
              <img src="/heroes/camera.webp" alt="" />
              <img src="/heroes/q.webp" alt="" />
            </span>
            <h2>
              <span className="phone-only">{t("photoTitle")}</span>
              <span className="wide-only">{t("photoDrop")}</span>
            </h2>
          </div>
          <div className="photo-ways">
            <button className="btn btn-camera" onClick={openCamera}>
              <Icon name="photo" size={30} /> {t("takePhoto")}
            </button>
            <button
              className="btn btn-outline"
              onClick={() => {
                setMessage(null);
                forward({ s: "voice" });
              }}
            >
              <Icon name="mic" size={26} /> {t("readAloud")}
            </button>
            <button className="btn btn-outline" onClick={() => galleryRef.current?.click()}>
              <Icon name="image" size={26} />
              <span className="phone-only">{t("fromGallery")}</span>
              <span className="wide-only">{t("chooseFile")}</span>
            </button>
          </div>
        </section>
        {history.length > 0 && <MyTasks lang={lang} list={history} onOpen={reopen} />}
        <button
          className="link-btn"
          onClick={() => {
            setMessage(null);
            forward({ s: "other" });
          }}
        >
          {t("noPhoto")}
        </button>
        {picker}
      </div>
    );
  }

  if (stage.s === "voice") {
    return (
      <>
        <VoiceTask lang={lang} message={message} onSaid={onSaid} onPhoto={openCamera} onType={() => {
            setMessage(null);
            toOther();
          }} />
        {picker}
      </>
    );
  }

  if (stage.s === "doubts") {
    return <VoiceDoubts lang={lang} text={stage.text} doubts={stage.doubts} onDone={(text) => setStage({ s: "confirm", text, voice: true })} />;
  }

  return (
    <div className="stack">
      <div className="mirodil-row">
        <Mirodil size={72} mood={stage.s === "busy" ? "think" : "happy"} />
        <div className="bubble">
          {stage.s === "busy"
            ? <Waiting key={stage.what} lang={lang} what={stage.what} />
            : stage.s === "pick"
              ? message ?? (done.length > 0 ? t("pickNext") : page ? t("bookPickTask").replace("{n}", String(page.n)) : t("pickMany"))
              : stage.s === "confirm"
                ? t(stage.voice ? "voiceIsThisIt" : "isThisIt")
                : message ?? t("noPhotoLead")}
        </div>
      </div>

      {photo && (
        <div className="photo-box">
          <img className="photo-preview" src={photo} alt="" />
          {!page && (stage.s === "pick" || stage.s === "confirm") && (
            <button className="photo-turn" onClick={() => turnPhoto(photo, 90).then(setPhoto, () => {})}>
              ↻ {t("photoTurn")}
            </button>
          )}
        </div>
      )}

      {stage.s === "busy" && (
        <div className="row" style={{ justifyContent: "center" }}>
          <div className="spinner" role="status" aria-label={t(stage.what)} />
        </div>
      )}

      {stage.s === "pick" && (
        <div className="stack">
          {tasks.map((task, i) => {
            const solved = done.includes(i);
            return (
              <button
                key={i}
                className="btn btn-light btn-wide"
                style={{ justifyContent: "space-between", textAlign: "left", whiteSpace: "normal", minHeight: 68 }}
                onClick={() => {
                  setCurrent(i);
                  buildLesson(task.text, true, task.gaps);
                }}
              >
                <span>
                  {solved ? "✓ " : ""}
                  {task.title || task.text}
                </span>
                <span aria-hidden>→</span>
              </button>
            );
          })}
        </div>
      )}

      {stage.s === "confirm" && (
        <div className="stack">
          <textarea
            className="answer-input"
            value={stage.text}
            onChange={(e) => setStage({ ...stage, text: e.target.value })}
            aria-label={t(stage.voice ? "voiceIsThisIt" : "isThisIt")}
          />
          <div className="row">
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => {
              // If the lesson does not open, the text stays in the field for typing.
              if (stage.voice) setTyped(stage.text);
              buildLesson(stage.text, !stage.voice, stage.gaps);
            }} disabled={!stage.text.trim()}>
              ✅ {t("yes")}
            </button>
            <button className="btn btn-light" style={{ flex: 1 }} onClick={stage.voice ? readAgain : openCamera}>
              {stage.voice ? `🎤 ${t("voiceAgain")}` : `📷 ${t("retake")}`}
            </button>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>
            ✏️ {t("fix")}
          </p>
        </div>
      )}

      {cut.length > 0 && photo && (stage.s === "pick" || stage.s === "confirm") && (
        <p className="muted" style={{ margin: 0, fontSize: 16 }}>{t("photoCut").replace("{list}", cut.join(", "))}</p>
      )}

      {picker}

      {stage.s === "other" && (
        <div className="stack">
          <div className="card stack">
            <label htmlFor="typed" style={{ fontWeight: 600 }}>
              ✏️ {t("orType")}
            </label>
            <form
              className="answer-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (typed.trim()) {
                  setTasks([]);
                  buildLesson(typed, false);
                }
              }}
            >
              <input
                id="typed"
                className="answer-input"
                style={{ fontSize: 22 }}
                placeholder={t("typePlaceholder")}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
              />
              <button className="btn btn-primary" type="submit" disabled={!typed.trim()}>
                {t("send")}
              </button>
            </form>
          </div>
          {onBooks && (
            <button className="subject wash-violet" onClick={onBooks}>
              <Tile icon="book" tone="violet" size={56} />
              <span className="list-words">
                <b>{t("bookTitle")}</b>
                <span className="muted">{t("bookLead")}</span>
              </span>
              <Icon name="next" />
            </button>
          )}
        </div>
      )}

      <button className="btn btn-light" onClick={onHome}>
        ← {t("home")}
      </button>
    </div>
  );
}

/** "My tasks": the last tasks, newest first; a tap opens the saved lesson. */
function MyTasks({ lang, list, onOpen }: { lang: Lang; list: HistoryEntry[]; onOpen: (e: HistoryEntry) => void }) {
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, 5);
  return (
    <section className="card stack">
      <h2 style={{ margin: 0 }}>{tr(lang, "myTasks")}</h2>
      <p className="muted" style={{ margin: 0, fontSize: 15 }}>
        {tr(lang, "myTasksNote")}
      </p>
      {shown.map((e) => (
        <button
          key={e.id}
          className="my-task"
          onClick={() => onOpen(e)}
        >
          <Tile icon={e.solved ? "check" : "math"} tone={e.solved ? "green" : "blue"} size={44} />
          <span className="two-lines">
            {e.title}
          </span>
          <Icon name="next" size={20} />
        </button>
      ))}
      {list.length > 5 && !all && (
        <button className="link-btn" style={{ margin: 0 }} onClick={() => setAll(true)}>
          {tr(lang, "myTasksAll")} ({list.length})
        </button>
      )}
    </section>
  );
}
