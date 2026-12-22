# Places: "What the other side may raise" only in the strategy section (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Strategy, including "What the other side may say", only inside the strategy
section behind its switch (CLAUDE.md s. 4). Remove it from page 2." Site owner, 21 Dec 2026, no-credit order 1d: Part 5 for
every court. Kept with it: site owner, 20 Dec 2026, item 7: the CPA s. 10 point, on the person's confirmed "Yes", is shown;
for the person suing a contractor it is one of the kind's points the other side may raise
("The contractor says more money is owed than the estimate"), so it moves with them, never disappears.

In one line: the kind's points the other side may raise, and the strategy panel, show in one place, the case page's strategy
section, behind the strategy switch; never on page 2 or the builder's results. Courts: the points are Small Claims' catalogue;
the panel all three. The person being sued's own points ("What you may be able to raise", their checklist) stay on page 2:
they are their own case, not the other side's.

## Every place

Worked out:
1. `src/lib/case-system/results/scResults.ts:311` otherSideShown (`:87` otherSideShownToPersonSuing, the strategy switch):
   `considerations`, the person suing's other-side points (the person being sued's are `raise`).
2. `src/lib/case-system/retrieval/strategy.ts` buildStrategy: the strategy panel's checked answers, including "What the law
   gives the other side, and the answer to each" (`:56`), through `app/api/case/strategy/route.ts`.

Shown:
- `app/builder/_flow/ResultsBlocks.tsx:202-214` page 2's "The law for this kind of claim": "What the other side may raise"
  (`RESULTS_HEADINGS.considerations`, `src/lib/case-system/copy/flowCopy.ts:309`); `:124` lawBelow counts it.
- `app/builder/_components/IntelligenceOverviewPanel.tsx:484-493` the strategy panel's card ("Case strategy (beta)"), drawn
  only with a saved AI analysis: on the builder after an analysis (`app/builder/page.tsx:2343`) and on the case page
  (`app/cases/[id]/page.tsx:423`); a Small Claims case on the two pages has no analysis, so it never showed there.
- `src/lib/case-system/policy/switches.ts:124` the switch's description names page 2.

From the branches this one is stacked on (#930 the preparation bar, docs/status/places/feat-preparation-bar.md, and #926
the case check, docs/status/places/fix-case-check-one-owner-3.md), changed there and not again here except the case page:
`app/_components/CaseCheckList.tsx`, `app/_components/FillFromCase.tsx`, `app/_components/FormBlanks.tsx`, `app/_components/PreparationBar.tsx`, `app/_components/useCaseCheck.ts`, `app/api/case/review/route.ts`, `app/builder/_components/CaseReviewPanel.tsx`, `app/builder/page.tsx`, `app/cases/[id]/layout.tsx`, `app/cases/_components/CaseHomeContext.tsx`, `app/forms/FormsWorkspace.tsx`, `src/lib/case-system/caseFile/stepDeadlines.ts`, `src/lib/case-system/caseReview/caseCheck.ts`, `src/lib/case-system/caseReview/caseCheckOfCase.ts`, `src/lib/case-system/caseReview/caseReview.ts`, `src/lib/case-system/caseReview/runCaseReview.ts`, `src/lib/case-system/copy/caseWords.ts`, `src/lib/case-system/evidence/evidenceRecord.ts`.

## The change

- `app/_components/CaseStrategySection.tsx` (new): the case page's one strategy section, behind the strategy switch
  (useFeatureOn): the kind's points the other side may raise (scResults `considerations`, the person suing, Small Claims), each
  with its titled source, then the strategy panel.
- `app/cases/[id]/page.tsx`: draws it, for every court, whether or not there is an analysis.
- `app/builder/_flow/ResultsBlocks.tsx`: page 2 no longer draws `considerations`.
- `app/builder/_components/IntelligenceOverviewPanel.tsx`: the strategy card removed (the section is the one place).
- `src/lib/case-system/policy/switches.ts`: the description says where it shows.
- `app/_components/StrategyPanel.tsx`: STRATEGY_HEADING, the words its card used, by id.
- SITE_MAP.md: the switch paragraph names the one place.
- test:strategy: page 2 and the builder never draw the other side's points or the panel; the section does, behind the switch;
  test:ui-faults (g) follows lawBelow.

## The live row that read page 2 (21 Dec, batch live run)

The batch live run (50881388642, 50881392920) failed T1's "(B1) the point T1's story raises ("sold as is") stays after the
fit": it read page 2, where this PR no longer draws "What the other side may raise". The Case page's strategy section showed
the point (TT1-08: "The seller says the vehicle was sold "as is"", Sale of Goods Act, s. 53).

- `tests/browser/acceptance/small-claims-journeys.spec.ts`: the row now reads the Case page's strategy section
  (`case-strategy-other-side`), and asks for the point named for the story's words, "sold as is" (the owner's round names
  it). It had asked for the private-sale point (s. 15), one of two the fit may keep.
- `tests/browser/acceptance/journeyRows.ts:94`: the row's screen is "Case page".
- (B3), T2's estimate point, stays on page 2: T2 is the person being sued, whose "What you may be able to raise" is still there.

## Not covered yet

- Live rows: page 2 with no "What the other side may raise"; the case page's strategy section with the s. 10 point on the
  fixture's "Yes". Owed when credit is back.

## Owner

`app/_components/CaseStrategySection.tsx` (the place); `src/lib/case-system/results/scResults.ts` (the points).

## How searched

git grep -n "otherSideShownToPersonSuing|considerations" app src scripts; git grep -n "What the other side may" app src;
git grep -n "<StrategyPanel|import StrategyPanel" app; git grep -n "IntelligenceOverviewPanel" app (where the card draws);
verifyCpaS10Point run with a print of each list (the s. 10 point is in `considerations` for the person suing).
