# Site map: how CourtSimplified works

For a developer who does not know the law. Read it top to bottom in about an hour. When this
map and the code disagree, the code is right: fix the map in the same pull request.

- The **written part** (everything above "Who reads what") explains the flow, the main
  modules and what each owns, every screen and where it gets each fact, and the places that
  do not use a shared piece yet ("Bypasses").
- The **generated part** ("Who reads what", at the end) lists, for each shared piece, what it
  reads and what reads it, built from the imports by `npm run docs:site-map`. CI fails
  (`npm run test:site-map`) when it is out of date.

Other maps go deeper on one area: `docs/ACCURACY_ENGINE.md` (the stage map, deadlines and
content pipeline in detail), `docs/VERIFICATION_SUITES.md` (every test suite),
`docs/SOURCING_NOTES.md` (how official sources are found). `docs/ARCHITECTURE.md` is from
August 2026 and older than the situation record and the case file.

## The whole flow in one page

1. **The person picks an area and types.** On the home page they choose Small Claims, civil
   or Family, give their city, and write what happened in their own words.
2. **They answer the situation questions.** Before anything else: are they starting a case,
   were they served with papers, or is a case already going; which papers and on what day;
   and, for a case already going, which step it is at. These answers are the **situation
   record** (`src/lib/case-system/situation/situation.ts`). They are the person's own answers
   and always win over anything read from the story. **Which side the person is on** (bringing the case or responding to
   it) is read in one place: `src/lib/case-system/caseFile/side.ts` (`sideOfParts`, in this order: the start answer, a
   confirmed "responding", the Small Claims chat's role, a form's side box, a confirmed "starting-case"). The case file's side
   slot holds only "bringing" or "responding" (every other word is normalised by `sideWordOf` when it is recorded), and
   every page reads it through `bringsTheCase` / `respondsToTheCase` (`caseFile.ts`). The case record's `side`, the
   builder, the case pages, the exhibit book, the forms and the AI routes all read that one answer; the court's own words for
   each side come from `sideWordsOf` (`parties.ts`). "I started the case and the other side has made a claim against me" is a
   start choice (`COUNTERCLAIMED` in `situation.ts`): the person brings the case and is at the plaintiff's step.
   `test:side-one-owner` fails on a new reader of side from role words.
3. **The story is read for suggestions.** Small readers (`app/builder/_components/storyAnswers.ts`,
   `src/lib/case-system/claimAmount.ts`, `src/lib/case-system/dates.ts`) find things the story
   already says, such as an amount, a date or the children, and offer each one with the words it
   came from. A suggestion is never an answer until the person accepts it. An AI reading of the
   story (`/api/case/understand`) adds a summary and a few questions; it never decides anything.
4. **Answers become the case file.** Every answer, wherever it was given (the situation
   questions, the area's form, the questions one at a time, the review), fills one slot in the
   **case file** (`src/lib/case-system/caseFile/caseFile.ts`). `nextQuestion` is the one rule
   for asking: a screen asks only what no slot holds yet, so nothing is asked twice.
   In Small Claims the one asker is the question engine (`src/lib/case-system/intake/asker.ts`,
   used by `selectQuestions`): the chat, the review and the form ask it before any question or box is
   shown (founder, 1 Nov; `npm run test:sc-asker`, `npm run test:sc-one-asker`).
5. **The person reviews and confirms.** The review panel shows what was given and what is
   still missing. Nothing goes further until the person confirms (CLAUDE.md s. 4).
6. **The stage map picks the procedure.** Fixed rules run first (some matters belong to a
   tribunal or a different court by law). Then the person's step, from their own answer or
   from the story, is looked up in the **stage map** (`src/lib/case-system/stage-map/`). The
   map, not the AI, says what the next step is, which form it uses, its deadline (the deadline
   engine counts it), and what comes after (CLAUDE.md s. 2a). A step the map lacks shows as
   "not covered yet".
7. **The results and the case page show it.** The next step, its form and deadline, the
   checked explanations from the published library, "What we have so far", and the chat.
   Every legal statement shown has passed the checked-answer engine against the saved official
   text (the **law library**, `docs/sources/`), or comes from a published, checked block.

The sections below follow the same order.

## Situation and case file

### The flow

1. **Home page.** `app/page.tsx:69` renders `HomeLocationGate` once `?path=` names an area (Small Claims, civil, Family). `app/_components/HomeLocationGate.tsx:107` wraps everything in `IntakeRecoveryBoundary`, so the intake store exists from the first screen.
2. **Situation questions come first.** `SituationGate` in `app/_components/IntakeRecovery.tsx:461` shows only `SituationQuestions` until the situation record is complete. The questions, one at a time: where are you (starting / served / case going), who started it, which papers (picked by a picture of the first page), the day you got them, has anything been filed, which court, for a case already going, which step it is at, and for someone served, whether anything has happened since ("Nothing else yet. I was just served", or a step such as a case conference). The next question is decided by `nextSituationQuestion` (`src/lib/case-system/situation/situation.ts:110`).
3. **The top line.** Once complete, `SituationLine` (`app/_components/SituationQuestions.tsx:214`) repeats the answers on every intake page with a Change link (`situationLine`, `situation.ts:222`).
4. **The story.** The person types their story and city on the home page. It is stored once, in `sections.story` (`src/lib/case-system/intakeStory.ts`). On Continue, the home page either writes the story into the same flow (`HomeLocationGate.tsx:229-235`) or, if the area changed, starts a new flow that carries the story and situation answers (`HomeLocationGate.tsx:236-246`). Then it routes to `/builder?path=...&intake=...`.
   **Which case opens is the address, and nothing else (site owner's rule 1, 30 Oct).** One shared resolver, `openCaseFromAddress` (`src/lib/case-system/openCase.ts`), reads `?path=`, `?caseId=`, `?intake=` and `?step=` from the address and has no access to storage, cookies or the account; every page that opens a case reads it there: `IntakeRecoveryBoundary` (`IntakeRecovery.tsx:101`, which keys its store by the answer), the builder, `/forms`, `/legal-principles`, sign-in's return (`app/login/page.tsx`) and the guest carry (`guestCarry.ts`). A tab's stored intake for another id is never read for it, and there is no remembered last case (the builder's `courtSimplifiedBuilderLastCase` recovery was removed 30 Oct; the key is listed as retired in `intakeStorageKeys.ts`). With no id, `withoutACase` decides, never a remembered case: signed in, a builder step (`?step=`) or a builder with no court goes to My cases (`/dashboard`, the case chooser); a guest on a builder with no court goes to the start page; a court with no step starts a new intake whose id goes straight into the address, after asking first if the tab holds an unsaved one. Never a default court: a builder address with an id and no court is given that case's own saved court (`addressWithSavedCourt`, read from its row by `CourtFromCase` in `IntakeRecovery.tsx`), else the chooser; `builderHref` (`app/cases/_components/CaseHomeContext.tsx`) sends a case with no known court to its own page. Only the intake store creates a case (`createCheckpointCase`, under the `?intake=` id already in the address): the builder's own fallback `cases.insert` was removed (30 Oct); with no case yet, `saveMasterCase` has the store save, then stops with its visible save error and "Try saving again". The boundary's decision is `boundaryView` and CourtFromCase's is `courtFromCaseAddress` (both in `openCase.ts`, run by `test:open-case`). Checked by `npm run test:open-case` and `tests/browser/address-opens-chosen-case.spec.ts` (e). Every page that reads its case from the address (`/builder`, `/`, `/forms`, `/legal-principles`) is rendered per request (`export const dynamic = "force-dynamic"`: `app/builder/layout.tsx`, `app/page.tsx`, `app/forms/layout.tsx`, `app/legal-principles/layout.tsx`): prerendered, Next's client router reused an earlier visit's address on a client-side visit, so "Continue with Family" opened the earlier Small Claims case (owner's Chrome check, 30 Oct). Checked by `npm run test:address-wins`.
5. **Every write goes through one store.** `put()` in `IntakeRecovery.tsx:330` writes a field into the checkpoint. On the way it: runs the story-change rule if the story changed (`onStoryChange`, line 341), runs the side-change rule if the situation record changed (`onSideChange`, line 343), tags the answer with the current story version (`tagAnswers`, line 346), and sets the revisions through `applyFactRevisions` (`intakeReview.ts`, line 376): any fact change renews `factsRevision`, so next steps made before it are outdated (`guidanceIsCurrent`; the case page and Forms then offer "Update my next steps", `guidanceNeedsUpdate`); the review is re-opened only when `renewsInputRevision` says so: before Confirm, any material fact change; after Confirm, only an answer the person already had being changed or removed (`existingFactChanged`, the server's own rule), so one more answer after Confirm keeps it (Chrome re-test 29 Oct, D1).
   **A click is never dropped (rule 7, Chrome check of #544).** The review's "Show my next step", pressed while the review is still saving (Confirm's save ends a moment after the button shows), is kept: the button says "Saving…" and runs it when the save ends (`IntakeReviewPanel` `nextQueued`); Confirm says "Saving…" while it saves. "Review or correct initial information" is kept the same way (`viewQueued`). The case page's "Show my next step" / "Update my next steps" open the builder's overview (`builderHref(..., { startNextStep: true })`: `?step=results&next=start`, since 6 Nov, F6), where the step is worked out from the route the answers came from (`IntakeRecovery` `continueToGuidance`, the saved builder step), never by opening the whole form or the chooser; the "Finish the step shown below first" line ends when that work ends (`IntakeReviewPanel` `workSeen`) and is never shown while the work runs, since the progress line says so (`tests/browser/no-finish-line-while-working.spec.ts`, 8 Nov, F13; `npm run test:next-step-opens-overview`, `tests/browser/next-step-opens-overview.spec.ts`). on a case that is no longer confirmed, or whose story changed, they say why at the top of the review (`next-start-blocked`) instead of doing nothing. The case page's "Review and confirm" opens the review (`builderHref(..., { openReview: true })`, `?review=open`, taken out of the address once used). On the Small Claims questions route, "Continue to your next steps" before Confirm shows the "needs confirming" line beside itself (`prepareCaseGuidance("guided")`), as the other routes did, and under the questions once they end with the story held (no Continue is drawn there).
   **The one writer (case core G2, 4 Nov).** The review (`IntakeReviewPanel`), "Change" (`ChangeAnswer`), "Not saved yet" (`NotSavedYet`), the Small Claims chat's "Use the suggestion" and the Small Claims whole form's typed boxes (`SmallClaimsIntake` `updateField`, through `writeFormBox`, since 6 Nov: F1 root cause, `npm run test:whole-form-record`) never call `put()` themselves: they call `app/_components/caseWrite.ts` (`writeAnswer`, `writeFormBox`, `writeChange`, `choosePending`). The whole form's start values on a saved case (`caseRecord.ts` `storedIntakeValues`) take the amount, what you want and urgent from the record's newest answer from any place, the analysis copy only when the record holds none. `writeAnswer` refuses a field with no row in the field-to-fact table (`src/lib/case-system/caseFile/fieldFacts.ts`), writes the old copy through `put()`, and records each answer it holds, or a removal for an answered box emptied, in the change record (`src/lib/case-system/caseFile/tabWrite.ts` `answerChanges`). The store sends the change record to `POST /api/cases/facts` before each checkpoint save (`pendingFacts.ts`), where the server numbers each fact; the newest number wins on every screen. Bookkeeping fields with no fact use `app/_components/useCaseField.ts`. The position (the step page's dates, the overview's kind) is saved with its facts by `saveWithFacts` (`src/lib/case-system/caseFile/factSave.ts`): in one guarded save by the position route, and by the browser's direct save, which sends the facts to `POST /api/cases/facts`. A fact saved from the position is that page's own answer: the kind under the overview list's own question (`CLAIM_KIND_QUESTION`), a date under `position:<question id>` (`caseFile.ts` `fromCasePosition`); it never cancels the confirmed intake (`intakeReview.ts` `recordedValues`, the owner's D1 rule). The server treats an answer its record already holds as saved, never a conflict, so a resend never shows "Not saved yet" (`factRecord.ts` `applyFactWrites`). `npm run test:review-writer`, `npm run test:one-writer` (no save point bypasses it), `tests/browser/review-writer.spec.ts`.
6. **Checkpoint saved.** Guests keep it in `sessionStorage`; signed-in users get it written to `cases.master_result.intakeCheckpoint` (`src/lib/case-system/intakeCheckpoint.ts`, `saveCheckpoint`). **The tab keeps one copy per case, and only what is not saved (3 Dec 2026, Phase 1 (b)):**
   - The tab's one key holds each case's copy separately (`readTabCopies`, `writeIntakeSession`), so a second case never overwrites the first case's unsaved text.
   - Another case's copy is kept only while it holds edits not yet saved.
   - On load the saved case wins unless this tab holds unsaved edits on its current version (`tabCopyOnLoad`).
   - "Another tab changed this intake" is said only when this tab's unsaved edits were made on a version the saved case has since moved on from. An old copy is never taken for another tab.
   - `test:tab-copy` holds all of this.
7. **Cross-check, never apply.** `SideCrossCheck` (`IntakeRecovery.tsx:532`) reads the side from the story and, if it disagrees with the person's answer, asks which is right. It never changes the record.
8. **Answers become the case file.** `caseFileOf` (`src/lib/case-system/caseFile/caseFile.ts:128`) reads every place an answer is kept and fills one slot per fact. Screens ask `nextQuestion` (`caseFile.ts:262`) which question to show, so nothing is asked twice.
9. **The review.** `IntakeReviewPanel` (`app/_components/IntakeReviewPanel.tsx`) shows `reviewEntries` (`src/lib/case-system/intakeReview.ts:53`) and the remaining questions (`remainingEssentialQuestions`, `intakeReview.ts:193`), read through the same case file as the results page: with a saved case, its saved position too (`IntakeRecovery` `getSavedMaster`; the Confirm route passes the saved case to `transitionReview`), so a kind of claim picked on the overview is not asked again here (29 Oct). The person confirms; the confirmation is recorded by `saveReviewTransition` (`intakeCheckpoint.ts:130`).

### Modules

**`app/_components/HomeLocationGate.tsx`** — the home page form.
- Owns: story box, city, the call to `/api/case/understand` (its body and the card's answers built only by `src/lib/case-system/understanding/understandRequest.ts`, checked against the route's own check by `npm run test:understand-request`; an answer may carry the site's own question id, 21 Nov hotfix), the court suggestion, hand-off to the builder. When the person accepts the story reading with its own buttons, the other party it names is put on the record through the one writer (`writeAnswer(recovery, "home", "otherParty", ...)`; `src/lib/case-system/caseFile/understoodOtherParty.ts`: only a name in the person's own words, never a witness, a friend or relative only when tied to what is owed), so no question asks it again (8 Nov, B1, `npm run test:understood-other-party`, `tests/browser/understood-other-party.spec.ts`).
- Reads: `useStory`, `useCaseLocation`, `useSituation` from `IntakeRecovery.tsx`; `sideOf`, `situationAnswers`, `filedFromSituation`, `withKnownCourt` from `situation.ts`; `writeIntakeSession`.
- Read by: `app/page.tsx` only.

**`app/_components/SituationQuestions.tsx`** — the situation question UI and the top line.
- Owns: one-question-at-a-time screens, the papers picture picker, the received-date box, the stage list, `SituationLine`, `openSituationChange`.
- Reads: `answerSituation`, `nextSituationQuestion`, `stageChoices`, `withKnownCourt`, `FIRST_PAGES` (`situation.ts`); `dateAnswerCheck`, `parseAnswerDate`, `formatForCourt` (`dates.ts`).
- Read by: `app/_components/IntakeRecovery.tsx`, `app/builder/_components/GuidedFormChat.tsx`.

**`src/lib/case-system/situation/situation.ts`** — the situation record (side, where, papers, served date, filed, court, stage).
- Owns: the record type, its cleaner `situationOf`, `sideOf`, `nextSituationQuestion`, `answerSituation` (clears answers that no longer apply), `situationLine`, `situationAnswers` (what each area's own questions would ask, so they are skipped), `stageFromSituation`, `stepFromSituation`, `broadStageOfStep`, `SERVED_DATE_QUESTION`, `sideContradiction`, `settledBySmallClaimsStep` (what a Small Claims step picked for a case already going settles, served or a Defence filed, read from the stage map's moves; a claim withdrawn, whose way in before service the rules held do not cover, settles nothing). `situationAnswers` also gives `roleWords`, the side in the start answer's words, and "No, nothing yet" settles that nothing was served.

**`src/lib/case-system/intakeStory.ts`** — the one copy of the story and location.
- Owns: `sections.story` (`storyOf`, `locationOf`, `storyOfMaster`), `migrateStory` (moves five legacy copies into one, on load), `guidedReadingOutdated`, `STORY_INPUT_KEYS`.

**`src/lib/case-system/intakeCheckpoint.ts`** — the checkpoint shape and its storage.
- Owns: `Checkpoint` and `IntakeSession` types, validation (`readCheckpoint`, 500 KB cap), session storage read/write, the Supabase load/create/save of the case row with a revision check (compare-and-swap), `saveReviewTransition`, `landedReviewTransition` ("Retry saving intake" after a review action whose save answered an error: the case read back, the action taken as saved when it is there, else sent again through the store's one review writer; `tests/browser/review-save-retry.spec.ts`), `adoptStored`.
- Reads: `intakeReview.ts` (`inputRevision`, `reconcileReview`, `existingFactChanged`), `updateCaseRecord.ts`, `positionSave.ts`.
- Read by: `IntakeRecovery.tsx`, `HomeLocationGate.tsx`, `caseFile.ts`, `storyBasis.ts`, `sideChange.ts`, `guestCarry.ts`, `app/login/page.tsx`, `app/cases/[id]/page.tsx`, `app/api/cases/position/route.ts`.

**`app/_components/IntakeRecovery.tsx`** — the intake store (React context) and the situation gate.
- Owns: `IntakeRecoveryBoundary`, `put`/`read`, hooks (`useIntakeState`, `useStory`, `useSituation`, `useCaseLocation`, `useInputWithStory`), `SituationGate`, `SideCrossCheck`, "start the questions again" (`discardStaleAnswers`, line 265): it keeps every answer the person gave or confirmed, in every court, and starts only the questions again, with the old story's suggestions offered again (`storyBasis.ts` `discardStale`; site owner, 6 Nov). The leave-guard: while signed-in text is unsaved, a same-site link click saves first and then always goes where the person clicked, even if the save failed (`app/_components/leaveAfterSave.ts`; before 30 Oct a failed save dropped the click, so footer and header links "did nothing").
- Reads: `intakeCheckpoint.ts`, `storyBasis.ts`, `sideChange.ts`, `intakeStory.ts`, `situation.ts`, `intakeReview.ts`, `storyAnswers.ts` (role readers), `SituationQuestions.tsx`, `IntakeReviewPanel.tsx`.
- Read by (17 files): nearly every builder screen (`SmallClaimsIntake`, `CivilIntake`, `FamilyIntake`, `GuidedSmallClaimsIntake`, `GuidedFormChat`, `FamilyStatusTriage`, `StoryEditor`, `SourcedQuestions`), `HomeLocationGate`, `CaseUnderstandingCard`, `NextStepStatus`, `StoryChangedNotice`, `app/builder/page.tsx`.

**`src/lib/case-system/storyBasis.ts`** — the story-version rule.
- Owns: `sections.storyBasis` (answer key -> story version), `storyVersion` (a hash of the words), `tagAnswers`, `reaffirmAnswers`, `staleAnswerKeys`, `freshSections` (stale answers emptied for reading), `discardStale`, `onStoryChange` (a small edit keeps answers not drawn from changed sentences), `storyAnswersOutdated` (no next step while any answer is stale), `positionForStory`. The situation record is never tagged, so a story edit never resets it.

- The Small Claims chat stays on the page, hidden, while the whole form shows (`app/builder/page.tsx`); when it read an earlier story, its "Start the questions again from my story" is shown on the whole form (a portal into `sc-chat-notice-slot`), and its button starts the questions again and opens them; not when the form shows its own story-changed notice (8 Nov, F16, `tests/browser/restart-button-real-click.spec.ts`).

**`src/lib/case-system/sideChange.ts`** — when the side changes, the old side's answers are emptied.
- Owns: `SIDE_FACTS` (amount, filed, defenceFiled, wants, claimKind, outcome, claimServed), `onSideChange` (empties those answers in every area's form, guided answers, review answers, skips, the case file's unsure list, and untags them).

**`src/lib/case-system/caseFile/caseFile.ts`** — the case file: one slot per fact, and the one ask-once gate.
- Claim type (29 Oct, the first fact moved wholly into the case file): `claimKindOf` gives the kind of claim with its source (`person-said`: their answer to "What kind of dispute is this?", the overview's list, a form; `confirmed`: a suggestion they ticked; `route-implied`: the issues picked on a civil or Family form) and the catalogue kind its checklists follow; a kind made by the site (the guided route's story match, the classifier, an older case's unticked match) is only a `proposal`, never held and never over the person's answer. `claimKindLine` is the one line every screen shows for it; `kindForAnalysis` / `analysisClaimType` fill the analysis engine's input from it; `claimKindAnswer` is the overview list's write. The old keys (`intakeData.extra.confirmedClaimTypeId`, `claimTypeUserConfirmed`, `claimTypeQuote`) are read here only, as an older saved case's fallback; nothing writes them any more except the analysis engine's echo of its own input.
- Owns: `SLOT_FACTS` (20 facts, in display order; `story` added 1 Nov: held once the story is given, its words in `storyText`/`savedStory`, changed only with the story box, never shown as a line or through "Change"), `conferenceKind` (which conference a conference date is for, from the question answered or the words; `:370`), slot states (not-asked / answered / unsure), `caseFileOf` (reads, in order: the saved position's step and claim kind, the situation record, each area's form, Small Claims guided answers, the review's answers and "I don't know yet", skips, the Family triage, the case file's own unsure list, the saved case's dates and answers; first answer wins; the saved copy of the chat's answers, `master_result.intakeAnswers`, answers only where the checkpoint keeps no record of the Small Claims chat (an older saved case, a reload before the checkpoint caught up), never beside that record (A3, 3 Nov); words the Small Claims fill put in a box, `"small-claims".filledWords`, are never an answer (B3, 3 Nov)), `alreadyAsked`, `nextQuestion`, `askable`, `chatMayAsk` (the gate every chat asks through: a fact held answered or unsure is not asked by a chat), `chatQuestionToAsk` (a chat sentence as it is asked: whole, its open part once its fact is held or it was asked and replied to in this conversation, or nothing), `askedAndReplied` (the conversation check every chat uses: the follow-up chat's route, GuidedFormChat, the Small Claims guided chat), `withUnsure`, `slotText`, `withCaseFileDates`, `unsureDateQuestions` (the step page's date questions held not sure: shown folded, never asked; a date question is marked only by an actual "not sure", and never once it or its fact has a real answer from any source, 1 Nov). A fact held unsure is never asked again by any screen in any court (site owner, 31 Oct; it replaced option 1's "offered once more at the end": `nextQuestion` has no `atEnd`, and `offeredOnceMore` / `withOfferedAtEnd` are gone). `npm run test:not-sure-never-asked`.

- One change path, latest change wins (rule 6, 31 Oct): the person's change of an answer is kept in the case file's own section as the change record (`caseFile.changes`: per fact `{ state: "answered", value }` or `{ state: "removed" }`, with `at` and `seq`), written only through `withChange` (the one write path; `app/_components/ChangeAnswer.tsx` puts it as a touched review answer). `caseFileOf` applies it last (`applyChanges`), over every older source, so no guided answer, overview pick, form value, situation answer, saved position or saved copy brings a changed or removed value back; a removed fact is not held and not asked again by itself (`notAsked`). Newer still wins: the overview's own pick saved after a change (`position.claimKindAt`, stamped by the server), and THE NEWEST ANSWER FROM ANY PLACE (founder, 1 Nov): a later form, question or review-box answer to a fact that is under the record, or that the case file already holds with another value from another place (`followAnswer` with the held case file, from `IntakeRecovery` `put`), is recorded as the newest change with its time (the same place again -- a box typed key by key or re-saved -- is never a change; a box emptied for a fact the record holds records the removal; the start answers are never recorded here); `applyChanges` applies changes in time order (the browser's clock until G2(b) gives the server's number; `npm run test:newest-answer-wins`). The review's text boxes save when the person leaves the box, so a box never turns into its held line at the first key. "Not quite" on the kind is kept by the case file too (`caseFile.turnedDown`, `withTurnedDown`), so `claimKindOf` never proposes a turned-down or removed kind, after a reload or "Start the questions again". `changedWords` gives a screen that still shows a fact from its own copy (the overview's amount, parties, outcome) the change instead; `answerNow` does the same for a screen that repeats an answer back (the questions one at a time, "Got it: ..." and "What we already have"; the Small Claims chat's "Confirmed from my story"), so the newest answer shows there too, after a reload (founder's Chrome check of #536, 1 Nov). "You changed an answer, so please review and confirm again." is the saved marker `workflowStatus.intakeReview.changedAfterConfirm`: kept by "Stop initial questions and review" and "Return to intake controls" (`transitionReview`) until Confirm, shown in the review whether collecting or reviewing, and on the case page's gate (`savedCaseChangedAfterConfirm`, `app/cases/[id]/layout.tsx`) together with "What we have so far" (`CaseFilePanel`) as the case file holds it now. `npm run test:change-path`.

**`app/_components/NotAnsweredYet.tsx`** — "Not answered yet: add it when you know" (`askCopy.ts` `NOT_ANSWERED_YET`, `ADD_IT_LATER`): the one quiet line for a fact the person said they do not know (a skip, the words typed, "I do not know yet"), shown where a screen would otherwise ask it again (site owner, 31 Oct). `NotAnsweredYet`: the review's line (`IntakeReviewPanel`, from `intakeReview.ts` `notAnsweredYet` and `reviewBoxState`), with `ChangeAnswer` in its `adding` mode ("Add it", the one change path). `NotAnsweredYetField`: a whole form's box (Small Claims, civil, Family) folded into the line while the case file holds the fact not sure, or whenever the box's own words are a "not sure" (6 Nov; `AskedField` likewise for Small Claims); "Add it" opens the form's own box. The step page (`StageAnswerPanel` `laterDates`, and `stepNotSure`: "Where is your case?" folded, with no step suggested in its place, while the case file holds the stage not sure; "Add it" opens the list; founder, 1 Nov), "What we have so far" (`CaseFilePanel`) and the overview's kind chooser use the same words. Never counted as still to answer (`remainingEssentialQuestions`), never blocks Confirm.

**`app/_components/ChangeAnswer.tsx`** — "Change": the one control for changing or removing an answer already given. Shown on every held line of the review (`IntakeReviewPanel`, "already given; it is not asked again"), and for the case page's "Change" in "What we have so far" (`CaseFilePanel` links to the builder with `?change=<fact>`, which opens the review with that fact's choices open: the case page is outside the builder's store, so the change goes through the same write path rather than a second, server one). Choices per fact: the kind of claim per court (the Small Claims "What kind of dispute is this?" choices; the civil and Family issues lists), Yes or No, or a typed answer (a day checked with `dateAnswerCheck`), and "Remove this answer". Side, court, stage and papers are changed with the start questions (they choose the court and its steps). A change cancels the confirmation (`intakeReview.ts` `materialFacts` reads the change record; `reconcileReview` records `changedAfterConfirm`, and the review says "You changed an answer, so please review and confirm again.").

**`src/lib/case-system/caseFile/caseFileOfMaster.ts`** — the case file of a saved case (its checkpoint and saved position), for a reader that has only `master_result`: `caseFileOfMaster`, `claimKindOfMaster`; `courtOfSavedRow` (with `SAVED_COURT_COLUMNS`), the court of a saved case row through the case file, the court column only as its fallback (for the builder opening an id with no court). Read by `caseRecord.ts` (`readCaseRecord`) and `caseReview.ts` (`caseFileFromMasterResult`), so "Check my case file" and the AI's fact text read the same slots as the screens.

**`src/lib/case-system/caseFile/aiCaseContext.ts`** — the case context an AI call is given, from the case file (rule 8, 30 Oct), claim type only so far: `claimKindAiContext` (the story and side as held, the person's kind as known, a suggestion open only while none is held, the kinds turned down only to be left out), `classifyClaimTypeBody` (the guided chat's `/api/intake/classify-claim-type` request), and (31 Oct) `researchCaseContext` / `researchContextLines`: the kind of claim in words (a Small Claims dispute category, the civil or Family issues picked; a suggestion only marked as one; a kind turned down never), sent with each court's analysis request, checked by its route (`parseResearchCaseContext`) and told to the analysis's AI research (`storyRetrieval.ts` `queryPrompt`, used by `researchStory` and plain retrieval). Every other AI prompt still builds its own context (inventory rows 133-147).

**`src/lib/case-system/caseFile/factsOfQuestion.ts`** — which fact each question asks for.
- Owns: the `FACTS` map from question id (situation, civil/Family fields, Small Claims guided ids, step-page date ids, triage ids) to facts. An unlisted question is its own fact.

**`src/lib/case-system/caseFile/storyLines.ts`** — story lines for "What we have so far" (display only, never fills a slot; never a fact the person removed, 6 Nov). Civil and Family only: the Small Claims case page lists the record alone (3 Dec 2026).
- Owns: other party (with any badge numbers), where married, the claim against you, safety sentences, and the story's injury, damaged property, complaint, witness and lost pay (the first sentence that says each).

**`src/lib/case-system/caseFile/triageFromCaseFile.ts`** — skips the Family triage's "does this involve children" when another question already answered it.
- Reads: `caseFile.ts` (`alreadyAsked`), `family/statusTriage.ts` type.
- Read by: `app/builder/_components/FamilyStatusTriage.tsx`.

**`src/lib/case-system/intakeReview.ts`** — what the review shows, and review state.
- Owns: `reviewEntries` (situation answers shown first and marked `fromStart`), `remainingEssentialQuestions` (filtered through the case file gate), `smallClaimsInitialAnswers`, `panelAnswerFacts`, `materialInitialFacts` (what counts as a fact change), `existingFactChanged` and `renewsInputRevision` (the one rule for what cancels a confirmation, browser and server; `npm run test:confirmation-rule`), `applyFactRevisions`, `confirmedAnswerChanged` and `confirmedFactMarks` (after Confirm, an answer counts as changed only against the facts as confirmed, recorded by `transitionReview`; never against the last key press, so typing into an empty box keeps the confirmation; `saveCheckpoint` uses the same. The marks also hold each answered fact by its case-file value, from any place (not story suggestions, "not sure" or step-page answers), and a box for such a fact is judged by the fact: the chat's confirmed amount typed over in the whole form cancels the confirmation, a reformatted amount does not; `npm run test:confirmed-fact-change`), `factsRevision`, `guidanceFactsRevision`, `guidanceNeedsUpdate` (next steps made before an answer added after Confirm: outdated, the confirmation kept), `inputRevision`, `reviewPhase`, `transitionReview`, `reconcileReview`, `guidanceIsCurrent`. Also `reviewQuestionList` (the review's one list, "Initial questions", from the saved case only: the questions still to answer, and those answered in the review as the case file records them, `caseFileOf` -> `answeredInReview`, each in its fixed place, `reviewQuestionRank`; nothing held in the page, so a reload or a second tab shows the same list; fault 1, 31 Oct; `npm run test:no-page-held-answers`). A question said "not sure" (here or anywhere) is in that list only as its quiet line (`notYet`, from `notAnsweredYet`), in its place; "N still to answer" counts `!answered && !notYet` (site owner, 31 Oct; `npm run test:not-sure-never-asked`, `npm run test:not-sure-goal-review`).

**`app/_components/IntakeReviewPanel.tsx`** — the review screen.
- Owns: listing entries, editing them, remaining questions with "I don't know yet", stale answers shown with their question, Confirm. Draws the one question list from `reviewQuestionList`; an answer given here is recorded in the case file's section (`withAnsweredInReview`), never in page state (fault 1, 31 Oct).
- Reads: `intakeReview.ts`, `caseFile.ts` (`caseFileOf`, `slotText`), `situation.ts`, `storyBasis.ts`, `dates.ts`, `guidedFields.ts`.
- Read by: `IntakeRecovery.tsx:450` only.

**`src/lib/case-system/intake/asker.ts`** — THE ONE ASKER for Small Claims (founder's plan step 5, 1 Nov). `askOf` / `mayAsk`: may this question or box be shown? A fact the person holds (their confirmed answer, "not sure", or removed by them) is never asked; a story guess (`confirmed: false`) holds nothing, so it never hides a question and never fills a box. Used by the question engine (`selectQuestions(..., { held })`), so the Small Claims chat (the page sends the case file, `heldForEngine`; the route reads it slot by slot, `heldFromRequest`; held questions are never sent or saved as answered), its story proposals, and the review's questions all come from it; the review's boxes (`reviewBoxState`, `IntakeReviewPanel`) and the Small Claims form's boxes (`app/_components/AskedField.tsx`: "not sure" folds into the quiet line; `useHeldFill` puts the person's held answer into an empty box once (its words recorded in `filledWords` first, then the box, so a first fill never looks like a new answer and never cancels a confirmation; F9, 7 Nov), never over what they typed, never again once they cleared it, kept in `"small-claims".filledFromCaseFile`; while a box still holds the words it was given (`"small-claims".filledWords`) it follows the newest answer, or is emptied when the fact is no longer held (`filledToFollow`), and the case file never counts those words as an answer) decide through it. Civil and Family still ask through `caseFile.ts` (`alreadyAsked`, `chatMayAsk`). `npm run test:sc-asker` (behaviour, Form 7A's needs, story guesses), `npm run test:sc-one-asker` (no Small Claims screen bypasses it).

**`src/lib/case-system/caseFile/boxFollow.ts`** — the whole form's boxes follow the newest saved answer, in all three courts (rule 3; Chrome check of #544, step 14). `boxesToFollow` maps each text box to its fact (`fieldFacts.ts`) and asks `caseFile.ts` `followWords` what it must show: the newest answer's words, or empty when removed or "not sure"; a box that is itself where the newest answer came from, or that the person is typing in, is left alone. `app/_components/AskedField.tsx` `useBoxesFollow` (called by `SmallClaimsIntake`, `CivilIntake`, `FamilyIntake`) writes the words into the form's copy through the one writer (`caseWrite.ts` `writeFollow`: no change recorded, confirmation untouched, nothing sent).

**`src/lib/case-system/caseFile/chatTurnFacts.ts`** — the Small Claims chat's facts after a turn (`GuidedSmallClaimsIntake` `turnFactsToSave`): a fact the person holds (answered, "not sure" or removed) keeps its value; the model's reading of the story never replaces it, unless this turn answered that question or the person accepted a story card (rules 2, 4, 8; Chrome check of #544, step 18). The same kept facts go to the analysis and the depth questions. The chat's own copy is never the answer either (`factsWithRecord`): an answer the person changed elsewhere (the amount on the review while the chat is open) is what the chat saves and sends on, and a removed answer is not sent; `app/builder/page.tsx` applies it again to the facts handed to the analysis at "Show my next step" (test:chat-uses-record).

**Chrome check of #545 at 7bce410, 9 Nov.**
- `pendingFacts.ts` `afterSend` (the one reply to every answer the tab sends: Change boxes, questions, review, whole-form boxes, all courts): an answer changed again while its previous save was on the way moves onto the number the server just gave, so the tab never takes its own save for another tab's; a save from another tab is still "Not saved yet" (`npm run test:in-flight-edit-kept`).
- `nextStepPractical.ts` `isDivorceApplication` is the one rule for Form 8A, read on `caseFile.ts` `neverMarried` (one reader): `practicalFor` (`notMarried`), `withoutDivorceApplication` (forms, folded forms and the Forms tab's "For your step" `leadForms`) and `FormsNamedHere` (`notMarried`, from the step card, the Forms tab and `NextStepsCard`).
- `FamilyStatusTriage`: the Home city is the person's recorded municipality, read over the card's record and never asked again; the other person's municipality is its own question (`statusTriage.ts` `other-party-municipality`).
- `deadlineEvents.ts` `caseDatesWithStory` marks the dates read from the story (the step card sends them; the case file page and the workspace route mark `casePosition` `datesFromStory`); `computedDeadline.ts` then says "Based on the date in your story" (`deadlineTemplates.ts` `computed-date-*-story`), and "the date you gave us" otherwise.
- The case file page (`app/cases/[id]/case-file`) shows the amount and the other party from `caseFileOfMaster` (the one reader).
- `factRecord.ts` `applyFactWrites` saves the case's title (`master_result.caseTitle`) whenever it saves the other party; the dashboard reads that saved title (`caseTitle:master_result->>caseTitle`), never `intakeData.otherParty`; `CaseHomeContext` `caseTitle` uses it only when no case file is loaded.
- The builder's save keeps `intakeData` without `masterResultPatch` (the merged record it nested every time: staging rows reached 4.6 MB).

**Production Chrome check, 8 Nov (B1-B6).**
- `caseFile.ts` `caseFileOf` reads `home.otherParty` (the accepted reading's other party) as an answer; the Small Claims questions route's review shows the other party the record holds (`intakeReview.ts` `withHeldOtherParty`, called by the review panel only: never one of `reviewEntries`, which also decides what a confirmation rests on; a case-file value there lost a typed-then-confirmed amount in the carry test), and Form 7A's "The other party's name" reads it (`StatementOfClaimSurface`, `heldWordsOf`) until the person types their own there.
- `GuidedFormChat`: a "pick everything" question is never answered inside another question's story group (the kind rode along with the amount); it is offered on its own, and "No, let me answer" opens its boxes, so a second kind can be added (B6, `tests/browser/pick-everything-asked.spec.ts`).
- `FamilyStatusTriage` / `statusTriage.ts`: the lived-together dates are read from the story (`livedTogetherFromStory`), typed as a year, a month or a day (`readPartialDate`), and a question set aside with "I'd rather not answer yet" is not asked again on the page; "What to confirm next" never asks the municipality the card recorded (`answeredQuestions.ts` `withoutMunicipalityAsked`) (B3, `npm run test:family-triage-dates`).
- `StageAnswerPanel` `forThisPerson`: the s. 23 (1.1) leave sentences are left out once the recorded amount is over $50,000, on the card and, since change 23 of 2026-11-21 (`withoutLeaveSentencesForAmount`, also the civil before-filing step's four sentences), in the full answer's "What to do next"; `nextStepPractical.ts` `practicalFor` leaves out Form 8A for someone who recorded they were never married (`notMarried`, from the case file, on the card and the Forms tab); the Civil starting step lists 14D and 14F; other steps whose text names a form not listed are in `scripts/verification/stepFormsNamedPending.json` for legal review (B4, `npm run test:step-forms-and-text`).
- `src/lib/content-library/forms/formCount.ts`: one count of a court's official forms (the official site's), used by the court page and the Forms tab, which shows one card per form (`oneRowPerForm`: the catalogue holds Forms 20F and 20R twice) (B5, `npm run test:form-count`).

**`src/lib/case-system/parties/parties.ts`** — the parties record (site owner, 14 Nov 2026).
- Owns: the record's shape and its check (`readParties`), a party's name (`partyName`), what is still to ask (`detailStatus`, `detailsToAsk`), the story's party details as offers (`storyPartyOffers`), the story without its party-detail sentences (`storyWithoutPartyDetails`), each side by the person's role (`partiesByRole`). Saved at `sections.caseFile.parties`; read only through `caseFileOf` (`file.parties`).
- An older case: `caseFile/oldParties.ts` reads its parties from the other party fact and the Small Claims form's boxes, inside the case file module; never saved.
- **Numbered by the server** (site owner's choice, 24 Nov 2026): `writeParties` marks the record not sent yet (`partiesPending`); the tab sends it by itself to `POST /api/cases/facts` (beside the fact writes, as offer choices are) before any whole save; the server writes it with the next `partiesSeq` (`caseFile/serverFacts.ts sectionWithSavedParties`, `factSave.ts`), and a tab's whole save keeps the server's numbered record over its own older copy (`withStoredFacts`), so a second tab's Parties edit is saved even when its whole save meets a conflict on another answer (`test:server-parties`; `fact-two-tabs.spec.ts`). A case the server never numbered keeps the tab's copy, as before.
- Written only by `app/_components/caseWrite.ts` `writeParties`, from `app/_components/PartiesStep.tsx`. Never read by an AI request builder (`test:parties-never-to-ai`); the label layer (`security/requestNames.ts` `partyNameLabels`) labels every name, street, postal code, phone and email it holds.
- **The names every screen shows** (16 Nov 2026): `partyNames`, the person and each other party its own name; the case snapshot ("Parties recorded"), the case file page ("Other side"), "What we have so far", the case record's own name (`caseRecord.ts`: the exhibit book, child support), the responding draft and the exhibit book cover read it (`test:stale-copies`). The case review, beside a model call, is told yes or no only (`parties/partiesHeld.ts`; rule 3).
- **Each court's words for the sides** (16 Nov 2026): `sideWordsOf` / `partySideWord`, Family's applicant and respondent, Small Claims' and Civil's plaintiff and defendant; the Parties step, the record drafts, the responding draft and the exhibit book cover read it (`test:parties-words-per-court`). The Parties step reads every Family party as a person (never "A person or a company?").
- The Parties step also offers the other party's name the story reading showed (`storyPartyOffers`' `named`, from `caseFile/storyOffers.ts`): a one-word name is a first name (Chrome milestone S5, "Alex").
- **Held from another place, never offered again** (C9, 23 Nov 2026): the person's own city and Ontario from the home page (`withStartLocation`), and the other side's name the person gave in the chat or the review (`withHeldOtherName`, read with `caseFile.ts heldOtherName`), are shown in the parties as held, with Change. `caseFileOf` applies both, so the forms read them too; the Parties step applies them to its own record as well. They are marked `heldElsewhere` and never saved in the parties record (`writeParties` drops them through `withoutHeldElsewhere`), so the home page and the case file stay the one place each is kept. The person's own name typed in the Family form is held the same way (`withHeldYourName`). A whole name's first and last name are split on read (`withNameParts`, site owner, 23 Nov 2026: split on the server, no AI), shown filled in with Change, never offered. A description ("A contractor company", "the landlord") is never a name (`factTypes.ts` name check).
- **Where the claim is filed: the one source of the court office** (site owner, 1 Dec 2026, finding 5). The home page's city is where the person lives (its hint says so) and fills their own address only. The Small Claims court office on page 2 and the case page comes from `caseFile/courtCity.ts`: `courtCityOf`, the answer to page 1's "Which Small Claims court office is the claim filed at?" (`sc-court-office`, asked once papers exist), held from the story when the step 5 reading states `courtLocation` (a saved court city its quote writes; `flow/storyAnswers.ts`); and, on the wrong-place step, `rightCourtCityOf` (the reading's `rightCourtLocation`): "Your claim belongs in {city}". Not known, no city's offices are listed as the person's. No pattern reader reads either. Civil and Family still list the home city's offices until their rebuild on the two pages.
- **The one asker** (site owner, 23 Nov 2026; Chrome's test of #561: 32 repeats while C9 counted 1). `caseFile/heldAnswer.ts` decides whether a question or box is held (`heldAnswer`; `isHeld`, `missingQuestions`, `chatQuestionFor`: the questions of a list still to ask, and what a chat may still ask), moved there from `intake/asker.ts` (askOf, mayAsk) and `caseFile.ts` (alreadyAsked, askable, nextQuestion, notAsked, chatQuestionToAsk), all deleted. `caseFile/missingFacts.ts` returns what a place may still show, read from the record's own story so it is read when it ARRIVES, guest or signed in, with no AI: the Small Claims form's story offers (`missingFacts`, "sc-form"; the form's own `extractFromStory` is deleted) and the Form 7A checklist (`form7aFromRecord`: an item whose fact the record holds, the amount or what was agreed, is never "Still to add"; what the story says is offered on one screen, "From your story we found", one Yes and a "Not right" each). The Parties step offers each party's name, person or company and city from a "Name, City, verb Name, City" introduction (`parties.ts storyPartyOffers`). The Small Claims chat starts by itself from a story the home page already read. `test:one-asker` checks it, and that every deleted asker stays deleted.
- **The case file's readers for facts kept outside its slots** (C9, 23 Nov 2026), each the one place every screen reads it: `heldYourName` (the parties), `heldLocation` (the home page's city and province), `heldDocuments` (the papers filed), `heldOtherPartyCity` (where the other person lives, the Family status questions), `heldLivingSituation` (where the children live), `heldServiceWords` (how the papers were served, as another place holds it), and `childSupportStartFrom` (what the child support builder starts from). `serviceMethod` and `evidence` are slots. The one function (`factStatus.ts questionStatus`) reads a question with no slot by its own id (`CaseFile.answers`, `unsureDates`), the documents and the city. The situation questions read the case file through `situationHeld.ts`, the stage card through `stageHeld.ts`, and "Found in your description" through the one asker (`caseFile/missingFacts.ts missingFacts`, "sc-form"). `factPlaces.ts HELD_BY_READER` names each reader; `test:fact-places` checks it exists. Where the children live, answered in other words on the home page or in the chat (`caseFile/answeredElsewhere.ts`, one map read by the case file and the review), is held in the review's box with Change, never offered. Every AI-written question about the case carries the fact it asks (`groundedCognition.ts`, through `factsOfQuestion.ts factOfAskedText`) and is dropped wherever the case file holds it; one naming no fact is dropped. What was agreed (`agreementTerms`, a slot) is held from the Small Claims depth questions about the agreement (typed answers in `guided.depthStateMap`, story offers kept in `guided.earlierAnswers`, an older case's `elementStateMap`), is the fact of the AI's terms question, and is not asked by the depth phase or "What to confirm next" once held; "What to confirm next" asks in words only (`mayAskWords` `wordsOnly`), with the one story reader's reading (`storyReader.ts readStoryFacts`, through `statedInStory` / `quotesOf`; read, never offered), so it never asks what the story says was agreed.

**`src/lib/case-system/forms/`** — one map per official form, and the fill.
- `formMap.ts`: a box is filled from a fact or blank on purpose (a blank box may name the fact the record would need, `needsFact`); `fillForm`, `pdfValues`. `maps/form7A.ts`, `maps/form1A.ts` (every party after the first, three to a copy); Small Claims `maps/form9A.ts` (Defence), `maps/form8A.ts` (Affidavit of Service); Family `maps/familyForm8.ts` (Application), `familyForm10.ts` (Answer), `familyForm13.ts`, `familyForm13_1.ts` (financial statements; only the parties and "My name is" fill). `maps/index.ts` lists the forms filled, with `neededFacts` and `neededWording`. Family forms take each side's boxes from `familyPartyBoxes.ts`; `mapHelpers.ts` holds shared builders. `maps/index.ts` `FILED_BY` / `filledFormFor`: which side files each form; the Forms tab offers the filled form on its card for that side (16 Nov 2026).
- **`app/_components/FilledForm.tsx`** — the one place a filled official form is offered: "Download filled Form N (PDF)", the box list (each box's value, or what is missing and where to add it). On the builder's Form 7A section in every return, whatever the kind of claim (`FilledForm7A.tsx`, with Form 1A), and on the Forms tab's card (`FormsWorkspace.tsx`). The only browser caller of `POST /api/cases/forms/filled` (`test:filled-form-reachable`).
- `textFit.ts`: what fits each official box, worked out the way pdf.js draws it (`boxGeometry.json`, `helveticaWidths.json` from `npm run forms:geometry`). `fillForm` puts in a box only a value that fits at a readable size (several lines given already broken into lines); a value too long is left blank with the whole value to write by hand. The reasons on Forms 7A and 9A are split across their boxes by what fits (`splitToBoxes`), the rest on attached pages.
- `printableText.ts`: which characters the downloads can print (WinAnsi on the attached pages; the forms' own fonts in the boxes, French included), spaces of every kind printed as a space, and the refusal that names any other character ("This is a limit of the site"). `printableValues` is the one gate: `filledFormPdf` and `/api/generate-form` (every court, pdf-lib Helvetica) pass their values through it, and the attached pages check their overflow. The exhibit book (`exhibitBook.ts`) passes the names and titles it prints through it too, and its route says `exhibitBookUnprintableMessage`. `verifyPrintableEverywhere.ts` fails the build when a new PDF writer skips it.
- `src/lib/logging/safeLog.ts`: what may be logged about an error: its name and a safe code (`safeError`), and where it was thrown (`errorFrames`), never its message, details, stack or a body. Every server log call uses it, and the error handler (`serverErrorLog.ts`, `server_errors`) keeps only messages the site wrote itself (`SiteMessageError`). `verifyNoWordsInLogs.ts` (in `test:server-error-log`) fails the build on a new log call that writes an error's message, a caught error or a body.
- `fontMaps.ts`: French in the boxes. `officialPdf.ts` `fillReadable` fills the court's form as published, and only when pdf.js could not write a box's text (a box font without a character map) fills it again with an update appended to the court's file that gives those fonts the form's main character map (`fontMaps.json`, `npm run forms:font-maps`). The court's protection is kept; a download that needs no map is unchanged.
- `attachedPages.ts`: the attached pages, from the map's `attachments` (the person's words that overflowed, headed with the form's own words and "(continued)"). `officialPdf.ts` `filledFormPdf` is the download: the filled form, then those pages (pdf.js `extractPages`), or no pages when nothing overflowed. The form's "pages attached" tick reads the same sections. `POST /api/cases/forms/filled` sends it.
- `formContext.ts`: what a form is filled from, through `caseFileOf` only (parties by role, amount, the person's own words). `officialPdf.ts`: the court's own PDF (`docs/sources/forms/`) filled with pdf.js, server only.
- Read by: `app/api/cases/forms/filled/route.ts` (the PDF, signed in), `app/_components/FilledForm.tsx` (every box on screen: the 7A section and the Forms tab), `src/lib/case-system/drafts/recordDrafts.ts` (the four drafts).

### Shared readers

- **`src/lib/case-system/loadCase.ts` `loadOwnedCase`** — the one loader of a person's case (3 Dec 2026, Phase 1 (a) of the one-record plan). It waits for this case's saves still on their way, reads by id and owner, and tries a failed read twice more. The case page, page 1, page 2, the builder (`intakeCheckpoint.ts` `loadCheckpointCase`), the forms page and the saved-court lookup all read through it. `test:one-loader` fails on any new direct read of one case by id; the saves that read the row they write are listed there with their reasons.
- **`src/lib/case-system/caseFile/factPlaces.ts`** — the when-and-where table (C9, 23 Nov 2026): every place a person sees, each fact it can show there (asked, offered, or shown back with Change) and what decides whether it is shown once the fact is held elsewhere (the case file, the first place it is asked, a record of the place's own, or nothing). `test:fact-places` keeps it honest (every question the site asks by id is in a row; a row saying the case file decides is tried with a file where every fact is held) and counts the repeats: a place asking or offering a fact with no case-file gate where another place in the same court has it. The known ones are in `scripts/verification/factPlacesKnown.json`, which may only shrink; a new place or question is added to the table in the same change.
- **`src/lib/case-system/caseFile/factTypes.ts`** — every fact's type (18 Nov 2026, decision 1): yes/no, amount, date, name, place, choice or words, typed by fact so a fact with no type does not compile (`test:fact-types` lists them). The one writer keeps only a value of its type (`caseFile.ts give`, `factRecord.ts normalised`); the chat's and the review's story suggestions, the one offer place and the Parties step offer only a fitting value (a sentence is never a yes or no, a place never a name). Whether a defendant claims money back is its own yes/no fact, `defendantsClaim`, asked with their outcome in words.
- **`src/lib/case-system/intakeReview.ts` `statedInStory`** — the one story reader (21 Nov 2026, batch (a)): every fact the story states (the date, the amount with the reading's total, what the person wants, the children, the day served, a court date; with a court, the role, the kind of claim, the papers filed and the other side), each only ever offered. The home page's questions (`factQuestions.ts homeAsks`, with the reading the card shows), the Small Claims chat's offers (`statedProposals.ts`), the Civil and Family chat (`guidedFields.ts`, through `quotesOf`), the review's first suggestions and the start's side cross-check (`IntakeRecovery.tsx`) all read it, so the home page never asks what the intake then offers (S1, S7). `npm run test:one-story-reader`.
- **`src/lib/case-system/caseFile/storyOffers.ts`** — the one offer reader (16 Nov 2026): the amount and the other party the story reading showed (`home.understood`, when it is the reading of this story), when the person's own words write them (an amount, or the sum of amounts written; a name, one word included, never a witness or part of a longer name), else the story's own reader. Read by the review's suggestions (`suggestInitialAnswers`), the stated values (`statedInStory`, the chat's offers: the guided turn carries the reading's facts, used only in this pure step), the Parties step, the home page's save, the Civil form (`test:offers-one-source`), and the home page's reading questions (`offerForAskedWords`, 18 Nov 2026: a question asking the amount or the other party, with an empty box, offers the story's value with its quote; never the amount to a person defending, never a name the question already names, never the other party for a question about the person's own side; `test:chrome-pass-2`).
- **`src/lib/case-system/intakeReview.ts` `continueNeeds`** — the one continue rule (16 Nov 2026): while the review is open and still needs something, the review's Continue and every route's "Continue to your next steps" are held, each with the same "Still needed" line (`ReviewNeededNotice`; `test:ui-faults`).
- **`app/_components/afterPointer.ts`** — every save on blur waits for the click that took the focus, and runs at the click itself, so the click lands and its handler sees what was typed (`test:ui-faults`; `tests/browser/first-click-after-typing.spec.ts`).
- **`src/lib/case-system/family/marriedOnly.ts`** also owns `isMarriedOnlyLaw` (the Divorce Act, Family Law Act Parts I and II) and `MARRIED_ONLY_SCREEN_TEXT`: after No or "I'm not sure", the folded fees part, the triage's divorce line, married-only steps in "What can happen next" and those provisions in "The law behind this" are not shown (`test:not-married-everywhere` 6 to 9).

- **`app/builder/_components/storyAnswers.ts`** — reads answers out of the story with the quote they came from (role, amount, goal, children in plain words, other party, served date, filed papers from the story's own filing words, court date, a civil or family case's kinds where the story names them). Suggestions only. Re-exports `sentences`. `amountFromStory` just calls `claimAmountFromStory` (line 169). It holds the one set of name patterns (`STORY_NAME_PATTERNS`, 22 Nov 2026): a name the story gives by the words around it (the other side, the person's own, anyone else), a title never read as a name; `otherPartyNameFromStory` offers the other side's, and the label layer (`security/requestNames.ts` `storyNames`) labels every name the patterns find, read from every text a request or saved case carries (`npm run test:story-names-never-sent`, for the wordings it lists). A name written in a way no pattern knows is still sent as typed.
- **`src/lib/case-system/claimAmount.ts`** — the one reading of "the amount claimed" from the story (`claimAmountFromStory`, `moneyMentions`): an amount owed beats one paid, a fee or a price; unclear means nothing is offered.
- **`src/lib/case-system/dates.ts`** — the one date module: find, parse, check (`isRealIsoDate`), format the way a court writes it (`formatForCourt`), never invent precision, flag ambiguous numeric dates. A deadline's date (`deadlines/holidays.ts formatLongDate`) is the same words with its weekday in front ("Thursday, December 10, 2026"); a date answered on page 1 shows the same way on page 2 (`caseFile/flowAnswers.ts`). `test:ui-faults` (g).
- **`src/lib/case-system/sentences.ts`** — the one sentence splitter (handles "Ltd.", "Dr.", "s. 24", "Oct. 6", and initials: "J. R. Tolkien", "A.J. Smith" stay one sentence, so the name reader sees the whole name).
- **`src/lib/case-system/format/recordedAmount.ts`** — strict parse/format of a typed amount (`parseRecordedAmount`, `formatRecordedAmount`); anything not a plain number is shown as typed. `formatAmount` is the one way a screen writes an amount, cents only when there are cents ("$12,500", "$1,850.50"; `slotText`, the story offers and readers use it); a court form's box keeps two decimals (`formatAmountForForm`, Forms 7A and 10A). Full review of 3 Dec 2026; `test:ui-faults` (g).
- **`src/lib/case-system/intake/claimKind.ts`** — the one rule for which "kind of claim" may be shown and read from a story (`isKindOfClaim`, `kindFromStory`, `storyQuoteFor`, `LOAN_WORDS`): only `sc-claim-*` kinds, only with a source. What a case's kind IS comes from the case file (`caseFile.ts claimKindOf`), which calls `kindFromStory` only to make a proposal.
- **`src/lib/case-system/copy/rawKeys.ts`** — words for stored option codes (`optionWords`, `inWords`) and a detector for raw codes, field names and stage ids reaching the screen (`rawKeysIn`, used by `test:raw-keys`), and one for the reasoning profiles' internal wording (`internalWordingIn`, less the words a person is offered as answers).
- **`tests/browser/harness/unsureShown.ts`** (test-only) — the screen check for typed "I do not know yet" shown as an answer (`unsureShownAsAnswer`, over the visible text outside controls and the person's own chat messages, `UNSURE_SHOWN_SKIP`); the story pack runs it on every screen it checks, `test:unsure-never-saved` checks it. Every printer of a stored answer reads it through `caseFile/unsureAnswer.ts` (`answerWords`, `isTypedUnsure`): `earlierAnswerWords`, `slotText`, the overview's snapshot, `caseRecord.ts`, the case file page.
- **`src/lib/case-system/canonicalJson.ts`** — one JSON text for one value: object keys sorted. Every comparison of a value read back from the database (jsonb reorders keys) with the page's copy uses it: initial facts (`intakeReview.ts`), story tags (`storyBasis.ts`), the store's "unchanged" check (`IntakeRecovery.tsx`), the family status (`app/builder/page.tsx`). Without it the first Confirm bounced (Chrome, 28 Oct).
- **`src/lib/content-library/leaveRuleWords.ts`** — the Small Claims leave rule (CJA s. 23 (1.1), (1.2); r. 14.01.1 (2), (3)) in its own words with its citation, in place of the published library's wording on screen (`StageAnswerPanel` `courtWords`); "A claim above it needs no such leave" removed.
- **`src/lib/case-workspace/fileFetch.ts`** — every download or open of a file: fetched by the page first, tried once more with a fresh link, a failure said on the page (the case's files, the exhibit book, the forms page).
- **`src/lib/case-system/copy/caseWords.ts`** — the stage (`stageInWords`), the side (`roleInWords`, the start answer's own words for a case already going) and a filed paper (`documentInWords`) as a screen shows them. The overview and the review read it; the guided box and the form routes take the start answer's words from `situationAnswers().roleWords`.
- **`src/lib/case-system/copy/storyGuidance.ts`** — the one guidance text every story box shows (`STORY_GUIDANCE`, the owner's words, 30 Oct), rendered by `app/_components/StoryGuidance.tsx` as visible helper text tied to the box with `aria-describedby`: the home page, the "not sure which court" guide, the Case story editor (`StoryEditor`: the three forms and the review panel), the Small Claims one-at-a-time box before its first question, and the civil/Family one-at-a-time story question (`story: true` in `guidedFields.ts`). No box has a placeholder or hint of its own (`test:story-guidance`; on screen, `tests/browser/story-box-guidance.spec.ts`).
- **`src/lib/case-system/copy/suggestionCopy.ts`** + **`app/_components/UseSuggestion.tsx`** — the one control every suggestion is offered with (owner, 31 Oct; three choices since 14 Nov 2026: what is offered, then "Yes", "No, that's not right", "I'm not sure"): a suggestion read from the story or made by the site is never pre-ticked, pre-selected or pre-filled. Each offer passes its target (`offer`: its key and the case file's fact), and its No and Not sure go through **`app/_components/offerChoiceSave.ts`**, the one handler, over **`src/lib/case-system/caseFile/offerChoice.ts`**: the choice is kept under the key in `caseFile.offerChoices`, so the offer is never made again, and "I'm not sure" settles the fact (the change record inside the intake; `POST /api/cases/facts` on a case page), so no screen asks it again; a date offer settles its own question (`unsureDates`). The review, the Parties step and the story card keep the choice in a record of their own (declared). Rendered by the review (`IntakeReviewPanel`), the Small Claims questions ("Here's what I understood", the kind-of-claim card), the civil/Family questions (`GuidedFormChat`: the story's answer and the part of one), the stage (`StageConfirmation`) and step and dates (`StageAnswerPanel`), the Timeline's kind of step (`EventCandidateSurface`), the Family triage, the forms page, the overview's matched kind, the court the story seems to belong in (`CaseUnderstandingCard`), the wording fixes (`TidyWordingReview`), the Small Claims form's facts found in the story and the Parties step. Each Yes carries `data-use-suggestion` (`test:suggestions-offered`, `test:offer-choices`; on screen, `tests/browser/suggestions-offered.spec.ts`).
- **`src/lib/case-system/caseFile/chatTurnFacts.ts`** `analysisFactsOf` / `formAnalysisInput` — the one way an analysis input is built (14 Nov 2026): the record plus the form's state, the record winning, a removed answer sent empty. The Small Claims chat (`page.tsx`), the Small Claims form (`SmallClaimsIntake.tsx`), Family (`FamilyIntake.tsx`), Civil (`CivilIntake.tsx`) and the hand-off (`page.tsx` `handleComplete`) all build through it (`test:analysis-input-from-record`, `test:chat-uses-record`).
- **`src/lib/case-system/caseFile/storyFacts.ts`** — each fact the story gives, in plain words, with the sentence kept as its source: the other side, lost pay (never an amount spent on something), costs paid out (`costsIn`, beside lost pay), injury, property, complaint, witness, evidence, last payment, written acknowledgment, what the other side says, the public body, losses, timeline; and `againstThemIn`, the sentences about the claim against someone responding, which is all their suggestions and "The claim against you" are read from. Read by `storyLines.ts` ("What we have so far") and the civil review's boxes (`BOX_FROM_STORY`).
- **`src/lib/case-system/intelligence/answeredQuestions.ts`** — which generic questions are answered already: by the papers recorded (`withoutAnsweredQuestions`), and by a known stage, a case already going included (`withoutStageAnswered`). The overview's "What to confirm next" reads both.
- **`src/lib/case-system/guided-assistant/answeredInStory.ts`** — whether the follow-up chat's question is answered by the story or held by the saved case file (`caseFileOfChat`, then `chatQuestionToAsk`: each chat sentence is listed in `factsOfQuestion.ts` `CHAT_QUESTIONS` with a `chat:...` id for the facts it asks entirely and, if it asks more, the open part asked once that fact is held; other words are read by `chatQuestionOf`). Row 1 of the 28 Oct never-ask-twice audit, fixed 29 Oct; `test:chat-asks-by-fact`.

### Bypasses

1. **Side renamed in the understand request.** `app/_components/HomeLocationGate.tsx:280` sends `side: "starting"` for the record's `"bringing"`. A second word for the same side, outside `sideOf`'s vocabulary. No comment explains the rename (unsure whether the API expects "starting").
2. **Story reads side for the cross-check.** `app/_components/IntakeRecovery.tsx:535` reads the side from the story (`familyRoleFromStory` / `civilRoleFromStory`). Deliberate: the comment at line 528 says the story is a cross-check, never the answer; only `sideContradiction` uses it.
3. **Court falls back to the area.** `src/lib/case-system/caseFile/caseFile.ts:145` fills the `court` slot from `checkpoint.courtPath` when the situation record has no court. The slot then claims source `situation:court` though the person never answered it.
4. **Saved step beats the situation stage.** `caseFile.ts:136` gives `stage` from `master.position.stepId` before the situation record. Deliberate (comment lines 133-134: a later correction on the step page must win).
5. **Papers kept as a title.** `caseFile.ts:154` stores the first page's title, not the paper id; an unknown id is stored raw. Readers of the slot cannot get back to `firstPageOf`.
6. **Side slot can hold the form's words.** `caseFile.ts:176` gives form fields to slots as stored. If the situation record has no side, `yourRole` ("plaintiff", "respondent", or Small Claims' "Defendant / responding party") fills the `side` slot instead of "bringing" / "responding". `app/cases/_components/CaseFilePanel.tsx:66` then tests `file.side.value === "responding"`, which fails for those words. Same at `caseFile.ts:198` (`guidedFacts.role`).
7. **Family served date from its own field.** `caseFile.ts:181` reads `sections.family.servedDate`, and `src/lib/case-system/intakeReview.ts:105-107` reads the served day out of the Family timeline text (`servedDateOf`) when the situation has none. Comment at `caseFile.ts:179` says Family keeps it there.
8. **Small Claims role from the form.** `intakeReview.ts:290` (`smallClaimsInitialAnswers`) takes `role` from the form's `yourRole`. `remainingBeforeCaseFile` then overrides it with the situation role (`intakeReview.ts:245`), `smallClaimsInitialAnswers` has one caller (`intakeReview.ts:240`), so the situation role wins.
9. **Hand-written role label.** `intakeReview.ts:65` writes the situation role into the Small Claims review as "Defendant / responding party" / "Plaintiff / claimant", a label typed here rather than taken from `rawKeys` or the form's options.
10. **Stored stage is a broad word.** `situationAnswers().caseStage` (`src/lib/case-system/situation/situation.ts:298`) stores the exact step as `broadStageOfStep` (`:168`; conference / motion / trial / enforcement / responding / already-started), and so does `stageFromAnswers.ts` (`stageOfCaseGoing`, `:225`). Every screen that says where the case is now shows the step's own title instead (`stageWords`, `situation.ts:288`; `caseStageWords`, `caseStep.ts:122`), but the stored word is still what the old engines and `getStageLabel` read (see "Screens and forms", Bypasses 1-2).
11. **Own slug humanizer in the review.** `app/_components/IntakeReviewPanel.tsx:34-37` turns any hyphenated value into words by replacing hyphens (`words()`), when no choice label exists, instead of `optionWords`/`inWords` from `rawKeys.ts`. A code with no label shows as "Parenting time"-style guesswork, not the form's own label.
12. **Review number box shows the raw value.** `IntakeReviewPanel.tsx:268` puts `String(entry.value)` in the textarea for a number, so an amount appears unformatted (e.g. "2500") while editing.

## Stage map and next steps

### The flow

The rule (CLAUDE.md s. 2a): the AI reads the story and picks a step id. Code owns the court rules that are fixed by law. The step, its form, its deadline, the fee, filing and service all come from the map. The AI never writes any of them.

1. **Court rules fixed by law run first.** `src/lib/case-system/intelligence/fixedRegimes.ts` has two of them. Construction liens go to the Superior Court (`detectsConstructionLien`, :130). An amount over $50,000 goes out of Small Claims (`SMALL_CLAIMS_MAXIMUM`, :180). `fixedRegimeFor` (:189) is applied in three places: the classifier result (`applyFixedRegime`, `intelligence/courtPathClassifier.ts:908`), the front-door reading (`withFixedRegime`, `understanding/understandCase.ts:328`) and `stage-map/resolveCasePosition.ts:199`. Tribunals that take the case away from the courts (LTB, HRTO, WSIAT and six more) are found by the classifier's keyword pass and the model pass. The redirect wording is in `intelligence/outOfScopeForums.ts`. Unsure: the tribunal rules are keyword lists inside the classifier, not a code rule that always wins like `fixedRegimes.ts`.
2. **The person says where they are (the situation record).** `src/lib/case-system/situation/situation.ts` asks before the story: starting, served, or a case already going. Then which papers, and the date they got them. For a case already going, the person picks one step from the map (`stageChoices` :131, `stepFromSituation` :149). These answers are kept apart from the story and are never asked again.
3. **The broad stage is confirmed.** The intake works out one of nine broad stages (`getStageForPersistence`, `app/builder/page.tsx:167`). `app/builder/_components/stageFromAnswers.ts` records the stage straight from the person's own answers when they leave no doubt: "starting, nothing filed", or "served, nothing filed back". Otherwise `app/builder/_components/StageConfirmation.tsx` shows the stage as a suggestion. The person confirms it or picks another. It is saved in `master_result.position` (`src/lib/case-system/casePosition.ts`, written by `app/api/cases/position/route.ts`).
4. **The exact step is chosen.** The step panel (`app/builder/_components/StageAnswerPanel.tsx:1395-1412`) uses this order: the step the person saved, then a pre-suit notice step, then the step the case reader found, then `stepFromPicture` (`intake/caseReader.ts:243`), then `suggestedStageFor` (`stage-map/suggestedStep.ts:80`). `suggestedStageFor` first looks for a procedural event named in the story (`stepNamedInStory` :26, e.g. "noted in default"), then maps the broad stage to a default step. Everything but the saved step is a suggestion, and the list stays open. Pages that cannot render the panel use the same order from `src/lib/case-system/caseStep.ts`. The case reader reads a story once per intake: its reading is stored on the case with the intake revision it read, and a reload of page 2 uses it (`caseReader.ts storedPictureFor`) instead of reading the story again (live run of #644, story 11). The Small Claims page 2 takes the AI reading's step first and, where it names none, the step the story names in words (`stage-map/suggestedStep.ts stepAndQuoteNamedInStory`, quoting the person's sentence): the same AI reading of story 11 named "noted in default" 5 in 5, then 0 in 4.
5. **The step's content.** `app/api/case/stage-answer/route.ts` renders the published answer for the step through one door, `src/lib/content-library/stageAnswerView.ts`. If no answer is published, it shows the step's rules and deadlines from the map (`renderStageRulesOnly`). It also returns a "next step" summary built from the map's deadlines (:139).
6. **Practical details.** `src/lib/content-library/nextStepPractical.ts` (`STEP_PRACTICAL` :1348, `practicalFor` :2651) gives the form, fee, where to file and how to serve. Each line is a checked quote.
7. **Dates.** The person's dates (`dateQuestionsForStep`, `casePosition.ts:323`) go to `src/lib/content-library/computedDeadline.ts`. That file calls the deadline engine (`deadlines/deadlineEngine.ts`, `computeDeadline` :209), which counts the date and shows its working.
8. **What comes after.** `app/_components/WhatComesNext.tsx` (shown at `StageAnswerPanel.tsx:859`) reads `stage-map/stageSequence.ts` (`nextStepsFor` :597). Note: docs/ACCURACY_ENGINE.md says the sequence is "not yet shown in the step panel". That line is stale.
9. **Gaps.** A stage whose time has run out, where the map has no next stage, carries `whenTimeRunsOut.stage: null` (`stageMap.ts:228`). The panel then shows "not covered yet" on its own line under "Where you are" (`StageAnswerPanel.tsx NOT_COVERED_LINE`). Missing law goes into `docs/law-map/` (draft JSON per area, checked by `npm run law-map:check`; README says nothing in it reaches a user).
10. **Time run out: "Where you are".** Once a running step's own deadline has passed, or at the step the map reaches when it does, the card's "Where you are" line is the plain fact and the date it was counted from (`stage-map/timeRanOut.ts`, 4 Dec 2026): "the 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served)". The count, unit and what the time was for (`whenTimeRunsOut.toDo`, in the rule's own words) are the map's; the date is the deadline engine's (`countFromDate`), sent by `/api/case/stage-answer` as `nextStep.timeRanOut`. With the day served not known: "more than 20 days have passed since you were served". When the counted last day has not passed (decision 2, 4 Dec 2026), at the running step and at the "time missed" step alike, the line gives the two dates: "you were served on November 2, 2026. The 20 days end on November 23, 2026." The person's own question stays the card's heading; what to do next is the card's. Checked by `test:time-ran-out` (never a line that disagrees with the engine's count, never left out where there is a date), and on the live screen by rules.ts "(stage line)" (never "still running" beside a date the page says has passed, never an end date the page marks passed, every card has its line). While the step reloads, the card drawn before is hidden, not shown under "Loading…" (rules.ts "(loading)"). **Every page says where the case is through the same line** (`timeRanOut.ts stageLineWords`), counted from the same days as that page's deadlines (`caseFile/stepDeadlines.ts caseDateAnswers`, `caseStageLine`): the case page's "Where the case is" (`CaseFilePanel`, `stageLine` prop), `caseStep.ts caseStageWords` (the printable case file, the dashboard's "Court stage", the overview), the timeline's "Your step", and the step given to the AI as a case fact (`/api/assistant/law`, `/api/case/strategy`). Story 17's case page said "time to defend still running" beside "served November 2, 2026" on December 4. `test:time-ran-out` fails on any page file that shows a step's title without the line; the live rule "(stage line)" reads every such place against the day served the page shows and the day it was captured (`capturedOn`).

### Modules

**`src/lib/case-system/intelligence/fixedRegimes.ts`** (218 lines)
- Owns: the construction-lien and over-$50,000 rules, each with a quoted provision, and `LIEN_STAGES` (:54).
- Reads: nothing of note (pure).
- Read by: `courtPathClassifier.ts`, `understanding/understandCase.ts`, `stage-map/resolveCasePosition.ts`.

**`src/lib/case-system/situation/situation.ts`**
- Owns: the situation record (where, started, papers, received date, filed, court, stage; for someone served, `JUST_SERVED` (:154) or the step since), `stepFromSituation`, `broadStageOfStep` (:168), `stageWords` (:288, the one wording of "Case stage"), `stageFromSituation` (:358).

**`app/builder/_components/stageFromAnswers.ts`** (229 lines)
- Owns: turning the person's own side and "what was filed" answers into a confirmed stage (`stageFromPersonAnswers` :84, `stageRecordedFromAnswers` :121). From the situation answers: the step picked (a case already going, or served with something since, `stageOfCaseGoing` :225), else starting-case or responding.
- Reads: `situation.ts`, `stageMap.ts`.
- Read by: `app/builder/page.tsx:1431`, `CivilIntake.tsx`, `FamilyIntake.tsx`, `app/cases/[id]/page.tsx`.

**`app/builder/_components/StageConfirmation.tsx`** (200 lines)
- Owns: the "From what you told us" stage question with nine broad options. The conference label is per court (`CONFERENCE_LABEL`).
- Reads: `builderTypes`.
- Read by: `app/builder/page.tsx:2530`, `app/cases/[id]/page.tsx`.

**`src/lib/case-system/casePosition.ts`** (820 lines)
- Owns: the saved position (`CasePosition` :53): confirmed stage, chosen step, date answers, service method, and `datesFromStory` (the date answers the step page kept from the story by itself: they count deadlines, but are never written or read as the person's answer, so "When it happened" stays theirs; 8 Nov, B2, `tests/browser/worked-out-date-not-an-answer.spec.ts`). Validation (`readCasePosition` :160, `applyPositionPatch` :225), the date questions for a step (:323), and date hints from the story.

**`src/lib/case-system/stage-map/suggestedStep.ts`** (153 lines)
- Owns: `stepNamedInStory` (phrases that name a procedural event) and `suggestedStageFor` (broad stage to default step, per court).
- Reads: `stageMap.ts` types only.
- Read by: `caseStep.ts`, `StageAnswerPanel.tsx` (it also re-exports it, :153), `app/builder/page.tsx`.

**`src/lib/case-system/intake/caseReader.ts`** (317 lines; the model call is in `caseReaderModel.ts`)
- Owns: the case "picture" from the AI reading. It holds a fixed list of procedural events (`CASE_EVENTS` :43), each backed by a quote from the person. `stepFromPicture` maps events to a step through a code table. The reader never names a rule or a form. It runs only when `CASE_READER=on`.
- Reads: `stageMap.ts`, `casePosition.ts`, `dates.ts`.
- Read by: `caseStep.ts`, `app/api/case/read/route.ts`, `app/builder/page.tsx`, `StageAnswerPanel.tsx`, `app/cases/[id]/page.tsx`.

**`src/lib/case-system/caseStep.ts`** (128 lines)
- Owns: "the step a case is at" for pages that cannot render the panel (`caseStepFor` :81, `suggestedStepForCase` :58, `noticeStepForCase`); the step the person picked (`chosenStepFor` :103: the step page's, else the start answers' while it agrees with any stage confirmed since, `startStep` :113); "where the case is" in words for every page that says it (`caseStageWords`); and the one stage every page stands the case on (`caseStageOf`: saved on the case, else settled by the start answers), which `caseStepFor` and `caseStageWords` use and which gives the same stage as the case page's own line (`app/cases/[id]/page.tsx` `confirmed`), so the case page, the case file and the "Deadline" line never disagree (`tests/browser/deadlines-one-place.spec.ts`, 8 Nov, F12). When the builder works out a next step again for changed answers it clears the saved stage, and then forgets what it remembered saving (`positionSave.ts` `forgetSavedPosition`, `sentPositionRef`), so the stage is saved again.

**`src/lib/case-system/stage-map/stageMap.ts`** + `civilStages.ts` + `familyStages.ts` (2685 + 5424 + 5032 lines)
- Owns: every step (`CaseStage` :198): cues, `distinguishedFrom` boundaries, quoted rules, deadlines with their counting rule, `whenTimeRunsOut`, scope gates. Small Claims steps are in `CASE_STAGES` (:2623). Civil steps are in `CIVIL_STAGES` (`civilStages.ts:5424`, which includes the lien steps). Family steps are in `FAMILY_STAGES` (`familyStages.ts:5032`). `ALL_STAGES` is at :2644. Quotes live only in `stage-map/citations.ts`.

**`src/lib/case-system/stage-map/stageSequence.ts`** (614 lines)
- Owns: the moves from each step to the next (`STAGE_MOVES` :495) for all three courts, who makes each move, final steps with reasons (:498), starting points (:525), and `USUAL_NEXT` (:575).

**`src/lib/content-library/nextStepPractical.ts`** (2853 lines)
- Owns: for each step, its forms, fees, filing places, service rules, court offices, notice handling, and the "time has passed" lines (`STEP_PRACTICAL` :1348, `practicalFor` :2651). Every line is a quote checked by `test:next-step-practical`. A form must already be named in that step's rules, deadlines or published answer.

**Deadline engine: `src/lib/case-system/deadlines/`**
- Owns: date arithmetic (`deadlineEngine.ts` `computeDeadline` :209), the two holiday calendars (`holidays.ts`), the fixed sentences it may say (`deadlineTemplates.ts`), the events a deadline counts from and `caseDatesFrom` (`deadlineEvents.ts` :531), when service counts (`serviceEffectiveDate.ts`), and court service notices.

**`app/api/case/stage-answer/route.ts`** (192 lines)
- Owns: POST `{stageId, courtPath, confirmedFacts, dateAnswers}`. It returns the rendered published answer, or a rules-only answer, or "needs-a-fact", or "unavailable". It also returns `dateQuestions` and the `nextStep` deadline summary. No model is called. It is wrapped in `withConfirmedGuidance`.
- Reads: `stageAnswerView.ts`, `stageMap.ts`, `deadlineEvents.ts`, `computedDeadline.ts`, `casePosition.ts`, `nextStepPractical.ts`, `stageMessages.ts`.
- Read by (fetch): `StageAnswerPanel.tsx:1586`, `app/cases/[id]/forms/page.tsx:54`, `app/cases/[id]/case-file/page.tsx:98`.

**`app/builder/_components/StageAnswerPanel.tsx`** (2154 lines)
- Owns: the "Your next step" card and the "Where is your case?" step list. It chooses the step (:1395), asks the step's dates, saves the position (`positionSave.ts`), and shows the counted deadlines, the time-ran-out link, `NextStepPractical`, `WhatComesNext` and `GetHelp`.
- Reads: `stageMap.ts`, `casePosition.ts`, `serviceEffectiveDate.ts`, `deadlineEvents.ts`, `computedDeadline.ts`, `nextStepPractical.ts`, `caseReader.ts`, `suggestedStep.ts`, `citations.ts`.
- Read by: `app/builder/page.tsx`, `app/cases/[id]/page.tsx:272`, `app/cases/[id]/timeline/page.tsx`.

**Published library: `src/lib/content-library/published/stageAnswers.published.json`** (126 blocks plus a `release` record)
- Owns: the reviewed written answer per step id. It is pinned to one promoted pipeline run and a corpus date, with a content hash. A hand edit fails `verifyPublishedLibrary`. Changes go through `scripts/content/promoteContentRun.ts`.
- Read through: `publishedLibrary.ts` (`publishedBlockFor` :69). That is read by `stageAnswerView.ts` (the one render door: scope gate, confirmed-fact gate, output guard, date slots), `contentInventory.ts` and `chat/libraryChat.ts`. `stageAnswerView` is used by the stage-answer route, `app/api/case/resolve-stage/route.ts` and `chat/assembleChatAnswer.ts`.

**Forms for a step**
- The main source is `STEP_PRACTICAL[stepId].forms` in `nextStepPractical.ts`. Titles and links come from `content-library/forms/formGuide.ts`. They are shown by `NextStepPractical.tsx` in the panel and by `app/cases/[id]/forms/page.tsx` ("Forms for your next step").
- Fallback: `FormsNamedHere` reads form numbers out of the published answer text (`officialFormsNamedIn`). It is used when the practical entry has no forms (`StageAnswerPanel.tsx:821`), and under the full answer (:968).
- The forms page comment says the practical table wins because answer text also names forms for other cases.

**`src/lib/case-system/procedureOwnership.ts`** (70 lines)
- Owns: `isMapOwnedInstruction` and `isMapOwnedProcedure`. They detect model text that states a form, a filing or service instruction, or a period, so that text can be dropped.
- Read by: `groundedCognition.ts:612,637`, `understandCase.ts:214,303,478`, `retrieval/strategy.ts:98`, `case-workspace/courtDecision.ts`.

### Bypasses

1. **`app/cases/[id]/page.tsx:311` renders `NextStepsCard`** (`app/builder/_components/NextStepsCard.tsx`). It uses the older coarse blocks in `src/lib/content-library/nextSteps.ts` (`nextStepBlockFor` :378), keyed by broad stage, not by step. This bypasses the map. Probably does not reach a screen: it is the `else` branch of `courtPath === "small-claims" || "civil" || "family"` (:272), and `courtPath` is always one of those three. Unsure whether a bad stored value could reach it. `nextSteps.ts` is otherwise read only by `contentInventory.ts`.
2. **Stale comment in `StageConfirmation.tsx:23-25`.** It says the next steps after confirmation "come from ... nextSteps.ts". They now come from the stage map through `StageAnswerPanel`. Only the comment is wrong.
3. **`ProcedureAuthorityDisplay` at `app/builder/page.tsx:2646-2659`.** It posts the broad stage from `getStageForPersistence` (:167) to `app/api/rules/procedures/route.ts`. That route reads database rows from `legal_procedure_rules` (:62) and shows any verified guidance text and citation. This is a database store of procedure, keyed by a broad stage word that may come from the model (`analysis.intelligence.proceduralPosture.stage`). It shows before the stage is confirmed, for any court, unless the motion-to-change reading hides or folds it (`motionToChange.ts:382`). It reaches the builder results screen. Unsure how many verified rows production holds; with none, it shows "review-required" items.
4. **Civil "Required next forms" from the old engines.** `CivilIntake.tsx:350-354` builds `requiredNextForms` from `civilMasterCaseEngine` `formNeeds` and `civilFormRoutingEngine` `formRouting.requiredNow/recommendedNow` (fed by `civilWorkflowEngine.ts:1207`). `app/forms/FormsWorkspace.tsx:293` reads it, and `:1057` renders "Required next forms: Forms your case record points to." It reaches the forms tab and the `/forms` page whenever the first analysis named forms. Each item carries `UNLINKED_FORM_RECOMMENDATION_MESSAGE`. This bypasses `STEP_PRACTICAL`. The same object also feeds the "Recommended next documents" text in the stored civil `summary` (`CivilIntake.tsx:432`). Unsure where that summary is shown.
5. **Family form routing.** `familyFormRoutingEngine.ts` and `familyStrategyEngine.ts` `recommendedForms` (:217) are stored on the case as `familyFormRouting` (`orchestration/familyIntakeCanonicalAdapter.ts:213`). No page reading them was found, so they are probably stored only (unsure).
6. **`/legal-principles` page** (`app/legal-principles/page.tsx`). It renders 21-22 general procedural-stage cards from `src/lib/content-library/proceduralStages.ts`. This is a second written store of procedure, not tied to a person's case. It reaches a screen by URL. Unsure how it fits s. 2a "one copy".
7. **Broad stage words decide a default step.** In `suggestedStep.ts:101,119,143`, "conference" becomes `civil:both:pretrial-scheduled`, `family:both:case-conference-scheduled` or Small Claims `awaiting-settlement-conference`. Family "enforcement" always becomes `support-order-not-paid`. Family "urgent" becomes the motion step. These are suggestions the person can change (comment :88), but the step comes from a coarse word, not from the person's answer. `StageConfirmation.tsx` relabels "conference" per court for this reason (item 11, 2026-10-24).
8. **The step not from the person's own answer.** `caseStep.ts:81`: with no saved `position.stepId` and no step picked at the start, `caseStepFor` falls back to `suggestedStepForCase`. That uses the notice step, then the case-reader picture, then `suggestedStageFor` (from the broad stage and story phrases). The layout passes `requireConfirmedStage: true`, so a stage must be saved or settled by the start answers first (`caseStageOf`), but the step itself is still a suggestion. Every case tab gets its step this way (`layout.tsx:193` feeds forms, case file and timeline), as do the organisation route and form-applicability suggestions.
9. **The model-resolved stage route.** `app/api/case/resolve-stage/route.ts` uses `resolveCasePosition` / `stage-map/resolveStage.ts`, a model choosing among Small Claims stages. No page fetch of it was found, so it is probably only used by the eval (unsure).
10. **Old stage defaults in the builder.** `getStageForPersistence` (`app/builder/page.tsx:167`) takes the model's `proceduralPosture.stage`, then the stored `caseStage`, then `analysis.caseStage`. Its comment says it stays on the nine-value taxonomy "until [resolveStage] is wired through the builder". This only feeds the suggestion shown in `StageConfirmation` (and bypass 3). It is not a step.
11. **Guarded, not bypasses.** Model text that states a step, form or period is filtered by `procedureOwnership.ts` in `understandCase.ts`, `groundedCognition.ts` and `strategy.ts`. The Small Claims engine no longer returns next steps of its own: it says they are on the case page (`smallClaimsIntelligenceEngine.ts:524-530`).

## Screens and forms

Every screen a person sees, and the shared piece each one reads a fact from. Paths are relative to the repo root. "Side" means whether the person is bringing the case or answering one. "Stage" means where the case is (a broad stage such as "responding", or an exact step from the stage map).

### Screens

**Home page and location gate.** `app/page.tsx` is the landing page with the three court cards (Small Claims, Civil, Family). Once `?path=` names a court, `app/_components/HomeLocationGate.tsx` (rendered at `app/page.tsx:69`) takes over the whole page: it asks for city, takes the person's story, calls the "understand" route and shows a suggested court. When it saves the case it writes the side from `sideOf` and the served date from `situationAnswers` (`HomeLocationGate.tsx:280`).

**"Here is what we understood" card.** `app/_components/CaseUnderstandingCard.tsx` (rendered at `HomeLocationGate.tsx:471`). Shows a summary, a list of label/value facts, and a "Where it stands" sentence (`CaseUnderstandingCard.tsx:86-107`). All three are written by the AI reading (`src/lib/case-system/understanding/understandCase.ts:63-73`, screened by `withoutLaw` at `:295`), not read from the shared pieces. Ends with "Continue with Small Claims / Civil / Family".

**Situation questions and situation line.** `app/_components/SituationQuestions.tsx` asks the short questions before the story (court, side, papers received, what has happened so far). The questions are mounted by `app/_components/IntakeRecovery.tsx:515`. Once answered, the sticky top line `SituationLine` (`SituationQuestions.tsx:214`, mounted at `IntakeRecovery.tsx:520`) prints `situationLine(situation)` with a "Change" link. `SideCrossCheck` (`IntakeRecovery.tsx:530-545`) warns when the story seems to say the other side; it reads the story with `civilRoleFromStory` / `familyRoleFromStory` (`app/builder/_components/storyAnswers.ts`) and compares with `sideContradiction` (situation.ts:384). It never changes the answer.

**The builder.** `app/builder/page.tsx` is the intake and results page for one court. It picks one of the intake forms, then shows the results (stage confirmation, step panel, overview). The intake is hidden while the overview shows; on a confirmed case the overview offers "Open the whole form (all your answers)" (`openWholeForm`): Small Claims opens `?step=form`, civil and Family switch their intake to its form (`tests/browser/whole-form-after-confirm.spec.ts`). A confirmed case whose saved next step is still current (`src/lib/case-system/savedStep.ts` `savedStepOf`, over `guidanceIsCurrent` with what the tab holds) shows it at once on `?step=results` from the saved case (`intakeAnalysis`, `intakeData`), through the same `handleComplete`, with no AI run and nothing written (`adoptedSavedStep` skips the case save); the review's "Show my next step" opens that overview (`IntakeReviewPanel` `openSavedStep`), and `IntakeRecovery` keeps `?step=results` on the builder for it instead of sending it to the case page (7 Nov, F10; `tests/browser/saved-step-shows-at-once.spec.ts`, all three courts). Which screen is showing (`builder.step`, `builder.startedModes`, each court's `mode`) is never an answer: `IntakeRecovery` `put` keeps it with the case without a save or a new revision of its own, so opening a route writes nothing and never holds the leave guard (F9; `tests/browser/open-writes-nothing.spec.ts`). The side for the whole page is `respondingSide = respondsToTheCase(caseFileOf(...))` (`app/builder/page.tsx`), the case file's one side (`src/lib/case-system/caseFile/side.ts`): start answer first, then a confirmed "responding", the chat's role, a form's side box, a confirmed "starting-case"; the stage confirmed in this visit is laid over the saved case (`withConfirmedStage`).

**The new Small Claims flow: two pages (behind `SC_FLOW_V2`, off by default; site owner, 1 Dec 2026).** Page 1, "Your case", is the home page's Small Claims start (`/?path=small-claims&intake=…`, `HomeLocationGate`): the one AI notice, the situation questions in place (`SituationInline`, the same hook as the gate, `useSituationBlock`), the city and the story, and Continue (the one reading, `/api/case/understand`; a reading that agrees with Small Claims opens the questions at once, one that points elsewhere shows its card for the person to choose). Under the story, `app/builder/_flow/CaseQuestions.tsx`: what the story states is written as the person's answers (`flow/storyAnswers.ts`, the same keys the old Understood "Yes, all" wrote; the kind only when the reading names exactly one), then the Parties step and every question still missing together (`missingFacts(record, "questions")`, the own-claim yes/no for the person being sued, and every question Confirm requires, `intakeReview.ts remainingEssentialQuestions`), each with "I'm not sure", saved as typed through `writeAnswer`; "Show me my case" runs the review and confirm transitions and opens page 2. Page 2, "Your case, together", is the builder's results address (`?step=results`, below). Every other builder address of a Small Claims case in this flow opens page 1 or page 2 of the same case (`SmallClaimsFlow.tsx`); every link between them comes from `flow/pageAddress.ts` (page 1 questions by anchor, `#q-<question id>`), never a query-only link. Both read the one record through `useFlowRecord` (`caseFileOf` plus `flow/storyStated.ts withStoryStated`). The element map for the checklist is built once, when the record first holds a confirmed catalogue kind (`flow/elementMapForKind.ts`), and saved in `flow.elementStates`. With the switch on, the home card shows no facts list and asks nothing for Small Claims.

**What the story states: the AI reads, rules check (design step 5, site owner, 2 Dec 2026).** The reading returns `stated`: each fact of `caseFile/readingStated.ts READ_FACTS` the story states, by registry id, with its value and the story's own words (never a name: names stay with the local reader). `checkedStated` keeps an entry only when its quote is in the story word for word and its value is in the quote (amount digits, a written date, Yes or No, or words the quote holds). Kept facts are the record's `readStated` (`flow/storyStated.ts withStoryStated`, signed in only) and win over the rules reader. Every page reads the story through one function, `flow/storyStated.ts storyReadOf`, which reads the case record (page 1 through `missingFacts.ts`, page 2 and the case page through `withStoryStated`): the checked reading first, then the rules reader for every fact but `READING_ONLY_FACTS` (what was paid, what was tried to settle it, the other side, the facts the person being sued disagrees with; measured on all 25 stories, 3 Dec 2026). The other side is read by label (the model sees "[name 1]") and kept only as a name the story writes; the Parties step offers it first. A words fact is held as the value when the story writes it word for word, else its sentence when short (25 words or fewer), else the checked quote (`heldValueOf`). `missingFacts.ts storyReadOf` is how page 1 and page 2 read the story. Page 2's "What we have" names the other party from the parties record. The Small Claims case page lists the record only (`CaseFilePanel` with `court`, no `storyLines`), and the case layout's gate reads the same `flowCaseFileOf`. Checked by `test:reading-stated` and `test:sc-flow-core`.

**The new Small Claims results step: page 2, "Your case, together" (behind `SC_FLOW_V2`; 27 Nov 2026, two pages 1 Dec 2026).** The builder draws, in order: "What we have" (`CaseTogether.tsx WhatWeHave`: every line of `flow/reviewLines.ts`, each beginning with a capital through `caseFile/asLine.ts` (the case page's `CaseFilePanel` lines too; the held words never change; 4 Dec 2026), Change in place through `ChangeAnswer` or the answer's own box, "Not known yet" for what is not known; an edit keeps the case confirmed by running the transitions again once nothing Confirm needs is open), the next step (`StageAnswerPanel`, row A, the stage map's card, rendered from the library by `/api/case/stage-answer`, at the stage the person's own situation answers settle: `stageFromAnswers.ts stageRecordedFromAnswers`, never an AI reading), the forms (`CaseTogether.tsx TogetherForms`: 7A, or 9A for the person being sued, 10A after their yes, each folded, its missing boxes linking to their question on page 1) and `app/builder/_flow/ResultsBlocks.tsx` (rows D, E, L, F, W), whose lines come from `results/scResults.ts`: the catalogue items for the confirmed kind whose condition the record meets (`applicability/itemApplies.ts`), the kept notice and time-limit items as the one deadlines block (`results/deadlineLines.ts`, soonest first), the elements as the checklist, the defendant considerations and procedural notes as the law, each source once. No AI call and no saved analysis: the old results are never drawn for Small Claims while the switch is on. No notice on page 2: "How AI is used here" shows once, on page 1. "The law for your situation" says "no entry" only when no law is shown below it; the law and the sources fold on a phone (`app/_components/NarrowFold.tsx`, open on a wide screen), never the step's card or the checklist (full review of 3 Dec 2026). `npm run test:sc-results`, `npm run test:ui-faults`.

**Each thing once (28 Nov 2026).** `flow/oncePerScreen.ts`: one sentence of the story shows once on page 2's "What we have" and the case page (facts that are the same sentence are one line). `caseFile/storyLines.ts` `heldExtraLines`: the case page lists what was paid, what was tried to settle it and the person's own details. `caseFile/missingFacts.ts` `publicationWords`: the defamation question asks only the parts still missing; the evidence the story says they have is held from the story (page 1). `parties/parties.ts` `ownDetailsOfCases`, `ownKindOfCases` and `withOwnCarried`: the person's own details (name, address, phone, email) and "a person or a company?" from another case of theirs are carried into their own entry on the Parties step, held with Change and saved with this case, never offered again (30 Nov 2026, rule (k)). `results/scResults.ts` `evidenceForRecord`: page 2's evidence list follows the catalogue conditions. The results step and that list show the view for the person's side (`intake/roleView.ts` `claimTypeForSide`). The person being sued is filled Form 9A, is not shown the deadline to start a case, and is asked once on page 1 whether they have their own claim (`ownClaimOf`): its questions appear in place after a yes, Form 10A shows on page 2, and Confirm does not wait on that fact. `copy/drawnText.ts`: " -- " drawn as a dash on every screen (`app/_components/DrawnDashes.tsx`, root layout; stored text untouched).

**Family intake form.** `app/builder/_components/FamilyIntake.tsx`. A form plus a "one at a time" chat (`<GuidedFormChat>` at `FamilyIntake.tsx:952`). Reads the start answers with `situationAnswers("family", ...)` (`:299`). Shows a "Case stage" box (`:1002-1018`).

**Civil intake form.** `app/builder/_components/CivilIntake.tsx`. Same shape; `<GuidedFormChat>` at `:980`, `situationAnswers("civil", ...)` at `:537`, "Case stage" box at `:1001-1012`. Writes the amount into its facts text with `formatRecordedAmount` (`:245`, `:405`).

**Small Claims intake form.** `app/builder/_components/SmallClaimsIntake.tsx`. Form with amount field (`:1276-1281`), "Case stage" box (`:1141-1157`), `situationAnswers("small-claims", ...)` at `:652`, and the kind of claim from the case file (`claimKindOf(caseFileOf(...))`, the person's for "So far this looks like", `kindForAnalysis` for the analysis).

**Small Claims guided route.** `app/builder/_components/GuidedSmallClaimsIntake.tsx` (rendered at `app/builder/page.tsx:2306`). Server-driven questions one at a time; each turn's question comes from the server's `result.nextQuestion` (`:777-825`), which is NOT `caseFile.nextQuestion`. It skips questions the case file already holds via `alreadyAsked(caseFileOf(...))` (`:677`); its story box is drawn only while the case file does not hold the story (`storyHeld`), and a used kind suggestion is said back ("Got it: <kind>.") and, with nothing left on the card and no question on screen, fetches the next question (founder, 1 Nov) and quotes the story for the kind of claim with `storyQuoteFor` (`:723`).

**Questions one at a time (Family / Civil).** `app/builder/_components/GuidedFormChat.tsx` with the field lists in `app/builder/_components/guidedFields.ts` (`familyGuidedFields` `:87`, `civilGuidedFields` `:193`). The next field is `pendingFields` (`guidedFields.ts:297`); fields already held are dropped with `caseFileOf` + `chatMayAsk` + `slotsOfQuestion` (`GuidedFormChat.tsx:190`); an unsure fact is never asked again, not even as the story's suggestion (site owner, 31 Oct). Story-filled answers come from `storyAnswers.ts` (amount: `amountFromStory` -> `claimAmountFromStory`, `storyAnswers.ts:169-170`, `guidedFields.ts:240`). Labels are each field's own `label` / option labels (`GuidedFormChat.tsx:116-141`, `:295`). What it repeats back ("Got it: ...", "What we already have", the pressed choice) is each field's answer as the case holds it now (`shownValues`: `caseFile.answerNow` over the form's own value), never the words kept when the answer was first given; the conversation record (`form-chat.heard`, with each entry's field `key`) only says which questions were asked.

**Review panel.** `app/_components/IntakeReviewPanel.tsx`, mounted inside the situation gate at `IntakeRecovery.tsx:450`. Lists every answer for the person to confirm. Rows come from `reviewEntries` (`src/lib/case-system/intakeReview.ts:82`, label falls back to `FIELD_LABELS` at `intakeReview.ts:25`). A fact the case file holds is shown with `slotText(held, formatForCourt)` (`IntakeReviewPanel.tsx:256`). Ruled-out documents come from `situationAnswers(... situationOf(...))` (`:294`).

**Stage confirmation.** `app/builder/_components/StageConfirmation.tsx`, on the builder (`app/builder/page.tsx:2530`) and the case page (`app/cases/[id]/page.tsx:220`). "Suggested for your case: X" with accept/change, then "Stage recorded: X". For a case already going, X is the stage-map step's `userQuestion` (`findStage(... stepFromSituation(...))`, `app/builder/page.tsx:2535`); otherwise its own label list.

**Step panel (StageAnswerPanel).** `app/builder/_components/StageAnswerPanel.tsx` (builder `:2559`, case page `:274`). The exact step from the stage map, its deadlines from the person's dates, and the checked answer text. Step choices come from `stagesForPathway` / `findStage` (`:29`), the preselected step from `suggestedStageFor` (`src/lib/case-system/stage-map/suggestedStep.ts:80`) or `stepFromSituation`. Date questions from `dateQuestionsForStep` (`casePosition.ts`, imported `:8`). Every shown library sentence goes through `courtWords` (`:1250`, "lawsuit" -> "claim"/"action"), checked by `scripts/verification/verifyCourtTerms.ts`. Amount note via `amountNoteFor` (`:1539`) with the raw amount from `recordedAmountOf` (`src/lib/case-system/amountNotes.ts:95`).

**Case overview (IntelligenceOverviewPanel).** `app/builder/_components/IntelligenceOverviewPanel.tsx` (builder `:2617`, case page `:393`). "Your case overview" with a "Case snapshot" (`:364-372`): court, parties, your role, current stage, when, amount, what you want; plus the kind of claim from the case file (the `claimKind` prop, `claimKindOf`, shown through `claimKindLine`: "Kind of dispute (your answer)", "Kind of claim you chose / you confirmed", or "Kind of claim this matches" for a proposal; asked with the list only when the case file holds none) and its sourced content. The law box ("The law behind this") leads with the rules the research found, through `lawBehindThis` (`src/lib/case-system/retrieval/lawBehind.ts`, `:359`), and sits before "What we looked into".

**Case page shell (layout).** `app/cases/[id]/layout.tsx`. When the next steps are not current it shows a short screen in place of the tabs (not confirmed yet, "Review and confirm", "Show my next step", "Update my next steps"); every one of them shows "Update your story" and "What we have so far" (`CaseFilePanel`), so the newest answers can be checked and the story changed first (`tests/browser/update-screen-case-file.spec.ts`, `tests/browser/case-gate-shows-case-file.spec.ts`; 7 Nov, F11). Header with court label, title (`caseTitle`: who the case is with from the case file, `otherPartyOfMaster`, else the saved copy of the answers; the case file and dashboard use the same; 8 Nov, F15, `tests/browser/restart-keeps-other-party.spec.ts`), the situation line (`:276-277`) or an older side sentence (`:254-259`), and "Last updated" (`:279`). Builds the shared `CaseHome` context (`:172-196`): `responding` via `respondsToTheCase(caseFileOfMaster(...))` and the step via `caseStepFor` (`src/lib/case-system/caseStep.ts:80`, `layout.tsx:193`). Every tab reads these from `useCaseHome()` (`app/cases/_components/CaseHomeContext.tsx`). A gate screen at `:249` shows the situation line when the intake is not current.

**Case overview tab.** `app/cases/[id]/page.tsx`. Safety notice (once, when the story names danger), "What we have so far" (`CaseFilePanel`, `:208`), stage confirmation, "What your records say" (`:251`), the step panel, the overview panel. Confirmed stage: saved position, else the situation answers (`stageRecordedFromAnswers`, `:128-129`).

**"What we have so far".** `app/cases/_components/CaseFilePanel.tsx`, fed `caseFileOf(checkpoint, master)` at `app/cases/[id]/page.tsx:209`. One row per slot (`LABEL` map `:18-37`); values by `shownValue` (`:47-62`) using `inWords`/`optionWords` (`src/lib/case-system/copy/rawKeys.ts:20-25`), `CLAIM_TYPES`, `findStage`, and finally `slotText(slot, formatForCourt)`.

**Case file tab (printable).** `app/cases/[id]/case-file/page.tsx`. "Where the case is" = `caseStageWords` (the step picked, by its title), else `getStageLabel(position.confirmedStage)`; "Exact step: `findStage(stepId).userQuestion`" only when that is another step (`:166-170`); deadlines from `caseDeadlines` (`src/lib/case-system/caseFile/stepDeadlines.ts`), the one source the case page's "What we have so far" shows too, counted as the next-step card counts (Chrome check of #544, F4); story with names; steps; documents; saved decisions; drafts. Dates by `formatDate` from `CaseHomeContext.tsx:77`.

**Timeline tab.** `app/cases/[id]/timeline/page.tsx` with `app/cases/_components/CaseTimeline.tsx`. Key dates from `recordedDateAnswers` (`caseRecord.ts`) and `allDateQuestions` (`casePosition.ts`), formatted by `formatLongDate` (`src/lib/case-system/deadlines/holidays.ts`, imported `timeline/page.tsx:10`). Stage line: the step's own title first (`findStage(stepId).title`, `timeline/page.tsx:101`), then the confirmed stage, and only last the events route's stage labelled by `getStageLabel` (`CaseTimeline.tsx:99-101`, `:302-308`). The key dates list reads `record.dates` (`timeline/page.tsx:38`); `recordedDateAnswers` only feeds the event suggestions.

**Forms tab.** `app/cases/[id]/forms/page.tsx`. The forms the current step names, from `practicalFor(stepId, court, city, responding, ...)` (`src/lib/content-library/nextStepPractical.ts`, `forms/page.tsx:36`), then the catalogue `app/forms/FormsWorkspace.tsx`, which prints its own situation line (`FormsWorkspace.tsx:826-827`).

**Drafts tab.** `app/cases/[id]/drafts/page.tsx`. Starting or responding document drafts, offered by `responding` and `respondingDocumentStillDue(stepId)` from the case home (`:64`, `:198-222`). Dates by `formatDate` (`:354`).

**Documents tab.** `app/cases/[id]/documents/page.tsx`. Evidence upload (`EvidenceUploadCard`) and `CaseWorkspace`. Shows no side, stage or kind; each document can show its own amount (`CaseWorkspace.tsx:792`, `document.amount`). Each card offers Open, Download and Delete (`FileActions`): open and download use a one-minute signed link to the person's own file in the private bucket (`app/api/workspace/documents/link/route.ts`); delete asks first and uses `DELETE /api/workspace/documents`. A card says the site has read a file only when it has (`src/lib/case-workspace/readStatus.ts`).

**Family status triage.** `app/builder/_components/FamilyStatusTriage.tsx` (in the Family builder). Asks whether they were married, whether there are children, and similar; skips what the case file holds (`triageFromCaseFile.ts`). Side from `sideOf` (`:144`). Quotes the story with `storyQuoteFor` from `src/lib/case-system/family/triageStoryQuote.ts`, a different function with the same name as the one in claimKind.ts (a naming trap).

**Statement of Claim surface.** `app/builder/_components/StatementOfClaimSurface.tsx` (builder `page.tsx`, live while `FORM_COMPLETION_PAUSED` is false). "Preparing your Plaintiff's Claim (Form 7A)": drawn on every Small Claims route for the side bringing the claim (the questions one at a time, the whole form, "Show my next step", a saved case reopened; 30 Oct: it was drawn only after the questions one at a time, from that run's own `draftInput`). It takes the case file only (`caseFile` prop, the builder's `builderCaseFile`, the same file the overview's kind comes from): the kind of claim (`claimKindOf`, `claimKindLine`), the same words as the overview; the story (`storyOfFile`), the amount and what they want for the draft; the element record saved with the case (`elementStates`: the analysis copy, with the checkpoint's `guided.depthStateMap` and `flow.elementStates` over it), plus this visit's depth answers before the save; its checklist follows the catalogue kind the answer names, or says the answer names none of the kinds it has checklists for. It never says "not confirmed" beside a kind the person gave.

**Event suggestions.** `EventCandidateSurface` in the builder (`app/builder/page.tsx:2490-2491`) and the timeline: dates the story or answers suggest, with the step title from `findStage(stepId).title` (shared).

**Child-support surfaces.** In the Family builder (`app/builder/page.tsx:2380-2402`). The role comes from `familyScope.role ?? savedExtra.yourRole`, combined with the shared `respondingSide`.

**Forms page.** `/forms` (`app/forms/FormsWorkspace.tsx`), also the bottom of the Forms tab. Has its own stage reader, `applicableStage` (`:1450`) — see Bypasses.

**Dashboard.** `app/dashboard/page.tsx`. A card per case: court, title, "Court stage: ..." from `caseStageWords`, else `getStageLabel(settledStage(position))` (`:84-94`), "Updated" with `formatDate` (`:123`).

**The "Before you start" notice comes before any work (15 Nov).** One notice (`app/_components/FirstUseAcknowledgement.tsx`, its acceptance recorded per account, or per browser for a guest, in `src/lib/content-library/acknowledgement.ts`) and one page-wide status of it (`app/_components/noticeStatus.ts`). The home page's Continue shows it inline before the story is read or a court suggested (`HomeLocationGate.tsx` `noticeFirst`), and carries on once it is accepted; the builder returns only the notice until it is accepted (`app/builder/page.tsx`); the review panel holds "Show my next step", from its button or the case page's, until it is accepted, saying "Finish the step shown below first" (`IntakeReviewPanel.tsx` `holdForNotice`). The case pages (overview, timeline, documents, forms, drafts, case file, through `app/cases/[id]/layout.tsx`) and the public forms page (`app/forms/page.tsx`) are drawn inside `app/_components/NoticeGate.tsx` (16 Nov), which shows only the notice until it is accepted, for a person with no recorded acceptance (an older saved case, a new device). Every place that sends a work request is listed in `scripts/verification/noticeGateList.ts`, and `npm run test:notice-gate` fails when a page, or a layout around it, can send one without going through the notice (the list of pages without it is empty, and an entry needs the site owner's review).

**Safety line and support lines (29 Oct).** Every page's footer (`app/layout.tsx`) renders `app/_components/SafetyFooterLine.tsx`: "If you feel you are in immediate danger, call 911", with a link to `/support` (`app/support/page.tsx`), which lists the reviewed support lines (`src/lib/content-library/supportLines.ts`, from `IMMEDIATE_DANGER_MESSAGE`) with their ontario.ca sources. The fuller safety notice (`app/_components/SafetyNotice.tsx`, on the builder and the case page) shows only when the person says they are in danger, afraid for their safety, or threatened or hurt now (`storyNamesPresentDanger` in `dangerWords.ts`; not past events, ordinary conflict, legal threats, or Family alone; site owner 2026-10-30), on the screens after the story (the builder and the case page, never the home page where the story is typed), once for the same words (`src/lib/case-system/intake/safetyNoticeOnce.ts`, only a one-way fingerprint of the words, never the words, kept in this tab's sessionStorage under a registered key cleared on sign-out and kept at sign-in, `keptAtSignIn` in `intakeStorageKeys.ts`, so a guest case moving into an account does not show it again). The review panel holds no safety box. Family keeps its own safety questions and one who-to-contact box, the overview's `family-safety-resources` (`IntelligenceOverviewPanel.tsx`); `FamilyIntake.tsx` no longer carries a hidden copy. Checked by `npm run test:safety-footer`.

**Error screens.** `app/error.tsx`, `app/builder/error.tsx`, `app/cases/error.tsx`, all rendering `app/_components/PageError.tsx` ("Something went wrong showing this page", error message and digest). No case facts.

**Working states (28 Oct).** `app/_components/Working.tsx` is the one way a control says it is doing slow work: `WorkingButton` shows its working label in plain words while its work runs and ignores a second press; `WorkingNote` is one status line inside a card whose controls are all held meanwhile. Used by the Small Claims guided intake (story, suggestions card, Send, Skip), the review panel ("Saving your review…"), the builder's results buttons while the case saves, the case page's file Open/Download/Delete, the event-candidate card, the Forms page, the evidence card, sign-in and Log out. `npm run test:working-states` fails when a button held by a work state sits in a card that says nothing about that work.

**The Parties step.** `app/_components/PartiesStep.tsx`: the one place party details are asked (name, address, phone, email, a representative; a person or a company; more than one on either side). Rendered in the review (`IntakeReviewPanel.tsx`, opened by `?change=parties`), the Small Claims form (`SmallClaimsIntake.tsx`) and the Form 7A screen (`StatementOfClaimSurface.tsx`). Reads `file.parties`; writes `writeParties`.

**Form 7A, filled.** `app/_components/FilledForm7A.tsx` on the Form 7A screen: every box of the official form from the record, what is missing with where to add it, and "Download Form 7A (PDF)" / Form 1A (`POST /api/cases/forms/filled`).

### Where each screen gets each fact

| Screen | Side | Stage | Claim kind | Amount | Dates | Labels/words |
|---|---|---|---|---|---|---|
| Home / location gate | `sideOf` (saved only, `HomeLocationGate.tsx:280`) | — | — | — | `situationAnswers().servedOn` (saved only) | own copy: page text |
| "What we understood" card | own copy: AI facts (`understandCase.ts:66`) | own copy: AI "Where it stands" (`understandCase.ts:73`) | own copy: AI facts | own copy: AI facts | own copy: AI facts | own copy: `COURT_LABEL`/`PATH_LABEL` (`CaseUnderstandingCard.tsx:20-28`) |
| Situation line / questions | `situationLine` -> `sideOf` | `situationLine` -> `stepFromSituation` + `findStage().userQuestion`; choices `stageChoices` | — | — | `formatForCourt` (dates.ts) inside `situationLine` | `situationLine` (`COURT_LINE`, `firstPageOf`) |
| Side cross-check | `sideContradiction` vs the one story reader (`intakeReview.ts statedInStory`) | — | — | — | — | — |
| Family intake form | `situationAnswers().role` | `stageWords(situationAnswers())` (situation.ts); facts text `getStageLabel` (`:532`) | — | — | `formatForCourt` (dates.ts) | own copy: option text in the form |
| Civil intake form | `situationAnswers().role` | `stageWords(situationAnswers())` (situation.ts); facts text `getStageLabel` (`:239`, `:447`) | — | `formatRecordedAmount` (facts text, `:245`) | `dateAnswerCheck` (dates.ts) | own copy: option text in the form |
| Small Claims intake form | `situationAnswers().role` | `stageWords(situationAnswers())` (situation.ts) | `claimKindOf` (caseFile.ts) | raw input field (`:1279`); facts line later formatted by `formatRecordedAmount` in `smallClaimsIntelligenceEngine.ts:336` | `dateAnswerCheck`, `dateSpans` (dates.ts) | own copy: option text in the form |
| Small Claims guided route | server question bank | — | `storyQuoteFor` (claimKind.ts) | server field `amountClaimedText` (`:966`) | `dateAnswerCheck`, `isDateQuestionId` | server `voiceTurn`/question text |
| Questions one at a time (GuidedFormChat) | `caseFileOf` + `chatMayAsk`; story readers; a start answer shown in its own words (`startWords` from `situationAnswers().roleWords`) | — | — | `amountFromStory` -> `claimAmountFromStory` | `dateAnswerCheck`; `storyHintsForDates` (casePosition.ts) | own copy: field `label`/option labels in `guidedFields.ts` |
| Review panel | `caseFileOf` + `slotText` | `caseFileOf` + `slotText` (raw stage value if not held) | `slotText` / `reviewEntries` | `slotText` (`formatAmount`) | `slotText(…, formatForCourt)` | `reviewEntries` (`FIELD_LABELS`); own copy: `words` / `SLUG` (`IntakeReviewPanel.tsx:34-37`) |
| Stage confirmation | `suggestionForSide(…, respondingSide)` (from the case file's side, `respondsToTheCase`) | step: `findStage(stepFromSituation)`; otherwise own copy: `STAGE_OPTIONS`/`CONFERENCE_LABEL` (`StageConfirmation.tsx:28-53`) | — | — | — | own copy: `StageConfirmation.tsx:28-53` |
| Step panel (StageAnswerPanel) | `responding` prop (`respondsToTheCase`) | stage map `findStage`/`stagesForPathway`, `suggestedStageFor`, `stepFromSituation` | `noticeStepId` from claim type id (builder) | `recordedAmountOf` (amountNotes.ts) -> `amountNoteFor` | `dateQuestionsForStep` (casePosition.ts), `isRealIsoDate` (dates.ts) | `courtWords` (`:1250`), `shortLabel` |
| Overview panel | `roleInWords` (caseWords.ts) with the `roleWords` prop (`situationAnswers().roleWords`) | the `stageWords` prop (`caseStageWords`, or the builder's picked step title); else `stageInWords` (caseWords.ts); "What to confirm next" through `withoutStageAnswered` (answeredQuestions.ts) | `claimKindOf` / `claimKindLine` (caseFile.ts) | `formatRecordedAmount` (`:372`) of own field `textField(intake,"amountClaimed")` (`:144`) | own copy: raw timeline text (`:364`) | own copy: snapshot labels (`:366-374`) |
| Case page header (layout) | `situationLine`; else own copy sentence (`layout.tsx:254-259`) | `situationLine`; step `caseStepFor` (context) | — | — | `situationLine`; own copy: `formatDate` (`CaseHomeContext.tsx:77`) | `COURT_LABELS` (`CaseHomeContext`) |
| Case overview tab | `respondsToTheCase` (context) | `position.confirmedStage` / `stageRecordedFromAnswers`; `getStageLabel` for "What your records say" | via overview panel | `readCaseRecord().amount` (= `recordedAmountOf`, `page.tsx:302`) | `withCaseFileDates`, `unsureDateQuestions` (caseFile.ts); `formatDate` | via child components |
| "What we have so far" | `caseFileOf` (papers include the start answers'; a conference on the court date listed once, `courtDateIsConference`); story lines from `storyFacts.ts`; own copy: `SIDE` map (`CaseFilePanel.tsx:44`) | `findStage().title`; own copy: `BROAD` map (`:45`) | `CLAIM_TYPES` name, `optionWords` | `slotText` | `slotText(…, formatForCourt)` | `LABEL` (`:18-37`), `inWords`, `optionWords` |
| Case file tab | — (names only) | `caseStageWords`, else `getStageLabel`; `findStage(stepId).userQuestion` | — | — | own copy: `formatDate` | own copy: section titles |
| Timeline tab | — | `findStage(stepId).title`, then confirmed stage, then `getStageLabel` of events-route stage | — | — | `formatLongDate` (holidays.ts) of `record.dates` | `shortLabel` (StageAnswerPanel) |
| Forms tab | `responding` (context) | `stepId` (context, `caseStepFor`) | — | — | — | `practicalFor` (nextStepPractical.ts); `situationLine` in FormsWorkspace |
| Drafts tab | `responding` (context) | `stepId`, `position.confirmedStage` | — | — | own copy: `formatDate`, `toLocaleTimeString` (`:144`) | — |
| Documents tab | — | — | — | own copy: per-document `document.amount` (`CaseWorkspace.tsx:792`) | — | — |
| Dashboard | — | `caseStageWords` (caseStep.ts), else `getStageLabel(settledStage(...))` | — | — | own copy: `formatDate` | `COURT_LABELS` |
| Family status triage | `sideOf` (`:144`) | — | — | — | — | own copy: question text; `storyQuoteFor` (triageStoryQuote.ts) |
| Statement of Claim surface | — | — | own copy: `CLAIM_TYPES` name (`:108`, `:211`) | — | — | — |
| Event suggestions | — | `findStage(stepId).title` | — | — | `recordedDateAnswers` (caseRecord.ts) | — |
| Child-support surfaces | own copy: `familyScope.role ?? savedExtra.yourRole` with `respondingSide` (`page.tsx:2380-2402`) | — | — | — | — | — |
| Forms page (/forms) | `responding` | own copy: `applicableStage` (`FormsWorkspace.tsx:1450`) | — | — | — | `situationLine` |
| Error screens | — | — | — | — | — | own copy: `PageError.tsx` |
| Parties step | `bringsTheCase` (caseFile.ts) | — | — | — | — | `file.parties` (caseFileOf); offers `storyPartyOffers` |
| Form 7A, filled | `partiesByRole` via `formContextOf` | — | — | `heldAmount` (formContext.ts) | — | the form map (`forms/maps/form7A.ts`); reasons `reasonsOf` |

`caseFile.nextQuestion` is reached by every chat through `chatMayAsk` (the follow-up chat's questions, `answeredInStory.ts` and `guidedAssistantOrchestrator.ts`; the questions one at a time, `GuidedFormChat.tsx`). Other screens still use `alreadyAsked`, which gives the same answer for a question outside the end.

### Bypasses

1. **`getStageLabel`: its own stage-word table.** `app/builder/_components/builderTypes.ts:249-262` ("Starting a new case", "Conference stage", "Stage unclear", ...). Used when no step was picked by the case file tab and dashboard (after `caseStageWords`), and by the timeline (`app/cases/_components/CaseTimeline.tsx:101`), case page "What your records say" (`app/cases/[id]/page.tsx:251`), and the intake facts text (`FamilyIntake.tsx:532`, `CivilIntake.tsx:239`, `:447`, `familyAnalysis.ts:49`). `CaseTimeline.tsx:20` says the label is "presentation" on purpose.
2. **Overview "Current stage" via `displayStage` when no step was picked.** `app/builder/_components/IntelligenceOverviewPanel.tsx:68` (`stage.replace(/-/g, " ")`), used at `:372` when the `stageWords` prop is empty. Shows raw ids ("responding", "already started", "not sure"). No comment explains it.
3. **`StageConfirmation` labels.** `app/builder/_components/StageConfirmation.tsx:28-53`: a third stage-word list ("I have not filed anything yet", ...) plus court-specific conference wording (comment `:43-46`, item 11, 2026-10-24). Used only when the step words are absent.
4. **"What we have so far" maps.** `app/cases/_components/CaseFilePanel.tsx:43-45`: own `COURT`, `SIDE` and `BROAD` (a fourth stage-word list: "Starting a case", "Served and responding"). `BROAD` is the fallback after `findStage` (`:55`).
7. **Amount formatted in two places.** `src/lib/case-system/caseFile/caseFile.ts:308` (`slotText` writes `$2,500.00` with `toLocaleString`) versus `src/lib/case-system/format/recordedAmount.ts:118` (`formatRecordedAmount`). Comment `:307` cites the #477 re-test. And the raw amount has two readers: `recordedAmountOf` (`src/lib/case-system/amountNotes.ts:95`, used by `caseRecord.ts:153` and the step panel) versus the overview's `textField(intake, "amountClaimed")` (`IntelligenceOverviewPanel.tsx:144`).
8. **Dates formatted four ways.** The step panel has its own `formatIso` (`StageAnswerPanel.tsx:1299`, `toLocaleDateString`; used at `:1813`, `:1855`, `:1864-1865`, `:2044`, `:2063`) and also uses `formatLongDate` (`:397`, `:479`). Beside it: `formatForCourt` (`src/lib/case-system/dates.ts:330`) on the situation line, review panel and case file panel; `formatDate` (`app/cases/_components/CaseHomeContext.tsx:77`, `toLocaleDateString("en-CA")`) on the case header, case file tab, drafts and dashboard; `formatLongDate` (`src/lib/case-system/deadlines/holidays.ts`) on the timeline tab. The overview shows the timeline as raw text (`IntelligenceOverviewPanel.tsx:364`, comment: "Values are still the user's own words, shown as entered").
9. **Review panel's own slug-to-words.** `app/_components/IntakeReviewPanel.tsx:34-37` (`SLUG`, `words`, `shown`) turns `"moving-party"` into `"Moving party"` itself instead of `optionWords`/`inWords` (`src/lib/case-system/copy/rawKeys.ts:20-25`), which the case file panel uses. The case file panel itself still falls back to its own `replace(/-/g, " ")` (`CaseFilePanel.tsx:54`, `:55`) when no words are found. It also has `HIDDEN_ANSWER_NAMES` (`:24-31`) as a second label table beside `intakeReview.ts` `FIELD_LABELS`.
10. **"What we understood" card.** `app/_components/CaseUnderstandingCard.tsx:86-107`: side, dates, amounts and "Where it stands" are the AI reading's own label/value pairs (`understandCase.ts:63-73`), not the situation record, case file or stage map. This is by design (a restatement for the person to confirm, `understandCase.ts:20`). It is shown before the situation questions are finished, so there may be no shared value to use yet (unsure).
11. **Claim kind shown without the case file.** Fixed 29 Oct for "What we have so far", the overview's line and the Form 7A section (all `claimKindOf`). Still outside it: the overview's "Issues to review" shows issues from engine signals (`analysis.detectedClaimTypes`, inventory row 14); the Small Claims guided suggestion's name ("This sounds like it may be about: …") is the server's proposal (`GuidedSmallClaimsIntake.tsx`), which becomes the person's only when ticked; the Family page keeps the issues picked in its own `familyScope` (row 13). Each is on the case file guard's allowed list.
12. **Side words.** `SmallClaimsIntake.tsx:652` writes its own role label ("Defendant / responding party" / "Plaintiff / claimant"), a second copy beside `intakeReview.ts:65`, and `:1261`, `:1291` switch wording on `input.yourRole`. The strategy panel still sends a side from `intake.extra.yourRole ?? intake.extra.role` (`IntelligenceOverviewPanel.tsx:448`), but for a saved case the route uses the case record's side instead (`app/api/case/strategy/route.ts`, `loadCase`); the panel's side is used only with no saved case, or a case that records no side. The chat renames the side "defendant"/"plaintiff" for every court (`CourtAssistantChat.tsx:939`).
13. **The forms page's own stage reader.** `applicableStage` (`app/forms/FormsWorkspace.tsx:1450`): `confirmedStage`, then `stageFromSituation`, then `masterResult.stage` / `proceduralStage` / `currentStage` (model output). It decides which form-matching text shows (`:1043`).
14. **Intake form labels.** Each intake form and `guidedFields.ts` has its own option and field labels (for example `CivilIntake.tsx:481`, `FamilyIntake.tsx:1012-1016`). The review panel reads them back through `entry.choices`, so they stay consistent there, but they are not `optionWords`.

## Law library and content pipeline

### The flow

The rule this area enforces (CLAUDE.md s. 2): the site never states law from memory. Law is
saved to disk from official sites. Anything shown to a person must match that saved text word
for word. What the model knows is allowed only as a draft, or as a "lead" that tells us what
to look up.

1. **Official text is saved to disk.** `scripts/rules/corpusSources.ts` is the allowlist of
   sources. It is built from `noticeSources.ts`, `holidaySources.ts`, `practicalSources.ts`,
   `familyLawSources.ts`, `claimTypeSources.ts`, `lawMapSources.ts`, `requestedSources.ts`
   and others in `scripts/rules/`. `npm run rules:fetch` (`scripts/rules/fetchCorpus.ts`)
   downloads each source into `docs/sources/corpus/<id>.txt`. It records the URL, the retrieval
   time, a sha256 hash and the "consolidation period" line in `docs/sources/corpus/manifest.json`
   (300 entries and 300 .txt files at time of writing). `docs/sources/corpus/superseded.json`
   lists texts that have been replaced.
2. **How a source gets in.** Ontario statutes come from the e-Laws `.doc` download, because the
   HTML pages are rendered by JavaScript. They are converted with antiword (`docs/SOURCING_NOTES.md`,
   "ontario.ca e-Laws pages are JS-rendered"). Court decisions, and pages that block robots
   (CanLII, lso.ca), are downloaded by hand into `docs/sources/`: PDFs such as
   `docs/sources/cooper-v-hobart-2001-SCC-79.pdf`, plus `docs/sources/decisions/`. Each is logged in
   `docs/sources/README.md`. Two GitHub workflows do the same job on demand:
   `.github/workflows/courtsimplified-vendor-sources.yml` and `courtsimplified-fetch-decisions.yml`.
   `scripts/rules/refusedCorpusPaths.ts` lists paths that must never become a source.
3. **Drift check.** `npm run rules:check` (`scripts/rules/checkCorpus.ts`) reports whether the
   live law has changed since it was saved. Run it BEFORE `rules:fetch`, never after: the fetch
   overwrites the saved copy, so a check run afterwards finds nothing (`docs/ACCURACY_ENGINE.md`,
   "Where the bodies are buried").
4. **Search index.** `npm run retrieval:index` (`scripts/retrieval/buildCorpusIndex.ts`, also run by
   `.github/workflows/courtsimplified-corpus-index.yml`) cuts the saved text into passages.
   `corpusChunker.ts` handles statutes and `decisionChunker.ts` handles judgments. It stores one
   vector per passage in `docs/sources/retrieval/corpus-index.json` + `corpus-vectors.bin`. The
   index holds only ids, hashes and vectors. When a search runs, the words are cut again from the
   `.txt` file and used only if the hash still matches
   (`src/lib/case-system/retrieval/corpusIndex.ts` header).
5. **Checked answer (runs on the live site).**
   (`src/lib/case-system/retrieval/checkedAnswer.ts`)
   - A model drafts an answer and names the Act and section behind each statement.
   - Code fetches those sections (`namedProvisions.ts`) plus search hits (`storyRetrieval.ts`).
   - A separate model call must quote the words that support each statement.
   - Code keeps a statement only if all of these hold: the quote really is in the passage
     (`intelligence/quoteMatch.ts`); every number is in the passage or in the person's own words;
     and the statement neither predicts nor grades the case.
   - Every other statement is listed as "could not confirm".
6. **Missing law becomes a source request.** When research says the library lacks a law,
   `retrieval/sourceRequests.ts` opens a GitHub "source-request" issue. The issue carries only the
   law's name and the court path, never the person's story.
   `.github/workflows/courtsimplified-source-requests.yml` then runs
   `scripts/sources/processSourceRequests.sh` and `resolveSourceRequest.ts`. They find the official
   URL, fetch the text and add the source to `scripts/rules/requestedSources.json`.
7. **Content pipeline (offline: pre-written answers for each stage of a case).**
   - `npm run content:draft` (`scripts/content/draftStageAnswers.ts`, which runs
     `verifiedContentPipeline.ts`) has three passes:
     - a DRAFTER model writes a stage block from quoted rule text;
     - a separate VERIFIER model must quote the support for each sentence;
     - CODE looks up every quote, word for word, in the saved text.
   - The output is a candidate run in `docs/content-pipeline/candidates/run-*.json`.
   - `npm run content:promote` (`scripts/content/promoteContentRun.ts`) applies the gates in
     `scripts/content/blockGates.ts` again. It writes the single set the site serves:
     `src/lib/content-library/published/stageAnswers.published.json` (release run-27, 126 blocks,
     tied to the manifest's `corpusGeneratedAt` date).
   - Block statuses (draft / needs-human / no-source / verified-draft / approved) are listed in
     `docs/ACCURACY_ENGINE.md` section 4. Only a person sets `approved`
     (`src/lib/content-library/approvals.json`, written by `scripts/content/importReviewResults.ts`).
8. **Hand-checked catalogue.** The claim-type catalogue (`src/lib/case-system/intake/claimTypes.ts`
   and the files next to it) is written by hand, with citations. The check on each entry is logged
   in `docs/sources/catalogue-verification.json` and in batch files under
   `docs/sources/catalogue-verification/` (e.g. `civil-1.json`, `gaps-1.json`).
   `scripts/content/fingerprintBatch.ts` stamps each record with a fingerprint of the entry's
   current text, so a later edit to the entry is noticed.
9. **Law map (drafts).** `docs/law-map/*.json` (civil, family, small-claims, employment, ...) is
   written by the model from its own knowledge, marked unverified and never shown to users.
   `npm run law-map:check` (`scripts/law-map/checkLawMap.ts`) finds each item's provision in the
   saved text and checks that an expected phrase is there. Results go to `docs/law-map/STATUS.md`
   and `status.json`. Items that pass are then built into the stage map by hand
   (`docs/ACCURACY_ENGINE.md`, "The map decides procedure").
10. **CanLII.** Only metadata (titles, citations, which later cases cite a case) comes in, through
    `src/lib/canlii/`. Decision text never does, and no page on canlii.org or canlii.ca is ever
    fetched (CLAUDE.md s. 2).

### Modules

**`scripts/rules/` (saving the official text)**
- OWNS: the source allowlist, `docs/sources/corpus/` and `manifest.json`.
- READS: official sites (e-Laws `.doc` files, laws-lois.justice.gc.ca, ontariocourts.ca).
- READ BY: `corpusIndex.ts`, `checkLawMap.ts`, `verifyPublishedLibrary.ts` (through the manifest
  date). `fetchCorpus.ts` and `checkCorpus.ts` call `refuseCanliiContent` from `canliiCore.ts`
  before every fetch.

**`retrieval/corpusChunker.ts`, `decisionChunker.ts`** (in `src/lib/case-system/`)
- OWN: how a statute or judgment is cut into passages that can be cited. For a judgment, only the
  court's own reasons are kept.
- READ: the corpus `.txt` files.
- READ BY: `corpusIndex.ts` and `scripts/retrieval/buildCorpusIndex.ts`.

**`retrieval/corpusIndex.ts`**
- OWNS: loading and searching `docs/sources/retrieval/corpus-index.json` and `corpus-vectors.bin`.
  Each hit is read again from disk, with a hash check.

**`retrieval/storyRetrieval.ts`, `namedProvisions.ts`**
- OWN: finding passages that match a story by meaning, and turning a named section
  ("CPA 2002, s. 43 (1)") into its passage.
- READ: `corpusIndex.ts`.
- READ BY: `checkedAnswer.ts`, `researchStory.ts`, `researchQuestion.ts`, `strategy.ts`,
  `understanding/understandCase.ts`, `intelligence/courtSimplifiedBrain.ts`.

**`retrieval/checkedAnswer.ts` (+ `checkedAnswerText.ts`)**
- OWNS: the draft, quote and code-check steps for each statement; the time limit
  (`ANSWER_TIME_MS`); the "second look"; the "could not confirm" list.
- Switch: `checkedAnswersEnabled` (`src/lib/content-library/phaseScope.ts`; env `CHECKED_ANSWERS=off`
  turns it off).

**`retrieval/citationCheck.ts`**
- OWNS: making each citation name exactly what its quote comes from: the subsection a quote sits in
  (`pinpointForQuote`, `citationForQuote`), the Act's own short title and year (`shortTitleIn`), and
  whether a statement adds a reason the quote does not give (`addsReason`, dropped to "could not
  confirm").
- READ BY: `checkedAnswer.ts` (`sourceOf`); checked over the whole library by `test:citations`.

**`src/lib/case-workspace/fileLink.ts`**
- OWNS: the short-lived signed path that opens an uploaded file under its own name
  (`fileLinkPath`, `fileLinkValid`; 60 seconds).
- READ BY: the document link route and `app/api/workspace/documents/file/[id]/[name]/route.ts`;
  checked by `test:document-link`.

**`intelligence/quoteMatch.ts`**
- OWNS: the single word-for-word quote test. It lower-cases, ignores quote marks and spacing, and
  requires a minimum length.
- READ BY: `groundedCognition.ts`, `checkedAnswer.ts`, `src/lib/case-workspace/courtDecision.ts`
  (decisions a person uploads), `verifyCanlii.ts`.

**`retrieval/researchQuestion.ts`, `researchStory.ts`**
- OWN: the older "research step", which returns quoted passages. It is the fallback when the
  checked answer cannot answer.
- READ: the index.
- READ BY: `app/api/assistant/law/route.ts`. `researchStory` is also where missing laws are named
  for source requests.

**`retrieval/explainProvision.ts`**
- OWNS: plain-language explanations of one provision, checked by a second model call and by code.
- READ BY: `app/api/law/explain/route.ts`, `checkedAnswer.ts` (for `numbersInWords`),
  `sourcedQuestions.ts`.
- Switch: `plainExplanationsEnabled`.

**`retrieval/sourceRequests.ts`**
- OWNS: opening "source-request" GitHub issues.
- READ BY: `app/api/assistant/law/route.ts`, `app/api/case/understand/route.ts`,
  `app/api/case/strategy/route.ts`, `app/api/intake/sourced-questions/route.ts`,
  `courtSimplifiedBrain.ts`.
- The workflow `.github/workflows/courtsimplified-source-requests.yml` closes each request by adding
  the source to `scripts/rules/requestedSources.json`.

**`scripts/content/verifiedContentPipeline.ts`, `draftStageAnswers.ts`, `draftGenericBlocks.ts`**
- OWN: the drafter/verifier/code pipeline that produces candidate runs.
- WRITE: `docs/content-pipeline/candidates/`.
- Run by hand (`npm run content:draft`, `content:draft-generic`). They spend OpenAI money.

**`scripts/content/blockGates.ts`**
- OWNS: every publish gate, in one place (`findQuote`, `makesAClaim`, `assertsRequirement`,
  `predictsOutcome`, readability).
- READ BY: `promoteContentRun.ts` and `scripts/verification/verifyPublishedLibrary.ts`. Because both
  use the same file, the publish step and the suite cannot drift apart.

**`scripts/content/promoteContentRun.ts`**
- OWNS: turning a candidate run into `src/lib/content-library/published/stageAnswers.published.json`
  (it needs `--confirm`).
- When `test:published-library` fails after the corpus changes, re-promoting the same run is the
  intended fix.

**`scripts/content/buildVerdictSources.ts`, `buildSourceDisplay.ts`**
- OWN: the generated files `published/verdictSources.generated.json` (the provision behind each
  proven sentence) and `published/sourceDisplay.generated.json` (how each source is named and dated).
- READ BY: `src/lib/content-library/stageAnswerView.ts`, `sourceDisplay.ts`.

**`src/lib/content-library/publishedLibrary.ts`**
- OWNS: loading the stage blocks the site serves, tied to one promoted run.
- `stageAnswerView.ts` is in turn READ BY `app/api/case/stage-answer/route.ts`,
  `app/api/case/resolve-stage/route.ts` and `chat/assembleChatAnswer.ts`. The panel on the page is
  `app/builder/_components/StageAnswerPanel.tsx`.

**`src/lib/content-library/publishedGenericLibrary.ts`**
- OWNS: the blocks that do not depend on a stage.
- It currently serves nothing, by design: `published/genericAnswers.published.json` does not exist
  yet (see its header).
- READ BY: `src/components/case-workspace/VerifiedServingPanel.tsx`.

**`src/lib/content-library/outputGuard.ts`**
- OWNS: `checkUserContent` / `assertApprovedUserContent`. A string may appear on screen only if it
  is exactly a library item (or a system message).
- READ BY: 18 files, including `app/claims/[id]/page.tsx`, `app/guides/[id]/page.tsx`,
  `app/glossary/page.tsx`, `app/forms/FormsWorkspace.tsx`, `stageAnswerView.ts`.
- Licensee approval is required only when `CONTENT_REQUIRE_APPROVED=true`
  (`src/lib/content-library/licenseeReview.ts:126`).

**`scripts/content/catalogueVerification.ts`, `fingerprintBatch.ts`**
- OWN: the format of the catalogue verification log, and the fingerprint of each entry's text.
- READ: `docs/sources/catalogue-verification.json`, `docs/sources/catalogue-verification/*.json`
  and the catalogue.
- READ BY: `scripts/verification/verifyCatalogueVerification.ts`, `verifySourceLinks.ts`.

**`src/lib/case-system/intake/claimTypes.ts`**
- OWNS: the Small Claims claim-type list: plain explanations, elements, defences and remedies, each
  with citations. `civilClaimTypes.ts`, `familyMatterTypes.ts` and `moreClaimTypes/*.ts` add the
  other courts.
- READ BY: 82 files. These include the matcher and the AI classifier (`claimTypeMatcher.ts`,
  `claimTypeAiClassifier.ts`), the depth questions, the gap detector, and the public pages (through
  `src/lib/content-library/claimLibrary.ts` into `app/claims/`).

**`docs/law-map/` + `scripts/law-map/checkLawMap.ts`**
- OWN: the unverified law drafts and their check status.
- READ: the corpus.
- READ BY: no code that runs on the site, as intended. Verified items feed the stage map by hand.
  `docs/law-map/saved-sources.txt` and `saved-decisions.txt` list what is already on disk.

**`src/lib/canlii/canliiCore.ts`**
- OWNS: the metadata-only CanLII API client. It has no imports. It holds the rate limit, the daily
  cap, the cache and `refuseCanliiContent`.
- READ BY: `canliiServer.ts`, `scripts/rules/fetchCorpus.ts`, `checkCorpus.ts`, `scripts/forms/*`.
- **`canliiServer.ts`** connects it to the real fetch, the shared lease and the database cache.
  READ BY `app/api/canlii/case/route.ts` and `scripts/sources/checkDecisionCitations.ts`.
- With no `CANLII_API_KEY`, nothing is called.

### Guards

- `test:rules-corpus`: the corpus files and the manifest agree on where each text came from and its
  hash. Stops a bad download from being saved.
- `test:corpus-retrieval`, `test:retrieval-bundled`: search returns real saved passages, and the
  index ships with the build.
- `test:checked-answer`: uses a fake model with the real library. A statement that is unquoted,
  misquoted, has a wrong number or predicts an outcome is refused.
- `test:grounded-analysis`: citations in the analysis must be quotes found in the library.
- `test:research-step`, `test:sourced-questions`, `test:plain-explanations`: the research step,
  sourced intake questions and provision explanations show only checked text.
- `test:source-requests`: a source request carries only the law's name and the court path, never
  the story.
- `test:published-library`: every served block still passes `blockGates.ts` against the current
  corpus. It fails when the corpus grows, until the run is re-promoted.
- `test:stage-answers`, `test:verdict-sources`, `test:generic-library`: the stage blocks, the source
  behind each sentence, and the generic library that serves nothing until it passes.
- `test:output-guard`: a string that is not a library item cannot appear on screen.
- `test:catalogue-verified`: every dated catalogue entry has a verification record, and the record's
  fingerprint matches the entry's current text.
- `test:claim-types`, `test:claim-library`, `test:cited-provisions`, `test:source-links`: the shape of
  the catalogue, the public claim pages, cited sections exist in the saved text, source URLs are
  well-formed.
- `test:law-map`: the law-map files parse, have no duplicate ids or broken links, every item has a
  way to be checked, there are no CanLII links, and no wording grades a case or tells the reader
  what to do (`scripts/verification/verifyLawMap.ts` header).
- `test:canlii`: no CanLII page is fetched; the API is used for metadata only; rate limit, daily cap
  and lease hold; uploaded decisions stay in their own case; the "being cited is not being upheld"
  wording is shown.
- `test:glossary`, `test:topic-guides`, `test:assistant-blocks`: the hand-written glossary, guides and
  guided-assistant strings carry sources.
- The full list, with each suite's own description: `docs/VERIFICATION_SUITES.md` (generated by
  `npm run docs:suites`).

### Bypasses

These are places where text that may state law reaches a person without going through the
checked-answer engine or the published pipeline blocks.

- **Hand-written catalogue and guides.** These are sourced by hand and checked by suites
  (catalogue-verified, topic-guides, glossary), not by the drafter/verifier/code pipeline. This does
  not break the rules as written, but it is the weakest lane.
  - Where it shows:
    - `claimTypes.ts` plain explanations: `app/claims/[id]/page.tsx:64`, `:91`, `:107`, `:122`.
    - Topic guides (`src/lib/content-library/guides/*.json`): `app/guides/[id]/page.tsx`.
    - Glossary (`glossary/glossaryEntries.json`): `app/glossary/page.tsx`.
    - Form summaries: `forms/formSummaries.json`.
  - The `claimTypes.ts` header still says "DRAFT wording ... pending lawyer/paralegal review".
  - The output guard checks only that a string is a library item. Approval is not required unless
    `CONTENT_REQUIRE_APPROVED=true` (`src/lib/content-library/licenseeReview.ts:126-127`).
- **Guided assistant strings.** The entries at `src/lib/content-library/assistantBlocks.ts:238`
  ("Legal explanations — these state law. Each needs a real citation") are hand-written templates.
  `test:assistant-blocks` guards them; the pipeline does not.
- **Model-written story fields on the front door.**
  - In `src/lib/case-system/understanding/understandCase.ts`, the `summary`, matter `title`, court
    `why` and `stage` fields (around lines 243-296) are model text.
  - They are filtered by a regex (`STATES_LAW`, line 205; `statesLaw`, line 213), not by the checked
    answer. A legal statement worded without the regex's trigger words could pass.
  - Unsure how often this happens. The `points` field does go through `checkedAnswer` (line 453).
- **Court Assistant fallback.** `app/api/assistant/law/route.ts` falls back to `researchQuestion`
  when the checked answer runs out of time. That path shows quoted passages that code has checked,
  not free statements. Probably not a bypass; unsure.
- **Builder analysis.** `intelligence/courtSimplifiedBrain.ts` (used from
  `app/builder/_components/civilAnalysis.ts`) checks citations with `groundedCognition` instead of
  `checkedAnswer`. Unsure whether every sentence the model returns there is checked.
- **Practical guidance.** CLAUDE.md s. 2 describes a `PRACTICAL_GUIDANCE` switch. No code reference
  to that name was found in `src/` or `app/`. Unsure whether it exists under another name.

## Chat

### The flow

1. **Where the chat lives.** The builder results page shows an "Ask follow-up questions" button once the case is saved (`app/builder/page.tsx:2764`). Clicking it mounts `CourtAssistantChat` (`app/builder/page.tsx:2765-2771`). The send button reads "Ask" (`app/builder/_components/CourtAssistantChat.tsx:1493`). No other page mounts this component. I found no separate chat on the case page (`app/cases/...`) (unsure whether one exists under another name).
2. **One message makes up to three calls.** `sendMessage` (`CourtAssistantChat.tsx:915`):
   - **Law lookup**, only for small-claims/civil/family: POST `/api/assistant/law` (`:946`). It sends the question, the person's last 4 messages, the court path, an optional story and side, and the caseId. The result renders under the reply, in `CheckedAnswerPanel` / `ResearchPanel`.
   - **Reply**: POST `/api/guided-assistant` (`:981`) with the message, caseId, `mode: "builder-chat"`, a `courtContext` (path, province, city, `stage: proceduralStage`) and the last messages. It retries twice on 404 while the case is still saving (`:1001`).
   - **History**: GET/POST/DELETE `/api/cases/chat` (`:744`), which stores the conversation in `case_chat_messages` under the person's own session (`app/api/cases/chat/route.ts:8-21`).
3. **The reply is not written by an AI.** `/api/guided-assistant` calls `runGuidedAssistantGateway`, which reports `modelProvider: "internal-orchestrator"` and `externalModelUsed: false` (`src/lib/case-system/guided-assistant/guidedAssistantGateway.ts:18-19`). The answer is built from rules plus authored library text (`assistantText("assistant:opening:...")`, `guidedAssistantOrchestrator.ts:760-802`). Intent is picked by keyword matching (`detectResponseIntent`, `guidedAssistantOrchestrator.ts:618`).
4. **The checked answer is the AI part.** `/api/assistant/law` runs `checkedAnswer` first. A model drafts the statements, then code matches each one against official text in the library, and only matched statements are shown (`src/lib/case-system/retrieval/checkedAnswer.ts:1-25`). Two more filters run on what is kept (`checkedAnswer.ts:611-617`): `withoutStatuteEchoes` (`retrieval/statuteEcho.ts`) drops a statement whose only source is a decision quoting an Act's words, and `withLibraryOwned` (`retrieval/libraryOwned.ts`) replaces the model's wording on topics the library owns (the notice to the Crown, the simplified procedure) with the Act's own quoted words and section, or the amount card's sentence. If that gives no answer, it falls back to `researchQuestion` (provisions in their own words). Law the library lacks is filed as a "source request" (`app/api/assistant/law/route.ts:158-176`).
5. **Facts sent to the AI.** The law route reloads the person's saved case on the server. It does not trust the request (`route.ts:120-135`):
   - the story comes from `userStory(intakeData)`;
   - the facts come from `caseFactsText(readCaseRecord(...))` (`src/lib/case-system/caseRecord.ts:224-244`). That text lists side, `confirmedStage`, exact step title (`stepId`, or the step picked at the start, `startStepId`, through `findStage`), dates (labelled through `allDateQuestions`), amount, the confirmed kind of claim (`claimTypeId` through `CLAIM_TYPES`), that an other party is recorded (never the name), city and documents.
   The guided-assistant route also reloads the case and sets the stage to `readCasePosition(master).confirmedStage ?? intake.caseStage ?? "not-sure"` (`app/api/guided-assistant/route.ts:136`).
6. **Small Claims guided conversation (the intake chat, before results).** `GuidedSmallClaimsIntake.tsx:665` sends POST `/api/intake/guided-turn` (`app/api/intake/guided-turn/route.ts`). That calls `orchestrateIntakeTurn` (`src/lib/case-system/intake/orchestrateIntakeTurn.ts:283`), which runs these steps in order: safety pass, fact extraction, claim-type match, `selectQuestions` (authored question bank), and the voice-layer lead-in. Next comes depth questions on a confirmed claim type: `/api/intake/depth-turn` (`GuidedSmallClaimsIntake.tsx:993`), with 2 model calls per turn (`app/api/intake/depth-turn/route.ts:30`). `/api/intake/classify-claim-type` (`:853`) offers an AI claim-kind suggestion that the person confirms.
7. **Danger check before anything else.** `orchestrateIntakeTurn` runs `runSafetyPass` first (`safetyPass.ts:171`). An "immediate-danger" result stops the turn and shows only a fixed message (`orchestrateIntakeTurn.ts:355-363`). "Distress", or a danger keyword (`storySuggestsDanger`, `dangerWords.ts`), adds a fixed acknowledgment but does not stop the turn (`:394`). Outside guided mode, `ensureSafetyChecked` (`clientSafetyCheck.ts`) calls `/api/intake/safety-check`, and every analyze route checks the analysed text again itself (`analysisSafetyGate.ts`). It returns the classification and a fixed `userMessage`, never the model's `reason` (`app/api/intake/safety-check/route.ts`). The builder requires sign-in so that this check can run before analysis (`app/builder/page.tsx:1284-1287`).
8. **Rate limit.** `aiLimitResponse(request, group)` (`src/lib/security/aiRouteGuard.ts`) uses `takeAiAllowance` (`src/lib/security/aiRateLimit.ts`). The per-visitor hourly limits are understand 30, light 150 and safety 300. A shared daily ceiling of 3,000 units applies (env `AI_DAILY_CEILING`), and safety calls cost 0 against it. A salted hash identifies the visitor. Routes that use it:
   - guided-assistant ("light"), even though it makes no model call;
   - safety-check ("safety").
   `/api/assistant/law`, `/api/intake/guided-turn` and `/api/intake/depth-turn` do NOT call it. They rely on sign-in instead. The rate-limit header says it is for routes needing no sign-in (`aiRateLimit.ts:1-10`).
8a. **Daily spending limit for AI help (every call, 10 Nov).** Every model call, signed in or not, goes through `aiSpendGate` (`src/lib/security/aiSpendLimit.ts`), which `forceNoStore` puts in front of every client method (chat create, chat parse, responses, embeddings). It reads who is asking from the request (the verified bearer token, the salted address hash) and checks four limits in dollars, each per Toronto day unless named: a signed-in person $4 (`AI_USER_DAILY_USD`) and $1.50 an hour (`AI_USER_HOURLY_USD`), an address $6 across every account (`AI_IP_DAILY_USD`), the whole site $10 (`AI_SITE_DAILY_USD`; site owner, 10 Nov). A call is priced from the price table keyed by model (`src/lib/security/aiPrices.ts`: the model the response names, its input, cached-input and output tokens, the long-context rates over 272K input tokens; `AI_PRICE_INPUT_PER_M` / `AI_PRICE_OUTPUT_PER_M` override only the short-context input and output rates) and counted in memory and in `ai_rate_limits`. A counted call to a model the table cannot price (or a long request to one with no long-context rate) is refused before it is made and logged in `server_errors`. A refused call is never made: the client throws `AiLimitReached`, the route falls back as when the AI is down, and a cookie makes `AiLimitNotice` (shared layout) show the owner's words on every screen. The guest limits in point 8 still apply in front of their routes. Harness accounts and terminal scripts are exempt outside production only. Checked by `test:ai-spend-limit`, `test:ai-price-table` and `test:ai-routes-limited`.
9. **Confirmation gate.** `withConfirmedGuidance` (`src/lib/security/intakeGuidanceGate.ts`) wraps guided-assistant, assistant/law, depth-turn, sourced-questions, case/strategy and cases/chat. Before running, it requires sign-in, an owned case, a matching court path and a confirmed intake revision. After running, it re-checks, so a late answer is thrown away if the intake changed in another tab. Requests over 1,000,000 bytes are refused.
10. **Switches** (`src/lib/content-library/phaseScope.ts`):
    - `ASSISTANT_LAW=off` turns off the law lookup (`assistantLawEnabled`, `:267`). It also needs `APPLIED_LAW` and the research step.
    - `CHECKED_ANSWERS=off` (`:282`) turns off checked answers. They also need `AI_ANALYSIS_TEXT_TO_USERS` and `APPLIED_LAW`.
    - `STRATEGY=off` plus `NEXT_PUBLIC_STRATEGY=off` (`:298-301`; `app/_components/StrategyPanel.tsx:23`) hide strategy. The default is ON.
    - `AI_DOCUMENT_ANALYSIS_ENABLED` controls document analysis (`src/lib/case-workspace/aiAnalysis.ts:104-112`).
    - `PRACTICAL_GUIDANCE`: I found no reference to it anywhere in `src/` or `app/` (unsure whether it exists yet).
    - With no AI key, the law route answers `skipped: "off"`.
11. **"Never grade the case" guards.**
    - The checked-answer prompt bans predictions and sets `asksForPrediction`. The route then returns `declinedToJudge` (`checkedAnswer.ts:116-119, 613`; `route.ts:163`).
    - Model output (`litigationRisks`) was removed from what the chat sends (`app/builder/page.tsx:2775-2790`).
    - Risk to note: a built-in suggested question reads "What would a judge likely be concerned about?" (`CourtAssistantChat.tsx:173`). It goes to the rule engine's general reply and to the law lookup, where the prediction decline should catch it (unsure whether every wording is caught).
12. **Names never sent to the AI.** Every model call goes through `forceNoStore` (`src/lib/case-system/openaiClient.ts:214`), which replaces each known name in the request with a label (`[you]`, `[the other party]`, `[child 1]`) and puts the names back into the reply (`src/lib/case-system/privacy/nameLabels.ts`). The names for a request are set once per request: `withConfirmedGuidance` sets them from the saved case and the body (`intakeGuidanceGate.ts:51`), and the routes outside that gate are wrapped in `withRequestNames` (`src/lib/security/requestNames.ts`; 7 routes). The intake adapters also keep `nameRecorded()` (`privacy/modelPayloadNames.ts`), and `caseFactsText` says only that an other party is recorded. `npm run test:no-names-to-model` (`scripts/verification/verifyNoNamesToModel.ts`) checks every path, including a form filled with a synthetic name. A name the site does not know (never given in a name field, and not picked out by the story readers) is sent as typed; that suite's control check shows it. The gate reads the names in the whole saved case on every request, the site's own saved analysis included, before the route runs, on the server's only thread. So the reader must stay fast: each saved line is read once (`requestNames.ts` `distinctLines`), and no name pattern may backtrack without end (`storyAnswers.ts` `NAME_WORD`). The name word reads names whole: apostrophes ("O'Neil"), hyphens, accents, initials, particles ("de la", "van der") and up to five parts. `test:story-names-never-sent` prints, for every route that makes a model call, whether each listed name was labelled. On 28 Nov 2026 both were broken, so one read took 6 to 19 seconds and saves sent meanwhile timed out. `npm run test:name-reader-speed` guards both.

### Modules

**`app/builder/_components/CourtAssistantChat.tsx`** (1539 lines)
- Owns: the chat UI, the suggested questions (`:169`), the message list and its browser copy (`STORAGE_PREFIX`, `:189`), and the court-path guidance banner (`buildCourtPathGuidance`, about `:394-445`).
- Reads: `useSituation` with `sideOf` (side), `useIntakeReviewView` with `reviewPhase` (whether intake is confirmed), `ONTARIO_SMALL_CLAIMS_LIMIT`, and its own `extractClaimAmount` and `knownLocation`.
- Read by: `app/builder/page.tsx:2765` only.

**`app/api/guided-assistant/route.ts`**
- Owns: request cleanup (last 20 messages, 6,000 characters each, `:51-79`) and the response shape.
- Reads: the owned case (`getAuthenticatedOwnedCase`), `readCasePosition` and `runGuidedAssistantGateway`. It ignores the client's `courtContext` and `caseMemory`.
- Read by: `CourtAssistantChat.tsx:981`.

**`src/lib/case-system/guided-assistant/`**: gateway (141 lines), orchestrator (1399), conversationIntelligenceEngine (2377), conversationMemoryEngine (624), caseInvestigationEngine (731)
- Owns: the rule-based reply, intent detection, the "case investigation" panel data, and the recommended route.
- Reads: `caseMemory` (the raw intake and master result), `DOCTRINE_SEED_LIBRARY` (every entry marked "not-verified", `orchestrator.ts:22-30`), `legalReasoningCoordinator`, and `assistantText` library blocks.
- Read by: the guided-assistant route only.

**`app/api/assistant/law/route.ts`**
- Owns: input checks (question up to 1,000 characters, story up to 8,000, at most 4 earlier messages), `questionInConversation`, and the order "checked answer first, then research".
- Reads: `readCaseRecord`, `caseFactsText`, `userStory`, `findStage`, `allDateQuestions`, `checkedAnswer`, `researchQuestion`, `fileSourceRequests`, and the phaseScope switches.
- Read by: `CourtAssistantChat.tsx:946`.

**`src/lib/case-system/retrieval/checkedAnswer.ts`** (722 lines)
- Owns: the draft prompt, the statement-by-statement check against passages, the senior-reviewer recheck, and `checkedAnswerView`.

**`app/api/intake/guided-turn/route.ts` and `src/lib/case-system/intake/orchestrateIntakeTurn.ts`**
- Owns: the order of the turn (safety, extraction, claim match, next question, lead-in), the halt on danger, and the 120 KB request cap.
- Reads: `QUESTION_BANK`, `CLAIM_TYPES`, the situation answers (`situationFacts`), and `OPENAI_API_KEY` on the server.
- Read by: `GuidedSmallClaimsIntake.tsx:665`. The route header says it is "stateless across calls": the client holds `facts` and `answeredIds`.

**`app/api/intake/safety-check/route.ts`, `src/lib/case-system/intake/safetyPass.ts`**
- Owns: the danger classification and the fixed messages (`IMMEDIATE_DANGER_MESSAGE`, `DISTRESS_ACKNOWLEDGMENT`).
- Read by: `clientSafetyCheck.ts:68`, `orchestrateIntakeTurn`, depth-turn, and `analysisSafetyGate.ts` (below).

**`src/lib/case-system/intake/analysisSafetyGate.ts` (`checkStoryBeforeAnalysis`)** (item N, 2026-10-29)
- Owns: the safety check before every analysis. The three analyze routes (`/api/small-claims/analyze`, `/api/civil/analyze`, `/api/family/analyze`) call it on the narrative text they analyse, before the engine, whichever door the person came through (form, guided chat, review-panel Continue, a case already started). An error, rate limit or time-out is tried once more; a second failure is `failed`, never `clear`, and the analysis carries on.
- Writes: `master_result.safetyCheck` (status, classification, failure kind, attempts, time, story hash; never the story words), as the case owner through `updateCaseRecord.ts`. The builder save keeps the stored copy (`app/builder/page.tsx`). Returns `safety` in the analyze reply.
- Read by: the three analyze routes. In the browser, `ensureSafetyChecked` (`clientSafetyCheck.ts`) is the one helper every analysis request runs first (one retry, `failed` never clear); `safetyConcernFromAnalysis` shows a concern the route found when the browser check failed. Checked by `test:analysis-safety` and `test:safety-coverage`.

**`src/lib/security/aiRateLimit.ts`, `aiRouteGuard.ts`, `intakeGuidanceGate.ts`**: these are the limits and the confirmation gate described above. They are read by the API routes listed in flow points 8–9.

**`src/lib/security/aiSpendLimit.ts`** (and `app/_components/AiLimitNotice.tsx`): the one daily spending limit in front of every model call, flow point 8a. Read by `openaiClient.ts` only; the notice is in `app/layout.tsx`.

**`app/api/case/strategy/route.ts` and `app/_components/StrategyPanel.tsx`**
- Owns: the "every seat" strategy panel. It sits behind `strategyEnabled` and is mounted from `IntelligenceOverviewPanel.tsx:445`, which passes the case id.
- Reads: for a saved case, the owned case through `readCaseRecord` (`loadCase`): the story (`userStory`), the side from the case file (`record.side`, then `retrievalSideOf`), and `caseFactsText` (stage, exact step, dates, amount, kind of claim). With no saved case, `story`, `courtPath` and `side` from the request body.

**`app/api/cases/chat/route.ts`**: stores the chat history. It sends nothing to a model.

### Facts the chat uses

| Fact | Law lookup (`/api/assistant/law`) | Rule reply (`/api/guided-assistant`) | Client (`CourtAssistantChat`) |
|---|---|---|---|
| Side | `record.side` (the case file's side) inside `caseFactsText`, plus the request's `side`, which comes from the client's `sideOf(situation)` | own copy: whatever `conversationIntelligence` reads from the text and memory (unsure) | `sideOf(useSituation())` (`:825`), falling back to `record.yourRole`/`record.role`, renamed "defendant"/"plaintiff" (`:939`) |
| Stage | `record.position.confirmedStage` plus the exact step title (`stepId`, else `startStepId` → `findStage`) | broad word only: `readCasePosition().confirmedStage ?? intake.caseStage` (`route.ts:136`) | `proceduralStage` prop = model's `analysis.intelligence.proceduralPosture.stage` → `caseData.caseStage` → `existingCaseStage` (`page.tsx:2771`) |
| Claim kind | `record.claimTypeId` named through `CLAIM_TYPES` in `caseFactsText` ("Kind of claim", confirmed only) | own copy: courtArea/legal domain picked up from keywords (`conversationIntelligenceEngine.ts`) | `conversationFocus.courtArea` from the reply |
| Amount | `recordedAmountOf(intake)` through `record.amount` | not used (unsure) | own copy: `extractClaimAmount(message text)` (`:232`, `:843`, `:1053`) |
| Dates | `record.dates` (confirmed dates win over guided ones), labelled by `allDateQuestions` | not used | not used |
| Labels (step title, date question) | `findStage(id).title`, `allDateQuestions().question` | `assistantText` library keys | built-in English strings |
| City/province | `record.city` | own copy: `memory.caseData.intake.extra.yourCity` (`orchestrator.ts:445-447`); jurisdiction hard-coded "Ontario" (`route.ts:135`) | own copy: `knownLocation()` (`:56`) |

### Bypasses

- **B2: the broad stage word instead of the exact step.** The guided-assistant route passes only `confirmedStage ?? intake.caseStage`, for example "conference" (`app/api/guided-assistant/route.ts:136`). It never passes `position.stepId`. The orchestrator then lowers it to a `CaseStage` enum (`guidedAssistantOrchestrator.ts:351-361, 449-466`) and can override it with a stage guessed from the message text (`:492-496`, `conversationFocus.proceduralStage`).
- **B3: the client sends a model-guessed stage.** `proceduralStage` comes from model output first (`app/builder/page.tsx:2771`) and is sent as `courtContext.stage` (`CourtAssistantChat.tsx:992`). The server ignores it today (`route.ts:131-135`). It is dead input, and it would become a bypass if anyone started reading it.
- **B4: side comes from the client.** The law route takes `side` from the request (`route.ts:158`). The client fills it from `sideOf(situation)` or from `record.yourRole`/`record.role`, and renames it "defendant"/"plaintiff" for every court, Family too, a third word for the side (`CourtAssistantChat.tsx:939`), not from `readCaseRecord().side`. `caseData` at `page.tsx:2772` has no top-level `yourRole`/`role`/`facts`, so the fallback and the client `story` (`:942`) are always empty (unsure; inferred from the prop shape).
- **B5: amount and court routing from chat text.** `extractClaimAmount` reads a dollar figure from the latest message (`CourtAssistantChat.tsx:232, 843`). `buildCourtPathGuidance` then compares it with the $50,000 limit and shows "proceed through a Superior Court of Justice civil action" (`:436-442`). The recorded amount (`recordedAmountOf`) is not used. This is a client-side legal statement with no source attached (unsure whether a citation is added nearby).
- **B6: location.** `knownLocation()` (`CourtAssistantChat.tsx:56-72`) and the orchestrator's `yourCity` path (`guidedAssistantOrchestrator.ts:445-447`) read raw intake keys instead of `record.city`. The route passes `caseData: intake` (`route.ts:132`), so the orchestrator's `["caseData","intake",...]` paths never match (unsure; inferred).

## Keeping this map current

- **A pull request that changes a shared piece updates this map** (CLAUDE.md s. 8): the
  written part by hand, the generated part with `npm run docs:site-map`. A shared piece is
  one listed in "Who reads what"; adding one means adding it to `SHARED` in
  `scripts/docs/generateSiteMapGraph.ts`.
- **A bypass that is fixed is deleted from its "Bypasses" list** in the same pull request. A
  new screen gets a row in "Where each screen gets each fact".
- **The case file guard** (`npm run test:case-file-guard`, in CI): no code outside
  `src/lib/case-system/caseFile/` may keep its own copy of a case fact or read one from another
  store. Every place the 29 Oct fact inventory found is on `scripts/verification/caseFileGuardAllowed.json`
  with its inventory row; a new copy fails, a stale entry fails, and the list may only shrink
  (compared with origin/main's copy). Moving a fact into the case file means deleting its entries.
- `npm run test:site-map` (in CI) fails when the generated part no longer matches the imports.
  It cannot check the written part; the reviewer check below does.
- **Reviewer check.** Before a pull request that changes a shared piece is called ready, a fresh
  session that did not write it asks, for each fact (side, stage, claim kind, amount, dates,
  words), "where is this shown, and from which shared piece?", answers from this map, and
  checks each answer against a code search. Differences go in the pull request description.

## Who reads what (generated)

<!-- generated:who-reads-what:start (npm run docs:site-map; do not edit by hand) -->

Generated from the imports in app/, src/, scripts/ and tests/. "Reads" lists the repo modules it imports (shared pieces in bold); "Read by" lists what imports it (screens and routes in app/, modules in src/); "Checked by" lists the suites and browser tests that import it.

### Screens: which shared piece each imports, per fact

The columns mean *imports*, not *shows*: a module can be imported for another reason, and a screen can get a fact through props or its own copy. Where each screen actually gets each fact is the written table "Where each screen gets each fact" above; this table is for checking it against the code.

| Screen file | Side | Stage | Claim kind | Amount | Dates | Words |
|---|---|---|---|---|---|---|
| app/_components/AskedField.tsx | caseFile | — | — | — | dates | — |
| app/_components/CaseUnderstandingCard.tsx | caseFile | — | — | — | — | — |
| app/_components/ChangeAnswer.tsx | caseFile | — | — | — | dates | — |
| app/_components/HomeLocationGate.tsx | situation, caseFile | — | — | — | — | — |
| app/_components/IntakeRecovery.tsx | situation, caseFile | — | — | — | — | intakeReview |
| app/_components/IntakeReviewPanel.tsx | situation, caseFile | casePosition | — | — | dates, casePosition | rawKeys, intakeReview |
| app/_components/NextStepPractical.tsx | — | — | — | — | dates | — |
| app/_components/NotAnsweredYet.tsx | caseFile | — | — | — | — | — |
| app/_components/NotSavedYet.tsx | caseFile | — | — | — | — | rawKeys |
| app/_components/PartiesStep.tsx | caseFile | — | — | — | — | — |
| app/_components/ReviewNeededNotice.tsx | — | — | — | — | — | intakeReview |
| app/_components/SituationQuestions.tsx | situation, caseFile | — | — | — | dates | — |
| app/_components/WhatComesNext.tsx | — | stageMap, stageSequence | — | — | — | — |
| app/builder/_components/CivilIntake.tsx | situation, caseFile | builderTypes | — | recordedAmount | dates | — |
| app/builder/_components/CourtAssistantChat.tsx | situation, caseFile | — | — | — | — | intakeReview |
| app/builder/_components/EventCandidateSurface.tsx | — | casePosition | — | — | casePosition | — |
| app/builder/_components/FamilyIntake.tsx | situation, caseFile | builderTypes | — | — | dates | — |
| app/builder/_components/FamilyStatusTriage.tsx | situation, caseFile | — | — | — | — | intakeReview |
| app/builder/_components/GuidedFormChat.tsx | caseFile | — | — | — | dates | — |
| app/builder/_components/IntelligenceOverviewPanel.tsx | caseFile | builderTypes | claimKind, claimTypes | recordedAmount | dates | rawKeys, intakeReview |
| app/builder/_components/SourcedQuestions.tsx | caseFile | — | — | — | — | intakeReview |
| app/builder/_components/StageAnswerPanel.tsx | caseFile | stageMap, casePosition | — | recordedAmount, amountNotes | dates, casePosition, holidays | — |
| app/builder/_components/StageConfirmation.tsx | — | stageMap, builderTypes | — | — | — | — |
| app/builder/_flow/CaseQuestions.tsx | situation | — | — | — | — | intakeReview |
| app/builder/_flow/CaseTogether.tsx | caseFile | — | — | — | — | intakeReview |
| app/builder/_flow/ResultsBlocks.tsx | — | — | — | — | dates | — |
| app/builder/page.tsx | situation, caseFile, caseRecord | stageMap, casePosition, builderTypes | — | amountNotes | casePosition, caseRecord | intakeReview |
| app/cases/[id]/case-file/page.tsx | caseFile, caseRecord | stageMap, caseStep, builderTypes | — | — | dates, caseRecord | — |
| app/cases/[id]/drafts/page.tsx | — | builderTypes | — | — | — | — |
| app/cases/[id]/forms/page.tsx | situation | caseStep | — | — | — | — |
| app/cases/[id]/layout.tsx | situation, caseFile, caseRecord | caseStep, casePosition, builderTypes | — | — | casePosition, caseRecord | intakeReview |
| app/cases/[id]/page.tsx | situation, caseFile | stageMap, caseStep, casePosition, builderTypes | — | — | casePosition | — |
| app/cases/[id]/timeline/page.tsx | situation, caseRecord | stageMap, casePosition | — | — | casePosition, holidays, caseRecord | — |
| app/cases/_components/CaseFilePanel.tsx | caseFile | stageMap | — | — | dates | rawKeys |
| app/cases/_components/CaseHomeContext.tsx | caseFile, caseRecord | casePosition | — | — | casePosition, caseRecord | — |
| app/cases/_components/CaseTimeline.tsx | — | builderTypes | — | — | — | — |
| app/dashboard/page.tsx | — | stageMap, caseStep, casePosition, builderTypes | — | — | casePosition | intakeReview |
| app/forms/FormsWorkspace.tsx | situation, caseFile | — | — | — | — | intakeReview |

### src/lib/case-system/situation/situation.ts

The situation record: side, where the case is, papers, day served, stage picked.

- Reads (6): src/lib/case-system/caseFile/factRegistry.ts, **src/lib/case-system/dates.ts**, src/lib/case-system/situation/firstPageForms.ts, src/lib/case-system/situation/firstPageTops.json, **src/lib/case-system/stage-map/stageMap.ts**, **src/lib/case-system/stage-map/stageSequence.ts**
- Read by (30): app/_components/HomeLocationGate.tsx, app/_components/IntakeRecovery.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/SituationQuestions.tsx, app/api/cases/form-applicability/route.ts, app/api/cases/position/route.ts, app/api/intake/guided-turn/route.ts, app/builder/_components/CivilIntake.tsx, app/builder/_components/CourtAssistantChat.tsx, app/builder/_components/FamilyIntake.tsx, app/builder/_components/FamilyStatusTriage.tsx, app/builder/_components/positionSave.ts, app/builder/_components/stageFromAnswers.ts, app/builder/_flow/CaseQuestions.tsx, app/builder/page.tsx, app/cases/[id]/forms/page.tsx, app/cases/[id]/layout.tsx, app/cases/[id]/page.tsx, app/cases/[id]/timeline/page.tsx, app/forms/FormsWorkspace.tsx, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/side.ts, src/lib/case-system/caseFile/situationHeld.ts, **src/lib/case-system/casePosition.ts**, **src/lib/case-system/caseRecord.ts**, **src/lib/case-system/caseStep.ts**, **src/lib/case-system/intakeReview.ts**, **src/lib/case-system/sideChange.ts**, **src/lib/case-system/storyBasis.ts**, src/lib/case-system/understanding/understandRequest.ts
- Checked by (14): scripts/verification/verifyBothSidesEveryKind.ts, scripts/verification/verifyCaseFile.ts, scripts/verification/verifyCaseWords.ts, scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyConferenceStages.ts, scripts/verification/verifyFactRegistry.ts, scripts/verification/verifyOwnAnswers.ts, scripts/verification/verifySideChange.ts, scripts/verification/verifySideOneOwner.ts, scripts/verification/verifySituation.ts, scripts/verification/verifyUnderstandRequest.ts, scripts/verification/verifyUnsureNeverSaved.ts, tests/browser/address-opens-chosen-case.spec.ts, tests/browser/situation.spec.ts

### src/lib/case-system/intakeStory.ts

The one copy of the story and the location.

- Reads (1): src/lib/case-system/intakeCheckpoint.ts
- Read by (11): app/_components/HomeLocationGate.tsx, app/_components/IntakeRecovery.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/PartiesStep.tsx, app/api/case/read/route.ts, app/api/cases/events/route.ts, app/builder/page.tsx, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/guestCarry.ts, **src/lib/case-system/intakeReview.ts**, **src/lib/case-system/storyBasis.ts**
- Checked by (3): scripts/verification/verifyIntakeReview.ts, scripts/verification/verifyWholeFormRecord.ts, tests/browser/matrix/matrixJourney.ts

### src/lib/case-system/storyBasis.ts

Which version of the story each answer was given for.

- Reads (7): **src/lib/case-system/canonicalJson.ts**, src/lib/case-system/caseFile/unsureAnswer.ts, src/lib/case-system/intake/questionBank.ts, src/lib/case-system/intakeCheckpoint.ts, **src/lib/case-system/intakeStory.ts**, **src/lib/case-system/sentences.ts**, **src/lib/case-system/situation/situation.ts**
- Read by (7): app/_components/IntakeRecovery.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/StoryChangedNotice.tsx, app/builder/page.tsx, **src/lib/case-system/caseFile/caseFile.ts**, **src/lib/case-system/intakeReview.ts**, **src/lib/case-system/sideChange.ts**
- Checked by (7): scripts/verification/verifyNotSureNeverAsked.ts, scripts/verification/verifyOldShapeCases.ts, scripts/verification/verifyRestartKeepsAnswers.ts, scripts/verification/verifyReviewFollowUps.ts, scripts/verification/verifyStoryBasis.ts, scripts/verification/verifyStoryDataRegistry.ts, scripts/verification/verifyWholeFormRecord.ts

### src/lib/case-system/sideChange.ts

Setting aside the old side's answers when the side changes.

- Reads (6): app/builder/_components/proposalCard.ts, **src/lib/case-system/caseFile/factsOfQuestion.ts**, src/lib/case-system/intake/questionBank.ts, src/lib/case-system/intakeCheckpoint.ts, **src/lib/case-system/situation/situation.ts**, **src/lib/case-system/storyBasis.ts**
- Read by (1): app/_components/IntakeRecovery.tsx
- Checked by (2): scripts/verification/verifyOwnAnswers.ts, scripts/verification/verifySideChange.ts

### src/lib/case-system/caseFile/caseFile.ts

The case file: one slot per fact, and nextQuestion, the one rule for asking.

- Reads (21): src/lib/case-system/caseFile/answeredElsewhere.ts, src/lib/case-system/caseFile/factStatus.ts, src/lib/case-system/caseFile/factTypes.ts, **src/lib/case-system/caseFile/factsOfQuestion.ts**, src/lib/case-system/caseFile/oldParties.ts, src/lib/case-system/caseFile/side.ts, src/lib/case-system/caseFile/slotFacts.ts, src/lib/case-system/caseFile/unsureAnswer.ts, **src/lib/case-system/dates.ts**, src/lib/case-system/deadlines/serviceEffectiveDate.ts, **src/lib/case-system/format/recordedAmount.ts**, **src/lib/case-system/intake/claimKind.ts**, src/lib/case-system/intake/claimTypes.ts, src/lib/case-system/intake/questionBank.ts, src/lib/case-system/intake/roleView.ts, src/lib/case-system/intakeCheckpoint.ts, **src/lib/case-system/intakeStory.ts**, **src/lib/case-system/parties/parties.ts**, src/lib/case-system/personWords.ts, **src/lib/case-system/situation/situation.ts**, **src/lib/case-system/storyBasis.ts**
- Read by (84): app/_components/AskedField.tsx, app/_components/CaseUnderstandingCard.tsx, app/_components/ChangeAnswer.tsx, app/_components/HomeLocationGate.tsx, app/_components/IntakeRecovery.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/NotAnsweredYet.tsx, app/_components/NotSavedYet.tsx, app/_components/PartiesStep.tsx, app/_components/SituationQuestions.tsx, app/_components/caseWrite.ts, app/api/cases/position/route.ts, app/api/generate-form/route.ts, app/builder/_components/CivilIntake.tsx, app/builder/_components/CourtAssistantChat.tsx, app/builder/_components/FamilyIntake.tsx, app/builder/_components/FamilyStatusTriage.tsx, app/builder/_components/GuidedFormChat.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx, app/builder/_components/SourcedQuestions.tsx, app/builder/_components/StageAnswerPanel.tsx, **app/builder/_components/guidedFields.ts**, app/builder/_flow/CaseTogether.tsx, app/builder/_flow/useFlowRecord.ts, app/builder/page.tsx, app/cases/[id]/case-file/page.tsx, app/cases/[id]/layout.tsx, app/cases/[id]/page.tsx, app/cases/_components/CaseFilePanel.tsx, app/cases/_components/CaseHomeContext.tsx, app/forms/FormsWorkspace.tsx, src/lib/case-system/applicability/catalogueConditions.ts, src/lib/case-system/applicability/itemApplies.ts, src/lib/case-system/caseFile/aiCaseContext.ts, src/lib/case-system/caseFile/boxFollow.ts, **src/lib/case-system/caseFile/caseFileOfMaster.ts**, src/lib/case-system/caseFile/chatTurnFacts.ts, src/lib/case-system/caseFile/courtCity.ts, src/lib/case-system/caseFile/factQuestions.ts, **src/lib/case-system/caseFile/factRecord.ts**, src/lib/case-system/caseFile/factSave.ts, src/lib/case-system/caseFile/factStatus.ts, src/lib/case-system/caseFile/flowAnswers.ts, src/lib/case-system/caseFile/heldAnswer.ts, src/lib/case-system/caseFile/missingFacts.ts, src/lib/case-system/caseFile/offerChoice.ts, src/lib/case-system/caseFile/pendingFacts.ts, src/lib/case-system/caseFile/situationHeld.ts, src/lib/case-system/caseFile/stageHeld.ts, src/lib/case-system/caseFile/stepDeadlines.ts, **src/lib/case-system/caseFile/storyLines.ts**, src/lib/case-system/caseFile/tabWrite.ts, src/lib/case-system/caseFile/triageFromCaseFile.ts, **src/lib/case-system/caseRecord.ts**, src/lib/case-system/caseReview/caseReview.ts, **src/lib/case-system/caseStep.ts**, src/lib/case-system/claimDraftEngine.ts, **src/lib/case-system/copy/rawKeys.ts**, src/lib/case-system/drafts/draftFreshness.ts, src/lib/case-system/drafts/recordDrafts.ts, src/lib/case-system/drafts/startingDocumentDraft.ts, src/lib/case-system/family/marriedOnly.ts, src/lib/case-system/family/statusTriage.ts, src/lib/case-system/flow/elementMapForKind.ts, src/lib/case-system/flow/flowCaseFile.ts, src/lib/case-system/flow/reviewLines.ts, src/lib/case-system/flow/storyAnswers.ts, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/flow/understoodLines.ts, src/lib/case-system/forms/formContext.ts, src/lib/case-system/forms/formMap.ts, src/lib/case-system/forms/maps/familyForm13_1.ts, src/lib/case-system/forms/maps/form10A.ts, src/lib/case-system/forms/maps/form9A.ts, **src/lib/case-system/guided-assistant/answeredInStory.ts**, src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts, src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts, src/lib/case-system/intake/asker.ts, src/lib/case-system/intake/orchestrateIntakeTurn.ts, src/lib/case-system/intake/selectQuestions.ts, **src/lib/case-system/intakeReview.ts**, src/lib/case-system/results/ownClaimStep.ts, src/lib/case-system/results/scResults.ts, src/lib/security/requestNames.ts
- Checked by (93): scripts/verification/fixtures/guidedIntakeToSmallClaimsInput.ts, scripts/verification/verifyAgreementTerms.ts, scripts/verification/verifyAnalysisInputFromRecord.ts, scripts/verification/verifyAnswerCoverage.ts, scripts/verification/verifyBothSidesEveryKind.ts, scripts/verification/verifyBoxFollowsOtherTab.ts, scripts/verification/verifyCaseFile.ts, scripts/verification/verifyCatalogueConditions.ts, scripts/verification/verifyChangePath.ts, scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyChatAsksByFact.ts, scripts/verification/verifyChatKeepsHeld.ts, scripts/verification/verifyChatPlainWords.ts, scripts/verification/verifyChatUsesRecord.ts, scripts/verification/verifyChildSupportIntake.ts, scripts/verification/verifyChrome29octSafety.ts, scripts/verification/verifyChrome545Round.ts, scripts/verification/verifyChromePass2.ts, scripts/verification/verifyClaimKindOneValue.ts, scripts/verification/verifyClearedUnrecorded.ts, scripts/verification/verifyConferenceStages.ts, scripts/verification/verifyConfirmedFactChange.ts, scripts/verification/verifyDeadlineDateKeepsWhen.ts, scripts/verification/verifyDeadlinesEveryKind.ts, scripts/verification/verifyDefendantView.ts, scripts/verification/verifyFactCoexistence.ts, scripts/verification/verifyFactMatrix.ts, scripts/verification/verifyFactPlaces.ts, scripts/verification/verifyFactRails.ts, scripts/verification/verifyFactStatus.ts, scripts/verification/verifyFactTypes.ts, scripts/verification/verifyFamilyTriageDates.ts, scripts/verification/verifyFlowFailures.ts, scripts/verification/verifyFormsFromCaseFile.ts, scripts/verification/verifyFormsInvariants.ts, scripts/verification/verifyGroundedAnalysis.ts, scripts/verification/verifyHomeAnswersHeld.ts, scripts/verification/verifyHomeAsksUnstated.ts, scripts/verification/verifyInFlightEditKept.ts, scripts/verification/verifyLawAdvice.ts, scripts/verification/verifyMarriedOnlyTopics.ts, scripts/verification/verifyMilestoneAskOnce.ts, scripts/verification/verifyNewestAnswerWins.ts, scripts/verification/verifyNewestOnEveryScreen.ts, scripts/verification/verifyNoPageHeldAnswers.ts, scripts/verification/verifyNotMarriedEverywhere.ts, scripts/verification/verifyNotSureGoalReview.ts, scripts/verification/verifyNotSureNeverAsked.ts, scripts/verification/verifyOfferChoices.ts, scripts/verification/verifyOffersOneSource.ts, scripts/verification/verifyOldShapeCases.ts, scripts/verification/verifyOneAsker.ts, scripts/verification/verifyOneStoryReader.ts, scripts/verification/verifyOneWriter.ts, scripts/verification/verifyOwnAnswers.ts, scripts/verification/verifyPartiesRecord.ts, scripts/verification/verifyPass3AskedTwice.ts, scripts/verification/verifyQuestionMeanings.ts, scripts/verification/verifyReadingStated.ts, scripts/verification/verifyRemovedNotRefilled.ts, scripts/verification/verifyResearchCaseContext.ts, scripts/verification/verifyRespondingSide.ts, scripts/verification/verifyRestartKeepsAnswers.ts, scripts/verification/verifyReviewWriter.ts, scripts/verification/verifyScAsker.ts, scripts/verification/verifyScFlowCore.ts, scripts/verification/verifyScOneAsker.ts, scripts/verification/verifyScResults.ts, scripts/verification/verifyScResultsEveryKind.ts, scripts/verification/verifyServerOrder.ts, scripts/verification/verifyServerParties.ts, scripts/verification/verifySideChange.ts, scripts/verification/verifySideOneOwner.ts, scripts/verification/verifySideWording.ts, scripts/verification/verifySituation.ts, scripts/verification/verifyStaleCopies.ts, scripts/verification/verifyStoryBasis.ts, scripts/verification/verifyStoryDateNeverReplaces.ts, scripts/verification/verifyStoryFact.ts, scripts/verification/verifyStoryFacts.ts, scripts/verification/verifyStoryOtherParty.ts, scripts/verification/verifyStoryOtherPartyRelations.ts, scripts/verification/verifyStoryOwnSentences.ts, scripts/verification/verifyUiFaults.ts, scripts/verification/verifyUnderstoodOtherParty.ts, scripts/verification/verifyUnderstoodStable.ts, scripts/verification/verifyUnsureNeverSaved.ts, scripts/verification/verifyWantsFollowAmount.ts, scripts/verification/verifyWholeFormRecord.ts, tests/browser/chrome-541-2nov.spec.ts, tests/browser/harness/askOnce.ts, tests/browser/matrix/matrixJourney.ts, tests/browser/not-sure-never-asked.spec.ts

### src/lib/case-system/caseFile/caseFileOfMaster.ts

The case file of a saved case (its checkpoint and saved position), for readers that have only master_result.

- Reads (2): **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/intakeCheckpoint.ts
- Read by (16): app/_components/IntakeRecovery.tsx, app/_components/offerChoiceSave.ts, app/api/generate-form/route.ts, app/api/workspace/exhibit-book/route.ts, app/builder/page.tsx, app/cases/[id]/case-file/page.tsx, app/cases/[id]/drafts/page.tsx, app/cases/[id]/forms/page.tsx, app/cases/[id]/layout.tsx, app/cases/_components/CaseHomeContext.tsx, src/lib/case-system/caseFile/factSave.ts, **src/lib/case-system/caseRecord.ts**, src/lib/case-system/caseReview/caseReview.ts, src/lib/case-system/drafts/draftFreshness.ts, src/lib/case-system/forms/applicabilitySuggestions.ts, src/lib/case-system/parties/partiesHeld.ts
- Checked by (10): scripts/verification/verifyCaseFile.ts, scripts/verification/verifyChangePath.ts, scripts/verification/verifyClaimKindOneValue.ts, scripts/verification/verifyDeadlineDateKeepsWhen.ts, scripts/verification/verifyFactCoexistence.ts, scripts/verification/verifyQuestionMeanings.ts, scripts/verification/verifyRespondingSide.ts, scripts/verification/verifyScFlowCore.ts, scripts/verification/verifySideOneOwner.ts, scripts/verification/verifyWantsFollowAmount.ts

### src/lib/case-system/caseFile/factsOfQuestion.ts

Which fact each question asks for.

- Reads (0): nothing in the repo
- Read by (21): app/builder/_components/StageAnswerPanel.tsx, app/builder/_components/proposalCard.ts, app/builder/_flow/CaseQuestions.tsx, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factMeanings.ts, src/lib/case-system/caseFile/factPlaces.ts, src/lib/case-system/caseFile/factQuestions.ts, **src/lib/case-system/caseFile/factRecord.ts**, src/lib/case-system/caseFile/factRegistry.ts, src/lib/case-system/caseFile/factStatus.ts, src/lib/case-system/caseFile/factTypes.ts, **src/lib/case-system/caseFile/fieldFacts.ts**, src/lib/case-system/caseFile/heldAnswer.ts, src/lib/case-system/caseFile/missingFacts.ts, src/lib/case-system/caseFile/offerChoice.ts, src/lib/case-system/caseFile/readingStated.ts, src/lib/case-system/flow/storyAnswers.ts, src/lib/case-system/intake/statedProposals.ts, src/lib/case-system/intake/storyAnswerProposals.ts, src/lib/case-system/intelligence/groundedCognition.ts, **src/lib/case-system/sideChange.ts**
- Checked by (17): scripts/verification/verifyAgreementTerms.ts, scripts/verification/verifyChatAsksByFact.ts, scripts/verification/verifyChromePass2.ts, scripts/verification/verifyEveryQuestionHasFact.ts, scripts/verification/verifyFactPlaces.ts, scripts/verification/verifyFactRails.ts, scripts/verification/verifyFactRegistry.ts, scripts/verification/verifyFactTypes.ts, scripts/verification/verifyHomeAnswersHeld.ts, scripts/verification/verifyHomeAsksUnstated.ts, scripts/verification/verifyOneStoryReader.ts, scripts/verification/verifyOwnAnswers.ts, scripts/verification/verifyQuestionMeanings.ts, scripts/verification/verifyScFlowCore.ts, tests/browser/harness/askOnce.ts, tests/browser/harness/chatQuestionFacts.ts, tests/browser/harness/intakeReview.ts

### src/lib/case-system/caseFile/factRecord.ts

The fact record (caseFile.facts) and the server's order of saves: seq and at set on the server, per-fact two-tab conflicts (case core G0).

- Reads (6): **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factTypes.ts, **src/lib/case-system/caseFile/factsOfQuestion.ts**, src/lib/case-system/caseFile/slotFacts.ts, src/lib/case-system/caseTitle.ts, src/lib/case-system/intakeCheckpoint.ts
- Read by (8): app/_components/caseWrite.ts, app/api/cases/facts/route.ts, app/builder/_components/positionSave.ts, src/lib/case-system/caseFile/factSave.ts, **src/lib/case-system/caseFile/fieldFacts.ts**, src/lib/case-system/caseFile/offerChoice.ts, src/lib/case-system/caseFile/pendingFacts.ts, src/lib/case-system/caseFile/tabWrite.ts
- Checked by (16): scripts/verification/verifyChrome545Round.ts, scripts/verification/verifyConfirmedFactChange.ts, scripts/verification/verifyDeadlineDateKeepsWhen.ts, scripts/verification/verifyEveryQuestionHasFact.ts, scripts/verification/verifyFactCoexistence.ts, scripts/verification/verifyFactRails.ts, scripts/verification/verifyFactTypes.ts, scripts/verification/verifyFlowFailures.ts, scripts/verification/verifyInFlightEditKept.ts, scripts/verification/verifyOneAsker.ts, scripts/verification/verifyOneWriter.ts, scripts/verification/verifyQuestionMeanings.ts, scripts/verification/verifyReviewWriter.ts, scripts/verification/verifyWholeFormRecord.ts, tests/browser/harness/askOnce.ts, tests/browser/harness/syntheticIntakeAccount.ts

### src/lib/case-system/caseFile/fieldFacts.ts

The one field-to-fact table: which fact each (section, field) a save point writes holds, from factsOfQuestion (case core G0).

- Reads (2): **src/lib/case-system/caseFile/factRecord.ts**, **src/lib/case-system/caseFile/factsOfQuestion.ts**
- Read by (5): app/_components/caseWrite.ts, app/_components/useCaseField.ts, src/lib/case-system/caseFile/boxFollow.ts, src/lib/case-system/caseFile/factSave.ts, src/lib/case-system/caseFile/tabWrite.ts
- Checked by (4): scripts/verification/verifyEveryQuestionHasFact.ts, scripts/verification/verifyFactRails.ts, scripts/verification/verifyReviewWriter.ts, scripts/verification/verifyUnderstoodOtherParty.ts

### src/lib/case-system/caseFile/storyLines.ts

What the story says that no answer holds yet, for "What we have so far".

- Reads (13): **app/builder/_components/storyAnswers.ts**, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factStatus.ts, src/lib/case-system/caseFile/flowAnswers.ts, **src/lib/case-system/caseFile/storyFacts.ts**, **src/lib/case-system/claimAmount.ts**, src/lib/case-system/copy/flowCopy.ts, src/lib/case-system/flow/oncePerScreen.ts, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/intake/claimTypes.ts, src/lib/case-system/intake/dangerWords.ts, **src/lib/case-system/parties/parties.ts**, **src/lib/case-system/sentences.ts**
- Read by (2): app/cases/_components/CaseFilePanel.tsx, app/cases/_components/CaseHomeContext.tsx
- Checked by (10): scripts/verification/verifyCaseFile.ts, scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyChrome29octSafety.ts, scripts/verification/verifyFactMatrix.ts, scripts/verification/verifyRemovedNotRefilled.ts, scripts/verification/verifyScFlowCore.ts, scripts/verification/verifyStaleCopies.ts, scripts/verification/verifyStoryFacts.ts, scripts/verification/verifyStoryOtherParty.ts, scripts/verification/verifyStoryOtherPartyRelations.ts

### src/lib/case-system/caseFile/storyOffers.ts

The one offer reader: the amount and the other party the story reading showed, when the story writes them, else the story's own.

- Reads (7): **app/builder/_components/storyAnswers.ts**, src/lib/case-system/caseFile/factTypes.ts, **src/lib/case-system/caseFile/storyFacts.ts**, src/lib/case-system/caseFile/understoodOtherParty.ts, **src/lib/case-system/claimAmount.ts**, **src/lib/case-system/format/recordedAmount.ts**, **src/lib/case-system/sentences.ts**
- Read by (11): app/_components/HomeLocationGate.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/PartiesStep.tsx, app/builder/_components/StageAnswerPanel.tsx, app/builder/_flow/CaseQuestions.tsx, src/lib/case-system/caseFile/factQuestions.ts, src/lib/case-system/caseFile/storyReader.ts, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/intake/orchestrateIntakeTurn.ts, src/lib/case-system/intake/statedProposals.ts, **src/lib/case-system/intakeReview.ts**
- Checked by (5): scripts/verification/verifyCaseUnderstanding.ts, scripts/verification/verifyFactTypes.ts, scripts/verification/verifyOffersOneSource.ts, scripts/verification/verifyPass3AskedTwice.ts, scripts/verification/verifyScFlowCore.ts

### src/lib/case-system/parties/parties.ts

The parties record: names (partyNames), each court's side words (sideWordsOf), what is still to ask, the story's party offers.

- Reads (3): src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/sideWords.ts, **src/lib/case-system/sentences.ts**
- Read by (33): app/_components/FilledForm7A.tsx, app/_components/PartiesStep.tsx, app/_components/caseWrite.ts, app/api/cases/facts/route.ts, app/api/workspace/exhibit-book/route.ts, app/builder/_components/IntelligenceOverviewPanel.tsx, app/builder/_components/StageAnswerPanel.tsx, app/builder/_flow/CaseTogether.tsx, app/builder/page.tsx, app/cases/[id]/case-file/page.tsx, app/cases/[id]/drafts/page.tsx, app/cases/[id]/layout.tsx, app/cases/_components/CaseFilePanel.tsx, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factSave.ts, src/lib/case-system/caseFile/oldParties.ts, **src/lib/case-system/caseFile/storyLines.ts**, **src/lib/case-system/caseRecord.ts**, src/lib/case-system/caseTitle.ts, src/lib/case-system/drafts/recordDrafts.ts, src/lib/case-system/drafts/respondingDocumentDraft.ts, src/lib/case-system/forms/familyPartyBoxes.ts, src/lib/case-system/forms/formContext.ts, src/lib/case-system/forms/formMap.ts, src/lib/case-system/forms/maps/familyForm10.ts, src/lib/case-system/forms/maps/familyForm13.ts, src/lib/case-system/forms/maps/familyForm13_1.ts, src/lib/case-system/forms/maps/form1A.ts, src/lib/case-system/forms/maps/form8A.ts, src/lib/case-system/forms/maps/form9A.ts, src/lib/case-system/forms/partyBoxes.ts, src/lib/case-system/parties/partiesHeld.ts, src/lib/security/requestNames.ts
- Checked by (19): scripts/verification/verifyChromePass2.ts, scripts/verification/verifyDraftsFromRecord.ts, scripts/verification/verifyFactMatrix.ts, scripts/verification/verifyFactTypes.ts, scripts/verification/verifyFormMaps.ts, scripts/verification/verifyFormMapsMore.ts, scripts/verification/verifyFormsInvariants.ts, scripts/verification/verifyOffersOneSource.ts, scripts/verification/verifyOldShapeCases.ts, scripts/verification/verifyOneAsker.ts, scripts/verification/verifyPartiesNeverToAi.ts, scripts/verification/verifyPartiesRecord.ts, scripts/verification/verifyPartiesWordsPerCourt.ts, scripts/verification/verifyPass3AskedTwice.ts, scripts/verification/verifyScFlowCore.ts, scripts/verification/verifyServerParties.ts, scripts/verification/verifyStaleCopies.ts, scripts/verification/verifyUiFaults.ts, tests/browser/harness/syntheticIntakeAccount.ts

### app/_components/FilledForm.tsx

The one place a filled official form is offered: its download, its button words, its box list.

- Reads (6): app/_components/IntakeRecovery.tsx, app/_components/Working.tsx, src/lib/case-system/copy/flowCopy.ts, src/lib/case-system/forms/formMap.ts, **src/lib/case-workspace/fileFetch.ts**, src/lib/supabase/client.ts
- Read by (3): app/_components/FilledForm7A.tsx, app/builder/_flow/CaseTogether.tsx, app/forms/FormsWorkspace.tsx
- Checked by (0): no suite imports it directly

### src/lib/case-system/caseFile/storyFacts.ts

Each fact the story gives, in plain words with its sentence: the other side, losses, injury, evidence, last payment.

- Reads (2): **src/lib/case-system/dates.ts**, **src/lib/case-system/sentences.ts**
- Read by (6): **src/lib/case-system/caseFile/storyLines.ts**, **src/lib/case-system/caseFile/storyOffers.ts**, src/lib/case-system/caseFile/storyReader.ts, src/lib/case-system/caseFile/understoodOtherParty.ts, **src/lib/case-system/intakeReview.ts**, src/lib/security/requestNames.ts
- Checked by (6): scripts/verification/verifyChromePass2.ts, scripts/verification/verifyStaleCopies.ts, scripts/verification/verifyStoryFacts.ts, scripts/verification/verifyStoryOtherParty.ts, scripts/verification/verifyStoryOtherPartyRelations.ts, scripts/verification/verifyUiFaults.ts

### src/lib/case-system/copy/caseWords.ts

The stage, the side and the papers in words, never codes.

- Reads (4): app/builder/_components/builderTypes.ts, src/lib/case-system/caseFile/side.ts, src/lib/case-system/caseFile/sideWords.ts, **src/lib/case-system/copy/rawKeys.ts**
- Read by (1): app/builder/_components/IntelligenceOverviewPanel.tsx
- Checked by (1): scripts/verification/verifyCaseWords.ts

### src/lib/case-system/intelligence/answeredQuestions.ts

Which generic questions the recorded papers and the stage already answer.

- Reads (0): nothing in the repo
- Read by (7): app/builder/_components/IntelligenceOverviewPanel.tsx, app/builder/_components/civilAnalysis.ts, app/builder/page.tsx, src/lib/case-system/caseFile/heldAnswer.ts, **src/lib/case-system/caseRecord.ts**, src/lib/case-system/intelligence/courtSimplifiedBrain.ts, src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts
- Checked by (2): scripts/verification/verifyOverviewIssueAndDocumentLabels.ts, scripts/verification/verifyRespondingSide.ts

### src/lib/case-system/guided-assistant/answeredInStory.ts

Whether the chat's question is answered by the story or the case's facts.

- Reads (4): **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/heldAnswer.ts, **src/lib/case-system/dates.ts**, src/lib/case-system/intakeCheckpoint.ts
- Read by (2): src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts, src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts
- Checked by (3): scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyChatPlainWords.ts, scripts/verification/verifyOwnAnswers.ts

### src/lib/case-system/retrieval/citationCheck.ts

Each citation names exactly what its quote comes from (subsection, title, year).

- Reads (0): nothing in the repo
- Read by (2): **src/lib/case-system/retrieval/checkedAnswer.ts**, src/lib/case-system/retrieval/sourcedQuestions.ts
- Checked by (2): scripts/content/buildSourceDisplay.ts, scripts/verification/verifyCitations.ts

### src/lib/case-workspace/fileLink.ts

Short-lived signed links that open an uploaded file under its own name.

- Reads (0): nothing in the repo
- Read by (2): app/api/workspace/documents/file/[id]/[name]/route.ts, app/api/workspace/documents/link/route.ts
- Checked by (1): scripts/verification/verifyDocumentLink.ts

### src/lib/case-workspace/fileFetch.ts

Every file downloaded or opened: fetched first, tried once more, a failure said on the page.

- Reads (0): nothing in the repo
- Read by (3): **app/_components/FilledForm.tsx**, app/cases/_components/CaseWorkspace.tsx, app/forms/FormsWorkspace.tsx
- Checked by (1): scripts/verification/verifyDocumentLink.ts

### src/lib/case-system/canonicalJson.ts

One JSON text per value, whatever order jsonb returns its keys in.

- Reads (0): nothing in the repo
- Read by (5): app/_components/IntakeRecovery.tsx, app/builder/page.tsx, src/lib/case-system/caseFile/chatTurnFacts.ts, **src/lib/case-system/intakeReview.ts**, **src/lib/case-system/storyBasis.ts**
- Checked by (1): scripts/verification/verifyFlowFailures.ts

### src/lib/content-library/leaveRuleWords.ts

The Small Claims leave rule in the Act's and the rules' own words, with citations.

- Reads (1): src/lib/case-system/stage-map/citations.ts
- Read by (1): app/builder/_components/StageAnswerPanel.tsx
- Checked by (1): scripts/verification/verifyCharterRetest.ts

### src/lib/case-system/intakeReview.ts

The review: entries, remaining questions, confirmation.

- Reads (22): **app/builder/_components/guidedFields.ts**, **app/builder/_components/storyAnswers.ts**, **src/lib/case-system/canonicalJson.ts**, src/lib/case-system/caseFile/answeredElsewhere.ts, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factStatus.ts, src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/heldAnswer.ts, src/lib/case-system/caseFile/oldParties.ts, src/lib/case-system/caseFile/side.ts, **src/lib/case-system/caseFile/storyFacts.ts**, **src/lib/case-system/caseFile/storyOffers.ts**, src/lib/case-system/caseFile/storyReader.ts, **src/lib/case-system/dates.ts**, **src/lib/case-system/intake/claimKind.ts**, src/lib/case-system/intake/questionBank.ts, src/lib/case-system/intake/selectQuestions.ts, src/lib/case-system/intakeCheckpoint.ts, **src/lib/case-system/intakeStory.ts**, **src/lib/case-system/sentences.ts**, **src/lib/case-system/situation/situation.ts**, **src/lib/case-system/storyBasis.ts**
- Read by (23): app/_components/IntakeRecovery.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/ReviewNeededNotice.tsx, app/api/case/read/route.ts, app/api/cases/route.ts, app/builder/_components/CourtAssistantChat.tsx, app/builder/_components/FamilyStatusTriage.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx, app/builder/_components/SourcedQuestions.tsx, **app/builder/_components/guidedFields.ts**, app/builder/_flow/CaseQuestions.tsx, app/builder/_flow/CaseTogether.tsx, app/builder/page.tsx, app/cases/[id]/layout.tsx, app/dashboard/page.tsx, app/forms/FormsWorkspace.tsx, src/lib/case-system/caseFile/chatTurnFacts.ts, src/lib/case-system/caseFile/factQuestions.ts, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/intake/statedProposals.ts, src/lib/case-system/intakeCheckpoint.ts, src/lib/case-system/savedStep.ts, src/lib/security/intakeGuidanceGate.ts
- Checked by (55): scripts/verification/verifyAgreementTerms.ts, scripts/verification/verifyAnalysisSafetyGate.ts, scripts/verification/verifyCaseFile.ts, scripts/verification/verifyCaseWords.ts, scripts/verification/verifyChangePath.ts, scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyChromePass2.ts, scripts/verification/verifyClaimKindOneValue.ts, scripts/verification/verifyConfirmationRule.ts, scripts/verification/verifyConfirmedFactChange.ts, scripts/verification/verifyDateEntryPoints.ts, scripts/verification/verifyFactStatus.ts, scripts/verification/verifyFlowFailures.ts, scripts/verification/verifyHomeAsksUnstated.ts, scripts/verification/verifyIntakeGuidanceGate.ts, scripts/verification/verifyIntakeRecovery.ts, scripts/verification/verifyIntakeReview.ts, scripts/verification/verifyKindFromStory.ts, scripts/verification/verifyLateFactSave.ts, scripts/verification/verifyLateRepeatState.ts, scripts/verification/verifyLoanStoriesKind.ts, scripts/verification/verifyMilestoneAskOnce.ts, scripts/verification/verifyNewestAnswerWins.ts, scripts/verification/verifyNewestOnEveryScreen.ts, scripts/verification/verifyNoNamesToModel.ts, scripts/verification/verifyNoPageHeldAnswers.ts, scripts/verification/verifyNotSureGoalReview.ts, scripts/verification/verifyNotSureNeverAsked.ts, scripts/verification/verifyOffersOneSource.ts, scripts/verification/verifyOldShapeCases.ts, scripts/verification/verifyOneStoryReader.ts, scripts/verification/verifyOwnAnswers.ts, scripts/verification/verifyPartiesNeverToAi.ts, scripts/verification/verifyPass3AskedTwice.ts, scripts/verification/verifyReviewFollowUps.ts, scripts/verification/verifyReviewWriter.ts, scripts/verification/verifyScAsker.ts, scripts/verification/verifyScFlowCore.ts, scripts/verification/verifyScOneAsker.ts, scripts/verification/verifyScResults.ts, scripts/verification/verifyServedDateNotWhen.ts, scripts/verification/verifySideChange.ts, scripts/verification/verifySideWording.ts, scripts/verification/verifySituation.ts, scripts/verification/verifyStoryBasis.ts, scripts/verification/verifyStoryFacts.ts, scripts/verification/verifyStoryInvariants.ts, scripts/verification/verifyStoryNamesNeverSent.ts, scripts/verification/verifyUiFaults.ts, scripts/verification/verifyUnderstoodOtherParty.ts, scripts/verification/verifyWantsFollowAmount.ts, scripts/verification/verifyWholeFormRecord.ts, tests/browser/intake-guidance-gate.spec.ts, tests/browser/story-change-every-flow.spec.ts, tests/browser/story-pack.spec.ts

### app/builder/_components/storyAnswers.ts

The story readers: side, filed papers, children, dates, goal, other party.

- Reads (5): **src/lib/case-system/claimAmount.ts**, src/lib/case-system/copy/askCopy.ts, **src/lib/case-system/dates.ts**, **src/lib/case-system/format/recordedAmount.ts**, **src/lib/case-system/sentences.ts**
- Read by (5): **src/lib/case-system/caseFile/storyLines.ts**, **src/lib/case-system/caseFile/storyOffers.ts**, src/lib/case-system/caseFile/storyReader.ts, **src/lib/case-system/intakeReview.ts**, src/lib/security/requestNames.ts
- Checked by (12): scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyClaimAmount.ts, scripts/verification/verifyClaimKindOneValue.ts, scripts/verification/verifyDateEntryPoints.ts, scripts/verification/verifyFactSources.ts, scripts/verification/verifyFactStatus.ts, scripts/verification/verifyFormsFromCaseFile.ts, scripts/verification/verifyGuidedFormChat.ts, scripts/verification/verifyKindFromStory.ts, scripts/verification/verifyNameReaderSpeed.ts, scripts/verification/verifyStoryAnswers.ts, scripts/verification/verifyStoryFacts.ts

### app/builder/_components/guidedFields.ts

The civil and Family questions and their choices.

- Reads (7): app/builder/_components/GuidedFormChat.tsx, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factStatus.ts, **src/lib/case-system/casePosition.ts**, src/lib/case-system/copy/storyGuidance.ts, src/lib/case-system/family/statusTriage.ts, **src/lib/case-system/intakeReview.ts**
- Read by (9): app/_components/ChangeAnswer.tsx, app/_components/IntakeReviewPanel.tsx, app/builder/_components/CivilIntake.tsx, app/builder/_components/FamilyIntake.tsx, app/builder/_components/GuidedFormChat.tsx, src/lib/case-system/caseFile/factQuestions.ts, **src/lib/case-system/copy/rawKeys.ts**, **src/lib/case-system/intakeReview.ts**, src/lib/case-system/siteQuestions.ts
- Checked by (21): scripts/verification/verifyAnswerCoverage.ts, scripts/verification/verifyCaseFile.ts, scripts/verification/verifyCaseWords.ts, scripts/verification/verifyChrome29OctFlow.ts, scripts/verification/verifyDateEntryPoints.ts, scripts/verification/verifyEveryQuestionHasFact.ts, scripts/verification/verifyFactPlaces.ts, scripts/verification/verifyFactRegistry.ts, scripts/verification/verifyFactStatus.ts, scripts/verification/verifyFormsFromCaseFile.ts, scripts/verification/verifyGuidedFormChat.ts, scripts/verification/verifyHomeAnswersHeld.ts, scripts/verification/verifyMarriedOnlyTopics.ts, scripts/verification/verifyNoAiQuestionText.ts, scripts/verification/verifyOneDecider.ts, scripts/verification/verifyOneStoryReader.ts, scripts/verification/verifyOwnAnswers.ts, scripts/verification/verifyRawKeys.ts, scripts/verification/verifySiteTextNeverFacts.ts, scripts/verification/verifyStoryAnswers.ts, scripts/verification/verifyUiFaults.ts

### src/lib/case-system/claimAmount.ts

The amount offered from the story.

- Reads (2): **src/lib/case-system/format/recordedAmount.ts**, **src/lib/case-system/sentences.ts**
- Read by (4): **app/builder/_components/storyAnswers.ts**, **src/lib/case-system/caseFile/storyLines.ts**, **src/lib/case-system/caseFile/storyOffers.ts**, src/lib/case-system/intelligence/narrativePrefill.ts
- Checked by (3): scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyClaimAmount.ts, scripts/verification/verifyFactStatus.ts

### src/lib/case-system/format/recordedAmount.ts

An amount typed, as a number.

- Reads (0): nothing in the repo
- Read by (24): app/builder/_components/CivilIntake.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx, app/builder/_components/StageAnswerPanel.tsx, app/builder/_components/proposalCard.ts, **app/builder/_components/storyAnswers.ts**, src/lib/case-system/amountNotes.ts, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/flowAnswers.ts, src/lib/case-system/caseFile/missingFacts.ts, **src/lib/case-system/caseFile/storyOffers.ts**, src/lib/case-system/caseReview/caseReview.ts, src/lib/case-system/caseReview/caseReviewModel.ts, **src/lib/case-system/claimAmount.ts**, src/lib/case-system/claimDraftEngine.ts, src/lib/case-system/drafts/recordDrafts.ts, src/lib/case-system/family/childSupportDraftEngine.ts, src/lib/case-system/forms/formContext.ts, src/lib/case-system/forms/maps/form10A.ts, src/lib/case-system/forms/maps/form7A.ts, src/lib/case-system/intake/statedProposals.ts, src/lib/case-system/intelligence/amountConsistency.ts, src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts, src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts
- Checked by (3): scripts/verification/verifyChromePass2.ts, scripts/verification/verifyRecordedAmount.ts, scripts/verification/verifyUiFaults.ts

### src/lib/case-system/intake/claimKind.ts

The kind of claim.

- Reads (2): src/lib/case-system/intake/claimTypeMatcher.ts, src/lib/case-system/intake/claimTypes.ts
- Read by (10): app/builder/_components/IntelligenceOverviewPanel.tsx, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/intake/claimTypeAiClassifier.ts, src/lib/case-system/intake/claimTypeOverviewContent.ts, src/lib/case-system/intake/extractIntakeFacts.ts, src/lib/case-system/intake/orchestrateIntakeTurn.ts, src/lib/case-system/intake/storyAnswerProposals.ts, **src/lib/case-system/intakeReview.ts**, src/lib/case-system/understanding/understandCase.ts
- Checked by (0): no suite imports it directly

### src/lib/case-system/dates.ts

Reading and writing dates.

- Reads (0): nothing in the repo
- Read by (67): app/_components/AskedField.tsx, app/_components/ChangeAnswer.tsx, app/_components/IntakeReviewPanel.tsx, app/_components/NextStepPractical.tsx, app/_components/SituationQuestions.tsx, app/api/workspace/documents/route.ts, app/api/workspace/exhibit-book/route.ts, app/api/workspace/organisation/route.ts, app/builder/_components/CivilIntake.tsx, app/builder/_components/FamilyIntake.tsx, app/builder/_components/GuidedFormChat.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx, app/builder/_components/StageAnswerPanel.tsx, app/builder/_components/proposalCard.ts, **app/builder/_components/storyAnswers.ts**, app/builder/_flow/ResultsBlocks.tsx, app/cases/[id]/case-file/page.tsx, app/cases/_components/CaseFilePanel.tsx, src/lib/case-system/caseContextEngine.ts, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/flowAnswers.ts, src/lib/case-system/caseFile/missingFacts.ts, src/lib/case-system/caseFile/readingStated.ts, src/lib/case-system/caseFile/situationHeld.ts, src/lib/case-system/caseFile/stepDeadlines.ts, **src/lib/case-system/caseFile/storyFacts.ts**, src/lib/case-system/caseFile/storyReader.ts, src/lib/case-system/caseFile/understoodOtherParty.ts, **src/lib/case-system/casePosition.ts**, src/lib/case-system/civilWorkflowEngine.ts, src/lib/case-system/claimDraftEngine.ts, src/lib/case-system/contradictions/contradictionDetectionEngine.ts, src/lib/case-system/deadlines/deadlineEvents.ts, src/lib/case-system/deadlines/holidays.ts, src/lib/case-system/drafts/recordDrafts.ts, src/lib/case-system/events/caseEventCandidates.ts, src/lib/case-system/events/caseEventRequest.ts, src/lib/case-system/family/statusTriage.ts, src/lib/case-system/flow/reviewLines.ts, **src/lib/case-system/guided-assistant/answeredInStory.ts**, src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts, src/lib/case-system/guided-assistant/conversationMemoryEngine.ts, src/lib/case-system/intake/asker.ts, src/lib/case-system/intake/caseReader.ts, src/lib/case-system/intake/statedProposals.ts, src/lib/case-system/intake/storyAnswerProposals.ts, **src/lib/case-system/intakeReview.ts**, src/lib/case-system/intelligence/intakeNormalizationEngine.ts, src/lib/case-system/intelligence/narrativePrefill.ts, src/lib/case-system/privacy/nameFallback.ts, src/lib/case-system/privacy/nameLabels.ts, **src/lib/case-system/sentences.ts**, **src/lib/case-system/situation/situation.ts**, src/lib/case-system/stage-map/timeRanOut.ts, src/lib/case-system/understanding/understandInput.ts, src/lib/case-workspace/aiAnalysis.ts, src/lib/case-workspace/communicationLog.ts, src/lib/case-workspace/courtDecisionStore.ts, src/lib/case-workspace/exhibitBook.ts, src/lib/case-workspace/exhibitNumbering.ts, src/lib/case-workspace/timeline.ts, src/lib/case-workspace/upcomingDeadline.ts, src/lib/content-library/nextStepPractical.ts, src/lib/content-library/sourceDisplay.ts, src/lib/security/aiSpendLimit.ts, src/lib/security/limitWords.ts
- Checked by (14): scripts/verification/verifyCaseFile.ts, scripts/verification/verifyChrome29octSafety.ts, scripts/verification/verifyDateEntryPoints.ts, scripts/verification/verifyFactMatrix.ts, scripts/verification/verifyReviewFollowUps.ts, scripts/verification/verifyScFlowCore.ts, scripts/verification/verifySituation.ts, scripts/verification/verifyTimeRanOut.ts, scripts/verification/verifyUiFaults.ts, scripts/verification/verifyWorkspaceDates.ts, tests/browser/acceptance/small-claims-journeys.spec.ts, tests/browser/ask-once-pages.spec.ts, tests/browser/carry-end-to-end.spec.ts, tests/browser/story-pack.spec.ts

### src/lib/case-system/sentences.ts

Splitting text into sentences.

- Reads (1): **src/lib/case-system/dates.ts**
- Read by (43): app/builder/_components/StageAnswerPanel.tsx, app/builder/_components/childSupportPrefill.ts, app/builder/_components/motionToChange.ts, **app/builder/_components/storyAnswers.ts**, src/lib/case-system/caseFile/missingFacts.ts, src/lib/case-system/caseFile/readingStated.ts, **src/lib/case-system/caseFile/storyFacts.ts**, **src/lib/case-system/caseFile/storyLines.ts**, **src/lib/case-system/caseFile/storyOffers.ts**, src/lib/case-system/caseFile/storyReader.ts, src/lib/case-system/caseFile/understoodOtherParty.ts, **src/lib/case-system/casePosition.ts**, **src/lib/case-system/claimAmount.ts**, src/lib/case-system/claimDraftEngine.ts, src/lib/case-system/family/triageStoryQuote.ts, src/lib/case-system/familyAffidavitNarrativeEngine.ts, src/lib/case-system/familyStoryReading.ts, src/lib/case-system/flow/oncePerScreen.ts, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/format/previewText.ts, src/lib/case-system/forms/applicabilitySuggestions.ts, src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts, src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts, src/lib/case-system/intake/dangerWords.ts, src/lib/case-system/intake/roleView.ts, src/lib/case-system/intake/statedProposals.ts, src/lib/case-system/intake/tidyWording.ts, **src/lib/case-system/intakeReview.ts**, src/lib/case-system/intelligence/intakeNormalizationEngine.ts, src/lib/case-system/intelligence/narrativePrefill.ts, **src/lib/case-system/parties/parties.ts**, src/lib/case-system/results/scResults.ts, **src/lib/case-system/retrieval/checkedAnswer.ts**, src/lib/case-system/retrieval/crossReferences.ts, src/lib/case-system/servedWords.ts, src/lib/case-system/stage-map/suggestedStep.ts, **src/lib/case-system/storyBasis.ts**, src/lib/case-system/understanding/understandCase.ts, src/lib/case-workspace/courtDecision.ts, src/lib/content-library/nextStepPractical.ts, src/lib/content-library/readability.ts, src/lib/content-library/sideOwnSentences.ts, src/lib/security/requestNames.ts
- Checked by (7): scripts/verification/verifyBothSidesEveryKind.ts, scripts/verification/verifyDateEntryPoints.ts, scripts/verification/verifyDeadlinesEveryKind.ts, scripts/verification/verifyDefendantView.ts, scripts/verification/verifyReadingStated.ts, scripts/verification/verifyScResults.ts, tests/browser/harness/unsureShown.ts

### src/lib/case-system/copy/rawKeys.ts

Words for stored codes, and the copy guard.

- Reads (4): **app/builder/_components/guidedFields.ts**, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/intake/questionBank.ts, src/lib/case-system/knowledge/legalReasoningProfiles.ts
- Read by (8): app/_components/IntakeReviewPanel.tsx, app/_components/NotSavedYet.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx, app/cases/_components/CaseFilePanel.tsx, src/lib/case-system/caseFile/aiCaseContext.ts, **src/lib/case-system/copy/caseWords.ts**, src/lib/case-system/earlierAnswerWords.ts, src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts
- Checked by (7): scripts/verification/verifyChangePath.ts, scripts/verification/verifyChatPlainWords.ts, scripts/verification/verifyClaimKindOneValue.ts, scripts/verification/verifyRawKeys.ts, scripts/verification/verifyStoryFacts.ts, tests/browser/harness/noInternalCodes.ts, tests/browser/story-pack.spec.ts

### src/lib/case-system/stage-map/stageMap.ts

The stage map: every step of each court's process.

- Reads (4): src/lib/case-system/deadlines/deadlineEvents.ts, src/lib/case-system/stage-map/citations.ts, src/lib/case-system/stage-map/civilStages.ts, src/lib/case-system/stage-map/familyStages.ts
- Read by (40): app/_components/WhatComesNext.tsx, app/api/assistant/law/route.ts, app/api/case/stage-answer/route.ts, app/api/case/strategy/route.ts, app/api/workspace/organisation/route.ts, app/builder/_components/StageAnswerPanel.tsx, app/builder/_components/StageConfirmation.tsx, app/builder/_components/motionToChange.ts, app/builder/_components/stageFromAnswers.ts, app/builder/page.tsx, app/cases/[id]/case-file/page.tsx, app/cases/[id]/page.tsx, app/cases/[id]/timeline/page.tsx, app/cases/_components/CaseFilePanel.tsx, app/dashboard/page.tsx, src/lib/case-system/caseFile/stepDeadlines.ts, **src/lib/case-system/casePosition.ts**, **src/lib/case-system/caseStep.ts**, src/lib/case-system/chat/libraryChat.ts, src/lib/case-system/deadlines/deadlineEngine.ts, src/lib/case-system/intake/caseReader.ts, src/lib/case-system/intelligence/groundedCognition.ts, src/lib/case-system/results/lawAdvice.ts, src/lib/case-system/results/ownClaimStep.ts, src/lib/case-system/results/scResults.ts, **src/lib/case-system/situation/situation.ts**, src/lib/case-system/stage-map/civilStages.ts, src/lib/case-system/stage-map/familyStages.ts, src/lib/case-system/stage-map/resolveStage.ts, src/lib/case-system/stage-map/stageMessages.ts, **src/lib/case-system/stage-map/stageSequence.ts**, src/lib/case-system/stage-map/suggestedStep.ts, src/lib/case-system/stage-map/timeRanOut.ts, src/lib/case-system/understanding/understandCase.ts, src/lib/content-library/computedDeadline.ts, src/lib/content-library/contentInventory.ts, src/lib/content-library/municipalNoticeFirst.ts, src/lib/content-library/sideOwnSentences.ts, src/lib/content-library/stageAnswerView.ts, src/lib/content-library/stageRules.ts
- Checked by (49): scripts/content/blockGates.ts, scripts/content/draftStageAnswers.ts, scripts/content/promoteContentRun.ts, scripts/content/verifiedContentPipeline.ts, scripts/eval/deadlineCases.ts, scripts/eval/runAccuracyEval.ts, scripts/eval/statementCheck.ts, scripts/law-map/checkLawMap.ts, scripts/rules/checkCorpus.ts, scripts/verification/verifyBothSidesEveryKind.ts, scripts/verification/verifyCaseEvents.ts, scripts/verification/verifyCasePosition.ts, scripts/verification/verifyCaseReader.ts, scripts/verification/verifyChrome545Round.ts, scripts/verification/verifyCitations.ts, scripts/verification/verifyConferenceStages.ts, scripts/verification/verifyCourtTerms.ts, scripts/verification/verifyDeadlineEngine.ts, scripts/verification/verifyDeadlinesEveryKind.ts, scripts/verification/verifyFactRegistry.ts, scripts/verification/verifyFormsBySide.ts, scripts/verification/verifyLawAdvice.ts, scripts/verification/verifyLegalChanges20261121.ts, scripts/verification/verifyLibraryChat.ts, scripts/verification/verifyMarriedOnlyTopics.ts, scripts/verification/verifyMatrixStories.ts, scripts/verification/verifyMunicipalNoticeFirst.ts, scripts/verification/verifyNextStepCard.ts, scripts/verification/verifyNextStepPractical.ts, scripts/verification/verifyNotMarriedEverywhere.ts, scripts/verification/verifyNoticeStep.ts, scripts/verification/verifyPublishedLibrary.ts, scripts/verification/verifyQuestionMeanings.ts, scripts/verification/verifyRespondingSide.ts, scripts/verification/verifyScResultsEveryKind.ts, scripts/verification/verifyServiceDates.ts, scripts/verification/verifySituation.ts, scripts/verification/verifyStageAnswers.ts, scripts/verification/verifyStageMap.ts, scripts/verification/verifyStageResolution.ts, scripts/verification/verifyStageSequence.ts, scripts/verification/verifyStoryNamesNeverSent.ts, scripts/verification/verifyStrategy.ts, scripts/verification/verifyTimeRanOut.ts, scripts/verification/verifyWording20261109.ts, scripts/verification/verifyWording20261122.ts, scripts/verification/verifyWordingLeftovers20261122.ts, scripts/verification/verifyWordingLeftovers3to5_20261122.ts, tests/browser/stage-rule.spec.ts

### src/lib/case-system/stage-map/stageSequence.ts

What comes after each step.

- Reads (3): src/lib/case-system/stage-map/citations.ts, src/lib/case-system/stage-map/civilStages.ts, **src/lib/case-system/stage-map/stageMap.ts**
- Read by (2): app/_components/WhatComesNext.tsx, **src/lib/case-system/situation/situation.ts**
- Checked by (7): scripts/eval/statementCheck.ts, scripts/verification/verifyCitations.ts, scripts/verification/verifyConferenceStages.ts, scripts/verification/verifyMatrixStories.ts, scripts/verification/verifyNextStepCard.ts, scripts/verification/verifyStageSequence.ts, scripts/verification/verifyWording20261122.ts

### src/lib/case-system/content-library/nextStepPractical.ts

The next step's forms, filing and service details.

- Reads (0): nothing in the repo
- Read by (0): nothing
- Checked by (0): no suite imports it directly

### src/lib/case-system/casePosition.ts

The saved position: the step chosen and the step page's date questions.

- Reads (7): **src/lib/case-system/dates.ts**, src/lib/case-system/deadlines/deadlineEvents.ts, src/lib/case-system/deadlines/serviceEffectiveDate.ts, src/lib/case-system/policy/a2iScope.ts, **src/lib/case-system/sentences.ts**, **src/lib/case-system/situation/situation.ts**, **src/lib/case-system/stage-map/stageMap.ts**
- Read by (26): app/_components/IntakeReviewPanel.tsx, app/api/assistant/law/route.ts, app/api/case/stage-answer/route.ts, app/api/case/strategy/route.ts, app/api/cases/position/route.ts, app/api/guided-assistant/route.ts, app/api/workspace/organisation/route.ts, app/builder/_components/EventCandidateSurface.tsx, app/builder/_components/StageAnswerPanel.tsx, **app/builder/_components/guidedFields.ts**, app/builder/_components/positionSave.ts, app/builder/page.tsx, app/cases/[id]/layout.tsx, app/cases/[id]/page.tsx, app/cases/[id]/timeline/page.tsx, app/cases/_components/CaseHomeContext.tsx, app/dashboard/page.tsx, src/lib/case-system/caseFile/stepDeadlines.ts, **src/lib/case-system/caseRecord.ts**, **src/lib/case-system/caseStep.ts**, src/lib/case-system/intake/caseReader.ts, src/lib/case-system/intake/caseReaderModel.ts, src/lib/case-system/intake/storyAnswerProposals.ts, src/lib/case-system/results/ownClaimStep.ts, src/lib/case-system/results/scResults.ts, src/lib/content-library/municipalNoticeFirst.ts
- Checked by (22): scripts/eval/freeFinishLine.ts, scripts/verification/verifyCaseFile.ts, scripts/verification/verifyCasePosition.ts, scripts/verification/verifyCaseWriteQueue.ts, scripts/verification/verifyChrome29OctFlow.ts, scripts/verification/verifyConferenceStages.ts, scripts/verification/verifyConfirmationRule.ts, scripts/verification/verifyDateEntryPoints.ts, scripts/verification/verifyDeadlineEngine.ts, scripts/verification/verifyFactRegistry.ts, scripts/verification/verifyGuidedFormChat.ts, scripts/verification/verifyIntakeReview.ts, scripts/verification/verifyNoticeStep.ts, scripts/verification/verifyPendingPositionSaves.ts, scripts/verification/verifyPresumedLimitation.ts, scripts/verification/verifyQuestionMeanings.ts, scripts/verification/verifyServiceDates.ts, scripts/verification/verifySituation.ts, scripts/verification/verifyStoryAnswers.ts, scripts/verification/verifyUserStory.ts, tests/browser/harness/thisCommitServer.ts, tests/browser/retest-470.spec.ts

### src/lib/case-system/caseStep.ts

Which step a saved case is at.

- Reads (10): app/builder/_components/builderTypes.ts, **src/lib/case-system/caseFile/caseFile.ts**, src/lib/case-system/caseFile/stepDeadlines.ts, **src/lib/case-system/casePosition.ts**, **src/lib/case-system/caseRecord.ts**, src/lib/case-system/claim-types/noticeStep.ts, src/lib/case-system/intake/caseReader.ts, **src/lib/case-system/situation/situation.ts**, **src/lib/case-system/stage-map/stageMap.ts**, src/lib/case-system/stage-map/suggestedStep.ts
- Read by (7): app/api/workspace/organisation/route.ts, app/cases/[id]/case-file/page.tsx, app/cases/[id]/forms/page.tsx, app/cases/[id]/layout.tsx, app/cases/[id]/page.tsx, app/dashboard/page.tsx, src/lib/case-system/forms/applicabilitySuggestions.ts
- Checked by (4): scripts/verification/verifyCasePosition.ts, scripts/verification/verifyCaseReader.ts, scripts/verification/verifyCaseRecord.ts, scripts/verification/verifyConferenceStages.ts

### src/lib/case-system/retrieval/corpusIndex.ts

The law library: the saved official texts, searched by passage.

- Reads (3): docs/sources/corpus/superseded.json, src/lib/case-system/retrieval/corpusChunker.ts, src/lib/case-system/retrieval/decisionChunker.ts
- Read by (9): app/api/intake/sourced-questions/route.ts, **src/lib/case-system/retrieval/checkedAnswer.ts**, src/lib/case-system/retrieval/explainProvision.ts, src/lib/case-system/retrieval/namedProvisions.ts, src/lib/case-system/retrieval/passagesForStory.ts, src/lib/case-system/retrieval/researchStory.ts, src/lib/case-system/retrieval/sourcedQuestions.ts, src/lib/case-system/retrieval/statuteEcho.ts, src/lib/case-system/retrieval/storyRetrieval.ts
- Checked by (17): scripts/eval/coverageProbe.ts, scripts/eval/explainProbe.ts, scripts/eval/researchProbe.ts, scripts/eval/runLawExam.ts, scripts/eval/runRetrievalRecall.ts, scripts/retrieval/buildCorpusIndex.ts, scripts/retrieval/historicalSources.ts, scripts/verification/verifyAssistantLaw.ts, scripts/verification/verifyCaseUnderstanding.ts, scripts/verification/verifyCharterRetest.ts, scripts/verification/verifyCheckedAnswer.ts, scripts/verification/verifyCorpusRetrieval.ts, scripts/verification/verifyMunicipalNoticeFirst.ts, scripts/verification/verifyPlainExplanations.ts, scripts/verification/verifyResearchStep.ts, scripts/verification/verifySourcedQuestions.ts, scripts/verification/verifyStrategy.ts

### src/lib/case-system/retrieval/checkedAnswer.ts

The checked answer: a legal statement passes only when official text supports it.

- Reads (16): src/lib/audit/aiCallLog.ts, src/lib/case-system/aiModels.ts, src/lib/case-system/intelligence/groundedCognition.ts, src/lib/case-system/intelligence/intelligenceTypes.ts, src/lib/case-system/intelligence/quoteMatch.ts, src/lib/case-system/openaiClient.ts, src/lib/case-system/retrieval/checkedAnswerText.ts, **src/lib/case-system/retrieval/citationCheck.ts**, **src/lib/case-system/retrieval/corpusIndex.ts**, src/lib/case-system/retrieval/explainProvision.ts, src/lib/case-system/retrieval/historicalLaw.ts, src/lib/case-system/retrieval/libraryOwned.ts, src/lib/case-system/retrieval/namedProvisions.ts, src/lib/case-system/retrieval/statuteEcho.ts, src/lib/case-system/retrieval/storyRetrieval.ts, **src/lib/case-system/sentences.ts**
- Read by (4): app/api/assistant/law/route.ts, app/api/case/understand/route.ts, src/lib/case-system/retrieval/strategy.ts, src/lib/case-system/understanding/understandCase.ts
- Checked by (6): scripts/eval/runLawExam.ts, scripts/eval/understandingCompare.ts, scripts/verification/verifyCaseUnderstanding.ts, scripts/verification/verifyCheckedAnswer.ts, scripts/verification/verifyStrategy.ts, tests/browser/harness/thisCommitServer.ts

### src/lib/content-library/publishedLibrary.ts

The published library: the checked blocks a step page shows.

- Reads (2): src/lib/content-library/published/stageAnswers.published.json, src/lib/content-library/stageAnswers.ts
- Read by (3): src/lib/case-system/chat/libraryChat.ts, src/lib/content-library/contentInventory.ts, src/lib/content-library/stageAnswerView.ts
- Checked by (5): scripts/content/promoteContentRun.ts, scripts/verification/verifyBothSidesEveryKind.ts, scripts/verification/verifyLibraryChat.ts, scripts/verification/verifyPublishedLibrary.ts, scripts/verification/verifyStageResolution.ts

### scripts/content/verifiedContentPipeline.ts

The content pipeline: drafting, checking and publishing library blocks.

- Reads (7): src/lib/case-system/openaiClient.ts, src/lib/case-system/stage-map/citations.ts, **src/lib/case-system/stage-map/stageMap.ts**, src/lib/content-library/genericAnswers.ts, src/lib/content-library/readability.ts, src/lib/content-library/readabilityExceptions.ts, src/lib/content-library/stageAnswers.ts
- Read by (0): nothing
- Checked by (13): scripts/content/blockGates.ts, scripts/content/caseLawChecks.ts, scripts/content/draftGenericBlocks.ts, scripts/content/draftStageAnswers.ts, scripts/eval/runAccuracyEval.ts, scripts/verification/verifyCaseLawBatch1.ts, scripts/verification/verifyElidedQuote.ts, scripts/verification/verifyGenericLibrary.ts, scripts/verification/verifyLegalChanges20261121.ts, scripts/verification/verifyPresentationHelp.ts, scripts/verification/verifyStageAnswers.ts, scripts/verification/verifyVerifierRejects.ts, scripts/verification/verifyWording20261109.ts

### src/lib/case-system/caseRecord.ts

The saved case read as facts (side, step, dates, amount) for the chat.

- Reads (11): src/lib/case-system/amountNotes.ts, **src/lib/case-system/caseFile/caseFile.ts**, **src/lib/case-system/caseFile/caseFileOfMaster.ts**, src/lib/case-system/caseFile/side.ts, src/lib/case-system/caseFile/unsureAnswer.ts, **src/lib/case-system/casePosition.ts**, **src/lib/case-system/intelligence/answeredQuestions.ts**, **src/lib/case-system/parties/parties.ts**, src/lib/case-system/privacy/modelPayloadNames.ts, **src/lib/case-system/situation/situation.ts**, src/lib/case-system/userStory.ts
- Read by (13): app/api/assistant/law/route.ts, app/api/case/strategy/route.ts, app/api/cases/form-applicability/route.ts, app/api/workspace/documents/decision-help/route.ts, app/api/workspace/exhibit-book/route.ts, app/api/workspace/organisation/route.ts, app/builder/page.tsx, app/cases/[id]/case-file/page.tsx, app/cases/[id]/layout.tsx, app/cases/[id]/timeline/page.tsx, app/cases/_components/CaseHomeContext.tsx, **src/lib/case-system/caseStep.ts**, src/lib/case-system/forms/applicabilitySuggestions.ts
- Checked by (14): scripts/verification/verifyCaseRecord.ts, scripts/verification/verifyChangePath.ts, scripts/verification/verifyChromePass2.ts, scripts/verification/verifyClaimKindOneValue.ts, scripts/verification/verifyConferenceStages.ts, scripts/verification/verifyFactCoexistence.ts, scripts/verification/verifyFactTypes.ts, scripts/verification/verifyFormsFromCaseFile.ts, scripts/verification/verifyMilestoneAskOnce.ts, scripts/verification/verifyNoNamesToModel.ts, scripts/verification/verifySideOneOwner.ts, scripts/verification/verifyStrategy.ts, scripts/verification/verifyUnsureNeverSaved.ts, scripts/verification/verifyWholeFormRecord.ts

<!-- generated:who-reads-what:end -->
