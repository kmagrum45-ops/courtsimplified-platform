/**
 * THE PERSON BEING SUED'S OWN CLAIM ON THE RESULTS STEP (site owner, 1 Dec 2026, correction to decision 2).
 *
 * Once the person being sued says yes to their own claim (results/scResults.ts ownClaimOf), the results step shows the
 * step for it beside their defence: the stage map's "defendant:considering-defendants-claim" and its practical card,
 * and nothing else (CLAUDE.md s. 2a: procedure comes only from the map). That gives:
 *   - the form: Form 10A (the card's forms);
 *   - its fee: the $108 defendant's claim fee (the card's fees), a line of its own, apart from the $77 defence fee on the
 *     defence step's card;
 *   - the stage's own deadline, counted by the deadline engine from the day the defence is filed when the record holds
 *     that day (sc-date-defence-filed), else said as its period; once that day has passed, the stage's own qualifier, the
 *     court's-leave note;
 *   - how to serve it: the card's service lines (within six months, r. 8.01 (2)) and its proof (Form 8A, r. 8.09.1 (2)).
 * Never for the person suing, nor before a yes. Pure. States no law of its own: every word is the map's.
 *
 * The page shows the step the person is on above it (StageAnswerPanel, `shownStepId`), so nothing is said twice (rule (f);
 * replay of #600, story 5, 1 Dec 2026: the defence card's $108 line, fee waiver and filing lines were repeated): the own
 * claim's card leaves out what that card shows (`leaveOut`, read with the person's city, as both cards are drawn), and on the defendant's claim step itself there is no
 * second card at all.
 */
import { withCaseFileDates, type CaseFile } from "../caseFile/caseFile";
import { ownClaimOf } from "./scResults";
import { findStage, type StageDeadline } from "../stage-map/stageMap";
import { officialUrl } from "../stage-map/citations";
import { practicalFor, practicalKeys, type Fee } from "../../content-library/nextStepPractical";
import { computedDeadlinesFor } from "../../content-library/computedDeadline";
import { periodLine } from "../../content-library/periodWords";
import { caseDatesFrom } from "../deadlines/deadlineEvents";
import { fullDayIn } from "../casePosition";

export const OWN_CLAIM_STEP = "defendant:considering-defendants-claim";
const ISSUE_DEADLINE = "deadline:issue-defendants-claim-20-days";

export type OwnClaimView = {
  stepId: string;
  /** The stage's own title. */
  title: string;
  forms: string[];
  fees: Fee[];
  deadline: {
    /** The stage map's words for the deadline. */
    what: string;
    /** The counted last day (YYYY-MM-DD), or null when the record does not hold the day the defence was filed. */
    date: string | null;
    passed: boolean;
    /** The stage's own qualifier (the court's leave), shown once the counted day has passed. */
    leave: string | null;
    /** What the screen shows: the counted statement, or the period in words. */
    words: string;
    sourceUrl: string | null;
  };
  /** The card's service lines, then its proof of service line. */
  serving: string[];
  /** What the step card above it on the page already shows (practicalKeys): the own claim's card leaves it out. */
  leaveOut: string[];
};

export function ownClaimStep(record: CaseFile | null | undefined, today: string, shownStepId: string | null = null, city = ""): OwnClaimView | null {
  if (!record || ownClaimOf(record) !== "yes" || shownStepId === OWN_CLAIM_STEP) return null;
  const stage = findStage(OWN_CLAIM_STEP);
  const deadline = (stage?.deadlines as readonly StageDeadline[] | undefined)?.find((item) => item.id === ISSUE_DEADLINE);
  const card = practicalFor(OWN_CLAIM_STEP, "small-claims", "", true, "", "", { sideKnown: true });
  if (!stage || !deadline || !card) return null;
  const counted = computedDeadlinesFor([deadline], caseDatesFrom(withCaseFileDates({}, record, fullDayIn)), "ownClaimStep")[0];
  const date = counted?.date ?? null;
  const passed = Boolean(date && date < today);
  return {
    stepId: OWN_CLAIM_STEP,
    title: stage.title,
    forms: card.forms.map((form) => form.number),
    fees: card.fees,
    deadline: {
      what: deadline.what,
      date,
      passed,
      leave: passed ? deadline.qualifier ?? null : null,
      words: counted ? `${deadline.what}. ${counted.statement}` : periodLine({ what: deadline.what, count: deadline.length.count, unit: deadline.length.unit, countFrom: deadline.countFrom }),
      sourceUrl: officialUrl(deadline.rule),
    },
    serving: card.serving.map((line) => line.say),
    leaveOut: shownStepId ? [...practicalKeys(practicalFor(shownStepId, "small-claims", city, true, "", "", { sideKnown: true }))] : [],
  };
}
