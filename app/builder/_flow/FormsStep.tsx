"use client";

/**
 * THE FORMS STEP (site owner, 26 Nov 2026): Form 7A filled from the record (FilledForm7A, the existing form map), Form 9A for
 * the person being sued, Form 10A only when they say they have their own claim, and the evidence people often gather for
 * the person's kind of claim as GENERAL INFORMATION in one grouped list (owner's change C): the kind's own evidence
 * categories (claimTypes.ts, each element's evidenceCategories, word for word), each category once. Nothing is marked
 * missing and nothing is compared with the person's facts (CLAUDE.md s. 3). Layout only.
 */
import { useMemo } from "react";
import { StepFrame } from "./StepFrame";
import { useFlowRecord } from "./useFlowRecord";
import FilledForm7A from "../../_components/FilledForm7A";
import { askedQuestionsOf } from "../../../src/lib/case-system/caseFile/caseFile";
import { formContextOfFile } from "../../../src/lib/case-system/forms/formContext";
import FilledForm from "../../_components/FilledForm";
import { FORM_9A } from "../../../src/lib/case-system/forms/maps/form9A";
import { FORM_10A } from "../../../src/lib/case-system/forms/maps/form10A";
import { writeAnswer } from "../../_components/caseWrite";
import { OFFER_CHOICES } from "../../../src/lib/case-system/copy/suggestionCopy";
import { evidenceForRecord, flowForm, OWN_CLAIM_ANSWER, ownClaimOf } from "../../../src/lib/case-system/results/scResults";
import { EVIDENCE_GENERAL, EVIDENCE_HEADING, FLOW_SEE_NEXT_STEP, FLOW_STEP_HEADINGS, FLOW_YES_NO, FORM_NEEDS_REVIEW, OWN_CLAIM_QUESTION } from "../../../src/lib/case-system/copy/flowCopy";

export function FormsStep({ onNext }: { onNext: () => void }) {
  const { record, recovery } = useFlowRecord();
  const ctx = useMemo(() => (record ? formContextOfFile(record, askedQuestionsOf(recovery?.getReview().checkpoint)) : null), [record, recovery]);
  const evidence = evidenceForRecord(record);
  const ownClaim = ownClaimOf(record);
  // An added answer, through the one writer: a Change after Confirm would cancel the confirmation and lose the next step.
  const answerOwnClaim = (words: string | null) => {
    if (!recovery) return;
    const held = recovery.read("builder", words ? "initialAnswers" : "initialUnknowns");
    if (words) writeAnswer(recovery, "builder", "initialAnswers", { ...(held && typeof held === "object" ? (held as Record<string, string>) : {}), [OWN_CLAIM_ANSWER]: words });
    else writeAnswer(recovery, "builder", "initialUnknowns", [...new Set([...(Array.isArray(held) ? (held as string[]) : []), OWN_CLAIM_ANSWER])]);
  };
  const choice = "rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]";
  return (
    <StepFrame step="forms" heading={FLOW_STEP_HEADINGS.forms}>
      {ctx ? (flowForm(record) === "small-claims/9A"
        ? <FilledForm map={FORM_9A} ctx={ctx} caseId={recovery?.getCaseId() ?? null} addHref={() => "?step=questions"} testId="filled-form-9a" />
        : <FilledForm7A ctx={ctx} caseId={recovery?.getCaseId() ?? null} addHref={() => "?step=questions"} />) : null}
      {/* The person being sued only: their own claim, asked once; Form 10A on yes (site owner, 28 Nov 2026). */}
      {recovery && ownClaim === "ask" ? (
        <div data-testid="own-claim-question" role="group" aria-label={OWN_CLAIM_QUESTION} className="rounded-2xl border border-[#d8e6df] bg-white p-4 text-sm">
          <p className="font-semibold text-[#16302b]">{OWN_CLAIM_QUESTION}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" data-testid="own-claim-yes" onClick={() => answerOwnClaim(FLOW_YES_NO[0])} className={choice}>{FLOW_YES_NO[0]}</button>
            <button type="button" data-testid="own-claim-no" onClick={() => answerOwnClaim(FLOW_YES_NO[1])} className={choice}>{FLOW_YES_NO[1]}</button>
            <button type="button" data-testid="own-claim-unsure" onClick={() => answerOwnClaim(null)} className={choice}>{OFFER_CHOICES.unsure}</button>
          </div>
        </div>
      ) : null}
      {ctx && ownClaim === "yes" ? (
        <div className="space-y-2">
          <p data-testid="form-needs-review" data-form="10A" className="text-sm text-[#8a4b12]">{FORM_NEEDS_REVIEW("Form 10A")}</p>
          <FilledForm map={FORM_10A} ctx={ctx} caseId={recovery?.getCaseId() ?? null} addHref={() => "?step=questions"} testId="filled-form-10a" />
        </div>
      ) : null}
      {evidence.length ? (
        <section data-testid="evidence-guidance" className="rounded-2xl border border-[#d8e6df] bg-white p-4">
          <h3 className="font-bold text-[#10231f]">{EVIDENCE_HEADING}</h3>
          <p className="mt-1 text-xs text-[#4d675f]">{EVIDENCE_GENERAL}</p>
          <ul className="mt-3 space-y-2">
            {evidence.map((category) => (
              <li key={category.name} data-testid="evidence-category" className="text-sm">
                <span className="font-semibold text-[#16302b]">{category.name}</span>: {category.why}
                {category.examples.length ? <span className="block text-xs text-[#4d675f]">{category.examples.join(" · ")}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {/* The way on to the results step (site owner, 27 Nov 2026: "Forms leads nowhere"). */}
      <div>
        <button type="button" data-testid="flow-see-next-step" onClick={onNext} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white">{FLOW_SEE_NEXT_STEP}</button>
      </div>
    </StepFrame>
  );
}
