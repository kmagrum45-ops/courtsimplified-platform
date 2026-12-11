# fix/round10-part0-leftovers: every screen reads the one confirmation; the old stamp's re-runs are deleted

## The fact

Whether the person's information is confirmed. Round 0.3 (site owner, 10 Dec 2026): "'Yes, this is right' is the only
confirmation; every gate reads it; delete the old one and anything only it uses." #723 made
`src/lib/case-system/intakeReview.ts confirmedIntakeRevision` the one owner for the server, the case pages and the
guidance gate. In Small Claims, a case stays confirmed after an answer changes while page 1 is still finished. In the
browser, twelve places still read the old stamp `reviewPhase(...) === "user-confirmed"` directly. In Small Claims that
stamp reads "not confirmed" after any change, so page 2 kept a hook (`useKeepConfirmed`) that re-ran review and confirm
after every edit just to keep the stamp true. The owner asked on 10 Dec "why are we not getting rid of the old stuff".

Courts: Small Claims (page 1, page 2, the builder page, the case list, the Forms page), Civil and Family (their review
panel, triage, sourced questions, the chat, the "needs confirming" notice). For Civil and Family the one owner gives the
same answer as the stamp: its Small Claims branch does not apply to them. So moving them changes nothing they show.

## Every place

Stored (unchanged by this PR): `master_result.workflowStatus.intakeReview` (`confirmedRevision`, `reviewedRevision`,
`changedAfterConfirm`, `changeConfirmed`) and `workflowStatus.intakeCompleted`. They are written only by
`intakeReview.ts transitionReview` and `reconcileReview` (through `intakeCheckpoint.ts saveCheckpoint` and the browser
store's `transition`).

Worked out:
- `src/lib/case-system/intakeReview.ts:445` `confirmedIntakeRevision`: the one owner. Its yes/no part becomes
  `intakeIsConfirmed(workflow, checkpoint, master)`, so the browser, which holds the review view rather than the saved
  record, calls the same function. `confirmedIntakeRevision` calls it.
- `src/lib/case-system/intakeReview.ts:507` `reviewPhase`: the stamp. After this PR it is read only inside
  `intakeReview.ts` and `intakeCheckpoint.ts`, the stamp's writer and its save (renewal and "did the write land").

Read, 12 places in the browser, all moved to the one owner (`intakeIsConfirmed`, or the hook `useIntakeConfirmed` in
`IntakeRecovery.tsx`):
1. `app/builder/page.tsx:245` `intakeConfirmed` (Civil and Family results, Family cards; the `?step=results` reload
   effect returns early for Small Claims, `:1300`).
2. `app/builder/_components/CourtAssistantChat.tsx:861` `intakeConfirmed` (the court path is not asked again).
3. `app/builder/_components/FamilyStatusTriage.tsx:132` `confirmed` (Family).
4. `app/builder/_components/SourcedQuestions.tsx:93` `start` (Civil, Family).
5. `app/builder/_components/SourcedQuestions.tsx:191` `SourcedQuestionsCard` (Civil, Family).
6. `app/builder/_flow/CaseQuestions.tsx:198` page 1's "Show my case": stamps review and confirm unless already
   confirmed. This is where page 1 finishing becomes the confirmation; it stays, reading the owner.
7. `app/builder/_flow/CaseTogether.tsx:79-104` `useKeepConfirmed`: DELETED. Its only job was re-stamping after a page-2
   change so the old stamp read "confirmed"; the one owner already reads a changed Small Claims case as confirmed while
   page 1 is finished. `confirmedOnce` (used at `:143`) becomes `useIntakeConfirmed()`. The imports only it used go
   (`reviewPhase`, `inputRevision`, `remainingEssentialQuestions`, `failureWords`, `useIntakeReviewView`, `SAVE_FAILED`);
   `saveOpenEditsBeforeConfirm` and `objectOf` stay, used by "Yes, this is right" and "Change". The local state
   `confirmedNow` (the Yes was just pressed) is renamed `storyConfirmedNow`, apart from the new helper's name.
8. `app/_components/IntakeRecovery.tsx:115` `usePrepareCaseGuidance` (Civil, Family).
9. `app/_components/ReviewNeededNotice.tsx:28` (Civil, Family).
10. `app/_components/IntakeReviewPanel.tsx:173` `startPhase`, used at `:183`, `:216`, `:241` (Civil, Family).
11. `app/_components/IntakeReviewPanel.tsx:253` `phase`, its confirmed tests at `:315`, `:492`, `:493`, `:500`, `:621`,
    `:622`, `:628` (Civil, Family; not mounted in Small Claims, `IntakeRecovery.tsx:714`). `phase` stays for "reviewing"
    and "collecting", which are the panel's own steps.
12. `src/lib/case-system/intakeReview.ts:989`, `:993` `changeJustConfirmed`, `changedAfterConfirm`: Civil and Family
    review words; they read the stamp inside the owner's file and stay.

Shown with the old review words when not confirmed, Small Claims gets its own words (`flowCopy.ts`
`QUESTIONS_NOT_FINISHED_HEADING`, `QUESTIONS_NOT_FINISHED`, `CONTINUE_QUESTIONS`, already used by the case pages'
gate, `app/cases/[id]/layout.tsx:259-262`), Civil and Family keep theirs:
- `app/dashboard/page.tsx:119` "Complete initial intake and review" (the case list's card).

Read from a partial record (found by the review of this PR, B1): My cases (`app/dashboard/page.tsx:182-205`) loaded only
the checkpoint's ids with `sections: {}`, so the one confirmation could never see page 1 finished: every Small Claims
case changed after page 1 would read "not confirmed" there ("Finish your questions first", linked to the questions,
no stage line), while its case page read "confirmed". Before this PR page 2's re-stamp hid it while page 2 was open;
a change made anywhere else showed it on main too. Fixed at the read: the columns and the record built from them move
to one column list, `DASHBOARD_CASE_COLUMNS` in `app/dashboard/page.tsx` (where the case-file guard lists what it
reads), which now reads the whole intake checkpoint; `app/dashboard/dashboardCases.ts` `dashboardRecordOf` builds the
record from that list alone, naming no fact, so the list is the one place that says what My cases reads. The whole
checkpoint. `caseFileOf` also reads `intakeData`, `intakeAnswers`, `intakeFacts.role`, `casePicture.side` and the story
from the whole case (the second review, L2): a Small Claims case whose side or kind of claim is held only in
`intakeData` (saved by the old analysis path, before 2 Dec 2026) could still read "not confirmed" on My cases after a
change. Not read here: `intakeData` holds the old analysis and is large, and there are no real cases (owner: old-format
reading may be dropped).

What else the cards now show (the second review, L1): with the real checkpoint, the stage line reads the situation
answers too, so it gives the case page's words. Civil and Family served with no step picked: main "Court stage: not
confirmed yet", now "Court stage: Responding to a case". Small Claims with a step: main "Court stage: Served with a claim,
time to defend still running" (the stale line of the 4 Dec failure), now the case page's counted line, for example
"Court stage: You were served on December 1, 2026. The 20 days end on December 21, 2026." No new wording: each is the
case page's own line. `test:intake-guidance-gate` now compares the card (stage words, if-right deadline, drafts) with the
full case; with `position` dropped from the columns it fails. `test:intake-guidance-gate` builds
this record from a full case through those columns and asks for the case page's answer; with the old partial
checkpoint put back it fails ("small-claims: My cases reads a change after Confirm as the case page does").
- `app/forms/FormsWorkspace.tsx:885` "Confirm your initial information before receiving case-specific forms guidance"
  / "Continue intake and review" (the Forms page opened with a case).

Not in this PR: `app/forms/FormsWorkspace.tsx:524` `guidanceIsCurrent` (Part 4.4 of the round, forms).

Also in this PR, the three nits from #724's review:
- `app/builder/_components/StageAnswerPanel.tsx:1725` `const storyDateIds =(sent` (a lost space).
- `app/builder/_components/CivilIntake.tsx` `saveStoryDraft`'s comment placement.
- `scripts/verification/verifyNoUseBeforeDefine.ts` header: it says it catches the crash "before the build"; it runs in
  CI's typecheck job, before the preview is deployed.

The guard: `scripts/verification/verifyConfirmationRule.ts` (`test:confirmation-rule`, check 8) fails when any file in
app/ or src/ outside `intakeReview.ts` and `intakeCheckpoint.ts` uses the stamp's value "user-confirmed" as a string
(any comparison, a switch case, includes), and when a confirmation is made anywhere but where the person presses for
it (page 1's "Show my case", the Civil and Family review's Confirm). On main's code it found 20 stamp reads.

Two checks pinned the old code and were rewritten to their property (the review, B2 and B3):
`scripts/verification/verifyFlowFailures.ts` FS4b counted two `failureWords(` calls on pages 1 and 2 (one was the
deleted re-confirm's); it now asserts every save-failure alert there goes through `failureWords`.
`scripts/verification/verifyNoNextStepUnconfirmed.ts` looked for the stamp comparison in `usePrepareCaseGuidance`; it
now looks for the one confirmation (`confirmedNow` / `intakeIsConfirmed`). `scripts/verification/verifyChrome545Round.ts`
B8 reads the dashboard's column list where it now is.

Found by the review and not changed, with why:
- L1. In Small Claims, after the first change following page 1, the stamp stays "collecting", so every material save
  renews the input revision (`renewsInputRevision`, `intakeReview.ts:331`); a request running during that save is
  refused with "your answers changed, try again" (the guidance gate's after-run check, `case/read`'s stale check).
  Before, a changed confirmed answer did the same, and for about 800 ms after any change. Watched for in the live run
  (a next-step card reading "could not load").
- L2. `confirmedFacts`, `changeConfirmed` and `intakeCompleted` are not refreshed for Small Claims after the first
  change; nothing reads them for Small Claims (`intakeIsConfirmed`'s comment says so).
- Second review, L3 (same as L1 above, rated a little higher): page 2 "Change" of a line that moves the step, while the
  next-step card reloads, can show "We could not load this just now" (409 from stage-answer). Looked for in the live
  run; fixed before merge if seen.

## Owner

`src/lib/case-system/intakeReview.ts intakeIsConfirmed` (with `confirmedIntakeRevision` the revision form of it). In
the browser, `app/_components/IntakeRecovery.tsx useIntakeConfirmed` is the one hook, calling it with the review view and
the saved case.

## How searched

- `grep -rn "user-confirmed" app src`: 33 lines. 12 browser reads above; the rest are the owner's file, the stamp's
  save in `intakeCheckpoint.ts` (`:174`, `:225`) and four comments that use the words "user-confirmed" for something
  else (`caseReview.ts:244`, `caseEventAdapter.ts:178`, `caseStageDerivation.ts:17`, `claimTypeOverviewContent.ts:145`).
- `grep -rn "reviewPhase(" app src`: also `app/builder/page.tsx:1228` (starts review when collecting; not a read of
  the confirmation), `IntakeRecovery.tsx:430` (the save's "reviewing" flag), both left.
- `grep -rn "confirmedIntakeRevision(\|caseGuidanceReady(" app src`: the server routes, the case pages, the case list,
  the Forms page; already on the owner.
- The words the person sees: `grep -rn "Complete initial intake and review\|Confirm your initial information
  before\|Continue intake and review\|confirm again" app src tests scripts`: only the two places above, the Civil and
  Family review (`IntakeReviewPanel.tsx:610`, `:618`), the case pages' Civil and Family branch (`layout.tsx:267`) and the
  exhibit book's numbering note (another matter).
- Tests that read these places: `tests/browser/acceptance/small-claims-journeys.spec.ts:706` (`forms-intake-gate` kept
  as the test id), `scripts/verification/verifyFormOneOwner.ts:115` (the gate's line still reads `caseGuidanceReady`),
  `tests/browser/answer-echo-current.spec.ts`, `tests/browser/change-answer.spec.ts` (Civil/Family review words, kept).

## Files changed

- `src/lib/case-system/intakeReview.ts`: `intakeIsConfirmed` added; `confirmedIntakeRevision` calls it.
- `app/_components/IntakeRecovery.tsx`: `useIntakeConfirmed` and `confirmedNow` added; `usePrepareCaseGuidance` reads them.
- `app/builder/page.tsx`, `app/builder/_components/CourtAssistantChat.tsx`, `app/builder/_components/FamilyStatusTriage.tsx`,
  `app/builder/_components/SourcedQuestions.tsx`, `app/builder/_flow/CaseQuestions.tsx`, `app/_components/ReviewNeededNotice.tsx`,
  `app/_components/IntakeReviewPanel.tsx`: read the one confirmation.
- `app/builder/_flow/CaseTogether.tsx`: `useKeepConfirmed` deleted, with the imports only it used (`failureWords`,
  `useIntakeReviewView`, `inputRevision`, `remainingEssentialQuestions`, `reviewPhase`, `SAVE_FAILED`).
- `app/dashboard/page.tsx`, `app/forms/FormsWorkspace.tsx`: Small Claims' own words when not confirmed.
- `app/dashboard/dashboardCases.ts` (new): `dashboardRecordOf`, My cases' record built from its column list.
- `scripts/verification/screensReadRecordAllowed.json`: My cases' raw reads lowered from 13 to 8, as
  `test:screens-read-record` asks (the old partial checkpoint's rebuild is gone).
- `app/builder/_components/StageAnswerPanel.tsx`, `app/builder/_components/CivilIntake.tsx`,
  `scripts/verification/verifyNoUseBeforeDefine.ts`: the #724 nits (layout and a comment only).
- `scripts/verification/verifyConfirmationRule.ts` (check 8), `scripts/verification/verifyIntakeGuidanceGate.ts` (My
  cases' record agrees with the case page): each failed before its fix (20 stamp reads; the old partial checkpoint).
- `scripts/verification/verifyFlowFailures.ts`, `scripts/verification/verifyNoNextStepUnconfirmed.ts`,
  `scripts/verification/verifyChrome545Round.ts`: rewritten to their property, or pointed at the moved columns.
- `SITE_MAP.md`: the written part names the one confirmation and the hook.
- `docs/status/places/fix-round10-part0-leftovers.md`: this list.
