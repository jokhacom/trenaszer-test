import { requireLogin } from "@/lib/server/auth";
import { db, migrate } from "@/lib/server/db";
import { allow, clientIp, forgetLesson, getLesson } from "@/lib/server/store";
import { LANGS, type Lang } from "@/lib/types";

export const runtime = "nodejs";

const REPORT_REASONS = ["wrong", "unsuitable", "other"] as const;

/**
 * "Report this lesson": Google Play asks apps whose content an AI makes to let
 * users flag it without leaving the app. The lesson is kept for us to look at,
 * and it stops being given to other children.
 */
export async function POST(req: Request) {
  const s = db();
  const denied = await requireLogin(req, Boolean(s));
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { key?: unknown; reason?: unknown; lang?: unknown } | null;
  const key = typeof body?.key === "string" && body.key.length > 0 && body.key.length <= 5000 ? body.key : null;
  const reason = REPORT_REASONS.includes(body?.reason as never) ? (body!.reason as string) : null;
  const lang = LANGS.includes(body?.lang as Lang) ? (body!.lang as Lang) : "uz";
  if (!key || !reason) return Response.json({ error: "bad_request" }, { status: 400 });
  if (!allow(clientIp(req), "report", 20)) return Response.json({ error: "limit" }, { status: 429 });
  try {
    const lesson = await getLesson(key);
    if (s) {
      await migrate(s);
      await s`insert into lesson_reports (key, reason, lang, lesson) values (${key}, ${reason}, ${lang}, ${lesson ? s.json(lesson as never) : null})`;
    } else {
      console.warn("lesson report", reason, key);
    }
    await forgetLesson(key);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("report failed", e);
    return Response.json({ error: "report" }, { status: 502 });
  }
}
