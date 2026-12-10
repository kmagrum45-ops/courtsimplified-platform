# The owner's round of 10 Dec 2026: status

The round's text sets the order:
1. Part 0, broken: its own PR, merged when its gates pass.
2. T1 and T2 in `docs/acceptance`.
3. Parts 1 to 5, PR by PR.

A PR with legal wording or a library entry waits for the owner (G7).

Each entry below is PROVEN, with the command or run that shows it, or NOT PROVEN.

## Part 0: broken (branch `fix/round10-part0`)

Places, causes and search: `docs/status/places/fix-round10-part0.md`.

### 0.1 Drafts crash: "Cannot access 'ep' before initialization"

- **Cause:** `app/cases/[id]/drafts/page.tsx` read `now` while drawing the page, before its `const` line. In the built bundle, `now` is named `ep`.
- **Fix:** `now` is declared above its first use.
- **Same fault elsewhere:** none. `no-use-before-define` was run over `app/` and `src/`, and each of the 7 hits inside a component was checked.
- **New live check:** rule (D) in `tests/browser/acceptance/small-claims-journeys.spec.ts` (`draftsOpen`).
  - It presses every draft kind's start button (`data-testid="draft-start"`).
  - It checks that the editor opens with no crash, then reopens each saved draft.

### 0.2 A case's details reached a new case

- **Cause, proven from code:** `parties.ts ownDetailsOfCases` and `withOwnCarried` copied the person's own name, address and phone from their other cases into a new case's Parties step.
- **Deleted:**
  - `ownDetailsOfCases` and `withOwnCarried`.
  - The acceptance rule that asked for the carry-over: the old (k) and (k0), and `ownAsks`.
- **New rule:** a new case never takes anything from another case.
  - The account's own email is the only thing offered, as one set: "From your account: is this you?" (Yes / No).
  - Pressing No changes nothing.
  - A case edit never writes to the account.
- **Checks:**
  - `test:fact-matrix` section 8.
  - `test:sc-flow-core` section 15.
  - Acceptance rule (k), "nothing from another case": it starts a second case after each story and looks for the first case's details.

### 0.3 One confirmation

- **Owner:** `src/lib/case-system/caseConfirmation.ts`.
  - In Small Claims, "Yes, this is right" is the confirmation. The gate refuses until no fact from the story is waiting for it, and its refusal says so (`CONFIRM_ON_TOGETHER_FIRST`).
  - In Small Claims, the gate no longer asks for a saved analysis. That is `needsSavedAnalysis`.
  - Civil and Family keep the review's Confirm. It is their only confirmation.
- **Kept, and why:** page 1's review stamp (`confirmedIntakeRevision`) is still the revision every Small Claims gate reads, because Civil and Family share it. It is no longer a separate thing the person must do.
- **Deleted:**
  - `noAnalysisFor`, from six routes.
  - The identity-only case read, `serverAuth.ts intakeIdentityOnly`.
  - Two stale entries in the case-file guard's allowed list.
- **Found on the way:** the safety halt was never loaded by the guidance gate, because the identity-only read left it out. The gate now reads the whole case, and `test:safety-pass-coverage` checks that it does.

### 0.4 "When it happened" save

- **Cause, proven:**
  - **Live:** on the preview, "July 2026" was saved and showed "Not known yet". The server answered 200, and nothing was said.
  - **In code:** the server's `normalised` dropped a rough time's words. "Not sure" then never replaces an answer, so a day held before (November 13) stayed.
- **Fix:**
  - The words are kept and read back.
  - Typed "I don't know" over an answer is refused in the box, with a message pointing to "Remove this answer".
  - A change held back by the server is said beside the answer, as well as at the top.
- **Check:** `test:deadline-date-keeps-when` section 5, in all three courts. It fails without the fix.

## T1 and T2

Not started. The story text is ours: the owner's exact Chrome text is not in the round. Each answer key is taken from the round's facts.

## Parts 1 to 5

Not started.

The story 24 phone Forms tab finding goes to Part 1:
- When the reading keeps no service date, the Forms tab shows no step card (`stepOfCase`, `requireConfirmedStage`).
- Page 2 still shows the step.
