# Places: fix/reading-month-range-years

**The fact:** when it happened (`whenHappened`), as the AI reading writes it for a story that gives months without a year.

**Found (full runs 49050884339 and 49050913710 on #769, and 49044481007 on #768):** T2's reading wrote "July 2026 to September 2026". `checkedStated` rejected it ("value not in the quote") because `startOfMonthRange` reads "July to September 2026" and "July–September 2026" but not a year written after each month. The rules reader finds nothing for T2, so page 1 asked "Roughly when did the situation…" although the story says "in July". When the reading wrote "Patio built in July 2026; …" (main's run 49049004690), the first clause was kept and nothing was asked. Same code, different wording from the AI.

## Every place

- src/lib/case-system/dates.ts:659 `startOfMonthRange`: the one reader of a range of months; it now also reads a year after the first month ("July 2026 to September 2026", "November 2026 to February 2027"), and the first month keeps its own year.
- src/lib/case-system/caseFile/readingStated.ts:444 `checkedStated`: the only caller; unchanged. The kept month is still checked against the quote by `valueInQuote` (a month the quote does not write is refused).
- scripts/verification/verifyReadingStated.ts:151: the T2 wordings check gains the two shapes with years; a range across a year with no first year stays refused (:152).

## Owner

`startOfMonthRange` in src/lib/case-system/dates.ts, called only by `checkedStated` (the B0 grounding check of the AI reading). No screen reads it directly; storyReadOf reads the kept value.

## How searched

- `grep -rn "startOfMonthRange"` over src/, app/ and scripts/ (the definition, one caller, the suite's comment).
- The run records' `seen.reading.stated` for T2 in the four runs above.
