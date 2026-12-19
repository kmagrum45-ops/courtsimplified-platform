# Places list: fix/case-file-details

## The fact

What "What we have so far" lists for the parties and the court office, and where the Communication log is printed (owner,
round of 18 Dec 2026, E7: "Case file: court office address, every party's phone and email, the business name, Stoneline's
details, and a Communication log section").

- The business name was done in E3 (#875). It shows as "Business name or other name you use" (`ownPartyLines`).
- The person's own phone and email were already listed (`ownPartyLines`).
- Missing until now:
  - the court office's address;
  - the other party's phone and email;
  - the details of the party the person's own claim is against (T2: Stoneline): address, phone and email;
  - a Communication log section of its own on the Case file page. Log entries were mixed into "Steps you recorded".

## Every place

### Stored (3)

- The other party's details: the parties record, `file.parties.list` (the Parties step, `app/_components/PartiesStep.tsx`;
  `src/lib/case-system/parties/parties.ts:24` `PARTY_DETAILS`: phone, email, street ...).
- The own claim's party: the answers under `sc-own-claim-against:` (`src/lib/case-system/forms/maps/form10A.ts:91`
  `OWN_CLAIM_PARTY_ID`), typed in `app/builder/_flow/OwnClaimPartyBoxes.tsx`.
- The court office: the answer `sc-court-office` (`src/lib/case-system/caseFile/courtCity.ts:21`). Its address is in the
  courts' own location list (`src/lib/content-library/courts/courtLocations.ts`, `SMALL_CLAIMS_OFFICES` in `courtCity.ts:34`).

### Worked out (5)

- `src/lib/case-system/caseFile/courtCity.ts:95` `courtOfficeOf`, `:48` `smallClaimsOfficeOf`. **New here:**
  `heldSmallClaimsOffice(file)`, the office the case holds, with its address and phone. It is the one place, and
  `forms/mapHelpers.ts:60`'s local `officeOfCase` (the forms' court office address and phone boxes) now calls it.
- `src/lib/case-system/caseFile/otherParty.ts` `otherPartyOf`: the other party (unchanged).
- `src/lib/case-system/parties/ownClaimParty.ts` `ownClaimAgainstOf`, `heldOwnClaimPartyName`: whom the own claim is
  against, by name. **New here:** `heldOwnClaimPartyDetails(file)`, the saved address, phone and email of the someone else.
- `src/lib/case-system/caseFile/storyLines.ts:117` `heldExtraLines`, `:149` `ownPartyLines`. **Changed here:** they add
  the court office address under the court office line, the other party's phone and email, and the own claim's party's
  address, phone and email under "Who your own claim is against".
- `src/lib/case-system/communications/communicationLog.ts` `recordedSteps`: events and log entries in one list
  (unchanged; the Case file page now prints events and log entries in two sections).

### Shown (4)

- `app/cases/_components/CaseFilePanel.tsx:98` (`extras`), drawn by `CaseFactsPanel` on:
  - the case page (`app/cases/[id]/page.tsx`);
  - the Forms tab;
  - the Case file page (`app/cases/[id]/case-file/page.tsx:165`, printed).

  The new lines appear in all three, as the same lines.
- `app/cases/[id]/case-file/page.tsx:230-250` "Steps you recorded". **Changed here:** events only, and a new
  "Communication log" section after it (the log's entries by day, each with its document by exhibit and label, D5).
- Page 2 (`CaseTogether.tsx`, `flow/reviewLines.ts:69` through `flowAnswerLines`): **not changed**. These lines are added
  to `heldExtraLines` only, not to `flowAnswerLines`, so page 2 does not get longer.
- The forms' court office boxes (`src/lib/case-system/forms/mapHelpers.ts:60`): same values, now read through `heldSmallClaimsOffice`.

## Owner

- `heldSmallClaimsOffice` (courtCity.ts): the office's address.
- `otherPartyOf` (otherParty.ts) and `heldOwnClaimPartyDetails` (ownClaimParty.ts): the parties' details.
- `heldExtraLines` (storyLines.ts): the lines.

The labels are in `src/lib/case-system/copy/flowCopy.ts` (`CASE_FILE_DETAIL_LABELS`).

## How searched

- `grep -rn "smallClaimsOfficeOf(" app src`: CourtOfficeChoice (`:38`, the chooser), courtOfficeSuggestions (`:58`),
  mapHelpers (`:60`).
- `grep -rn "office\.address" app src`: CourtOfficeChoice (`:30`), NextStepPractical (`:273`, the next-step card's office
  line, which already shows the address), the courthouses page, mapHelpers (`:67`).
- `grep -rn "details\.phone\|details\.email" app src`: oldParties.ts only. The parties' contacts are listed only through
  `ownPartyLines` (own) and the forms.
- `grep -rn "OWN_CLAIM_PARTY_ID" app src`: form10A.ts, ownClaimParty.ts, OwnClaimPartyBoxes.tsx.
- `grep -rn "heldExtraLines(\|flowAnswerLines(" app src`: CaseFilePanel (`:98`), storyLines (`:137`), reviewLines (`:69`).
- On screen: "Communication log" (the Timeline tab's log), "Steps you recorded" (Case file page only).

## Checks

- `test:case-file-details` (new): the lines for a made-up case file holding each detail; none when not held; the
  office's address from the courts' list; the forms' office boxes read the same owner; the Case file page has its
  Communication log section and "Steps you recorded" lists events only.
- Live: the journeys spec's "Case file page" screen is checked for the other party's phone and email and the court
  office address where the run typed them (rule "(E7)").
