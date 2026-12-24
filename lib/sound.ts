// Two short sounds: a bright one for a right answer and a soft one for "try
// again". They are made here from pure tones, so nothing has to be downloaded
// and they work without a connection. The wrong-answer sound is quiet and low
// on purpose: it says "listen, look again", never "bad".

const KEY = "mirodil:sounds";

/** One tone: when it starts (s), how high (Hz), how long (s), how loud (0 to 1). */
export type Tone = { at: number; hz: number; len: number; vol: number };

export const RIGHT: Tone[] = [
  { at: 0, hz: 659.25, len: 0.16, vol: 0.2 },
  { at: 0.1, hz: 783.99, len: 0.16, vol: 0.2 },
  { at: 0.2, hz: 1046.5, len: 0.42, vol: 0.22 },
];

export const AGAIN: Tone[] = [
  { at: 0, hz: 392, len: 0.2, vol: 0.13 },
  { at: 0.17, hz: 329.63, len: 0.32, vol: 0.12 },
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

function play(tones: Tone[]) {
  if (typeof window === "undefined" || !("AudioContext" in window) || !soundsOn()) return;
  try {
    ctx ??= new AudioContext();
    // Called from a tap, so the browser lets the sound start.
    if (ctx.state === "suspended") void ctx.resume();
    const start = ctx.currentTime + 0.02;
    for (const t of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = t.hz;
      gain.gain.setValueAtTime(0.0001, start + t.at);
      gain.gain.exponentialRampToValueAtTime(t.vol, start + t.at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + t.at + t.len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + t.at);
      osc.stop(start + t.at + t.len + 0.02);
    }
    endsAt = Date.now() + lengthOf(tones) * 1000 + 60;
  } catch {
    // No sound on this device: the words and the colour say the same.
  }
}

export const playRight = () => play(RIGHT);
export const playAgain = () => play(AGAIN);
