/**
 * EVERY CONFERENCE STAGE, CARRIED EXACTLY (conference audit, 2026-10-26).
 *
 * Checks, as properties, for every conference step in all three areas (family case, settlement and
 * trial management conference; civil mediation, case management and pre-trial; Small Claims
 * settlement and trial management conference):
 *   - picked at the start, the step is carried by its own title everywhere that says where the case
 *     is: the Civil and Family intake forms' "Case stage" box (the old Small Claims form,
 *     SmallClaimsIntake.tsx, was removed 2 Dec 2026), the case pages and dashboard (caseStageWords), the
 *     case's step (caseStepFor) and the facts the chat reads (caseFactsText). Never a generic
 *     "conference", never "Starting a new case";
 *   - a respondent who was served is asked what has happened since, and their answer is the
 *     step (case 16 as a respondent: a family case conference on November 16);
 *   - a conference date keeps which conference it is, is shown under that name, and answers only
 *     that conference's date question;
 *   - the site owner's decisions ("show less rather than invent"): no "after the case conference
 *     comes a settlement conference"; no documents-to-bring list for a family case conference or
 *     trial management conference; civil case management shows its name and a rule link only;
 *     no form named for the civil pre-trial brief; no deadline or form for the Small Claims trial
 *     management conference.
 *
 * Failure it exists to catch: a conference collapsing to "conference" (or to "Starting a new case")
 * after the person named it, a served respondent never asked, a trial management conference's day
 * answering the case conference question, and wording returning that the rules do not support.
 */
import fs from "node:fs";
import path from "node:path";
import { ALL_STAGES, findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { STAGE_MOVES, FINAL_STEPS } from "../../src/lib/case-system/stage-map/stageSequence";
import { stageRulesText } from "../../src/lib/content-library/stageRules";
import { practicalFor } from "../../src/lib/content-library/nextStepPractical";
import {
  JUST_SERVED,
  nextSituationQuestion,
  situationAnswers,
  situationFromRaw,
  situationSection,
  stageChoices,
  stageWords,
  stepFromSituation,
  type Situation,
} from "../../src/lib/case-system/situation/situation";
import { caseStageWords, caseStepFor } from "../../src/lib/case-system/caseStep";
import { caseFactsText, readCaseRecord } from "../../src/lib/case-system/caseRecord";
import { caseFileOf, conferenceKind, withCaseFileDates } from "../../src/lib/case-system/caseFile/caseFile";
// The one asker (caseFile/heldAnswer.ts, 23 Nov 2026): caseFile.ts's alreadyAsked, nextQuestion, askable, notAsked and
// chatQuestionToAsk were deleted with it; the checks below read the same decisions under their old names, unchanged.
import { chatQuestionFor as chatQuestionToAsk, isHeld as alreadyAsked, missingQuestions } from "../../src/lib/case-system/caseFile/heldAnswer";
import { slotStatus as statusOfSlot } from "../../src/lib/case-system/caseFile/factStatus";
const notAsked = (slot: Parameters<typeof statusOfSlot>[0]) => ["ask", "offer"].includes(statusOfSlot(slot));
const nextQuestion = (file: Parameters<typeof missingQuestions>[0], candidates: readonly string[], options: { surface?: string } = {}) => missingQuestions(file, candidates, options.surface)[0] ?? null;
const askable = (file: Parameters<typeof missingQuestions>[0], candidates: readonly string[], surface?: string) => missingQuestions(file, candidates, surface);
void chatQuestionToAsk; void alreadyAsked; void notAsked; void nextQuestion; void askable;

import { stageRecordedFromAnswers } from "../../app/builder/_components/stageFromAnswers";
import { fullDayIn } from "../../src/lib/case-system/casePosition";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ROOT = path.resolve(import.meta.dirname, "..", "..");
const ID = "00000000-0000-4000-8000-000000000016";
type Court = "family" | "civil" | "small-claims";

const CONFERENCES: { court: Court; step: string }[] = [
  { court: "family", step: "family:both:case-conference-scheduled" },
  { court: "family", step: "family:both:settlement-conference-scheduled" },
  { court: "family", step: "family:both:trial-management-conference-scheduled" },
  { court: "civil", step: "civil:both:mandatory-mediation" },
  { court: "civil", step: "civil:both:case-management" },
  { court: "civil", step: "civil:both:pretrial-scheduled" },
  { court: "small-claims", step: "plaintiff:awaiting-settlement-conference" },
  { court: "small-claims", step: "defendant:awaiting-settlement-conference" },
  { court: "small-claims", step: "both:missed-settlement-conference" },
  { court: "small-claims", step: "both:trial-management-conference" },
];

const checkpoint = (court: Court, situation: Situation): Checkpoint => ({ version: 1, flowId: ID, courtPath: court, revision: ID, sections: { story: { text: "Synthetic story." }, ...situationSection(situation) } }) as Checkpoint;
const masterOf = (court: Court, situation: Situation, extra: Record<string, unknown> = {}) => ({ courtPath: court, intakeCheckpoint: checkpoint(court, situation), ...extra });
const stepTitle = (id: string) => findStage(id)?.title;

// 1. Each conference step, picked at the start (a case already going, on the side the step is for).
for (const { court, step } of CONFERENCES) {
  const stage = findStage(step);
  if (!stage) { check(`${step}: is on the map`, false); continue; }
  const started = /^(?:[a-z-]+:)?(?:defendant|respondent):/.test(step) ? "them" : "me";
  const situation = situationFromRaw({ where: "going", started, court, stage: step });
  const answers = situationAnswers(court, situation);
  const words = stageWords(answers);
  check(`${court} / ${stage.title}: the start answers keep the step`, stepFromSituation(situation, court) === step, `got ${stepFromSituation(situation, court)}`);
  check(`${court} / ${stage.title}: the "Case stage" box says the step by its own title`, words === stage.title, `got ${words}`);
  const master = masterOf(court, situation);
  check(`${court} / ${stage.title}: the case pages and dashboard say it by its title`, caseStageWords(master, court) === stage.title, `got ${caseStageWords(master, court)}`);
  check(`${court} / ${stage.title}: it is the case's step`, caseStepFor(master, court, started === "them", { requireConfirmedStage: true }) === step);
  const facts = caseFactsText(readCaseRecord(master, court), { stepTitle });
  check(`${court} / ${stage.title}: the chat's case facts name the step`, facts.includes(`Their exact step: ${stage.title}`), facts);
}

// 2. No "Case stage" wording collapses: every stage word for a picked step is the step's title.
const generic = CONFERENCES.filter(({ court, step }) => {
  const started = /^(?:[a-z-]+:)?(?:defendant|respondent):/.test(step) ? "them" : "me";
  const words = stageWords(situationAnswers(court, situationFromRaw({ where: "going", started, court, stage: step })));
  return !words || /^(?:conference|Conference stage|Starting a new case)$/i.test(words);
});
check("no picked conference step reads as a generic \"conference\" or \"Starting a new case\"", generic.length === 0, generic.map((entry) => entry.step).join(", "));
for (const name of ["FamilyIntake", "CivilIntake"]) {
  const text = fs.readFileSync(path.join(ROOT, "app/builder/_components", `${name}.tsx`), "utf8");
  // Read from the file: the box's wording comes from the one function, never its own list of stages.
  check(`${name}: the "Case stage" box uses the one stage wording`, /\bstageWords\(/.test(text) && !/"Starting a new case"/.test(text));
}

// 3. Case 16 as a respondent: served with a family application, a case conference set since.
const served = situationFromRaw({ where: "served", papers: "family-8", receivedOn: "2026-09-01", court: "family", courtFrom: "papers" });
check("case 16 (respondent): what has happened since service is asked", nextSituationQuestion(served, null) === "stage", `asked ${nextSituationQuestion(served, null)}`);
check("case 16 (respondent): every family conference is offered", ["family:both:case-conference-scheduled", "family:both:settlement-conference-scheduled", "family:both:trial-management-conference-scheduled"].every((id) => stageChoices(served).some((step) => step.id === id)));
const case16 = situationFromRaw({ ...served, stage: "family:both:case-conference-scheduled" });
check("case 16 (respondent): the answer is kept", case16.stage === "family:both:case-conference-scheduled" && nextSituationQuestion(case16, null) !== "stage");
const case16Master = masterOf("family", case16, { position: { dateAnswers: { "case-date-case-conference-date": "2026-11-16" } } });
check("case 16 (respondent): the case is at the case conference", caseStepFor(case16Master, "family", true) === "family:both:case-conference-scheduled" && caseStageWords(case16Master, "family") === "Case conference scheduled", `${caseStepFor(case16Master, "family", true)} / ${caseStageWords(case16Master, "family")}`);
check("case 16 (respondent): still on the responding side", situationAnswers("family", case16).role === "respondent");
const case16File = caseFileOf(checkpoint("family", case16), case16Master);
check("case 16 (respondent): the case file holds the step as the stage", case16File.stage.value === "family:both:case-conference-scheduled", String(case16File.stage.value));
check("case 16 (respondent): the date is the case conference's, November 16", conferenceKind(case16File.conferenceDate) === "Case conference" && case16File.conferenceDate.value === "2026-11-16", `${conferenceKind(case16File.conferenceDate)} ${case16File.conferenceDate.value}`);
const justServed = situationFromRaw({ ...served, stage: JUST_SERVED });
check("served, nothing else yet: kept, and the side's first step stands", justServed.stage === JUST_SERVED && nextSituationQuestion(justServed, null) !== "stage" && stepFromSituation(justServed, "family") === null && situationAnswers("family", justServed).caseStage === "responding");
check("\"just served\" is only an answer for someone served", situationFromRaw({ where: "going", started: "me", court: "family", stage: JUST_SERVED }).stage === undefined);

// 4. A conference date keeps its kind, and answers only its own conference's question.
const DATES: { id: string; kind: string; court: Court }[] = [
  { id: "case-date-case-conference-date", kind: "Case conference", court: "family" },
  { id: "case-date-family-settlement-conference-date", kind: "Settlement conference", court: "family" },
  { id: "case-date-trial-management-conference-date", kind: "Trial management conference", court: "family" },
  { id: "case-date-pre-trial-conference-date", kind: "Pre-trial conference", court: "civil" },
  { id: "sc-date-settlement-conference", kind: "Settlement conference", court: "small-claims" },
];
for (const { id, kind, court } of DATES) {
  const file = caseFileOf(checkpoint(court, {}), { courtPath: court, position: { dateAnswers: { [id]: "2026-11-16" } } });
  check(`${id}: the date is the conference date, named "${kind}"`, file.conferenceDate.value === "2026-11-16" && conferenceKind(file.conferenceDate) === kind, `${file.conferenceDate.value} ${conferenceKind(file.conferenceDate)}`);
  const placed = withCaseFileDates({}, file, fullDayIn);
  const others = DATES.filter((other) => other.kind !== kind && placed[other.id]).map((other) => other.id);
  check(`${id}: the day answers no other conference's question`, others.length === 0, others.join(", "));
}
// Family's "Next court date", answered with a conference (case 16's story): the conference date, by its kind.
const withNext = (words: string) => caseFileOf({ ...checkpoint("family", {}), sections: { story: { text: "Synthetic story." }, family: { upcomingCourtDate: words } } } as Checkpoint, { courtPath: "family" });
const nextConference = withNext("Case conference on November 16, 2026");
check("a next court date that names a conference is the conference date, by its kind", nextConference.conferenceDate.state === "answered" && conferenceKind(nextConference.conferenceDate) === "Case conference" && nextConference.courtDate.state === "not-asked", `${nextConference.conferenceDate.state} ${conferenceKind(nextConference.conferenceDate)} / court date ${nextConference.courtDate.state}`);
check("its day answers the case conference question", withCaseFileDates({}, nextConference, fullDayIn)["case-date-case-conference-date"] === "2026-11-16");
const nextTrial = withNext("Trial on March 3, 2027");
check("a next court date that is no conference stays the court date", nextTrial.courtDate.state === "answered" && nextTrial.conferenceDate.state === "not-asked");
const setAtConference = withNext("Trial on March 3, 2027, set at the settlement conference");
check("a court date that only mentions a conference stays the court date", setAtConference.courtDate.state === "answered" && setAtConference.conferenceDate.state === "not-asked", `court ${setAtConference.courtDate.state} / conference ${setAtConference.conferenceDate.state}`);
check("a next court date is asked once, whichever slot it answers", ["Case conference on November 16, 2026", "Trial on March 3, 2027"].every((words) => alreadyAsked(withNext(words), "upcomingCourtDate")));
const unnamed = withCaseFileDates({}, withNext("Conference on November 16, 2026"), fullDayIn);
check("a family conference of no named kind never answers the Small Claims question", !unnamed["sc-date-settlement-conference"], JSON.stringify(unnamed));

// A stage confirmed after the start answers wins over the step picked there.
const laterTrial = masterOf("family", situationFromRaw({ where: "going", started: "me", court: "family", stage: "family:both:case-conference-scheduled" }), { position: { confirmedStage: "trial" } });
check("a stage confirmed later wins over the step picked at the start", caseStageWords(laterTrial, "family") !== "Case conference scheduled" && caseStepFor(laterTrial, "family", false) !== "family:both:case-conference-scheduled" && !caseFactsText(readCaseRecord(laterTrial, "family"), { stepTitle }).includes("Case conference scheduled"), `${caseStageWords(laterTrial, "family")} / ${caseStepFor(laterTrial, "family", false)}`);
// A respondent's picked step is the stage the answers record (the stage card and the panel agree).
const recorded = stageRecordedFromAnswers("family", null, "not-sure", case16);
check("case 16 (respondent): the stage the answers record is the conference, not just \"responding\"", recorded?.stage === "conference", JSON.stringify(recorded));
// The case page: the panel and its one lines function (caseFile/caseFilePanelLines.ts, review of 28 Dec 2026), read as one.
const panel = fs.readFileSync(path.join(ROOT, "app/cases/_components/CaseFilePanel.tsx"), "utf8") + fs.readFileSync(path.join(ROOT, "src/lib/case-system/caseFile/caseFilePanelLines.ts"), "utf8");
check("\"What we have so far\" names the conference a date is for", /=== "conferenceDate" \? conferenceKind\(/.test(panel));

// 5. The site owner's decisions (2026-10-25: show less rather than invent).
const familyMove = STAGE_MOVES.find((move) => move.from === "family:both:case-conference-scheduled" && move.to === "family:both:settlement-conference-scheduled");
check("no order is stated between the family case conference and a settlement conference", Boolean(familyMove) && !/after the case conference comes/i.test(familyMove!.when) && /may come later/i.test(familyMove!.when), familyMove?.when);
for (const id of ["family:both:case-conference-scheduled", "family:both:trial-management-conference-scheduled"]) {
  const stage = findStage(id)!;
  const words = stage.deadlines.map((deadline) => `${deadline.what} ${deadline.qualifier ?? ""}`).join(" ");
  check(`${stage.title}: no documents-to-bring list`, !/\bbring\b[^.]{0,40}\bto the conference\b/i.test(words));
}
// A step shown by name and link only (no checked block yet) shows no rule's words, no deadline and
// no form; once its block is drafted, checked and published, the marker comes off and these hold
// trivially. Civil case management (r. 77) is the step the owner decided this for.
const management = findStage("civil:both:case-management");
check("civil case management (r. 77) is a step, with its rule", Boolean(management) && management!.rules.some((rule) => /^r\. 77\./.test(rule.pinpoint)));
for (const stage of ALL_STAGES.filter((candidate) => candidate.rulesLinkOnly)) {
  const shown = stageRulesText(stage).rules ?? "";
  check(`${stage.title}: name and link only, no rule's words`, Boolean(shown) && !shown.includes("“"), shown);
  check(`${stage.title}: no deadline and no form while link only`, stage.deadlines.length === 0 && practicalFor(stage.id, (stage.pathway ?? "small-claims") as never) === null);
}
const whatNext = fs.readFileSync(path.join(ROOT, "app/_components/WhatComesNext.tsx"), "utf8");
check("\"What can happen next\" shows a link-only step's rules without their words", /linkOnly=\{Boolean\(findStage\(stepId\)\?\.rulesLinkOnly\)\}/.test(whatNext));
check("civil case management: its next steps are on the map, or said to be not covered yet", STAGE_MOVES.some((move) => move.from === "civil:both:case-management") || FINAL_STEPS.some((entry) => entry.stage === "civil:both:case-management" && /not covered yet/.test(entry.why)));
const brief = findStage("civil:both:pretrial-scheduled")?.deadlines.find((deadline) => deadline.id === "deadline:civil:pretrial-brief-5-days");
// No form is named for the brief: r. 50.04 names none. The "check the notice or the court's order" sentence was deleted
// by approved change 38 (2026-11-21), because the rule says nothing about a form or where to find one.
check("civil pre-trial brief: no form named for it, and no unsupported pointer to one", Boolean(brief) && !/brief[^.]*\(Form \d/i.test(brief!.what) && !/\(Form \d/i.test(brief!.qualifier?.match(/[^.]*\bbrief\b[^.]*\./g)?.join(" ") ?? "") && !/check the notice of the pre-trial conference or the court's order/.test(brief!.qualifier ?? ""));
const scTmc = findStage("both:trial-management-conference");
check("Small Claims trial management conference: a step, and any deadline it gets carries its rule", Boolean(scTmc) && scTmc!.deadlines.every((deadline) => Boolean(deadline.rule?.quote)));

console.log(failures ? `\n${failures} failure(s)` : "\nall passed");
process.exitCode = failures ? 1 : 0;
