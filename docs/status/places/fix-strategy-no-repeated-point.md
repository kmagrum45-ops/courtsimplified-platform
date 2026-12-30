# Places list: fix/strategy-no-repeated-point (R47, R95; L-1, S3, M-1, T5)

## The fact

The checked statements shown in the case strategy's four parts. The owner's R47 ("no repeated question") and R95 ("repeats
no question"). The regression runs of 30 Dec 2026 (Lane B's saved page text): each story's strategy made the same point again
under another part, or twice in one part. L-1 gave the limitation period four times and interest three times; S3 gave
causation five times; T5 wrote each "What the court must decide" point twice, as a question and as "The court must decide
whether ...". Each part is its own checked answer, and the only de-duplication ran inside one answer, at a word overlap of
0.6; the real repeats overlap 0.21 to 0.57. The fix: across the whole strategy, in the parts' order, a statement that cites a
source an earlier kept statement cites and overlaps it by 0.28 or more is the same point, and is left out. Nothing is
added or reworded; a part left with nothing shows its existing empty line.

Courts: all three (the strategy runs for Small Claims, Civil and Family). Both sides.

## Every place

Stored: none (built per request by /api/case/strategy).

Worked out:
- src/lib/case-system/retrieval/strategy.ts:110 `buildStrategy` (changed: the parts' kept statements go through the new
  :98 `withoutRepeatedPoints`, same file).
- src/lib/case-system/retrieval/checkedAnswer.ts:316 `overlap` (read, unchanged).

Shown:
- app/api/case/strategy/route.ts:105 (returns the sections), app/_components/StrategyPanel.tsx (draws each part with
  CheckedAnswerPanel; an empty part shows STRATEGY_PART_EMPTY).

Tests:
- scripts/verification/verifyStrategy.ts (new checks with the runs' own statement pairs and two controls).

Count: 1 function changed (plus 1 new pure function in the same file); 1 route; 1 panel; 0 copies.

## How searched

- grep `buildStrategy` over app and src: the route only.
- grep `overlap(` over src/lib/case-system/retrieval: checkedAnswer.ts (its own de-duplication inside one answer).
- grep the headings the person sees ("What the court must decide"): strategy.ts only.

## Owner

src/lib/case-system/retrieval/strategy.ts:110 `buildStrategy`.
