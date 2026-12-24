// A task read aloud, after the AI has corrected it. Where the AI is not sure
// of a number or a word it does not guess: the text has a gap, "{1}", and the
// child fills it.

export interface Doubt {
  /** What to ask the child; may be empty. */
  question: string;
  /** What it could have been: "15", "50". */
  options: string[];
}

export interface HeardTask {
  heard: boolean;
  title: string;
  text: string;
  /** One for each gap in the text, in order: "{1}", "{2}"… */
  doubts: Doubt[];
}

/** With more gaps than this it is quicker to read the task again. */
const MAX_DOUBTS = 4;

const NOTHING: HeardTask = { heard: false, title: "", text: "", doubts: [] };

/** Makes sure that every gap has a question and every question has a gap. */
export function cleanHeard(raw: Partial<HeardTask>): HeardTask {
  const doubts: Doubt[] = [];
  const numbers = new Map<string, number>();
  const text = (raw.text ?? "").trim().replace(/\{\s*(\d+)\s*\}/g, (_, n: string) => {
    if (!numbers.has(n)) {
      const d = raw.doubts?.[Number(n) - 1];
      const options = (d?.options ?? []).map((o) => o.trim()).filter(Boolean);
      doubts.push({ question: (d?.question ?? "").trim(), options: [...new Set(options)].slice(0, 3) });
      numbers.set(n, doubts.length);
    }
    return `{${numbers.get(n)}}`;
  });
  if (!raw.heard || !text || doubts.length > MAX_DOUBTS) return NOTHING;
  return { heard: true, title: (raw.title ?? "").trim(), text, doubts };
}

/** Puts the child's answer into gap `n` (from 1). */
export function fillGap(text: string, n: number, answer: string): string {
  return text.split(`{${n}}`).join(answer.trim());
}
