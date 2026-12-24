import { finishBook } from "@/lib/server/books";
import { bookFamily, failure, isId } from "@/lib/server/books-api";

export const runtime = "nodejs";

/** The browser has uploaded the PDF: the book appears in the child's list. `replaces`: the old book it takes the place of. */
export async function POST(req: Request) {
  const family = await bookFamily(req);
  if ("denied" in family) return family.denied;
  const body = (await req.json().catch(() => null)) as { id?: unknown; replaces?: unknown } | null;
  if (!isId(body?.id) || (body.replaces !== undefined && !isId(body.replaces))) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const ready = await finishBook(body.id, family.owner, body.replaces);
    return ready ? Response.json({ ready }) : Response.json({ error: "ai_error", code: "no-file" }, { status: 404 });
  } catch (e) {
    return failure("ready", e);
  }
}
