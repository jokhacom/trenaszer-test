// Three short sounds: "ti-ding" for a right answer, a low "du-dun" for a wrong
// one and "ta-dam" at the end of a story, a word lesson or a game. They are made
// here from plain tones, so nothing has to be downloaded and they work without a
// connection. The wrong-answer sound is round and soft on purpose: it says
// "look again", never "bad".

const KEY = "mirodil:sounds";

/** One tone: when it starts (s), how high (Hz), how long (s), how loud (0 to 1). */
export type Tone = { at: number; hz: number; len: number; vol: number; wave?: OscillatorType };

/** "Ti-ding": a short high note and a higher one that rings like a little bell. */
export const RIGHT: Tone[] = [
  { at: 0, hz: 987.77, len: 0.13, vol: 0.24 },
  { at: 0.12, hz: 1318.51, len: 0.55, vol: 0.26 },
  { at: 0.12, hz: 2637.02, len: 0.3, vol: 0.06 },
];

/** "Du-dun": two low, round knocks, the second a little lower. */
export const AGAIN: Tone[] = [
  { at: 0, hz: 220, len: 0.16, vol: 0.24, wave: "triangle" },
  { at: 0.18, hz: 164.81, len: 0.34, vol: 0.24, wave: "triangle" },
];

/** "Ta-dam": a quick low chord, then a full higher one that rings on. */
export const DONE: Tone[] = [
  { at: 0, hz: 392, len: 0.14, vol: 0.14, wave: "triangle" },
  { at: 0, hz: 493.88, len: 0.14, vol: 0.12, wave: "triangle" },
  { at: 0.17, hz: 523.25, len: 0.95, vol: 0.14, wave: "triangle" },
  { at: 0.17, hz: 659.25, len: 0.95, vol: 0.12, wave: "triangle" },
  { at: 0.17, hz: 783.99, len: 0.95, vol: 0.12, wave: "triangle" },
  { at: 0.17, hz: 1046.5, len: 0.8, vol: 0.08 },
];

export const lengthOf = (tones: Tone[]): number => Math.max(...tones.map((t) => t.at + t.len));

/** On unless the family turned them off in the settings. Kept on this device. */
export function soundsOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

export function setSounds(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // Private mode: the sounds stay as they were.
  }
}

let ctx: AudioContext | null = null;
let endsAt = 0;

/** Milliseconds until the sound is over: the voice waits for it (lib/speech.ts). */
export const soundLeft = (): number => Math.max(0, endsAt - Date.now());

let hush: () => void = () => undefined;
/** What to do before a sound: lib/speech.ts stops the voice, so they never overlap. */
export const beforeSound = (cb: () => void) => {
  hush = cb;
};

function play(tones: Tone[], wait = 0) {
  if (typeof window === "undefined" || !("AudioContext" in window) || !soundsOn()) return;
  hush();
  try {
    ctx ??= new AudioContext();
    // Called from a tap, so the browser lets the sound start.
    if (ctx.state === "suspended") void ctx.resume();
    const start = ctx.currentTime + 0.02 + wait / 1000;
    for (const t of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = t.wave ?? "sine";
      osc.frequency.value = t.hz;
      gain.gain.setValueAtTime(0.0001, start + t.at);
      gain.gain.exponentialRampToValueAtTime(t.vol, start + t.at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + t.at + t.len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + t.at);
      osc.stop(start + t.at + t.len + 0.02);
    }
    endsAt = Date.now() + wait + lengthOf(tones) * 1000 + 60;
  } catch {
    // No sound on this device: the words and the colour say the same.
  }
}

export const playRight = () => play(RIGHT);
export const playAgain = () => play(AGAIN);
/** Waits for the "ti-ding" of the last answer, so the two never overlap. */
export const playDone = () => play(DONE, soundLeft());
