"use client";

import { knownSideOf } from "@/src/lib/case-system/caseFile/caseFile";
import Link from "next/link";
import CaseFactsPanel from "../../_components/CaseFactsPanel";
import NextStepPractical from "../../../_components/NextStepPractical";
import { practicalFor, withoutDivorceApplication, type PracticalCourt } from "@/src/lib/content-library/nextStepPractical";
import FormsWorkspace from "../../../forms/FormsWorkspace";
import { userWordsOf } from "@/src/lib/content-library/forms/formsInText";
import { useCaseHome } from "../../_components/CaseHomeContext";
import { stageAfterTimeRanOut } from "../../../builder/_components/StageAnswerPanel";
import { caseDeadlines } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { todayInOntario } from "@/src/lib/case-system/dates";
import { noticeStepForCase } from "@/src/lib/case-system/caseStep";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { hidesMarriedOnly } from "@/src/lib/case-system/family/marriedOnly";
import { stepOfficeOf } from "@/src/lib/case-system/caseFile/courtCity";
import { servedPartiesOf } from "@/src/lib/case-system/caseFile/otherParty";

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

  return (
    <div className="space-y-6">
      {/* What the case holds (side, other party, amount, court office, ...), the one panel the case page draws, above the forms. */}
      <CaseFactsPanel />
      {/* A notice step has no form of its own but names the claim form that
          follows it (walkthrough 2026-10-14, SW: no step section, so the
          catalogue's Form 1A led). */}
      {practical && (practical.forms.length > 0 || practical.afterNotice.length > 0) && courtPath ? (
        <section data-testid="forms-for-next-step" className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#10231f]">Forms for your next step</h2>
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
      {/* The step's forms (and the claim form after a notice) lead the
          catalogue; the rest follow, all still listed. */}
      <FormsWorkspace caseId={caseRecord.id} courtPath={caseRecord.court_path} embedded leadForms={practical?.leadForms ?? []} hideMarriedOnly={notMarried} />
    </div>
  );
}
