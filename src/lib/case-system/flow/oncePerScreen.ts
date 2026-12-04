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

import { sentences } from "../sentences";

/** A sentence compared without its quote marks, its final full stop or its spacing. */
export const sameSentence = (words: string | null | undefined) => (words ?? "").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "").toLowerCase();

/** Words long enough to be a sentence the person wrote (a date or an amount shown twice is two facts, not a repeat). */
const isSentence = (words: string) => sameSentence(words).split(" ").length >= 4;

/** The sentences a line's words are made of, each compared as sameSentence (none for a date, an amount or a few words). */
const sentenceKeys = (words: string): string[] => (isSentence(words) ? sentences(words).map(sameSentence).filter((key) => key.split(" ").length >= 4) : []);

/**
 * Lines that say the same sentences, together, in the order first seen. A line whose sentences are all within another
 * line's is the same words too: it joins that line, and the longer line is the one shown (live run of #644, story 9:
 * "Evidence you have" held "We signed a contract on February 10, 2026 ..." and "What was agreed" held that sentence after
 * "I hired ...", so the sentence showed twice on page 2 and the case page).
 */
export function togetherBySentence<T>(lines: readonly T[], wordsOf: (line: T) => string): T[][] {
  const groups: { lines: T[]; keys: string[] }[] = [];
  const within = (inner: string[], outer: string[]) => inner.length > 0 && inner.every((key) => outer.includes(key));
  for (const line of lines) {
    const keys = sentenceKeys(wordsOf(line));
    const held = keys.length ? groups.find((group) => within(keys, group.keys) || within(group.keys, keys)) : undefined;
    if (!held) { groups.push({ lines: [line], keys }); continue; }
    if (within(keys, held.keys)) held.lines.push(line);
    else { held.lines.unshift(line); held.keys = keys; }
  }
  return groups.map((group) => group.lines);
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
