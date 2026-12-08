# Places: test/ask-once-exact-day

## The fact

The exact day of a date the person gave only to the month ("March 2026 (day not given yet)"). Since #701 (owner's
decision 1 of 8 Dec 2026) it is asked once, on page 2 only: "<label>: <held>. Can you give the exact date?" with
"Add the date" and "I don't know the day". The asked-twice counter (tests/browser/harness/askOnce.ts) did not record
that ask, so asking the day again anywhere after it could not count as a repeat. Owner's note of 8 Dec 2026, item 6.

## Every place

### Where it is asked (1)

- app/builder/_components/StageAnswerPanel.tsx:2072 `stage-answer-date-held`, `data-asks="yes"` while it asks
  (asksExactDay, page 2 only, until given or declined). The case page draws the same line with `data-asks="no"`: shown,
  not asked.

### Where it is answered (2)

- Saved through "Add the date": the step page then shows `stage-answer-known-<question id>`, which askOnce.ts:356
  already records as `answer("date", <question id>)`.
- "I don't know the day" (`stage-answer-date-decline`, StageAnswerPanel.tsx:2078): recorded as unsure in
  offerChoice (exactDayKey). Not recorded by the counter before this change.

## The change

- StageAnswerPanel.tsx: the held line carries `data-question-id={question.id}` (an attribute; nothing a person sees
  changes).
- askOnce.ts: the held line, while `data-asks="yes"`, is recorded on the surface "date" with its question id, so it asks
  the same facts as the step page's own date question (factsOfQuestion); "I don't know the day" answers it as unsure.

## Owner

The one asker of the exact day is StageAnswerPanel.tsx's held line (asksExactDay plus the offer choice exactDayKey,
offerChoice.ts). The one recorder of asks is tests/browser/harness/askOnce.ts.

## How searched

grep "stage-answer-date-held|data-asks" over app/, src/, tests/, scripts/ (StageAnswerPanel.tsx, and
tests/browser/deadlines-one-place.spec.ts which only opens it); grep "stage-answer-date" in askOnce.ts (the surfaces
"date" :174 and "date-later" :226, the answer at :356).

## Files changed

- app/builder/_components/StageAnswerPanel.tsx
- tests/browser/harness/askOnce.ts

File count of src/lib/case-system: unchanged (no file there is touched).
