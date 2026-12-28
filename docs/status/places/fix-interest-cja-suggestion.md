# Places: the interest a Small Claims plaintiff claims, suggested when the story asks for it and names no agreed rate

## The fact

What Form 7A's prejudgment interest is claimed under, and the day it runs from. Site owner, 27 Dec 2026 (late night),
decision 1: when the person asks for interest and the story names no agreed rate, suggest ticking "the Courts of Justice
Act" (Form 7A's own instructions: "If not, claim the Courts of Justice Act interest rate") from the day the cause of action
arose (Courts of Justice Act, s. 128 (1)), the same day the two years count from. Both are "from your story, not yet
confirmed", editable, with their source shown. Once confirmed, the person's sentence that only repeats the amount and asks
for interest is dropped, and the reasons end "I claim $X.". L-1's live Form 7A must show the box ticked from October 1, 2026.

Courts: Small Claims only (Form 7A; Form 10A reads the same boxes, only for the person bringing their own claim). Sides: the
person bringing the claim only. A person being sued is never suggested interest (Form 9A has no interest box).

## Every place

Stored (2):
- `builder.initialAnswers["interestUnder"]`, `builder.initialAnswers["interestFrom"]`: the answers, written by page 1
  (`app/builder/_flow/CaseQuestions.tsx:164-170`, through `storyAnswers` / `storyHeldOf`).
- `builder.storyHeld[...]`: the "from your story, not yet confirmed" mark, which gains `suggested: true` for a code
  suggestion (`src/lib/case-system/flow/storyAnswers.ts:114`, read back at `src/lib/case-system/caseFile/caseFile.ts:560-566`
  as `StoryPending`, `caseFile.ts:95`).

Worked out (5):
- `src/lib/case-system/flow/storyAnswers.ts:59` `storyAnswers`: the answers page 1 holds from the story. This is where the
  suggestion is added (CHANGED).
- `src/lib/case-system/flow/storyAnswers.ts:122` `storyHeldOf`: the marks, so it marks the suggestion (CHANGED).
- `src/lib/case-system/flow/interestSuggestion.ts` (NEW) `interestSuggestionOf`: THE ONE OWNER of whether interest is
  suggested and with what.
- `src/lib/case-system/caseFile/caseFile.ts:95, 565` `StoryPending`: carries `suggested` (CHANGED).
- `src/lib/case-system/forms/claimReasons.ts:465` `interestHeld`: confirmed answers only, so the person's sentence is dropped
  only after confirmation (CHANGED). Before, a pending story value also counted.
- Not changed, and read as before: `src/lib/case-system/flow/storyStated.ts:59-65, 226` (a paid-run key file: the reading's
  own interest values stay as they are), `src/lib/case-system/caseFile/readingStated.ts:83-87, 1082, 1124-1127` (key file),
  `src/lib/case-system/caseFile/moneyOnce.ts:72` (the "Interest: asked for" line gives way to a held interest line, as for
  a read one).

Shown (6):
- Page 2, "Your case, together": `app/builder/_flow/CaseTogether.tsx:201-224`, the rows "Interest claimed under" and "Interest
  claimed from" (labels `src/lib/case-system/copy/flowCopy.ts:115`) with "(from your story, not yet confirmed ...)" and,
  for a suggestion, the source line under each (CHANGED; words in `flowCopy.ts`, new `INTEREST_SUGGESTED`).
- The Forms tab and the Form 7A box list: `src/lib/case-system/forms/mapHelpers.ts:66-97` `interestBoxes` (7A
  `forms/maps/form7A.ts:104`, 10A `forms/maps/form10A.ts:196`): state "pending" while not confirmed
  (`forms/formMap.ts:187`), filled after (not changed).
- The filled Form 7A PDF: the same boxes, plus the reasons' last paragraph (`claimReasons.ts:471`).
- The case file panel's "Interest: asked for" (`app/cases/_components/CaseFilePanel.tsx:197`) and page 2's
  (`CaseTogether.tsx:209`): give way to the held lines (not changed).
- The AI context: the confirmed answers only (`caseFile.ts` `confirmedOnly`, `caseFile.ts:1738`), so a suggestion reaches no
  prompt until confirmed (not changed).
- The live check: `tests/browser/acceptance/small-claims-journeys.spec.ts` (L-1's Form 7A PDF: box ticked, date October 1,
  2026, last paragraph "I claim $4,500.00."), rows in `tests/browser/acceptance/journeyRows.ts` (CHANGED).

Count: 2 stored, 5 worked out (4 changed, 1 new), 6 shown (2 changed). 13 places, 7 changed.

## How searched

- `grep -rn "interestFrom\|interestUnder\|interestRate" app src`: 57 lines in 19 files; each read.
- `grep -rn "interestBoxes(" src`: 7A and 10A only.
- `grep -rn "storyHeld\|workedOut" app src`: the held-mark writers and readers (CaseQuestions, CaseTogether, caseFile.ts,
  storyAnswers.ts, storyNotes.ts, fieldFacts.ts).
- `grep -rn "pendingAnswers" src app`: formContext.ts, formMap.ts, mapHelpers.ts, claimReasons.ts, caseFile.ts.
- The words the person sees: `grep -rn "Interest claimed\|Interest: asked for\|Courts of Justice Act" app src/lib/case-system/copy`.
- The two quotes: Form 7A's instructions read from `docs/sources/forms/scr-7a-aug22-en-fil.pdf` (README row 1145); s. 128 (1)
  read from `docs/sources/corpus/cja-courts-of-justice-act.txt` lines 6107-6112 (manifest id `cja-courts-of-justice-act`).

## Owner

`src/lib/case-system/flow/interestSuggestion.ts` `interestSuggestionOf` decides the suggestion. `storyAnswers.ts` holds it,
and `storyHeldOf` marks it. `mapHelpers.ts` `interestBoxes` stays the one owner of the boxes. `claimReasons.ts` stays the one
owner of the reasons.
