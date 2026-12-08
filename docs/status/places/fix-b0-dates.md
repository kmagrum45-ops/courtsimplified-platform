# Places: fix/b0-dates (B0 point D: a day written with no space between month and day)

## The fact

A date the person writes. The owner's live test on production (case d88d456f, 8 Dec 2026) wrote "i started work on
november3 2026": page 2 showed "When it happened: november3 2026 (day not given yet)", the raw typing, the day missed.
Cause (read on main): the date reader's month-name patterns need a space between the month and the day, so "november3
2026" matched only the bare year (year precision). The same miss made the AI reading's date unusable: its check
(readingStated.ts checkedStated) needs the quote to parse to the same day.

## Every place

- Worked out (the one owner): src/lib/case-system/dates.ts:202 `findDates` ("March 3, 2026" pattern :227, "3 March
  2026" pattern :238) and :492 `findDayMonthWithoutYear` (:501, :502). Every date reader reads through these:
  readAnswerDate (:651), firstWordedDate (:683), dateMentionsIn, parseDate, so one change fixes all of them.
- Read through it: src/lib/case-system/caseFile/caseFile.ts:203 readFullDay (a typed answer to a slot: "unsure" with the
  raw words when no day is read), :1473 slotText ("(day not given yet)"); src/lib/case-system/caseFile/readingStated.ts
  :165-168 (the AI reading's date kept only when its quote parses to the same day); caseFile/storyReader.ts:56 (year-only
  dates dropped); app/builder/_flow/CaseQuestions.tsx:257 (page 1's date box).
- Shown: every page that shows a date slot (slotText), page 2's "When it happened", the case page's list.

## Owner

src/lib/case-system/dates.ts `findDates` (and `findDayMonthWithoutYear` for a day with no year). Shown one way by the
existing formatter (formatForCourt: "November 3, 2026").

## How searched

The B0 map (read-only agent, 8 Dec 2026) traced the page 2 words "(day not given yet)" to caseFile.ts slotText and the
missed day to dates.ts findDates :227 / :238; grep "findDates(" and "readFullDay\|firstWordedDate\|readAnswerDate" over
src/ and app/ for every reader.

## Not changed here (questions for the owner)

- "Nov 3" or "the 3rd of November" with no year: the date reader asks for the year (readAnswerDate: "a day and month
  without the year: asks for the year (never guessed)"). The owner's D lists these as forms to read; reading them as a
  day means choosing a year. Kept as it is until the owner says which year to assume.
- "3/11/2026", where both readings are real days (March 11 or November 3): the reader asks for the month in words
  ("an all-numbers date: asks for the month in words"), because guessing could count a deadline from the wrong day. The
  owner's D reads it as November 3 (day first). Kept as it is until the owner confirms day-first.

## Files changed

- src/lib/case-system/dates.ts
- scripts/verification/verifyWorkspaceDates.ts (the property: a month and day with no space are read as that day)

File count of src/lib/case-system: unchanged.
