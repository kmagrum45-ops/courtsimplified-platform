/**
 * test:case-check -- "CHECK MY CASE FILE" AND "MISSING INFORMATION" TELL THE TRUTH (site owner, round "BIG TEST 1" of
 * 19 Dec 2026, item 3: "Computed by code, listed by name, each with a link to fix it ... It reports what it checked ... The
 * Forms tab's "Missing information" and "To check before filing" use the same function. One owner.").
 *
 * Checks, on made-up case files run through the one owner (caseReview/caseCheck.ts caseCheckOf):
 *   1. (a) each step form's blank boxes are listed, exactly the filler's own missing boxes (formBlanksOf), each with its place;
 *   2. (c) evidence the person said they have, with no document, is listed by name; with a document it is not;
 *   3. (d) a witness the story names, with no witness or expert added, is listed; once one is added it is not;
 *   4. (e) a date or an amount held as words is listed; one held as a date or figure is not;
 *   5. (f) a fact read from the story and not yet confirmed is listed, with its own Change;
 *   6. no document at all, or a document with no date, is listed; the record's own (non-AI) findings ride along, AI ones never;
 *   7. what it checked is counted (documents, dates, facts, each form's boxes: the filled ones, as the Forms tab line counts
 *      them, item 7 of 24 Dec 2026) and worded from the shared words;
 *   8. no item grades the case (CLAUDE.md s. 3);
 *   9. (Part 2 item 5; site owner, 21 Dec 2026) a document with no type, or no name the person gave it, is listed; a document
 *      dated outside the recorded events linked to it is listed, both days exact (an approximate event day is never compared,
 *      a document linked to no event never is); each oddity between the recorded events (the Timeline's notices) is listed,
 *      fixed on the Timeline; the exhibits are counted in what was checked;
 *  10. (the preparation bar; site owner, 20 Dec 2026) the check counts done and total from its own items, each once, equal
 *      weight: (a) every checklist item of the kind (done: a document linked), (b) every fact "Your case, together" shows
 *      (done: confirmed), (c) the step forms' boxes the person fills (done: filled; a fact in several boxes once), (d) the
 *      limitation deadline where the step has one (done: counted from a confirmed date); "Still to do" is exactly the check's
 *      items of those kinds; the colours at their edges; the bar's words never grade (only the owner's own line names winning);
 *      the case layout reads the check once and the Overview and the small copy on every case page read that one result;
 *  11. (item 9; site owner, 22 Dec 2026: "count only what applies to the person's CURRENT step and side ... Never count later
 *      steps' forms, court-office or clerk boxes, or optional boxes") on a made-up form with one box of each sort only the
 *      boxes the person fills count; every court office box on every form map is marked as one; Form 7A counts only its
 *      boxes the person fills, each once; only the facts "Your case, together" shows are counted (a fact waiting elsewhere is
 *      listed, not counted); every line of the step's checklist counts, answered or not, and an answer for a line not on it
 *      is listed, not counted; done and total are the counted items' own counts; the layout sends the current step's forms of
 *      the case's own court only, and the saved case's check passes the Overview's checklist for the step and side;
 *  11a. (item 5 of 25 Dec 2026) each piece of evidence the person confirmed counts in place of the checklist item it is linked
 *      to, done only with a file uploaded for it; "I have this" alone is never done;
 *  12. (decision 1; site owner, 22 Dec 2026) Form 7A, signed on paper, is one reminder under "Still to do" ("When you file:
 *      sign and date Form 7A."), never counted and never shown again in "Things to sort out"; every "Signed ..." reason on
 *      every form map is the person's own or someone else's; the interest boxes count only once the record gives them, each
 *      done when filled (an agreement: day, tick and rate; the Courts of Justice Act: day and tick, no rate);
 *   and in the source: every page that shows a check gets it from this owner (the review route, the case page's "Things to
 *   sort out", the builder's panel, the Forms tab) and draws it with the one list (CaseCheckList.tsx), the check alone (checkOnly) answers before any model call, and no page keeps an uncomputed
 *   "nothing flagged" line or the analysis list (risksAndGaps) the Forms tab used to show.
 *
 * Failure it exists to catch: a page that says nothing is missing while a form box is blank or a document is not saved
 * (the Forms tab read masterResult.risksAndGaps, an AI analysis list, and said "Nothing about these forms is flagged"), or
 * two pages listing different gaps for the same case because each worked them out its own way.
 *
 * Pure: no database, no model, no network.
 */
import { readFileSync } from "node:fs";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { boxCounts } from "../../src/lib/case-system/forms/boxCounts";
import path from "node:path";
import { SIGNED_BY_THE_PERSON } from "../../src/lib/case-system/copy/formBoxCopy";
import { barBoxesOf, caseCheckOf, itemsNotInPreparation, preparationButtonWords, type CaseCheck } from "../../src/lib/case-system/caseReview/caseCheck";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import type { FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { SLOT_FACTS } from "../../src/lib/case-system/caseFile/slotFacts";
import { emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { formBlanksOf } from "../../src/lib/case-system/forms/formBlanks";
import { CASE_CHECK_WORDS, PREPARATION_WORDS, caseCheckedWords, preparationColour } from "../../src/lib/case-system/copy/caseWords";
import { isLimitationDeadline, stepLimitationOf } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { evidenceRecordOf, type EvidenceRecord, type EvidenceDocument } from "../../src/lib/case-system/evidence/evidenceRecord";
import { evidenceExampleOf, evidenceUploadButtonOf, scResults } from "../../src/lib/case-system/results/scResults";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { caseCheckOfCase } from "../../src/lib/case-system/caseReview/caseCheckOfCase";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { stepOfCase } from "../../src/lib/case-system/caseStep";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import type { CaseReviewFinding } from "../../src/lib/case-system/caseReview/caseReview";
import type { CaseEventRow } from "../../src/lib/case-system/events/caseEventAdapter";
import { findCaseEventInconsistencies } from "../../src/lib/case-system/events/caseEventConsistency";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed++;
}

const answered = (value: string) => ({ state: "answered", value, confirmed: true, source: { kind: "answer", question: "test" } });
function fileWith(slots: Record<string, unknown>, extra: Partial<CaseFile> = {}): CaseFile {
  return { ...emptyCaseFile(), ...slots, ...extra } as unknown as CaseFile;
}
function doc(id: string, date: string | null): EvidenceDocument {
  return { id, label: `Document ${id}`, named: true, typeLabel: "Invoice or receipt", dateWords: date, date, precision: "day", exhibit: null, amount: null, linkedTo: [] } as unknown as EvidenceDocument;
}
const evidence = (documents: EvidenceDocument[], items: EvidenceRecord["items"] = []): EvidenceRecord => ({ documents, items, told: "", listed: "" });
const kinds = (check: CaseCheck) => check.items.map((item) => item.kind);

// 1. (a) The step forms' blank boxes: exactly the filler's own (the person sued, Form 9A, with only their own name).
{
  const ID = "00000000-0000-4000-8000-000000000903";
  const you = { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Defendant" }, unsure: [] };
  const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "served", court: "small-claims" } }, caseFile: { parties: { version: 1, declined: [], list: [you] } } } } as unknown as Checkpoint;
  const ctx = formContextOf(checkpoint);
  const filler = formBlanksOf(ctx, "small-claims", ["9A", "7A"]);
  const result = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("1", "2026-03-01")]), forms: { ctx, court: "small-claims", numbers: ["9A", "7A"] } });
  const listed = result.items.filter((item) => item.kind === "form-blank");
  const expected = filler.flatMap(({ map, blanks }) => blanks.map((blank) => `${map.number}|${blank.what}|${blank.addAt}`));
  check("(a) every blank box the filler marks missing is listed, once, for its form, and nothing else", expected.length > 0 && JSON.stringify(listed.map((item) => `${item.form}|${item.what}|${item.fix && "place" in item.fix ? item.fix.place : ""}`)) === JSON.stringify(expected), JSON.stringify({ listed: listed.map((item) => item.what), expected }));
  check("(a) a form the case is not offered filled is not checked (Form 7A for the person sued)", !result.checked.forms.some((form) => form.number === "7A") && result.checked.forms.some((form) => form.number === "9A"));
  check("(a) each step form's boxes are counted in what was checked", (result.checked.forms.find((form) => form.number === "9A")?.boxes ?? 0) > 0);
  // One box count per form (the owner's live test of T5, 24 Dec 2026, item 7: "59 boxes" beside "25 filled, 16 by hand"): what
  // was checked counts the boxes the Forms tab line calls filled (forms/boxCounts.ts), never every box of the form.
  const map9A = filler.find(({ map }) => map.number === "9A")?.map;
  check("(a) the boxes counted are the filled boxes the Forms tab line shows, one count per form", Boolean(map9A) && result.checked.forms.find((form) => form.number === "9A")?.boxes === boxCounts(map9A!, ctx).filled && boxCounts(map9A!, ctx).filled < fillForm(map9A!, ctx).length);
  const unknownSide = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([]), forms: { ctx: formContextOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: {} } as unknown as Checkpoint), court: "small-claims", numbers: ["9A"] } });
  check("(a) the side not known: no form is filled, so no box is listed and none is counted", !kinds(unknownSide).includes("form-blank") && unknownSide.checked.forms.length === 0);
}

// 2. (c) Each checklist item with no document (the person said they have it, or anything else), and one with a document.
{
  const items: EvidenceRecord["items"] = [
    { elementId: "e1", name: "The written contract", answer: "have", documentIds: [] },
    { elementId: "e2", name: "Photos of the damage", answer: "have", documentIds: ["1"] },
    { elementId: "e3", name: "Text messages", answer: "do-not-have", documentIds: [] },
  ];
  const result = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("1", "2026-03-01")], items) });
  const listed = result.items.filter((item) => item.kind === "evidence-without-document");
  check("(c) evidence they have with no document is listed by its name, and fixed on the documents", listed[0]?.text === CASE_CHECK_WORDS.evidenceWithoutDocument("The written contract") && listed[0].what === "The written contract" && JSON.stringify(listed[0].fix) === JSON.stringify({ place: "documents" }), JSON.stringify(listed));
  check("(c) any other checklist item with no document is listed by its name too (the bar's (a)); one with a document is not", listed.length === 2 && listed[1].text === CASE_CHECK_WORDS.evidenceToGather("Text messages") && !listed.some((item) => item.what === "Photos of the damage"), JSON.stringify(listed));
}

// 3. (d) A witness the story names.
{
  const story = "The contractor left the job half done. My neighbour Paul saw them load the materials into their truck and drive off.";
  const without = caseCheckOf({ file: fileWith({}, { storyText: story } as Partial<CaseFile>), evidence: evidence([doc("1", "2026-03-01")]) });
  const item = without.items.find((entry) => entry.kind === "person-not-added");
  check("(d) a witness the story names, with no witness added, is listed with the story's words and fixed where the parties are", Boolean(item) && /neighbour/i.test(item!.text) && JSON.stringify(item!.fix) === JSON.stringify({ place: "parties", fact: "people" }), JSON.stringify(without.items));
  const added = fileWith({}, { storyText: story, parties: { list: [], recorded: true, people: [{ id: "p1", role: "witness", details: { firstName: "Paul" } }] } } as unknown as Partial<CaseFile>);
  check("(d) once a witness is added, it is not listed", !kinds(caseCheckOf({ file: added, evidence: evidence([doc("1", "2026-03-01")]) })).includes("person-not-added"));
  check("(d) a story that names no witness lists none", !kinds(caseCheckOf({ file: fileWith({}, { storyText: "They never paid the invoice." } as Partial<CaseFile>), evidence: evidence([]) })).includes("person-not-added"));
}

// 4. (e) and 5. (f) A date or amount held as words; a fact not yet confirmed.
{
  const words = caseCheckOf({ file: fileWith({ whenHappened: answered("after the contractor stopped answering my calls"), amount: answered("a few thousand") }), evidence: evidence([]) });
  check("(e) a date held as words is listed, with its own Change", words.items.some((item) => item.kind === "words-for-a-date" && JSON.stringify(item.fix) === JSON.stringify({ place: "fact", fact: "whenHappened" })), JSON.stringify(words.items));
  check("(e) an amount held as words is listed, with its own Change", words.items.some((item) => item.kind === "words-for-an-amount" && JSON.stringify(item.fix) === JSON.stringify({ place: "fact", fact: "amount" })), JSON.stringify(words.items));
  const exact = caseCheckOf({ file: fileWith({ whenHappened: answered("2026-03-14"), amount: answered("$9,700") }), evidence: evidence([]) });
  check("(e) a date and an amount held as a date and a figure are not listed", !kinds(exact).some((kind) => kind === "words-for-a-date" || kind === "words-for-an-amount"), JSON.stringify(exact.items));
  check("(e) a date held is counted in what was checked", exact.checked.dates === 1 && exact.checked.facts >= 2, JSON.stringify(exact.checked));
  const pending = caseCheckOf({ file: fileWith({ whenHappened: { state: "not-asked", confirmed: false, storyPending: { value: "2026-03-14", quote: "on March 14" } } }), evidence: evidence([]) });
  check("(f) a fact read from the story and not yet confirmed is listed, with its own Change", pending.items.some((item) => item.kind === "not-yet-confirmed" && JSON.stringify(item.fix) === JSON.stringify({ place: "fact", fact: "whenHappened" })), JSON.stringify(pending.items));
}

// 6. The documents, and the record's own findings.
{
  const none = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([]) });
  check("no document saved: listed, fixed on the documents", none.items.some((item) => item.kind === "no-documents" && JSON.stringify(item.fix) === JSON.stringify({ place: "documents" })));
  const undated = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("1", null), doc("2", "2026-03-01")]) });
  check("a document with no date is listed by its name; a dated one is not; no 'no documents' line", undated.items.filter((item) => item.kind === "document-without-date").map((item) => item.text.includes("Document 1")).join() === "true" && !kinds(undated).includes("no-documents"), JSON.stringify(undated.items));
  const findings = [
    { id: "f1", kind: "missing-party-name", text: "The other party's full name is not recorded.", aiLocated: false },
    { id: "f2", kind: "ai-gap", text: "An AI suggestion.", aiLocated: true },
  ] as unknown as CaseReviewFinding[];
  const withFindings = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("1", "2026-03-01")]), findings });
  const records = withFindings.items.filter((item) => item.kind === "record").map((item) => item.text);
  check("the record's own findings are listed in their own words; an AI finding never is", JSON.stringify(records) === JSON.stringify(["The other party's full name is not recorded."]), JSON.stringify(records));
}

// 7. What was checked, in the shared words.
{
  const result = caseCheckOf({ file: fileWith({ whenHappened: answered("2026-03-14") }), evidence: evidence([doc("1", "2026-03-01"), doc("2", null)]) });
  check("what was checked: every document, each date held (a fact's and a document's), every fact held", result.checked.documents === 2 && result.checked.dates === 2 && result.checked.facts === 1, JSON.stringify(result.checked));
  check("what was checked is worded by the shared words", caseCheckedWords(result.checked) === "Checked: 2 documents, 0 exhibits, 2 dates, 1 fact.", caseCheckedWords(result.checked));
  const numbered = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([{ ...doc("1", "2026-03-01"), exhibit: "1" } as EvidenceDocument, doc("2", "2026-03-02")]) });
  check("the exhibits are counted in what was checked (\"9 documents, 9 exhibits\")", numbered.checked.exhibits === 1, JSON.stringify(numbered.checked));
}

// 8. Never a grade (CLAUDE.md s. 3).
{
  const result = caseCheckOf({ file: fileWith({ whenHappened: answered("after they stopped answering") }, { storyText: "My neighbour Paul saw it happen." } as Partial<CaseFile>), evidence: evidence([doc("1", null)], [{ elementId: "e1", name: "Receipt", answer: "have", documentIds: [] }]) });
  const graded = result.items.filter((item) => /\b(strong|weak|likely|unlikely|chance|win|lose|risk|score)\b/i.test(item.text));
  check("no item grades the case", graded.length === 0, graded.map((item) => item.text).join(" | "));
  check("every item but the record's own has a place to fix it", result.items.every((item) => item.kind === "record" || item.fix !== null));
}

// 9. The documents' own checks and the recorded events (Part 2 item 5; "Things to sort out" as the same function).
{
  const unnamed = { ...doc("1", "2026-03-01"), named: false, label: "A document (what it is not given yet)", typeLabel: null } as EvidenceDocument;
  const untyped = { ...doc("2", "2026-03-01"), typeLabel: null } as EvidenceDocument;
  const typeOnly = { ...doc("3", "2026-03-01"), named: false, label: "Invoice or receipt" } as EvidenceDocument;
  const docsChecked = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([unnamed, untyped, typeOnly, doc("4", "2026-03-01")]) });
  const missing = docsChecked.items.filter((item) => item.kind === "document-without-type-or-name").map((item) => item.text);
  check("a document with no type and no name, no type, or only its type for a name is listed; a named, typed one is not", JSON.stringify(missing) === JSON.stringify(["A document (what it is not given yet): no type or name is saved for this document yet.", "Document 2: no type is saved for this document yet.", "Invoice or receipt: no name is saved for this document yet."]), JSON.stringify(missing));
  const row = (id: string, type: string, day: string, certainty: "exact" | "approximate", documentId: string | null = null) => ({ id, case_id: "c", event_type: type, court_path: "small-claims", title: type, description: null, occurred_at_raw: day, occurred_at_normalized: day, date_certainty: certainty, scheduled_for_raw: null, scheduled_for_normalized: null, scheduled_for_certainty: null, source: "user", narrative_basis: null, related_document_id: documentId, supersedes_event_id: null, retracted_at: null, created_at: "2026-12-01T00:00:00Z" }) as unknown as CaseEventRow;
  const events = [row("e1", "claim-served", "2026-07-02", "exact", "5"), row("e2", "claim-served", "2026-07-06", "exact", "5"), row("e3", "claim-served", "2026-07-02", "approximate", "6")];
  const dated = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("5", "2026-07-10"), doc("6", "2026-08-30"), doc("7", "2026-01-01"), doc("8", "2026-07-04")]), events: [...events, row("e4", "claim-served", "2026-07-04", "exact", "8")] });
  const outside = dated.items.filter((item) => item.kind === "document-outside-events").map((item) => item.text);
  check("a document dated outside the exact events linked to it is listed with both days; inside, an approximate event's, or linked to none, it is not", JSON.stringify(outside) === JSON.stringify(["Document 5 is dated July 10, 2026, but the events it is linked to are from July 2, 2026 to July 6, 2026."]), JSON.stringify(outside));
  const odd = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("9", "2026-03-01")]), events: [row("e5", "defence-filed", "2026-08-01", "exact")] });
  const expected = findCaseEventInconsistencies([row("e5", "defence-filed", "2026-08-01", "exact")]);
  const timeline = odd.items.filter((item) => item.kind === "timeline");
  check("each oddity between the recorded events is listed in the Timeline's own words and source, fixed on the Timeline", expected.length > 0 && timeline.length === expected.length && timeline.every((item, i) => item.text === expected[i].observation && item.source?.sourceName === expected[i].rule && JSON.stringify(item.fix) === JSON.stringify({ place: "timeline" })), JSON.stringify(timeline));
}

// 10. The preparation bar (site owner, 20 Dec 2026): counted from the check's own items, each once, equal weight.
{
  const ID = "00000000-0000-4000-8000-000000000904";
  const you = { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Defendant" }, unsure: [] };
  const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "served", court: "small-claims" } }, caseFile: { parties: { version: 1, declined: [], list: [you] } } } } as unknown as Checkpoint;
  const ctx = formContextOf(checkpoint);
  // As the case file holds a fact read from the story (caseFile.ts markStoryPending): page 1's answer, at the story's value,
  // with its storyPending mark until the person's yes.
  const file = fileWith({ amount: answered("$9,700"), whenHappened: { ...answered("2026-03-14"), source: { kind: "answer", question: "review:when" }, storyPending: { value: "2026-03-14", quote: "on March 14" } } });
  const items: EvidenceRecord["items"] = [
    { elementId: "e1", name: "Signed quote", answer: null, documentIds: [] },
    { elementId: "e2", name: "Photos of the damage", answer: "have", documentIds: ["1"] },
    { elementId: "e3", name: "Text messages", answer: "have", documentIds: [] },
  ];
  const run = (limitation?: { applies: boolean; counted: boolean }) => caseCheckOf({ file, evidence: evidence([doc("1", "2026-03-01")], items), forms: { ctx, court: "small-claims", numbers: ["9A"] }, limitation, evidenceExample: (id) => (id === "e1" ? "signed quote" : null) });
  const result = run({ applies: true, counted: false });
  // Item 5 of the owner's round of 25 Dec 2026 (spec s. 8): "an evidence item counts as done only when a document is uploaded
  // and linked; 'I have this' alone does not count." Each piece of evidence the person confirmed counts in place of the item
  // it is linked to, done only with a file uploaded for it; one linked to no item on the checklist counts too.
  {
    const checklist = items.map(({ elementId, name }) => ({ elementId, name }));
    const pieces = [
      { item: "Repair bill for $900", elementId: "e3", documentIds: [] },
      { item: "Payment record for $900", elementId: "e3", documentIds: ["9"] },
      { item: "Letter from the shop", elementId: null, documentIds: [] },
    ];
    const withPieces = caseCheckOf({ file, evidence: evidence([doc("1", "2026-03-01")], items), checklist, evidenceItems: pieces }).preparation.counted.filter((item) => item.part === "evidence");
    const names = withPieces.map((item) => `${item.name}:${item.done}`);
    check("(bar, item 5) each piece of confirmed evidence counts in place of the item it is linked to, done only with a file uploaded for it, and one linked to no item counts too", JSON.stringify(names) === JSON.stringify(["Signed quote:false", "Photos of the damage:true", "Repair bill for $900:false", "Payment record for $900:true", "Letter from the shop:false"]), JSON.stringify(names));
    const haveOnly = caseCheckOf({ file, evidence: evidence([], [{ elementId: "e3", name: "Text messages", answer: "have", documentIds: [] }]), checklist: [{ elementId: "e3", name: "Text messages" }], evidenceItems: [{ item: "Texts with the shop", elementId: "e3", documentIds: [] }] }).preparation;
    check("(bar, item 5) \"I have this\" with no file uploaded is never done", haveOnly.counted.filter((item) => item.part === "evidence").every((item) => !item.done) && haveOnly.todo.some((item) => item.kind === "evidence-without-document" && item.what === "Texts with the shop"), JSON.stringify(haveOnly.counted));
  }
  const { done, total, todo } = result.preparation;
  const lines = reviewLines(file);
  const blanks = formBlanksOf(ctx, "small-claims", ["9A"]).flatMap(({ blanks: each }) => each);
  const evidenceDone = items.filter((item) => item.documentIds.length).length;
  const linesDone = lines.filter((line) => !line.pending).length;
  check("(bar) Still to do is exactly the check's items of the four kinds, and the reminders to sign (decision 1, 22 Dec 2026), in the check's order", JSON.stringify(todo.map((item) => item.id)) === JSON.stringify(result.items.filter((item) => ["evidence-without-document", "not-yet-confirmed", "form-blank", "limitation-not-counted", "sign-when-filing"].includes(item.kind)).map((item) => item.id)), JSON.stringify(todo.map((item) => item.kind)));
  check("(bar) every item counted once: done + still to do (its reminders to sign apart, never counted) = total", done + todo.filter((item) => item.kind !== "sign-when-filing").length === total && total > 0, JSON.stringify({ done, todo: todo.length, total }));
  check("(bar) (a) each checklist item counts, done only with a document linked", todo.filter((item) => item.kind === "evidence-without-document").length === items.length - evidenceDone);
  check("(bar) (b) each fact 'Your case, together' shows counts, done only when confirmed", lines.length >= 2 && todo.filter((item) => item.kind === "not-yet-confirmed").length === lines.length - linesDone, JSON.stringify(lines.map((line) => [line.kind === "slot" ? line.fact : line.kind, Boolean(line.pending)])));
  check("(bar) (c) each blank box the check lists counts as not done", blanks.length > 0 && todo.filter((item) => item.kind === "form-blank").length === blanks.length);
  check("(bar) (d) a limitation deadline not counted from a confirmed date is still to do, once, with a place to confirm", todo.filter((item) => item.kind === "limitation-not-counted").length === 1 && JSON.stringify(todo.find((item) => item.kind === "limitation-not-counted")?.fix) === JSON.stringify({ place: "review" }));
  // The Overview draws "Still to do" and "Things to sort out" from the check as the page receives it, through JSON.
  const received = JSON.parse(JSON.stringify(result)) as CaseCheck;
  const sortOut = itemsNotInPreparation(received);
  check("(bar) the Overview's \"Things to sort out\", from the check as JSON, holds no item \"Still to do\" shows, and every other item", todo.length > 0 && !sortOut.some((item) => received.preparation.todo.some((each) => each.id === item.id)) && sortOut.length + received.preparation.todo.length === received.items.length, JSON.stringify({ todo: todo.length, sortOut: sortOut.length, items: received.items.length }));
  const counted = run({ applies: true, counted: true });
  check("(bar) (d) counted from a confirmed date: done, and the total is the same", counted.preparation.total === total && counted.preparation.done === done + 1);
  const none = run({ applies: false, counted: false });
  check("(bar) (d) a step with no limitation deadline (Family's) adds nothing", none.preparation.total === total - 1 && !none.preparation.todo.some((item) => item.kind === "limitation-not-counted"));
  check("(bar) nothing to count: 0 of 0, orange, no item", caseCheckOf({ file: emptyCaseFile(), evidence: evidence([]) }).preparation.total === 0 && preparationColour(0, 0) === "orange");
  // The limitation deadline itself is the stage map's and the engine's (stepDeadlines.ts): counted from a confirmed date only.
  const master = {
    courtPath: "small-claims",
    position: { stepId: null, dateAnswers: {}, service: {}, confirmedStage: "starting-case", confirmedStageFrom: "answers" },
    intakeAnswers: [{ questionId: "sc-orient-when-happened", answerText: "March 3, 2026" }],
    intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic: I hired a deck builder in March 2026. They never finished it.", location: { province: "Ontario", city: "Kingston" } }, situation: { record: { court: "small-claims", filed: "nothing", where: "starting", courtFrom: "choice" } }, builder: { step: "guided" }, guided: { facts: { timelineText: "March 3, 2026" }, earlierAnswers: [{ questionId: "sc-orient-when-happened", answerText: "March 3, 2026" }], answeredIds: ["sc-orient-when-happened"] } } },
  };
  const STEP = "plaintiff:claim-drafted-not-filed";
  check("(bar) (d) the step's limitation deadline, counted from the confirmed date: applies and counted", JSON.stringify(stepLimitationOf(master, "small-claims", STEP)) === JSON.stringify({ applies: true, counted: true }), JSON.stringify(stepLimitationOf(master, "small-claims", STEP)));
  const noDate = { ...master, intakeAnswers: [], intakeCheckpoint: { ...master.intakeCheckpoint, sections: { ...master.intakeCheckpoint.sections, guided: {} } } };
  check("(bar) (d) with no confirmed date: applies, not counted", JSON.stringify(stepLimitationOf(noDate, "small-claims", STEP)) === JSON.stringify({ applies: true, counted: false }), JSON.stringify(stepLimitationOf(noDate, "small-claims", STEP)));
  check("(bar) (d) a Family step has no basic limitation deadline", stepLimitationOf(noDate, "family", "family:applicant:application-filed-not-served").applies === false);
  // The site owner's words (21 Dec 2026) say "two-year": they stay true only while every limitation deadline the check counts
  // is two years (Limitations Act, 2002, s. 4). A limitation deadline of another length fails here, before the words mislead.
  check("(bar) (d) the limitation item's words are the site owner's, word for word", CASE_CHECK_WORDS.limitationNotCounted === "Your two-year deadline isn't counted yet. Confirm the date on Your case, together.");
  const limitations = ALL_STAGES.flatMap((stage) => stage.deadlines.filter((deadline) => isLimitationDeadline(deadline.id)).map((deadline) => ({ stage: stage.id, deadline })));
  const notTwoYears = limitations.filter(({ deadline }) => !(deadline.length.unit === "years" && deadline.length.count === 2));
  check("(bar) (d) every limitation deadline the check counts is two years, so \"two-year\" is true (Small Claims and Civil)", limitations.length > 0 && notTwoYears.length === 0, JSON.stringify(notTwoYears.map(({ stage, deadline }) => `${stage}: ${deadline.id}`)));
  // The colours at their edges (under 40 orange, 40-79 yellow, 80-99 light green, 100 green).
  const edges = [[39, 100, "orange"], [40, 100, "yellow"], [79, 100, "yellow"], [80, 100, "light-green"], [99, 100, "light-green"], [100, 100, "green"], [12, 18, "yellow"]] as const;
  check("(bar) the colours at their edges", edges.every(([d, t, colour]) => preparationColour(d, t) === colour), JSON.stringify(edges.map(([d, t]) => preparationColour(d, t))));
  // Never a grade near the bar: the bar's words, each item's button and the component's own text. The owner's line, which says
  // the bar is not about winning, is the one exception, word for word.
  const BANNED = /\b(strong|weak|likely|unlikely|chance|win|lose|risk|score)\b/i;
  check("(bar) the owner's label and line, word for word", PREPARATION_WORDS.label === "How prepared your case is" && PREPARATION_WORDS.line === "This shows what you have gathered and filled in, not whether you will win.");
  const words = Object.entries(PREPARATION_WORDS).filter(([key]) => key !== "line").map(([, value]) => (typeof value === "function" ? (value as (...args: unknown[]) => string)("Signed quote", "7A") : value) as string);
  check("(bar) no word of the bar grades the case", words.every((word) => !BANNED.test(word)), words.filter((word) => BANNED.test(word)).join(" | "));
  const bar = read("app/_components/PreparationBar.tsx");
  const barText = bar.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const ownWords = barText.match(/["'`][A-Z][a-z]+ [a-z][^"'`]*["'`]|>\s*[A-Z][a-z]+ [a-z][^<{]*</g) ?? [];
  check("(bar) the component words nothing itself: no grading word, no sentence of its own, every word from PREPARATION_WORDS", !BANNED.test(barText) && ownWords.length === 0 && /PREPARATION_WORDS\.line/.test(bar), JSON.stringify(ownWords));
  check("(bar) the line is under the bar wherever the bar is (full and small copy)", (bar.match(/PREPARATION_WORDS\.line/g) ?? []).length === 1 && !/compact \?[^:]*PREPARATION_WORDS\.line/.test(bar));
  const buttons = todo.map((item) => preparationButtonWords(item));
  check("(bar) each item still to do has one button in the owner's words (Upload your signed quote)", buttons.includes("Upload your signed quote") && buttons.every((word) => !BANNED.test(word)), JSON.stringify(buttons));
  check("(bar) an item with no example to upload says where documents go, never \"Upload your\" and its own name", todo.some((item) => item.what === "Text messages" && preparationButtonWords(item) === CASE_CHECK_WORDS.fixDocuments));
  // Every Small Claims kind, as the server builds it (caseCheckOfCase): a checklist item is named for what must be shown, so its
  // button names one of its element's own evidence examples, or where documents go. Caught on 21 Dec: "Upload your the vehicle
  // did not match how it was described", from the item's name.
  // The checklist as page 2 saves it: one row per element, named for it (evidenceRecord.ts itemsOf reads elementStates).
  const withChecklist = (kind: (typeof CLAIM_TYPES)[number]) => fileWith({ claimKind: answered(kind.id) }, { elementStates: Object.fromEntries(kind.plaintiffElements.map((element) => [element.id, { elementName: element.name }])) } as Partial<CaseFile>);
  const kindProblems: string[] = [];
  let named = 0;
  for (const type of CLAIM_TYPES.filter((each) => each.courtArea === "small-claims")) {
    const kindFile = withChecklist(type);
    const record = evidenceRecordOf(kindFile, []);
    const check1 = caseCheckOf({ file: kindFile, evidence: record, evidenceExample: (id) => evidenceExampleOf(kindFile, id) });
    for (const item of check1.preparation.todo.filter((each) => each.kind === "evidence-without-document")) {
      const words = preparationButtonWords(item);
      const element = type.plaintiffElements.find((each) => each.name === item.what);
      const examples = (element?.evidenceCategories ?? []).flatMap((category) => category.examples);
      if (words === CASE_CHECK_WORDS.fixDocuments) continue;
      named += 1;
      // A button names a paper to upload, never a date, a day or an amount (paid run 51358604576, S3: "Upload your date you
      // were served").
      if (/^Upload your (?:dates?|days?|when|amount)\b/i.test(words)) kindProblems.push(`${type.id}: "${words}" names no paper`);
      if (!examples.some((example) => words === PREPARATION_WORDS.upload(example))) kindProblems.push(`${type.id}: "${words}"`);
    }
  }
  check(`(bar) every Small Claims kind: each evidence button names one of its element's own examples, or where documents go (${named} named)`, named > 0 && kindProblems.length === 0, kindProblems.slice(0, 5).join(" | "));
  const contractFile = withChecklist(CLAIM_TYPES.find((each) => each.id === "sc-claim-contractor-poor-or-incomplete-work")!);
  const contractButtons = caseCheckOf({ file: contractFile, evidence: evidenceRecordOf(contractFile, []), evidenceExample: (id) => evidenceExampleOf(contractFile, id) }).preparation.todo.map((item) => preparationButtonWords(item));
  check("(bar) a contractor's case asks for the signed contract or quote (T4)", contractButtons.includes("Upload your signed contract or quote"), JSON.stringify(contractButtons));
  // The owner's words for the served claim (retest of test B, 27 Dec 2026, item 10), kept with the kind's own example as data
  // (EvidenceCategory.uploadButton), never by matching its words: on the bar, through caseCheckOf, every group that gives its own
  // button words shows them for its first example, and every other button stays "Upload your ...".
  const own = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims").flatMap((type) => type.plaintiffElements.flatMap((element) => (element.evidenceCategories ?? []).filter((category) => category.uploadButton).map((category) => ({ type, element, category }))));
  const shown = own.map(({ type, element, category }) => {
    const kindFile = withChecklist(type);
    const item = caseCheckOf({ file: kindFile, evidence: evidenceRecordOf(kindFile, []), evidenceExample: (id) => evidenceExampleOf(kindFile, id), evidenceUploadButton: (id) => evidenceUploadButtonOf(kindFile, id) })
      .preparation.todo.find((each) => each.kind === "evidence-without-document" && each.what === element.name);
    return { want: category.uploadButton, got: item ? preparationButtonWords(item) : null };
  });
  check("the served claim's upload button is the owner's \"Upload the Plaintiff's Claim you were served with\", from the kind's data", own.length > 0 && shown.some((each) => each.got === "Upload the Plaintiff's Claim you were served with") && shown.every((each) => each.got === each.want), JSON.stringify(shown));
  check("a button with no words of its own is still \"Upload your ...\" (no example's words are matched in code)", PREPARATION_WORDS.upload("The Plaintiff's Claim (Form 7A) and every attached page") === "Upload your Plaintiff's Claim (Form 7A) and every attached page");
  check("(bar) a blank box's button names the box and its form", todo.some((item) => item.kind === "form-blank" && preparationButtonWords(item) === PREPARATION_WORDS.fillIn(item.what!, item.form!)));
  // Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Each step shows one main button (the next thing to do). Everything else is a
  // secondary link." The bar sits above every case page, so none of its buttons is a main (filled) one.
  check("(bar) every button of the bar is secondary (outlined), never a filled main button", /data-testid="preparation-todo-button"/.test(bar) && !/text-white|bg-\[#2f7d67\]/.test(barText));
  const layout = read("app/cases/[id]/layout.tsx");
  const overview = read("app/cases/[id]/page.tsx");
  check("(bar) the case layout reads the check once and shares it; the small copy is on every case page but the Overview", (layout.match(/useCaseCheck\(/g) ?? []).length === 1 && /<CaseCheckContext\.Provider value=\{caseCheck\}>/.test(layout) && /pathname !== base && caseCheck\?\.check \? <PreparationBar [^>]*compact/.test(layout));
  check("(bar) the Overview draws the full bar and its lists from the layout's one check, never its own", !/useCaseCheck\(/.test(overview) && /useContext\(CaseCheckContext\)/.test(overview) && /<PreparationBar check=\{check\} fixHref=\{checkFix\} \/>/.test(overview));
}

// 11. The bar counts only what applies to the CURRENT step and side (site owner, 22 Dec 2026, fix list item 9).
{
  const ID = "00000000-0000-4000-8000-000000000905";
  const you = { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Plaintiff" }, unsure: [] };
  // The person suing, starting a claim: Form 7A is theirs.
  const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } }, caseFile: { parties: { version: 1, declined: [], list: [you] } } } } as unknown as Checkpoint;
  const ctx = formContextOf(checkpoint);
  // (c) On a made-up form with one box of each sort, only the boxes the person fills count: one filled, one missing. Never a
  // clerk's box, a court office box, an optional box, a box the case does not use, or a tick the site works out itself.
  const synthetic = {
    id: "small-claims/TEST", court: "small-claims", number: "TEST", title: "Test form", pdf: { file: "none.pdf", url: "", sha256: "", fetched: "" },
    boxes: {
      "Filled": { kind: "fill", fact: "filled fact", read: () => "Yes", missing: { what: "the filled thing", addAt: "story" } },
      "Missing": { kind: "fill", fact: "missing fact", read: () => null, missing: { what: "the missing thing", addAt: "story" } },
      "Clerk": { kind: "blank", why: "For the court office." },
      "Office": { kind: "fill", courtOffice: true, fact: "the court office (test)", read: () => "Ottawa", missing: { what: "the court office", addAt: "story" } },
      "Optional filled": { kind: "fill", optional: true, fact: "optional fact", read: () => "Also known as", missing: { what: "another name", addAt: "parties" } },
      "Optional empty": { kind: "fill", optional: true, fact: "optional empty", read: () => null, missing: { what: "a second line", addAt: "story" } },
      "Not used": { kind: "fill", fact: "not used", read: () => null, blankWhen: () => "Not used for this case.", missing: { what: "the unused thing", addAt: "story" } },
      "Tick": { kind: "fill", fact: "a tick", read: () => false, missing: { what: "", addAt: "parties" } },
    },
  } as unknown as FormMapDefinition;
  const counted = barBoxesOf(ctx, [{ map: synthetic, blanks: [{ what: "the missing thing", addAt: "story", fact: "missing fact" }] }]);
  check("(item 9) (c) only the boxes the person fills count: never a clerk's, court office, optional, unused or worked-out box", JSON.stringify(counted) === JSON.stringify([{ form: "TEST", what: "the filled thing", done: true }, { form: "TEST", what: "the missing thing", done: false }]), JSON.stringify(counted));
  // Every court office box on every form map carries the mark, so no new office box is counted by default.
  const unmarked = FORM_MAPS.flatMap((map) => Object.entries(map.boxes).filter(([, entry]) => entry.kind === "fill" && /^the court office/.test(entry.fact) && !entry.courtOffice).map(([box]) => `${map.id}: ${box}`));
  const marked = FORM_MAPS.flatMap((map) => Object.values(map.boxes)).filter((entry) => entry.kind === "fill" && entry.courtOffice).length;
  check(`(item 9) every court office box on every form map is marked as one (${marked} marked)`, marked > 0 && unmarked.length === 0, unmarked.slice(0, 5).join(" | "));
  // Every box Form 7A counts is a box the person fills, on the person's own forms as the check fills them.
  const sevenA = formBlanksOf(ctx, "small-claims", ["7A"]);
  const sevenACounted = barBoxesOf(ctx, sevenA);
  const fillWhats = new Set(Object.values(sevenA[0]?.map.boxes ?? {}).flatMap((entry) => (entry.kind === "fill" && !entry.optional && !entry.courtOffice && entry.missing.what ? [entry.missing.what] : [])));
  check(`(item 9) (c) Form 7A counts only its boxes the person fills, each once (${sevenACounted.length})`, sevenACounted.length > 0 && sevenACounted.every((box) => fillWhats.has(box.what)) && new Set(sevenACounted.map((box) => box.what)).size === sevenACounted.length, JSON.stringify(sevenACounted.map((box) => box.what)));

  // (b) A fact waiting for its yes that "Your case, together" does not show is listed by the check, never counted on the bar.
  // Every fact read from the story and waiting for its yes, as caseFile.ts markStoryPending holds one (section 10's shape).
  const pendingEverywhere = fileWith(Object.fromEntries(SLOT_FACTS.map((fact) => [fact, { ...answered("2026-03-14"), source: { kind: "answer", question: "review:test" }, storyPending: { value: "2026-03-14", quote: "on March 14" } }])));
  const shownLines = reviewLines(pendingEverywhere);
  const factsCheck = caseCheckOf({ file: pendingEverywhere, evidence: evidence([]) });
  const factsCounted = factsCheck.preparation.counted.filter((item) => item.part === "facts");
  const offPage = factsCheck.items.filter((item) => item.kind === "not-yet-confirmed" && !factsCheck.preparation.todo.some((each) => each.id === item.id));
  check(`(item 9) (b) only the facts "Your case, together" shows are counted (${factsCounted.length} shown, ${offPage.length} waiting elsewhere, listed but not counted)`, shownLines.length > 0 && offPage.length > 0 && factsCounted.length === shownLines.length && factsCheck.preparation.todo.filter((item) => item.kind === "not-yet-confirmed").length === shownLines.filter((line) => line.pending).length);

  // (a) The kind's checklist for the step and side: every line counts, answered or not, done only with a document linked; a
  // checklist answer the case holds for a line not on it is listed, never counted.
  const checklist = [{ elementId: "e1", name: "Signed quote" }, { elementId: "e2", name: "Photos of the damage" }, { elementId: "e4", name: "Never answered" }];
  const held: EvidenceRecord["items"] = [
    { elementId: "e1", name: "Signed quote", answer: null, documentIds: [] },
    { elementId: "e2", name: "Photos of the damage", answer: "have", documentIds: ["1"] },
    { elementId: "e9", name: "A past step's item", answer: "have", documentIds: [] },
  ];
  const withList = caseCheckOf({ file: emptyCaseFile(), evidence: evidence([doc("1", "2026-03-01")], held), checklist });
  const evidenceCounted = withList.preparation.counted.filter((item) => item.part === "evidence");
  check("(item 9) (a) every line of the step's checklist counts, answered or not, done only with a document linked", JSON.stringify(evidenceCounted.map((item) => [item.name, item.done])) === JSON.stringify([["Signed quote", false], ["Photos of the damage", true], ["Never answered", false]]), JSON.stringify(evidenceCounted));
  const pastItem = withList.items.find((item) => item.what === "A past step's item");
  check("(item 9) (a) a checklist answer for a line not on the step's checklist is listed by the check, never counted on the bar", Boolean(pastItem) && !withList.preparation.todo.some((item) => item.id === pastItem!.id) && !evidenceCounted.some((item) => item.name === "A past step's item"));
  check("(item 9) done and total are the counted items' own counts, and Still to do is one item for each not done", withList.preparation.total === withList.preparation.counted.length && withList.preparation.done === withList.preparation.counted.filter((item) => item.done).length && withList.preparation.todo.length === withList.preparation.counted.filter((item) => !item.done).length);

  // The current step's forms, in the case's own court; the checklist as the Overview shows it for the step and side.
  const layoutSource = read("app/cases/[id]/layout.tsx");
  check("(item 9) the case layout sends the current step's forms of the case's own court only (casePractical.ts practical.forms)", /practical\?\.forms \?\? \[\]\)\.filter\(\(form\) => form\.court === caseRecord\.court_path\)\.map\(\(form\) => form\.number\)/.test(layoutSource));
  const ofCase = read("src/lib/case-system/caseReview/caseCheckOfCase.ts");
  check("(item 9) the saved case's check passes the Overview's checklist for the current step and side (scResults: elements and points to raise)", /scResults\(file, undefined, undefined, stepId \|\| null\)/.test(ofCase) && /\[\.\.\.results\.elements, \.\.\.results\.raise\]/.test(ofCase) && /checklist,/.test(ofCase));
  const barSource = read("app/_components/PreparationBar.tsx");
  check("(item 9) the bar names its parts and its counted items for the live run's report", /data-parts=\{parts\}/.test(barSource) && /"data-counted": JSON\.stringify\(counted\)/.test(barSource));
}

// 12. The site owner's decision 1 of 22 Dec 2026: the signature and the date signed are never counted, each signed form is a
// reminder under "Still to do"; the interest boxes, filled from the confirmed record, count once filled.
{
  const ID = "00000000-0000-4000-8000-000000000906";
  const you = { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Plaintiff" }, unsure: [] };
  const ctxWith = (initialAnswers?: Record<string, string>) => formContextOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } }, caseFile: { parties: { version: 1, declined: [], list: [you] } }, ...(initialAnswers ? { builder: { initialAnswers } } : {}) } } as unknown as Checkpoint);
  const run = (ctx: ReturnType<typeof formContextOf>) => caseCheckOf({ file: emptyCaseFile(), evidence: evidence([]), forms: { ctx, court: "small-claims", numbers: ["7A"] } });
  const plain = run(ctxWith());
  const reminder = plain.preparation.todo.filter((item) => item.kind === "sign-when-filing");
  check("(decision 1) Form 7A, signed on paper, is one reminder under \"Still to do\", in the owner's words, with no button",
    reminder.length === 1 && reminder[0].text === "When you file: sign and date Form 7A." && reminder[0].fix === null, JSON.stringify(reminder));
  check("(decision 1) ... and never counted on the bar (no signature, date signed or reminder among the counted items)",
    !plain.preparation.counted.some((item) => /sign/i.test(item.name)) && plain.preparation.total === plain.preparation.counted.length, JSON.stringify(plain.preparation.counted.map((item) => item.name)));
  check("(decision 1) ... nor shown again in \"Things to sort out\"", !itemsNotInPreparation(plain).some((item) => item.kind === "sign-when-filing"));
  // Every reason a form gives for a signature box is either the person's own (a reminder) or someone else's: a new copy of
  // the person's reason typed into a map would otherwise be missed.
  const signedReasons = new Set(FORM_MAPS.flatMap((map) => Object.values(map.boxes)).flatMap((entry) => (entry.kind === "blank" && /^Signed\b/.test(entry.why) ? [entry.why] : [])));
  const unknown = [...signedReasons].filter((why) => !SIGNED_BY_THE_PERSON.has(why) && !/lawyer|person served/i.test(why));
  check(`(decision 1) every "Signed ..." reason on every form map is the person's own or named as someone else's (${signedReasons.size} reasons)`, signedReasons.size > 0 && unknown.length === 0, unknown.join(" | "));
  // The interest boxes: by hand with nothing in the record (not counted); once the record gives them, counted, and done when filled.
  const interestWhats = ["the day the interest you claim runs from", "what the interest you claim is claimed under", "the interest rate you agreed"];
  const interestCounted = (check: ReturnType<typeof run>) => check.preparation.counted.filter((item) => interestWhats.some((what) => item.name.includes(what)));
  check("(decision 1) with no interest in the record, no interest box is counted", interestCounted(plain).length === 0, JSON.stringify(interestCounted(plain)));
  const agreed = interestCounted(run(ctxWith({ interestFrom: "2026-07-31", interestUnder: "an agreement", interestRate: "5%" })));
  check("(decision 1) interest under an agreement: the day, the tick and the rate count, each done, each once",
    agreed.length === 3 && agreed.every((item) => item.done && item.part === "boxes"), JSON.stringify(agreed));
  const underAct = interestCounted(run(ctxWith({ interestFrom: "2026-08-03", interestUnder: "Courts of Justice Act" })));
  check("(decision 1) interest under the Courts of Justice Act: the day and the tick count, done; no rate is counted",
    underAct.length === 2 && underAct.every((item) => item.done) && !underAct.some((item) => item.name.includes("rate")), JSON.stringify(underAct));
}

// The one owner, in the source.
{
  const of = read("src/lib/case-system/caseReview/caseCheckOfCase.ts");
  check("the saved case's check is caseCheckOf, with the case's documents and the record's findings", /caseCheckOf\(\{/.test(of) && /\.map\(evidenceDocumentOfRow\)/.test(of));
  const reviewRoute = read("app/api/case/review/route.ts");
  check("\"Check my case file\" (the review route) returns the check, with the record's own findings and the case's events", /caseCheckOfCase\(caseId, owned\.master_result, owned\.court_path, documents, forms, deterministicFindings\(file\), events\)/.test(reviewRoute) && /caseDocuments\(/.test(reviewRoute) && /getAuthenticatedOwnedCaseEvents\(request, user, caseId\)/.test(reviewRoute));
  const onlyAt = reviewRoute.indexOf("checkOnly === true");
  check("the check alone (checkOnly) is answered before the model is reached", onlyAt > 0 && onlyAt < reviewRoute.indexOf("runCaseReview(file") && onlyAt < reviewRoute.indexOf("OPENAI_API_KEY"));
  const panel = read("app/builder/_components/CaseReviewPanel.tsx");
  const list = read("app/_components/CaseCheckList.tsx");
  check("the one list draws each item with its fix link and source, and what was checked", /data-testid="case-check-item"/.test(list) && /caseCheckFixWords\(/.test(list) && /caseCheckedWords\(check\.checked\)/.test(list));
  check("the panel draws the check with the one list, never its own", /<CaseCheckList /.test(panel) && !/data-testid="case-check-item"/.test(panel));
  const casePage = read("app/cases/[id]/page.tsx");
  check("the case page gives the panel the step's forms and where each item is fixed (caseCheckHref)", /<CaseReviewPanel caseId=\{caseId\} formNumbers=\{checkForms\} fixHref=\{checkFix\} checkShown onChecked=\{caseCheck\?\.refresh\} \/>/.test(casePage) && /caseCheckHref\(/.test(casePage));
  check("\"Things to sort out\" is the one check drawn by the one list (the items the bar's Still to do does not list), with no list of its own and no uncomputed nothing-to-sort line", /useContext\(CaseCheckContext\)/.test(casePage) && /<CaseCheckList check=\{check\} items=\{itemsNotInPreparation\(check\)\}[^>]*showNone=\{!check\.preparation\.todo\.length\}/.test(casePage) && !/todo\.includes\(/.test(casePage) && !/toSortOut/.test(casePage) && !/needs sorting out right now/.test(casePage));
  // The owner's retest of test B, 27 Dec 2026, item 5: "Check my case file" showed nothing after running (empty under "Check
  // again"): on the case page the panel drew null when the AI kept nothing and the check had items, and threw the fresh check away.
  check("after a run the panel always shows a result: where the page lists the check, that the full read found nothing more; never null for a check with items", /checkShown \? \(\s*<p data-testid="case-review-nothing-more"[^>]*>\{REVIEW_NOTHING_MORE\}/.test(panel) && !/items\.length \? null :/.test(panel));
  const layout = read("app/cases/[id]/layout.tsx");
  check("a run reads the case layout's one check again (the panel's onChecked is the context's refresh, which changes useCaseCheck's key)", /onChecked\?\.\(\)/.test(panel) && /refresh: \(\) => setCheckRun\(/.test(layout) && /useCaseCheck\(caseRecord\?\.id, checkForms, `[^`]*\$\{checkRun\}`\)/.test(layout));
  const forms = read("app/forms/FormsWorkspace.tsx");
  check("the Forms tab reads the one check for Missing information and To check before filing, drawn by the one list", /useCaseCheck\(/.test(forms) && /<FormBlanks fill=\{fill\} check=\{check\}/.test(forms) && /caseCheckHref\(/.test(forms) && /<CaseCheckList /.test(forms) && !/data-testid="case-check-item"/.test(forms));
  check("the Forms tab reads no analysis list of risks and gaps, and keeps no uncomputed 'nothing flagged' line", !/risksAndGaps/.test(forms) && !/flagged for you to check/.test(forms));
  const blanks = read("app/_components/FormBlanks.tsx");
  check("Missing information draws the check's form-blank items, never its own list", /item\.kind === "form-blank"/.test(blanks) && !/formBlanksOf\(/.test(blanks));
  const hook = read("app/_components/useCaseCheck.ts");
  check("the Forms tab's check is the review route's check alone (no model call)", /\/api\/case\/review/.test(hook) && /checkOnly: true/.test(hook));
}

// The upload button never doubles an article (paid phone run 51220752083, T2: "Upload your the Plaintiff's Claim (Form 7A)").
{
  const doubled = /\byour (?:the|a|an|your)\b/i;
  const examples = CLAIM_TYPES.flatMap((type) => type.plaintiffElements.flatMap((element) => (element.evidenceCategories ?? []).flatMap((category) => category.examples)));
  const bad = examples.map((example) => PREPARATION_WORDS.upload(example)).filter((words) => doubled.test(words));
  check(`no upload button doubles an article, over every kind's evidence examples (${examples.length})`, examples.length > 0 && !bad.length);
  if (bad.length) console.log(bad.slice(0, 5).join("\n"));
  check("an example's own article is dropped, the words after it kept as written", PREPARATION_WORDS.upload("The Notice of Garnishment (Form 20E) and every attached page") === "Upload your Notice of Garnishment (Form 20E) and every attached page" && PREPARATION_WORDS.upload("Signed contract") === "Upload your signed contract");
}

// One "Still to do" line per piece of evidence, for the person sued too (the owner's retest of test B, 27 Dec 2026, item 8: the
// arborist report and the wind warning were asked twice: scResults gave the person sued no links, so every checklist item's own
// example was listed beside each piece). Over every saved reading: no item a confirmed piece proves is listed as missing one.
{
  const problems: string[] = [];
  let defendantCases = 0;
  for (const story of savedStories()) for (const reading of [...story.readings, null]) {
    const built = buildSavedCase(story, reading);
    const file = caseFileOfMaster(built.master, "small-claims");
    const results = scResults(file, undefined, undefined, stepOfCase(built.master, "small-claims") || null);
    if (results.responding) defendantCases += 1;
    const proven = new Set(results.evidenceLinks.map((link) => link.elementId).filter(Boolean));
    const names = results.linkTargets.filter((target) => proven.has(target.elementId)).map((target) => target.name);
    const todo = caseCheckOfCase("00000000-0000-4000-8000-000000000001", built.master, "small-claims", [], [], [], []).preparation.todo;
    for (const item of todo) if (item.kind === "evidence-without-document" && names.some((name) => item.text.startsWith(`${name}:`))) problems.push(`${story.id} ${reading?.reading ?? "none"}: "${item.text.slice(0, 90)}" is listed though a confirmed piece proves it`);
  }
  check(`no checklist item a confirmed piece of evidence proves is listed as missing one, both sides, every saved reading (${defendantCases} cases of the person sued)`, defendantCases > 0 && problems.length === 0, problems.slice(0, 6).join(" | "));
  const s3 = savedStories().find((story) => story.id === "S3");
  const liveB = s3?.readings.find((reading) => reading.reading === "live-B");
  const todo = s3 && liveB ? caseCheckOfCase("00000000-0000-4000-8000-000000000001", buildSavedCase(s3, liveB).master, "small-claims", [], [], [], []).preparation.todo : [];
  const lines = (pattern: RegExp) => todo.filter((item) => item.kind === "evidence-without-document" && pattern.test(preparationButtonWords(item))).length;
  check("live S3: the arborist's report and the wind warning are each one \"Still to do\" line", lines(/arborist/i) === 1 && lines(/wind|weather/i) === 1, todo.map((item) => preparationButtonWords(item)).join(" | "));
}

// Item 10 of the owner's retest of test B (27 Dec 2026), read where only the page's source holds it.
{
  const callers = ["app/builder/_components/StageAnswerPanel.tsx", "app/forms/guide/FormGuideList.tsx", "app/_components/NextStepPractical.tsx"].map(read).join("\n");
  check("(a) no official quote gets marks around it besides TermsExplained's own (quoted)", !/(?:&ldquo;|“)\s*<TermsExplained[^>]*\bquoted\b/.test(callers) && !/<TermsExplained[^>]*\bquoted \/>\s*(?:&rdquo;|”)/.test(callers));
  const caseFilePage = read("app/cases/[id]/case-file/page.tsx");
  check("(c) the Case file prints the fees under their own heading, the next-step card's \"What it costs\", never under the fact lines' last group", /<FileSection title=\{CARD_TEXT\.costs\}>\s*<ul className="space-y-1" data-testid="case-file-fees">/.test(caseFilePage) && /\{CARD_TEXT\.costs\}/.test(read("app/_components/NextStepPractical.tsx")));
  const together = read("app/builder/_flow/CaseTogether.tsx");
  check("(d) after \"Yes, this is right\", \"Confirmed\" always comes with the next button (one block, folded or not), scrolled to at once", (together.match(/\{confirmedNext\}/g) ?? []).length === 2 && (together.match(/data-testid="story-confirmed"/g) ?? []).length === 1 && /scrollIntoView\(\{ behavior: "instant", block: "start" \}\)/.test(together));
  // "At once" is "instant": the html element's scroll-smooth turns "auto" into a smooth scroll (R19, reg7 of 1 Jan 2027).
}

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll case-check checks passed.");
process.exit(failed ? 1 : 0);
