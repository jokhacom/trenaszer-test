// TEMPORARY, preview only: fixed phrases to choose the Uzbek voice.
import { askVoice, VOICES } from "@/lib/server/voice-try";
export const dynamic = "force-dynamic";
const TEXTS = [
  "Salom! Men Mirodilman. Javobni bilaman, lekin aytmayman. O‘zing yechib ko‘r, men yoningda bo‘laman!",
  "Yozda Aziz bobosinikiga, qishloqqa keldi. Bobosi unga ko‘k varrak yasab berdi. Ertalab kuchli shamol esdi.",
];
const done = new Map<string, ArrayBuffer>();
export async function GET(req: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response(null, { status: 404 });
  const q = new URL(req.url).searchParams;
  const voice = VOICES[q.get("v") as keyof typeof VOICES];
  const text = TEXTS[Number(q.get("t"))];
  if (!voice || !text) return new Response(null, { status: 400 });
  const id = `${voice}${q.get("t")}`;
  try {
    const audio = done.get(id) ?? (await askVoice(text, "uz", voice, req.headers.get("x-vercel-oidc-token") ?? ""));
    done.set(id, audio);
    if (q.has("check")) return Response.json({ ok: true, bytes: audio.byteLength });
    return new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=86400" } });
  } catch (e) {
    return Response.json({ error: String(e), token: Boolean(req.headers.get("x-vercel-oidc-token")) }, { status: 502 });
  }
}
