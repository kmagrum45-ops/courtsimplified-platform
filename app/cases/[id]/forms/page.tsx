"use client";

import { knownSideOf } from "@/src/lib/case-system/caseFile/caseFile";
import Link from "next/link";
import CaseFactsPanel from "../../_components/CaseFactsPanel";
import NextStepPractical, { StepFormRow } from "../../../_components/NextStepPractical";
import { stepsInOrder, stepTitleOf } from "@/src/lib/case-system/stage-map/stepsInOrder";
import { FORMS_STEPS } from "@/src/lib/case-system/copy/flowCopy";
import { practicalFor, withoutDivorceApplication, type PracticalCourt } from "@/src/lib/content-library/nextStepPractical";
import FormsWorkspace from "../../../forms/FormsWorkspace";
import { userWordsOf } from "@/src/lib/content-library/forms/formsInText";
import { useCaseHome } from "../../_components/CaseHomeContext";
import { stageAfterTimeRanOut } from "../../../builder/_components/StageAnswerPanel";
import { caseDeadlines, caseStageLine } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { todayInOntario } from "@/src/lib/case-system/dates";
import { noticeStepForCase } from "@/src/lib/case-system/caseStep";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { hidesMarriedOnly } from "@/src/lib/case-system/family/marriedOnly";
import { stepOfficeOf } from "@/src/lib/case-system/caseFile/courtCity";
import { servedPartiesOf } from "@/src/lib/case-system/caseFile/otherParty";
import OwnClaimCard from "../../../_components/OwnClaimCard";

/**
 * Forms: first the forms the user's own next step names (so the Defence a
 * served defendant was just told about is at the top, not inside a catalogue
 * of every form), then the full forms tool for this case's court.
 */
export default function CaseFormsSection() {
  // The step the user picked, or the one the overview suggests for their stage (CaseHome.stepId).
  const { caseRecord, courtPath, stepId, record, responding } = useCaseHome();
  const userWords = userWordsOf((caseRecord.master_result ?? {}).intakeData);
  // City and side from the one case record (2026-10-12), so the filing portal
  // and "your side's forms first" match the overview's card.
  const city = record.city;
  // The step's own forms, from the sourced next-step table (nextStepPractical.ts),
  // win over forms read out of the step's answer text: that text also names
  // forms for other cases ("Form 14B for a mortgage action") and for the other
  // side (walkthrough, 2026-10-08).
  // With the person's words and the case's notice step, as the Overview card
  // passes them (review 2026-10-13: without them this tab showed the forms,
  // fee notes and service lines for every kind of case on the step).
  const noticeStepId = noticeStepForCase(caseRecord.master_result, courtPath ?? null) ?? "";
  // Never married, as the person recorded it (the Family card): no Form 8A (B4; the same rule as the Overview card).
  const caseFile = caseFileOfMaster(caseRecord.master_result, courtPath);
  const notMarried = hidesMarriedOnly(caseFile);
  // The person's side, as the case file holds it (side.ts, the one owner's order): an either-side step leaves out the other
  // side's own form (onlyFor; site owner, 30 Nov 2026). Not the start answer alone (6 Dec 2026, row 90).
  const sideKnown = knownSideOf(caseFile) !== null;
  // The same time-ran-out the Overview's card works out (its deadlines, counted from the case's own dates), so the card here lists
  // the same forms and fee as the card there (round 20, fact "form" / "fee").
  const today = todayInOntario();
  const timeRanOut = Boolean(
    stepId && stageAfterTimeRanOut(stepId, caseDeadlines(caseRecord.master_result, courtPath, stepId).map((entry) => ({ id: entry.id, date: entry.date, statement: entry.what, statutory: entry.statutory })), today),
  );
  // Small Claims: the step's court office (caseFile/courtCity.ts stepOfficeOf, the owner the case page's card uses too) picks the filing portal and the offices listed, as on the Overview's
  // card (round of 10 Dec 2026, Part 3.4: this tab passed none, so Hamilton was shown the Toronto region's line).
  const office = stepId ? stepOfficeOf(caseFile, stepId) : { city: "", belongs: false };
  const courtCity = office.city;
  // Who the papers are served on, so the card shows only the ways to serve them (Part 3.3; the Overview's card does the same).
  const served = servedPartiesOf(caseFile);
  const practical =
    withoutDivorceApplication(courtPath && stepId ? practicalFor(stepId, courtPath as PracticalCourt, city, responding, userWords, noticeStepId, { sideKnown, timeRanOut, courtCity, served }) : null, notMarried);

  // The court's steps for the person's side, in order (stage-map/stepsInOrder.ts, read from the stage sequence; round of 10 Dec
  // 2026, Part 4.2), each with its forms from the one owner (practicalFor), the step's own court office and who is served.
  const order = courtPath && stepId ? stepsInOrder(stepId, responding) : null;
  // The person's step in the words every page says it: the time-ran-out line when its time is counted (stepDeadlines.ts
  // caseStageLine, as the Timeline and the case page), else its words without dates (live run of #794, stories 5 and 17).
  const currentTitle = order ? caseStageLine(caseRecord.master_result, courtPath, order.current) ?? stepTitleOf(order.current) : "";
  // A form already listed (at the person's step or an earlier step ahead) is named once more, short, never its whole line again
  // (live run of #794, story 11: Form 20C's line twice, at two enforcement steps).
  const listed = new Set((practical?.forms ?? []).map((form) => `${form.court}-${form.number}`));
  const otherStep = (id: string, ahead = false) => {
    const forms = withoutDivorceApplication(practicalFor(id, courtPath as PracticalCourt, city, responding, userWords, noticeStepId, { sideKnown, courtCity: stepOfficeOf(caseFile, id).city, served }), notMarried)?.forms ?? [];
    const again = (form: (typeof forms)[number]) => { const key = `${form.court}-${form.number}`; const seen = ahead && listed.has(key); if (ahead) listed.add(key); return seen; };
    return (
      <li key={id} data-testid="forms-step" data-step={id} className="rounded-2xl border border-[#e3ede8] p-4">
        <p className="font-semibold text-[#16302b]">{stepTitleOf(id)}</p>
        {/* Another step's forms: data-other-step, never data-fact, so the agreement check reads only the person's own step. */}
        {forms.length
          ? <ul className="mt-1 space-y-1 text-sm leading-6 text-[#16302b]">{forms.map((form) => again(form)
              ? <li key={`${form.court}-${form.number}`} data-other-step="form" data-form={form.number} data-listed-above="true">{FORMS_STEPS.listedAbove(form.number)}</li>
              : <StepFormRow key={`${form.court}-${form.number}`} form={form} marks={{ "data-other-step": "form" }} />)}</ul>
          : <p className="mt-1 text-sm text-[#4d675f]">{FORMS_STEPS.noForm}</p>}
      </li>
    );
  };

  return (
    <div className="space-y-6">
      {/* What the case holds (side, other party, amount, court office, ...), the one panel the case page draws, above the forms. */}
      <CaseFactsPanel />
      {/* A notice step has no form of its own but names the claim form that
          follows it (walkthrough 2026-10-14, SW: no step section, so the
          catalogue's Form 1A led). */}
      {order ? (
        <section data-testid="forms-step-by-step" className="space-y-4 rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#10231f]">{FORMS_STEPS.heading}</h2>
          <p className="text-sm text-[#4f685f]">{FORMS_STEPS.intro}</p>
          {order.before.length ? (
            <details data-testid="forms-steps-earlier">
              <summary className="cursor-pointer text-sm font-semibold text-[#2f7d67]">{FORMS_STEPS.earlier(order.before.length)}</summary>
              <ol className="mt-2 space-y-2">{order.before.map((id) => otherStep(id))}</ol>
            </details>
          ) : null}
          {practical && (practical.forms.length > 0 || practical.afterNotice.length > 0) ? null : (
            <div data-testid="forms-step-now" className="rounded-2xl border-2 border-[#2f7d67] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">{FORMS_STEPS.current}</p>
              <p className="font-semibold text-[#16302b]">{currentTitle}</p>
              <p className="mt-1 text-sm text-[#4d675f]">{FORMS_STEPS.noForm}</p>
            </div>
          )}
      {practical && (practical.forms.length > 0 || practical.afterNotice.length > 0) && courtPath ? (
        <section data-testid="forms-for-next-step" className="rounded-2xl border-2 border-[#2f7d67] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">{FORMS_STEPS.current}</p>
          <h3 className="font-semibold text-[#16302b]">{currentTitle}</h3>
          <p className="mt-1 text-sm text-[#4f685f]">
            What your next step takes: the form, the fee, where to file it and how to serve it.{" "}
            <Link href={`/cases/${encodeURIComponent(caseRecord.id)}`} className="font-semibold text-[#2f7d67] underline">
              Read that step
            </Link>
          </p>
          <NextStepPractical
            stepId={stepId}
            court={courtPath}
            city={city}
            courtCity={courtCity}
            courtCityBelongs={office.belongs}
            served={served}
            responding={responding}
            story={userWords}
            noticeStepId={noticeStepId}
            notMarried={notMarried}
            sideKnown={sideKnown}
            timeRanOut={timeRanOut}
          />
        </section>
      ) : null}
          {order.after.length ? (
            <div data-testid="forms-steps-next">
              <h3 className="font-semibold text-[#16302b]">{FORMS_STEPS.next}</h3>
              <ol className="mt-2 space-y-2">{order.after.map((id) => otherStep(id, true))}</ol>
            </div>
          ) : null}
          {order.openEnded ? <p data-testid="forms-steps-open-ended" className="text-sm text-[#4d675f]">{FORMS_STEPS.openEnded}</p> : null}
        </section>
      ) : null}
      {/* The person being sued's own claim, after their yes: page 2's card (its deadline, Form 10A and its fee), the same here
          (site owner, 15 Dec 2026: "Filing a defendant's claim: $108" was on page 2 only), read from the confirmed case file every form on this page reads
          (caseFileOfMaster: a story value not yet confirmed fills no box and counts no deadline, check 21). */}
      {courtPath === "small-claims" ? <OwnClaimCard record={caseFile} shownStepId={stepId ?? null} city={city} className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm" /> : null}
      {/* The step's forms (and the claim form after a notice) lead the
          catalogue; the rest follow, all still listed. */}
      <FormsWorkspace caseId={caseRecord.id} courtPath={caseRecord.court_path} embedded leadForms={practical?.leadForms ?? []} hideMarriedOnly={notMarried} noStepHref={stepId ? null : `/cases/${encodeURIComponent(caseRecord.id)}#next-heading`} />
    </div>
  );
}
