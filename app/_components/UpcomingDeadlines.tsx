/**
 * "YOUR DEADLINES, SOONEST FIRST" (round of 15 Dec 2026, C1): the Overview's "Your next step" lists every deadline still to
 * come in the case before its cards (T2: the Form 10A deadline of December 22 was below the step's January 26 one, inside
 * the own claim card's legal quote). The list is the one owner's (stepDeadlines.ts upcomingCaseDeadlines); each card under
 * it keeps its own deadline with its rule. Drawn only when there is more than one: with one, the step's card says it.
 *
 * The saved case is the only source, at the step the Overview counts from (caseStep.ts stepOfCase), on every page that
 * shows it: the Overview and page 2 (owner, 16 Dec 2026: page 2's "Your next step" reads the saved case through the one
 * owner, never the dates typed on that visit). Each page passes the case; none passes a list of its own.
 *
 * States no law of its own: each line is the deadline's date and the stage map's words for it. No model.
 */
import { upcomingCaseDeadlines } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { stepOfCase } from "../../src/lib/case-system/caseStep";
import type { StagePathway } from "../../src/lib/case-system/stage-map/stageMap";
import { formatForPerson } from "../../src/lib/case-system/dates";
import { CountedDeadline } from "./CountedFrom";
import { UPCOMING_DEADLINES_HEADING } from "../../src/lib/case-system/copy/flowCopy";

export default function UpcomingDeadlines({ master, courtPath }: { master: unknown; courtPath: StagePathway | null }) {
  if (!master || !courtPath) return null;
  const deadlines = upcomingCaseDeadlines(master, courtPath, stepOfCase(master, courtPath) || null);
  if (deadlines.length < 2) return null;
  return (
    <div data-testid="upcoming-deadlines" className="rounded-2xl border border-[#d8e6df] bg-white p-4 text-sm text-[#16302b]">
      <p className="font-semibold text-[#10231f]">{UPCOMING_DEADLINES_HEADING}</p>
      <ul className="mt-2 space-y-1">
        {deadlines.map((deadline) => (
          // The one deadline line. Its "Counted from" line is the next-step card's (the step's deadlines) or the own claim card's,
          // on the same page (the case page, page 2): said once (owner, 27 Dec 2026, night, item 2; site owner, 31 Dec 2026).
          <CountedDeadline key={deadline.id} testId="upcoming-deadline" id={deadline.id} date={deadline.date} found={deadline.countedFrom} lineOnCard>
            <strong>{formatForPerson(deadline.date)}</strong>: {deadline.what}
          </CountedDeadline>
        ))}
      </ul>
    </div>
  );
}
