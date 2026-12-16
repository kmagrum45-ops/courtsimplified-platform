/**
 * "YOUR DEADLINES, SOONEST FIRST" (round of 15 Dec 2026, C1): the Overview's "Your next step" lists every deadline still to
 * come in the case before its cards (T2: the Form 10A deadline of December 22 was below the step's January 26 one, inside
 * the own claim card's legal quote). The list is the one owner's (stepDeadlines.ts upcomingCaseDeadlines); each card under
 * it keeps its own deadline with its rule. Drawn only when there is more than one: with one, the step's card says it.
 *
 * States no law of its own: each line is the deadline's date and the stage map's words for it. No model.
 */
import type { CountedDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { formatForCourt } from "../../src/lib/case-system/dates";
import { UPCOMING_DEADLINES_HEADING } from "../../src/lib/case-system/copy/flowCopy";

export default function UpcomingDeadlines({ deadlines }: { deadlines: readonly CountedDeadline[] }) {
  if (deadlines.length < 2) return null;
  return (
    <div data-testid="upcoming-deadlines" className="rounded-2xl border border-[#d8e6df] bg-white p-4 text-sm text-[#16302b]">
      <p className="font-semibold text-[#10231f]">{UPCOMING_DEADLINES_HEADING}</p>
      <ul className="mt-2 space-y-1">
        {deadlines.map((deadline) => (
          <li key={deadline.id} data-testid="upcoming-deadline" data-deadline={deadline.date} data-deadline-id={deadline.id}>
            <strong>{formatForCourt(deadline.date)}</strong>: {deadline.what}
          </li>
        ))}
      </ul>
    </div>
  );
}
