# Places list: fix/dates-one-owner-2 (dates: the day the defendant's claim was served, one record field)

Round 20, stream a1, fact 2 (dates). Branch `fix/dates-one-owner-2`, from main 974b5add. The full dates list is `fix-dates-one-owner.md`
(648 lines) and `fact-dates-and-deadlines.md`; this branch fixes the seed failure of the owner's Chrome run of main f866bbe3, story 26
("plaintiff served with the defendant's claim"): page 1 holds the day (or "not sure") as `servedDate`, page 2 asks "If you were served with a
defendant's claim, what date was it served?" (question `sc-date-defendants-claim-served`), which names no fact, so it is asked again, and the
saved case page says "Day you got the papers: Not known yet".

Decision (lead, 7 Dec 2026, from the court's own terms): service of the plaintiff's claim (Form 7A) on the defendant and service of the
defendant's claim (Form 10A) on the plaintiff are two events on two documents, so they keep two slots. Every question names its document and
maps to that document's slot.

## The fact

The day the defendant's claim (Form 10A) was served on the person: a new case-file slot `claimAgainstYouServedDate` (the day the plaintiff's claim was
served stays `servedDate`). Held once; "not sure" counts as given and is never asked again.

## Every place

Stored:
- src/lib/case-system/caseFile/slotFacts.ts:3 SLOT_FACTS (new slot).
- src/lib/case-system/caseFile/caseFile.ts:393 `give(file, "servedDate", situation.receivedOn, "situation:received")`: the start answer's day, whatever papers it names.
- src/lib/case-system/situation/situation.ts:411-415 `servedOn` and `SERVED_DATE_QUESTION` (:513): the day placed on a date question only for the person responding.
- master_result.position.dateAnswers (casePosition.ts:184 withSituationDates): the step page's saved days by question id.

Worked out:
- src/lib/case-system/caseFile/caseFile.ts:1500-1612 `withCaseFileDates` and `DATE_QUESTIONS_OF` (the day the case file holds, placed on the step page's questions).
- src/lib/case-system/caseFile/factsOfQuestion.ts:110-120 (which fact a question asks): `sc-date-defendants-claim-served` had none.
- src/lib/case-system/caseFile/factRegistry.ts:73-83 (whom a fact applies to), factTypes.ts:54, factMeanings.ts:25.
- tests/browser/harness/askOnce.ts:528 `COUNTED_AS_ONE_FACT`: a test alias that counted the two as one fact; deleted here.

Shown:
- app/builder/_components/StageAnswerPanel.tsx:2058 the step page's "Work out your dates" box (asks the day by question).
- app/cases/_components/CaseFilePanel.tsx:29-58 the case page's "What we have so far" (LABEL, STEP_PAGE_DATES).
- app/_components/ChangeAnswer.tsx:36-67 (FACT_LABEL, DAYS).
- src/lib/case-system/copy/flowCopy.ts:31 (page 2's "What we have" labels).
- src/lib/case-system/caseFile/factPlaces.ts:299-312 (the step page's places).

## How searched

grep `sc-date-defendants-claim-served`, `servedDate`, `SERVED_DATE_QUESTION`, `COUNTED_AS_ONE_FACT`, `withSituationDates`, `receivedOn`; live run of story 26 on main's preview
(b96a4fcf): asked-twice.md lists `servedDate` given at "/: unsure", asked again at the step page ("If you were served with a defendant's claim, what date was it served?");
the case page shows "Day you got the papers: Not known yet. Add it".

## Owner

`src/lib/case-system/caseFile/caseFile.ts` (`give`, the slot, `withCaseFileDates`): one slot per document's service, read by page 2, the case page and the step page.

## Site files this branch changes

src/lib/case-system/caseFile/slotFacts.ts, src/lib/case-system/caseFile/caseFile.ts, src/lib/case-system/caseFile/factsOfQuestion.ts,
src/lib/case-system/caseFile/factRegistry.ts, src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/factMeanings.ts,
src/lib/case-system/caseFile/factPlaces.ts, src/lib/case-system/situation/situation.ts, src/lib/case-system/copy/flowCopy.ts,
app/cases/_components/CaseFilePanel.tsx, app/_components/ChangeAnswer.tsx.

Stacked on fix/side-finish-2 (PR #683, merge first). The site files of that branch are listed in docs/status/places/fix-side-finish-2.md; this branch adds: src/lib/case-system/caseFile/dateSlots.ts (new), app/builder/_flow/CaseTogether.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx. Every site file against main:
- app/_components/AskedField.tsx
- app/_components/ChangeAnswer.tsx
- app/_components/IntakeReviewPanel.tsx
- app/_components/SituationQuestions.tsx
- app/builder/_components/CivilIntake.tsx
- app/builder/_components/FamilyIntake.tsx
- app/builder/_components/GuidedFormChat.tsx
- app/builder/_components/IntelligenceOverviewPanel.tsx
- app/builder/_components/StageAnswerPanel.tsx
- app/builder/_components/stageFromAnswers.ts
- app/builder/_flow/CaseTogether.tsx
- app/builder/page.tsx
- app/cases/[id]/layout.tsx
- app/cases/[id]/page.tsx
- app/cases/_components/CaseFilePanel.tsx
- app/forms/FormsWorkspace.tsx
- src/lib/case-system/caseFile/caseFile.ts
- src/lib/case-system/caseFile/dateSlots.ts
- src/lib/case-system/caseFile/factMeanings.ts
- src/lib/case-system/caseFile/factPlaces.ts
- src/lib/case-system/caseFile/factRegistry.ts
- src/lib/case-system/caseFile/factTypes.ts
- src/lib/case-system/caseFile/factsOfQuestion.ts
- src/lib/case-system/caseFile/side.ts
- src/lib/case-system/caseFile/sideOfStep.ts
- src/lib/case-system/caseFile/sideWords.ts
- src/lib/case-system/caseFile/slotFacts.ts
- src/lib/case-system/copy/caseWords.ts
- src/lib/case-system/flow/reviewLines.ts
- src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts
- src/lib/case-system/intakeReview.ts
- src/lib/case-system/intelligence/narrativePrefill.ts
- src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts
- src/lib/case-system/situation/situation.ts
- src/lib/case-system/understanding/understandCase.ts
- src/lib/content-library/nextStepPractical.ts

Lead's decision (7 Dec, after the live run of story 26): page 1 asks the date the MAP lists for the person's step, and every date question names its document.
Site files added: src/lib/case-system/caseFile/stepAsks.ts (new: which date a step asks, read from the stage map's deadlines), src/lib/case-system/caseFile/missingFacts.ts
(FLOW_QUESTIONS: the defendant's-claim day), src/lib/case-system/caseFile/storyReader.ts (a defendant's-claim served sentence gives claimAgainstYouServedDate),
src/lib/case-system/intakeReview.ts (STORY_STATED_FACTS), src/lib/case-system/intake/questionBank.ts and src/lib/case-system/deadlines/deadlineEvents.ts (the questions' words).
Wording, before and after (no rule of law stated): sc-date-claim-served "If the claim has been served, what date was it served?" -> "If the Plaintiff's Claim has been served, what date was it served?";
sc-date-defendants-claim-served "If you were served with a defendant's claim, what date was it served?" -> "What date was the Defendant's Claim served on you?".
- src/lib/case-system/intakeReview.ts (the Small Claims review's remaining questions keep only those whose facts apply to the person: the registry's rule, so the plaintiff served with the defendant's claim is not asked the day their own claim was served)
- src/lib/case-system/flow/storyStated.ts (the story's one served day is offered for claimAgainstYouServedDate when the person's step asks it, read from the stage map through stepAsks.ts; STATED_FACTS)
- src/lib/case-system/stage-map/timeRanOut.ts (a step whose own deadline counts from the day the claim against the person was served says its dates like a running step: 'you were served on <date>. The N days end on <date>.'; read from the map's deadline and the engine's count)
