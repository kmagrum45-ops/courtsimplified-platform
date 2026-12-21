/**
 * WHERE THE CASE IS, WHO THE PERSON IS IN IT, WHAT IS FILED: WORDS, NEVER CODES (26 Oct re-test, item 2).
 *
 * Checks, as properties, through the one place each screen gets these words (copy/caseWords.ts) and
 * the review's entries (intakeReview.ts):
 *   - every stage the site stores reads as words, never its code ("responding", "starting case");
 *   - every document a person can record reads as its form's name, never the code
 *     ("application", "answer");
 *   - a family case already going shows the person's own start answer ("I started this case
 *     (applicant)"), never "you started, or plan to start";
 *   - a filed Plaintiff's Claim has ONE label on the overview, the form and the review, and it says
 *     filed, never served (service is its own answer; Chrome check of #541, 2 Nov);
 *   - the review's "Case stage" for someone served, and Small Claims' role, show words, not codes;
 *   - "What to confirm next" never asks "Has anything already been filed?" or about court dates once
 *     the stage says where the case is, a case already going included (case 16's saved conference);
 *     the overview gets that from the one rule in answeredQuestions.ts.
 *
 * Failure it exists to catch: "Current stage: responding", "Documents already recorded:
 * application, answer", "Role: plaintiff" in a text box, "Case stage: responding" in the review.
 */
import { sideLabelOf } from "../../src/lib/case-system/caseFile/side";
import { caseCheckedWords, documentInWords, REVIEW_NOTHING_FOUND, roleInWords, stageInWords } from "../../src/lib/case-system/copy/caseWords";
import { reviewEntries } from "../../src/lib/case-system/intakeReview";
import { situationAnswers, situationFromRaw } from "../../src/lib/case-system/situation/situation";
import { FAMILY_FILED_OPTIONS, CIVIL_DOCUMENT_OPTIONS, SMALL_CLAIMS_FILED_OPTIONS } from "../../app/builder/_components/guidedFields";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
// The one asker (caseFile/heldAnswer.ts missingWords; withoutStageAnswered was deleted with it, 23 Nov 2026), same rule.
import { missingWords } from "../../src/lib/case-system/caseFile/heldAnswer";
const withoutStageAnswered = (questions: string[], caseStage: string | null, stepWords?: string | null) => missingWords(null, questions, { caseStage, stepWords });
import fs from "node:fs";
import path from "node:path";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000026";

const STAGES = ["starting-case", "responding", "already-started", "conference", "motion", "trial", "enforcement", "urgent", "not-sure"];
const coded = STAGES.filter((stage) => { const words = stageInWords(stage); return words === stage || words === stage.replace(/-/g, " ") || /^[a-z]/.test(words); });
check("every stored stage reads as words, never its code", coded.length === 0, coded.map((stage) => `${stage} -> ${stageInWords(stage)}`).join("; "));

const documents = [...FAMILY_FILED_OPTIONS, ...CIVIL_DOCUMENT_OPTIONS].map((option) => option.value).filter((value) => value !== "nothing");
const codedDocs = documents.filter((code) => { const words = documentInWords(code); return words === code || words === code.replace(/-/g, " ") || /^[a-z]/.test(words); });
check("every document a person can record reads as its form's name", codedDocs.length === 0, codedDocs.map((code) => `${code} -> ${documentInWords(code)}`).join("; "));
check("'application' and 'answer' by name", !/^application$|^answer$/.test(documentInWords("application")) && !/^answer$/.test(documentInWords("answer")), `${documentInWords("application")} | ${documentInWords("answer")}`);

const going = situationAnswers("family", situationFromRaw({ where: "going", started: "me", court: "family", stage: "not-sure" }));
check("a family case already going shows the side in the one function's words, the same as the start answers carry", going.roleWords === sideLabelOf("bringing", "family") && roleInWords("bringing", "family") === sideLabelOf("bringing", "family"), `${going.roleWords} | ${roleInWords("bringing", "family")}`);
check("the side in words carries the court's own names (Family: applicant and respondent); unknown is empty", roleInWords("bringing", "family").includes("(applicant)") && roleInWords("responding", "family").includes("(respondent)") && roleInWords(null, "family") === "");
check("a Civil or Small Claims person is a plaintiff or a defendant, never the Family words (disagreement 14 of the side list)", roleInWords("bringing", "civil").includes("(plaintiff)") && roleInWords("responding", "civil").includes("(defendant)") && roleInWords("responding", "small-claims").includes("(defendant)") && !/applicant|respondent/i.test(roleInWords("responding", "civil")));

const checkpoint = (court: "family" | "civil" | "small-claims", sections: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: ID, courtPath: court, revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } }) as Checkpoint;
const served = reviewEntries(checkpoint("family", { situation: { record: { where: "served", papers: "family-8", receivedOn: "unknown", court: "family", stage: "just-served" } } }));
const stage = served.find((entry) => entry.field === "caseStage");
const stageShown = stage ? (stage.choices?.find((choice) => choice.value === stage.value)?.label ?? String(stage.value)) : "";
check("the review's case stage for someone served is words", Boolean(stage) && stageShown !== "responding" && /^[A-Z]/.test(stageShown), stageShown || "(no entry)");
const scRole = reviewEntries(checkpoint("small-claims", { "small-claims": { input: { yourRole: "plaintiff", facts: "Synthetic story." } } })).find((entry) => entry.field === "yourRole");
const roleShown = scRole ? (scRole.choices?.find((choice) => choice.value === scRole.value)?.label ?? String(scRole.value)) : "";
check("Small Claims' role in the review is the form's words, not a code in a box", Boolean(scRole) && roleShown === sideLabelOf("bringing", "small-claims"), roleShown || "(no entry)");

const GENERIC = ["Has anything already been filed?", "Are there court dates, limitation dates, or urgent deadlines?", "Has the defendant filed a Defence?"];
for (const [stage, step] of [["conference", "Case conference scheduled"], ["already-started", null], ["trial", null], ["motion", null], ["responding", null], ["starting-case", null], [null, "Case conference scheduled"]] as const) {
  const left = withoutStageAnswered(GENERIC, stage, step);
  check(`a known stage (${stage ?? "none"}${step ? `, step "${step}"` : ""}) answers the filed and court-date questions`, !left.some((question) => /^Has anything already been|^Are there court dates/.test(question)) && left.includes("Has the defendant filed a Defence?"), left.join(" | "));
}
for (const stage of ["not-sure", "urgent", null] as const) check(`"${stage ?? "no stage"}" does not: the questions stay`, withoutStageAnswered(GENERIC, stage).length === GENERIC.length);
const overview = fs.readFileSync(path.join(path.resolve(import.meta.dirname, "..", ".."), "app/builder/_components/IntelligenceOverviewPanel.tsx"), "utf8");
check("the overview uses the one rule, with the step's words", /missingWords\(caseFile, candidateQuestions, \{ filing: filingFacts, caseStage, stepWords: stageWords,/.test(overview) && !/STAGE_ANSWERS/.test(overview));

// "plaintiffs-claim" records only that the claim was filed ("Has a Plaintiff's Claim already been filed?",
// guidedIntakeToSmallClaimsInput.ts mapFiledDocuments); service is its own answer. Chrome check of #541
// (2 Nov): the overview said "Plaintiff's Claim filed and served" after service was answered "No".
// One label for it, the same on the overview, the form's checkbox and the review's choices.
{
  const overviewWords = documentInWords("plaintiffs-claim");
  const formWords = SMALL_CLAIMS_FILED_OPTIONS.find((option) => option.value === "plaintiffs-claim")?.label ?? "";
  const scReview = reviewEntries(checkpoint("small-claims", { "small-claims": { input: { filedDocuments: ["plaintiffs-claim"], facts: "Synthetic story." } } })).find((entry) => entry.field === "filedDocuments");
  const reviewWords = scReview?.choices?.find((choice) => choice.value === "plaintiffs-claim")?.label ?? "";
  for (const [where, words] of [["the overview", overviewWords], ["the Small Claims form's checkbox", formWords], ["the review's choices", reviewWords]] as const) {
    check(`${where} names the Plaintiff's Claim as filed, never as served (service is its own answer)`, /Plaintiff.s Claim/.test(words) && /filed/.test(words) && !/serv/i.test(words), words || "(none)");
  }
  check("the overview, the form and the review show the one same label for a filed Plaintiff's Claim", Boolean(overviewWords) && overviewWords === formWords && formWords === reviewWords, `${overviewWords} | ${formWords} | ${reviewWords}`);
}

// "Check my case file" says what it read (owner's round of 18 Dec 2026, E8; BIG TEST 1, item 3: "Checked: 9 documents, 14 dates,
// 25 Form 7A boxes…"): counts with their own words, singular and plural, none said as none, each form's boxes by form. It said
// only "Nothing to check right now".
{
  const cases: Array<[Parameters<typeof caseCheckedWords>[0], string]> = [
    [{ documents: 9, exhibits: 9, dates: 14, facts: 11, forms: [{ number: "7A", boxes: 25 }] }, "Checked: 9 documents, 9 exhibits, 14 dates, 11 facts, 25 Form 7A boxes."],
    [{ documents: 1, exhibits: 1, dates: 1, facts: 1, forms: [{ number: "9A", boxes: 1 }] }, "Checked: 1 document, 1 exhibit, 1 date, 1 fact, 1 Form 9A box."],
    [{ documents: 0, exhibits: 0, dates: 0, facts: 0, forms: [] }, "Checked: 0 documents, 0 exhibits, 0 dates, 0 facts."],
  ];
  for (const [checked, expected] of cases) {
    const words = caseCheckedWords(checked);
    check(`what the check read: ${expected}`, words === expected, words);
  }
  const root = path.resolve(import.meta.dirname, "..", "..");
  const panel = fs.readFileSync(path.join(root, "app/builder/_components/CaseReviewPanel.tsx"), "utf8");
  const formsTab = fs.readFileSync(path.join(root, "app/forms/FormsWorkspace.tsx"), "utf8");
  const casePage = fs.readFileSync(path.join(root, "app/cases/[id]/page.tsx"), "utf8");
  // Every page draws the check with the one list (CaseCheckList.tsx, 21 Dec 2026), which words what was read and nothing found.
  const list = fs.readFileSync(path.join(root, "app/_components/CaseCheckList.tsx"), "utf8");
  check("the one list shows what was read and the nothing-found line from the shared words (E8, item 3)", /caseCheckedWords\(check\.checked\)/.test(list) && /REVIEW_NOTHING_FOUND/.test(list));
  check("the case-file check, the Forms tab and Things to sort out draw the one list, never their own words (E8, item 3)", [panel, formsTab, casePage].every((code) => /<CaseCheckList /.test(code) && !/caseCheckedWords\(/.test(code)) && !/Nothing to check right now|flagged for you to check|needs sorting out right now/.test(panel + formsTab + casePage));
  check("the nothing-found line says what was looked for, not that there is nothing to check", /missing, unclear or mismatched/.test(REVIEW_NOTHING_FOUND));
}

console.log(failures ? `\n${failures} failure(s)` : "\nall passed");
process.exitCode = failures ? 1 : 0;
