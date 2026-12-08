/**
 * THE AI'S FORM, FROM THE CASE FILE (owner's Round 20, rule R5, 7 Dec 2026): one file per fact, so each fact job fills its
 * own and no two jobs edit the same file; the index (index.ts) assembles them. WIRED (round 20, fact form): the forms are READ from the one owner (practicalFor through stepPractical.ts), never worked out here. An AI call that needs the form
 * reads it from caseContextForAi(), so the page and the AI get the same fact at the same time.
 */
import type { CaseFile } from "../caseFile";
import { practicalOfFile } from "../stepPractical";

/** True once this module returns the form read from the fact's one owner. The index counts it ("facts the builder carries"). */
export const CARRIES = true;

/** The forms of the person's step, as the owner lists them (practicalFor), or null when the step is not known yet. */
export type FormForAi = { court: string; number: string }[] | null;

export function formForAi(file: CaseFile): FormForAi {
  const view = practicalOfFile(file);
  return view ? view.forms.map((form) => ({ court: form.court, number: form.number })) : null;
}
