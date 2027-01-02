/**
 * THE STEP'S FORMS AND FEES FOR A SAVED CASE, WITH THE CASE'S OWN INPUTS (D2 part 2, owner's round of 15 Dec 2026).
 *
 * The one owner of a step's forms and fees is nextStepPractical.ts `practicalFor`; what it lists depends on the case: the
 * side (an either-side step's fee for the other side is left out), whether the step's own time has run out (a form and fee
 * used only inside that time are left out), the court office, who is served, the person's words and the notice step. The
 * Forms page worked those inputs out itself; the Case file now prints the fee too, so the inputs are worked out here once
 * and both pages call this. The next-step card (StageAnswerPanel) keeps its own call: it adds the step's deadline and
 * serve-by lines, which only the card shows.
 *
 * States no law and holds no amount: every fee and form comes from practicalFor.
 */
import { knownSideOf } from "@/src/lib/case-system/caseFile/caseFile";
import { practicalFor, withoutDivorceApplication, type PracticalCourt, type PracticalView } from "@/src/lib/content-library/nextStepPractical";
import { userWordsOf } from "@/src/lib/content-library/forms/formsInText";
import { stageAfterTimeRanOut } from "../../builder/_components/StageAnswerPanel";
import { caseDeadlines } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { todayInOntario } from "@/src/lib/case-system/dates";
import { noticeStepForCase } from "@/src/lib/case-system/caseStep";
import { savedCaseNoticesOf } from "@/src/lib/case-system/caseFile/stepDeadlines";
import type { CaseNotices } from "@/src/lib/content-library/nextStepPractical";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { hidesMarriedOnly } from "@/src/lib/case-system/family/marriedOnly";
import { stepOfficeOf } from "@/src/lib/case-system/caseFile/courtCity";
import { servedPartiesOf, type ServedParties } from "@/src/lib/case-system/caseFile/otherParty";
import type { CaseFile } from "@/src/lib/case-system/caseFile/caseFile";
import type { StagePathway } from "@/src/lib/case-system/stage-map/stageMap";

export type CasePractical = {
  /** The step's forms and fees (practicalFor), or null when the case has no court or step. */
  practical: PracticalView | null;
  userWords: string;
  city: string;
  noticeStepId: string;
  /** The notices the case file's checked facts give (nextStepPractical.ts noticesOfFacts, item B2). */
  notices: CaseNotices;
  caseFile: CaseFile;
  notMarried: boolean;
  sideKnown: boolean;
  timeRanOut: boolean;
  office: { city: string; belongs: boolean; willFile: boolean };
  courtCity: string;
  served: ServedParties | null;
};

export function casePracticalOf(input: { master: unknown; courtPath: StagePathway | null; stepId: string | null | undefined; city: string; responding: boolean }): CasePractical {
  const { master, courtPath, stepId, city, responding } = input;
  const userWords = userWordsOf((((master ?? {}) as Record<string, unknown>).intakeData) as never);
  // With the case's notices and notice step, as the Overview card passes them (review 2026-10-13: without them the Forms tab
  // showed the forms, fee notes and service lines for every kind of case on the step). The one owner: nextStepPractical.ts noticesOfFacts.
  const notices = savedCaseNoticesOf(master, courtPath);
  const noticeStepId = noticeStepForCase(master as never, courtPath) ?? "";
  // Never married, as the person recorded it (the Family card): no Form 8A (B4; the same rule as the Overview card).
  const caseFile = caseFileOfMaster(master, courtPath);
  const notMarried = hidesMarriedOnly(caseFile);
  // The person's side, as the case file holds it (side.ts, the one owner's order): an either-side step leaves out the other
  // side's own form and fee (onlyFor, feesOnlyFor; site owner, 30 Nov 2026). Not the start answer alone (6 Dec 2026, row 90).
  const sideKnown = knownSideOf(caseFile) !== null;
  // The same time-ran-out the Overview's card works out (its deadlines, counted from the case's own dates), so the forms and fee
  // agree with the card (round 20, fact "form" / "fee").
  const timeRanOut = Boolean(
    stepId && stageAfterTimeRanOut(stepId, caseDeadlines(master, courtPath, stepId).map((entry) => ({ id: entry.id, date: entry.date, statement: entry.what, statutory: entry.statutory })), todayInOntario()),
  );
  // Small Claims: the step's court office (caseFile/courtCity.ts stepOfficeOf, the owner the case page's card uses too) picks the
  // filing portal and the offices listed (round of 10 Dec 2026, Part 3.4).
  const office = stepId ? stepOfficeOf(caseFile, stepId) : { city: "", belongs: false, willFile: false };
  const courtCity = office.city;
  // Who the papers are served on, so only the ways to serve them are shown (Part 3.3; the Overview's card does the same).
  const served = servedPartiesOf(caseFile);
  const practical = withoutDivorceApplication(
    courtPath && stepId ? practicalFor(stepId, courtPath as PracticalCourt, city, responding, userWords, noticeStepId, { sideKnown, timeRanOut, courtCity, served, notices }) : null,
    notMarried,
  );
  return { practical, userWords, city, noticeStepId, notices, caseFile, notMarried, sideKnown, timeRanOut, office, courtCity, served };
}
