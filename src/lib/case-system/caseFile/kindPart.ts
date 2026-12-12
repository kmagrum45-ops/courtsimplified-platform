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
const NOT_A_NAMING_WORD = new Set(["the", "and", "for", "from", "you", "your", "not", "did", "who", "has", "that", "with", "about", "been", "being", "into", "over", "something", "someone", "money"]);

/**
 * Whether the quote names every part the reading chose (site owner, 11 Dec 2026, answer 2: "the quote must share a word with
 * the chosen part's wording in kindNames.ts ('ball' in 'baseball' counts); otherwise the full library name"). A part counts
 * as named when the quote holds one of that part's own words: three letters or more anywhere (inside a longer word too), a
 * two-letter word ("TV") as a whole word; a word
 * not in every part of the kind ("Damage" is in both parts of the drone and ball kind, so it names neither), and not a word
 * that names nothing (NOT_A_NAMING_WORD).
 */
export function quoteNamesParts(read: KindPartRead, quote: string): boolean {
  const entry = KIND_PARTS[read.kind];
  if (!entry) return false;
  const wordsOf = (text: string) => new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);
  const each = entry.parts.map(wordsOf);
  const inEvery = (word: string) => each.every((words) => words.has(word));
  const said = quote.toLowerCase();
  const saidWords = wordsOf(quote);
  // Three letters or more anywhere in the quote ("ball" in "baseball"); a two-letter word ("TV") only as a whole word.
  const holds = (word: string) => (word.length >= 3 ? said.includes(word) : word.length === 2 && saidWords.has(word));
  return read.parts.every((part) => [...each[part - 1]].some((word) => !inEvery(word) && !NOT_A_NAMING_WORD.has(word) && !["an", "by", "to", "at", "in", "on", "of", "or"].includes(word) && holds(word)));
}

/** The list the reading chooses a part from: each combined kind read from the story, by id, with its numbered parts. */
export function kindPartsCatalogue(): string {
  return Object.entries(KIND_PARTS)
    .filter(([kind]) => readFromStory(kind))
    .map(([kind, entry]) => `- ${kind}: ${entry.parts.map((part, index) => `${index + 1} = ${part}`).join("; ")}`)
    .join("\n");
}
