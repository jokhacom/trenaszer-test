import { AuthError, authEnabled, deleteUser, userFromToken } from "@/lib/server/auth";
import { deleteFamilyBooks } from "@/lib/server/books";
import { db, migrate } from "@/lib/server/db";

export const runtime = "nodejs";

/**
 * "Delete account" in the app (Google Play requires it inside the app):
 * the family's saved progress, its textbooks and the parent's login are removed for good.
 * Task texts and lessons are not linked to anyone, so nothing else is kept.
 */
export async function DELETE(req: Request) {
  if (!authEnabled()) return Response.json({ error: "auth_off" }, { status: 503 });
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const user = token ? await userFromToken(token).catch(() => null) : null;
  if (!user) return Response.json({ error: "logged_out" }, { status: 401 });
  try {
    const s = db();
    if (s) {
      await migrate(s);
      await s`delete from family_data where user_id = ${user.id}`;
      await deleteFamilyBooks(user.id);
    }
    await deleteUser(user.id);
    return Response.json({ deleted: true });
  } catch (e) {
    console.error("account delete failed", e);
    const status = e instanceof AuthError ? e.status : 502;
    return Response.json({ error: e instanceof AuthError ? e.code : "delete" }, { status });
  }
}
