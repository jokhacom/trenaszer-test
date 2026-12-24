import { afterEach, describe, expect, it, vi } from "vitest";
import { forSpeech, pickVoice } from "../lib/speech";

const v = (name: string, lang: string) => ({ name, lang, voiceURI: name, default: false, localService: true }) as SpeechSynthesisVoice;

describe("pickVoice", () => {
  it("prefers a natural voice to a robotic one listed first", () => {
    const list = [v("Microsoft Irina Desktop", "ru-RU"), v("Google русский", "ru-RU"), v("Microsoft Svetlana Online (Natural)", "ru-RU")];
    expect(pickVoice(list, "ru")?.name).toContain("Svetlana");
    expect(pickVoice(list.slice(0, 2), "ru")?.name).toBe("Google русский");
  });
  it("skips Apple's joke voices", () => {
    expect(pickVoice([v("Albert", "en-US"), v("Zarvox", "en-US"), v("Samantha", "en-US")], "en")?.name).toBe("Samantha");
  });
  it("reads Android's en_US and never takes another language", () => {
    expect(pickVoice([v("English", "en_US")], "en")?.name).toBe("English");
    expect(pickVoice([v("Google русский", "ru-RU")], "uz")).toBeNull();
  });
});

describe("speak", () => {
  afterEach(() => vi.unstubAllGlobals());

  async function setup(tts: boolean, clipOk = true) {
    vi.resetModules();
    const said: string[] = [];
    const played: string[] = [];
    const synth = { getVoices: () => [v("Google русский", "ru-RU")], speak: (u: { text: string }) => said.push(u.text), cancel: () => {}, speaking: false };
    vi.stubGlobal("window", { speechSynthesis: synth });
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
    vi.stubGlobal("Audio", class { src = ""; addEventListener() {} pause() {} play() { played.push(this.src); return Promise.resolve(); } });
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      url === "/api/status" ? Response.json({ tts }) : new Response("mp3", { status: clipOk ? 200 : 502 })));
    vi.doMock("../lib/cloud", () => ({ authHeader: async () => ({}) }));
    const { speak } = await import("../lib/speech");
    return { speak, said, played };
  }

  it("uses the voice service even when the device has a voice", async () => {
    const { speak, said, played } = await setup(true);
    speak("Привет", "ru");
    await vi.waitFor(() => expect(played).toHaveLength(1));
    expect(said).toEqual([]);
  });
  it("falls back to the device when the service fails or is off", async () => {
    for (const [tts, ok] of [[true, false], [false, true]] as const) {
      const { speak, said, played } = await setup(tts, ok);
      speak("Привет", "ru");
      await vi.waitFor(() => expect(said).toEqual(["Привет"]));
      expect(played).toEqual([]);
    }
  });
  it("plays only the latest request", async () => {
    const { speak, played } = await setup(true);
    speak("Раз", "ru");
    speak("Два", "ru");
    await vi.waitFor(() => expect(played).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 20));
    expect(played).toHaveLength(1);
  });
});

it("reads 14:45 as a time and 24 : 4 as division", () => {
  expect(forSpeech("Урок начался в 14:45.", "ru")).toBe("Урок начался в 14 45.");
  expect(forSpeech("24 : 4 = 6", "ru")).toContain("разделить на");
  expect(forSpeech("24:12=2", "ru")).toContain("разделить на");
});
