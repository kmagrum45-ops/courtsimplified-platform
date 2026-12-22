/**
 * THE CASE'S EVIDENCE IS ONE RECORD, AND EVERY FEATURE READS IT (site owner, round of 15 Dec 2026, A1; places list
 * docs/status/places/fix-evidence-one-record.md).
 *
 * What it checks, on synthetic cases (no database, no model):
 *   1. the record: a document is named by its label, else its type, never its file name; its date or range in words; its
 *      exhibit number; the checklist items it is linked to (a deleted document links nothing); the items the person has;
 *   2. "Check my case file" says "No evidence is recorded" only when the case holds no document, no item the person has
 *      and no words of theirs: a document alone, an "I have this" alone, or their words alone each silence it;
 *   3. its AI findings: a document-mentioned finding a saved document covers (by its label, a linked item, its type's
 *      words, or its amount) is dropped, one nothing covers is kept; a rough date ("in July") is dropped when the case
 *      holds a day in that month, and kept when it does not;
 *   4. the Form 7A and "Your story" drafts list the documents by label, date and exhibit, never a file name, and say
 *      "Nothing listed yet" only with nothing recorded;
 *   5. the readers call the owner: the review route loads the documents, the review, the drafts and the Case file page read
 *      evidenceRecord.ts, and the drafts no longer read the intake's old evidence copy;
 *   6. the review's model is told what the case holds (A1 follow-up, live run 49613007408): its request gives the person's
 *      words, then each document's line from the record and each day the case holds, as context it may not quote (a quote
 *      from it is dropped); its instructions say not to ask for a document a listed one shows, nor a day the case holds.
 *
 *   7. one name per document (owner's round of 18 Dec 2026, A3 and D5): documentNameOf gives the label, else the first
 *      sentence of the description, else the type, never the file name; and no file in app/ or src/ names a document
 *      "its label, else its file name" on its own (the Communication log, the Timeline, the exhibit book and its index did).
 *
 * What failure it exists to catch: a feature saying the case has no evidence, or asking for a document or a date, beside the
 * documents and days the person already saved (owner's Chrome tests, T1 and T2, 15 Dec 2026).
 */
import fs, { readFileSync } from "node:fs";
import path from "node:path";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { NEEDS_A_NAME, documentName, documentNameOf, documentNamesOf, documentCovers, evidenceLines, evidenceRecordOf, hasRecordedEvidence, roughDateHeld, type EvidenceDocumentIn } from "../../src/lib/case-system/evidence/evidenceRecord";
import { caseFileText, deterministicFindings, type ConfirmedCaseFile } from "../../src/lib/case-system/caseReview/caseReview";
import { caseReviewRequest, validateCaseReviewOutput } from "../../src/lib/case-system/caseReview/caseReviewModel";
import { claimDraftOfRecord, yourStoryOfRecord } from "../../src/lib/case-system/drafts/recordDrafts";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => { if (ok) console.log(`pass  ${name}`); else { failed += 1; console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`); } };

const DOCS: EvidenceDocumentIn[] = [
  { id: "d1", label: "Bill of sale", type: "contract-agreement", date: "2026-08-15", datePrecision: "day", exhibitNumber: 2, exhibitSuffix: null, amount: 9800 },
  { id: "d2", label: "", type: "invoice-receipt", date: "2026-09-09", datePrecision: "day", exhibitNumber: 1, exhibitSuffix: null, amount: 4350 },
  { id: "d3", label: "Texts with the seller", type: "email-or-text-message", date: "2026-08-10", datePrecision: "day", dateRangeEnd: "2026-09-10", exhibitNumber: null, exhibitSuffix: null },
];
const FILE_WITH = (elementStates: Record<string, unknown>, evidence?: string) => ({ elementStates, evidence: evidence ? { state: "answered", value: evidence } : { state: "empty" } }) as unknown as CaseFile;
const STATES = {
  described: { elementId: "described", elementName: "The vehicle did not match how it was described", state: "provided", providedVia: "document-link", documentIds: ["d1", "gone"] },
  amount: { elementId: "amount", elementName: "The amount claimed and how it is calculated", state: "provided", providedVia: "depth-answer" },
  seller: { elementId: "seller", elementName: "The seller had the right to sell", state: "cannot-provide" },
};

// 1. The record.
{
  const record = evidenceRecordOf(FILE_WITH(STATES), DOCS);
  const byId = Object.fromEntries(record.documents.map((doc) => [doc.id, doc]));
  check("1. a document is named by its label", byId.d1.label === "Bill of sale", byId.d1.label);
  check("1. with no label, by its type, never a file name", byId.d2.label === "Invoice or receipt" || byId.d2.label === byId.d2.typeLabel, byId.d2.label);
  check("1. its exhibit number and date in words", byId.d1.exhibit === "2" && byId.d1.dateWords === "August 15, 2026", JSON.stringify(byId.d1));
  check("1. a range in words", /August 10, 2026 to September 10, 2026/.test(byId.d3.dateWords ?? ""), byId.d3.dateWords ?? "");
  check("1. exhibit order first", record.documents[0].id === "d2" && record.documents[1].id === "d1", record.documents.map((doc) => doc.id).join(","));
  check("1. the items it is linked to; a deleted document links nothing", byId.d1.linkedTo.join() === "The vehicle did not match how it was described" && record.items.find((item) => item.elementId === "described")!.documentIds.join() === "d1");
  check("1. the items the person has and has not", record.items.find((item) => item.elementId === "amount")?.answer === "have" && record.items.find((item) => item.elementId === "seller")?.answer === "do-not-have");
}

// 2. "No evidence is recorded" only with nothing recorded.
{
  const base: ConfirmedCaseFile = { courtPath: "small-claims", role: "Plaintiff / claimant", stage: "starting-case", story: "", yourName: "Test Alex", otherParty: "Test Pell", otherPartyAddress: "1 Test St", amountText: "4500", timelineText: "", evidenceText: "", goalText: "", claimTypeId: "x", filedDocuments: [] };
  const says = (file: ConfirmedCaseFile) => deterministicFindings(file).some((finding) => finding.kind === "no-evidence-recorded");
  check("2. nothing recorded: the finding shows", says({ ...base, evidence: evidenceRecordOf(FILE_WITH({}), []) }));
  check("2. a document alone silences it", !says({ ...base, evidence: evidenceRecordOf(FILE_WITH({}), [DOCS[0]]) }));
  check("2. an \"I have this\" alone silences it", !says({ ...base, evidence: evidenceRecordOf(FILE_WITH({ amount: STATES.amount }), []) }));
  check("2. the person's words alone silence it", !says({ ...base, evidence: evidenceRecordOf(FILE_WITH({}, "the ad and the bill of sale"), []) }));
  check("2. an item they do not have is not evidence", says({ ...base, evidence: evidenceRecordOf(FILE_WITH({ seller: STATES.seller }), []) }));
}

// 3. The AI findings.
{
  const story = "His online ad and the bill of sale both said it was never in an accident. I texted him before buying. The mechanic charged me $4,350. I also paid for a rental car. In July the transmission died.";
  const file: ConfirmedCaseFile = { courtPath: "small-claims", role: "Plaintiff / claimant", stage: "starting-case", story, yourName: "", otherParty: "", otherPartyAddress: "", amountText: "4500", timelineText: "", evidenceText: "", goalText: "", claimTypeId: null, filedDocuments: [], evidence: evidenceRecordOf(FILE_WITH(STATES), DOCS), heldDays: ["2026-07-20"] };
  const kept = (kind: string, quote: string, over: Partial<ConfirmedCaseFile> = {}) => validateCaseReviewOutput({ findings: [{ kind, quotes: [quote] }] }, { ...file, ...over }).length === 1;
  check("3. covered by a document's label: dropped", !kept("document-mentioned", "the bill of sale both said"));
  check("3. covered by the type's words (texts): dropped", !kept("document-mentioned", "I texted him before buying"));
  check("3. covered by a document's amount: dropped", !kept("document-mentioned", "The mechanic charged me $4,350"));
  check("3. nothing covers it: kept", kept("document-mentioned", "I also paid for a rental car"));
  check("3. no documents: the same finding is kept", kept("document-mentioned", "the bill of sale both said", { evidence: evidenceRecordOf(FILE_WITH({}), []) }));
  check("3. a rough date the case holds as a day: dropped", !kept("date-approximate", "In July the transmission died"));
  check("3. a rough date the case does not hold: kept", kept("date-approximate", "In July the transmission died", { heldDays: ["2026-08-15"] }));
  check("3. the helpers agree", documentCovers(file.evidence!, "his online ad") === false && roughDateHeld("in july", ["2026-07-20"]) && roughDateHeld("July 2026", ["2026-07-20"]) && !roughDateHeld("in july 2025", ["2026-07-20"]) && !roughDateHeld("it may have cracked", ["2026-05-02"]));
}

// 4. The drafts.
{
  const empty = formContextOf(null);
  const withRecord = { ...empty, file: { ...empty.file, elementStates: STATES } } as typeof empty;
  const sectionOf = (draft: { sections: { heading?: string; title?: string; body?: string; text?: string }[] }, heading: string) => {
    const part = draft.sections.find((each) => (each.heading ?? each.title) === heading);
    return part ? String(part.body ?? part.text ?? "") : "";
  };
  const given = { timeline: [], intake: { evidence: "old intake copy" }, now: new Date("2026-12-15T12:00:00Z") };
  const claim = claimDraftOfRecord(withRecord, { ...given, documents: DOCS }) as unknown as Parameters<typeof sectionOf>[0];
  const listed = sectionOf(claim, "Evidence to review");
  check("4. the Form 7A draft lists each document by label, date and exhibit", /Exhibit 2: Bill of sale \(Contract or agreement\), August 15, 2026/.test(listed) && /Exhibit 1: Invoice or receipt, September 9, 2026/.test(listed), listed);
  check("4. never a file name, never the old intake copy", !/\.pdf|old intake copy/.test(listed), listed);
  check("4. an item they have with no document is listed", /The amount claimed and how it is calculated: you said you have this/.test(listed), listed);
  const bare = sectionOf(claimDraftOfRecord(empty, { ...given, documents: [] }) as unknown as Parameters<typeof sectionOf>[0], "Evidence to review");
  check("4. \"Nothing listed yet\" only with nothing recorded", /Nothing listed yet/.test(bare), bare);
  const story = sectionOf(yourStoryOfRecord(withRecord, { ...given, documents: DOCS }) as unknown as Parameters<typeof sectionOf>[0], "What you have to show it");
  check("4. the \"Your story\" draft lists the same", /Exhibit 2: Bill of sale/.test(story), story);
  check("4. the lines come from the one owner", evidenceLines(evidenceRecordOf(withRecord.file, DOCS)).join("\n") === listed, listed);
  check("4. has recorded evidence", hasRecordedEvidence(evidenceRecordOf(withRecord.file, DOCS)));
}

// 5. The readers call the owner.
{
  const code = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
  // The documents are read by caseCheckOfCase.ts caseDocuments (moved from the route for the case check, BIG TEST 1 item 3).
  check("5. the review route loads the case's documents for the record", /const \[documents, events\] = await Promise\.all\(\[caseDocuments\(user\.id, caseId\), getAuthenticatedOwnedCaseEvents\(request, user, caseId\)\]\);/.test(code("app/api/case/review/route.ts")) && /caseFileFromMasterResult\(owned\.master_result, owned\.court_path, documents\)/.test(code("app/api/case/review/route.ts")) && /\.map\(evidenceDocumentOfRow\)/.test(code("src/lib/case-system/caseReview/caseCheckOfCase.ts")));
  check("5. the review reads the record", /evidenceRecordOf\(changedFile, documents\)/.test(code("src/lib/case-system/caseReview/caseReview.ts")) && /hasRecordedEvidence\(file\.evidence\)/.test(code("src/lib/case-system/caseReview/caseReview.ts")));
  check("5. its AI findings read the record", /documentCovers\(file\.evidence/.test(code("src/lib/case-system/caseReview/caseReviewModel.ts")) && /roughDateHeld\(/.test(code("src/lib/case-system/caseReview/caseReviewModel.ts")));
  check("5. the drafts read the record, never the intake's evidence copy", /evidenceLines\(evidenceRecordOf\(ctx\.file, given\.documents\)\)/.test(code("src/lib/case-system/drafts/recordDrafts.ts")) && !/given\.intake\.evidence/.test(code("src/lib/case-system/drafts/recordDrafts.ts")));
  check("5. the drafts page passes the documents", /documents: evidenceDocuments/.test(code("app/cases/[id]/drafts/page.tsx")));
  check("5. the Case file page lists documents from the record, never a file name", /evidenceRecordOf\(file, documents\)\.documents\.map/.test(code("app/cases/[id]/case-file/page.tsx")) && !/doc\.originalName/.test(code("app/cases/[id]/case-file/page.tsx")));
}

// 6. The model is told what the case holds (A1 follow-up: live run 49613007408 asked for proof of "replaced the
// transmission for $4,350" beside the saved mechanic's invoice).
{
  const story = "The mechanic replaced the transmission for $4,350 on September 9. In July the car stalled.";
  const file: ConfirmedCaseFile = { courtPath: "small-claims", role: "Plaintiff / claimant", stage: "starting-case", story, yourName: "", otherParty: "", otherPartyAddress: "", amountText: "", timelineText: "", evidenceText: "", goalText: "", claimTypeId: null, filedDocuments: [], evidence: evidenceRecordOf(FILE_WITH(STATES), DOCS), heldDays: ["2026-09-09", "2026-07-20", "2026-07-20"] };
  const request = caseReviewRequest(file, caseFileText(file));
  const words = request.indexOf("What they wrote:");
  const documents = request.indexOf("Documents and evidence already in their case file");
  const days = request.indexOf("Days their case file already holds");
  check("6. the request gives the person's words first, then the documents and the days as context", words === 0 && documents > words && days > documents, request);
  check("6. each document by its line from the one record", evidenceLines(file.evidence!).every((line) => request.includes(`- ${line}`)), request);
  check("6. each held day once, in words", request.includes("- September 9, 2026") && request.split("- July 20, 2026").length === 2, request);
  check("6. no context when the case holds nothing", caseReviewRequest({ ...file, evidence: evidenceRecordOf(FILE_WITH({}), []), heldDays: [] }, "x") === "What they wrote:\n\"\"\"\nx\n\"\"\"");
  const fromContext = validateCaseReviewOutput({ findings: [{ kind: "document-mentioned", quotes: ["Exhibit 1: Invoice or receipt"] }] }, file);
  check("6. a quote taken from the context, not their words, is dropped", fromContext.length === 0, JSON.stringify(fromContext));
  const prompt = readFileSync(path.join(process.cwd(), "src/lib/case-system/caseReview/caseReviewModel.ts"), "utf8");
  check("6. the instructions say not to ask for a document a listed one shows, nor a day the case holds", /Not for an event that a document already in their case file shows/.test(prompt) && /Not when their case file already holds the exact day/.test(prompt) && /content: caseReviewRequest\(file, text\)/.test(prompt));
}

// 7. One name per document (A3, D5).
{
  check("7. the label names a document first", documentNameOf({ label: "Emails with Grace", notes: "Our emails. More.", type: "email" }) === "Emails with Grace");
  check("7. with no label, the first sentence of its description (never the type alone)", documentNameOf({ label: " ", notes: "Contract with Grace Whitfield. Signed at her house.", type: "contract-agreement" }) === "Contract with Grace Whitfield");
  check("7. with neither, its type's name", documentNameOf({ label: null, notes: null, type: "contract-agreement" }) === "Contract or agreement");
  check("7. with an exhibit number: \"Exhibit 3: Emails with Grace\"", documentName({ exhibit: "3", label: "Emails with Grace" }) === "Exhibit 3: Emails with Grace");
  // BIG TEST 1, Part 2, item 2: "If a document has no confirmed name or type, the index shows "Needs a name""; "Two exhibits
  // never show the same name; if they would, add the date."
  check("7. with no label, description or type: \"Needs a name\"", documentNameOf({ label: null, notes: null, type: null }) === NEEDS_A_NAME && NEEDS_A_NAME === "Needs a name");
  {
    const names = documentNamesOf([
      { id: "p1", label: null, type: "photo-or-video", date: "2026-06-15" },
      { id: "p2", label: null, type: "photo-or-video", date: "2026-06-16" },
      { id: "c", label: "The contract", type: "contract-agreement", date: "2026-03-01" },
      { id: "e1", label: "Email", type: null, date: "2026-07-01", datePrecision: "month" },
      { id: "e2", label: "email", type: null, date: null },
      { id: "n1", label: null, type: null, date: "2026-06-15" },
      { id: "n2", label: null, type: null, date: "2026-06-16" },
    ]);
    const all = [...names.values()];
    const real = all.filter((name) => name !== NEEDS_A_NAME);
    check("7. no two of a case's documents share a name: two of one name each carry their date, in the court's words",
      new Set(real.map((name) => name.toLowerCase())).size === real.length && names.get("p1") !== names.get("p2") && /June 15, 2026/.test(names.get("p1") ?? "") && !/Monday|Tuesday/.test(names.get("p1") ?? ""), JSON.stringify(all));
    check("7. a name no other document has is left as it is", names.get("c") === "The contract", names.get("c"));
    check("7. a duplicate with no date keeps its name (nothing to tell it by); one with a month gets the month", names.get("e2") === "email" && /July 2026/.test(names.get("e1") ?? ""), JSON.stringify([names.get("e1"), names.get("e2")]));
    check("7. \"Needs a name\" is a gap, never made into a name with a date", names.get("n1") === NEEDS_A_NAME && names.get("n2") === NEEDS_A_NAME);
    check("7. the record (every screen's list) gives those same names", evidenceRecordOf(null, [{ id: "p1", label: null, type: "photo-or-video", date: "2026-06-15" }, { id: "p2", label: null, type: "photo-or-video", date: "2026-06-16" }]).documents.map((doc) => doc.label).join("|") === [names.get("p1"), names.get("p2")].join("|"));
  }
  const root = process.cwd();
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? (entry.name === "node_modules" ? [] : walk(path.join(dir, entry.name))) : /\.(ts|tsx)$/.test(entry.name) ? [path.join(dir, entry.name)] : []));
  // Declared: none. The Documents tab's list and details title name a document by its one name (documentNamesOf) and keep
  // the file name beneath it, where it tells two uploads apart (owner 16 Dec 2026; BIG TEST 1, Part 2, item 2). A court
  // decision is named by its case name first and is not a document. This list only shrinks.
  const declared: Record<string, number> = {};
  const fallback = /(?:user_?[lL]abel|\.label)\b[^\n;]{0,40}\|\|\s*[^\n;]{0,30}(?:original_name|originalName)\b/;
  const found = [...walk(path.join(root, "app")), ...walk(path.join(root, "src"))].map((file) => ({ file: path.relative(root, file).split(path.sep).join("/"), count: readFileSync(file, "utf8").split("\n").filter((line) => fallback.test(line) && !/decision\?\.caseName/.test(line)).length })).filter((entry) => entry.count > 0);
  const copies = found.filter((entry) => entry.count > (declared[entry.file] ?? 0)).map((entry) => `${entry.file} (${entry.count}, declared ${declared[entry.file] ?? 0})`);
  check("7. no file names a document by its label, else its file name, beyond the Documents tab's own list (declared)", copies.length === 0, copies.join(", "));
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nThe case's evidence is one record, and every feature reads it: every check passed.");
process.exit(failed ? 1 : 0);
