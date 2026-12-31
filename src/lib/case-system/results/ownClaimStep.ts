/**
 * THE PERSON BEING SUED'S OWN CLAIM ON THE RESULTS STEP (site owner, 1 Dec 2026, correction to decision 2).
 *
 * Once the person being sued says yes to their own claim (results/scResults.ts ownClaimOf), the results step shows the
 * step for it beside their defence: the stage map's "defendant:considering-defendants-claim" and its practical card,
 * and nothing else (CLAUDE.md s. 2a: procedure comes only from the map). That gives:
 *   - the form: Form 10A (the card's forms);
 *   - its fee: the $108 defendant's claim fee (the card's fees), a line of its own, apart from the $77 defence fee on the
 *     defence step's card;
 *   - the stage's own deadline in its rule's own words, quoted (r. 10.01 (2), the court's leave after the 20 days
 *     included; review of 3 Dec 2026, T12-08-3: "can be issued without the court's leave. 20 days after the day the
 *     defence is filed." was a broken sentence under a bare link), then the deadline engine's counted day when the record
 *     holds the day the defence was filed (sc-date-defence-filed); once that day has passed, the stage's own qualifier;
 *   - what the plaintiff pays to answer it: their answer is a defence (r. 10.03), and the defence fee is $77 (O. Reg.
 *     332/16 s. 1 (2) para. 5; site owner, 3 Dec 2026, replacing "check with the court" for this fee);
 *   - how to serve it: the card's service lines (within six months, r. 8.01 (2), which r. 10.02 applies to a defendant's
 *     claim) and its proof (Form 8A, r. 8.09.1 (2)).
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
import { R_10_03_DEFENCE_TO_DEFENDANTS_CLAIM, type RuleCitation } from "../stage-map/citations";
import { limitPassedState, practicalFor, practicalKeys, type Fee } from "../../content-library/nextStepPractical";
import { countedDeadlinesOf, withDeadlineLines, type CountedEntry } from "../caseFile/stepDeadlines";
import type { CountedFrom } from "../caseFile/countedFrom";
import { caseDatesFrom } from "../deadlines/deadlineEvents";
import { fullDayIn } from "../casePosition";

export const OWN_CLAIM_STEP = "defendant:considering-defendants-claim";
export const ISSUE_DEADLINE = "deadline:issue-defendants-claim-20-days";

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
    /** What the screen shows: the rule's own words, quoted, then the counted statement when the day is counted. */
    words: string;
    /** The rule the words quote: shown with its source name, pinpoint and checked date, never as a bare link. */
    rule: RuleCitation;
    /** The stage's limit, for the pages that list deadlines (stepDeadlines.ts counts it from those pages' days, Part 3.7). */
    limit: StageDeadline;
    /** Its "Counted from" line, by the one builder (stepDeadlines.ts). */
    countedFrom: CountedFrom | null;
    /** The one count of the own claim's deadline (site owner, 31 Dec 2026): the Overview, Case file and Timeline list this one. */
    counted: CountedEntry | null;
  };
  /** What the plaintiff pays to answer it: the defence fee, beside the rule that their answer is a defence (r. 10.03). */
  answerFee: { fee: Fee; form: string; rule: RuleCitation } | null;
  /** The card's service lines, then its proof of service line. */
  serving: string[];
  /** What the step card above it on the page already shows (practicalKeys): the own claim's card leaves it out. */
  leaveOut: string[];
};

/** The plaintiff's step on being served with a defendant's claim: its form and fee are what answering the own claim takes. */
const ANSWER_TO_OWN_CLAIM_STEP = "plaintiff:served-with-defendants-claim";

/** `caseDays`: the case's days as the deadline lists hold them (stepDeadlines.caseDateAnswers, the one place that adds the
 *  step page's days to the case file's). Given, the own claim's 20 days are counted from them, so the Overview, case file page
 *  and Timeline show the day this function counts, never a recount of their own (site owner, 31 Dec 2026). Without them (the
 *  results card, which holds the case file alone), the case file's confirmed days. */
export function ownClaimStep(record: CaseFile | null | undefined, today: string, shownStepId: string | null = null, city = "", caseDays?: Record<string, string>): OwnClaimView | null {
  if (!record || ownClaimOf(record) !== "yes" || shownStepId === OWN_CLAIM_STEP) return null;
  const stage = findStage(OWN_CLAIM_STEP);
  const deadline = (stage?.deadlines as readonly StageDeadline[] | undefined)?.find((item) => item.id === ISSUE_DEADLINE);
  const card = practicalFor(OWN_CLAIM_STEP, "small-claims", "", true, "", "", { sideKnown: true, today });
  // What the plaintiff files to answer the defendant's claim, and its fee: the plaintiff's own step (practicalFor), never picked by id here.
  const answer = practicalFor(ANSWER_TO_OWN_CLAIM_STEP, "small-claims", "", false, "", "", { sideKnown: true, today });
  if (!stage || !deadline || !card) return null;
  const answers = caseDays ?? withCaseFileDates({}, record, fullDayIn);
  const counted = countedDeadlinesOf([deadline], caseDatesFrom(answers), "ownClaimStep", today)[0];
  // Its "Counted from" line by the one builder (site owner, 31 Dec 2026): the day the defence was filed, in the map's words.
  const countedFrom = counted ? withDeadlineLines([counted], [deadline], answers, () => null)[0]?.countedFrom ?? null : null;
  const date = counted?.date ?? null;
  const passed = Boolean(date && limitPassedState({ date, statutory: counted?.statutory }, today).passed);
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
      words: [`“${deadline.rule.quote}”`, counted?.statement ?? ""].filter(Boolean).join(" "),
      rule: deadline.rule,
      limit: deadline,
      countedFrom,
      counted: counted ?? null,
    },
    answerFee: answer?.fees[0] && answer.forms[0] ? { fee: answer.fees[0], form: answer.forms[0].number, rule: R_10_03_DEFENCE_TO_DEFENDANTS_CLAIM } : null,
    serving: card.serving.map((line) => line.say),
    leaveOut: shownStepId ? [...practicalKeys(practicalFor(shownStepId, "small-claims", city, true, "", "", { sideKnown: true, today }))] : [],
  };
}
