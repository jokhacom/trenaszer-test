"use client";

import { useEffect, useRef, useState } from "react";
import { useBackSteps } from "@/lib/back";
import { bookmark, callBooks, loadBooks, setBookmark, SUBJECT_KEYS, SUBJECTS, useBooks, type Reply } from "@/lib/books";
import { BOOK_GUIDES } from "@/lib/heroes";
import { loginAgain } from "@/lib/cloud";
import { gradeLabel, tr, type Key } from "@/lib/i18n";
import { drawPage, openPdf, pagePicture, type OpenPdf, type Pdf } from "@/lib/pdf";
import type { Book, Grade, Lang, Subject } from "@/lib/types";
import { OpenBookArt } from "./Art";
import BookCover from "./BookCover";
import Icon from "./Icon";
import { GuideHero } from "./Mirodil";
import type { Game } from "./Ladder";
import PhotoFlow, { type BookPage } from "./PhotoFlow";

/** A failed request in words, with a short code a parent can send us. */
export function bookError(lang: Lang, r: Reply): string {
  if (r.status === 401 && r.data.error === "logged_out") loginAgain();
  if (r.status === 429) return tr(lang, "busy");
  if (r.data.error === "too_big") return tr(lang, "bookTooBig");
  return `${tr(lang, "error")} (${tr(lang, "errorCode")}: ${String(r.data.code ?? r.data.error ?? r.status)})`;
}

/** "From a textbook": subject and book → its pages → an exercise of the page → the lesson. */
export default function Textbooks({ lang, grade: own, ai, onAsk, onHome, onGame }: { lang: Lang; grade: Grade; ai: boolean; onAsk: () => void; onHome: () => void; onGame: (g: Game) => void }) {
  const [grade, setGrade] = useState(own);
  const [book, setBook] = useState<Book | null>(null);
  const [work, setWork] = useState<BookPage | null>(null);
  const shelf = useBooks();
  useEffect(() => setGrade(own), [own]);

  useBackSteps(1, work ? 2 : book ? 1 : 0, () => (work ? setWork(null) : setBook(null)));
  // A new step starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [book, work]);

  if (!book) return <BookList lang={lang} grade={grade} shelf={shelf} onGrade={setGrade} onAsk={onAsk} onOpen={setBook} />;
  return (
    <>
      {/* The open book waits under the lesson, on the same page. */}
      <div hidden={!!work}>
        <BookPages key={book.id} lang={lang} book={book} onWork={setWork} />
      </div>
      <GuideHero.Provider value={BOOK_GUIDES[book.subject]}>
        {work && <PhotoFlow lang={lang} grade={book.grade} ai={ai} onHome={onHome} onGame={onGame} page={work} onLeave={() => setWork(null)} />}
      </GuideHero.Provider>
    </>
  );
}

function BookList({ lang, grade, shelf, onGrade, onAsk, onOpen }: { lang: Lang; grade: Grade; shelf: ReturnType<typeof useBooks>; onGrade: (g: Grade) => void; onAsk: () => void; onOpen: (b: Book) => void }) {
  const t = (k: Key) => tr(lang, k);
  const [chosen, setChosen] = useState<Subject | null>(null);
  const books = shelf.books?.filter((b) => b.grade === grade) ?? [];
  const subjects = SUBJECTS.filter((s) => books.some((b) => b.subject === s));
  const subject = chosen && subjects.includes(chosen) ? chosen : null;
  const shown = subject ? books.filter((b) => b.subject === subject) : books;

  return (
    <div className="stack books">
      <label className="book-grade">
        <Icon name="book" size={26} />
        <b>{gradeLabel(lang, grade)}</b>
        <Icon name="down" />
        <select value={grade} onChange={(e) => onGrade(Number(e.target.value) as Grade)} aria-label={t("bookGrade")}>
          {([1, 2, 3, 4] as Grade[]).map((g) => (
            <option key={g} value={g}>
              {gradeLabel(lang, g)}
            </option>
          ))}
        </select>
      </label>

      {!shelf.enabled ? (
        <p className="card muted">{t("bookOff")}</p>
      ) : !shelf.books && shelf.failed ? (
        <div className="card stack book-none">
          <p>{t("bookListFailed")}</p>
          <button className="btn btn-primary" onClick={() => loadBooks()}>
            {t("again")}
          </button>
        </div>
      ) : !shelf.books ? (
        <div className="row book-wait" role="status" aria-label={t("bookOpening")}>
          <div className="spinner" />
        </div>
      ) : books.length === 0 ? (
        <div className="stack book-none">
          <OpenBookArt />
          <h2>{t("bookNone")}</h2>
          <p>{t("bookNoneMore")}</p>
          <button className="btn btn-primary" onClick={onAsk}>
            <Icon name="people" size={26} /> {t("bookAsk")}
          </button>
          <p className="book-note">
            <Icon name="info" size={26} />
            <span>{t("bookAdultOnly")}</span>
          </p>
        </div>
      ) : (
        <>
          {subjects.length > 1 && (
            <div className="book-subjects" role="group" aria-label={t("bookSubject")}>
              {[null, ...subjects].map((s) => (
                <button key={s ?? "all"} className={s === subject ? "on" : undefined} aria-pressed={s === subject} onClick={() => setChosen(s)}>
                  {t(s ? SUBJECT_KEYS[s] : "bookAll")}
                </button>
              ))}
            </div>
          )}
          <div className="book-list">
            {shown.map((b) => (
              <button key={b.id} className="book-card" onClick={() => onOpen(b)}>
                <BookCover book={b} />
                <span className="list-words">
                  <b className="two-lines">{b.title}</b>
                  <span className="muted">
                    {t(SUBJECT_KEYS[b.subject])} · {gradeLabel(lang, b.grade)}
                  </span>
                  <span className="btn btn-primary btn-small">
                    {t("bookOpen")} <Icon name="next" size={20} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const ZOOMS = [1, 1.5, 2, 3];

/** The pages of an open book, and "Work on this page". */
function BookPages({ lang, book, onWork }: { lang: Lang; book: Book; onWork: (p: BookPage) => void }) {
  const t = (k: Key) => tr(lang, k);
  const [pdf, setPdf] = useState<Pdf | null>(null);
  const [n, setN] = useState(1);
  const [typed, setTyped] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0);
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Goes up when the child stops waiting: the late answer is then ignored.
  const run = useRef(0);
  const sheet = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let gone = false;
    let open: OpenPdf | null = null;
    (async () => {
      const r = await callBooks(`/file?id=${book.id}`);
      if (gone) return;
      if (!r.ok) return setMessage(bookError(lang, r));
      try {
        open = await openPdf({ url: String(r.data.url) });
        if (gone) return open.close();
        setN(Math.min(Math.max(1, bookmark(book.id)), open.pdf.numPages));
        setPdf(open.pdf);
      } catch (e) {
        console.error("book does not open", e);
        if (!gone) setMessage(`${t("error")} (${t("errorCode")}: pdf)`);
      }
    })();
    return () => {
      gone = true;
      run.current++;
      open?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id]);

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    // Zero while the lesson is open over the book: the drawn page stays.
    const seen = new ResizeObserver(() => el.clientWidth > 0 && setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!pdf || !width) return;
    const stop = new AbortController();
    (async () => {
      try {
        const page = await pdf.getPage(n);
        if (stop.signal.aborted) return;
        const show = width * ZOOMS[zoom];
        const canvas = await drawPage(page, show * Math.min(2, window.devicePixelRatio || 1), stop.signal);
        if (stop.signal.aborted) return;
        canvas.style.width = `${show}px`;
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${t("bookPage")} ${n}`);
        sheet.current?.replaceChildren(canvas);
      } catch (e) {
        if (stop.signal.aborted) return;
        console.error("page is not drawn", e);
        setMessage(`${t("error")} (${t("errorCode")}: page)`);
      }
    })();
    return () => stop.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf, n, zoom, width]);

  const stopReading = () => {
    run.current++;
    setReading(false);
  };
  useBackSteps(2, reading ? 1 : 0, stopReading);

  function turnTo(page: number) {
    if (!pdf) return;
    const to = Math.min(Math.max(1, page), pdf.numPages);
    setTyped(null);
    setMessage(null);
    setN(to);
    setBookmark(book.id, to);
    sheet.current?.scrollTo(0, 0);
  }

  async function work() {
    if (!pdf) return;
    setMessage(null);
    setReading(true);
    const mine = ++run.current;
    let image: string;
    try {
      image = await pagePicture(pdf, n);
    } catch (e) {
      console.error("page is not drawn", e);
      if (mine !== run.current) return;
      setReading(false);
      return setMessage(`${t("error")} (${t("errorCode")}: page)`);
    }
    if (mine !== run.current) return;
    const r = await callBooks("/page", "POST", { id: book.id, page: n, image });
    if (mine !== run.current) return;
    setReading(false);
    if (!r.ok) return setMessage(bookError(lang, r));
    const found = r.data as unknown as Pick<BookPage, "tasks" | "cut"> & { readable: boolean };
    if (!found.readable || found.tasks.length === 0) return setMessage(t("bookNoTasks"));
    onWork({ n, image, tasks: found.tasks, cut: found.cut });
  }

  return (
    <div className="book-open">
      <h2 className="two-lines">{book.title}</h2>
      {pdf && (
        <div className="book-tools">
          <button className="round-btn" onClick={() => turnTo(n - 1)} disabled={n <= 1 || reading} aria-label={t("bookPrev")}>
            <Icon name="back" />
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(typed)) turnTo(Number(typed));
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <input
              inputMode="numeric"
              value={typed ?? String(n)}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, 4))}
              onBlur={() => (Number(typed) ? turnTo(Number(typed)) : setTyped(null))}
              disabled={reading}
              aria-label={t("bookPage")}
            />
            <span>/ {pdf.numPages}</span>
          </form>
          <button className="round-btn" onClick={() => turnTo(n + 1)} disabled={n >= pdf.numPages || reading} aria-label={t("bookNext")}>
            <Icon name="next" />
          </button>
          <span className="book-zoom">
            <button className="round-btn" onClick={() => setZoom(zoom - 1)} disabled={zoom === 0} aria-label={t("bookSmaller")}>
              <Icon name="minus" />
            </button>
            <button className="round-btn" onClick={() => setZoom(zoom + 1)} disabled={zoom === ZOOMS.length - 1} aria-label={t("bookBigger")}>
              <Icon name="plus" />
            </button>
          </span>
        </div>
      )}
      {message && (
        <div className="bubble" role="status">
          {message}
        </div>
      )}
      {!pdf && !message && (
        <div className="row book-wait" role="status">
          <div className="spinner" />
          <b>{t("bookOpening")}</b>
        </div>
      )}
      <div className="book-sheet" ref={sheet} hidden={!pdf} />
      {pdf && (
        <button className="btn btn-primary btn-wide book-work" onClick={work} disabled={reading}>
          {reading ? (
            <>
              <span className="spinner" role="status" /> {t("bookReading")}
            </>
          ) : (
            t("bookWork")
          )}
        </button>
      )}
    </div>
  );
}
