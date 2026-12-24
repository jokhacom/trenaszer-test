import { whoAsks } from "@/lib/server/auth";
import { createBook, deleteBook, deleteOldCommonBooks, listBooks } from "@/lib/server/books";
import { bookFamily, booksEnabled, failure, isId, noBook, toCover, toGrade, toLang, toPage, toSubject } from "@/lib/server/books-api";
import { db } from "@/lib/server/db";
import { MAX_BOOK_BYTES } from "@/lib/server/storage";
import { allow, clientIp } from "@/lib/server/store";

export const runtime = "nodejs";

/** The family's textbooks, for all grades. */
export async function GET(req: Request) {
  const who = await whoAsks(req, Boolean(db()));
  if (who instanceof Response) return who;
  if (!booksEnabled()) return Response.json({ enabled: false, books: [] });
  await deleteOldCommonBooks().catch((e) => console.error("books: old common books not deleted", e));
  try {
    return Response.json({ enabled: true, books: await listBooks(who) });
  } catch (e) {
    return failure("list", e);
  }
}

/** Adds a textbook: saves its details and returns a one-time upload URL for the PDF. */
export async function POST(req: Request) {
  const family = await bookFamily(req);
  if ("denied" in family) return family.denied;
  if (!allow(clientIp(req), "book-add", 10)) return Response.json({ error: "limit" }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "";
  const grade = toGrade(body?.grade);
  const lang = toLang(body?.lang);
  const subject = toSubject(body?.subject);
  const size = Number(body?.size);
  if (!title || !grade || !lang || !subject) return Response.json({ error: "bad_request" }, { status: 400 });
  if (!Number.isFinite(size) || size <= 0 || size > MAX_BOOK_BYTES) return Response.json({ error: "too_big" }, { status: 413 });
  try {
    return Response.json(await createBook({ title, grade, lang, subject, cover: toCover(body?.cover), pages: toPage(body?.pages) }, size, family.owner));
  } catch (e) {
    return failure("create", e);
  }
}

/** Deletes one of the family's textbooks: /api/books?id=… */
export async function DELETE(req: Request) {
  const family = await bookFamily(req);
  if ("denied" in family) return family.denied;
  const id = new URL(req.url).searchParams.get("id");
  if (!isId(id)) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    return (await deleteBook(id, family.owner)) ? Response.json({ deleted: true }) : noBook();
  } catch (e) {
    return failure("delete", e);
  }
}
