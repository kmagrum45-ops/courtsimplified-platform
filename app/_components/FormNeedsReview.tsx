/**
 * The "Needs review" note for a form whose filling the site owner has not reviewed (round of 15 Dec 2026, B7: Form 10A's
 * note showed on page 2 and not on the Overview). The one place it is drawn: the form map says it (`needsReview`), and
 * every place a form is offered or shown draws this, the fill button (FillFromCase.tsx) and the filled form
 * (FilledForm.tsx), so the note is the same everywhere. test:form-maps check 23.
 */
import { FORM_NEEDS_REVIEW } from "../../src/lib/case-system/copy/flowCopy";
import type { FormMapDefinition } from "../../src/lib/case-system/forms/formMap";

export function FormNeedsReview({ map }: { map: Pick<FormMapDefinition, "number" | "needsReview"> }) {
  if (!map.needsReview) return null;
  return <p data-testid="form-needs-review" data-form={map.number} className="text-sm text-[#8a4b12]">{FORM_NEEDS_REVIEW(`Form ${map.number}`)}</p>;
}
