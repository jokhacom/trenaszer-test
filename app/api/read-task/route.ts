import { requireLogin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { aiEnabled, AiError, readTask } from "@/lib/server/ai";
import { parsePicture } from "@/lib/server/photo";
import { allow, clientIp } from "@/lib/server/store";

export const runtime = "nodejs";
// Above the AI time limits in lib/server/ai.ts, so a slow answer ends with a clear error code.
export const maxDuration = 120;

export async function POST(req: Request) {
  const denied = await requireLogin(req, Boolean(db()));
  if (denied) return denied;
  if (!aiEnabled()) return Response.json({ error: "ai_off" }, { status: 503 });
  if (!allow(clientIp(req), "read", 30)) return Response.json({ error: "limit" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { image?: string } | null;
  const picture = parsePicture(body?.image);
  if (!picture) return Response.json({ error: "bad_image" }, { status: 400 });

  try {
    const out = await readTask(picture.data, picture.mediaType);
    return Response.json(out);
  } catch (e) {
    console.error("read-task failed", e);
    const error = e instanceof AiError ? e.message : "ai_error";
    const code = e instanceof AiError ? e.code : "unknown";
    return Response.json({ error, code }, { status: error === "limit" ? 429 : 502 });
  }
}
