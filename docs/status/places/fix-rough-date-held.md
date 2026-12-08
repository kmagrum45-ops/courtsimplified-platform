# Places list: fix/rough-date-held (a date the story gave as a month is shown as held, never asked again)

## The fact

"When it happened" (and any date fact a step's date question reads) held as a rough time from the person's own words
("March 2026 (day not given yet)"). The owner's Chrome reading of #671 and #673 (6 Dec 2026): the step page's line
"On what day did the thing your claim is about happen: March 2026 (day not given yet). Add it" is the question asked again.
The full live run on main b091bcda (run 47960649030) counts it as ASKED AGAIN in stories 1, 2, 4, 8b (both routes), 18 and 22:
28 of main's 56 agreement cells after #685.

## Every place

Stored: the case file's date slot (`src/lib/case-system/caseFile/caseFile.ts`, `slotText` gives "Month YYYY (day not given yet)",
caseFile.ts:1486); unchanged here.

Worked out: `app/builder/_components/StageAnswerPanel.tsx:2043-2047` (the rough words read from the slot through `slotText`);
unchanged.

Shown:
- app/builder/_components/StageAnswerPanel.tsx:2049 -- the "Work out your dates" box on the step page (results step and
  case page, the same component): a later or settled date question showed the QUESTION's words as its label and "Add it".
  Changed (site owner's decision and wording, 7 Dec 2026): when the slot holds a rough time, the line says what we have and
  asks only for the missing detail -- "We have the month: March 2026. Can you give the exact date?" (askCopy.ts
  HELD_ROUGH_DATE) with "Add the date" (askCopy.ts ADD_EXACT_DATE) opening the date box; testid `stage-answer-date-held`.
  A date not known at all keeps "Not answered yet. Add it" (`stage-answer-date-later`), unchanged.
- app/cases/_components/CaseFilePanel.tsx:48 -- the case file's "When it happened" line: already the fact label; unchanged.
- app/builder/_flow/CaseTogether.tsx:138 -- page 2: already FACT_LABEL; unchanged.

## How searched

grep over app/ and src/ for `stage-answer-date-later`, `ADD_IT_LATER`, `day not given yet`, `laterDates`, `openedLater`, the words
"On what day did the thing your claim is about happen", and every literal "When it happened". The question's words are built
only at StageAnswerPanel.tsx:2050 (`shortLabel(dateQuestionTextFor(...))`); the other "Add it" uses are other facts.

## Owner

The rough words: `caseFile.ts slotText`. The sentence and the control's words:
`src/lib/case-system/copy/askCopy.ts HELD_ROUGH_DATE` and `ADD_EXACT_DATE` (the owner's wording, 7 Dec 2026).
