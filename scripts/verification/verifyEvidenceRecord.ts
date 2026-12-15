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
 *      evidenceRecord.ts, and the drafts no longer read the intake's old evidence copy.
 *
 * What failure it exists to catch: a feature saying the case has no evidence, or asking for a document or a date, beside the
 * documents and days the person already saved (owner's Chrome tests, T1 and T2, 15 Dec 2026).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { documentCovers, evidenceLines, evidenceRecordOf, hasRecordedEvidence, roughDateHeld, type EvidenceDocumentIn } from "../../src/lib/case-system/evidence/evidenceRecord";
import { deterministicFindings, type ConfirmedCaseFile } from "../../src/lib/case-system/caseReview/caseReview";
import { validateCaseReviewOutput } from "../../src/lib/case-system/caseReview/caseReviewModel";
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
  check("5. the review route loads the case's documents for the record", /caseFileFromMasterResult\(owned\.master_result, owned\.court_path, await caseDocuments\(/.test(code("app/api/case/review/route.ts")) && /evidenceDocumentOfRow/.test(code("app/api/case/review/route.ts")));
  check("5. the review reads the record", /evidenceRecordOf\(changedFile, documents\)/.test(code("src/lib/case-system/caseReview/caseReview.ts")) && /hasRecordedEvidence\(file\.evidence\)/.test(code("src/lib/case-system/caseReview/caseReview.ts")));
  check("5. its AI findings read the record", /documentCovers\(file\.evidence/.test(code("src/lib/case-system/caseReview/caseReviewModel.ts")) && /roughDateHeld\(/.test(code("src/lib/case-system/caseReview/caseReviewModel.ts")));
  check("5. the drafts read the record, never the intake's evidence copy", /evidenceLines\(evidenceRecordOf\(ctx\.file, given\.documents\)\)/.test(code("src/lib/case-system/drafts/recordDrafts.ts")) && !/given\.intake\.evidence/.test(code("src/lib/case-system/drafts/recordDrafts.ts")));
  check("5. the drafts page passes the documents", /documents: evidenceDocuments/.test(code("app/cases/[id]/drafts/page.tsx")));
  check("5. the Case file page lists documents from the record, never a file name", /evidenceRecordOf\(file, documents\)\.documents\.map/.test(code("app/cases/[id]/case-file/page.tsx")) && !/doc\.originalName/.test(code("app/cases/[id]/case-file/page.tsx")));
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nThe case's evidence is one record, and every feature reads it: every check passed.");
process.exit(failed ? 1 : 0);
