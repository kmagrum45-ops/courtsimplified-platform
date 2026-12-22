"use client";

/**
 * ONE LINE PER FORM ON THE FORMS TAB, ONE FORM OPEN AT A TIME (site owner, fix list of 22 Dec 2026, item 3: "Forms tab: one
 * line per form ('Form 7A: Plaintiff's Claim, 25 boxes filled, 3 to fill by hand' + 'Open'), one form open at a time").
 *
 * A line names the form by its number and the court's own title (officialFormLink.ts officialFormFor) and, for a form the
 * case fills (forms/fillable.ts fillableMap), its counts from the one filler (forms/boxCounts.ts over formMap.ts fillForm),
 * so the line says what the opened form shows. "Open" shows the filled form (FilledForm / FilledForm7A, the same filler
 * "Fill in Form N from my case" opens) and the court's own PDF and Word links; opening one closes the one open before
 * (`useOneOpen`, shared by every line of the page). The case's form context is the case layout's (FillFromCaseContext).
 *
 * States no law. No model.
 */
import { createContext, useContext, useState, type ReactNode } from "react";
import FilledForm from "../../_components/FilledForm";
import FilledForm7A from "../../_components/FilledForm7A";
import { FormNeedsReview } from "../../_components/FormNeedsReview";
import { FillFromCaseContext } from "../../_components/FillFromCase";
import { fillableMap } from "@/src/lib/case-system/forms/fillable";
import { boxCounts } from "@/src/lib/case-system/forms/boxCounts";
import { officialFormFor } from "@/src/lib/content-library/forms/officialFormLink";
import { FORMS_STEPS } from "@/src/lib/case-system/copy/flowCopy";
import { Source, type StepForm } from "../../_components/NextStepPractical";

type OneOpen = { open: string | null; setOpen: (key: string | null) => void };
const OneOpenContext = createContext<OneOpen | null>(null);

/** The page's one open form: every line under it shares it, so opening one closes the other. */
export function OneFormOpen({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  return <OneOpenContext.Provider value={{ open, setOpen }}>{children}</OneOpenContext.Provider>;
}

/** A form the line shows: a step's form (its court, number, and the rule's condition for it when the step names one). */
export type FormLineForm = Pick<StepForm, "court" | "number" | "note">;

export function FormLine({ form, marks }: { form: FormLineForm; marks: Record<string, string | undefined> }) {
  const fill = useContext(FillFromCaseContext);
  const shared = useContext(OneOpenContext);
  const [ownOpen, setOwnOpen] = useState(false);
  const key = `${form.court}/${form.number}`;
  const isOpen = shared ? shared.open === key : ownOpen;
  const toggle = () => (shared ? shared.setOpen(isOpen ? null : key) : setOwnOpen(!isOpen));
  const official = officialFormFor(form.court, form.number);
  const map = fillableMap(fill?.ctx, form.court, form.number);
  const counts = map && fill?.ctx.sideKnown ? boxCounts(map, fill.ctx) : null;
  const title = official?.title ?? map?.title ?? "";
  return (
    <li {...marks} data-testid="form-line" data-form={form.number} data-filled={counts ? counts.filled : undefined} data-by-hand={counts ? counts.byHand : undefined} className="rounded-xl border border-[#e3ede8] p-3 text-sm text-[#16302b]">
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span data-testid="form-line-words" className="font-semibold">{FORMS_STEPS.line(form.number, title, counts)}</span>
        <button type="button" data-testid="form-line-open" aria-expanded={isOpen} onClick={toggle} className="rounded-full border border-[#2f7d67] bg-white px-4 py-1.5 text-sm font-semibold text-[#2f7d67]">
          {isOpen ? FORMS_STEPS.close : FORMS_STEPS.open}
        </button>
      </span>
      {isOpen ? (
        <div data-testid="form-line-opened" className="mt-3 space-y-2">
          {/* The rule's condition for this form, with its source (Form 13 on a responding step, r. 13 (1) (b); legal review 2026-10-14). */}
          {form.note ? <p data-testid="next-step-form-note" className="text-[#4d675f]">{form.note.say}<Source cite={form.note.cite} /></p> : null}
          {official?.pdf || official?.docx ? (
            <p className="text-[#4d675f]">
              {official?.pdf ? <a href={official.pdf} target="_blank" rel="noreferrer" className="font-semibold text-[#2f7d67] underline">PDF</a> : null}
              {official?.docx ? <a href={official.docx} target="_blank" rel="noreferrer" className="ml-3 font-semibold text-[#2f7d67] underline">Word</a> : null}
            </p>
          ) : null}
          {map && fill ? (
            // The testid and data-form are the ones the acceptance harness reads for a form filled from the case.
            <div data-testid="forms-tab-filled" data-form={map.id}>
              <FormNeedsReview map={map} />
              {map.id === "small-claims/7A"
                ? <FilledForm7A ctx={fill.ctx} caseId={fill.caseId} addHref={fill.addHref} />
                : <FilledForm map={map} ctx={fill.ctx} caseId={fill.caseId} addHref={fill.addHref} reviewNote={false} />}
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
