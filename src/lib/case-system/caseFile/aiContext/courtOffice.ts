/**
 * THE AI'S COURT OFFICE, FROM THE CASE FILE (owner's Round 20, rule R5, 7 Dec 2026): one file per fact, so each fact job fills its
 * own and no two jobs edit the same file; the index (index.ts) assembles them. NOT WIRED YET: this fact's job (Job 4a) gives it its one
 * owner, then sets CARRIES to true and returns the value READ from that owner, never worked out here. An AI call that needs the court office
 * reads it from caseContextForAi(), so the page and the AI get the same fact at the same time.
 */
import type { CaseFile } from "../caseFile";

/** True once this module returns the court office read from the fact's one owner. The index counts it ("facts the builder carries"). */
export const CARRIES = false;

export type CourtOfficeForAi = null;

export function courtOfficeForAi(_file: CaseFile): CourtOfficeForAi {
  return null;
}
