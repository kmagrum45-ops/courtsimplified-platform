"use client";

/**
 * THE FORMS TAB'S "MISSING INFORMATION" (round of 15 Dec 2026, B8): for each form of the step the case is offered filled,
 * what its boxes still need, in the filled form's own words and with the same "Add it" link (FilledForm.tsx addWords).
 * Read from the filler (forms/formBlanks.ts formBlanksOf), never from an analysis list. No form of the step filled from the
 * case: nothing is drawn (the tab said no missing information was flagged while two boxes were empty). No step chosen: the
 * owner's sentence, its first words the link to the step (owner, 16 Dec 2026: "never blank").
 *
 * States no law. No model. Checked by test:filled-form-reachable check 7.
 */
import { addWords } from "./FilledForm";
import type { CaseFill } from "./FillFromCase";
import { formBlanksOf } from "../../src/lib/case-system/forms/formBlanks";
import { ALL_BOXES_FILLED, CHOOSE_STEP_FOR_BLANKS } from "../../src/lib/case-system/copy/flowCopy";

export default function FormBlanks({ fill, court, numbers, noStepHref = null }: { fill: CaseFill | null; court: string; numbers: readonly string[]; noStepHref?: string | null }) {
  if (noStepHref) {
    return (
      <div data-testid="forms-missing" data-forms="" className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-[#10231f]">Missing information</h2>
        <p data-testid="forms-missing-no-step" className="mt-4 rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-sm text-[#4f685f]">
          <a href={noStepHref} className="font-semibold underline">{CHOOSE_STEP_FOR_BLANKS.link}</a>{CHOOSE_STEP_FOR_BLANKS.rest}.
        </p>
      </div>
    );
  }
  const forms = formBlanksOf(fill?.ctx, court, numbers);
  if (!fill || !forms.length) return null;
  const blanks = forms.flatMap(({ map, blanks }) => blanks.map((blank) => ({ map, blank })));
  return (
    <div data-testid="forms-missing" data-forms={forms.map(({ map }) => map.number).join(" ")} className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-[#10231f]">Missing information</h2>
      <div className="mt-4 space-y-2 text-sm">
        {blanks.length ? (
          blanks.map(({ map, blank }) => (
            <p key={`${map.id}:${blank.what}`} data-testid="forms-missing-box" data-form={map.number} data-what={blank.what} className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-[#4f685f]">
              <span className="font-semibold">Form {map.number}: </span>
              {blank.what}.{" "}
              <a href={fill.addHref(blank.addAt, blank.fact)} className="font-semibold underline">{addWords(blank.addAt, blank.fact)}</a>
            </p>
          ))
        ) : (
          <p data-testid="forms-missing-none" className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-[#4f685f]">{ALL_BOXES_FILLED}</p>
        )}
      </div>
    </div>
  );
}
