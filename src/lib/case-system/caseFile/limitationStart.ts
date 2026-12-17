/**
 * THE EARLIER EVENT THE CLAIM IS BASED ON (site owner, 16 Dec 2026, step 3 of the limitation-date order).
 *
 * "When it happened" is the day the general two-year limit is counted from: Limitations Act, 2002, s. 5 (2) presumes a
 * person knew of their claim "on the day the act or omission on which the claim is based took place". On main run
 * 49915045826 T1's reading gave the breakdown (September 5, 2026) instead of the sale (August 15, 2026), which counted the
 * deadline three weeks LATER than the safe date. The reading's own dated events (C4) held the sale on August 15.
 *
 * The rule: when the story's events hold an event the reading marked as the act or omission the claim is based on
 * (`claimBasis`: the sale, the statement, the work, the damage) that ends before the day "When it happened" holds, that
 * event's day is the one held, with its own story words. Never an event not so marked (a date in the story that is not
 * part of the claim), never one whose words name being served, a filing, a hearing or a demand, and never a later day: the
 * held day only ever moves earlier. The person confirms it on page 2 with everything else (s. 4).
 *
 * Pure: no React, no network, no AI call. States no law; the s. 5 (2) words are the reading's instruction and the
 * deadline's own approved sentence (deadlineTemplates.ts "presumed-discovery-from-injury").
 */
import { formatForCourt, isRealIsoDate, parseDate } from "../dates";
import { SERVED_WORDS } from "../servedWords";
import type { StoryEvent } from "./storyEvents";

/** Words that make an event a court step or a demand, never the act the claim is based on, whatever the reading marked. */
const PROCEDURAL = /\b(?:file[ds]?|filing|court|hearing|conference|trial|judge|claim was issued|issued|serve[ds]?|service|demand(?:ed|s)?|lawyer'?s? letter)\b/i;

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** The first day a held "When it happened" can mean ("2026-08-15", "July 2026" -> 2026-07-01), or null when it gives none. */
function firstDayOf(words: string): string | null {
  const trimmed = words.trim();
  if (isRealIsoDate(trimmed)) return trimmed;
  return parseDate(trimmed)?.iso ?? null;
}

/** The last day an event can mean: its day, or the last day of its month. */
function lastDayOf(date: string): string | null {
  if (isRealIsoDate(date)) return date;
  const month = MONTH.exec(date);
  if (!month) return null;
  const last = new Date(Date.UTC(Number(month[1]), Number(month[2]), 0)).getUTCDate();
  return `${date}-${String(last).padStart(2, "0")}`;
}

/**
 * The earliest event marked as the claim's basis that ends before the day `held` gives, or null: none marked, none earlier,
 * or `held` gives no day. `held` is "When it happened" as the reading holds it (heldValueOf's words).
 */
export function earlierClaimEvent(held: string | null | undefined, events: readonly StoryEvent[] | null | undefined): StoryEvent | null {
  const first = held ? firstDayOf(held) : null;
  if (!first || !events?.length) return null;
  const earlier = events.filter((event) => {
    if (event.claimBasis !== true) return false;
    if (SERVED_WORDS.test(event.quote) || PROCEDURAL.test(event.label)) return false;
    const last = lastDayOf(event.date);
    return last !== null && last < first;
  });
  return [...earlier].sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
}

/** The words "When it happened" holds for an event's day: the day itself ("2026-08-15"), or its month ("July 2026"). */
export function heldWordsOfEvent(event: Pick<StoryEvent, "date">): string {
  return isRealIsoDate(event.date) ? event.date : formatForCourt(`${event.date}-01`, "month");
}
