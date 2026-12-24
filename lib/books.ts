// The family's textbooks in the browser: the list, adding, replacing and deleting.

import { useEffect, useState } from "react";
import { authHeader } from "./cloud";
import type { Key } from "./i18n";
import type { Book, Grade, Lang, Subject } from "./types";

export const MAX_BOOK_MB = 50;

export const SUBJECT_KEYS: Record<Subject, Key> = {
  math: "subjMath",
  language: "subjLanguage",
  reading: "subjReading",
  english: "subjEnglish",
  world: "subjWorld",
};
export const SUBJECTS = Object.keys(SUBJECT_KEYS) as Subject[];

export type Reply = { ok: boolean; status: number; data: Record<string, unknown> };

export async function callBooks(path: string, method: "GET" | "POST" | "DELETE" = "GET", body?: unknown): Promise<Reply> {
  try {
    const res = await fetch(`/api/books${path}`, {
      method,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(await authHeader()) },
      body: body ? JSON.stringify(body) : undefined,
    });
    // A timeout on the hosting side returns an HTML page, not JSON.
    const data = (await res.json().catch(() => ({ error: "ai_error", code: `http-${res.status}` }))) as Record<string, unknown>;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "ai_error", code: "network" } };
  }
}

export interface Shelf {
  /** null until the list has come. */
  books: Book[] | null;
  /** False when the site has no cloud or no AI: textbooks do not work there. */
  enabled: boolean;
  /** The list did not come: no connection, or the server did not answer. */
  failed?: boolean;
}

const CHANGED = "mirodil:books";
// Kept between screens, so that a card does not blink on every visit.
let last: Shelf = { books: null, enabled: true };

export async function loadBooks(): Promise<void> {
  const r = await callBooks("");
  if (r.ok) last = { books: (r.data.books as Book[] | undefined) ?? [], enabled: Boolean(r.data.enabled) };
  else last = { ...last, failed: true };
  window.dispatchEvent(new Event(CHANGED));
}

/** The family's books of all grades, the same on every screen. */
export function useBooks(): Shelf {
  const [shelf, setShelf] = useState(last);
  useEffect(() => {
    const update = () => setShelf(last);
    window.addEventListener(CHANGED, update);
    loadBooks();
    return () => window.removeEventListener(CHANGED, update);
  }, []);
  return shelf;
}

/** Uploads the PDF straight to cloud storage, reporting progress (0–1). */
function upload(url: string, apikey: string, file: File, onProgress: (p: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("apikey", apikey);
    // Old Supabase keys are JWTs and also go in Authorization; new sb_… keys do not.
    if (apikey.startsWith("eyJ")) xhr.setRequestHeader("Authorization", `Bearer ${apikey}`);
    xhr.setRequestHeader("Content-Type", "application/pdf");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.send(file);
  });
}

export interface BookForm {
  file: File;
  title: string;
  subject: Subject;
  grade: Grade;
  lang: Lang;
  cover: string;
  pages: number;
}

/** Adds a book, or puts it in the place of `replaces`. The child sees it only when all of it has arrived. */
export async function sendBook({ file, ...form }: BookForm, onProgress: (p: number) => void, replaces?: string): Promise<Reply> {
  const made = await callBooks("", "POST", { ...form, size: file.size });
  if (!made.ok) return made;
  const { id, url, apikey } = made.data as { id: string; url: string; apikey: string };
  if (!(await upload(url, apikey, file, onProgress))) return { ok: false, status: 0, data: { error: "ai_error", code: "upload" } };
  const done = await callBooks("/ready", "POST", { id, replaces });
  if (done.ok) await loadBooks();
  return done;
}

export async function removeBook(id: string): Promise<Reply> {
  const r = await callBooks(`?id=${id}`, "DELETE");
  // Already deleted on another phone: the list shows it.
  if (r.ok || r.status === 404) await loadBooks();
  return r.status === 404 ? { ...r, ok: true } : r;
}

export type FileProblem = "bookNotPdf" | "bookTooBig" | "bookBroken";

/** What can be said about a chosen file at once: its size and whether it really begins as a PDF. */
export async function fileProblem(file: Blob): Promise<FileProblem | null> {
  if (file.size > MAX_BOOK_MB * 1024 * 1024) return "bookTooBig";
  // The mark may stand a little after the beginning of the file.
  const head = await file.slice(0, 1024).text();
  return head.includes("%PDF-") ? null : "bookNotPdf";
}

const PLACE_KEY = "mirodil:book-pages";

function places(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(PLACE_KEY) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

/** The page where the child left the book. */
export const bookmark = (id: string): number => places()[id] ?? 1;

export function setBookmark(id: string, page: number) {
  try {
    localStorage.setItem(PLACE_KEY, JSON.stringify({ ...places(), [id]: page }));
  } catch {
    // Storage is off: the book opens from the beginning next time.
  }
}
