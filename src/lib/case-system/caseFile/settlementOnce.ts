/**
 * WHAT THE PERSON TRIED TO SETTLE IT, TOLD ONCE (the owner's live test of T5 on d44bf9b7, 25 Dec 2026, item 9: "each fact once
 * ... the demand letter appears once (in the events), not again under 'What you have tried to settle it'").
 *
 * The story's events on page 2 ("What happened, in order"; storyEvents.ts eventsAsLeft, the list as the person left it) are
 * where a dated step to settle is told. When the settlement words start from a day one of those events is on (T5: "Sent a
 * demand letter ... on October 20, 2026 ..." and the event "2026-10-20: Demand letter sent"), the line "What you have tried
 * to settle it" is not drawn on its own: page 2 (flow/reviewLines.ts) and the Overview (storyLines.ts) mark it shown with
 * the events, as a money line is shown with the line that holds its figure (moneyOnce.ts). Words with no day, or a day no
 * event is on, stay a line of their own. The fact itself is kept, unchanged. Pure.
 */
import type { CaseFile } from "./caseFile";
import { daysWithYearsIn, eventsAsLeft } from "./storyEvents";
import { extraHeld } from "./flowAnswers";

/** The fact a settlement line is shown with when the events tell it. */
export const SHOWN_WITH_EVENTS = "events";

/** Whether the events on page 2 tell what the person tried to settle it (the first day its words write is an event's day). */
export function settlementToldByEvents(file: CaseFile): boolean {
  const held = extraHeld(file, "settlementEfforts");
  if (!held || held.notKnown) return false;
  const first = daysWithYearsIn(held.words).full[0];
  if (!first) return false;
  return eventsAsLeft(file.readEvents, file.storyEventEdits?.changed, file.storyEventEdits?.removed).some((event) => event.date === first);
}
