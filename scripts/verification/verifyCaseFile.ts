/**
 * THE CASE FILE: EVERY FACT ASKED ONCE (caseFile.ts, Jason 2026-10-24).
 *
 * Checks, as properties rather than today's values:
 *   - each place an answer is kept today fills the same slot (the situation answers, the
 *     civil and Family forms, the Small Claims guided answers, the review's answers, the
 *     Family triage, the saved position), with its source and as the person's own;
 *   - "not sure" (the review's "I don't know yet", a skip, an "I don't know" typed, the day
 *     not known) is kept as unsure and counts as asked; a real answer is never covered by it;
 *   - nextQuestion never returns a question whose fact the file holds, answered or unsure, in any
 *     area, and has no "offered once more at the end" (site owner, 31 Oct);
 *   - amounts are kept as numbers;
 *   - a day given anywhere is the step page's answer for the same moment, and never frozen
 *     into the saved position;
 *   - the Family triage skips what another question answered.
 *
 * Failure it exists to catch: the same fact asked on two screens because each screen
 * decided on its own (Jason's walkthrough findings 1-3 and the 22 repeats the ask-once
 * gate found on 2026-10-23).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { claimKindOf } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFileKindWords } from "../../src/lib/case-system/caseFile/storyLines";
import { slotText, type SlotFact, slotsOfQuestion, caseFileOf, withCaseFileDates, withoutCaseFileDates, withUnsure, isUnsureAnswer, CASE_FILE_SECTION } from "../../src/lib/case-system/caseFile/caseFile";
// The one asker (caseFile/heldAnswer.ts, 23 Nov 2026): caseFile.ts's alreadyAsked, nextQuestion, askable, notAsked and
// chatQuestionToAsk were deleted with it; the checks below read the same decisions under their old names, unchanged.
import { chatQuestionFor as chatQuestionToAsk, isHeld as alreadyAsked, missingQuestions } from "../../src/lib/case-system/caseFile/heldAnswer";
import { slotStatus as statusOfSlot } from "../../src/lib/case-system/caseFile/factStatus";
const notAsked = (slot: Parameters<typeof statusOfSlot>[0]) => ["ask", "offer"].includes(statusOfSlot(slot));
const nextQuestion = (file: Parameters<typeof missingQuestions>[0], candidates: readonly string[], options: { surface?: string } = {}) => missingQuestions(file, candidates, options.surface)[0] ?? null;
const askable = (file: Parameters<typeof missingQuestions>[0], candidates: readonly string[], surface?: string) => missingQuestions(file, candidates, surface);
void chatQuestionToAsk; void alreadyAsked; void notAsked; void nextQuestion; void askable;

import { fullDayIn } from "../../src/lib/case-system/casePosition";
import { notAnsweredYet, remainingEssentialQuestions, reviewBoxState, reviewEntries } from "../../src/lib/case-system/intakeReview";
import { dateAnswerCheck } from "../../src/lib/case-system/dates";
import { FAMILY_ISSUE_OPTIONS } from "../../app/builder/_components/guidedFields";
import { situationOf, withSituationDates } from "../../src/lib/case-system/situation/situation";
import { withCaseFileAnswers } from "../../src/lib/case-system/caseFile/triageFromCaseFile";
import { emptyStatusRecord } from "../../src/lib/case-system/family/statusTriage";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { courtOfSavedRow, SAVED_COURT_COLUMNS } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { storyLines } from "../../src/lib/case-system/caseFile/storyLines";
import { stageRowShowsStep } from "../../src/lib/case-system/caseFile/caseFilePanelLines";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000001";
const checkpoint = (courtPath: Checkpoint["courtPath"], sections: Record<string, Record<string, unknown>>): Checkpoint => ({ version: 1, flowId: ID, courtPath, revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } });

// 1. The situation answers fill their slots, as the person's own.
{
  const file = caseFileOf(checkpoint("small-claims", { situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-10-06", court: "small-claims", courtFrom: "papers" } } }));
  check("served: side, court, stage, filed, papers and the day served are held", ["side", "court", "stage", "filed", "papers", "servedDate"].every((fact) => file[fact as SlotFact].state === "answered"));
  check("held facts are the person's own answers", file.servedDate.confirmed && file.servedDate.source?.kind === "answer");
  check("the day served is not asked again by any question for it", ["sc-defendant-claim-received", "sc-date-claim-served", "serviceDetails", "servedDate"].every((id) => alreadyAsked(file, id)));
  check("nor the side or whether anything is filed", ["sc-orient-role", "yourRole", "sc-claim-filed"].every((id) => alreadyAsked(file, id)));
  check("which documents exist is a detail of its own (asked once, where the answers do not list them)", !alreadyAsked(file, "filedDocuments"));
}

// 2. "Not sure" counts as asked, and never covers a real answer.
{
  const unknownDay = caseFileOf(checkpoint("civil", { situation: { record: { where: "served", papers: "not-sure", receivedOn: "unknown", court: "civil", courtFrom: "choice" } } }));
  check("\"I don't know the date\" is kept as unsure", unknownDay.servedDate.state === "unsure" && unknownDay.papers.state === "unsure");
  check("an unsure fact is not asked again", nextQuestion(unknownDay, ["serviceDetails", "otherParty"]) === "otherParty");
  // Site owner, 31 Oct (replaces option 1's "offered once more at the end"): never asked again, at any point.
  check("nor at the end: the gate has no second offer", nextQuestion(unknownDay, ["serviceDetails"]) === null && nextQuestion(unknownDay, ["serviceDetails"], { atEnd: true } as never) === null);
  const review = caseFileOf(checkpoint("small-claims", { builder: { initialUnknowns: ["sc-amount-claimed"] } }));
  check("the review's \"I don't know yet\" is unsure, and asked nowhere else", review.amount.state === "unsure" && alreadyAsked(review, "amountClaimed") && alreadyAsked(review, "amountClaimedText"));
  const skipped = caseFileOf(checkpoint("family", { "form-chat": { skipped: ["childrenInfo"] } }));
  check("a skip in the questions one at a time is unsure", skipped.children.state === "unsure");
  const typed = caseFileOf(checkpoint("small-claims", { guided: { earlierAnswers: [{ questionId: "sc-orient-when-happened", answerText: "I don't know" }] } }));
  check("\"I don't know\" typed is unsure, never a value", typed.whenHappened.state === "unsure" && typed.whenHappened.value === undefined);
  const both = caseFileOf(checkpoint("small-claims", { guided: { earlierAnswers: [{ questionId: "sc-amount-claimed", answerText: "$2,500" }] }, builder: { initialUnknowns: ["sc-amount-claimed"] } }));
  check("an unsure answer never covers a real one", both.amount.state === "answered" && both.amount.value === 2500);
  for (const phrase of ["I don't know", "not sure", "Not sure yet", "idk", "I do not know yet"]) check(`"${phrase}" reads as not sure`, isUnsureAnswer(phrase));
  check("an answer that only mentions not knowing is still an answer", !isUnsureAnswer("I don't know his address, only his phone"));
  const ledger = caseFileOf(checkpoint("family", { [CASE_FILE_SECTION]: withUnsure(undefined, "married-to-other-party") }));
  check("the case file's own record of a \"not sure\" is kept", ledger.married.state === "unsure");
}

// 3. Every area: one answer, never asked by another screen's question for it.
{
  const civil = caseFileOf(checkpoint("civil", { civil: { input: { amountClaimed: "$90,000", otherParty: "Test Motors Ltd.", legalRemedy: "My money back" } } }));
  check("civil: amount as a number", civil.amount.value === 90000);
  check("civil: the other party and what they want are held", civil.otherParty.state === "answered" && civil.wants.state === "answered");
  check("civil: a held fact is not offered by the gate", askable(civil, ["amountClaimed", "otherParty", "legalRemedy", "courtFileNumber"]).join() === "courtFileNumber");
  const family = caseFileOf(checkpoint("family", { family: { childrenInfo: "Lucas (7) and Emma (10)" } }));
  check("Family: the children are held from the form", family.children.state === "answered");
  check("Family: the triage does not ask about children again", withCaseFileAnswers(emptyStatusRecord(), family).caseInvolvesChildren === "yes");
  check("Family: \"No children\" is a no", withCaseFileAnswers(emptyStatusRecord(), caseFileOf(checkpoint("family", { family: { childrenInfo: "No children" } }))).caseInvolvesChildren === "no");
  check("Family: the triage still asks what nothing answered", withCaseFileAnswers(emptyStatusRecord(), caseFileOf(checkpoint("family", {}))).caseInvolvesChildren === "not-yet");
  const sc = caseFileOf(checkpoint("small-claims", { "small-claims": { input: { filedDocuments: ["nothing"], amountClaimed: "" } } }));
  check("Small Claims: the form's untouched \"Nothing filed yet\" is not an answer", sc.filed.state === "not-asked");
}

// 4. A day given anywhere is the step page's answer for that moment, and is not saved over the position.
{
  const file = caseFileOf(checkpoint("small-claims", { guided: { earlierAnswers: [{ questionId: "sc-orient-when-happened", answerText: "It happened on May 12, 2026." }] } }));
  const dates = withCaseFileDates({}, file, fullDayIn);
  check("when it happened: the step page has the day", dates["case-date-act-or-omission"] === "2026-05-12", JSON.stringify(dates));
  check("a day the person gave on the step page wins", withCaseFileDates({ "case-date-act-or-omission": "2026-05-13" }, file, fullDayIn)["case-date-act-or-omission"] === "2026-05-13");
  const noYear = caseFileOf(checkpoint("small-claims", { guided: { earlierAnswers: [{ questionId: "sc-orient-when-happened", answerText: "May 12" }] } }));
  check("a day with no year gives no answer (it is asked, never guessed)", !withCaseFileDates({}, noYear, fullDayIn)["case-date-act-or-omission"]);
  check("the carried day is not frozen into the saved position", Object.keys(withoutCaseFileDates({ "case-date-act-or-omission": "2026-05-12" }, {}, file, fullDayIn)).length === 0);
  check("a day the person saved there is kept", withoutCaseFileDates({ "case-date-act-or-omission": "2026-05-13" }, {}, file, fullDayIn)["case-date-act-or-omission"] === "2026-05-13");
  const served = caseFileOf(checkpoint("family", { situation: { record: { where: "served", papers: "family-8", receivedOn: "2026-10-12", court: "family", courtFrom: "papers" } } }));
  const placed = withCaseFileDates(withSituationDates({}, "family", situationOf(checkpoint("family", { situation: { record: { where: "served", papers: "family-8", receivedOn: "2026-10-12", court: "family", courtFrom: "papers" } } }).sections)), served, fullDayIn);
  check("Family served: the application's service day is the step page's answer (placed by the papers picked)", placed["case-date-served-with-application"] === "2026-10-12", JSON.stringify(placed));
  check("one served day is never copied into another paper's served-date question", !("case-date-served-with-motion-to-change" in placed) && !("sc-date-defendants-claim-served" in placed) && !("sc-date-claim-served" in placed), JSON.stringify(placed));
  // Served, papers not named ("not sure"): the situation places the day on no question, yet the case file holds it, so the
  // court's own served-date question reads it; never asked again (ask-once story sc-served-kitchen-home, 14 Nov: the case
  // page asked "How were the papers served?" with the date, the header already saying "served October 20, 2026").
  for (const [court, id] of [["small-claims", "sc-date-claim-served"], ["civil", "sc-date-claim-served"], ["family", "case-date-served-with-application"]] as const) {
    const sections = { situation: { record: { where: "served", papers: "not-sure", receivedOn: "2026-10-20", court } } };
    const notNamed = withCaseFileDates(withSituationDates({}, court, situationOf(checkpoint(court, sections).sections)), caseFileOf(checkpoint(court, sections)), fullDayIn);
    check(`${court} served, papers not named: the day held is the served-date question's answer`, notNamed[id] === "2026-10-20", JSON.stringify(notNamed));
  }
}

// 6. The independent reviewer's findings (2026-10-24), each held as a property.
{
  const going = checkpoint("small-claims", { situation: { record: { where: "going", started: "them", papers: "not-sure", receivedOn: "unknown", court: "small-claims", courtFrom: "choice", stage: "defendant:noted-in-default" } } });
  check("a step chosen later on the step page wins over the stage given at the start", caseFileOf(going, { position: { stepId: "defendant:defence-filed" } }).stage.value === "defendant:defence-filed");
  const moved = checkpoint("family", { situation: { record: { where: "going", started: "them", papers: "not-sure", receivedOn: "unknown", court: "family", courtFrom: "choice", stage: "defendant:noted-in-default" } } });
  check("a stage that no longer fits the court is not held", caseFileOf(moved).stage.state === "not-asked");
  const civil = caseFileOf(checkpoint("civil", { civil: { input: { caseStage: "not-sure", yourRole: "not-sure", documents: ["not-sure"] } } }));
  check("a form's untouched \"not sure\" is no answer, in civil too", civil.stage.state === "not-asked" && civil.side.state === "not-asked" && civil.filed.state === "not-asked");
  const unconfirmed = caseFileOf(checkpoint("small-claims", { guided: { matchedClaimType: { claimTypeId: "sc-claim-unpaid-debt-services", userConfirmed: false } } }), { position: { claimKind: "sc-claim-breach-of-contract-services" } });
  check("a kind of claim the person chose wins over a match they never confirmed", unconfirmed.claimKind.value === "sc-claim-breach-of-contract-services");
  check("a match the person never confirmed is not their answer", caseFileOf(checkpoint("small-claims", { guided: { matchedClaimType: { claimTypeId: "sc-claim-unpaid-debt-services", userConfirmed: false } } })).claimKind.state === "not-asked");
  check("a defendant-side situation is never held as a kind of claim", caseFileOf(checkpoint("small-claims", {}), { intakeData: { extra: { confirmedClaimTypeId: "sc-defence-served-and-confused", claimTypeUserConfirmed: true } } }).claimKind.state === "not-asked");
  check("\"We don't have any children\" is a no for the triage", withCaseFileAnswers(emptyStatusRecord(), caseFileOf(checkpoint("family", { family: { childrenInfo: "We don't have any children" } }))).caseInvolvesChildren === "no");
  check("a child from another relationship never answers \"a child together\"", withCaseFileAnswers(emptyStatusRecord(), caseFileOf(checkpoint("family", { family: { childrenInfo: "My son, from my first marriage" } }))).haveChildTogether === "not-yet");
  const married = caseFileOf(checkpoint("family", { story: { text: "We were married in Lisbon, Portugal in 2009." }, builder: { triageState: { record: { marriedToOtherParty: "yes" } } } }));
  check("where they married is carried from the story as a suggestion with its words, not as their confirmed answer", married.marriedWhere.value === "Lisbon, Portugal" && married.marriedWhere.confirmed === false && married.marriedWhere.source?.kind === "story");
  const role = caseFileOf(checkpoint("small-claims", { guided: { answeredIds: ["sc-orient-role"], facts: {} } }));
  check("an answered question with no words kept shows no made-up value", role.side.state === "answered" && role.side.value === undefined);
}

// 5. The saved case adds what the step page and results hold.
{
  const file = caseFileOf(checkpoint("small-claims", {}), { position: { claimKind: "not-sure", stepId: "plaintiff:defence-filed" } });
  check("a kind of claim answered \"not sure\" on the results counts as asked", file.claimKind.state === "unsure" && alreadyAsked(file, "claim-kind-suggestion"));
  check("a step chosen is the stage", file.stage.state === "answered" && alreadyAsked(file, "stage-confirmation"));
}

// 7. The site owner's rule of 31 Oct (it replaced option 1's "one more offer" in the review): a
// "not sure" fact is never asked again in the review -- no question, no box asking for it -- is
// shown once as a quiet line, and never blocks Confirm. (test:not-sure-never-asked covers every court
// and every way of saying it.)
{
  for (const court of ["small-claims", "civil", "family"] as const) {
    const served = checkpoint(court, { story: { text: "Synthetic story.", location: { province: "Ontario", city: "Sudbury" } }, situation: { record: { where: "served", papers: "not-sure", receivedOn: "unknown", court, courtFrom: "choice" } } });
    const file = caseFileOf(served);
    const listed = remainingEssentialQuestions(served).filter((question) => slotsOfQuestion(question.id).includes("servedDate"));
    const asking = reviewEntries(served).filter((entry) => slotsOfQuestion(entry.field).includes("servedDate") && reviewBoxState(entry, file) === "ask");
    const quiet = notAnsweredYet(served).filter((line) => line.facts.includes("servedDate"));
    const boxes = reviewEntries(served).filter((entry) => (entry.essential || !(entry.value === "" || (Array.isArray(entry.value) && entry.value.length === 0))) && slotsOfQuestion(entry.field).includes("servedDate") && reviewBoxState(entry, file) === "not-yet");
    check(`${court}: an unknown served day is not asked again in the review (no question, no box asking)`, file.servedDate.state === "unsure" && listed.length === 0 && asking.length === 0, `questions ${listed.map((q) => q.id).join(", ")}; boxes ${asking.map((b) => b.field).join(", ")}`);
    check(`${court}: it is shown once as "not answered yet" (its box's quiet line, or one quiet line)`, boxes.length > 0 ? quiet.length === 0 : quiet.length === 1, `boxes ${boxes.map((b) => b.field).join(", ")}; lines ${quiet.map((line) => line.id).join(", ")}`);
    check(`${court}: a "not sure" fact never blocks Confirm`, !remainingEssentialQuestions(served).some((question) => slotsOfQuestion(question.id).includes("servedDate")));
  }
}

// 8. Item 12's small fixes that need no browser (items-8-12.spec.ts proves the others).
{
  const rough = "Roughly when did the situation you're describing happen?";
  check("\"last summer\" is accepted for a question asking roughly when", dateAnswerCheck(rough, "last summer") === null && dateAnswerCheck(rough, "a few months ago") === null);
  check("a day with no year is still asked for its year", dateAnswerCheck(rough, "October 6") !== null);
  check("a rough time is never a day to count from", dateAnswerCheck("What day did you get the papers?", "last summer", { oneDate: true }) !== null);
  const family = reviewEntries(checkpoint("family", { family: { uploadedEvidenceFiles: ["a.pdf"], someNewField: "x" } }));
  check("Family review labels are plain words, never Title Case of a field name", family.every((entry) => !/[a-z] [A-Z][a-z]+ [A-Z]/.test(entry.label)) && family.find((entry) => entry.field === "uploadedEvidenceFiles")?.label === "Documents you uploaded", family.map((entry) => entry.label).join(" | "));
  check("Divorce and selling the family home are Family issues a person can pick", ["divorce", "sale-of-home"].every((value) => FAMILY_ISSUE_OPTIONS.some((option) => option.value === value)));
}

// "What we have so far" (#477 re-test, item 6): amounts as a court form writes them, a rough time
// shown as given, the papers filed by name, and what the story says that no answer holds yet --
// shown, never filling a slot (so never stopping a question).
{
  check("an amount is shown as $2,500", slotText({ state: "answered", value: 2500, confirmed: true }, (iso) => iso) === "$2,500");
  const words = caseFileOf(checkpoint("small-claims", { builder: { initialAnswers: { "sc-amount-claimed": "twenty five hundred" } } }));
  check("an amount typed in words is kept as a number", words.amount.value === 2500, JSON.stringify(words.amount));
  check("a rough time is shown as given, the day not yet", slotText({ state: "unsure", value: "July 2026", confirmed: true }, (iso) => iso) === "July 2026 (day not given yet)");
  check("an unsure answer with nothing given reads not sure", slotText({ state: "unsure", confirmed: true }, (iso) => iso) === "Not sure yet");
  const filed = caseFileOf(checkpoint("family", { family: { filedDocuments: ["application", "answer"] } }));
  check("the papers filed are kept by name", JSON.stringify(filed.documents) === JSON.stringify(["application", "answer"]));
  const m16 = "We have a case going in Ottawa about parenting. I filed an application in June 2026. He yelled and threatened me in front of her in March and I called the police once. Exchanges are tense.";
  const m16File = caseFileOf({ ...checkpoint("family", {}), sections: { story: { text: m16 } } });
  const m16Lines = storyLines(m16File.storyText ?? "", m16File, false);
  check("the threats and the police call are shown from the story", m16Lines.some((line) => line.fact === "safety" && /threatened/.test(line.value) && /police/.test(line.value)), JSON.stringify(m16Lines));
  const m14 = "My wife wants a divorce. We were married in Lisbon, Portugal in 2009 and moved here in 2012.";
  const m14File = caseFileOf({ ...checkpoint("family", {}), sections: { story: { text: m14 } } });
  check("where they married is shown from the story", storyLines(m14File.storyText ?? "", m14File, true).some((line) => line.fact === "marriedWhere" && line.value === "Lisbon, Portugal"));
  const m19 = "Later, on October 20, Circuit Doctors' owner, Wei Chen, serves him with a claim for $3,200 for 'defamation' over an online review.";
  const m19File = caseFileOf({ ...checkpoint("small-claims", {}), sections: { story: { text: m19 } } });
  check("the claim against a responding person is shown, with who is suing", storyLines(m19File.storyText ?? "", m19File, true).some((line) => line.fact === "amountAgainst" && /\$3,200/.test(line.value) && /Wei Chen/.test(line.value)));
  check("never for the person bringing the claim", !storyLines(m19File.storyText ?? "", m19File, false).some((line) => line.fact === "amountAgainst"));
  check("a story line never fills a slot (the question is still asked)", m14File.marriedWhere.state === "not-asked" && m16File.otherParty.state === "not-asked");
}

// The court of a saved case row, through the case file (rule 2, 30 Oct; the builder opening an id with no
// court): the situation answer first, then the checkpoint, the row column only as the reader's fallback.
{
  const flow = "00000000-0000-4000-8000-00000000c0c1";
  const rowOf = (court_path: string | null, sections: Record<string, unknown> | null, checkpointCourt = "civil") => ({ court_path, master_result: sections ? { intakeCheckpoint: { version: 1, flowId: flow, courtPath: checkpointCourt, revision: flow, sections } } : {} });
  check("court of a saved row: the case file's court (the checkpoint's) when the column says nothing", courtOfSavedRow(rowOf(null, { story: { text: "x" } }, "family")) === "family");
  check("court of a saved row: the column is the fallback when the saved case holds no court", courtOfSavedRow(rowOf("small-claims", null)) === "small-claims");
  check("court of a saved row: nothing known, no court (never a default)", courtOfSavedRow({}) === null && courtOfSavedRow({ court_path: "unknown" }) === null);
  check("court of a saved row: the columns read are the saved case and the column", SAVED_COURT_COLUMNS.includes("master_result") && SAVED_COURT_COLUMNS.includes("court_path"));
}

// The case page names the kind the person confirmed (site owner, 28 Nov 2026): story 5 picked "A landlord claiming against a
// former tenant" and the case page said "Being served and not understanding the papers", the generic served view's name.
// With no confirmed kind, it shows what it did before.
{
  const served = { situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "choice" } } };
  const picked = CLAIM_TYPES.find((type) => type.id === "sc-claim-landlord-against-former-tenant")!;
  const confirmed = caseFileOf(checkpoint("small-claims", { ...served, builder: { initialAnswers: { "sc-orient-dispute-category": picked.id } } }));
  check("case page: a confirmed kind is named as the person picked it, for the person being sued", confirmed.claimKind.confirmed === true && caseFileKindWords(confirmed) === picked.name, String(caseFileKindWords(confirmed)));
  const suing = caseFileOf(checkpoint("small-claims", { builder: { initialAnswers: { "sc-orient-dispute-category": picked.id } } }));
  check("case page: and for the person suing", caseFileKindWords(suing) === picked.name);
  const none = caseFileOf(checkpoint("small-claims", served));
  check("case page: with no confirmed kind, the words are what they were", caseFileKindWords(none) === (claimKindOf(none).words ?? ""));
  // The panel's lines come from its one lines function (caseFile/caseFilePanelLines.ts, review of 28 Dec 2026), which it draws.
  check("case page: the panel reads the kind through caseFileKindWords", /caseFilePanelLines\(file, court, stageLine\)/.test(readFileSync(path.join(process.cwd(), "app/cases/_components/CaseFilePanel.tsx"), "utf8")) && /caseFileKindWords\(file\)/.test(readFileSync(path.join(process.cwd(), "src/lib/case-system/caseFile/caseFilePanelLines.ts"), "utf8")));
}

// Found 2 of Lane B's regression of 30 Dec 2026 (L-1, M-1, T5): page 1's broad answer ("starting-case") was drawn as "Starting a
// case" under a header saying the step; the row shows the header's step (stepOfCase) for a broad answer as for none.
{
  const step = "plaintiff:claim-drafted-not-filed";
  check("case page: page 1's broad stage answer shows the header's step, every broad answer", ["starting-case", "responding", "already-started"].every((value) => stageRowShowsStep({ state: "answered", value }, step)));
  check("case page: no stage answered shows the header's step, as before", stageRowShowsStep({ state: "empty" }, step));
  check("case page: a step saved as the stage keeps its own words; no step known keeps the slot's", !stageRowShowsStep({ state: "answered", value: step }, step) && !stageRowShowsStep({ state: "answered", value: "starting-case" }, null) && !stageRowShowsStep({ state: "answered", value: "starting-case" }, "no-such-step"));
  check("case page: the panel decides the stage row by stageRowShowsStep", /fact === "stage" && step && stageRowShowsStep\(slot, step\)/.test(readFileSync(path.join(process.cwd(), "app/cases/_components/CaseFilePanel.tsx"), "utf8")));
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS case file: every fact is held once and asked once, in every area");
