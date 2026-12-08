/**
 * THE STEP'S FORMS AND FEES, FOR A CASE FILE (round 20, fact "form" and "fee"): the one call of the owner (nextStepPractical.ts practicalFor) made
 * from a case file alone: its step (the file's stage slot), its court and its side. Used by the AI context builder (aiContext/form.ts and fee.ts),
 * so the AI is told the same forms and fees the person's pages show, read from the owner and never worked out here. Pure; no form number or
 * amount is written here.
 */
import { knownSideOf, respondsToTheCase, type CaseFile } from "./caseFile";
import { practicalFor, type PracticalCourt, type PracticalView } from "../../content-library/nextStepPractical";

export function practicalOfFile(file: CaseFile): PracticalView | null {
  const court = file.area;
  if (court !== "small-claims" && court !== "civil" && court !== "family") return null;
  const stage = file.stage.state === "answered" ? String(file.stage.value ?? "") : "";
  if (!stage) return null;
  return practicalFor(stage, court as PracticalCourt, "", respondsToTheCase(file), "", "", { sideKnown: knownSideOf(file) !== null });
}
