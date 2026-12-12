# Places: every date the case holds (round of 10 Dec 2026, Part 1.2)

## The fact

The dates the case holds (the day on the issued claim, the day served, the day the defence was filed, the conference
date, the court date, when it happened, and every other date question answered), as one list: the same days the deadlines
and the stage line are counted from. T2's Timeline "Key dates" showed only "served November 13" while the case held its
issued, defence-filed and conference dates as answers (sc-date-claim-issued, sc-date-defence-filed,
sc-date-settlement-conference), because the Timeline read its own copy (`record.dates`: the step page's dates and the
guided answers only), never the case file.

The conference TIME (Part 1.2's second half, "Hold the conference time and show it") is not in this PR: no record holds a
time today (every date fact is a day; factTypes.ts "date"). It needs its own fact and question, its own PR (one fact per PR).

## Every place

### Stored

- The step page's dates: `position.dateAnswers` (casePosition.ts readCasePosition), saved by the next-step card.
- The case file's dated facts (caseFile.ts, read by caseFileOfMaster): `servedDate`, `claimAgainstYouServedDate`,
  `whenHappened`, `conferenceDate`, `courtDate` (slots), and every date question answered anywhere in `file.answers`
  (`sc-date-claim-issued` -> claimIssuedDate, `sc-date-defence-filed` -> defenceFiledDate; factsOfQuestion.ts:124-132).
- The guided answers (`master.intakeAnswers`), read by casePosition.ts `suggestedDatesFromAnswers`.

### Worked out

- THE OWNER: `src/lib/case-system/caseFile/stepDeadlines.ts:104` `caseDateAnswers` -> `:113` `fileDateAnswers` ->
  `caseFile.ts:1675` `withCaseFileDates` (the person's own facts only: `confirmedOnly`). Deadlines (`stepDeadlines.ts:60`,
  `:86`), the stage line (`:119`), the next-step card (`app/cases/[id]/page.tsx:301`, `app/builder/page.tsx:1486`) and the
  own-claim and results deadlines (`results/ownClaimStep.ts:75`, `results/scResults.ts:133`) read it.
- THE COPY: `src/lib/case-system/caseRecord.ts:125-135` `readCaseRecord` builds `record.dates` from the guided answers and
  `position.dateAnswers` only (1 place).

### Shown

Readers of `record.dates` (3), each fixed by fixing the copy:
- `app/cases/[id]/timeline/page.tsx:38-75` `KeyDates`, "Key dates in your case" (all three courts).
- `app/cases/[id]/timeline/page.tsx:89` `recordedDateAnswers(record)` -> `EventCandidateSurface` (a step whose day the
  case holds is not offered cold).
- `src/lib/case-system/caseRecord.ts:235` `caseFactsText` -> the AI's case facts: `app/api/assistant/law/route.ts:126`,
  `app/api/case/strategy/route.ts:80` (dates only, no names).

Shown from the owner already (unchanged): the deadlines (Overview, Case file, Timeline "Deadlines"), the next-step card's
dates, the Case file's dated lines (CaseFilePanel.tsx, from the case file itself).

## Owner

`fileDateAnswers` (moved from stepDeadlines.ts to caseRecord.ts, exported; stepDeadlines.ts imports it, as it already
imports caseRecord). `readCaseRecord` builds `record.dates` from it, over the guided answers, so every reader of
`record.dates` lists every date the owner holds. Twin questions for one moment (`src/lib/case-system/caseFile/caseFile.ts:1572` SAME_MOMENT, read by the new `sameMomentAs` and `oneMoment` beside it, :1577 and :1587, e.g.
`sc-date-defence-filed` / `case-date-own-defence-delivered`) are listed once over the whole list (the guided answers
included), under the question the person saved on the step page, else the court's own (`sc-` in Small Claims, the other
elsewhere); a date whose question or twin was saved on the step page is marked saved ("Saved to your case."). Separate
review: the first version kept the Small Claims twin in a civil case (a saved civil defence day listed under the Small
Claims question as an intake answer) and missed a guided-answer twin; both fixed, with a civil check.

Line numbers after the change: `caseRecord.ts:185` fileDateAnswers, `:245` caseFactsText; `caseFile.ts:1697`
withCaseFileDates.

Changed site files (3): `src/lib/case-system/caseRecord.ts`, `src/lib/case-system/caseFile/stepDeadlines.ts`, `src/lib/case-system/caseFile/caseFile.ts`.

## How searched

- `grep -rn "record\.dates\|recordedDateAnswers\|caseFactsText" app src`: the 3 readers above.
- `grep -rn "withCaseFileDates(\|caseDateAnswers" app src`: the owner and its 7 callers.
- `grep -rn "conferenceDate\|claimIssuedDate\|defenceFiledDate" app src`: the facts and their questions.
- The words on screen: `grep -rn "Key dates in your case\|The dates your case holds" app src`: timeline/page.tsx only.
- T2's saved pages from main's full run 48943717175 (screens-T2.json): Timeline "Key dates" lists only "Friday, November
  13, 2026: Plaintiff's Claim has been served"; the harness answers the issued, defence and conference dates "not sure",
  so the live run cannot show the fix; a suite builds the case with them answered.
