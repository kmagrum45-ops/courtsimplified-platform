/**
 * ONE SENTENCE OF THE STORY, ONCE PER SCREEN (site owner, 28 Nov 2026: "the story shown more than once").
 *
 * The acceptance run of 28 Nov 2026 counted story 8's first sentence four times on "Here is what we understood": as the
 * quote under the amount, under the date and under what was agreed, and again as what was agreed itself. Each line drew
 * its own quote and none knew what the others showed. Here the screen's lines are read together:
 *   - two facts whose value is the same sentence are ONE line with both labels (story 4: what was agreed and what was
 *     paid are the same sentence), so both are still confirmed and kept;
 *   - a quote is drawn only when the screen does not already show that sentence, as a value or under an earlier line.
 * Used by the Understood step, the Review step and the case page's list. Pure: no React, no network. States no law.
 */

/** A sentence compared without its quote marks, its final full stop or its spacing. */
export const sameSentence = (words: string | null | undefined) => (words ?? "").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "").toLowerCase();

/** Words long enough to be a sentence the person wrote (a date or an amount shown twice is two facts, not a repeat). */
const isSentence = (words: string) => sameSentence(words).split(" ").length >= 4;

/** Lines that say the same sentence, together, in the order first seen. */
export function togetherBySentence<T>(lines: readonly T[], wordsOf: (line: T) => string): T[][] {
  const groups: T[][] = [];
  const bySentence = new Map<string, T[]>();
  for (const line of lines) {
    const words = wordsOf(line);
    const key = isSentence(words) ? sameSentence(words) : "";
    const held = key ? bySentence.get(key) : undefined;
    if (held) { held.push(line); continue; }
    const group = [line];
    groups.push(group);
    if (key) bySentence.set(key, group);
  }
  return groups;
}

/** The screen's lines, each with the quote to draw under it, or null when the screen already shows that sentence. */
export function linesWithQuotesOnce<T extends { value?: string; quote?: string }>(lines: readonly T[]): { items: T[]; quote: string | null }[] {
  const shown = new Set(lines.map((line) => sameSentence(line.value)));
  return togetherBySentence(lines, (line) => line.value ?? "").map((items) => {
    const quote = items[0].quote?.trim() ?? "";
    const key = sameSentence(quote);
    if (!key || shown.has(key)) return { items, quote: null };
    shown.add(key);
    return { items, quote };
  });
}
