// Showing an equation the way a child reads it in a textbook: on its own
// line, never broken in the middle.

const NUM = "\\(?\\d[\\d\\s]*(?:[.,]\\d+)?\\)?";
// A colon divides in "24 : 4" and "24:4", but not in "во второй 1: 10 + 1 = 11".
const OP = "(?:\\s*[+\\-−×·*/÷]\\s*|\\s+:\\s*|:(?=\\d))";
const EQ = new RegExp(`(${NUM}(?:${OP}${NUM})+\\s*=\\s*(?:\\d[\\d\\s]*(?:[.,]\\d+)?|\\?))[.,;]?\\s*$`);
const INLINE = new RegExp(`${NUM}(?:(?:${OP}|\\s*=\\s*)${NUM})+`, "g");

/**
 * "Прибавляем 50. 300 + 50 = 350." → { words: "Прибавляем 50.", equations: ["300 + 50 = 350"] }.
 * Several equations at the end ("30 × 3 = 90, 8 × 3 = 24") each get their own line.
 */
export function splitEquation(text: string): { words: string; equations: string[] } {
  const equations: string[] = [];
  let words = text;
  for (let m = words.match(EQ); m; m = words.match(EQ)) {
    equations.unshift(m[1].replace(/\s+/g, " ").trim());
    words = words.slice(0, m.index).trim();
    // Only a list of equations goes on; "Из 5 + 3 = 8 следует 8 + 2 = 10" stays a sentence.
    if (!/[.,;]$/.test(words)) break;
  }
  return { words, equations };
}

/** Keeps a short equation inside a sentence on one line ("Сложим кубики: 8 + 3 = 11. Из 10 …"). */
export function keepTogether(text: string): string {
  return text.replace(INLINE, (m) => {
    const eq = m.trimEnd();
    return eq.length > 22 ? m : eq.replace(/\s+/g, "\u00a0") + m.slice(eq.length);
  });
}
