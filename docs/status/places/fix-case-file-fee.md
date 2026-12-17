# fix/case-file-fee: places list (D2 part 2, owner's round of 15 Dec 2026)

## The fact

The fee for the person's step. The owner, 16 Dec 2026: "on the Case file, the fee is a short line from the same owner, e.g.
"Filing fee: $108", not the whole "What it costs" block". The Case file printed no fee at all (live runs of #834: T1 and T2
"What we have so far" have no fee line), while the next-step card and the Forms page list it.

## Every place

### Stored, 0 places
- No fee is stored: each page reads it from the step (nextStepPractical.ts FEES, STEP_PRACTICAL).

### Worked out, 1 owner and its callers
- src/lib/content-library/nextStepPractical.ts `practicalFor` (the one owner of a step's fees: which fees, for which side,
  left out once the step's time has run out).
- app/cases/[id]/forms/page.tsx:62: the Forms page's call, with the case's own inputs (side known, time ran out, court
  office, who is served, the person's words, the notice step). Moved to the new shared
  app/cases/_components/casePractical.ts `casePracticalOf`, which the Forms page and the Case file both call (one copy of
  the inputs, not two).
- Unchanged: app/builder/_components/StageAnswerPanel.tsx:619 (the next-step card's own call, with its deadline and serve-by
  lines), app/_components/NextStepPractical.tsx:132 (the card's view), app/_components/OwnClaimCard.tsx:44 (the own claim's
  step), src/lib/case-system/caseFile/stepPractical.ts (the AI context's call).

### Shown, 4 places
- app/_components/NextStepPractical.tsx:181 "What it costs" (the next-step card on page 2 and the Overview, and the Forms
  page): unchanged, the whole block with its source.
- app/_components/OwnClaimCard.tsx:36: unchanged.
- app/cases/[id]/case-file/page.tsx: NEW, one short line per fee, "<the fee's own label>: $<amount>", in "What we have
  so far", from casePracticalOf's fees; no notes, no source block (the owner's "not the whole block").

### Checks
- tests/browser/acceptance/small-claims-journeys.spec.ts (D2): the Case file lists each fee the next-step card lists,
  label and amount, and nothing else of the "What it costs" block.
- Seven suites read the Forms page's source for its inputs; they now read it with casePractical.ts (the property each
  asserts is unchanged): test:forms-by-side, test:next-step-practical (4 reads), test:chrome-545-round (B1 x2),
  test:offer-choices 7, test:one-deadline-source 1.1, test:side-forms 6, test:screens-read-record (the Forms page's one
  raw read moved to casePractical.ts with its entry; the Forms page now reads none).
- SITE_MAP.md: the Case file and Forms tab rows.

## Owner

src/lib/content-library/nextStepPractical.ts `practicalFor`, called with the case's inputs by
app/cases/_components/casePractical.ts `casePracticalOf` (the Forms page and the Case file).

## How searched

- `grep -rn "practicalFor(" app src`: 12 callers (StageAnswerPanel, the Forms page twice, NextStepPractical, stepPractical,
  recordDrafts, lawAdvice, ownClaimStep x3, scResults, nextStepCardInventory).
- `grep -rn "<NextStepPractical" app`: StageAnswerPanel, the Forms page, OwnClaimCard.
- The words: `grep -rn "What it costs\|next-step-fee\|data-fee=" app src`.
