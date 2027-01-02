"use client";

import Link from "next/link";
import { CASE_DETAILS_ANCHOR, CASE_DETAILS_LINK, FORMS_HEADER } from "@/src/lib/case-system/copy/caseWords";
import { formsHeaderOf } from "@/src/lib/case-system/caseFile/formsHeader";
import { amountAttrs } from "@/src/lib/case-system/caseFile/amounts";
import { FormLine, OneFormOpen, type FormLineForm } from "../../_components/CaseFormLines";
import { howStepsCome, stepsInOrder, stepTitleOf } from "@/src/lib/case-system/stage-map/stepsInOrder";
import { FORMS_STEPS } from "@/src/lib/case-system/copy/flowCopy";
import { practicalFor, withoutDivorceApplication, type PracticalCourt } from "@/src/lib/content-library/nextStepPractical";
import FormsWorkspace from "../../../forms/FormsWorkspace";
import { useCaseHome } from "../../_components/CaseHomeContext";
import { caseStageLine } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { stepOfficeOf } from "@/src/lib/case-system/caseFile/courtCity";
import { ownClaimOf } from "@/src/lib/case-system/results/scResults";
import { casePracticalOf } from "../../_components/casePractical";
import TermsExplained from "@/app/_components/TermsExplained";
import NextStepPractical from "../../../_components/NextStepPractical";
import OwnClaimCard from "../../../_components/OwnClaimCard";

/**
 * Forms: one line per form, one open at a time (site owner, fix list of 22 Dec 2026, item 3; CaseFormLines.tsx): the forms
 * the person's own step names first (so the Defence a served defendant was just told about is at the top), then the steps
 * that usually come next, the later steps folded, and the whole court catalogue folded at the bottom ("All court forms",
 * owner's answer of 22 Dec 2026). Under the step's lines, its fee, where to file and how to serve, from the one card
 * (NextStepPractical) with the forms the lines already list left out; the own claim's card the same way (the fee on every
 * page, site owner, 7 and 15 Dec 2026).
 */
export default function CaseFormsSection() {
  // The step the user picked, or the one the overview suggests for their stage (CaseHome.stepId).
  const { caseRecord, courtPath, stepId, record, responding } = useCaseHome();
  // The step's forms and fees with the case's own inputs (side, time ran out, court office, who is served, the person's words,
  // the notice step): the one function the Case file's fee line reads too (casePractical.ts; D2 part 2), so neither page
  // works the inputs out on its own.
  const { practical, userWords, city, noticeStepId, notices, caseFile, notMarried, sideKnown, timeRanOut, office, courtCity, served } = casePracticalOf({ master: caseRecord.master_result, courtPath, stepId, city: record.city, responding });

  // The court's steps for the person's side, in order (stage-map/stepsInOrder.ts, read from the stage sequence; round of 10 Dec
  // 2026, Part 4.2), each with its forms from the one owner (practicalFor), the step's own court office and who is served.
  const order = courtPath && stepId ? stepsInOrder(stepId, responding) : null;
  // The person's step in the words every page says it: the time-ran-out line when its time is counted (stepDeadlines.ts
  // caseStageLine, as the Timeline and the case page), else its words without dates (live run of #794, stories 5 and 17).
  const currentTitle = order ? caseStageLine(caseRecord.master_result, courtPath, order.current) ?? stepTitleOf(order.current) : "";
  // One line per form: a form already listed (at the person's step or a step above) is not listed again.
  const listed = new Set<string>();
  const firstTime = (forms: readonly FormLineForm[]) => forms.filter((form) => { const key = `${form.court}-${form.number}`; if (listed.has(key)) return false; listed.add(key); return true; });
  // The person's own step: its forms carry data-fact (the agreement check reads them); Form 10A after the person being sued's
  // yes is another, optional step's form (data-other-step; fix/own-claim-card-tags).
  const ownForms = firstTime(practical?.forms ?? []);
  const ownClaimForm = courtPath === "small-claims" && ownClaimOf(caseFile) === "yes" ? firstTime([{ court: "small-claims", number: "10A" }]) : [];
  // The one header line's parts (formsHeader.ts), over the same confirmed case file and court office the cards read.
  const header = formsHeaderOf(caseFile, courtCity);
  // The forms the lines list, left out of the cards below (practicalKeys), so each form is listed once.
  const listedKeys = [...listed].map((key) => `form:${key}`);
  // What brings each later step, in the map's own words (stepsInOrder.ts howStepsCome; retest of test B, item 9).
  const comes = order ? howStepsCome(order) : {};
  const otherStep = (id: string) => {
    const forms = firstTime(withoutDivorceApplication(practicalFor(id, courtPath as PracticalCourt, city, responding, userWords, noticeStepId, { sideKnown, courtCity: stepOfficeOf(caseFile, id).city, served, notices }), notMarried)?.forms ?? []);
    return (
      <li key={id} data-testid="forms-step" data-step={id} className="space-y-2">
        <p className="font-semibold text-[#16302b]"><TermsExplained text={stepTitleOf(id)} court={courtPath} /></p>
        {comes[id] ? <p data-testid="forms-step-when" className="text-sm text-[#4d675f]">{FORMS_STEPS.mayComeIf} <TermsExplained text={comes[id]!.when} court={courtPath} /></p> : null}
        {/* Another step's forms: data-other-step, never data-fact, so the agreement check reads only the person's own step. */}
        {forms.length
          ? <ul className="space-y-2">{forms.map((form) => <FormLine key={`${form.court}-${form.number}`} form={form} marks={{ "data-other-step": "form" }} />)}</ul>
          : <p className="text-sm text-[#4d675f]">{FORMS_STEPS.noForm}</p>}
      </li>
    );
  };

  return (
    <OneFormOpen>
    <div className="space-y-6">
      {/* What the case holds lives on the Overview only; this tab says it in ONE line and links there, never a list (site owner,
          19 Dec 2026, BIG TEST 1 item 9; 22 Dec 2026: "You're suing TEST Rideau Auto Care Inc. for $8,895 · Ottawa court office ·
          Your case details"). Each part from its one owner (formsHeader.ts); a part the case does not hold is left out. */}
      <p data-testid="forms-case-line" className="text-sm text-[#16302b]">
        {header.side ? (
          <>
            <span data-fact="side">{header.side === "bringing" ? FORMS_HEADER.suing : header.party ? FORMS_HEADER.suedBy : FORMS_HEADER.sued}</span>
            {header.party ? <> <span data-fact="otherParty" data-party-name="">{header.party}</span></> : null}
            {header.amount ? <> {FORMS_HEADER.for} <span {...amountAttrs("own")}>{header.amount}</span></> : null}
            {FORMS_HEADER.sep}
          </>
        ) : null}
        {header.office ? <><span data-fact="courtOffice">{header.office}</span> {FORMS_HEADER.office}{FORMS_HEADER.sep}</> : null}
        <Link data-testid="case-details-link" href={`/cases/${encodeURIComponent(caseRecord.id)}#${CASE_DETAILS_ANCHOR}`} className="font-semibold text-[#2f7d67] underline">{CASE_DETAILS_LINK}</Link>
      </p>
      {order ? (
        <section data-testid="forms-step-by-step" className="space-y-4 rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#10231f]">{FORMS_STEPS.heading}</h2>
          <p className="text-sm text-[#4f685f]">{FORMS_STEPS.intro}</p>
          {/* The section the acceptance harness reads for the person's own step. */}
          <div data-testid="forms-for-next-step" className="space-y-2 rounded-2xl border-2 border-[#2f7d67] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">{FORMS_STEPS.current}</p>
            <h3 className="font-semibold text-[#16302b]"><TermsExplained text={currentTitle} court={courtPath} /></h3>
            {ownForms.length || ownClaimForm.length ? (
              <ul className="space-y-2">
                {ownForms.map((form) => <FormLine key={`${form.court}-${form.number}`} form={form} marks={{ "data-fact": "form" }} />)}
                {ownClaimForm.map((form) => <FormLine key="own-claim" form={form} marks={{ "data-other-step": "form" }} />)}
              </ul>
            ) : <p className="text-sm text-[#4d675f]">{FORMS_STEPS.noForm}</p>}
            {/* The step's fee, where to file and how to serve: the one card, its forms left out (the lines above list them). */}
            {stepId && courtPath ? (
              <NextStepPractical
                stepId={stepId}
                court={courtPath}
                city={city}
                courtCity={courtCity}
                courtCityBelongs={office.belongs}
                courtCityWillFile={office.willFile}
                served={served}
                responding={responding}
                story={userWords}
                noticeStepId={noticeStepId}
                notices={notices}
                notMarried={notMarried}
                sideKnown={sideKnown}
                timeRanOut={timeRanOut}
                leaveOut={listedKeys}
              />
            ) : null}
          </div>
          {/* The next one or two steps; the rest, judgment and enforcement among them, fold (stepsInOrder.ts soon and later;
              round of 15 Dec 2026, F6). */}
          {order.soon.length ? (
            <div data-testid="forms-steps-next">
              <h3 className="font-semibold text-[#16302b]">{FORMS_STEPS.next}</h3>
              <ol className="mt-2 space-y-3">{order.soon.map((id) => otherStep(id))}</ol>
            </div>
          ) : null}
          {order.later.length ? (
            <details data-testid="forms-steps-later">
              <summary className="cursor-pointer text-sm font-semibold text-[#2f7d67]">{FORMS_STEPS.later}</summary>
              <ol className="mt-2 space-y-3">{order.later.map((id) => otherStep(id))}</ol>
            </details>
          ) : null}
          {order.openEnded ? <p data-testid="forms-steps-open-ended" className="text-sm text-[#4d675f]">{FORMS_STEPS.openEnded}</p> : null}
        </section>
      ) : null}
      {/* The person being sued's own claim, after their yes: its deadline and fees, the same card as the Overview (site owner,
          15 Dec 2026: "Filing a defendant's claim: $108" on every page); Form 10A is its line above. */}
      {courtPath === "small-claims" ? <OwnClaimCard record={caseFile} shownStepId={stepId ?? null} city={city} alsoLeaveOut={listedKeys} className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm" /> : null}
      {/* The whole court catalogue, folded at the bottom (owner's answer of 22 Dec 2026); the step's forms lead it. */}
      <details data-testid="forms-all" className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
        <summary className="cursor-pointer text-lg font-bold text-[#10231f]">{FORMS_STEPS.all}</summary>
        <div className="mt-4">
          <FormsWorkspace caseId={caseRecord.id} courtPath={caseRecord.court_path} embedded leadForms={practical?.leadForms ?? []} hideMarriedOnly={notMarried} noStepHref={stepId ? null : `/cases/${encodeURIComponent(caseRecord.id)}#next-heading`} />
        </div>
      </details>
    </div>
    </OneFormOpen>
  );
}
