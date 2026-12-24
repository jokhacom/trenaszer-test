const NUMBERED = [
  /^\s*[([]?\s*(?:слайд|slide|slayd)\s*(?:№\s*)?\d+(?:\s*(?:\/|из|of)\s*\d+)?\s*[)\]]?\s*[.:)–—-]?\s*/iu,
  /^\s*[([]?\s*\d+\s*-?\s*(?:слайд|slide|slayd)(?!\p{L})\s*[)\]]?\s*[.:)–—-]?\s*/iu,
];

/** The text of a slide without "Слайд 1." in front, which the AI sometimes writes: the dots already show the number. */
export function slideText(text: string): string {
  for (const re of NUMBERED) {
    const rest = text.replace(re, "");
    if (rest && rest !== text) return rest[0].toUpperCase() + rest.slice(1);
  }
  return text;
}
