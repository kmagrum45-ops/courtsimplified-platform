/**
 * WHERE A CASE IS, WHO THE PERSON IS IN IT, AND WHAT IS FILED: IN WORDS, NEVER CODES (26 Oct re-test).
 *
 * The case overview showed "Current stage: responding" and "starting case", "Documents already
 * recorded: application, answer", and for a family case already going "Applicant — you started, or
 * plan to start, the case". One place turns each stored value into the words a screen shows:
 *   - stageInWords: the site's stage words (builderTypes getStageLabel), never the code;
 *   - roleInWords: the side in words, from the one function (caseFile/sideWords.ts sideLabelOf), the same on every page;
 *   - documentInWords: a filed document by its form's name (rawKeys.ts optionWords), never the code.
 *
 * Pure. States no law.
 */
import type { Side } from "../caseFile/side";
import { sideLabelOf } from "../caseFile/sideWords";
import { getStageLabel, type UniversalStage } from "../../../../app/builder/_components/builderTypes";
import { optionWords } from "./rawKeys";

/** The Case file page while its records load (site owner, round "BIG TEST 1" of 19 Dec 2026, item 8b: "while loading, show
 *  "Preparing your case file…", never "Nothing recorded yet""). */
export const CASE_FILE_PREPARING = "Preparing your case file…";

/** The link from a tab to the case's facts, which live on the Overview only (site owner, 19 Dec 2026, BIG TEST 1 item 9: "Forms
 *  and other tabs link to it ("Your case details") and never repeat it"). */
export const CASE_DETAILS_LINK = "Your case details";
/** The Overview's facts list's anchor, the link's target. */
export const CASE_DETAILS_ANCHOR = "case-details";

/**
 * The Overview's Timeline card (round of 10 Dec 2026, Part 1.3): what the Timeline tab lists. Its key dates
 * (caseRecord.ts keyDatesOf), the documents with a confirmed date ("From your documents", the documents payload's
 * `dated`) and the steps recorded there (Small Claims only). It said "0 steps recorded" while the tab listed four key
 * dates. Each is named when there is one; with none, the tab's own "Nothing recorded yet". A count still loading is null.
 */
export function timelineCountWords(counts: { keyDates: number; datedDocuments: number | null; steps: number | null }): string {
  const { keyDates, datedDocuments, steps } = counts;
  const parts: string[] = [];
  if (keyDates) parts.push(keyDates === 1 ? "1 key date" : `${keyDates} key dates`);
  if (datedDocuments) parts.push(datedDocuments === 1 ? "1 dated document" : `${datedDocuments} dated documents`);
  if (steps) parts.push(steps === 1 ? "1 step recorded" : `${steps} steps recorded`);
  if (parts.length) return parts.join(", ");
  return datedDocuments !== null && steps !== null ? "Nothing recorded yet" : "What has happened so far, in order";
}

/**
 * WHAT "CHECK MY CASE FILE" READ (owner's round of 18 Dec 2026, E8): "Checked: 5 documents, linked to 4 checklist items; 3 key
 * dates." It said only "Nothing to check right now". Counts from caseReview.ts reviewCovered; never a score (CLAUDE.md s. 3).
 */
export function reviewCoveredWords(covered: { documents: number; linkedItems: number }, keyDates: number | null): string {
  const { documents, linkedItems } = covered;
  const documentWords = documents === 0 ? "no documents yet" : documents === 1 ? "1 document" : `${documents} documents`;
  const linkedWords = documents === 0 ? "" : linkedItems === 0 ? ", not yet linked to a checklist item" : linkedItems === 1 ? ", linked to 1 checklist item" : `, linked to ${linkedItems} checklist items`;
  // The key dates only where the page counts them (the case page's Timeline card count); the builder's panel has none.
  const dateWords = keyDates === null ? "" : keyDates === 0 ? "; no key dates yet" : keyDates === 1 ? "; 1 key date" : `; ${keyDates} key dates`;
  return `Checked: ${documentWords}${linkedWords}${dateWords}.`;
}

/** The check found nothing missing, unclear or mismatched (E8; it was "Nothing to check right now"). */
export const REVIEW_NOTHING_FOUND = "Nothing missing, unclear or mismatched was found.";

export function stageInWords(stage: string): string {
  return getStageLabel(stage as UniversalStage) || "Not confirmed yet";
}

/** The side in words, the same on every page: sideLabelOf (caseFile/sideWords.ts, owned by side.ts). Empty when the side is not known. */
export function roleInWords(side: Side | null, court: string | null | undefined): string {
  return sideLabelOf(side, court);
}

const DOCUMENT_WORDS: Record<string, string> = {
  // "plaintiffs-claim" has no copy here: its one label is the form's (guidedFields.ts), read through optionWords.
  "affidavit-service": "Affidavit of Service filed with the court",
  "statement-claim": "Statement of Claim filed or served",
  "statement-defence": "Statement of Defence filed or received",
  "notice-application": "Notice of Application filed or received",
  "notice-motion": "Notice of Motion filed or received",
};
export function documentInWords(document: string): string {
  return DOCUMENT_WORDS[document] ?? optionWords(document) ?? document.replace(/-/g, " ");
}
