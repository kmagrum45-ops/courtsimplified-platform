# Places: fix/round10-part0 (the owner's round of 10 Dec 2026, Part 0: broken)

Four facts. Each is listed with every place it is stored, worked out and shown, and the one owner.

## The fact

- **0.1** Opening or creating any draft (Chronology, Your story, Affidavit outline, Plaintiff's Claim 7A) crashes the
  page with "Cannot access 'ep' before initialization".
- **0.2** A new case's own party ("you") is filled from the account's other cases: name, street, postal code and phone,
  detail by detail.
- **0.3** After "Yes, this is right", "Check my case file" and the Exhibit book refuse with "Answer the initial
  questions, review your information and confirm it…".
- **0.4** Saving "July 2026" in "When it happened" on Your case, together closes the box with no message, and the old
  date stays.

## Every place

### 0.1 The draft's clock (`now`)

Stored: nowhere (a function).

Worked out: `app/cases/[id]/drafts/page.tsx:287`, `const now = () => new Date();`. It is declared below the early
`if (open) return` at `:266`.

Used, 4 places in the same file:
- `:210` `recordGiven`, which `freshOf` calls at `:243`.
  - `freshOf` runs while drawing an open draft: `shownDraft` at `:256`, called at `:269` and `:270`, and the `onUpdate`
    test at `:271`.
  - At that point `:287` has not run. Reading `now` there is the crash: `now` is read before it is defined
    (minified to `ep`).
- `:368`, `:379`, `:384`: the start buttons. These are in the list branch, after `:287`, so they are safe.

Cause: `#550` (a0da4af4) made an opened draft rebuild itself from the case while drawing (`shownDraft`, `freshOf`). That
rebuild reads `now`, which was declared for the list branch only.

Owner: the page. The fix moves `now` above its first use, `recordGiven`.

**Found by the new live check (rule (D)), on #723's preview, story 5.** "Defence (Form 9A)" did nothing when pressed: "3 drafts started, 2 on Your drafts".
- Cause: `src/lib/case-system/drafts/respondingDocumentDraft.ts` read `intake.extra`. A case started on the Small Claims pages has no saved `master.intakeData`, so the click handler threw, with no crash page because a click's error is not drawn. A probe shows it: `respondingDocumentDraft("small-claims", undefined, …)` threw "Cannot read properties of undefined (reading 'extra')".
- The drafts page also read `(master.intakeData as …).otherParty` at both call sites (`drafts/page.tsx:252`, `:381`).
- The same unguarded read was in `startingDocumentDraft.ts` (the civil and Family starting document).
- Fix: both builders read a missing intake as empty, and the call sites guard the read. `test:responding-draft` checks both.
- Left for Part 4 (forms): whether the Small Claims Defence draft should be built from the case record, as the claim draft is (`claimDraftOfRecord`), instead of the old saved intake.

### 0.2 The person's own details from other cases

Stored:
- Each case's own parties record: `master_result.intakeCheckpoint.sections.caseFile.parties`, written by
  `app/_components/caseWrite.ts:99` `writeParties`.
- Carried details are saved into the new case's record (`PartiesStep.tsx:158-165` `saveCarried`). So a carried value
  becomes that case's own value.

Worked out:
- `src/lib/case-system/parties/parties.ts:309` `OWN_CARRIED`: the details carried (name parts, street, city, province,
  postal code, phone, email).
- `:315` `ownDetailsOfCases`: newest case first, detail by detail. This is the mixing: T1's name and street, an older
  case's postal code and phone.
- `:334` `withOwnCarried`: fills each empty box of the person's own entry.

Read from other cases: `app/_components/PartiesStep.tsx:89-95`, a select of the account's 5 newest other cases' parties.

Shown:
- `PartiesStep.tsx:133` `withHeld`: the held record shown on the Parties step.
- `:158-165` `saveCarried`.
- The parties then feed every form and the case page through `caseFileOf`.

Words: none of its own. The values appear as the person's own, with "Change".

Owner: `parties.ts`. The new rule (owner, 10 Dec 2026) replaces rule (k) of 30 Nov 2026: a new case never takes anything
from another case. `OWN_CARRIED`, `ownDetailsOfCases`, `withOwnCarried`, the select and `saveCarried` are deleted.

The account: the only detail it holds is the sign-in email. No profile table is read anywhere: grep of
`profile|user_metadata|accountDetails` in app/ and src/. So the email is offered once, as "From your account: is this
you?", Yes or No, and never mixed with values from the story.

The account offer is Yes / No only, with no "I'm not sure" (`app/_components/UseSuggestion.tsx yesNoOnly`, used only there; the round names this offer, and is newer than the three choices of 14 Nov). It waits until the person's own entry shows no suggestion from the story, so the two sets never show together (`PartiesStep.tsx`, `own.length === 0`). Both were found by the PR #723 review.

Not changed: cases saved before this PR may already hold details the old code carried in. None is deleted: the owner's rule is "never delete data without yes", and there are no real cases before A2I.

Also changed, because they assert rule (k):
- `scripts/verification/verifyFactMatrix.ts:150-162`;
- `scripts/verification/verifyScFlowCore.ts:500-528`;
- `tests/browser/acceptance/rules.ts:43,200-207,460-498`;
- `tests/browser/acceptance/small-claims-journeys.spec.ts:816-818`;
- `docs/acceptance/small-claims-journeys.md:41,85-89`;
- `SITE_MAP.md:388`;
- `scripts/verification/verifyAcceptanceRules.ts:109-121`.

Found by the phone run on a717f052's preview: rule (k) failed story 8b for "Acceptance", story 8's last name, on the Forms
page. That word was Form 14B's title, "Acceptance of Offer to Settle", which is on every Forms page, not a carried detail.
The last name is now looked for in boxes only. The first name stands for the whole name in a page's text
(`rules.ts carriedFromCaseProblems`). Re-checked offline on that run's saved screens: 6416 rows, 0 failing.

### 0.3 The confirmation the gates read

**Cause (PROVEN from code and `test:intake-guidance-gate`).**

- Eleven guidance routes pass `currentAnalysis` with no `noAnalysisFor`, so the gate (`src/lib/security/intakeGuidanceGate.ts`) also wanted a saved AI analysis made for the confirmed answers (`guidanceIsCurrent`).
- A Small Claims case never has one: its next step is built from the record (`flow/stepFromRecord.ts`).
- So those routes refused every Small Claims case, whatever the person pressed. They are: assistant/law, case/review ("Check my case file"), case/strategy, cases/chat, generate-form, guided-assistant, rules/procedures, documents/analyse, documents/decision-help, exhibit-book, export.
- The old suite asserted that refusal for Small Claims (`verifyIntakeGuidanceGate.ts`, `verifyConfirmationRule.ts`).

**A second cause (the PR #723 review, then proven by code).**
- In Small Claims the Yes itself changes answers: it turns the story's facts into the person's answers.
- Any change after the confirmation cancels it (`intakeReview.ts reconcileReview`). `confirmedIntakeRevision` then reads "not confirmed".
- Page 2 re-stamps it (`CaseTogether.tsx useKeepConfirmed`), but only while page 2 stays open.
- Until then, every gate refused, and the case pages showed "Please review and confirm your information again" (`app/cases/[id]/layout.tsx`).
- Page 2 already treated such a case as confirmed once (`confirmedOnce = phase === "user-confirmed" || changedAfterConfirm`). The server did not.

**The one owner:** `src/lib/case-system/intakeReview.ts confirmedIntakeRevision`, which every gate, the case pages' layout (`caseGuidanceReady`) and the routes already read.
- Small Claims is confirmed once page 1 is finished, and stays confirmed when an answer changes after it (`changedAfterConfirm`), but only while page 1 is still finished (`pageOneFinished`: story and city, every essential question, answers made for this story).
  - The second review of #723 found the case: a story changed after the Yes, then "Start the questions again".
  - Without that condition, the case pages opened with page 1 unfinished. `test:intake-guidance-gate` checks this, and fails without the condition.
- Its only confirmation the person sees is "Yes, this is right".
  - A fact still waiting on that Yes fills no form box and counts no deadline. The case file keeps it out (`storyPendingAnswers`; check 21).
  - The case pages open before the Yes (owner, 9 Dec).
- Civil and Family keep their review's Confirm, asked again after a change.
- `needsSavedAnalysis` (same file) decides once, by court, whether a saved analysis is needed: never for Small Claims. `caseGuidanceReady` reads it too.

**Tried first and taken back:** a refusal while a story fact waited on the Yes (`caseConfirmation.ts`).
- The live run on #723's preview showed that it broke page 2. Its next step read "We could not load this just now" (`/api/case/stage-answer`, 409), on stories 1, 5 and T2.
- The review found that the case pages fetched quietly empty before the Yes.
- The file is deleted. It was only a copy of `confirmedIntakeRevision` once that refusal went.

**What reads it:**

- `withConfirmedGuidance`, before the work and again after it.
- Small Claims refusals:
  - page 1 not finished: `flowCopy.ts CONFIRM_ON_TOGETHER_FIRST`;
  - the answers changed while the route ran, or this tab has not saved them yet, or sent no revision: `ANSWERS_CHANGED_TRY_AGAIN`, never "confirm again".
- "Every gate reads it" is met through the case file: a fact waiting on the Yes fills no form box (`formContext.ts`, `generate-form`) and counts no deadline (`stepDeadlines`). No gate refuses for it, so the case pages open before the Yes (9 Dec).
- `app/cases/[id]/layout.tsx` (`caseGuidanceReady`).
  - In Small Claims, the case pages' gate no longer shows the old review's screens ("Please review and confirm your information again", "Review your initial information").
  - A case whose page 1 is not finished says that instead, with the way back: `flowCopy.ts QUESTIONS_NOT_FINISHED_HEADING`, `QUESTIONS_NOT_FINISHED`, `CONTINUE_QUESTIONS`.

**Deleted:**

- The `noAnalysisFor` option (6 route uses: case/read, case/stage-answer, cases/events, cases/form-applicability ×2, workspace/organisation) and its imports.
- The identity-only read in `serverAuth.ts getAuthenticatedOwnedCase` (`intakeIdentityOnly`), whose one user was the gate.

**Found while tracing, fixed in the same line:**

- That identity-only read ignored the gate's `masterKeys`. So the halt marker and the saved check (decision 3, 8 Dec) were never loaded by the gate, and `caseHalted` there always read false.
- `test:safety-pass-coverage` checked only that the key names were in the gate's source text.
- The gate now reads the whole case, and `test:intake-guidance-gate` checks that its read carries the halt.

**Kept, and why:**

- The review's own confirm (`intakeReview.ts transitionReview`, `reviewPhase`) stays.
  - It is Civil's and Family's only confirmation.
  - For Small Claims it is the stamp page 1 writes by itself ("Show me my case", `CaseQuestions.tsx:199`). Nobody presses it as a confirmation.
- `CaseTogether.tsx useKeepConfirmed` still re-stamps after a page-2 edit. The gates no longer depend on it.
  - Deleting it would leave `reviewPhase` at "changed" for page 1's review, which says "You changed an answer, so please review and confirm again".
  - That is the next piece of the old confirmation to remove for Small Claims, reported rather than done here.
- Still worded for the old review, not reached by a Small Claims case once page 1 is finished:
  - `app/forms/FormsWorkspace.tsx:885`: "Confirm your initial information before receiving case-specific forms guidance".
  - `app/dashboard/page.tsx:119`: "Complete initial intake and review".
- `app/forms/FormsWorkspace.tsx:524` still reads `guidanceIsCurrent`, so for Small Claims it never loads its own recommendations. That filler is deleted in 4.4.

**How searched:**

- grep `confirmedIntakeRevision|reviewPhase|user-confirmed|withConfirmedGuidance\(|noAnalysisFor|intakeIdentityOnly|guidanceIsCurrent|caseGuidanceReady`.
- grep the words "Answer the initial questions, review your information".
- 20 routes call the gate (`test:intake-guidance-gate`'s list).

### 0.4 A refused save says nothing

**Cause, proven.**
- **Live:** on the preview of 971ba59a (the T2 story), "When it happened" showed "July 2026 (day not given yet)".
  - After Change → Save, it showed "Not known yet".
  - The server answered 200. No alert was shown.
- **In code:**
  - A rough time is held as state "unsure" with its words.
  - `src/lib/case-system/caseFile/factRecord.ts normalised` dropped the words.
  - `src/lib/case-system/caseFile/caseFile.ts applyFactRecords` applied "unsure" with no value.
  - The rule "not sure never overwrites an answer" (`factRecord.ts applyFactWrites`) then kept a day held before it, unchanged and with no word said. That was the owner's case: November 13 stayed.
- **Unit:** `test:deadline-date-keeps-when` section 5, in all three courts.
  - Before the fix, 5a and 5b fail.
  - The 5c control passes either way.

Places:
- `factRecord.ts normalised`: an "unsure" write keeps its words, unless they are only "I don't know".
- `factRecord.ts applyFactWrites`: only a bare "not sure", with no words, leaves an answer standing.
- `caseFile.ts applyFactRecords`: an "unsure" record with words reads as those words (the rough-time wording follows).
- `app/_components/ChangeAnswer.tsx`, the only caller of `caseWrite.ts writeChange`:
  - Typed "I don't know" over a held answer is refused in the box. The box stays open and shows `askCopy.ts CHANGE_DONT_KNOW_KEEPS`, which points to "Remove this answer".
  - A change the server held back, because a newer save came from another tab, is said beside the answer: `role="alert"`, `CHANGE_NOT_SAVED`. It also shows at the top (`NotSavedYet`).
- `app/_components/NotSavedYet.tsx words()`: a held-back saved answer that is a rough time shows its words, not "not sure".
- Found by the PR #723 review:
  - A typed answer the case file cannot read for the fact (for example "about five hundred" as the amount, or "the landlord" as a name) was never sent (`pendingFacts.ts pendingWrites`, `readable`), and the box closed silently. "Change" now refuses by the same test (`readable`, exported, the one test) and says what to write (`askCopy.ts CHANGE_NOT_READABLE`). Checked by `test:change-path` section 6.
  - `caseFile.ts applyFactRecords`: a rough time saved from a page-1 question was not counted as that place's answer (`fromPlace`), so it came back after "Start the questions again". Checked by `test:deadline-date-keeps-when` 5d, which fails without the fix.
- Every other way a save can be refused already says so:
  - A refused request: `IntakeRecovery.tsx`, `sendFacts` → `failure`.
  - A dated answer the date check refuses: `dateAnswerCheck`, shown as the box's note.

## Owner

- **0.1:** the drafts page itself (`app/cases/[id]/drafts/page.tsx`): `now` is declared above its first use.
  - The draft builders read a missing saved intake as empty: `src/lib/case-system/drafts/respondingDocumentDraft.ts` and `src/lib/case-system/drafts/startingDocumentDraft.ts`. Checked by `scripts/verification/verifyRespondingDraft.ts`.
- **0.2:** `src/lib/case-system/parties/parties.ts`.
  - `accountEmailToOffer` is the only thing a new case takes from outside itself: the account's own email, offered with Yes / No.
  - The words are `src/lib/case-system/copy/suggestionCopy.ts FROM_YOUR_ACCOUNT`.
  - `app/_components/PartiesStep.tsx` draws the offer and reads no other case. `app/_components/UseSuggestion.tsx` gives it Yes / No only (`yesNoOnly`).
- **0.3:** `src/lib/case-system/intakeReview.ts` (`confirmedIntakeRevision`, `needsSavedAnalysis`, `caseGuidanceReady`), read by
  `src/lib/security/intakeGuidanceGate.ts` and `app/cases/[id]/layout.tsx`. `src/lib/case-system/caseConfirmation.ts` is deleted.
  - The refusals' words are `src/lib/case-system/copy/flowCopy.ts` (`CONFIRM_ON_TOGETHER_FIRST`, `ANSWERS_CHANGED_TRY_AGAIN`).
  - The checks: `scripts/verification/verifyIntakeGuidanceGate.ts`, `verifyConfirmationRule.ts`, `verifyScFlowCore.ts` (check 21).
  - The gate reads the whole case through `src/lib/supabase/serverAuth.ts getAuthenticatedOwnedCase`, whose identity-only read is deleted.
  - The route files changed only to drop `noAnalysisFor`: `app/api/case/read/route.ts`, `app/api/case/stage-answer/route.ts`,
    `app/api/cases/events/route.ts`, `app/api/cases/form-applicability/route.ts` and `app/api/workspace/organisation/route.ts`.
  - `src/lib/case-system/flow/stepFromRecord.ts` changed in its comment only.
- **0.4:**
  - What a write keeps: `src/lib/case-system/caseFile/factRecord.ts normalised` (the server) and `src/lib/case-system/caseFile/caseFile.ts applyFactRecords` (the reading back).
  - What the box says: `app/_components/ChangeAnswer.tsx`, with the words in `src/lib/case-system/copy/askCopy.ts` (`CHANGE_DONT_KNOW_KEEPS`, `CHANGE_NOT_READABLE`, `CHANGE_NOT_SAVED`), refusing by `src/lib/case-system/caseFile/pendingFacts.ts readable`.
  - `app/_components/NotSavedYet.tsx` shows the words.
  - The checks: `scripts/verification/verifyDeadlineDateKeepsWhen.ts` (section 5) and `scripts/verification/verifyChangePath.ts` (section 6).
- **Checks changed because their subject moved:**
  - `scripts/verification/caseFileGuardAllowed.json`: two row-124 entries ("review confirmed", `fl.reviewFlags`) are deleted, for `intakeGuidanceGate.ts` and `serverAuth.ts`. Those files no longer read the review flags.
  - `scripts/verification/verifySafetyPassCoverage.ts`: the gate's halt check now reads that the gate loads the whole case (0.3), not only the key names in its source.
  - `scripts/verification/verifySuggestionsOffered.ts`: declares the one Yes/No-only offer, `YES_NO_ONLY` (0.2).
  - `tests/browser/acceptance/reevaluate.ts`: re-checks the new rule (k) offline (0.2).

## How searched

- 0.1:
  - Read `drafts/page.tsx` in full for a `const` read before its line; ran `git log -L` on `:210`, `:256` and `:287`.
  - The same kind of fault elsewhere: ran `@typescript-eslint/no-use-before-define` (variables: true) over app/ and src/.
    - It flags the old page at `:210` and passes the fixed one.
    - 89 hits in all. The 82 others are module-level names, which run after the module has loaded.
    - 7 are inside a component, and each was checked:
      - `PartiesStep.tsx:133`: `withHeld` is first called at `:137`, after `:135`.
      - `CivilIntake.tsx:614` and `EventCandidateSurface.tsx:186`: event handlers.
      - `StageAnswerPanel.tsx:1722`: called only inside a request at `:1799`.
      - `builder/page.tsx:1034` and `:1500`: async callbacks.
      - `IntakeRecovery.tsx:371` and `:416`: after an `await`.
    - None is read while a page is drawn before its line. The drafts page was the only one.
- 0.2: grep `profile|user_metadata|accountDetails|ownDetails` in app/ and src/; grep `ownDetailsOfCases|withOwnCarried|rule (k)` in app/,
  src/, scripts/, tests/, docs/ and SITE_MAP.md; grep `localStorage|sessionStorage` (no "you" copy is kept there);
  grep `autoComplete=` (the party boxes carry none).
- 0.3: grep `confirmedIntakeRevision|reviewPhase|user-confirmed|withConfirmedGuidance(`; grep the words "Answer the
  initial questions, review your information".
- 0.4:
  - Read `ChangeAnswer.tsx`, `caseWrite.ts writeChange`, `IntakeRecovery.tsx sendFacts` and `factRecord.ts applyFactWrites`.
  - grep `writeChange(` (one caller) and `<NotSavedYet` (drawn once, in `IntakeRecovery.tsx`).
  - Reproduced live with a one-off browser step, not committed.
