"use client";

import { shownCaseFileOfMaster } from "@/src/lib/case-system/flow/flowCaseFile";
import { caseDeadlinesShown, caseStageLine } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { stepOfCase } from "@/src/lib/case-system/caseStep";
import CaseFilePanel from "./CaseFilePanel";
import { builderHref, useCaseHome } from "./CaseHomeContext";

/**
 * "WHAT WE HAVE SO FAR" FOR THE OPEN CASE, ONE COMPONENT (round 20, fact "form"): the case page and the Forms tab both draw the case's facts
 * (side, other party, amount, court office, ...) from this, so the Forms tab shows what the case page shows, from the same owners, above the
 * forms. It was the case page's own call of CaseFilePanel; the Forms tab had none, so after its gate opened it showed neither amount nor other
 * party.
 */
/** `printed`: the Case file tab prints the same lines, with no links, buttons or deadlines (its own deadlines section reads the same count; D2, round of 15 Dec 2026). */
export default function CaseFactsPanel({ printed = false }: { printed?: boolean } = {}) {
  const { caseRecord, courtPath, stepId } = useCaseHome();
  const master = (caseRecord.master_result && typeof caseRecord.master_result === "object" ? caseRecord.master_result : {}) as Record<string, unknown>;
  const href = builderHref(caseRecord);
  return (
    <CaseFilePanel
      file={shownCaseFileOfMaster(master, courtPath)}
      court={courtPath}
      changeHref={href}
      situationHref={`${href}${href.includes("?") ? "&" : "?"}situation=change`}
      stepHref="#next-heading"
      // The one source both pages show (stepDeadlines.ts caseDeadlinesShown: the step's and the own claim's; F4): the next-step card's own count over the case's dates.
      deadlines={printed ? [] : caseDeadlinesShown(master, courtPath, stepId || null)}
      // Counted from the same days, so "Where the case is" and the deadlines agree (decision 2, 4 Dec 2026).
      stageLine={(id) => caseStageLine(master, courtPath, id)}
      // "Where the case is" stands on the same step as the header and the next-step card (stepOfCase: chosen, else suggested).
      step={stepOfCase(master, courtPath) || null}
      printed={printed}
    />
  );
}
