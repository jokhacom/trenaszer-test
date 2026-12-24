// Textbook logic against a real Postgres. Runs when TEST_POSTGRES_URL is set
// (a throwaway database); storage and the AI are replaced with fakes.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { toCover, toPage } from "../lib/server/books-api";
import { parsePicture } from "../lib/server/photo";
import { fileProblem } from "../lib/books";

const url = process.env.TEST_POSTGRES_URL;

const ai = vi.hoisted(() => ({ readTask: vi.fn(), forgetBookFile: vi.fn(async () => {}) }));
vi.mock("@/lib/server/ai", () => ({ ...ai, booksAiEnabled: () => true, AiError: class extends Error {} }));

const files = vi.hoisted(() => new Set<string>());
vi.mock("@/lib/server/storage", () => ({
  signedUpload: vi.fn(async (path: string) => ({ url: `https://storage.test/sign/${path}?token=t`, apikey: "anon" })),
  signedDownload: vi.fn(async (path: string) => `https://storage.test/read/${path}`),
  hasFile: vi.fn(async (path: string) => files.has(path)),
  deleteFiles: vi.fn(async (paths: string[]) => paths.forEach((p) => files.delete(p))),
  storageEnabled: () => true,
}));

const MOM = "11111111-1111-1111-1111-111111111111";
const DAD = "22222222-2222-2222-2222-222222222222";
const picture = { data: "AAAA", mediaType: "image/jpeg" as const };

describe.skipIf(!url)("textbooks", () => {
  let books: typeof import("@/lib/server/books");
  let sql: NonNullable<ReturnType<typeof import("@/lib/server/db").db>>;

  beforeAll(async () => {
    process.env.POSTGRES_URL = url;
    const db = await import("@/lib/server/db");
    sql = db.db()!;
    await sql`drop table if exists book_tasks, books, lessons cascade`;
    await db.migrate(sql);
    books = await import("@/lib/server/books");
  });
  beforeEach(async () => {
    await sql`delete from books`;
    files.clear();
    vi.clearAllMocks();
  });
  afterAll(async () => {
    await sql?.end();
  });

  const create = (owner: string | null, title = "Русский язык 3") => books.createBook({ title, grade: 3, subject: "language", lang: "ru", cover: null, pages: 6 }, 1000, owner);
  async function add(owner: string | null, title?: string) {
    const { id } = await create(owner, title);
    files.add(`${id}.pdf`);
    expect(await books.finishBook(id, owner)).toBe(true);
    return id;
  }
  const titles = async (owner: string | null) => (await books.listBooks(owner)).map((b) => b.title);

  it("shows a book only after its PDF has arrived", async () => {
    const made = await create(MOM);
    expect(made.url).toBe(`https://storage.test/sign/${made.id}.pdf?token=t`);
    expect(await books.finishBook(made.id, MOM)).toBe(false);
    expect(await titles(MOM)).toEqual([]);
    files.add(`${made.id}.pdf`);
    expect(await books.finishBook(made.id, MOM)).toBe(true);
    expect(await books.listBooks(MOM)).toMatchObject([{ title: "Русский язык 3", grade: 3, pages: 6, mine: true }]);
  });

  it("keeps a family's book from every other family", async () => {
    const id = await add(MOM);
    expect(await titles(DAD)).toEqual([]);
    expect(await books.openBook(id, DAD)).toBeNull();
    expect(await books.readPage(id, DAD, 2, picture)).toBeNull();
    expect(await books.deleteBook(id, DAD)).toBe(false);
    expect(ai.readTask).not.toHaveBeenCalled();
    expect(await books.openBook(id, MOM)).toBe(`https://storage.test/read/${id}.pdf`);
  });

  it("shows a book without an owner to everyone, but nobody with a login may delete it", async () => {
    const id = await add(null, "Старый");
    expect(await books.listBooks(MOM)).toMatchObject([{ title: "Старый", mine: false }]);
    expect(await books.deleteBook(id, MOM)).toBe(false);
  });

  it("reads a page with the AI once, but asks again when nothing was found", async () => {
    const id = await add(MOM);
    ai.readTask.mockResolvedValueOnce({ readable: false, tasks: [] });
    expect(await books.readPage(id, MOM, 2, picture)).toMatchObject({ readable: false });
    const found = { readable: true, tasks: [{ title: "Упражнение 5", text: "В су(б, бб)оту", gaps: true }], cut: ["Упражнение 6"] };
    ai.readTask.mockResolvedValueOnce(found);
    expect(await books.readPage(id, MOM, 2, picture)).toEqual(found);
    expect(await books.readPage(id, MOM, 2, picture)).toEqual(found);
    expect(ai.readTask).toHaveBeenCalledTimes(2);
  });

  it("puts a new file in the place of the old book", async () => {
    const old = await add(MOM, "Старое издание");
    const { id } = await create(MOM, "Новое издание");
    // Nothing happens to the old book until the new one has arrived.
    expect(await books.finishBook(id, MOM, old)).toBe(false);
    expect(await titles(MOM)).toEqual(["Старое издание"]);
    files.add(`${id}.pdf`);
    expect(await books.finishBook(id, MOM, old)).toBe(true);
    expect(await titles(MOM)).toEqual(["Новое издание"]);
    expect([...files]).toEqual([`${id}.pdf`]);
  });

  it("deletes the PDF, the found exercises and the old AI copy together with the book", async () => {
    const id = await add(MOM);
    await sql`update books set ai_file = 'file_1' where id = ${id}`;
    ai.readTask.mockResolvedValueOnce({ readable: true, tasks: [{ title: "1", text: "1" }] });
    await books.readPage(id, MOM, 2, picture);
    expect(await books.deleteBook(id, MOM)).toBe(true);
    expect(files.size).toBe(0);
    expect(ai.forgetBookFile).toHaveBeenCalledWith("file_1");
    expect(await sql`select page from book_tasks`).toHaveLength(0);
  });

  it("removes only the family's own books with the account", async () => {
    await add(MOM);
    await add(DAD, "Папин");
    await books.deleteFamilyBooks(MOM);
    expect(await titles(MOM)).toEqual([]);
    expect(await titles(DAD)).toEqual(["Папин"]);
    expect(files.size).toBe(1);
  });

  it("deletes only the two old common books, and only on the live site", async () => {
    const old = [await add(null, "Математика 4 класс (1) уроки 21 30"), await add(null, "Математика")];
    await sql`update books set grade = 4, subject = 'math'`;
    await sql`update books set ai_file = 'file_' || id`;
    // The same title, but another family's or another grade's book.
    const own = await add(MOM, "Математика");
    await sql`update books set grade = 4, subject = 'math' where id = ${own}`;
    await add(null, "Математика");
    await books.deleteOldCommonBooks();
    expect(files.size).toBe(4);

    vi.stubEnv("VERCEL_ENV", "production");
    ai.forgetBookFile.mockRejectedValueOnce(new Error("busy"));
    await expect(books.deleteOldCommonBooks()).rejects.toThrow("busy");
    expect(await sql`select id from books`).toHaveLength(4);
    await books.deleteOldCommonBooks();
    vi.unstubAllEnvs();
    expect(new Set(ai.forgetBookFile.mock.calls.flat())).toEqual(new Set(old.map((id) => `file_${id}`)));
    expect((await books.listBooks(MOM)).map((b) => [b.grade, b.mine])).toEqual([[3, false], [4, true]]);
    expect(files.size).toBe(2);
  });

  it("forgets uploads that never finished", async () => {
    const { id } = await create(MOM);
    await sql`update books set created_at = now() - interval '4 hours' where id = ${id}`;
    await create(MOM, "Другая");
    expect((await sql`select title from books`).map((b) => b.title)).toEqual(["Другая"]);
  });
});

describe("what the textbook routes accept", () => {
  it("pages from 1", () => {
    expect([toPage(12), toPage(0), toPage(1.5), toPage("12")]).toEqual([12, null, null, null]);
  });

  it("small cover pictures only", () => {
    expect(toCover("data:image/jpeg;base64,AAAA")).toBe("data:image/jpeg;base64,AAAA");
    expect(toCover("https://example.com/a.jpg")).toBeNull();
    expect(toCover(`data:image/jpeg;base64,${"A".repeat(70_000)}`)).toBeNull();
  });

  it("pictures as data URLs", () => {
    expect(parsePicture("data:image/png;base64,AAAA")).toEqual({ data: "AAAA", mediaType: "image/png" });
    expect(parsePicture("data:text/html;base64,AAAA")).toBeNull();
  });
});

describe("a chosen file", () => {
  it("must begin as a PDF, whatever its name says", async () => {
    expect(await fileProblem(new Blob(["%PDF-1.7\n…"]))).toBeNull();
    expect(await fileProblem(new Blob(["PK zip"]))).toBe("bookNotPdf");
  });

  it("must not be over 50 MB", async () => {
    expect(await fileProblem({ size: 51 * 1024 * 1024 } as Blob)).toBe("bookTooBig");
  });
});
