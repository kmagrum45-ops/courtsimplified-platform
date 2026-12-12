/**
 * THE PART OF A COMBINED KIND THE STORY NAMES, as the AI reading writes it and as code checks it (site owner, 10 Dec 2026,
 * round 3.5). The reading's `kindPart` value is a kind id, a colon and the part numbers from copy/kindNames.ts
 * ("sc-claim-drone-ball-or-sports-equipment: 2"). Code keeps it only for a combined kind whose parts are read from the
 * story (never a side-chosen one), with numbers that are that kind's own; the quote is checked against the story by
 * readingStated.ts checkedStated like every read fact. Pure: no story reader, no hand-written patterns about the parts.
 */
import { KIND_PARTS } from "../copy/kindNames";
import { CLAIM_TYPES } from "../intake/claimTypes";

/** The combined kinds a case can hold (the Small Claims kinds and the "Being sued" kinds), read from the story; a Civil or
 * Family case holds a category, never one of their library kinds, and a claim-type profile is not a held kind. */
const HELD = new Set(CLAIM_TYPES.map((claimType) => claimType.id));
const readFromStory = (kind: string) => HELD.has(kind) && Boolean(KIND_PARTS[kind]) && !KIND_PARTS[kind].bySide;

export type KindPartRead = { kind: string; parts: number[] };

/** The reading's kindPart value as a kind and its part numbers (1-based), or null when it is not a valid one. */
export function kindPartOf(value: unknown): KindPartRead | null {
  if (typeof value !== "string") return null;
  const colon = value.indexOf(":");
  if (colon < 0) return null;
  const kind = value.slice(0, colon).trim();
  if (!readFromStory(kind)) return null;
  const entry = KIND_PARTS[kind];
  const numbers = value.slice(colon + 1).split(/[,\s]+/).filter(Boolean);
  if (!numbers.length || numbers.some((number) => !/^\d+$/.test(number))) return null;
  const parts = [...new Set(numbers.map(Number))];
  if (parts.some((part) => part < 1 || part > entry.parts.length)) return null;
  return { kind, parts: parts.sort((a, b) => a - b) };
}

/** Words that never tell one part from another (they name no thing the story could say). */
const NOT_A_NAMING_WORD = new Set(["a", "an", "by", "to", "at", "in", "on", "of", "or", "the", "and", "for", "from", "you", "your", "not", "did", "who", "has", "that", "with", "about", "been", "being", "into", "over", "something", "someone", "money"]);

/** The longest quote that may name a part: the story's words naming it, not a paragraph that holds a word by chance. */
export const KIND_PART_QUOTE_WORDS = 30;

/** A word without its common ending, so "delayed" and "delay", "nannies" and "nanny", "cancelled", "canceled" and
 * "cancellation" are one word (a doubled last letter is one letter). Never shorter than three letters. */
function stemOf(word: string): string {
  const endings = ["ations", "ation", "ings", "ing", "ies", "ied", "ed", "es", "s"];
  let stem = word;
  for (const ending of endings) {
    if (word.endsWith(ending) && word.length - ending.length >= 3) { stem = word.slice(0, word.length - ending.length) + (ending === "ies" || ending === "ied" ? "y" : ""); break; }
  }
  return stem.length >= 4 && stem[stem.length - 1] === stem[stem.length - 2] ? stem.slice(0, -1) : stem;
}

/**
 * Whether one of the quote's words says the part's word: the same word, the same word with another common ending
 * (stemOf), or a compound that ends in it when it has four letters or more ("ball" in "baseball", never "app" in "happened",
 * "lot" in "pilot", "bus" in "business" or "ball" in "balloon").
 */
function saysWord(partWord: string, quoteWords: readonly string[]): boolean {
  const stem = stemOf(partWord);
  return quoteWords.some((word) => word === partWord || stemOf(word) === stem || (partWord.length >= 4 && word.length > partWord.length && word.endsWith(partWord)));
}

/**
 * Whether the quote names every part the reading chose (site owner, 11 Dec 2026, answer 2: "the quote must share a word with
 * the chosen part's wording in kindNames.ts ('ball' in 'baseball' counts); otherwise the full library name"). A part counts
 * as named when a quote word says (saysWord) one of that part's OWN words: a word no other part of the kind has ("Damage"
 * is in both parts of the drone and ball kind, "sports" in two parts of the dues kind, so neither names one), and not a word
 * that names nothing (NOT_A_NAMING_WORD). A quote longer than KIND_PART_QUOTE_WORDS names nothing.
 */
export function quoteNamesParts(read: KindPartRead, quote: string): boolean {
  const entry = KIND_PARTS[read.kind];
  if (!entry) return false;
  const quoteWords = quote.toLowerCase().match(/[a-z]+/g) ?? [];
  if (!quoteWords.length || quoteWords.length > KIND_PART_QUOTE_WORDS) return false;
  const each = entry.parts.map((part) => new Set(part.toLowerCase().match(/[a-z]+/g) ?? []));
  const ownWords = (index: number) => [...each[index]].filter((word) => !NOT_A_NAMING_WORD.has(word) && each.every((other, at) => at === index || !other.has(word)));
  return read.parts.every((part) => ownWords(part - 1).some((word) => saysWord(word, quoteWords)));
}

/** The list the reading chooses a part from: each combined kind read from the story, by id, with its numbered parts. */
export function kindPartsCatalogue(): string {
  return Object.entries(KIND_PARTS)
    .filter(([kind]) => readFromStory(kind))
    .map(([kind, entry]) => `- ${kind}: ${entry.parts.map((part, index) => `${index + 1} = ${part}`).join("; ")}`)
    .join("\n");
}
