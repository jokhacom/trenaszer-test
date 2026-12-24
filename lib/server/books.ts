// Textbooks in the cloud. A parent adds a PDF for their own child: only that
// family sees, replaces or deletes it. The child opens a page, and its
// exercises are read from the picture of the page once and kept.

import { forgetBookFile, readTask, type ReadResult } from "./ai";
import { db, migrate } from "./db";
import type { MediaType } from "./photo";
import { deleteFiles, hasFile, signedDownload, signedUpload } from "./storage";
import type { Book } from "../types";

/** The parent's id; null where login is not set up. */
export type Owner = string | null;

export type NewBook = Omit<Book, "id" | "mine">;

/** An open book asks for its pages one by one, so the address lives as long as a long lesson. */
const OPEN_SECONDS = 4 * 3600;

/** Where the exercises of a page are kept among the found exercises. */
const WHOLE_PAGE = "page";

async function sql() {
  const s = db();
  if (!s) throw new Error("no database");
  await migrate(s);
  return s;
}

/** The family's books, and the ones added before books had owners. */
export async function listBooks(owner: Owner): Promise<Book[]> {
  const s = await sql();
  return await s<Book[]>`
    select id, title, grade, subject, lang, cover, pages, owner is not distinct from ${owner}::uuid as mine
    from books
    where ready and (owner is null or owner = ${owner}::uuid)
    order by grade, subject, created_at desc limit 200`;
}

/** Saves the book's details and returns where the browser uploads the PDF. The child sees the book after `finishBook`. */
export async function createBook(b: NewBook, sizeBytes: number, owner: Owner) {
  const s = await sql();
  // PDFs that never arrived: the parent closed the page during the upload.
  await remove(
    await s<Removed[]>`
      delete from books
      where not ready and owner is not distinct from ${owner}::uuid and created_at < now() - interval '3 hours'
      returning path, ai_file`,
  );
  const [row] = await s<{ id: string }[]>`
    insert into books (title, grade, subject, lang, cover, pages, path, size_bytes, owner, ready)
    values (${b.title}, ${b.grade}, ${b.subject}, ${b.lang}, ${b.cover}, ${b.pages}, '', ${sizeBytes}, ${owner}, false)
    returning id`;
  const path = `${row.id}.pdf`;
  await s`update books set path = ${path} where id = ${row.id}`;
  return { id: row.id, ...(await signedUpload(path)) };
}

/** The PDF has arrived: the book appears in the child's list, in place of the one it replaces. */
export async function finishBook(id: string, owner: Owner, replaces?: string): Promise<boolean> {
  const s = await sql();
  const [book] = await s<{ path: string }[]>`select path from books where id = ${id} and owner is not distinct from ${owner}::uuid`;
  if (!book || !(await hasFile(book.path))) return false;
  await s`update books set ready = true where id = ${id}`;
  if (replaces && replaces !== id) await deleteBook(replaces, owner);
  return true;
}

interface Removed {
  path: string;
  ai_file: string | null;
}

/** Deletes the files of books already gone from the list. A failure is only logged: nobody can open the files any more. */
async function remove(books: Removed[]): Promise<void> {
  await deleteFiles(books.map((b) => b.path).filter(Boolean)).catch((e) => console.error("books: files not deleted", e));
  for (const b of books) {
    if (b.ai_file?.startsWith("file_")) await forgetBookFile(b.ai_file).catch((e) => console.error("books: AI copy not deleted", e));
  }
}

/** The two books that everyone could see. The site's owner asked to delete them on 24 December 2026. */
const COMMON_TO_DELETE = ["Математика 4 класс (1) уроки 21 30", "Математика"];

/**
 * One-time job: deletes those two books with their PDFs and AI copies. A book
 * leaves the table last, so after a failure the next request tries again.
 * Can be removed from the code once they are gone.
 */
export async function deleteOldCommonBooks(): Promise<void> {
  // Previews share the database with the live site, but not the key for the AI copies.
  if (process.env.VERCEL_ENV !== "production") return;
  const s = await sql();
  const old = await s<(Removed & { id: string })[]>`
    select id, path, ai_file from books
    where owner is null and grade = 4 and subject = 'math' and title in ${s(COMMON_TO_DELETE)}`;
  for (const b of old) {
    await deleteFiles(b.path ? [b.path] : []);
    if (b.ai_file?.startsWith("file_")) await forgetBookFile(b.ai_file);
    await s`delete from books where id = ${b.id} and owner is null`;
    console.log("books: old common book deleted", b.id);
  }
}

/** Deletes a book of this family with its PDF and found exercises. False when the family has no such book. */
export async function deleteBook(id: string, owner: Owner): Promise<boolean> {
  const s = await sql();
  const gone = await s<Removed[]>`
    delete from books where id = ${id} and owner is not distinct from ${owner}::uuid returning path, ai_file`;
  await remove(gone);
  return gone.length > 0;
}

/** "Delete account": all books of the family go with it. */
export async function deleteFamilyBooks(owner: string): Promise<void> {
  const s = await sql();
  await remove(await s<Removed[]>`delete from books where owner = ${owner}::uuid returning path, ai_file`);
}

/** The PDF's path, when this family may open the book. */
async function pathOf(id: string, owner: Owner): Promise<string | null> {
  const s = await sql();
  const [book] = await s<{ path: string }[]>`
    select path from books where id = ${id} and ready and (owner is null or owner = ${owner}::uuid)`;
  return book?.path ?? null;
}

/** A temporary address of the PDF for the page viewer, or null when there is no such book for this family. */
export async function openBook(id: string, owner: Owner): Promise<string | null> {
  const path = await pathOf(id, owner);
  return path && (await signedDownload(path, OPEN_SECONDS));
}

/** The exercises of a page, from its picture. A page is read by the AI once. */
export async function readPage(id: string, owner: Owner, page: number, picture: { data: string; mediaType: MediaType }): Promise<ReadResult | null> {
  if (!(await pathOf(id, owner))) return null;
  const s = await sql();
  const [saved] = await s<{ tasks: ReadResult }[]>`
    select tasks from book_tasks where book_id = ${id} and page = ${String(page)} and number = ${WHOLE_PAGE}`;
  if (saved) return saved.tasks;
  const out = await readTask(picture.data, picture.mediaType);
  if (out.readable && out.tasks.length > 0) {
    await s`
      insert into book_tasks (book_id, page, number, tasks)
      values (${id}, ${String(page)}, ${WHOLE_PAGE}, ${s.json(out as never)})
      on conflict do nothing`;
  }
  return out;
}
