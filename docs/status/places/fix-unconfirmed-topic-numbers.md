# Places list: fix/unconfirmed-topic-numbers (R95, R47; M-1, T5)

## The fact

The topic of each point the checked answer could not confirm, listed after "We could not confirm these against the
official text yet, so we have not answered them:". The full regression runs of 30 Dec 2026 (Lane B's saved page text):
M-1's strategy listed "1; 2; 3; 4; 5; 6; 7; 8; 9; 10", and T5's had a stray "1;". The checker model sometimes returns the
point's number as its topic. parseCheck kept that as the topic, so the numbers showed. The owner's R95: "case strategy numbering
starts at 1, no stray numbers". The fix: a topic with no letter in it is no topic, and the point's own first sentence is used
(topicOf, the one owner of a topic the checker did not name).

Courts: every checked answer (the strategy's sections, and every other CheckedAnswerPanel), all courts.

## Every place

Stored: none (the checked answer is worked out per request; strategy answers are not saved as topics).

Worked out:
- src/lib/case-system/retrieval/checkedAnswer.ts:207 `parseCheck` (changed: :228, a topic needs a letter).
- src/lib/case-system/retrieval/checkedAnswer.ts:170 `topicOf` (the fallback, unchanged), read at :497 and :504
  (`result?.topic || fallbackTopic`), :612, :626, :635, :643 (into notConfirmed).

Shown:
- app/_components/CheckedAnswerPanel.tsx:149 (the "could not confirm" list; unchanged), drawn by app/_components/StrategyPanel.tsx
  for each strategy section and by every other checked-answer screen.

Tests:
- scripts/verification/verifyCheckedAnswer.ts (new check after the parseCheck checks).

Count: 1 function changed; 1 screen line shows it; 0 copies.

## How searched

- grep `could not confirm these` over app and src: CheckedAnswerPanel.tsx:149 only.
- grep `notConfirmed` over src: checkedAnswer.ts (built), intelligenceTypes.ts (type), strategy.ts and understandCase.ts
  (empty answers).
- grep `parseCheck` over app, src, scripts: checkedAnswer.ts and verifyCheckedAnswer.ts.

## Owner

src/lib/case-system/retrieval/checkedAnswer.ts `parseCheck` (the checker's topic) and `topicOf` (the fallback).
