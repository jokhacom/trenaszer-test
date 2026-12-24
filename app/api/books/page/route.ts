import { readPage } from "@/lib/server/books";
import { bookFamily, failure, isId, noBook, toPage } from "@/lib/server/books-api";
import { parsePicture } from "@/lib/server/photo";
import { allow, clientIp } from "@/lib/server/store";

export const runtime = "nodejs";
// Above the AI time limits in lib/server/ai.ts, so a slow answer ends with a clear error code.
export const maxDuration = 120;

/** The picture of a page → its exercises, in the same shape as a read photo. */
export async function POST(req: Request) {
  const family = await bookFamily(req);
  if ("denied" in family) return family.denied;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const page = toPage(body?.page);
  const picture = parsePicture(body?.image);
  if (!isId(body?.id) || !page || !picture) return Response.json({ error: "bad_request" }, { status: 400 });
  if (!allow(clientIp(req), "book-page", 40)) return Response.json({ error: "limit" }, { status: 429 });
  try {
    const out = await readPage(body.id, family.owner, page, picture);
    return out ? Response.json(out) : noBook();
  } catch (e) {
    return failure("page", e);
  }
}
