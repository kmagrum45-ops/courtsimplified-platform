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

/** The list the reading chooses a part from: each combined kind read from the story, by id, with its numbered parts. */
export function kindPartsCatalogue(): string {
  return Object.entries(KIND_PARTS)
    .filter(([kind]) => readFromStory(kind))
    .map(([kind, entry]) => `- ${kind}: ${entry.parts.map((part, index) => `${index + 1} = ${part}`).join("; ")}`)
    .join("\n");
}
