/**
 * A FILLED FORM'S COUNTS, FOR ITS ONE LINE ON THE FORMS TAB (site owner, fix list of 22 Dec 2026, item 3: "Form 7A:
 * Plaintiff's Claim, 25 boxes filled, 3 to fill by hand").
 *
 * Read from the one filler (formMap.ts fillForm), so the line says what the opened form shows: "filled" is a box the case
 * fills; "to fill by hand" is a box the person must complete themselves (one the case does not hold yet, "missing", or one
 * the site leaves blank, "blank"). A box only some people fill (a second name, a representative; "not-given") is neither:
 * the opened form folds those as optional. Pure: no AI, no network.
 */
import { fillForm, type FormContext, type FormMapDefinition } from "./formMap";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";

export type BoxCounts = { filled: number; byHand: number };

export function boxCounts(map: FormMapDefinition, ctx: FormContext): BoxCounts {
  const results = fillForm(map, ctx);
  return {
    filled: results.filter((result) => result.state === "filled").length,
    // A person-only box for a company ("Not used for a company.") is not one to fill by hand (item 7 of 24 Dec 2026).
    byHand: results.filter((result) => result.state === "missing" || (result.state === "blank" && result.why !== FORM_BOX_WHY.notForCompany)).length,
  };
}
