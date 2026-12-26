// Reading text aloud on the server: ElevenLabs through Vercel AI Gateway, for
// Uzbek and for texts that have no recording (new lessons). No key is needed:
// Vercel signs every request of the site itself. It costs about $0.08 per
// 1,000 characters from the AI Gateway balance, so each sound is made once
// and kept in Supabase Storage.

import type { Lang } from "../types";

const MODEL = "elevenlabs/eleven-v4";
/** Young friendly male voices of ElevenLabs, the closest to the recorded one. */
export const VOICES = { will: "bIHbv24MWmeRgasZH58o", liam: "TX3LPaxmHKxFdv7VOQHJ", eric: "cjVigY5qzO86Huf0OWal" };

/** MP3 audio from the service. */
export async function askVoice(text: string, lang: Lang, voice: string, token: string): Promise<ArrayBuffer> {
  const res = await fetch("https://ai-gateway.vercel.sh/v4/ai/speech-model", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "ai-gateway-protocol-version": "0.0.1",
      "ai-speech-model-specification-version": "4",
      "ai-model-id": MODEL,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, voice, language: lang, outputFormat: "mp3" }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`tts-${res.status}: ${(await res.text()).slice(0, 300)}`);
  const { audio } = (await res.json()) as { audio?: string };
  if (!audio) throw new Error("tts-empty");
  const bytes = Buffer.from(audio, "base64");
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
