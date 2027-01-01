/**
 * "Counted from <day>: <event> (from your story, not yet confirmed)" under a deadline counted from the day it happened (site
 * owner, 16 Dec 2026, wording approved). The one look of the line wherever a page shows such a deadline: the "If … is
 * right" sentence (IfRightDeadline.tsx), the next-step card, the Overview, "Your next step"'s list, the Case file, the
 * Timeline and the dashboard. The event is caseFile/countedFrom.ts countedFromOf's; the words are flowCopy.ts COUNTED_FROM.
 * Nothing when there is no event to name, except a later start (owner, 24 Dec 2026, item 2): then that line alone.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { formatForPerson } from "../../src/lib/case-system/dates";
import type { CountedFrom } from "../../src/lib/case-system/caseFile/countedFrom";
import { COUNTED_FROM, COUNT_MY_DEADLINE, LATER_START } from "../../src/lib/case-system/copy/flowCopy";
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

/**
 * THE ONE DEADLINE LINE (site owner, 31 Dec 2026: "one owner builds the deadline and its 'counted from' line, and every page
 * shows that one"). Every counted deadline a page draws is drawn here: the page's own words for it (`children`), then its
 * "Counted from" line from the one builder (stepDeadlines.ts), except where the page's next-step card already says it
 * (`lineOnCard`: the case page and page 2; owner's decision of 27 Dec 2026, night, item 2: "the limitation sentence once on
 * the case page: the next-step card keeps it"; rule (f), no sentence twice on a screen). The deadline's test hooks
 * (data-deadline, data-deadline-id) are set here only (test:one-deadline-source 4B).
 */
/** The next-step card's dates box (StageAnswerPanel), where "Count my deadline" is pressed: one id, for the box and every link to it. */
export const DATES_BOX_ID = "work-out-your-dates";
/** The dates box on the case page (its hash is scrolled to once the card has drawn: app/cases/[id]/page.tsx). */
export const countMyDeadlineHref = (caseId: string): string => `/cases/${caseId}#${DATES_BOX_ID}`;

export function CountedDeadline({ id, date, found, testId, as = "li", lineOnCard = false, fact, className, children, after, countHref }: {
  id?: string;
  date: string | null | undefined;
  found?: CountedFrom | null;
  testId: string;
  as?: "li" | "div" | "p" | "span";
  lineOnCard?: boolean;
  /** The page's fact key, where the page marks its rows (CaseFilePanel: data-fact="deadline"). */
  fact?: string;
  className?: string;
  children: ReactNode;
  /** What the page draws below the line (the Case file's standing note). */
  after?: ReactNode;
  /**
   * A page with no next-step card (the Timeline, the Case file tab): the link to the card's dates box on the case page, in the
   * button's own words (R97, owner 29 Dec 2026: "the deadline and \"Count my deadline\" still show on Overview, Timeline and
   * Case file"). Never printed. A page with the card has the button itself and passes none.
   */
  countHref?: string;
}) {
  const Tag = as;
  return (
    <Tag data-testid={testId} data-deadline={date ?? undefined} data-deadline-id={id} data-fact={fact} className={className}>
      {children}
      {lineOnCard ? null : <CountedFromLine found={found} />}
      {countHref ? (
        <Link data-testid="count-my-deadline-link" href={countHref} className="mt-1 block font-semibold text-[#2f7d67] underline print:hidden">
          {COUNT_MY_DEADLINE}
        </Link>
      ) : null}
      {after}
    </Tag>
  );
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
