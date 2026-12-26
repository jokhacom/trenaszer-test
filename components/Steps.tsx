/** How far the child is in a lesson or a game: one cube for each step. */
export default function Steps({ done, total, label, word, at = done + 1 }: { done: number; total: number; label: string; word?: string; /** The step the child is at now. */ at?: number }) {
  return (
    <div className="steps" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(done, total)}>
      {word && (
        <b aria-hidden>
          {word} {Math.min(at, total)} / {total}
        </b>
      )}
      <span aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < done ? "on" : i === at - 1 ? "now" : undefined} />
        ))}
      </span>
    </div>
  );
}
