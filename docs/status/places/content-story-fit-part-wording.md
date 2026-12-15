# Places list: the kind's library lines in the part the story names (3.5 wording)

## The fact

When the story fit names one part of a combined kind (results/storyFit.ts `storyFitParts`), the kind's library lines on a
case are shown in that part's approved wording (site owner, 14 Dec 2026, W1 to W9 for
`sc-claim-drone-ball-or-sports-equipment`: part 1 the drone, part 2 the ball or sports equipment). With both parts, neither
or no fit, the library line shows unchanged. Nothing in the library is changed or deleted. The case page's evidence list also
takes the story fit (#797 filtered page 2 only).

## Owner

- The wording: `src/lib/case-system/copy/kindPartWording.ts` (new; text by id: kind id, part number, library text to part text).
- Which wording applies: `src/lib/case-system/results/storyFit.ts` `storyFitWording(file, kindId)` (new), reading
  `storyFitParts` (results/storyFit.ts:125), the one owner of the parts the story names.

## Found while listing: the fit was never saved with the case

`app/builder/_flow/useStoryFit.ts:64` wrote the fit with `touched: false`, which `app/_components/IntakeRecovery.tsx:587`
`put` keeps in the tab only (not dirty, no save scheduled) until the next real answer. Live run 49350887038: B1's page 2
named the kind "Damage by a ball or sports equipment" while its case page (the saved case) said "Damage from someone else's
activity". Fixed in the one writer's caller: `app/builder/_flow/useStoryFit.ts` saves with the case at once
(`recovery.flush`, the same call `app/builder/_flow/CaseQuestions.tsx:207` and `app/_components/HomeLocationGate.tsx:335`
make). This also makes rule 4 (once per case) hold across visits: the route reuses a fit the saved case holds.

## Every place it is stored

- The library lines themselves: `src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts:1328` to `:1460`
  (unchanged; rows 1 to 9 at :1331, :1336, :1339, :1346, :1352, :1359, :1369, :1400, :1428).
- The approved part wording: `src/lib/case-system/copy/kindPartWording.ts:17` (new, 9 rows).
- The story fit's parts: the checkpoint's `flow.storyFit` (caseFile.ts `storyFit`), written and now saved by
  `app/builder/_flow/useStoryFit.ts:64`.

## Every place it is worked out

- `src/lib/case-system/results/storyFit.ts:125` `storyFitParts` (unchanged) and the new `storyFitWording` at `src/lib/case-system/results/storyFit.ts:136`.
- `src/lib/case-system/caseFile/kindShown.ts:57` the kind's shown name by part (unchanged: the name already follows the parts).

## Every place it is shown (2 builders, 3 screens)

- Page 2 ("Your case, together") and the results blocks: `src/lib/case-system/results/scResults.ts:258` `lineOf` (every
  element, consideration, note and deadline line passes through it) and `src/lib/case-system/results/scResults.ts:225`
  `evidenceForRecord` (the evidence categories, their why and examples, shown by `app/builder/_flow/CaseTogether.tsx:248`).
- The case page and the builder's overview: `src/lib/case-system/intake/claimTypeOverviewContent.ts:143`
  `buildClaimTypeOverviewContent` / `:191` `overviewContentOf` (evidence list at :198, court points at :203), called by
  `app/builder/_components/IntelligenceOverviewPanel.tsx:218`, which `app/cases/[id]/page.tsx:410` and
  `app/builder/page.tsx:2336` render. It now takes the case file, so it gets the same story fit and the same wording.
- Not shown on any case screen: `broughtBy` (row 9) appears only on the library pages `app/claims/page.tsx:37` and
  `app/claims/[id]/page.tsx:57`, which have no story, so they keep the library line; it is in the wording file for the day a
  case screen shows it.
- Not changed (AI input, not shown): the story-fit list sent to the AI (`storyFitList`, storyFit.ts:69), the classifier's
  prompt (`claimTypeAiClassifier.ts:69`) and the grounded items (`intelligence/groundedCognition.ts:151`): they read the
  library lines.
- Not changed (library pages, no case): `app/claims/[id]/page.tsx:66` to `:96`.

## How searched

- grep `plaintiffElements|defendantConsiderations|evidenceCategories|.plainExplanation` over app/ and src/ outside the
  library files: 9 readers; the case-specific screens reach them through scResults.ts (page 2, results blocks,
  StageAnswerPanel uses only `limitationWhat`) and claimTypeOverviewContent.ts (the overview panel on the case page and the
  builder). `elementMapForKind.ts` stores `elementName`, which grep `elementName` shows no screen reads.
- grep `broughtBy` over app/ and src/: only the two /claims library pages and the classifier prompt.
- grep `buildClaimTypeOverviewContent|overviewContentOf`: one screen caller (IntelligenceOverviewPanel.tsx:218), plus suites.
- grep `kindShownName`: caseFile.ts:1311, storyLines.ts:104, reviewLines.ts:57, IntelligenceOverviewPanel.tsx:202: the kind
  name already has one owner.
- grep the words the person sees: `drone`, `flying` in the library file (rows 1 to 9 plus one line the owner's table does not
  cover: :1353 "Photos of earlier balls or damage", posted to the owner, unchanged).
