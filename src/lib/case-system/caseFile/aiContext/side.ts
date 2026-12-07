/**
 * THE AI'S SIDE, FROM THE CASE FILE: read from the side's one owner (caseFile/side.ts retrievalSideOf over bringsTheCase / respondsToTheCase),
 * "plaintiff" or "defendant", null when the person's side is not known (never assumed). Carried since before Round 20 (aiCaseContext.ts).
 */
import { bringsTheCase, respondsToTheCase, type CaseFile } from "../caseFile";
import { retrievalSideOf } from "../side";

export const CARRIES = true;

export type SideForAi = "plaintiff" | "defendant" | null;

export function sideForAi(file: CaseFile): SideForAi {
  return retrievalSideOf(respondsToTheCase(file) ? "responding" : bringsTheCase(file) ? "bringing" : null);
}
