# Places: a date the reading gives as a month while its quote writes the day

## The fact

When it happened (and every date the AI reading reads: completion date, claim issued date). Story 9 in main run
49099540809 (650b09f3): the reading wrote whenHappened "February 2026" with the quote "We signed a contract on February 10,
2026 saying they would finish by April 15, 2026." The checker kept the month, so Page 2, the case page, the Forms page, and
both after Back and after a refresh showed "February 2026 (day not given yet)" (5 WRONG agreement cells; key: February 10,
2026). Earlier runs on the same code read the day, 2026-02-10 (date 0 in 49094130780). The story writes the day; it must
not be lost to the reading's wording.

## Every place

Worked out (the one checker of what the reading read):
- src/lib/case-system/caseFile/readingStated.ts:466 `checkedStated`, where a kept entry's value is set: a date fact given
  as a month is held as the one full day its quote writes in that month, as an ISO day (the form the reading gives a full day in). (1)

Read through (unchanged; every page reads the held value):
- src/lib/case-system/flow/storyStated.ts:203 `withStoryStated` (readStated) and :70 `storyReadOf`. (2)
- Page 2, the case page, the Forms page: the whenHappened slot (caseFile.ts), worded by the one date owner. (0 changed)

Checked:
- scripts/verification/verifyReadingStated.ts: story 9's entry is held as 2026-02-10 (shown "February 10, 2026"); a quote with two days in
  the month, or none, keeps the month; a full day the reading gave is unchanged. (1)

Total: 1 place changed, 1 check.

## Owner

readingStated.ts `checkedStated`.

## How searched

- The run record: acceptance-results/...story-9.../run-9.json `seen.reading.stated` (the whenHappened entry above).
- agreement.md: the five WRONG cells are all story 9's "happened".
- `grep -n "kept.push" src/lib/case-system/caseFile/readingStated.ts`: the one place a checked value is set.
