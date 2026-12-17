# fix/limitation-start-date: places list (site owner, 16 Dec 2026, before D2 part 2)

## The fact

"When it happened": the day the general two-year limit is counted from (Limitations Act, 2002, s. 5 (2): "the day the act
or omission on which the claim is based took place"). On main run 49915045826 (phone, c0faf03d), T1's reading gave it as
2026-09-05, quoting "On September 5 the transmission died on the 403 ...", a later consequence, instead of 2026-08-15, the
sale. Page 2, the case page, the Case file and every deadline then counted from September 5: the last day to start the
claim was shown as September 5, 2028, three weeks later than August 15, 2028.

Measured (scripts/eval/whenHappenedStability.ts, the route's own input builder): see the PR. Of 70 saved live T1 readings,
48 gave August 15 as one day, 21 a range starting August 15 (dropped by checkedStated; the rules reader then held August
15), 1 gave September 5.

Courts: every court and side that holds "When it happened" from the story (the reading's fact list is one list).

## Every place

### Stored, 3 places
- src/lib/case-system/caseFile/caseFile.ts:97 the `whenHappened` slot (value, source quote), set from the story only by
  withStoryStated (below).
- src/lib/case-system/caseFile/caseFile.ts:160 `readEvents`: the story's dated events the reading gave (C4); gains the
  optional `claimBasis` mark.
- src/lib/case-system/caseFile/caseFile.ts:1597 the step page's `case-date-act-or-omission` answer, filled from the slot by
  withCaseFileDates (unchanged).

### Worked out, 7 places
- src/lib/case-system/caseFile/readingStated.ts:38 the fact list's `whenHappened` line given to the reading (step 2: the
  act or omission, never a later consequence, never a range; T1-style examples that are not the test stories).
- src/lib/case-system/understanding/understandCase.ts:262 the reading's `events` instruction (each event marked
  `claimBasis` when it is the act or omission the claim is based on).
- src/lib/case-system/understanding/understandCase.ts:492 `eventEntries`: keeps the mark.
- src/lib/case-system/caseFile/storyEvents.ts:23 `StoryEvent`, :72 `checkedEvents`: keeps the mark.
- src/lib/case-system/caseFile/limitationStart.ts (new) `earlierClaimEvent(whenDay, events)`: the earliest event marked
  as the claim's basis that ends before the held day; never an event whose words name service, filing or a court date
  (servedWords.ts), never an event not marked.
- src/lib/case-system/flow/storyStated.ts:240 `withStoryStated`: the one place "When it happened" is set from the story;
  it holds the earlier event's day and quote when earlierClaimEvent finds one.
- Unchanged: src/lib/case-system/caseFile/caseFile.ts:1731 withCaseFileDates, src/lib/content-library/computedDeadline.ts:166
  countFromDate, src/lib/case-system/casePosition.ts:456, 808, 814 (the rules reader's hints for the same question).

### Shown, through the slot (unchanged code; they show the corrected day)
- Page 2 "Your case, together" (CaseTogether.tsx through the case file lines), the step page's "Work out your dates"
  (app/builder/_components/StageAnswerPanel.tsx:2066), the case page and Case file (app/cases/_components/CaseFilePanel.tsx:68),
  the overview (app/builder/_components/IntelligenceOverviewPanel.tsx:397), the drafts (src/lib/case-system/drafts/recordDrafts.ts:109, 125),
  every deadline counted from it (stepDeadlines.ts caseDeadlines, the next-step card).
- No form box takes "When it happened" (`grep -rn whenHappened src/lib/case-system/forms`: none).

### Not done here (for the owner)
- "The line says which event it counts from": new words on a screen. slotText (caseFile.ts:1556) is also read for stored
  values by 8 callers with `(iso) => iso`, so the event's name cannot go into the slot's words. A draft of where and how is
  in the PR for the owner's approval.

### Checks
- scripts/eval/whenHappenedStability.ts (`npm run eval:when-happened`, billed, manual, --confirm): 10 real readings of
  T1, T2, B1; fails if any T1 run holds a day later than 2026-08-15, or none.
- scripts/verification/verifyLimitationStart.ts (`npm run test:limitation-start`, free): earlierClaimEvent and
  withStoryStated move the day to the earlier claim event, never to an unmarked or procedural event, never later. With
  the wiring taken out, its two T1 checks fail (run by hand before commit).
- scripts/verification/verifyStoryEvents.ts check 7 asserted the events' exact JSON shape; it now asserts each event
  still asks for date, label and quote (a new field is not a regression).
- SITE_MAP.md: the rule added to "What the story states".

## Owner

src/lib/case-system/flow/storyStated.ts `withStoryStated`, through src/lib/case-system/caseFile/limitationStart.ts
`earlierClaimEvent`.

## How searched

- `grep -rn "whenHappened" src/lib --include=*.ts | grep -i "limit\|deadline\|anchor\|start"`: readingStated.ts:585 only.
- `grep -rn "act-or-omission\|case-date-act-or-omission" src app`: caseFile.ts, factsOfQuestion.ts, casePosition.ts,
  factLabels.ts, computedDeadline.ts.
- `grep -rn "checkedStated(\|checkedEvents(" src app`: storyStated.ts:216, 225 only (the one setter).
- `grep -rn "slotText(" app src`: 25 callers, 8 with `(iso) => iso`.
- The words: `grep -rn "When it happened" app src`.
- Saved live runs: every run-T1.json in the session's downloaded artifacts, `seen.reading.stated` whenHappened.
