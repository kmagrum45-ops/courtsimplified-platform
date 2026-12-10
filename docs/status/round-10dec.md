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
- **What it found on #723's first preview (story 5):** "Defence (Form 9A)" did nothing when pressed.
  - The draft builder read the old saved intake, which a Small Claims case started on the new pages does not have, and its click stopped there.
  - Both draft builders now read a missing intake as empty (`test:responding-draft`).

### 0.2 A case's details reached a new case

- **Cause, proven from code:** `parties.ts ownDetailsOfCases` and `withOwnCarried` copied the person's own name, address and phone from their other cases into a new case's Parties step.
- **Deleted:**
  - `ownDetailsOfCases` and `withOwnCarried`.
  - The acceptance rule that asked for the carry-over: the old (k) and (k0), and `ownAsks`.
- **New rule:** a new case never takes anything from another case.
  - The account's own email is the only thing offered, as one set: "From your account: is this you?" (Yes / No only, no "I'm not sure").
  - It is never shown beside a suggestion from the story.
  - Pressing No changes nothing.
  - Cases saved before this PR may still hold details carried in from other cases. Nothing is deleted without the owner's yes.
  - A case edit never writes to the account.
- **Checks:**
  - `test:fact-matrix` section 8.
  - `test:sc-flow-core` section 15.
  - Acceptance rule (k), "nothing from another case": it starts a second case after each story and looks for the first case's details.

### 0.3 One confirmation

- **Two causes:**
  - The gate wanted a saved AI analysis, which a Small Claims case never has.
  - The Yes itself changes answers, and any change cancelled page 1's stamp. Every gate then refused until page 2 re-stamped it, which it did only while page 2 stayed open.
- **Owner:** `intakeReview.ts confirmedIntakeRevision`, read by every gate, the case pages and the routes.
  - Small Claims is confirmed once page 1 is finished, and stays confirmed after a change. "Yes, this is right" is the only confirmation the person sees.
  - A fact still waiting on that Yes fills no form box and counts no deadline (check 21).
  - The case pages open before the Yes (9 Dec).
  - Civil and Family keep their review's Confirm.
  - `needsSavedAnalysis`: never needed for Small Claims.
- **Tried first and taken back:** refusing while a story fact waited on the Yes. On the preview it broke page 2, whose next step read "could not load this just now".
- **Deleted:**
  - `caseConfirmation.ts`.
  - `noAnalysisFor`, from six routes.
  - The identity-only case read, `serverAuth.ts intakeIdentityOnly`.
  - Two stale entries in the case-file guard's allowed list.
- **Still to remove for Small Claims (reported, not done):**
  - page 2's re-stamp (`useKeepConfirmed`);
  - the old review's words on the Forms page (`FormsWorkspace.tsx:885`) and the dashboard (`:119`).

  A Small Claims case past page 1 does not reach these.
- **Found on the way:** the safety halt was never loaded by the guidance gate, because the identity-only read left it out. The gate now reads the whole case, and `test:safety-pass-coverage` checks that it does.

### 0.4 "When it happened" save

- **Cause, proven:**
  - **Live:** on the preview, "July 2026" was saved and showed "Not known yet". The server answered 200, and nothing was said.
  - **In code:** the server's `normalised` dropped a rough time's words. "Not sure" then never replaces an answer, so a day held before (November 13) stayed.
- **Fix:**
  - The words are kept and read back.
  - Typed "I don't know" over an answer is refused in the box, with a message pointing to "Remove this answer".
  - A change held back by the server is said beside the answer, as well as at the top.
  - An answer the case file cannot read for the fact (for example "about five hundred" as the amount) is refused in the box with what to write. Before, it closed the box and was never sent.
- **Check:** `test:deadline-date-keeps-when` section 5, in all three courts. It fails without the fix.

## T1 and T2

Not started. The story text is ours: the owner's exact Chrome text is not in the round. Each answer key is taken from the round's facts.

## Parts 1 to 5

Not started.

The story 24 phone Forms tab finding goes to Part 1:
- When the reading keeps no service date, the Forms tab shows no step card (`stepOfCase`, `requireConfirmedStage`).
- Page 2 still shows the step.
