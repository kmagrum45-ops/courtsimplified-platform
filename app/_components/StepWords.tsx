/**
 * THE STEP'S ONE DISPLAY PIECE (site owner, Round 22 B1, 8 Dec 2026: "one shared component renders each fact's words ...
 * every page, heading, banner, card and list that shows the fact uses it; no page writes a fact's words itself").
 *
 * Every place that says where the case is renders this: the next-step card (page 2), the case page's list, the Forms
 * tab's list, the stage confirmation, the case header, the overview, the printable case file and the dashboard. The words
 * come only from the step's owner (caseStep.ts stepWords / caseStageWords); the label is STEP_LABEL, the same everywhere.
 * test:step-one-owner fails when a page marks the step (data-fact="step") outside this file.
 *
 * Two ways in, both read by the owner:
 *   - a saved case: <StepWords master={...} courtPath={...} />  (caseStageWords: the step every page stands on)
 *   - a step the page holds (the next-step card): <StepWords stepId={...} countedLine={...} />  (stepWords)
 */
import { caseStageWords, stepWords, STEP_LABEL } from "@/src/lib/case-system/caseStep";
import type { StagePathway } from "@/src/lib/case-system/stage-map/stageMap";
import { NOT_KNOWN_YET } from "@/src/lib/case-system/copy/flowCopy";

type FromCase = { master: unknown; courtPath: StagePathway | string | null | undefined; stepId?: never; countedLine?: never };
type FromStep = { stepId: string | null | undefined; countedLine?: string | null; master?: never; courtPath?: never };

const asPathway = (court: string | null | undefined): StagePathway | null =>
  court === "small-claims" || court === "civil" || court === "family" ? court : null;

/** The words alone, for a page that needs them as text (a printable line, a fact list): the same owner, never a copy. */
export function stepWordsText(props: FromCase | FromStep): string | null {
  return "master" in props && props.master !== undefined
    ? caseStageWords(props.master, asPathway(props.courtPath ?? null))
    : stepWords((props as FromStep).stepId, (props as FromStep).countedLine ?? null);
}

export default function StepWords(props: (FromCase | FromStep) & { label?: boolean; className?: string }) {
  const words = stepWordsText(props);
  return (
    <span data-testid="step-words" className={props.className}>
      {props.label ? `${STEP_LABEL}: ` : null}
      <span data-fact="step">{words ?? NOT_KNOWN_YET}</span>
    </span>
  );
}
