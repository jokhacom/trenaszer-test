// Reading texts aloud. The ready texts (stories, lessons, Mirodil's own words)
// are recorded once as files, in one voice on every device. Other texts are read
// by the site's voice service (/api/tts) when it is set up; otherwise, or when
// the service fails, by the best voice of the device.

import { authHeader } from "./cloud";
import { clipsOf } from "./recorded";
import { beforeSound, soundLeft } from "./sound";
import type { Lang } from "./types";

const LOCALE: Record<Lang, string> = { uz: "uz", ru: "ru", en: "en" };

const SIGNS: Record<Lang, [RegExp, string][]> = {
  uz: [[/\+/g, " qo‘shuv "], [/[−-]/g, " ayiruv "], [/×/g, " ko‘paytiruv "], [/[:÷]/g, " bo‘luv "], [/=/g, " teng "], [/\?/g, " necha? "]],
  ru: [[/\+/g, " плюс "], [/[−-]/g, " минус "], [/×/g, " умножить на "], [/[:÷]/g, " разделить на "], [/=/g, " равно "], [/\?/g, " сколько? "]],
  en: [[/\+/g, " plus "], [/[−-]/g, " minus "], [/×/g, " times "], [/[:÷]/g, " divided by "], [/=/g, " equals "], [/\?/g, " what? "]],
};

// Device voices differ a lot: some are close to a person, some are harsh
// robots, and Apple lists joke voices among the English ones.
const NATURAL = /natural|neural|premium|enhanced|siri/i;
const GOOD = /google|samantha|milena/i;
const ROBOT = /espeak|compact|\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;

function score(v: SpeechSynthesisVoice): number {
  const name = `${v.name} ${v.voiceURI}`;
  if (ROBOT.test(name)) return -10;
  let n = NATURAL.test(name) ? 10 : GOOD.test(name) ? 5 : 0;
  if (/^en[-_](us|gb)/i.test(v.lang)) n += 1;
  return n;
}

/** The most natural of the device's voices for the language. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  const own = voices.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === LOCALE[lang]);
  // On equal scores the browser's own order stays (sort is stable).
  return own.sort((a, b) => score(b) - score(a))[0] ?? null;
}

function voiceFor(lang: Lang): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return pickVoice(window.speechSynthesis.getVoices(), lang);
}

// Names of the recorded sentences by language, loaded once.
let recorded: Partial<Record<Lang, ReadonlySet<string>>> = {};
let loadingNames: Promise<void> | null = null;

function loadRecorded(): Promise<void> {
  loadingNames ??= fetch("/voice/index.json")
    .then((r) => r.json())
    .then((d: Partial<Record<Lang, string[]>>) => {
      recorded = Object.fromEntries(Object.entries(d).map(([l, names]) => [l, new Set(names)]));
      listeners.forEach((cb) => cb());
    })
    // Offline now: the next text tries again.
    .catch(() => {
      loadingNames = null;
    });
  return loadingNames;
}

// Whether the site's voice service is set up (asked once from /api/status).
let serverVoice = false;
let answered = false;
let asked: Promise<void> | null = null;
const listeners = new Set<() => void>();

function askServer(): Promise<void> {
  asked ??= fetch("/api/status")
    .then((r) => r.json())
    .then((d: { tts?: boolean }) => {
      serverVoice = Boolean(d.tts);
      listeners.forEach((cb) => cb());
    })
    .catch(() => undefined)
    .finally(() => {
      answered = true;
    });
  return asked;
}

/** Whether something can read in the language; with a text, whether this very text can be read. */
export function canSpeak(lang: Lang, text?: string): boolean {
  if (serverVoice || voiceFor(lang) !== null) return true;
  const have = recorded[lang];
  return Boolean(have?.size && text && clipsOf(forSpeech(forReading(text), lang), lang, have));
}

/** Text as a person reads it: pictures and marks (✓ → 📧 🇺🇿) dropped, math signs (+ − × =) kept. */
export function forReading(text: string): string {
  return text
    // "12 345" is one number, not two.
    .replace(/(\d)\u00a0(?=\d{3})/g, "$1")
    .replace(/[\p{Extended_Pictographic}\p{So}\u{2190}-\u{21FF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{20E3}\u{200D}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

const RU_PARTS = ["", "", "вторых", "третьих", "четвёртых", "пятых", "шестых", "седьмых", "восьмых", "девятых", "десятых", "одиннадцатых", "двенадцатых"];

/** "3/8" as it is said: «3 восьмых», «8 dan 3», "3 over 8". */
function sayFraction(top: string, bottom: string, lang: Lang): string {
  if (lang === "uz") return `${bottom} dan ${top === "?" ? "necha" : top}`;
  if (lang === "en") return `${top === "?" ? "what" : top} over ${bottom}`;
  const parts = RU_PARTS[Number(bottom)];
  const n = top === "?" ? "сколько" : top;
  if (!parts) return `${n} дробь ${bottom}`;
  if (top === "1") return `одна ${parts === "третьих" ? "третья" : parts.replace(/ых$/, "ая")}`;
  return `${top === "2" ? "две" : n} ${parts}`;
}

/** Turns "35 + 27 = ?" into words so the voice reads it like a teacher. */
export function forSpeech(text: string, lang: Lang): string {
  let s = text.replace(/…/g, ", ").replace(/[«»"“”]/g, "").replace(/≈/g, { uz: " taxminan ", ru: " примерно ", en: " is about " }[lang]);
  s = s.replace(/(\d+|\?)\/(\d+)/g, (_, a: string, b: string) => sayFraction(a, b, lang));
  // "14:45" is a time, not a division (that has spaces: "24 : 4").
  s = s.replace(/(?<![\d:])(\d{1,2}):([0-5]\d)(?![\d:])(?!\s*=)/g, "$1 $2");
  // Signs between numbers only; dashes inside words stay as they are.
  for (const [re, word] of SIGNS[lang]) {
    s = s.replace(new RegExp(`(?<=[\\d\\s?])${re.source}(?=[\\s\\d?]|$)`, "g"), word);
  }
  return s.replace(/\s+/g, " ").trim();
}

// One player for all clips. iPhones let a page play sound only from a tap, and
// a clip arrives after the tap is over; a player that was started once inside a
// tap may play later clips too, so the first tap starts it with silence.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
let player: HTMLAudioElement | null = null;
let unlocked = false;
let clipPlaying = false;
/** The sentences still to play after this one. */
let queue: string[] = [];
const clips = new Map<string, string>();

// Only the latest request plays: with the mouse moving fast, an older clip may arrive later.
let latest = 0;

function getPlayer(): HTMLAudioElement {
  if (!player) {
    player = new Audio();
    player.addEventListener("ended", () => {
      const next = queue.shift();
      if (!clipPlaying || !next) clipPlaying = false;
      else playClip(next, latest);
    });
  }
  return player;
}

function unlockPlayer() {
  if (unlocked || !navigator.userActivation?.isActive) return;
  unlocked = true;
  const p = getPlayer();
  p.src = SILENCE;
  p.play().catch(() => undefined);
}

function playClip(url: string, ticket: number, failed?: () => void) {
  const p = getPlayer();
  p.src = url;
  clipPlaying = true;
  // Autoplay may be blocked until the first tap: then the 🔊 button works.
  p.play().catch((e: unknown) => {
    if (ticket !== latest) return;
    clipPlaying = false;
    // The file did not load (a weak connection): another voice reads the text.
    if (!(e instanceof DOMException && e.name === "NotAllowedError")) failed?.();
  });
}

function speakOnDevice(text: string, lang: Lang): boolean {
  const voice = voiceFor(lang);
  if (!voice) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
  return true;
}

async function speakOnServer(text: string, lang: Lang, ticket: number) {
  const id = `${lang}|${text}`;
  let url = clips.get(id);
  if (!url) {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ text, lang }),
    }).catch(() => null);
    const blob = res?.ok ? await res.blob().catch(() => null) : null;
    if (!blob) {
      // No network or the month's quota is over: better a plain voice than silence.
      if (ticket === latest) speakOnDevice(text, lang);
      return;
    }
    url = URL.createObjectURL(blob);
    clips.set(id, url);
  }
  if (ticket !== latest) return;
  playClip(url, ticket);
}

export function speak(text: string, lang: Lang): boolean {
  stopSpeaking();
  const ticket = latest;
  const words = forSpeech(forReading(text), lang);
  unlockPlayer();
  // The sound of a right or wrong answer first, then the voice, never both at once.
  const wait = soundLeft();
  if (wait > 0) {
    setTimeout(() => {
      if (ticket === latest) say(words, lang, ticket);
    }, wait);
    return canSpeak(lang);
  }
  return say(words, lang, ticket);
}

function say(words: string, lang: Lang, ticket: number): boolean {
  const have = recorded[lang];
  if (have) return sayRecorded(words, lang, ticket, have) || sayLive(words, lang, ticket);
  // The first time, ask which recordings there are.
  void loadRecorded().then(() => {
    if (ticket !== latest) return;
    if (!sayRecorded(words, lang, ticket, recorded[lang] ?? new Set())) sayLive(words, lang, ticket);
  });
  return canSpeak(lang);
}

/** Plays the recordings of the text, sentence after sentence; false when any of them is missing. */
function sayRecorded(words: string, lang: Lang, ticket: number, have: ReadonlySet<string>): boolean {
  const files = clipsOf(words, lang, have);
  if (!files) return false;
  queue = files.slice(1);
  playClip(files[0], ticket, () => sayLive(words, lang, ticket));
  return true;
}

function sayLive(words: string, lang: Lang, ticket: number): boolean {
  if (answered && !serverVoice) return speakOnDevice(words, lang);
  // The first time, ask whether the site's voice service is there.
  void askServer().then(() => {
    if (ticket !== latest) return;
    if (serverVoice) void speakOnServer(words.slice(0, 1200), lang, ticket);
    else speakOnDevice(words, lang);
  });
  return canSpeak(lang);
}

export function stopSpeaking() {
  latest++;
  queue = [];
  if (clipPlaying) player?.pause();
  clipPlaying = false;
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

/** Whether anything is being read aloud now. */
export function isSpeaking(): boolean {
  if (clipPlaying) return true;
  return typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis.speaking;
}

/** Voices load asynchronously in some browsers; the voice service answer too. */
export function onVoicesReady(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  listeners.add(cb);
  void askServer();
  void loadRecorded();
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  synth?.addEventListener("voiceschanged", cb);
  cb();
  return () => {
    listeners.delete(cb);
    synth?.removeEventListener("voiceschanged", cb);
  };
}

beforeSound(stopSpeaking);
