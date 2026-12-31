/**
 * A FILLED FORM'S COUNTS, FOR ITS ONE LINE ON THE FORMS TAB (site owner, fix list of 22 Dec 2026, item 3: "Form 7A:
 * Plaintiff's Claim, 25 boxes filled, 3 to fill by hand").
 *
 * Read from the one filler (formMap.ts fillForm), so the line says what the opened form shows: "filled" is a box the case
 * fills; "to fill by hand" is a box the person must complete themselves (one the case does not hold yet, "missing", or one
 * the site leaves blank, "blank"). A box only some people fill (a second name, a representative; "not-given") is neither:
 * the opened form folds those as optional. A court office box (the office's name, address or phone; formMap.ts
 * `courtOffice`) is never one the person must fill, so it is in neither count (the owner's round of 25 Dec 2026, item 12:
 * "The box count shows only boxes the person must fill (not court office or clerk boxes)"), as the preparation bar counts
 * (caseCheck.ts barBoxesOf). Pure: no AI, no network.
 */
import { fillForm, type BoxResult, type FormContext, type FormMapDefinition } from "./formMap";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";

export type BoxCounts = { filled: number; byHand: number };

/**
 * The boxes the opened form lists (FilledForm.tsx), in the form's order: every box but a person-only box for a company (a
 * first or second name, "under 18": "Not used for a company."). Such a box is not the person's to fill and is never listed
 * (the owner's line R16: "No 'under 18' note appears for a company party"; Lane B's regression of 30 Dec 2026, T5 and M-1:
 * "Defendant under 18 years of age: Left blank: Not used for a company."). It stays empty on the official form.
 */
export function listedBoxes(map: FormMapDefinition, ctx: FormContext): BoxResult[] {
  return fillForm(map, ctx).filter((result) => !(result.state === "blank" && result.why === FORM_BOX_WHY.notForCompany));
}

/**
 * The two counts of the boxes listed (listedBoxes), one for the Forms list's line and the opened form alike (found 3 of Lane
 * B's regression of 30 Dec 2026: the list said "21 boxes filled, 15 to fill by hand" and the opened form "1 box still needs
 * something from you"). A court office box is in neither count.
 */
export function boxCounts(map: FormMapDefinition, ctx: FormContext): BoxCounts {
  const results = listedBoxes(map, ctx).filter((result) => { const entry = map.boxes[result.box]; return !(entry?.kind === "fill" && entry.courtOffice); });
  return {
    filled: results.filter((result) => result.state === "filled").length,
    byHand: results.filter((result) => result.state === "missing" || result.state === "blank").length,
  };
}
