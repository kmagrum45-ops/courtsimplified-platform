# Places list: fix/unconfirmed-topic-never-statement

## The fact

The "We could not confirm these against the official text yet, so we have not answered them: …" line names the topics of
the points the checker held back. It printed whole legal sentences that were never confirmed (CLAUDE.md s. 2: nothing
unconfirmed reaches a user). Lane B, full run reg5 on 7ed4b8cc0:
- M-1 strategy: "For a consumer agreement containing an estimate, the ordinary maximum charge is 110% of the estimate."
- S3: "The ordinary statutory ceiling on costs, excluding disbursements, is 15% of the amount claimed—$480 …".
- T5: "Your $8,895 claim fits within Small Claims Court's current $50,000 monetary jurisdiction …".
It also still printed bare numbers (R47: T5 "1; …; 9; …; 5; 6; 7", M-1 "…; 1").

Cause: when the checker named no topic, the line used the held-back statement's own first sentence (`topicOf`). That is a
legal claim when the sentence is long, and just "1" when the model numbered its points ("1. …", where the sentence
splitter ends the first sentence at "1."). #1055 (R95) turned the checker's bare-number topics into that same fallback, so
it sent more points down this path. Every court and side: one checked-answer engine serves the strategy, the law assistant
and every other checked answer.

The fix: the line names a point only by the checker's own few-word topic. A held-back point's own words are never shown.
A topic that is not a name of a subject (no letter, more than 10 words, a $ or % figure, or two sentences) is not shown. A
point with no topic left is not listed. No new words are added.

## Every place

Worked out (the one owner): `src/lib/case-system/retrieval/checkedAnswer.ts`
1. `:499` judge's `fallbackTopic = topicOf(text)`: the held-back statement's first sentence, used when the checker gives
   no topic or the check fails.
2. `:228-230` parseCheck: the checker's topic, with a bare number made "" (#1055), which then falls back to place 1.
3. `:614`, `:628` the held-back and failed items pushed to `notConfirmed` with `item.topic`.
4. `:637` statute-echo dropped statements: `topicOf(statement.text)`.
5. `:645` statements that add a reason: `topicOf(statement.text)`.
6. `:657` `notConfirmed: [...new Set(notConfirmed)]`, the list returned.
7. `:670` `checkedAnswerView` passes `notConfirmed` to screens. `notConfirmedWhy` is internal (the law exam report) and
   never reaches a screen (test:checked-answer).

Shown (2):
8. `app/_components/CheckedAnswerPanel.tsx:149` "We could not confirm these …: {answer.notConfirmed.join("; ")}." (every
   checked answer: the strategy panel's sections, the law assistant, the step's law).
9. `app/_components/StrategyPanel.tsx:30` reads `notConfirmed.length` only, to decide whether a part is empty.

Stored: none (a checked answer is built per request and not saved).

## How searched

- `grep -rn "could not confirm these"` in src and app: CheckedAnswerPanel.tsx:149 only.
- `grep -rn "notConfirmed"` in src and app: checkedAnswer.ts (the writer), intelligenceTypes.ts:774 (the type),
  strategy.ts:117 and understandCase.ts:782 (empty defaults), CheckedAnswerPanel.tsx and StrategyPanel.tsx (readers).
  intakeGuidanceGate.ts's `notConfirmed` is an unrelated local name.
- `grep -rn "topicOf"`: checkedAnswer.ts:170, :499, :637, :638, :645, :646, and verifyCheckedAnswer.ts.

## Owner

`checkedAnswer.ts` `shownTopic` (new, beside `topicOf`): the checker's topic when it names a subject, else "". Every push
to `notConfirmed` goes through it. `topicOf` stays only for `notConfirmedWhy`, the internal exam report.
