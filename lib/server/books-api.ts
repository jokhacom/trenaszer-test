// Shared checks for the textbook routes.

import { AiError, booksAiEnabled } from "./ai";
import { whoAsks } from "./auth";
import type { Owner } from "./books";
import { db } from "./db";
import { storageEnabled } from "./storage";
import { LANGS, type Grade, type Lang, type Subject } from "../types";

/** Textbooks need the cloud database, file storage and Claude. */
export const booksEnabled = () => Boolean(db()) && storageEnabled() && booksAiEnabled();

export const SUBJECTS: Subject[] = ["math", "language", "reading", "english", "world"];

export const toGrade = (v: unknown): Grade | null => ([1, 2, 3, 4].includes(Number(v)) ? (Number(v) as Grade) : null);
export const toLang = (v: unknown): Lang | null => (LANGS.includes(v as Lang) ? (v as Lang) : null);
export const toSubject = (v: unknown): Subject | null => (SUBJECTS.includes(v as Subject) ? (v as Subject) : null);
export const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

/** A page of the PDF, counted from 1. */
export const toPage = (v: unknown): number | null => (Number.isInteger(v) && Number(v) >= 1 && Number(v) <= 5000 ? Number(v) : null);

/** The small picture of the first page; anything else is dropped. */
export const toCover = (v: unknown): string | null =>
  typeof v === "string" && v.length <= 60_000 && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null;

/** The family that asks, or the reply that ends the request. */
export async function bookFamily(req: Request): Promise<{ owner: Owner } | { denied: Response }> {
  const who = await whoAsks(req, Boolean(db()));
  if (who instanceof Response) return { denied: who };
  if (!booksEnabled()) return { denied: Response.json({ error: "books_off" }, { status: 503 }) };
  return { owner: who };
}

export const noBook = () => Response.json({ error: "no_book" }, { status: 404 });

export function failure(where: string, e: unknown) {
  console.error(`books: ${where} failed`, e);
  if (e instanceof AiError && e.message === "limit") return Response.json({ error: "limit" }, { status: 429 });
  const code = e && typeof e === "object" && "code" in e && typeof e.code === "string" ? e.code : "books";
  return Response.json({ error: "ai_error", code }, { status: 502 });
}
