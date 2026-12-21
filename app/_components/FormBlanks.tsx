"use client";

/**
 * THE FORMS TAB'S "MISSING INFORMATION" (round of 15 Dec 2026, B8): for each form of the step the case is offered filled,
 * what its boxes still need, in the filled form's own words and with the same "Add it" link (FilledForm.tsx addWords).
 * Read from the case check (caseReview/caseCheck.ts caseCheckOf, its form-blank items: the filler's own missing boxes, forms/formBlanks.ts
 * formBlanksOf), the one owner "Check my case file" and "To check before filing" also show (BIG TEST 1, item 3); never from an analysis list. No form of the step filled from the
 * case: nothing is drawn (the tab said no missing information was flagged while two boxes were empty). No step chosen: the
 * owner's sentence, its first words the link to the step (owner, 16 Dec 2026: "never blank").
 *
 * States no law. No model. Checked by test:filled-form-reachable check 7.
 */
import { addWords } from "./FilledForm";
import type { AddPlace } from "../../src/lib/case-system/forms/formMap";
import type { CaseFill } from "./FillFromCase";
import type { CaseCheck } from "../../src/lib/case-system/caseReview/caseCheck";
import { ALL_BOXES_FILLED, CHOOSE_STEP_FOR_BLANKS } from "../../src/lib/case-system/copy/flowCopy";

export default function FormBlanks({ fill, check, noStepHref = null }: { fill: CaseFill | null; check: CaseCheck | null; noStepHref?: string | null }) {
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
  const forms = check ? check.checked.forms : [];
  if (!fill || !check || !forms.length) return null;
  const blanks = check.items.filter((item) => item.kind === "form-blank" && item.fix && item.fix.place !== "documents" && item.fix.place !== "fact");
  return (
    <div data-testid="forms-missing" data-forms={forms.map((form) => form.number).join(" ")} className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-[#10231f]">Missing information</h2>
      <div className="mt-4 space-y-2 text-sm">
        {blanks.length ? (
          blanks.map((item) => {
            const fix = item.fix as { place: AddPlace; fact: string };
            return (
              <p key={item.id} data-testid="forms-missing-box" data-form={item.form} data-what={item.what} className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-[#4f685f]">
                <span className="font-semibold">Form {item.form}: </span>
                {item.what}.{" "}
                <a href={fill.addHref(fix.place, fix.fact)} className="font-semibold underline">{addWords(fix.place, fix.fact)}</a>
              </p>
            );
          })
        ) : (
          <p data-testid="forms-missing-none" className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-[#4f685f]">{ALL_BOXES_FILLED}</p>
        )}
      </div>
    </div>
  );
}
