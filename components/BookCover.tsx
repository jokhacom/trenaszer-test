import type { Book, Subject } from "@/lib/types";
import type { Tone } from "./Art";

export const SUBJECT_TONES: Record<Subject, Tone> = { math: "blue", language: "violet", reading: "amber", english: "pink", world: "green" };

/** The first page of the textbook; a drawn cover with the grade when there is no picture. */
export default function BookCover({ book }: { book: Pick<Book, "cover" | "grade" | "subject"> }) {
  return (
    <span className={`book-cover tone-${SUBJECT_TONES[book.subject]}`} aria-hidden>
      {book.cover ? <img src={book.cover} alt="" /> : <b>{book.grade}</b>}
    </span>
  );
}
