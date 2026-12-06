# Places list: fix/case-record-at-start (Round 18, Job 2: the case record at the start, and pages read it)

Branch `fix/case-record-at-start`, from main b96a4fcf. The behaviour (R2): the case record is created on the server when a signed-in person
first arrives at the first question; every page, form, PDF and AI call reads it by case id; the tab copy is only a buffer for unsent edits and
never a source of a fact.

## What the live checks on main showed (6 Dec 2026, preview of b96a4fcf, a fresh staging user each)

- Row at the first question: `tests/browser/acceptance/case-record-live.spec.ts` on main: ONE `cases` row with its `intakeCheckpoint` already exists at
  `/?path=small-claims` with nothing typed and no AI call: PASS on main. The row is made by `createCheckpointCase` called from `IntakeRecovery.tsx`
  `flush`, which the open of a new intake already triggers. So the creator is the one that exists; there is no second creator in the app (the orphan
  `app/api/cases/route.ts` is Job 6).
- Back / Forward / refresh sequence A1 (`back-forward-live.spec.ts`, chains 1:2 and 8b:10:11): 53 rows PASS, 0 FAIL on main.
- The owner's Chrome run of main f866bbe3 (PR #671): "Every Back, Forward and refresh loaded normally"; after a refresh the forms page repeated
  the same values. The memory failures in that run are pages showing DIFFERENT values for a fact (amount, dates, step, other party, form and fee):
  Job 4, not this job.

## The design

- The one creator stays `createCheckpointCase` (src/lib/case-system/intakeCheckpoint.ts), called from `IntakeRecovery.tsx` `flush`.
- The tab copy is renamed so its name says what it is: key `courtSimplifiedGuestIntakeSession` becomes `courtSimplifiedIntakeTabCopy`; the registry
  scope "guest" becomes "tab" (sessionStorage, dies with the tab); the constants lose "GUEST" (`TAB_COPY_KEY`, `TAB_COPY_STORAGE_KEY`,
  `TAB_STORAGE_KEYS`). The old key is registered as legacy so a browser clears it.
- The permanent live check `case-record-live.spec.ts` (row exists before anything is typed) joins the checks of this job.

## Every place (file:line at main b96a4fcf): who reads or writes the tab copy

- src/lib/case-system/intakeCheckpoint.ts:79 `readTabCopies` (read the copies), :136 `writeIntakeSession` (write): the owner of the tab copy.
- app/_components/IntakeRecovery.tsx:253 `readIntakeSession` (load: only what this tab has not saved wins over the saved case, `tabCopyOnLoad` :263), :301, :344 (`cache`), :762, :983 `latestIntakeSessionValue` (the unsaved-case warning).
- app/_components/HomeLocationGate.tsx:338 `writeIntakeSession` (the story and city go into the tab copy at the hand-off, then flush).
- app/login/page.tsx:137, :140 `readIntakeSession`, `writeIntakeSession` (an exact-flow return keeps its own tab copy).
- src/lib/case-system/storage/intakeStorageKeys.ts:96 (registry entry), :441 (constant), :428 (group), :456 (named list).
- src/lib/case-system/builderDraftStorage.ts:23 (second constant of the same key).
- Scripts and specs that name the key: scripts/verification/verifyResetIntake.ts:249, verifyTabCopy.ts:29,60,70, oneWriterAllowed.json:761, oneWriterBaseline.json:1090, tests/browser/harness/askOnce.ts:72,143, family-civil-intake-reliability.spec.ts:229, story-change-every-flow.spec.ts:126,367, walkthrough.spec.ts:35,79,132.
- None of these reads the tab copy as the source of a fact once a saved row exists: `tabCopyOnLoad` lets the saved case win except for text not yet sent.

## How searched

grep over app/ src/ scripts/ tests/ for `readIntakeSession`, `latestIntakeSessionValue`, `tabCopyOnLoad`, `writeIntakeSession`, `GUEST_INTAKE_SESSION_KEY`, `GUEST_INTAKE_SESSION_STORAGE_KEY`, `GUEST_STORAGE_KEYS`, `courtSimplifiedGuestIntakeSession`, `scope: "guest"`; grep for `sessionStorage` reads in app/ (the other session keys are the safety-notice mark and the like, not facts). Counts: 5 files in app/ and src/ read or write the tab copy; the rename touches 3 source files, 2 JSON lists, 2 suites and 5 specs or harness files.

## Owner

Tab copy: src/lib/case-system/intakeCheckpoint.ts (`readTabCopies`, `writeIntakeSession`, `tabCopyOnLoad`). The record: `createCheckpointCase` and `loadCheckpointCase` in the same file, read by `IntakeRecovery.tsx` and the case file reader.
