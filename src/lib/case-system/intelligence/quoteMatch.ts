/**
 * The word-for-word quote check, in one place.
 *
 * A quote counts only when, after lower-casing and setting aside quote marks
 * and spacing, it is at least MIN_QUOTE_CHARS long and appears in the source
 * text. Library quotes are checked this way (groundedCognition.checkCitation),
 * and so are quotes from a court decision a person uploaded to their own case
 * (case-workspace/courtDecision.ts) -- the same function, so the two cannot
 * drift apart. No imports: safe in the browser and on the server.
 */

export const MIN_QUOTE_CHARS = 15;

export function normalizeQuoteText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’“”"'`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const QUOTE_MARK = /[‘’“”"'`]/;
const WORD_CHAR = /[\p{L}\p{N}]/u;

/**
 * THE QUOTE AS SHOWN, ON WHOLE WORDS (the owner, 28 Dec 2026, item 3: "quotes start at a word or sentence start, never
 * mid-word ... Fix the cutting rule for all quotes"). The source's own text covering `quote` (found as quoteAppearsIn finds
 * it), widened back to the start of its first word and on to the end of its last: "rt may grant relief" from "The court may
 * grant relief" is shown "court may grant relief". Null when the quote is not in the source. Every quote the site shows
 * from a source an AI quoted (retrieval/checkedAnswer.ts, case-workspace/courtDecision.ts) goes through this.
 */
export function wholeWordsQuote(quote: string, source: string): string | null {
  const wanted = normalizeQuoteText(quote);
  if (!wanted) return null;
  // The source normalised as normalizeQuoteText does, with each kept character's place in the source.
  let flat = "";
  const at: number[] = [];
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (QUOTE_MARK.test(char)) continue;
    if (/\s/.test(char)) {
      if (flat && !flat.endsWith(" ")) { flat += " "; at.push(index); }
      continue;
    }
    const lower = char.toLowerCase();
    for (let part = 0; part < lower.length; part += 1) at.push(index);
    flat += lower;
  }
  const found = flat.indexOf(wanted);
  if (found < 0) return null;
  let start = at[found];
  let end = at[found + wanted.length - 1] + 1;
  while (start > 0 && WORD_CHAR.test(source[start]) && WORD_CHAR.test(source[start - 1])) start -= 1;
  while (end < source.length && WORD_CHAR.test(source[end - 1]) && WORD_CHAR.test(source[end])) end += 1;
  return source.slice(start, end).replace(/\s+/g, " ").trim();
}

/** True when `quote` is long enough to prove anything and appears in `source`. */
export function quoteAppearsIn(quote: string, source: string): boolean {
  const wanted = normalizeQuoteText(quote);
  return wanted.length >= MIN_QUOTE_CHARS && normalizeQuoteText(source).includes(wanted);
}
