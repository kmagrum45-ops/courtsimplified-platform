# Places: one main button; the preparation bar's buttons are secondary (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Each step shows one main button (the next thing to do). Everything else is a
secondary link." The preparation bar (site owner, 20 Dec 2026; PR #930) is on the Overview and, small, at the top of every
case page; its "Still to do" list had one filled (main) button per item, so the Overview showed several main buttons at once.

In one line: the bar's "Still to do" buttons are outlined (secondary); their words and targets do not change. All courts; both
sides.

## Every place

Shown:
- `app/_components/PreparationBar.tsx:59` the "Still to do" buttons (preparation-todo-button): filled. Changed to outlined.
- `app/_components/PreparationBar.tsx:47` the small copy's "Still to do" link: already a link. No change.

Not changed here (needs the screens, owed when credit is back; recorded in the final report):
- `app/builder/_components/StageAnswerPanel.tsx:2220` the shared suggestion control's "Yes" (UseSuggestion, the one control every
  suggestion is offered with, owner 31 Oct), filled, next to "Count my deadline" (`:2410`) on a date question. Restyling the
  shared control changes every screen that offers a suggestion.
- `app/cases/[id]/page.tsx:215` "Update the analysis", filled, shown only when the analysis is out of date.

From the branches this one is stacked on (#934, #933, #932, #930, #926; their own places lists), changed there and not again
here: `.github/workflows/courtsimplified-ci.yml`, `SITE_MAP.md`, `app/_components/CaseCheckList.tsx`, `app/_components/CaseStrategySection.tsx`, `app/_components/FillFromCase.tsx`, `app/_components/FormBlanks.tsx`, `app/_components/ReadMore.tsx`, `app/_components/StrategyPanel.tsx`, `app/_components/useCaseCheck.ts`, `app/api/case/review/route.ts`, `app/builder/_components/CaseReviewPanel.tsx`, `app/builder/_components/IntelligenceOverviewPanel.tsx`, `app/builder/_components/StageAnswerPanel.tsx`, `app/builder/_flow/ResultsBlocks.tsx`, `app/builder/page.tsx`, `app/cases/[id]/layout.tsx`, `app/cases/[id]/page.tsx`, `app/cases/_components/CaseHomeContext.tsx`, `app/forms/FormsWorkspace.tsx`, `package.json`, `scripts/verification/noticeGateList.ts`, `scripts/verification/runMutationTests.ts`, `scripts/verification/verifyCaseReview.ts`, `scripts/verification/verifyCaseWords.ts`, `scripts/verification/verifyEvidenceRecord.ts`, `scripts/verification/verifyFilledFormReachable.ts`, `scripts/verification/verifyStrategy.ts`, `scripts/verification/verifyTermsExplained.ts`, `scripts/verification/verifyUiFaults.ts`, `src/lib/case-system/caseFile/stepDeadlines.ts`, `src/lib/case-system/caseReview/caseCheck.ts`, `src/lib/case-system/caseReview/caseCheckOfCase.ts`, `src/lib/case-system/caseReview/caseReview.ts`, `src/lib/case-system/caseReview/runCaseReview.ts`, `src/lib/case-system/copy/caseWords.ts`, `src/lib/case-system/evidence/evidenceRecord.ts`, `src/lib/case-system/policy/switches.ts`.

## The change

- `app/_components/PreparationBar.tsx`: the "Still to do" buttons outlined.
- `scripts/verification/verifyCaseCheck.ts` (bar): no filled button in the bar.

## Not covered yet

- Live rows: the Overview with one main button, owed when credit is back.

## Owner

`app/_components/PreparationBar.tsx`.

## How searched

grep -rn "bg-\[#2f7d67\]|bg-\[#10231f\]" app/builder/_components/StageAnswerPanel.tsx app/builder/_flow/ResultsBlocks.tsx
"app/cases/[id]/page.tsx" app/_components (filled buttons on the step card, page 2 and the Overview); grep -rln "text-white" app/_components
app/cases app/builder (every filled control, counted per file).
