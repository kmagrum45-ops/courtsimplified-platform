# Places: fix/reading-time-range

Round of 10 Dec 2026, Part 2.6: "Reading time: the button says 'This usually takes 10 to 20 seconds'; T1 took ~40 s and T2 ~80 s. Show the real range (measure it)."

**The fact:** how long reading the story usually takes, said while it reads.

**Measured (12 Dec 2026):** `seen.readSeconds` in the journeys' run records (small-claims-journeys.spec.ts:358: from pressing "Read my story" to page 1's questions, the page's own time), three full runs on 1579e7dc, 31 stories each:
- desktop 49046910988: 13 to 30 s, median 24;
- desktop 49044481007: 13 to 30 s, median 24;
- phone 49044901962: 12 to 33 s, median 24;
- 93 readings: 90% at 29 s or less; T1 and T2 30 s in all three. The owner timed T1 at about 40 s and T2 at about 80 s on the site.
So "10 to 20" was below nearly every reading. The new words: "This usually takes 20 to 40 seconds, sometimes longer." Page 1 still waits up to 90 s (READING_LIMIT_MS) before opening the questions from the story.

Why the owner's times are longer than the runs' (review of 13 Dec 2026): the runs measure a warm preview with the harness's own network, so their times are a floor, not what a person sees. The owner's T1 (about 40 s) is at the top of the range, and T2 (about 80 s) is outside it, hence "sometimes longer". Not measured: the live site's own times (no record of them is kept).

## Every place

- src/lib/case-system/copy/flowCopy.ts:263 `READING_PROGRESS.reading`: the one owner of the words; changed, with the measurement in its comment.
- src/lib/case-system/copy/flowCopy.ts:254: the comment that quoted the old range.
- app/_components/HomeLocationGate.tsx:904: page 1 shows `READING_PROGRESS[readingPhase]` (no copy of its own); comment :57 updated.
- app/builder/_components/StageAnswerPanel.tsx:1893: the step panel shows `READING_PROGRESS.reading` (no copy of its own).
- app/builder/page.tsx:1352: a comment that quoted the old range; updated.

## Owner

`READING_PROGRESS.reading` in src/lib/case-system/copy/flowCopy.ts. Both screens read it.

## How searched

- `grep -rn "10 to 20|10-20 s|10–20"` over app/, src/, tests/, scripts/, docs/ and SITE_MAP.md (4 places, all above).
- `grep -rn "READING_PROGRESS"` for every screen that shows it (2).
