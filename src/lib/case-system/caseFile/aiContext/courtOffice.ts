/**
 * THE AI'S COURT OFFICE, FROM THE CASE FILE (owner's Round 20, rule R5, 7 Dec 2026): read from the court office's one owner
 * (caseFile/courtCity.ts courtOfficeOf), never worked out here. An AI call that needs the court office reads it from caseContextForAi(),
 * so the page and the AI get the same fact, in the same words, at the same time.
 *   - null: the case holds no answer to the court office question (nothing filed yet, or not asked yet);
 *   - { notKnown: true }: the person said they are not sure;
 *   - { words, city }: the words every page shows ("Ottawa"), and the saved Small Claims city they name ("" when they name none);
 *     `fromStory` when it is read from the story and not yet confirmed (caseFile.ts storyPending; site owner, 9 Dec 2026).
 * Small Claims only: the question is asked once papers exist; never the city where the person lives.
 */
import type { CaseFile } from "../caseFile";
import { COURT_OFFICE_QUESTION, courtOfficeOf } from "../courtCity";

/** True once this module returns the court office read from the fact's one owner. The index counts it ("facts the builder carries"). */
export const CARRIES = true;

export type CourtOfficeForAi = null | { notKnown: true } | { notKnown: false; words: string; city: string; fromStory?: true };

export function courtOfficeForAi(file: CaseFile): CourtOfficeForAi {
  const office = courtOfficeOf(file);
  if (!office.held) return null;
  if (office.notKnown) return { notKnown: true };
  return { notKnown: false, words: office.words, city: office.city, ...(file.storyPendingAnswers?.[COURT_OFFICE_QUESTION] ? { fromStory: true as const } : {}) };
}
