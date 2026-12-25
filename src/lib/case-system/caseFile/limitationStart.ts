/**
 * THE EARLIER EVENT THE CLAIM IS BASED ON (site owner, 16 Dec 2026, step 3 of the limitation-date order), for a reading
 * that marks no event's `act` (a case read before 20 Dec 2026 keeps its `claimBasis` marks); limitationEventOf below is the
 * rule for every reading since.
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

/**
 * THE LIMITATION MOMENT: ONE RULE FOR EVERY STORY (site owner, 20 Dec 2026, T4 round item 5; replaces T4's August 3 and
 * refines Big Test 1 item 2). "The limitation moment is the day of the act or omission the claim is based on. The site
 * counts the two years from that day. A later day the person says they first found out is shown only as a possible later
 * start (s. 4, s. 5(1)) that they would have to prove; it is never the counting date." (Limitations Act, 2002, s. 5 (2),
 * docs/sources/corpus/limitations-act-2002.txt line 131: "on the day the act or omission on which the claim is based took
 * place, unless the contrary is proved".)
 *
 * What the act or omission is, by what the claim is based on (the reading marks each event's `act`, checkedEvents keeps
 * only these values):
 *   - "sale" (a sale, or "statement", something said at a sale): the day of the sale. T1: August 15, 2026.
 *   - "work-done" (work done badly): the day it was done or handed over. T4: May 14, 2026.
 *   - "work-due" / "work-stopped" (work not finished or abandoned): the earliest firm day it was due and not done, or the
 *     day the contractor stopped or left, whichever is earlier, and only an exact day (never "around"; never a month).
 *     T3: May 29, 2026 (its "around May 19" is not exact; June 12 is later).
 *   - "damage": the day it happened. "payment-due" (money not paid): the day payment was due. "loan": the day of the loan,
 *     only when the story gives no day it was due (a loan with a repayment day counts from that day).
 * When two dates qualify, the earlier one. "found-out" is never the moment: it is laterStartOf's.
 */
export const CLAIM_ACTS = ["sale", "statement", "loan", "work-done", "work-due", "work-stopped", "damage", "payment-due"] as const;
export type ClaimAct = (typeof CLAIM_ACTS)[number];
/** Every value an event's `act` may hold: the acts, and the day the person first found out (the later-start line only). */
export const EVENT_ACTS: readonly string[] = [...CLAIM_ACTS, "found-out"];
export type EventAct = ClaimAct | "found-out";

/** A sentence about the person's own demand for payment (a demand letter, a lawyer's letter). */
export const DEMAND_SENTENCE = /\b(?:demand(?:ed|s)?|lawyer'?s? letter)\b/i;

/** Unfinished work counts only from an exact day (owner: "whichever is earlier and is an exact date (not 'around')"). */
const EXACT_ONLY: ReadonlySet<string> = new Set(["work-due", "work-stopped"]);

/** Whether an event can be the moment: an act (not found-out), not a court step or a demand, exact where the rule asks. */
function qualifies(event: StoryEvent): boolean {
  if (!event.act || event.act === "found-out") return false;
  if (SERVED_WORDS.test(event.quote) || PROCEDURAL.test(event.label)) return false;
  // A day the person's own demand asks to be paid by is not when payment was due, whatever the label says (CI run
  // 50948505627, T5 runs 5, 7 and 9: "asking them to pay me $8,895 by November 6, 2026" marked payment-due, labelled without
  // the word "demand", held November 6 instead of September 16).
  if (event.act === "payment-due" && DEMAND_SENTENCE.test(event.quote)) return false;
  return !EXACT_ONLY.has(event.act) || (isRealIsoDate(event.date) && event.approximate !== true);
}

/** The event the two years count from by the owner's rule, or null when the reading marked no act (the earliest wins). */
export function limitationEventOf(events: readonly StoryEvent[] | null | undefined): StoryEvent | null {
  const qualifying = (events ?? []).filter(qualifies);
  // Money not paid counts from the day payment was due (the site owner's rule of 20 Dec 2026: "Money not paid: day payment was
  // due"): a loan with a day set for repaying it is not broken on the day it was lent, so the loan's own day counts only when
  // the story gives no day it was due (the paid live run of 22 Dec 2026, 51220747902: the fresh story F-1, lent March 2 and
  // due July 31, was counted from March 2; the owner's expected result is July 31).
  const due = qualifying.some((event) => event.act === "payment-due");
  const acts = due ? qualifying.filter((event) => event.act !== "loan") : qualifying;
  return [...acts].sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
}

/**
 * The possible later start: the earliest event marked as the day the person first found out that falls after the counted
 * day (a month counts only when it begins after it), or null. Shown, never counted (s. 4, s. 5 (1): they would have to
 * prove it).
 */
export function laterStartOf(events: readonly StoryEvent[] | null | undefined, counted: string | null | undefined): StoryEvent | null {
  if (!counted || !isRealIsoDate(counted)) return null;
  const after = (event: StoryEvent) => (isRealIsoDate(event.date) ? event.date : `${event.date}-01`) > counted;
  const earliest = (list: readonly StoryEvent[]) => [...list].sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
  const marked = earliest((events ?? []).filter((event) => event.act === "found-out" && after(event)));
  if (marked) return marked;
  // Code's own rule when the reading marked none (the owner's live test of T5, 24 Dec 2026, item 2: "an event after the act
  // that first showed the loss (the failure, the damage found; T5: engine seized Sep 30, 2026) is the 'found out' date"):
  // the first event after the counted day whose label says the loss showed. Never a demand, a payment, a court step.
  return earliest((events ?? []).filter((event) => after(event) && showsTheLoss(event)));
}

/**
 * The words of a label that say the loss showed: something failed, broke, leaked or was found damaged (the failure, the damage
 * found). A label is the reading's short words for its quote, checked against it (storyEvents.ts checkedEvents).
 */
const LOSS_SHOWN = /\b(?:seiz(?:ed|es|ure)|fail(?:ed|s|ure)|broke(?:n)?(?:\s+down)?|stopped\s+working|died|quit|leak(?:ed|s|ing)?|crack(?:ed|s)|collaps(?:ed|es)|flood(?:ed|ing)|caved|sank|sagg(?:ed|ing)|rott(?:ed|ing)|destroyed|damage(?:d)?\s+(?:found|discovered|noticed)|(?:found|discovered|noticed)\b[^.;]*\b(?:damage|defect|problem|leak|crack|mould|mold|rot))\b/i;

/** Whether an event's label says the loss showed (LOSS_SHOWN), and it is not a demand, a payment or a court step. */
export function showsTheLoss(event: Pick<StoryEvent, "label" | "quote">): boolean {
  if (DEMAND_SENTENCE.test(event.label) || /\b(?:paid|pay|payment|invoice|charged|estimate|quote[ds]?)\b/i.test(event.label)) return false;
  if (SERVED_WORDS.test(event.quote) || PROCEDURAL.test(event.label)) return false;
  return LOSS_SHOWN.test(event.label);
}

/** The words "When it happened" holds for an event's day: the day itself ("2026-08-15"), or its month ("July 2026"). */
export function heldWordsOfEvent(event: Pick<StoryEvent, "date">): string {
  return isRealIsoDate(event.date) ? event.date : formatForCourt(`${event.date}-01`, "month");
}
