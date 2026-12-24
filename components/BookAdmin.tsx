"use client";

import { useRef, useState } from "react";
import { useBackSteps } from "@/lib/back";
import { fileProblem, loadBooks, removeBook, sendBook, SUBJECT_KEYS, SUBJECTS, useBooks } from "@/lib/books";
import { gradeLabel, tr, type Key } from "@/lib/i18n";
import { lookInside } from "@/lib/pdf";
import type { Book, Grade, Lang, Subject } from "@/lib/types";
import { Bar } from "./Art";
import BookCover from "./BookCover";
import Icon from "./Icon";
import { bookError } from "./Textbooks";

/** The parents' list of textbooks: add, replace, delete. */
export default function BookAdmin({ lang, grade }: { lang: Lang; grade: Grade }) {
  const t = (k: Key) => tr(lang, k);
  const shelf = useBooks();
  // The open form: a new book, or the one to put another file in place of.
  const [form, setForm] = useState<"new" | Book | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useBackSteps(1, form ? 1 : 0, () => setForm(null));

  if (!shelf.enabled) return <p className="card muted">{t("bookOff")}</p>;
  if (form) {
    return (
      <BookForm
        lang={lang}
        grade={grade}
        replaces={form === "new" ? undefined : form}
        onDone={() => {
          setForm(null);
          setMessage(t("bookAdded"));
        }}
      />
    );
  }

  async function remove(id: string) {
    setDeleting(true);
    setMessage(null);
    const r = await removeBook(id);
    setDeleting(false);
    setAsking(null);
    if (!r.ok) setMessage(bookError(lang, r));
  }

  return (
    <div className="stack books">
      <p className="book-lead">{t("bookShelfMore")}</p>
      {message && (
        <div className="bubble" role="status">
          {message}
        </div>
      )}
      <button
        className="btn btn-primary book-add"
        onClick={() => {
          setMessage(null);
          setForm("new");
        }}
      >
        <Icon name="plus" size={26} /> {t("bookAdd")}
      </button>
      {!shelf.books && shelf.failed && (
        <div className="card row">
          <span>{t("bookListFailed")}</span>
          <button className="btn btn-light btn-small" onClick={() => loadBooks()}>
            {t("again")}
          </button>
        </div>
      )}
      {shelf.books?.length === 0 && <p className="card muted">{t("bookEmpty")}</p>}
      {shelf.books?.map((b) => (
        <section key={b.id} className="card book-row">
          <BookCover book={b} />
          <span className="list-words">
            <b className="two-lines">{b.title}</b>
            <span className="muted">
              {t(SUBJECT_KEYS[b.subject])} · {gradeLabel(lang, b.grade)}
              {b.pages ? ` · ${t("bookPages").replace("{n}", String(b.pages))}` : ""}
            </span>
          </span>
          {!b.mine ? (
            <span className="muted book-actions">{t("bookCommon")}</span>
          ) : asking === b.id ? (
            <span className="book-actions" role="alert">
              <b>{t("bookDeleteSure")}</b>
              <button className="btn btn-pink btn-small" disabled={deleting} onClick={() => remove(b.id)}>
                {t("bookDelete")}
              </button>
              <button className="btn btn-light btn-small" disabled={deleting} onClick={() => setAsking(null)}>
                {t("bookKeep")}
              </button>
            </span>
          ) : (
            <span className="book-actions">
              <button
                className="btn btn-light btn-small"
                onClick={() => {
                  setMessage(null);
                  setForm(b);
                }}
              >
                <Icon name="swap" size={20} /> {t("bookReplace")}
              </button>
              <button className="btn btn-light btn-small" onClick={() => setAsking(b.id)}>
                <Icon name="trash" size={20} /> {t("bookDelete")}
              </button>
            </span>
          )}
        </section>
      ))}
    </div>
  );
}

interface Chosen {
  file: File;
  cover: string;
  pages: number;
}

function BookForm({ lang, grade: own, replaces, onDone }: { lang: Lang; grade: Grade; replaces?: Book; onDone: () => void }) {
  const t = (k: Key) => tr(lang, k);
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const [title, setTitle] = useState(replaces?.title ?? "");
  const [subject, setSubject] = useState<Subject>(replaces?.subject ?? "math");
  const [grade, setGrade] = useState<Grade>(replaces?.grade ?? own);
  const [checking, setChecking] = useState(false);
  /** How much of the file has gone, 0–1; null when nothing is being sent. */
  const [sent, setSent] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    setChosen(null);
    setChecking(true);
    const problem = await fileProblem(file).catch(() => "bookBroken" as const);
    const inside = problem ? null : await lookInside(file).catch(() => null);
    setChecking(false);
    if (!inside) return setMessage(t(problem ?? "bookBroken"));
    setChosen({ file, ...inside });
    if (!title) setTitle(file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim().slice(0, 120));
  }

  async function send() {
    if (!chosen || !title.trim()) return;
    setMessage(null);
    setSent(0);
    const r = await sendBook({ ...chosen, title: title.trim(), subject, grade, lang }, setSent, replaces?.id);
    setSent(null);
    if (r.ok) onDone();
    else setMessage(bookError(lang, r));
  }

  const busy = checking || sent !== null;
  return (
    <form
      className="card stack book-form"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <h2>{t(replaces ? "bookReplace" : "bookAdd")}</h2>
      <button type="button" className="book-file" disabled={busy} onClick={() => input.current?.click()}>
        {chosen ? <BookCover book={{ cover: chosen.cover, grade, subject }} /> : <Icon name="book" size={40} />}
        <span className="list-words">
          <b className="two-lines">{checking ? t("bookChecking") : (chosen?.file.name ?? t("bookFile"))}</b>
          <span className="muted">{chosen ? t("bookPages").replace("{n}", String(chosen.pages)) : t("bookFileMore")}</span>
        </span>
      </button>
      <input
        ref={input}
        className="file-hidden"
        type="file"
        accept="application/pdf,.pdf"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <label>
        {t("bookName")}
        <input className="answer-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} disabled={busy} />
      </label>
      <div className="book-form-pair">
        <label>
          {t("bookSubject")}
          <select className="answer-input" value={subject} onChange={(e) => setSubject(e.target.value as Subject)} disabled={busy}>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {t(SUBJECT_KEYS[s])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("bookGrade")}
          <select className="answer-input" value={grade} onChange={(e) => setGrade(Number(e.target.value) as Grade)} disabled={busy}>
            {([1, 2, 3, 4] as Grade[]).map((g) => (
              <option key={g} value={g}>
                {gradeLabel(lang, g)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {message && (
        <div className="bubble" role="alert">
          {message}
        </div>
      )}
      {sent !== null && (
        <div role="status">
          <b>{t("bookUploading")}</b>
          <Bar share={sent} label />
        </div>
      )}
      <button className="btn btn-primary btn-wide" disabled={busy || !chosen || !title.trim()}>
        {t("bookUpload")}
      </button>
    </form>
  );
}
