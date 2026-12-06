/**
 * THE BROAD STAGE THE FORMS PAGE MATCHES FORMS TO, from the person's side the one owner gives (site owner, 6 Dec 2026;
 * places list docs/status/places/fix-side-forms.md, row 69).
 *
 * The form-applicability route and the Forms tab each read this stage by a rule of their own: the confirmed stage first,
 * then the start answer (the opposite order to caseFile/side.ts), so one case could match forms for the side it had
 * confirmed while every other page read the start answer. Now both call here: the side the case file holds (side.ts order:
 * the start answer, a confirmed "responding", the chat's role, a form's box, a confirmed "starting-case") gives the stage
 * ("starting-case" / "responding", side.ts stageOfSide). Only when the side is not known is an older analysis stage read.
 *
 * Pure. States no law.
 */
import { caseFileOfMaster } from "../caseFile/caseFileOfMaster";
import { knownSideOf } from "../caseFile/caseFile";
import { stageOfSide } from "../caseFile/side";

const record = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

export function formsStageOf(master: unknown, area: string | null | undefined): string {
  const side = stageOfSide(knownSideOf(caseFileOfMaster(master, area)));
  if (side) return side;
  // The side is not known: an older analysis stage, as before. The older assembly copy (caseSystemAssembly.proceduralState)
  // was retired on 2026-10-14 (CLAUDE.md s. 2a, one copy).
  const root = record(master);
  const masterCase = record(root.masterCase);
  for (const source of [root, masterCase]) for (const key of ["stage", "proceduralStage", "currentStage"]) { const value = text(source[key]); if (value) return value; }
  return "";
}
