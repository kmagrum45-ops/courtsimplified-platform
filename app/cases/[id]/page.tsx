"use client";

/**
 * Case overview: where the case is, what comes next, and what needs sorting
 * out. The page a user lands on after intake and every time they come back.
 *
 * Guides; never judges (CLAUDE.md section 2). It says which step the user is
 * at, what the rules say comes next, and counts their deadline from a date
 * they give. It never says how the case will go.
 *
 * Every stage shown is one the user confirmed. Until they have, the
 * confirmation is the first thing on the page and no next step renders
 * (section 4), exactly as in the builder.
 */

import { formatMomentForPerson } from "@/src/lib/case-system/dates";
import { factStatus } from "@/src/lib/case-system/caseFile/factStatus";
import { readStoredPicture, stepAndQuoteFromStory } from "@/src/lib/case-system/intake/caseReader";
import Link from "next/link";
import { useCallback, useContext, useEffect, useState } from "react";

import StageConfirmation from "../../builder/_components/StageConfirmation";
import StageAnswerPanel from "../../builder/_components/StageAnswerPanel";
import IntelligenceOverviewPanel from "../../builder/_components/IntelligenceOverviewPanel";
import CaseReviewPanel from "../../builder/_components/CaseReviewPanel";
import type { AnalysisResult, StoredCaseData, UniversalStage } from "../../builder/_components/builderTypes";
import { getStageLabel } from "../../builder/_components/builderTypes";
import {
  CONFIRMABLE_STAGES,
  settledStage,
  storyDatesOf,
  suggestedDatesFromAnswers,
  suggestedDatesFromEvents,
  type SuggestedDate,
} from "@/src/lib/case-system/casePosition";
import { readCaseDrafts } from "@/src/lib/case-system/drafts/caseDrafts";
import { positionSavesSettled, savePositionQueued } from "../../builder/_components/positionSave";
import { userWordsOf } from "@/src/lib/content-library/forms/formsInText";
import { authHeaders, builderHref, CaseCheckContext, useCaseHome } from "../_components/CaseHomeContext";
import { caseStageOf, caseStageWords, chosenStepWithSource, noticeStepForCase, stepStoryText } from "@/src/lib/case-system/caseStep";
import { stageRecordedFromAnswers, suggestionForSide } from "@/app/builder/_components/stageFromAnswers";
import { sideOf, situationOfCase } from "@/src/lib/case-system/situation/situation";
import { shownCaseFileOfMaster } from "@/src/lib/case-system/flow/flowCaseFile";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { claimKindOf, heldServiceWords, knownSideOf, unsureDateQuestions, withCaseFileDates } from "@/src/lib/case-system/caseFile/caseFile";
import { stageHeldElsewhere } from "@/src/lib/case-system/caseFile/stageHeld";
import { hidesMarriedOnly } from "@/src/lib/case-system/family/marriedOnly";
import { fullDayIn } from "@/src/lib/case-system/casePosition";
import CaseFactsPanel from "../_components/CaseFactsPanel";
import OwnClaimCard from "@/app/_components/OwnClaimCard";
import { EvidenceOftenGathered, ResultsBlocks } from "../../builder/_flow/ResultsBlocks";
import SafetyNotice from "@/app/_components/SafetyNotice";
import { findStage } from "@/src/lib/case-system/stage-map/stageMap";
import { caseDeadlines, caseStageLine } from "@/src/lib/case-system/caseFile/stepDeadlines";
import UpcomingDeadlines from "@/app/_components/UpcomingDeadlines";
import { keyDatesOf } from "@/src/lib/case-system/caseRecord";
import { DraftWaitingContext, FillFromCaseContext } from "@/app/_components/FillFromCase";
import { itemsNotInPreparation, type CaseCheckFix } from "@/src/lib/case-system/caseReview/caseCheck";
import { caseCheckHref } from "@/app/_components/useCaseCheck";
import PreparationBar from "@/app/_components/PreparationBar";
import CaseStrategySection from "@/app/_components/CaseStrategySection";
import CaseCheckList from "@/app/_components/CaseCheckList";
import { GO_TO_NEXT_STEP, timelineCountWords, CASE_DETAILS_ANCHOR } from "@/src/lib/case-system/copy/caseWords";

type EventsResponse = {
  events: Array<{
    id: string;
    event_type: string;
    title: string;
    occurred_at_normalized: string | null;
    date_certainty: string;
  }>;
  stage: { stage: string; basis: string[] };
  freshness: { state: string };
  freshnessMessage: string | null;
  inconsistencies: Array<{ id: string; observation: string; rule: string; ruleQuote: string; options: string[] }>;
};

type DocumentCounts = { total: number; dated: number; dateNeeded: number };

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

function asConfirmable(value: unknown): UniversalStage | null {
  return typeof value === "string" && (CONFIRMABLE_STAGES as readonly string[]).includes(value)
    ? (value as UniversalStage)
    : null;
}

/** The longest the Overview waits for its next-step card before showing as it is (the card's request has no other limit). */
const CARD_WAIT_MS = 20_000;

export default function CaseOverviewPage() {
  const { caseRecord, position, courtPath, responding, reload, record } = useCaseHome();
  // The step's forms and where each item of the case check is fixed (BIG TEST 1, item 3): the forms the Forms tab fills
  // (casePractical.ts, the one owner), a box's own place (FillFromCase.tsx addHref), the Documents tab, a fact's Change.
  const fill = useContext(FillFromCaseContext);
  // A drafted reason waiting to be chosen is the next thing to do: "Use these reasons" is then the filled button and this
  // link is outlined, filled again once the person chooses (the owner's decision 1 on #946, 25 Dec 2026).
  const draftWaiting = Boolean(useContext(DraftWaitingContext)?.waiting);
  // The case layout's one check (CaseCheckContext; useCaseCheck over the step's forms, casePractical.ts), the same the preparation
  // bar on every case page counts.
  const caseCheck = useContext(CaseCheckContext);
  const check = caseCheck?.check ?? null;
  const checkForms = caseCheck?.checkForms ?? [];
  const checkFix = (fix: CaseCheckFix) => caseCheckHref(fix, caseRecord.id, builderHref(caseRecord, { openReview: true }), fill ? fill.addHref : null);
  const caseId = caseRecord.id;
  const base = `/cases/${encodeURIComponent(caseId)}`;
  const master = asRecord(caseRecord.master_result);
  // The case file of this saved case, built once (Part 1.4, round of 10 Dec 2026: "Read the one case record"): the person's
  // own record (caseFileOfMaster) for the step, the side and the dates, and the record as every screen shows it, with what
  // the story states (shownCaseFileOfMaster), for the Overview and the case facts. Each read used to build its own copy.
  const ownFile = caseFileOfMaster(master, courtPath);
  const shownFile = shownCaseFileOfMaster(master, courtPath);

  const [events, setEvents] = useState<EventsResponse | null>(null);
  const [documents, setDocuments] = useState<DocumentCounts | null>(null);
  const [stageError, setStageError] = useState("");
  // The step the card below shows (StageAnswerPanel onStepShown), as page 2 passes it to the own claim's card.
  const [shownStepId, setShownStepId] = useState<string | null>(null);

  const loadSignals = useCallback(async () => {
    const headers = await authHeaders();
    if (!headers) return;
    const [eventsResponse, documentsResponse] = await Promise.all([
      fetch(`/api/cases/events?caseId=${encodeURIComponent(caseId)}`, { headers }).catch(() => null),
      fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=documents`, { headers }).catch(
        () => null,
      ),
    ]);
    if (eventsResponse?.ok) setEvents((await eventsResponse.json()) as EventsResponse);
    if (documentsResponse?.ok) {
      const payload = await documentsResponse.json();
      if (payload?.counts) setDocuments(payload.counts as DocumentCounts);
    }
  }, [caseId]);

  useEffect(() => {
    void loadSignals();
  }, [loadSignals]);

  async function confirmStage(stage: UniversalStage) {
    setStageError("");
    // One save at a time with the deadline box's own saves (positionSave.ts).
    const saved = await savePositionQueued(caseId, { confirmedStage: stage });
    if (!saved) {
      setStageError("That could not be saved just now. Please try again.");
      return;
    }
    await reload();
  }

  // The suggestion offered for confirmation: what the user's own records point
  // to, never applied until they confirm it.
  // "Not sure" left by the intake answers (re-run answers settled nothing)
  // is no one's choice: the case page asks (re-check 2026-10-14).
  const unsettledFromAnswers = position.confirmedStage !== null && settledStage(position) === null;
  const suggestedStage: UniversalStage =
    (unsettledFromAnswers ? null : position.confirmedStage) ??
    suggestionForSide(asConfirmable(events?.stage.stage) ?? asConfirmable(caseRecord.current_stage) ?? "not-sure", responding);

  // The situation answers settle the stage too (served, nothing filed, or the step of a
  // case already going): never asked again here (step 2b).
  const situation = situationOfCase(master);
  const fromSituation = courtPath ? stageRecordedFromAnswers(courtPath, null, "not-sure", situation) : null;
  const confirmed = (unsettledFromAnswers ? null : position.confirmedStage) ?? fromSituation?.stage ?? null;
  const { step: chosenStep, fromStart: chosenFromStart } = courtPath ? chosenStepWithSource(position, situation, courtPath) : { step: null, fromStart: false };
  // A Small Claims case already going whose person said "not sure" where it is: the card opens on the step the story gives, with
  // its words, as page 2's does (one rule, caseReader.ts stepAndQuoteFromStory). Story 21's case page said "Where is your case:
  // Not known yet" while its own header named the step (full run of #697, 8 Dec 2026).
  const stageNotSure = courtPath ? factStatus(ownFile, "stage") === "settled" : false;
  // "A case already going, not sure where" is the case's stage owner's answer (caseStageOf: "already-started"), not read here again.
  const fromStory = courtPath === "small-claims" && !chosenStep && caseStageOf(master, courtPath) === "already-started"
    ? stepAndQuoteFromStory("small-claims", readStoredPicture(master.casePicture), responding, knownSideOf(ownFile) !== null, stepStoryText(master, courtPath))
    : { step: "", quote: "" };

  /*
   * A stage confirmed on the results page a moment ago may still be on its
   * way when this page first loads (walkthrough run 38475320722: the case
   * page asked for it again, and showed it after a reload). Read the case once
   * more shortly after opening, before asking.
   */
  const [lookedAgain, setLookedAgain] = useState(false);
  useEffect(() => {
    if (confirmed || lookedAgain) return;
    const timer = setTimeout(() => {
      setLookedAgain(true);
      void reload();
    }, 2_500);
    return () => clearTimeout(timer);
  }, [confirmed, lookedAgain, reload]);
  const draftCount = readCaseDrafts(master).length;
  // Dates the person gave in the guided questions are offered here too, as the
  // builder offers them (walkthrough R4, 2026-10-13: the case page asked
  // "Which year was that?" for a date already answered). Recorded events win.
  const guidedAnswers = (Array.isArray(master.intakeAnswers) ? master.intakeAnswers : []).filter(
    (answer): answer is { questionId: string; answerText: string } =>
      Boolean(answer) && typeof (answer as { questionId?: unknown }).questionId === "string" && typeof (answer as { answerText?: unknown }).answerText === "string",
  );
  const suggestedDates: Record<string, SuggestedDate> = {
    ...suggestedDatesFromAnswers(guidedAnswers),
    ...(events ? suggestedDatesFromEvents(events.events) : {}),
  };
  const analysis = asRecord(master.intakeAnalysis) as unknown as AnalysisResult;
  const intake = master.intakeData as StoredCaseData | undefined;
  const hasIntakeSummary = Boolean(
    master.intakeAnalysis && intake && typeof intake.facts === "string" && typeof intake.goal === "string",
  );

  // THE PAGE SHOWS WITH ITS NEXT-STEP CARD (site owner, 24 Dec 2026: "make the card load with the page"; paid runs 51605406798,
  // S4, and 51633902872, T5: after a reload the card fetched its step while the checklist under it was already drawn, so
  // "Loading…" sat above "What you will need to show"). Everything stays mounted, hidden, so the card loads, and shows at once
  // when it has drawn (StageAnswerPanel onFirstDrawn). Never kept hidden: after CARD_WAIT_MS it shows as it is.
  const cardOnPage = Boolean(confirmed && courtPath);
  const [cardDrawn, setCardDrawn] = useState(false);
  const firstDrawn = useCallback(() => setCardDrawn(true), []);
  useEffect(() => {
    if (!cardOnPage || cardDrawn) return;
    const timer = setTimeout(() => setCardDrawn(true), CARD_WAIT_MS);
    return () => clearTimeout(timer);
  }, [cardOnPage, cardDrawn]);
  const pageReady = !cardOnPage || cardDrawn;
  // A link to a part of this page ("#next-heading", "Your case details") could not be scrolled to while it was hidden: it is
  // scrolled to once the page shows.
  useEffect(() => {
    if (!pageReady || !cardOnPage || !window.location.hash) return;
    window.document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ block: "start" });
  }, [pageReady, cardOnPage]);

  return (
    <>
    {pageReady ? null : <p data-testid="case-overview-loading" className="text-sm text-[#4f685f]">Loading…</p>}
    <div className={pageReady ? "space-y-6" : "hidden"}>
      {/* How prepared the case is, and what is still to do (site owner, 20 Dec 2026): the one check's own counts and items. */}
      {check ? <PreparationBar check={check} fixHref={checkFix} /> : null}
      {/* The screen's one filled button: the next thing to do (site owner, 21 Dec 2026, decision 3). Everything else on the
          Overview is outlined or a link. Once the step is confirmed, it opens "Your next step" below. While a drafted reason
          waits to be chosen, "Use these reasons" is the next thing to do: this link is outlined (decision 1 on #946). */}
      {confirmed && courtPath ? (
        <p><a data-testid="go-to-next-step" data-waiting={draftWaiting ? "draft" : undefined} href="#next-heading" className={draftWaiting ? "inline-block rounded-full border border-[#2f7d67] bg-white px-5 py-2.5 text-sm font-bold text-[#2f7d67]" : "inline-block rounded-full bg-[#2f7d67] px-5 py-2.5 text-sm font-bold text-white"}>{GO_TO_NEXT_STEP}</a></p>
      ) : null}
      {events?.freshnessMessage ? (
        <section
          data-testid="analysis-freshness-banner"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-5"
        >
          <p className="text-sm text-amber-950">{events.freshnessMessage}</p>
          <Link
            href={builderHref(caseRecord)}
            className="mt-3 inline-block rounded-full border border-[#2f7d67] bg-white text-[#2f7d67] px-4 py-2 text-sm font-bold"
          >
            Update the analysis
          </Link>
        </section>
      ) : null}

      {/* Shown once, when the story first names threats, fear or violence (SafetyNotice.tsx). */}
      <SafetyNotice story={record.story ?? ""} />

      {/* The case file (caseFile.ts): everything the person has told us, each asked once. The one place it is listed: the other
          tabs link here ("Your case details", CASE_DETAILS_ANCHOR; BIG TEST 1 item 9). */}
      <div id={CASE_DETAILS_ANCHOR} className="scroll-mt-6">
        <CaseFactsPanel />
      </div>

      <section aria-labelledby="where-heading" className="space-y-3">
        <h2 id="where-heading" className="text-xl font-bold text-[#10231f]">
          Where your case is
        </h2>
        {courtPath ? (
          <StageConfirmation
            key={`${confirmed ?? "unconfirmed"}:${suggestedStage}`}
            suggestedStage={suggestedStage}
            pathway={courtPath}
            confirmedStage={confirmed}
            // A case already going: the step the next step follows, the latest chosen.
            stepWords={situation.where === "going" || situation.where === "served" ? findStage(chosenStep ?? "")?.userQuestion ?? null : null}
            fromStart={chosenFromStart}
            held={stageHeldElsewhere(ownFile)}
            onConfirm={(stage) => void confirmStage(stage)}
          />
        ) : (
          <p className="rounded-3xl border border-[#d8e6df] bg-white p-5 text-sm text-[#4f685f]">
            This case does not have a court yet.{" "}
            <Link href={builderHref(caseRecord)} className="font-semibold text-[#2f7d67] underline">
              Tell us what happened
            </Link>{" "}
            and we will work out which court and steps apply.
          </p>
        )}
        {stageError ? <p className="text-sm text-[#7a4b12]">{stageError}</p> : null}
        {confirmed && position.confirmedStageAt ? (
          <p className="text-xs text-[#4f685f]">You confirmed this on {formatMomentForPerson(position.confirmedStageAt)}.</p>
        ) : null}
        {/* Only when the records actually point somewhere; "not enough recorded" is noise here. */}
        {/* Only before the person has confirmed where they are: after that,
            a second "what your records say" stage contradicted theirs
            (held-back walkthrough, 2026-10-09). */}
        {/* And only when it explains the stage suggested: "Case already started" under an "I was
            served" suggestion read as a contradiction (#468 re-test). */}
        {!confirmed && events?.stage.basis.length && events.stage.stage !== "unknown" && events.stage.stage === suggestedStage ? (
          <details className="rounded-2xl border border-[#e3efe9] bg-[#f8fcfa] p-4 text-sm text-[#4f685f]">
            <summary className="cursor-pointer font-semibold text-[#24463d]">
              What your records say: {getStageLabel(events.stage.stage as UniversalStage)}
            </summary>
            <ul className="mt-2 space-y-1">
              {events.stage.basis.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      {confirmed && courtPath ? (
        <section aria-labelledby="next-heading" className="space-y-3">
          <h2 id="next-heading" className="text-xl font-bold text-[#10231f]">
            Your next step
          </h2>
          {/* Every deadline still to come in the case, soonest first, before the cards that explain each (stepDeadlines.ts
              upcomingCaseDeadlines, at the case layout's step, stepOfCase; round of 15 Dec 2026, C1). Page 2 draws the same. */}
          <UpcomingDeadlines master={master} courtPath={courtPath} />
          {/* Every court now has written step answers (run-19), so the case page
              shows the same panel as the builder -- with the dates the user
              gave, counted. Civil and family showed only the stage overview
              here, so a counted deadline never reached the case page (page
              review, 2026-10-06). */}
          {(
            <StageAnswerPanel
              courtPath={courtPath}
              notMarried={hidesMarriedOnly(ownFile)}
              confirmedStage={confirmed}
              responding={responding}
              sideFromRecord={knownSideOf(ownFile) !== null}
              caseId={caseId}
              initialStepId={chosenStep ?? (fromStory.step || null)}
              storyQuote={chosenStep ? undefined : fromStory.quote || undefined}
              // A day not known is never asked again: folded here as "Not answered yet" (site owner, 31 Oct; caseFile.ts).
              laterDates={unsureDateQuestions(ownFile)}
              file={shownFile}
              // "Not sure" where the case is: never asked again; the quiet line with "Add it" (founder, 1 Nov), unless the story
              // gives the step (as page 2).
              stepNotSure={stageNotSure && !fromStory.step}
              heldServiceWords={heldServiceWords(ownFile)}
              initialDateAnswers={withCaseFileDates(position.dateAnswers, ownFile, fullDayIn)}
              initialService={position.service}
              motionToChange={position.motionToChange ?? null}
              // Once a date counted here is saved, the case is read again, so
              // the Timeline and Case file tabs show it without a reload
              // (walkthrough 2026-10-13, R5: the Case file said "None yet").
              // The panel queues the save BEFORE calling onSaved, so this wait
              // has the save to wait for (review 2026-10-13: it was called
              // first, and the wait returned at once).
              onSaved={() => void positionSavesSettled(caseId).then(reload)}
              suggestedDates={suggestedDates}
              // The story's dates from the one function (casePosition.ts storyDatesOf), with the Timeline (owner, 10 Dec 2026).
              storyHints={storyDatesOf(record.story, intake?.timeline)}
              // The same words and notice step the case layout reads for the
              // step (caseStep.ts), so every tab names the step shown here.
              storyText={stepStoryText(master, courtPath)}
              userWords={userWordsOf(intake)}
              // Amount, city, claim type and story from the one case record
              // (build order Step 2A, 2026-10-12). The city used to be read
              // from extra.yourCity only, so a civil case (civilInput.city)
              // lost its city and could be shown the wrong filing portal.
              recordedAmount={record.amount}
              city={record.city}
              picture={readStoredPicture(master.casePicture)}
              // The notice step the builder suggested, here too (page review,
              // 2026-10-07: the case page silently dropped the snow-and-ice
              // notice step and its deadline).
              noticeStepId={noticeStepForCase(master, courtPath)}
              onStepShown={setShownStepId}
              onFirstDrawn={firstDrawn}
            />
          )}
          {/* The person being sued's own claim, after their yes: page 2's card, the same here (site owner, 15 Dec 2026: its fee,
              "Filing a defendant's claim: $108", was on page 2 only). */}
          {courtPath === "small-claims" ? <OwnClaimCard record={shownFile} shownStepId={shownStepId} city={record.city} /> : null}
          {/* The checklist ("What you will need to show"), the law for the case, its sources and the evidence people often
              gather: moved here from page 2, under the next-step card (site owner, fix list of 22 Dec 2026, items 2 and 3; the
              owner's answer of 22 Dec). A checklist answer saves through POST /api/cases/facts and the case is read again. */}
          {courtPath === "small-claims" ? (
            <>
              <ResultsBlocks record={shownFile} caseId={caseId} shownStepId={shownStepId} documentsHref={`/cases/${encodeURIComponent(caseId)}/documents`} onSaved={reload} />
              <EvidenceOftenGathered record={shownFile} shownStepId={shownStepId} />
            </>
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="sort-heading" className="space-y-3">
        <h2 id="sort-heading" className="text-xl font-bold text-[#10231f]">
          Things to sort out
        </h2>
        {/* What the case still needs, by name, each with where to fix it, and what was checked: the one check (caseReview/
            caseCheck.ts caseCheckOf; BIG TEST 1 item 3 and Part 2 item 5, site owner 21 Dec 2026). Drawn only once it ran: never a
            "nothing needs sorting out" line that was not computed. */}
        {check ? <CaseCheckList check={check} items={itemsNotInPreparation(check)} fixHref={checkFix} coveredTestId="case-to-sort-out-covered" noneTestId="case-to-sort-out-none" showNone={!check.preparation.todo.length} /> : null}
        {/* The key dates the Timeline card below counts, named in what the check read (E8). */}
        <CaseReviewPanel caseId={caseId} formNumbers={checkForms} fixHref={checkFix} checkShown onChecked={caseCheck?.refresh} />
      </section>

      {/* The case's strategy, the one place for it, behind its switch (site owner, 19 Dec 2026, BIG TEST 1 item 9). */}
      <CaseStrategySection caseFile={shownFile} courtPath={courtPath} caseId={caseId} stepId={shownStepId} />

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="sr-only">
          Your case file
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link href={`${base}/timeline`} className="rounded-3xl border border-[#d8e6df] bg-white p-5 transition hover:border-[#2f7d67]">
            <p className="font-bold text-[#10231f]">Timeline</p>
            <p className="mt-1 text-sm text-[#4f685f]">
              {/* What the Timeline tab lists (Part 1.3): its key dates and the steps the person recorded there. */}
              {timelineCountWords({ keyDates: keyDatesOf(record).length, datedDocuments: documents ? documents.dated : null, steps: events ? events.events.length : null })}
            </p>
          </Link>
          <Link href={`${base}/documents`} className="rounded-3xl border border-[#d8e6df] bg-white p-5 transition hover:border-[#2f7d67]">
            <p className="font-bold text-[#10231f]">Documents</p>
            <p className="mt-1 text-sm text-[#4f685f]">
              {documents ? (documents.total === 1 ? "1 document" : `${documents.total} documents`) : "Your evidence and papers"}
            </p>
          </Link>
          <Link href={`${base}/forms`} className="rounded-3xl border border-[#d8e6df] bg-white p-5 transition hover:border-[#2f7d67]">
            <p className="font-bold text-[#10231f]">Forms</p>
            <p className="mt-1 text-sm text-[#4f685f]">Which official forms apply to you</p>
          </Link>
          <Link href={`${base}/drafts`} className="rounded-3xl border border-[#d8e6df] bg-white p-5 transition hover:border-[#2f7d67]">
            <p className="font-bold text-[#10231f]">Drafts</p>
            <p className="mt-1 text-sm text-[#4f685f]">
              {draftCount ? (draftCount === 1 ? "1 draft" : `${draftCount} drafts`) : "Chronology, your story, an affidavit outline"}
            </p>
          </Link>
          <Link href={`${base}/case-file`} className="rounded-3xl border border-[#d8e6df] bg-white p-5 transition hover:border-[#2f7d67]">
            <p className="font-bold text-[#10231f]">Case file</p>
            <p className="mt-1 text-sm text-[#4f685f]">Your whole case on one page, to print or save as PDF</p>
          </Link>
        </div>
      </section>

      {hasIntakeSummary ? (
        <section aria-labelledby="told-heading" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="told-heading" className="text-xl font-bold text-[#10231f]">
              What you told us
            </h2>
            <Link href={builderHref(caseRecord)} className="text-sm font-semibold text-[#2f7d67] underline">
              Change your story
            </Link>
          </div>
          <IntelligenceOverviewPanel analysis={analysis} intake={intake ?? null} confirmedStage={confirmed} stageWords={caseStageWords(master, courtPath)} caseId={caseId} claimKind={claimKindOf(shownFile)} caseFile={shownFile} recordedMunicipality={courtPath === "family" ? record.city || null : null} />
        </section>
      ) : null}
    </div>
    </>
  );
}
