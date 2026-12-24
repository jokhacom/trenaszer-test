import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { listen, type Part, type Recognizer } from "../lib/listen";

vi.mock("../lib/speech", () => ({ stopSpeaking: () => {} }));

let made: FakeRecognizer[] = [];
class FakeRecognizer implements Recognizer {
  lang = "";
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  onresult: Recognizer["onresult"] = null;
  onerror: Recognizer["onerror"] = null;
  onend: Recognizer["onend"] = null;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  constructor() {
    made.push(this);
  }
  say(...results: string[][]) {
    this.onresult?.({ results: results.map((r) => r.map((transcript) => ({ transcript }))) });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  made = [];
  vi.stubGlobal("window", { webkitSpeechRecognition: FakeRecognizer, matchMedia: () => ({ matches: true }) });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function begin() {
  const text = vi.fn();
  const end = vi.fn<(parts: Part[], error: string | null) => void>();
  return { text, end, session: listen("uz", { text, end }) };
}

it("goes on listening after a pause, and ends when a whole go brings nothing", () => {
  const { text, end } = begin();
  expect(made[0].lang).toBe("uz-UZ");
  made[0].say(["Azizda o‘n besh", "Azizda ellik"]);
  made[0].onend?.();
  made[1].say(["ta olma bor"]);
  expect(text).toHaveBeenLastCalledWith("Azizda o‘n besh ta olma bor");
  made[1].onend?.();
  made[2].onerror?.({ error: "no-speech" });
  made[2].onend?.();
  expect(end).toHaveBeenCalledExactlyOnceWith([["Azizda o‘n besh", "Azizda ellik"], ["ta olma bor"]], null);
  expect(made).toHaveLength(3);
});

it("ends once when the child taps Done, also if the phone never answers", () => {
  const { end, session } = begin();
  made[0].say(["25 + 7"]);
  session.stop();
  expect(made[0].stop).toHaveBeenCalled();
  vi.advanceTimersByTime(3000);
  made[0].onend?.();
  expect(end).toHaveBeenCalledExactlyOnceWith([["25 + 7"]], null);
});

it.each([
  ["not-allowed", "denied"],
  ["language-not-supported", "language"],
  ["network", "network"],
  ["no-speech", "silence"],
])("says why nothing was heard: %s", (code, error) => {
  const { end } = begin();
  made[0].onerror?.({ error: code });
  made[0].onend?.();
  expect(end).toHaveBeenCalledExactlyOnceWith([], error);
  expect(made).toHaveLength(1);
});

it("reports nothing after the child has left", () => {
  const { end, session } = begin();
  made[0].say(["25"]);
  session.cancel();
  made[0].onend?.();
  vi.advanceTimersByTime(200_000);
  expect(made[0].abort).toHaveBeenCalled();
  expect(end).not.toHaveBeenCalled();
  expect(made).toHaveLength(1);
});
