/**
 * THE FORMS' REAL BLANKS (round of 15 Dec 2026, B8): what each form the case's step offers filled from the case still needs,
 * read from the filler itself (fillForm's "missing" boxes), so the Forms tab's "Missing information" can never say nothing is
 * missing while a filled form says a box is (owner's Chrome test: the tab said no missing information was flagged while
 * the claim number and Form 10A's court office were missing; the tab read an old analysis list, masterResult.missingInformation).
 *
 * Which forms: the ones given (the step's lead forms), each only when the case is offered it filled (fillable.ts fillableMap:
 * the side's own form, Form 10A only after the person said they have that claim). A box missing on several pages of one
 * form (the claim number) is named once for that form.
 *
 * States no law. No model. Checked by test:filled-form-reachable check 7.
 */
import { fillableMap } from "./fillable";
import { fillForm, type AddPlace, type FormContext, type FormMapDefinition } from "./formMap";

export type FormBlank = { what: string; addAt: AddPlace; fact: string };

export function formBlanksOf(ctx: FormContext | null | undefined, court: string, numbers: readonly string[]): { map: FormMapDefinition; blanks: FormBlank[] }[] {
  // The side is not known: no form is filled (FilledForm asks the start question first), so nothing is listed as missing.
  if (!ctx?.sideKnown) return [];
  const done = new Set<string>();
  const forms: { map: FormMapDefinition; blanks: FormBlank[] }[] = [];
  for (const number of numbers) {
    const map = fillableMap(ctx, court, number);
    if (!map || done.has(map.id)) continue;
    done.add(map.id);
    const named = new Set<string>();
    const blanks: FormBlank[] = [];
    for (const result of fillForm(map, ctx)) {
      if (result.state !== "missing" || named.has(result.what)) continue;
      named.add(result.what);
      blanks.push({ what: result.what, addAt: result.addAt, fact: result.fact });
    }
    forms.push({ map, blanks });
  }
  return forms;
}
