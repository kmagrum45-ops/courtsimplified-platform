/**
 * THE DAYS THE STORY SAYS SOMETHING WAS DUE, MARKED BY CODE (site owner, 23 Dec 2026: "make code mark obligation dates itself,
 * without the AI: a date after 'repay/pay ... by', 'due', 'was due', 'to start by', 'to be finished by', 'by [date]' in a
 * promise or contract sentence becomes a due-date event ('payment due', 'work to start', 'work to be finished'), assigned to
 * the agreement it belongs to. The limitation rule then uses it.").
 *
 * Why: F-1's real readings gave no event for the note's "promising to repay the full $6,500 by Friday, July 31, 2026", so the
 * two years were counted from the loan (March 2) and not from the day the money was due. The limitation rule itself is
 * unchanged (limitationStart.ts limitationEventOf: money not paid counts from the day it was due, unfinished work from the
 * earliest firm day it was due; the earliest wins); this only gives it the events.
 *
 * The rule, read in each sentence of the story, for each day it writes (a day with no year only when the story writes one
 * year, the year every other date in it has):
 *   - "Work to start": the words just before the day are "to start / begin / commence ... by" (or "on");
 *   - "Work to be finished": "to be finished / completed / done ... by" (or "to finish ... by");
 *   - "Payment due": "pay / repay ... by", or "due" / "was due" / "is due on";
 *   - and "by <day>" in a sentence about a promise or an agreement (promised, agreed, contract, note, quote, invoice, owe) is
 *     one of the three, by the work or payment words in it.
 *   Never in the person's own demand ("a demand letter ... asking for $5,500 by September 25": limitationStart.ts
 *   DEMAND_SENTENCE, or "asking ... by"): a day the person asks to be paid by is not a day anything was due.
 * Each event's quote is its whole sentence; its label the owner's words, with the agreement it belongs to in the story's own
 * words when the story names one: in the same sentence, the nearest before the day ("invoice 1041"), else the nearest in an
 * earlier sentence ("the contract" of "we signed a contract", for "Work was to start by May 15, 2026."). Each carries the
 * limitation mark the rule reads: "payment-due", or "work-due" for a day work was to start or be finished and was not.
 * Pure; states no law.
 */
import { WEEKDAY_NAMES_PATTERN, findDates, findDayMonthWithoutYear, isRealIsoDate } from "../dates";
import { sentences } from "../sentences";
import { OBLIGATION_EVENT_LABELS } from "../copy/flowCopy";
import { DEMAND_SENTENCE } from "./limitationStart";
import type { StoryEvent } from "./storyEvents";

type Obligation = "payment" | "start" | "finish";

/** A weekday just before the day ("by Friday, July 31, 2026"), left out when reading the words that lead to it. */
// The days' names from the one date reader (dates.ts WEEKDAY_NAMES_PATTERN; test:shared-behaviour).
const WEEKDAY_TAIL = new RegExp(`\\s*(?:${WEEKDAY_NAMES_PATTERN}),?\\s*$`, "i");
const ENDS_BY = /\b(?:by|before|no later than)\s*$/i;
const ENDS_BY_OR_ON = /\b(?:by|before|no later than|on)\s*$/i;
const ENDS_DUE = /\bdue(?:\s+(?:on|by))?\s*$/i;
const START = /\b(?:to|would|will|should|must|was to|were to|agreed to|supposed to)\s+(?:start|begin|commence)\b/i;
const FINISH = /\b(?:(?:to|would|will|should|must)\s+(?:be\s+)?|been\s+|be\s+)(?:finished|completed|done|finish|complete)\b/i;
/** Paying, in the form a promise or a due day uses ("to repay", "pay", "payment"), never "paid" (what was or was not paid). */
const PAY = /\b(?:re)?pay(?:s|ing|ment|ments)?\b/i;
const PROMISE = /\b(?:promis\w*|agree\w*|contract\w*|quote|note|undert\w*|owe|owes|owed|invoice\w*)\b/i;
const ASKING = /\bask(?:s|ed|ing)?\b/i;
const AGREEMENT = /\b(?:invoice\s+(?:#\s*|no\.?\s*)?\d+|(?:(?:handwritten|written|signed)\s+)?(?:promissory note|note|contract|agreement|quote|estimate))\b/gi;

function obligationOf(lead: string, sentence: string): Obligation | null {
  const words = lead.replace(WEEKDAY_TAIL, "");
  if (ENDS_BY_OR_ON.test(words) && START.test(words)) return "start";
  if (ENDS_BY_OR_ON.test(words) && FINISH.test(words)) return "finish";
  if (ENDS_DUE.test(words)) return "payment";
  if (ENDS_BY.test(words) && PAY.test(words)) return "payment";
  if (ENDS_BY.test(words) && PROMISE.test(sentence)) return /\b(?:start|begin|commence)\b/i.test(words) ? "start" : /\b(?:finish\w*|complet\w*)\b/i.test(words) ? "finish" : PAY.test(sentence) || /\bowe[ds]?\b/i.test(sentence) ? "payment" : null;
  return null;
}

/** The agreement a day belongs to, in the story's words: the nearest named before it in its sentence, else in an earlier one. */
// An earlier sentence's agreement only when the day's own sentence gives no source of its own (the owner's live test of L-1, 27
// Dec 2026, item 5: "Never add a source the story doesn't give": "He promised to start on October 1, 2026." after "We signed a
// written quote." is the promise, never "(written quote)"; "Work was to start by May 15, 2026." after "we signed a contract"
// is still the contract's).
const OWN_SOURCE = /\b(?:promis\w*|said|says|told|tells|assured|texted|emailed|wrote|written)\b/i;
function agreementOf(lead: string, earlier: readonly string[]): string {
  const last = (text: string) => [...text.matchAll(AGREEMENT)].pop()?.[0];
  const found = last(lead) ?? (OWN_SOURCE.test(lead) ? undefined : [...earlier].reverse().map(last).find(Boolean));
  return found ? found.replace(/\s+/g, " ").trim().toLowerCase().replace(/^invoice/, "invoice") : "";
}

/** Every day the story says something was due, as events (date order). Read only through withObligationDates, which the
 *  one place (flow/storyStated.ts withStoryStated) calls (test:one-decider). */
function obligationEvents(story: string): StoryEvent[] {
  const all = sentences(story ?? "").map((sentence) => sentence.trim()).filter(Boolean);
  const years = [...new Set(findDates(story ?? "").map((date) => date.iso.slice(0, 4)))];
  const out: StoryEvent[] = [];
  all.forEach((sentence, at) => {
    if (DEMAND_SENTENCE.test(sentence) || ASKING.test(sentence)) return;
    const full = findDates(sentence).filter((date) => date.precision === "day" && isRealIsoDate(date.iso)).map((date) => ({ iso: date.iso, source: date.source }));
    const bare = years.length === 1 ? findDayMonthWithoutYear(sentence).filter((day) => !day.numeric).map((day) => ({ iso: `${years[0]}-${String(day.month).padStart(2, "0")}-${String(day.day).padStart(2, "0")}`, source: day.source })).filter((day) => isRealIsoDate(day.iso)) : [];
    for (const day of [...full, ...bare]) {
      const index = sentence.indexOf(day.source);
      if (index < 0) continue;
      // The words leading to the day, from the day before it in the sentence (if any): "promising to repay ... by Friday,".
      const before = sentence.slice(0, index);
      const lastDay = [...full, ...bare].map((other) => ({ other, end: sentence.indexOf(other.source) + other.source.length })).filter(({ end, other }) => other !== day && end <= index).sort((a, b) => b.end - a.end)[0];
      const lead = lastDay ? before.slice(lastDay.end) : before;
      const kind = obligationOf(lead, sentence);
      if (!kind) continue;
      const agreement = agreementOf(before, all.slice(0, at));
      const label = agreement ? OBLIGATION_EVENT_LABELS.withAgreement(OBLIGATION_EVENT_LABELS[kind], agreement) : OBLIGATION_EVENT_LABELS[kind];
      if (out.some((event) => event.date === day.iso && event.label === label)) continue;
      out.push({ date: day.iso, label, quote: sentence, act: kind === "payment" ? "payment-due" : "work-due" });
    }
  });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * The events with every due day the story writes marked: an event on that day whose quote holds the same sentence, with no
 * mark, gets the mark (the reading's own label kept; L-1's "He promised to start on October 1, 2026. He never showed up." holds
 * "He promised to start on October 1, 2026.": October 1 once, the owner's live test of L-1, 27 Dec 2026, item 5); a day no
 * event marks yet is added as its own event. An event the reading already marked is left as it is.
 */
export function withObligationDates(events: readonly StoryEvent[], story: string): StoryEvent[] {
  const normal = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
  let next = [...events];
  for (const due of obligationEvents(story)) {
    if (next.some((event) => event.date === due.date && event.act)) continue;
    const same = next.find((event) => event.date === due.date && normal(event.quote).includes(normal(due.quote)));
    if (same) next = next.map((event) => (event === same ? { ...event, act: due.act } : event));
    else next.push(due);
  }
  return next.sort((a, b) => a.date.localeCompare(b.date));
}
