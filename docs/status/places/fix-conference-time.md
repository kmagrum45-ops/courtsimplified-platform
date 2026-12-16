# Places list: the conference's time beside its day (fix/conference-time, C3)

Round of 15 Dec 2026, C3: "The settlement conference shows with its time wherever its date shows (Overview, Timeline,
Forms, Case file; T2 lost '1:30 p.m.' there). The site keeps '1:30' as written; once the person confirms '1:30 p.m.' it
shows that." With C2 (owner, 16 Dec): on a screen, "Tuesday, February 9, 2027 at 1:30 p.m."; in a court document,
"February 9, 2027 at 1:30 p.m.".

Written before the code change. Built on fix/one-date-format (C2), which must merge first.

## The fact

A court day's time (a conference, a trial), held beside its day: "1:30" as the story writes it, "1:30 p.m." once the
person writes that (page 2's Change, or the step page).

## Every place

### Stored (unchanged)

| Place | file:line |
|---|---|
| The conference slot's words, "February 9, 2027 at 1:30" (read from the story) | src/lib/case-system/caseFile/readingStated.ts:450 |
| A Change to the slot ("February 9, 2027 at 1:30 p.m."), the case file's change record | src/lib/case-system/caseFile/caseFile.ts:818 withChange |
| The record's day and time (`record.dates[id].time`) | src/lib/case-system/caseRecord.ts:147 |

### Worked out (the owners, unchanged)

| Place | file:line |
|---|---|
| `timeBesideDay` (the one time reader) | src/lib/case-system/dates.ts:418 |
| `slotTime` (a slot's time) | src/lib/case-system/caseFile/caseFile.ts:1766 |
| `caseFileTimes` (each date question's time) | src/lib/case-system/caseFile/caseFile.ts:1779 |
| `dayWithTime` (a day with its time, in a given format) | src/lib/case-system/caseRecord.ts:215 |

Measured (probe, not committed), for page 2's Yes, the step page's saved day, and a Change to "1:30 p.m.", with and
without the step page's day: the record holds the time in every case ("1:30", then "1:30 p.m." after the Change). The
loss is on the screens below.

### Shown

| Place | file:line | Before | After |
|---|---|---|---|
| Timeline, Key dates | app/cases/[id]/timeline/page.tsx:41 | day and time (dayWithTime) | unchanged |
| Next-step card's held date (Overview; page 2 for Civil and Family) | app/builder/_components/StageAnswerPanel.tsx:2117 | the day only | the day and time (caseFileTimes, dayWithTime) |
| "What we have so far" (Overview and Forms tab) | app/cases/_components/CaseFilePanel.tsx:68 (slotText) | the stored words, no weekday | through slotText (below) |
| `slotText`, every screen that shows a slot (page 2 review lines src/lib/case-system/flow/reviewLines.ts:57; page 1 src/lib/case-system/intake/asker.ts:31, app/_components/AskedField.tsx:51; the review app/_components/IntakeReviewPanel.tsx:346; the step's waiting line app/builder/_components/StageAnswerPanel.tsx:2055) | src/lib/case-system/caseFile/caseFile.ts:1554 | a court day held in words passed through as stored | the day in the caller's format with its time; a caller asking for the stored value (`iso => iso`) gets the stored words |
| Case file tab | app/cases/[id]/case-file/page.tsx | the conference not shown at all | "Key dates in your case", the Timeline's own list (keyDatesOf, dayWithTime) |
| Key dates list, one for the Timeline and the Case file (new) | app/cases/_components/keyDateLines.ts | each screen built its own lines | keyDateLines: keyDatesOf, each day as dayWithTime with formatForPerson |
| Drafts (Chronology, Affidavit outline) | src/lib/case-system/drafts/recordDrafts.ts:130, src/lib/case-system/drafts/caseDrafts.ts:190 | day and time, court format | unchanged |
| The AI's fact list | src/lib/case-system/caseRecord.ts:278 | ISO day and time | unchanged (not shown) |

## Owner

The time: `caseFileTimes` / `slotTime` (caseFile.ts), from `timeBesideDay` (dates.ts). The day with its time:
`dayWithTime` (caseRecord.ts) for the record's dates and `slotText` (caseFile.ts) for a slot. No new copy.

## How searched

- `grep -rn "dayWithTime\|slotTime\|caseFileTimes\|timeBesideDay"` over app and src: every reader of the time.
- `grep -rn "keyDatesOf\|recordedDateAnswers\|conferenceDate"` over app and src: every reader of the conference day.
- `grep -rn "slotText("` over app and src: 27 calls; the screen ones listed above, the rest value uses (`iso => iso`) or
  court documents (`formatForCourt`).
- The words: "at 1:30", " at ${" in app and src (dayWithTime, caseDrafts.ts:190, :196, readingStated.ts:452).

## Check

`test:reading-stated` (24) and `test:case-record` extended; live: dates-live opens the Overview, the Forms tab, the Case
file and the Timeline of a case holding "February 9, 2027 at 1:30 p.m." and finds "Tuesday, February 9, 2027 at 1:30
p.m." on each.

## Not covered

- Family and Civil conference questions ask the day only; a time typed there is held the same way (caseFileTimes).
