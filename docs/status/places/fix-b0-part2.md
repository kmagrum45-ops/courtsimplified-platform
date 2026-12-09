# Places: fix/b0-part2 (B0 part 2)

B0 part 2, from the site owner's decisions of 9 Dec 2026: (1) "Paid so far" renamed "Amount paid", each figure under it
with its source sentence from the story beside it; (2) "A person or a company?" read from the story when it says
(a pronoun or a business name), asked only when it does not; (3) the ten places that read a story source directly
routed through the one owner (storyReadOf), with test:one-decider's `source-read` list shrinking as each moves.

## The fact (decision 1): the amount paid, and who paid whom

The money already paid toward the agreement, as a figure (`amountPaid`, added in B0 part 1, #713). Story 26's full
reading showed "PAID SO FAR $3,000" beside "never returned" (the deposit the person paid); story b0's is the deposit the
person received. The figure alone does not say who paid whom; the owner's decision: the label "Amount paid" and the
story's own sentence beside the figure.

## Every place

Searched: grep `amountPaid`, `Paid so far`, `UNDERSTOOD_EXTRA_LABELS` and `extraHeld(` over src/ and app/ (16 lines).
- Label: src/lib/case-system/copy/flowCopy.ts:53 `UNDERSTOOD_EXTRA_LABELS.amountPaid` (the one place; both pages read it).
- Held: src/lib/case-system/flow/storyStated.ts:47 `STATED_EXTRAS`, :49 `FIGURE_EXTRAS`, `withStoryStated` (value
  "$2,000" and the reading's quote in `record.storyStated.amountPaid`); the person's answer under its own id.
- The source sentence, worked out once: src/lib/case-system/caseFile/flowAnswers.ts `extraSourceOf` (new; the story
  sentence holding the figure's quote), read by both lists below.
- Carried: src/lib/case-system/flow/reviewLines.ts (page 2's extra lines gain `source`) and
  src/lib/case-system/caseFile/storyLines.ts heldExtraLines (the case page's, the same `source`).
- Shown: page 2, app/builder/_flow/CaseTogether.tsx:142-151 (reviewLines.ts:59, every extra); the case page,
  app/cases/_components/CaseFilePanel.tsx:197 (storyLines.ts:124 heldExtraLines, every extra).
- Words beside the figure: src/lib/case-system/copy/flowCopy.ts `STORY_SAYS` (new), the same form as the claim against
  the person's "(the story says: “…”)" (CaseTogether.tsx:156, CaseFilePanel.tsx:192).
- Checks: scripts/verification/verifyReadingStated.ts 15 ("Amount paid: $2,000" on both lists, with its sentence).

## Owner

src/lib/case-system/copy/flowCopy.ts for the words; src/lib/case-system/caseFile/flowAnswers.ts `extraSourceOf` for the
sentence; the record's one copy (`storyStated`) for the value.

## How searched

grep `amountPaid|Paid so far|PAID SO FAR` over src/, app/, tests/ and scripts/; grep the callers of `reviewLines(` and
`heldExtraLines(`; the judge's reports on #713 (story 26 reader) for the words on screen.
