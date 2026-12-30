# Places list: the catalogue's "If ..." items (event items hidden; ground items off the bar until confirmed)

## The fact

Whether a catalogue checklist item named "If ..." shows, and whether it counts in the preparation bar. Site owner, 29 Dec
2026, decision 1. An item describing a specific event the story didn't state (the mover holding belongings back, and items
like it) is hidden now. The legal-ground ones (merchantable quality, the snow/ice 60-day notice, and the like) stay until the
claims plan's trigger table asks them once. Any "If ..." item still shown is never pre-marked "I have this" and never counted in
the preparation bar until the person confirms it. Seen: Priya (M-1) had "If the mover held belongings back to get more money"
shown, and kept in "Still to do" after "I don't have this" (live Chrome test of 29 Dec, item 11).

## Every place

Stored:

- The catalogue items themselves (claimTypes.ts and moreClaimTypes/), unchanged: 38 "If ..." items. 5 have a fact-based condition in catalogueConditions.generated.ts and are left alone; 33 take the default condition.
- New: src/lib/case-system/applicability/eventItems.ts `EVENT_ITEMS` (13, rule 1) and `GROUND_ITEMS` (20, rule 2). Every default "If ..." item is in exactly one of them.

Worked out:

- src/lib/case-system/applicability/itemApplies.ts:20 `itemApplies`. **The one owner** of whether an item shows. An event item is hidden unless the person pressed "I have this" or linked a document to it.
- src/lib/case-system/results/scResults.ts `scResults` elements: each line now carries `conditional` (its name starts "If"), read by the bar.
- src/lib/case-system/results/evidenceCovers.ts:25 `CONDITIONAL_ITEM`, a second copy of the "If" name test. Deleted; it now uses eventItems.ts `CONDITIONAL_ITEM_NAME`.
- src/lib/case-system/caseReview/caseCheckOfCase.ts:68: the bar's checklist. A conditional line is on it only once the person recorded "I have this" (pressed, or a document linked).

Shown (each reads itemApplies through scResults; none decides on its own):

- app/builder/_flow/ResultsBlocks.tsx:64, 198: "What you will need to show" (page 2 and the Overview).
- src/lib/case-system/results/scResults.ts:310 `evidenceForRecord`: the Forms step's evidence list. An item hidden here drops its evidence groups too.
- app/_components/PreparationBar.tsx and the Overview's "Still to do", from caseCheck.ts via caseCheckOfCase.ts.
- app/cases/_components/CaseWorkspace.tsx:1413: document-link targets (elements plus raise).
- app/_components/CaseStrategySection.tsx: considerations. The one consideration in the lists (missed-appeal-gbd) is a ground item, so nothing changes there.

Count: 1 owner changed (itemApplies.ts), 1 module added (eventItems.ts), 1 copy deleted (evidenceCovers.ts), 2 readers changed (scResults.ts flag, caseCheckOfCase.ts bar), 5 readers unchanged. 1 suite added (test:if-items).

## How searched

- `grep -rn "itemApplies\|conditionFor"` over src and app: scResults.ts (elements, considerations, notes, evidenceForRecord) and storyFit.ts (considerations only; elements are never offered to the story fit).
- `grep -rn "plaintiffElements"` over src and app: the case readers all go through scResults. claimTypeOverviewContent.ts and app/claims/[id] are the library's kind pages (not about one case, unchanged). intelligence/courtSimplifiedBrain.ts and groundedCognition.ts are the older analysis path, not drawn by the two-page flow. cpaQuestions.ts and elementMapForKind.ts list ids only.
- `grep -rn "\^\\s\*If\\s\|CONDITIONAL_ITEM"`: the one copy in evidenceCovers.ts.
- The words on screen: the item names come only from the catalogue, through scResults.

## Owner

src/lib/case-system/applicability/itemApplies.ts `itemApplies`, with the sorting in applicability/eventItems.ts.

Found, not changed here:

- Four of the hidden event items are close to their kind's own subject: never-delivered-fad and damaged-or-defective-fad (furniture or appliance delivery), never-started-hsn (home services not performed) and not-delivered-mps (marketplace sale). Under the rule they are hidden too until the person's press or link. Listed for the owner to move to GROUND_ITEMS if he wants them shown.

For the owner (29 Dec 2026): furniture or appliance delivery's two "If" items ("If the item was not delivered", "If the item
arrived damaged or defective") are kept shown (eventItems.ts KIND_EVENT_ITEMS), never pre-marked and never counted until the
person says so: hiding both would leave that kind with no item about what went wrong (its only other items are what was
bought and the amount). The marketplace sale's "never handed over" and home services' "never started" stay hidden: each kind
has another item for what went wrong ("did not match the description", "the work was not done").
