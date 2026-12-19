# Places list: fix/court-office-chooser-sued

## The fact

The Small Claims court office a case is at (the answer to `sc-court-office`), as the person sued gives it on page 1.
Round of 18 Dec 2026, C3: "The person being sued gets the same court office chooser." Today only the person bringing a
case before anything is filed gets the chooser from the official list (`factRegistry.ts:61 choosesOfficeToFile`); the
person sued (or anyone once papers exist) gets a free text box. Small Claims only; Civil and Family have no such question.

## Every place

Stored (1):
- `record.answers["sc-court-office"]`: the office's city (chooser) or the typed words (text box). Unchanged: choosing saves
  `office.city`, as the person bringing the case's chooser already does.

Worked out (2):
- `src/lib/case-system/caseFile/courtCity.ts:95 courtOfficeOf`: reads the answer (city or words). Unchanged.
- `src/lib/case-system/caseFile/factRegistry.ts:61 choosesOfficeToFile`: who is asked where to file. Unchanged.

Asked (2, the change):
- `app/builder/_flow/CaseQuestions.tsx:280`: page 1's question. The chooser now shows for every `sc-court-office`
  question; the person bringing the case before filing keeps the "will you file" words, suggestions and r. 6.01 lines;
  anyone else gets the bank's own words ("Which Small Claims court office is the claim filed at? ...") and the list.
- `app/builder/_flow/CourtOfficeChoice.tsx`: a `filed` mode: the official list and "You chose", without the filing
  suggestions, the "no office of its own" notes, the plain line about where to start, or r. 6.01 (1), which are about
  where to start a claim, not where one already is.

Shown (unchanged, read through `courtOfficeOf`) (7):
- `src/lib/case-system/caseFile/flowAnswers.ts:196` (page 2 and the case page's line)
- `src/lib/case-system/caseFile/aiContext/courtOffice.ts:20` (the AI's context)
- `src/lib/case-system/forms/mapHelpers.ts:48`, `:50`, `:60`, `:71` (the forms' office boxes)
- `app/api/generate-form/route.ts:647`

## Owner

`courtOfficeOf` (courtCity.ts) reads the answer; `CourtOfficeChoice` is the one control that sets it from the official
list. No new copy of the office or the list.

## How searched

- `grep -rn "COURT_OFFICE_QUESTION" src app`: courtCity, aiContext/courtOffice, flowAnswers, storyLines, storyAnswers,
  mapHelpers, CaseQuestions.
- `grep -rn "courtOfficeOf(" src app`: the 8 readers above.
- `grep -rn "CourtOfficeChoice" app src`: CaseQuestions only.
- `grep -rn "choosesOfficeToFile" src`: factRegistry, flowAnswers, missingFacts.
- Words on screen: `grep -rn "Which Small Claims court office" src app`: questionBank.ts:900 (the bank's words, used as
  the heading now) and flowCopy.ts COURT_OFFICE_TO_FILE.question.

## Checks

- `test:court-office-to-file` extended: the chooser shows for the person sued, in filed mode, without the filing lines.
- Journeys spec: on a filed-mode chooser, the run searches the story's city and chooses it from the list; an (C3) row
  on page 1 for T2.

## Also in this PR: E1, a chosen office alone

Round of 18 Dec 2026, E1: "after choosing an office, no 'I'm not sure Saved'". Same control.
- `app/builder/_flow/CaseQuestions.tsx`: no "I'm not sure" button or "Saved" under a court office question once the
  answer held names an office in the official list.
- `app/builder/_flow/CourtOfficeChoice.tsx`: the "You chose" line carries `answer-saved-<question>`, the saved mark
  every other answer carries on its "Saved" (read by the live specs to tell an answered question from an open one).
- Searched: `grep -rn "answer-saved-" tests scripts` (8 specs read the mark; all keep working since the mark stays).
- Checks: `test:court-office-to-file` check 9; an (E1) live row for T1 (to file) and T2 (filed).
