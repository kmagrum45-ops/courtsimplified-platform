/**
 * THE EVENT A DEADLINE IS COUNTED FROM (site owner, 16 Dec 2026, wording approved): under the deadline the two-year limit
 * counts from the day it happened, "Counted from August 15, 2026: Bought used Honda Civic (from your story, not yet
 * confirmed)" while that day is not confirmed, and "Counted from August 15, 2026: Bought used Honda Civic" after "Yes, this
 * is right".
 *
 * THE ONE OWNER of which event that is. The label is the story's events list as the person left it on page 2
 * (storyEvents.ts eventsAsLeft over the case file's readEvents and storyEventEdits), the list "Yes, this is right" saves as
 * the case's confirmed events. The event on the counted day: the one the reading marked as the act the claim is based on
 * (claimBasis), else the only event on that day, else none (two unmarked events on one day name nothing rather than guess).
 * When the code cross-check moved the day earlier (limitationStart.ts earlierClaimEvent), the held day is that event's, so
 * the line names it. A day the person changed to one no event holds names nothing.
 *
 * `confirmed`: the case file's "when it happened" is the person's own (confirmedOnly: not a story day still waiting for
 * "Yes, this is right"; slotStatus "known") and is this day.
 *
 * THE LATER START (site owner, 20 Dec 2026, T4 round item 5): when the events as left hold a day the person says they first
 * found out (act "found-out") after the counted day, `laterStart` names it, and the line says it only as a possible later
 * start they would have to prove (limitationStart.ts laterStartOf; the words flowCopy.ts LATER_START). Never counted.
 * `lastDay`: the deadline's counted last day and whether its limit is a statutory one, so the line can say it (the
 * weekday from dates.ts, a closed day from the deadline owner's nextWeekdayOpen, CountedFrom.tsx).
 *
 * Pure: no React, no network. States no law: the line says which of the person's own events a count starts from.
 */
import { confirmedOnly, type CaseFile } from "./caseFile";
import { dayOfSlot, slotStatus } from "./factStatus";
import { eventsAsLeft } from "./storyEvents";
import { laterStartOf } from "./limitationStart";
import { isRealIsoDate } from "../dates";
import { shownCaseFileOfMaster } from "../flow/flowCaseFile";

export type CountedFrom = {
  day: string;
  /** The event's label; "" when no event on the day can be named and only the later start is said. */
  label: string;
  confirmed: boolean;
  /** A later day the person says they first found out: shown as a possible later start, never counted. */
  laterStart?: { day: string; label: string };
  /** The deadline counted from `day`: its last day, and whether its limit is statutory (a closed day may move it). */
  lastDay?: { date: string; statutory: boolean };
};

export function countedFromOf(
  file: CaseFile | null | undefined,
  day: string | null | undefined,
  deadline?: { date: string; statutory?: boolean } | null,
): CountedFrom | null {
  if (!file || !day || !isRealIsoDate(day)) return null;
  const left = eventsAsLeft(file.readEvents, file.storyEventEdits?.changed, file.storyEventEdits?.removed);
  const onDay = left.filter((event) => event.date === day);
  // The act the claim is based on first (20 Dec 2026), then the older claimBasis mark, then the only event on the day.
  const isAct = (each: (typeof onDay)[number]) => Boolean(each.act) && each.act !== "found-out";
  const event = onDay.find(isAct) ?? onDay.find((each) => each.claimBasis === true) ?? (onDay.length === 1 ? onDay[0] : null);
  // No event on the day to name: the later start is still said wherever the deadline shows (owner's live test of T5, 24 Dec
  // 2026, item 2), on its own: `label` "" names nothing, and the line draws only the later start (CountedFrom.tsx).
  const later = laterStartOf(left, day);
  if (!event) return later ? { day, label: "", confirmed: false, laterStart: { day: later.date, label: later.label } } : null;
  // The person's own, by the one rule (caseFile.ts confirmedOnly): a day page 1 kept from the story is saved as an answer but
  // stays marked storyPending until "Yes, this is right" (live runs of #838: page 2 said it without the brackets).
  const held = confirmedOnly(file).whenHappened;
  const confirmed = Boolean(held) && slotStatus(held) === "known" && dayOfSlot(held!) === day;
  return {
    day,
    label: event.label,
    confirmed,
    ...(later ? { laterStart: { day: later.date, label: later.label } } : {}),
    ...(deadline && isRealIsoDate(deadline.date) ? { lastDay: { date: deadline.date, statutory: deadline.statutory === true } } : {}),
  };
}

/**
 * The same for a saved case: its case file AS SHOWN (flow/flowCaseFile.ts shownCaseFileOfMaster), the one that holds the
 * reading's events. Display only: the deadlines are counted from caseFileOfMaster (stepDeadlines.ts), which never reads the
 * shown file (test:one-case-record check 4); this gives only the label under a deadline already counted.
 */
export function caseCountedFromOf(
  master: unknown,
  courtPath: string | null | undefined,
  day: string | null | undefined,
  deadline?: { date: string; statutory?: boolean } | null,
): CountedFrom | null {
  return day ? countedFromOf(shownCaseFileOfMaster(master, courtPath), day, deadline) : null;
}
