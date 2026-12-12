# Places: a saved case's one record, and its one story (Part 1.4)

## The fact

Site owner, round of 10 Dec 2026, Part 1.4: "Case file: 'What happened, in your words: … Not recorded.' while the story is
saved; no amount, no claim number. Read the one case record." Owner, 11 Dec 2026 (after the kind short names review): the one
case file carries the AI reading for every screen and AI context, before the kind short names and Part 2 build on it.

Two facts, each with more than one owner before this change:

1. **The record a saved-case screen shows.** The case page, its layout and the case facts panel each built it with their own
   copy of `flowCaseFileOf(readCheckpoint(...), master, true)`; the Case file page built `caseFileOfMaster` and joined one fact
   (who the other side is) from a second `flowCaseFileOf`. So an amount the AI reading held showed on the Overview and not on
   the Case file page.
2. **The story.** `caseFile.ts storyOfFile(file)` (the checkpoint's story, else `storyOfMaster`: the saved checkpoint's, else
   the RAW labelled record `intakeData.facts`, "Court path: ... / Main story: ...") and `userStory.ts userStory(intake)` (the
   older intake fields only). The Case file page read `userStory(intake)` and said "Not recorded." for a story saved in the
   checkpoint only, which is how every case is saved now.

Courts: every saved case (Small Claims, Civil, Family), both sides.

## Owner

- The record a saved-case screen shows: `src/lib/case-system/flow/flowCaseFile.ts shownCaseFileOfMaster(master, courtPath)`
  (new): `flowCaseFileOf` over the saved case's own checkpoint, signed in (guests have no saved cases).
- The person's own record (every form box, deadline and save): `src/lib/case-system/caseFile/caseFileOfMaster.ts
  caseFileOfMaster`, UNCHANGED. Found while building this: the reading's values in the shown file are offers (source "story",
  confirmed false) that `caseFile.ts confirmedOnly` does not take out (it takes out `storyPending` marks only), and
  `getCaseValues` (`app/api/generate-form/route.ts`) fills the amount box from `heldWordsOf(caseFileOfMaster(...))`. Putting the
  reading into `caseFileOfMaster` would have filled form boxes with unconfirmed story values (check 21), and `factSave.ts` would
  have dropped a person's "I'm not sure" on an offer as already answered. So screens read the shown file, and forms, deadlines
  and saves the person's own record; `test:one-case-record` checks both ways.
- The story: `src/lib/case-system/caseFile/caseFile.ts storyOfFile(file)` (the text as saved, for readers that match quotes),
  whose saved-case fallback (`savedStory`) is now the saved checkpoint's story, else the person's words through `userStory`
  (never the raw labelled record); and `caseFile.ts:1453 storyWordsOfFile(file)` (new), the person's words only
  (`personWords.ts personWordsOnly`: a site question saved inside the story the old way, before 19 Nov 2026, taken out, as
  `userStory` does) for everything that SHOWS the story, drafts it, or gives it to the AI as the person's words. Found by the
  separate review: `storyOfFile` alone would have shown those questions as the person's words.

## Every place

Changed:
- `src/lib/case-system/flow/flowCaseFile.ts` — `shownCaseFileOfMaster` added.
- `src/lib/case-system/caseFile/caseFile.ts:646` — `savedStory`: the saved checkpoint's story, else `userStory(intakeData)`;
  `:1453` `storyWordsOfFile` added.
- `app/cases/[id]/page.tsx` — one `ownFile` (`caseFileOfMaster`) and one `shownFile` (`shownCaseFileOfMaster`) built once,
  replacing 9 `caseFileOf(readCheckpoint(...))` and 2 `flowCaseFileOf(readCheckpoint(...))` calls (lines 137, 140, 233, 282,
  285, 290, 291, 295, 296, 406 x2).
- `app/cases/[id]/layout.tsx:276` — the gate's "What we have so far" reads `shownCaseFileOfMaster`.
- `app/cases/_components/CaseFactsPanel.tsx:22` — reads `shownCaseFileOfMaster`.
- `app/cases/[id]/case-file/page.tsx` — the one shown file (was two joined); the story from `storyWordsOfFile` (was
  `userStory(intake)`, "Not recorded."); "What you want" from the file's `wants`, the older `intakeData.goal` only when the file
  holds nothing (`heldWordsOf`: a removal or "not sure" never brings the older copy back); the amount and what they want say
  "from your story" when they are the reading's offer.
- `src/lib/case-system/caseRecord.ts:161, 198` — `.story` and the prefill's `facts` from `storyWordsOfFile`.
- `src/lib/case-system/caseReview/caseReview.ts:267` — the story from `storyWordsOfFile`.
- `app/api/assistant/law/route.ts:123`, `app/api/case/strategy/route.ts:78` — the story from the case record (`record.story`).
- `app/builder/_components/IntelligenceOverviewPanel.tsx:163, 375, 477` — the story from `storyWordsOfFile(caseFile)`, the
  intake's words only with no case file.
- `src/lib/case-system/drafts/startingDocumentDraft.ts:85` — `storyWordsOfFile(file)` when given.
- `src/lib/case-system/drafts/respondingDocumentDraft.ts:83` and `app/cases/[id]/drafts/page.tsx:252, 381` — the drafts page
  passes `storyWordsOfFile` of its case file.
- The same own-record builder written out again, folded into `caseFileOfMaster`: `src/lib/case-system/caseFile/stepDeadlines.ts:108, 180`,
  `app/api/cases/position/route.ts:96`, `src/lib/case-system/guided-assistant/answeredInStory.ts:49`.
- `scripts/verification/caseFileGuardAllowed.json` — 5 stale `sy.userStory` entries deleted (the guard asks for it).
- `scripts/verification/screensReadRecordAllowed.json` — three raw-read counts lowered (the overview 3 to 1, the Case file page 2
  to 1, `caseRecord.ts` 9 to 7), their reasons made true (the suite asks for it).
- Checks that pinned the old text, rewritten to assert the property: `scripts/verification/verifyUserStory.ts` (the pages show
  the story through a reader of the person's words, `userStory` or `storyWordsOfFile`, never the story as saved; plus
  `storyWordsOfFile` takes a site question out, with a self-test that the fixture holds one),
  `scripts/verification/verifyNotSureNeverAsked.ts` 7 and 9 (the stage card and the step page get the person's own record:
  `caseFileOf(` or the case page's `ownFile` built by `caseFileOfMaster`), `scripts/verification/verifyChrome545Round.ts` B7
  (the Case file page reads a saved-case builder).
- `tests/browser/acceptance/small-claims-journeys.spec.ts` — the live run opened the Case file page but checked only its
  deadlines; two rules added there for every story: (P) the saved story is shown (never "Not recorded."), and (P) every amount
  the case page shows is on the Case file page.
- `scripts/verification/verifyOneCaseRecord.ts` (new, `test:one-case-record`, in CI), `package.json`,
  `.github/workflows/courtsimplified-ci.yml`, `SITE_MAP.md`, `docs/VERIFICATION_SUITES.md`.

Already on `caseFileOfMaster` and deliberately left there (form boxes, deadlines, saves, the side and the AI's fact text):
`app/cases/[id]/forms/page.tsx:39`, `app/cases/[id]/drafts/page.tsx:184, 244, 380`, `app/api/generate-form/route.ts:515, 546,
1205`, `app/api/workspace/exhibit-book/route.ts:157`, `app/cases/_components/CaseHomeContext.tsx:85`,
`src/lib/case-system/caseRecord.ts:121, 192`, `src/lib/case-system/caseFile/aiContext/savedCase.ts:48`,
`src/lib/case-system/caseStep.ts:75, 116`, `src/lib/case-system/forms/formsStage.ts:21`,
`src/lib/case-system/forms/applicabilitySuggestions.ts:185`, `src/lib/case-system/parties/partiesHeld.ts:18`,
`src/lib/case-system/caseFile/factSave.ts:46, 118`, `src/lib/case-system/caseReview/caseReview.ts:256`.

The AI context of a saved case (`aiContext/savedCase.ts`) keeps the person's own record: the AI already gets the story itself,
and its prompt labels only `storyPending` values "from the story, not yet confirmed", so the shown file's offers would reach
it unlabelled. Labelling them is its own change, listed for the owner with the kind short names (which read the reading).

Not in this change (the in-progress builder, before a case is saved; its one owner is `useFlowRecord`): `app/builder/page.tsx`
(8 `caseFileOf`, 11 `userStory`), `CivilIntake.tsx`, `FamilyIntake.tsx`, `FamilyStatusTriage.tsx`, `GuidedFormChat.tsx`,
`SourcedQuestions.tsx`, `CourtAssistantChat.tsx`, `app/_components/*` (AskedField, caseWrite, ChangeAnswer, HomeLocationGate,
IntakeRecovery, IntakeReviewPanel, NotAnsweredYet, OtherPartySuggestion, PartiesStep), `intakeReview.ts` (deliberately the
person's own record), the guided assistant's `conversationIntelligenceEngine.ts:2132` and `guidedAssistantOrchestrator.ts:1053,
1062`, `app/api/cases/events/route.ts:356` (`storyOfMaster`, which matches event quotes against the story). Listed for the next PR.

Found, not changed: the Overview's "Case strategy (beta)" card shows only when `intake.facts` is set
(`IntelligenceOverviewPanel.tsx`), so a case whose story is in the checkpoint only never shows it. Showing it is a visible new
feature (it calls the AI on click); left for the owner to decide.

Found by the separate review, other facts still read from older copies on saved-case screens (each its own fact, not the story
or the shown record; listed for the cleanup after Part 2): the drafts' amount and requested outcome
(`startingDocumentDraft.ts:76` `extra.amountClaimed`, `:87` and `respondingDocumentDraft.ts:87` `intake.goal`); the generated
form's facts box falls back to `data.facts` / `extra.story` (`app/api/generate-form/route.ts:575-579`); a case page block gated
on `intake.facts` (`app/cases/[id]/page.tsx:178`).

The folded own-record builders (`stepDeadlines.ts`, the position route) differ from before only when the court argument is null
or not a court: `caseFileOfMaster` then takes the court from the checkpoint or the intake (`areaOfMaster`) and reads the
checkpoint, where the copies read none. It is still the person's own record, so check 21 holds.

The claim number: no fact holds it in the case record ("The claim number is not held in the case record yet", formBoxCopy.ts
claimNumberNotHeld). It is added with Part 2 (the story and documents fill the record), never invented here.

## How searched

- `grep -rn "caseFileOf(\|caseFileOfMaster(\|flowCaseFileOf(" app src`: 41 files, about 80 calls, each classed above.
- `grep -rn "userStory(" app src`: 22 callers; `grep -rn "storyOfMaster(" app src`: 2.
- `grep -rn "storyText || \|savedStory" src app/cases`.
- `grep -rn "confirmedOnly\|heldWordsOf" app src`: what keeps a story value out of a form box.
- Words on screen: "Not recorded.", "What happened, in your words", "What you want", "Not known yet".
