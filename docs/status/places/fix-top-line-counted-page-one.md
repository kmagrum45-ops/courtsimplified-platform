# Places list: fix/top-line-counted-page-one (the top line on page 1 and page 2 says the step counted from the case's days, as the case header does)

## The fact

The step, in the top line ("now: ..."). situation.ts:300's rule (owner, 5 Dec 2026, option (a)): a step whose title states a time
says its question where no days are counted; "where the case's days are to hand the page says the counted line instead". The case
header does (layout.tsx: caseStageLine ?? the step words). The top line on page 1 and page 2 (SituationQuestions.tsx SituationLine)
never did: it had only the start answers. Full live run of #697/#698 (48011096155, 48021264244), story 26 (plaintiff served with the
other side's claim, served November 20, 2026): page 1 said "now: “They are suing me back — do I have to respond to that too?”" while
every other page said "you were served on November 20, 2026. The 20 days end on December 10, 2026." (the last "where" cell).

## Every place

Stored: the start answers' served day (situation.receivedOn) -> the case file's servedDate / claimAgainstYouServedDate slot
(caseFile.ts:393); the step page's dates (master_result.position.dateAnswers).

Worked out:
- src/lib/case-system/caseFile/stepDeadlines.ts:61 caseStageLine (from a saved case) -> stageLineWords(stepId, caseDatesFrom(caseDateAnswers)).
- NEW stepDeadlines.ts fileStageLine(stepId, file, savedMaster, court) (from a case file in hand, the step page's dates read from
  the saved case there): caseStageLine and fileStageLine share countedStageLine (one count, two inputs).
- src/lib/case-system/situation/situation.ts:290 situationLineParts: now also returns the step id it words (stepId).

Shown:
- app/_components/SituationQuestions.tsx:227 SituationLine (page 1 and page 2's top line, all three courts): counted line where the
  days are to hand, else the step words (new optional props `file` and `savedMaster`).
- app/_components/IntakeRecovery.tsx:775, :800, :824 -- its three callers pass the case file they hold (`file`, caseFileOf of the
  live checkpoint and the saved case) and the saved case (recovery.getSavedMaster()); the step page's dates are read from it inside
  stepDeadlines.ts (readCasePosition), never by the page (test:case-file-guard: a page reading dateAnswers is a new copy).
- app/cases/[id]/layout.tsx:297 the case header: unchanged (caseStageLine ?? step words).
- app/forms/FormsWorkspace.tsx:905 the forms page's top line: unchanged here (situationLineParts' step words; noted below).

## How searched

grep `situationLineParts`, `SituationLine`, `caseStageLine`, `stageLineWords`, `stepWordsWithoutDates`, `data-testid="situation-line"`,
`NOW_LEAD`; read stepDeadlines.ts 40-65, situation.ts 285-312, IntakeRecovery.tsx 714-830, the run's screens-26.json T26-01.

## Owner

The count: stepDeadlines.ts (fileStageLine; caseStageLine through it). The step's words: situation.ts situationLineParts.

## Not changed, noted

The forms page's top line (FormsWorkspace.tsx:905) says the step words without the count; the agreement check reads the Forms page's
step from elsewhere and found no difference there. To be brought to the same rule when it is next touched.

Guard: test:time-ran-out +5 (the count from the step page's dates equals stageLineWords; no day, no count; one shared count; the top
line uses it; all three callers pass the case file and the saved case) -- proven to fail with the old SituationLine.
