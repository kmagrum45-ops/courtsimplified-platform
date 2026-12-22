# Places: the next-step card's law text, one sentence first, then "Read more" (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Long law text: one plain sentence first, then "Read more" folds with the rule's
own words and source. Applies to the checklist items, "The law for this kind of claim", next-step cards, deadlines." This is
the next-step cards' part; page 2's lines and the analysis card are PR #933 (the one fold, app/_components/ReadMore.tsx).

In one line: the next-step card's step text shows its first sentence; its other sentences and the rules for them fold under
"Read more". Nothing reworded or removed. All courts (the card is every court's); both sides.

## Every place

Worked out:
1. `app/_components/ReadMore.tsx` readMoreParts (PR #933): the first sentence and the rest (splitLead, sentences.ts).
2. `app/builder/_components/StageAnswerPanel.tsx:659` shownLead: the step's first paragraph as the card shows it.

Shown:
- `app/builder/_components/StageAnswerPanel.tsx:900` the card's step text, whole; `:901` SentenceRulesBox ("The rules for these
  sentences", each rule's words already folded, QuotedRule `:292`) under it.
- The card's deadline lines (`:668`): the deadline's name and its counted sentence, the rule's own words already folded
  (QuotedRule, `:752`): no change.
- `app/_components/UpcomingDeadlines.tsx:29` the Overview's deadlines: the date and the deadline's short name only, no law text
  to fold: no change.

From the branches this one is stacked on (#933, #932, #930, #926; their own places lists), changed there and not again here:
`app/_components/CaseCheckList.tsx`, `app/_components/CaseStrategySection.tsx`, `app/_components/FillFromCase.tsx`, `app/_components/FormBlanks.tsx`, `app/_components/PreparationBar.tsx`, `app/_components/StrategyPanel.tsx`, `app/_components/useCaseCheck.ts`, `app/api/case/review/route.ts`, `app/builder/_components/CaseReviewPanel.tsx`, `app/builder/_components/IntelligenceOverviewPanel.tsx`, `app/builder/_flow/ResultsBlocks.tsx`, `app/builder/page.tsx`, `app/cases/[id]/layout.tsx`, `app/cases/[id]/page.tsx`, `app/cases/_components/CaseHomeContext.tsx`, `app/forms/FormsWorkspace.tsx`, `src/lib/case-system/caseFile/stepDeadlines.ts`, `src/lib/case-system/caseReview/caseCheck.ts`, `src/lib/case-system/caseReview/caseCheckOfCase.ts`, `src/lib/case-system/caseReview/caseReview.ts`, `src/lib/case-system/caseReview/runCaseReview.ts`, `src/lib/case-system/copy/caseWords.ts`, `src/lib/case-system/evidence/evidenceRecord.ts`, `src/lib/case-system/policy/switches.ts`.

## The change

- `app/_components/ReadMore.tsx`: takes what else folds with the rest (`children`), and keeps a paragraph's line breaks.
- `app/builder/_components/StageAnswerPanel.tsx:900-901`: the step text reads through it, the rules box inside the fold.
- SITE_MAP.md: the fold's sentence names the card.
- test:ui-faults (i): the card folds through the one fold; test:terms-explained follows the step text into it.

## Not covered yet

- Live rows: the card folded on T1-T5, owed when credit is back.

## Owner

`app/_components/ReadMore.tsx`.

## How searched

grep -n "<TermsExplained text=|<details|shownLead" app/builder/_components/StageAnswerPanel.tsx (each law text the card draws and
which already fold); grep -n "<li|TermsExplained|quote" app/_components/UpcomingDeadlines.tsx; grep -rn "shownLead|
stage-answer-sentence-rules" scripts tests.
