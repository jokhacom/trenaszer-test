// Reading a task aloud: the browser's own speech recognition turns the voice
// into text. We never get the sound, only the words. The browser usually sends
// the sound to its maker's service (Google in Chrome, Apple in Safari).

import { stopSpeaking } from "./speech";
import type { Lang } from "./types";

const LOCALE: Record<Lang, string> = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };

/** A longer reading is most likely a microphone left on. */
const LIMIT_MS = 120_000;

/** One stretch of speech: the best guess first, then what else it could have been. */
export type Part = string[];

export type ListenError = "denied" | "language" | "network" | "silence" | "failed";

// TypeScript does not know the recogniser: it is not in every browser yet.
interface Results {
  readonly length: number;
  readonly [i: number]: { readonly length: number; readonly [i: number]: { transcript: string } };
}
export interface Recognizer {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: Results }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function recognizerClass(): (new () => Recognizer) | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, (new () => Recognizer) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const canListen = () => recognizerClass() !== undefined;

const ERRORS: Record<string, ListenError> = {
  "not-allowed": "denied",
  "service-not-allowed": "failed",
  "audio-capture": "denied",
  "language-not-supported": "language",
  network: "network",
};

/** Everything heard in one go of the recogniser, with other readings of each stretch. */
function partsOf(results: Results): Part[] {
  const parts: Part[] = [];
  for (let i = 0; i < results.length; i++) {
    const guesses: string[] = [];
    for (let j = 0; j < results[i].length; j++) {
      const text = results[i][j].transcript.trim();
      if (text && !guesses.includes(text)) guesses.push(text);
    }
    if (guesses.length) parts.push(guesses);
  }
  return parts;
}

export interface Listening {
  /** The child has finished reading. */
  stop: () => void;
  /** The child left: the microphone goes off and nothing is reported. */
  cancel: () => void;
}

/**
 * Listens until the child says "done" or stops speaking. The recogniser gives
 * up after a short pause, and children pause a lot, so it is started again
 * until one whole go brings nothing.
 */
export function listen(
  lang: Lang,
  on: { text: (soFar: string) => void; end: (parts: Part[], error: ListenError | null) => void },
): Listening {
  const Class = recognizerClass();
  let rec: Recognizer | null = null;
  let heard: Part[] = [];
  let over = false;
  let stopping = false;
  let late: ReturnType<typeof setTimeout> | undefined;
  const limit = setTimeout(stop, LIMIT_MS);

  function finish(error: ListenError | null) {
    if (over) return;
    over = true;
    clearTimeout(limit);
    clearTimeout(late);
    // What was heard before a failure is still useful.
    on.end(heard, heard.length ? null : (error ?? "silence"));
  }

  function go() {
    if (!Class) return finish("failed");
    let now: Part[] = [];
    let error: ListenError | null = null;
    const r = new Class();
    rec = r;
    r.lang = LOCALE[lang];
    // On phones the long mode repeats the same words; short goes are reliable.
    r.continuous = !window.matchMedia("(pointer: coarse)").matches;
    r.interimResults = true;
    r.maxAlternatives = 3;
    r.onresult = (e) => {
      if (over) return;
      now = partsOf(e.results);
      on.text([...heard, ...now].map((p) => p[0]).join(" "));
    };
    r.onerror = (e) => {
      if (e.error !== "no-speech" && e.error !== "aborted") error = ERRORS[e.error] ?? "failed";
    };
    r.onend = () => {
      if (over) return;
      heard = [...heard, ...now];
      if (stopping || error || now.length === 0) return finish(error);
      go();
    };
    try {
      r.start();
    } catch {
      finish("failed");
    }
  }

  function stop() {
    if (over || stopping) return;
    stopping = true;
    rec?.stop();
    // Some phones never say that they have stopped.
    late = setTimeout(() => {
      rec?.onend?.();
      rec?.abort();
    }, 2500);
  }

  stopSpeaking();
  go();
  return {
    stop,
    cancel: () => {
      over = true;
      clearTimeout(limit);
      clearTimeout(late);
      rec?.abort();
    },
  };
}

// An adult turns voice input on once on each device, after reading where the sound goes.
const KEY = "mirodil:voice-input";

export function voiceInputOn(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

export function setVoiceInput(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "on");
    else localStorage.removeItem(KEY);
  } catch {
    // Private mode: the adult is asked again next time.
  }
}
