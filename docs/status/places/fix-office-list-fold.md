# Places list: fix/office-list-fold (round of 15 Dec 2026, H2)

## The fact

How the official list of the 59 Small Claims court offices is shown when the person is asked which office they will file
at. Owner, H2: "The 59-office list folds behind "Choose a different office" when an office is suggested or chosen."
Until now, with an office suggested, the search box and the full list showed open under the suggestion; with one chosen,
they hid behind "Change". Small Claims only, the person bringing the case (the question is asked only of them).

## Every place

Stored (none changed):
- The answer is the office's city, saved through the page's own save (`app/builder/_flow/CaseQuestions.tsx:285`
  `type(field, city, true)`), read by `courtOfficeOf` as before.

Worked out (none changed):
- `src/lib/case-system/caseFile/courtCity.ts` `SMALL_CLAIMS_OFFICES` (the 59 offices) and `smallClaimsOfficeOf`.
- `src/lib/case-system/caseFile/courtOfficeSuggestions.ts` `courtOfficeSuggestions` (the offices suggested, with bases).

Shown (one screen, one component):
- `app/builder/_flow/CourtOfficeChoice.tsx:35` `CourtOfficeChoice`, the only place the list is drawn (page 1's question
  "Which Small Claims court office will you file your claim at?"). With an office suggested or chosen, the search box and
  the list are inside a closed `<details>` whose summary is "Choose a different office"; with neither, they show open as
  before. Chosen: the chosen office, then the same fold (it replaces "Change"), holding the suggestions other than the
  chosen office.

Words (text by id):
- `src/lib/case-system/copy/flowCopy.ts:408` `COURT_OFFICE_TO_FILE.different` = "Choose a different office" (the owner's
  words).

Check:
- `scripts/verification/verifyCourtOfficeToFile.ts`: the list folds behind `COURT_OFFICE_TO_FILE.different` when an office
  is suggested or chosen, and is open with neither.
- `tests/browser/acceptance/small-claims-journeys.spec.ts` (live, T1, who brings the case): on the office question, with an
  office suggested, a row checks the official list is folded, closed, under "Choose a different office".

## Owner

`CourtOfficeChoice` (app/builder/_flow/CourtOfficeChoice.tsx) draws the list; no other screen does.

## How searched

- `git grep -n "SMALL_CLAIMS_OFFICES\b"` in app and src: courtCity.ts (its own file) and CourtOfficeChoice.tsx only.
- `git grep -n "CourtOfficeChoice"`: CaseQuestions.tsx (its one caller).
- `git grep -n "court-office-list\|court-office-search\|court-office-option\|court-office-choose"` in tests and scripts:
  the journey spec picks `court-office-choose` (a suggestion, still shown open); nothing clicks the list.
- The words: "Search the official list by city" (`COURT_OFFICE_TO_FILE.search`), drawn only by CourtOfficeChoice.
