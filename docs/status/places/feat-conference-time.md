# Places: the conference time (round of 10 Dec 2026, Part 1.2, second half)

## The fact

The time of a court day the person gave with it: T2's settlement conference is "February 9, 2027 at 1:30 p.m.". The case
file held those words (slot `conferenceDate`, answer `sc-date-settlement-conference`), but every list of the case's dates
kept only the day ("2027-02-09"), so the Timeline's key dates, the AI's case facts and the drafts showed the day without
the time. "Hold the conference time and show it."

## Every place

### Stored

- The case file's court days, in the person's words: slots `conferenceDate` and `courtDate`
  (`src/lib/case-system/caseFile/caseFile.ts`), and each conference or trial question's own answer (`file.answers`).
- The step page's dates (`position.dateAnswers`): a day only (the date input holds no time). A day saved there that is not
  the day of the held words carries no time: the time belongs to the day it was written beside.

### Read

- Reading the time: `src/lib/case-system/dates.ts:390` `timeBesideDay` (new; `:364` `clockOf`): only the time written right beside that day's
  own words (after it, else before it), never one elsewhere in the text; with no a.m. or p.m. a 1:00-12:59 time is kept as
  written ("1:30"), never guessed (review: the general `parseTime` reads "1:30" as 1:30 a.m. and takes the first colon time
  anywhere in the text, so it is not used, and is unchanged).
- THE OWNER: `src/lib/case-system/caseFile/caseFile.ts`:
  - `src/lib/case-system/caseFile/caseFile.ts:1752` `slotTime(slot)`: a held court day's time.
  - `src/lib/case-system/caseFile/caseFile.ts:1765` `caseFileTimes(days, file)`: the time by date question, from that question's own answer, else the conference or court
    date held, only on the questions that slot's day is placed on (`caseFile.ts:1735` `placedQuestions`, now also used by
    `withCaseFileDates` at `caseFile.ts:1704`, so the days and the times are placed by one rule: a motion hearing's time never lands on the
    trial or the conference). The person's own facts only (`confirmedOnly`), as the days.
- Carried: `src/lib/case-system/caseRecord.ts:147` `readCaseRecord` sets `record.dates[id].time`; `:204` `dayWithTime` writes
  "February 9, 2027 at 1:30 p.m.".
- Carried: `src/lib/case-system/drafts/recordDrafts.ts:89` `recordDates` sets `time` on each court day's entry from
  `slotTime` (`TimelineEntry.time`, `src/lib/case-system/drafts/caseDrafts.ts`).

### Shown (5)

- `app/cases/[id]/timeline/page.tsx:42` `KeyDates`: "Tuesday, February 9, 2027 at 1:30 p.m.: Settlement conference" (all three
  courts: the family conference questions are court days too).
- `src/lib/case-system/caseRecord.ts:267` `caseFactsText`: the AI's case facts line carries "at 1:30 p.m.".
- `src/lib/case-system/drafts/recordDrafts.ts:110` `yourStoryOfRecord`: "Conference date: February 9, 2027 at 1:30 p.m.".
- `src/lib/case-system/drafts/caseDrafts.ts:191` `formatEntryDate`: the chronology draft (`chronologyOfRecord`) and the
  affidavit outline's dated entries.
- The Case file panel's "Conference date" line (`app/cases/_components/CaseFilePanel.tsx:52`, `slotText`) already shows the
  held words as typed ("February 9, 2027 at 1:30 p.m."); unchanged.

### Not changed, and why

- The next-step card's date input (`StageAnswerPanel`) holds a day only; asking a time not given is a new question
  (user text and the question bank: fixture run), not part of holding one given. Listed in the report.
- Deadlines count days only (a conference's 14-day service rule counts from the day), so no deadline changes.
- The story reading of a conference date and time is Part 2.1.

## Owner

`caseFile.ts` `caseFileTimes` and `slotTime` (the time a court day was given with), reading `dates.ts` `timeBesideDay`.

## How searched

- `grep -rn "conferenceDate\|sc-date-settlement-conference" src app`: 14 files; the ones that show a date: CaseFilePanel
  (held words, already shown), the Timeline (record.dates), caseFactsText (record.dates), recordDrafts (its own read of
  the slots, found by the review agent).
- `grep -rn "\.dates\b" src app`: the readers of `record.dates` are the Timeline and caseFactsText (recordedDateAnswers
  gives days for a date form and stays days).
- `grep -rn "recordDates\|formatEntryDate" src app`: the drafts page (`app/cases/[id]/drafts/page.tsx`) shows the drafts
  built above; it counts entries only (line 216).
- `grep -rn "parseTime\|\.time\b" src`: no reader of a parsed time outside dates.ts.
