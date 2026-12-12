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

/**
 * The Overview's Timeline card (round of 10 Dec 2026, Part 1.3): what the Timeline tab lists, its key dates
 * (caseRecord.ts keyDatesOf) and the steps recorded there. It said "0 steps recorded" while the tab listed four key
 * dates. The steps are named when there are any, or when the case holds no key date; null while they load.
 */
export function timelineCountWords(keyDates: number, steps: number | null): string {
  const parts: string[] = [];
  if (keyDates) parts.push(keyDates === 1 ? "1 key date" : `${keyDates} key dates`);
  if (steps !== null && (steps > 0 || !keyDates)) parts.push(steps === 1 ? "1 step recorded" : `${steps} steps recorded`);
  return parts.length ? parts.join(", ") : "What has happened so far, in order";
}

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
