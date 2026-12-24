import { requireLogin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { aiEnabled, AiError, hearTask } from "@/lib/server/ai";
import { allow, clientIp } from "@/lib/server/store";
import { LANGS, type Lang } from "@/lib/types";

export const runtime = "nodejs";
// Above the AI time limit in lib/server/ai.ts, so a slow answer ends with a clear error code.
export const maxDuration = 60;

const MAX_CHARS = 6000;

/** The words of a task read aloud (text only, never sound) → the corrected task. */
export async function POST(req: Request) {
  const denied = await requireLogin(req, Boolean(db()));
  if (denied) return denied;
  if (!aiEnabled()) return Response.json({ error: "ai_off" }, { status: 503 });
  if (!allow(clientIp(req), "hear", 30)) return Response.json({ error: "limit" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { parts?: unknown; lang?: string } | null;
  const lang = LANGS.includes(body?.lang as Lang) ? (body!.lang as Lang) : "ru";
  const parts = (Array.isArray(body?.parts) ? body.parts : [])
    .map((p) => (Array.isArray(p) ? p.filter((x): x is string => typeof x === "string" && x.trim() !== "").slice(0, 3) : []))
    .filter((p) => p.length > 0);
  if (parts.length === 0 || parts.flat().join("").length > MAX_CHARS) return Response.json({ error: "bad_text", code: "text" }, { status: 400 });

  try {
    return Response.json(await hearTask(parts, lang));
  } catch (e) {
    console.error("hear-task failed", e);
    const error = e instanceof AiError ? e.message : "ai_error";
    const code = e instanceof AiError ? e.code : "unknown";
    return Response.json({ error, code }, { status: error === "limit" ? 429 : 502 });
  }
}
