import { openBook } from "@/lib/server/books";
import { bookFamily, failure, isId, noBook } from "@/lib/server/books-api";

export const runtime = "nodejs";

/** A temporary address of the PDF for the page viewer: /api/books/file?id=… */
export async function GET(req: Request) {
  const family = await bookFamily(req);
  if ("denied" in family) return family.denied;
  const id = new URL(req.url).searchParams.get("id");
  if (!isId(id)) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const url = await openBook(id, family.owner);
    return url ? Response.json({ url }) : noBook();
  } catch (e) {
    return failure("open", e);
  }
}
