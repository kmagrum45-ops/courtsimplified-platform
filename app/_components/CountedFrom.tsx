/**
 * "Counted from <day>: <event> (from your story, not yet confirmed)" under a deadline counted from the day it happened (site
 * owner, 16 Dec 2026, wording approved). The one look of the line wherever a page shows such a deadline: the "If … is
 * right" sentence (IfRightDeadline.tsx), the next-step card, the Overview, "Your next step"'s list, the Case file, the
 * Timeline and the dashboard. The event is caseFile/countedFrom.ts countedFromOf's; the words are flowCopy.ts COUNTED_FROM.
 * Nothing when there is no event to name.
 */
import { formatForPerson } from "../../src/lib/case-system/dates";
import type { CountedFrom } from "../../src/lib/case-system/caseFile/countedFrom";
import { COUNTED_FROM } from "../../src/lib/case-system/copy/flowCopy";

/** The line's words (a check, and a line inside a sentence of plain text). */
export function countedFromWords(found: CountedFrom): string {
  return COUNTED_FROM(formatForPerson(found.day), found.label, found.confirmed);
}

export default function CountedFromLine({ found, className }: { found: CountedFrom | null | undefined; className?: string }) {
  if (!found) return null;
  return (
    <span data-testid="counted-from" data-day={found.day} data-confirmed={found.confirmed ? "yes" : "no"} className={className ?? "block font-normal text-[#16302b]"}>
      {countedFromWords(found)}
    </span>
  );
}
