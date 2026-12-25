/**
 * "Counted from <day>: <event> (from your story, not yet confirmed)" under a deadline counted from the day it happened (site
 * owner, 16 Dec 2026, wording approved). The one look of the line wherever a page shows such a deadline: the "If … is
 * right" sentence (IfRightDeadline.tsx), the next-step card, the Overview, "Your next step"'s list, the Case file, the
 * Timeline and the dashboard. The event is caseFile/countedFrom.ts countedFromOf's; the words are flowCopy.ts COUNTED_FROM.
 * Nothing when there is no event to name, except a later start (owner, 24 Dec 2026, item 2): then that line alone.
 */
import { formatForPerson } from "../../src/lib/case-system/dates";
import type { CountedFrom } from "../../src/lib/case-system/caseFile/countedFrom";
import { COUNTED_FROM, LATER_START } from "../../src/lib/case-system/copy/flowCopy";
import { nextWeekdayOpen } from "../../src/lib/content-library/nextStepPractical";

/**
 * The line's words (a check, and a line inside a sentence of plain text). With the deadline's last day (site owner, 20 Dec
 * 2026): its weekday from dates.ts, and a statutory counted day an office keeping weekday hours is closed on said as the
 * last day counted, by the deadline owner's own test (nextStepPractical.ts nextWeekdayOpen, as deadlineLineFor).
 */
export function countedFromWords(found: CountedFrom): string {
  const last = found.lastDay ? { day: formatForPerson(found.lastDay.date), closed: found.lastDay.statutory && nextWeekdayOpen(found.lastDay.date) !== found.lastDay.date } : null;
  return COUNTED_FROM(formatForPerson(found.day), found.label, found.confirmed, last);
}

/** The later-start line's words, or "" (site owner, 20 Dec 2026): a later day the person first found out, never counted. */
export function laterStartWords(found: CountedFrom): string {
  if (!found.laterStart) return "";
  const day = found.laterStart.day;
  return LATER_START(/^\d{4}-\d{2}$/.test(day) ? formatForPerson(`${day}-01`, "month") : formatForPerson(day));
}

export default function CountedFromLine({ found, className }: { found: CountedFrom | null | undefined; className?: string }) {
  if (!found) return null;
  return (
    <span data-testid="counted-from" data-day={found.day} data-confirmed={found.confirmed ? "yes" : "no"} className={className ?? "block font-normal text-[#16302b]"}>
      {found.label ? countedFromWords(found) : null}
      {found.laterStart ? (
        <span data-testid="later-start" data-day={found.laterStart.day} className={found.label ? "mt-1 block" : "block"}>
          {laterStartWords(found)}
        </span>
      ) : null}
    </span>
  );
}
