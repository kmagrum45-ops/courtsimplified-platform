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

Also changed, because they assert rule (k):
- `scripts/verification/verifyFactMatrix.ts:150-162`;
- `scripts/verification/verifyScFlowCore.ts:500-528`;
- `tests/browser/acceptance/rules.ts:43,200-207,460-498`;
- `tests/browser/acceptance/small-claims-journeys.spec.ts:816-818`;
- `docs/acceptance/small-claims-journeys.md:41,85-89`;
- `SITE_MAP.md:388`.

### 0.3 The confirmation the gates read

**Cause (PROVEN from code and `test:intake-guidance-gate`).**

- Eleven guidance routes pass `currentAnalysis` with no `noAnalysisFor`, so the gate (`src/lib/security/intakeGuidanceGate.ts`) also wanted a saved AI analysis made for the confirmed answers (`guidanceIsCurrent`).
- A Small Claims case never has one: its next step is built from the record (`flow/stepFromRecord.ts`).
- So those routes refused every Small Claims case, whatever the person pressed. They are: assistant/law, case/review ("Check my case file"), case/strategy, cases/chat, generate-form, guided-assistant, rules/procedures, documents/analyse, documents/decision-help, exhibit-book, export.
- The old suite asserted that refusal for Small Claims (`verifyIntakeGuidanceGate.ts`, `verifyConfirmationRule.ts`).

**The one owner:** `src/lib/case-system/caseConfirmation.ts`.

- `caseConfirmation` decides the confirmation:
  - Small Claims: page 1 finished, and no fact read from the story still waiting on "Yes, this is right" (`storyPendingAnswers`, which that Yes clears).
  - Civil and Family: their review's Confirm.
- `needsSavedAnalysis` decides once, by court, whether a saved analysis is needed. It is never needed for Small Claims.

**What reads it:**

- `withConfirmedGuidance`, before the work and again after it.
- The refusal for Small Claims is `flowCopy.ts CONFIRM_ON_TOGETHER_FIRST`.

**Deleted:**

- The `noAnalysisFor` option (6 route uses: case/read, case/stage-answer, cases/events, cases/form-applicability ×2, workspace/organisation) and its imports.
- The identity-only read in `serverAuth.ts getAuthenticatedOwnedCase` (`intakeIdentityOnly`), whose one user was the gate.

**Found while tracing, fixed in the same line:**

- That identity-only read ignored the gate's `masterKeys`. So the halt marker and the saved check (decision 3, 8 Dec) were never loaded by the gate, and `caseHalted` there always read false.
- `test:safety-pass-coverage` checked only that the key names were in the gate's source text.
- The gate now reads `GATE_KEYS`, and `test:intake-guidance-gate` checks that the select carries the halt and that it comes back.

**Kept, and why:**

- The review's own confirm (`intakeReview.ts transitionReview`, `confirmedIntakeRevision`, `reviewPhase`) stays.
  - It is Civil's and Family's only confirmation.
  - For Small Claims it is the revision stamp page 1 writes automatically ("Show me my case", `CaseQuestions.tsx:199`; again after a page-2 edit, `CaseTogether.tsx useKeepConfirmed`). The later checks compare against it.
  - Deleting it for Small Claims means rewriting the revision checks for that court. That is not one small PR, so it is reported, not done.
- The case pages' own gate (`caseGuidanceReady`, `app/cases/[id]/layout.tsx:255`, dashboard) still opens a Small Claims case once page 1 is finished. This is because the owner's decision of 9 Dec has every case page show "If <date> is right…" while a story date waits on that Yes.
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
- Every other way a save can be refused already says so:
  - A refused request: `IntakeRecovery.tsx`, `sendFacts` → `failure`.
  - A dated answer the date check refuses: `dateAnswerCheck`, shown as the box's note.

## Owner

- **0.1:** the drafts page itself (`app/cases/[id]/drafts/page.tsx`): `now` is declared above its first use.
- **0.2:** `src/lib/case-system/parties/parties.ts`.
  - `accountEmailToOffer` is the only thing a new case takes from outside itself: the account's own email, offered with Yes / No.
  - The words are `src/lib/case-system/copy/suggestionCopy.ts FROM_YOUR_ACCOUNT`.
  - `app/_components/PartiesStep.tsx` draws the offer and reads no other case.
- **0.3:** `src/lib/case-system/caseConfirmation.ts` (`caseConfirmation`, `needsSavedAnalysis`), read by
  `src/lib/security/intakeGuidanceGate.ts`.
  - The refusal's words are `src/lib/case-system/copy/flowCopy.ts CONFIRM_ON_TOGETHER_FIRST`.
  - The gate reads the whole case through `src/lib/supabase/serverAuth.ts getAuthenticatedOwnedCase`, whose identity-only read is deleted.
  - The route files changed only to drop `noAnalysisFor`: `app/api/case/read/route.ts`, `app/api/case/stage-answer/route.ts`,
    `app/api/cases/events/route.ts`, `app/api/cases/form-applicability/route.ts` and `app/api/workspace/organisation/route.ts`.
  - `src/lib/case-system/flow/stepFromRecord.ts` changed in its comment only.
- **0.4:**
  - What a write keeps: `src/lib/case-system/caseFile/factRecord.ts normalised` (the server) and `src/lib/case-system/caseFile/caseFile.ts applyFactRecords` (the reading back).
  - What the box says: `app/_components/ChangeAnswer.tsx`, with the words in `src/lib/case-system/copy/askCopy.ts` (`CHANGE_DONT_KNOW_KEEPS`, `CHANGE_NOT_SAVED`).
  - `app/_components/NotSavedYet.tsx` shows the words.
  - The check: `scripts/verification/verifyDeadlineDateKeepsWhen.ts`, section 5.
- **The round's status:** `docs/status/round-10dec.md`.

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
