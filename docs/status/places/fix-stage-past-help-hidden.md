# Places list: fix/stage-past-help-hidden (round of 10 Dec 2026, Part 3.2)

## The fact

Whether a Small Claims catalogue item about one step's own business (the time to respond, how service is counted,
proposing terms of payment in the Defence, papers that did not reach you (r. 8.10), what happens if the claim is
ignored) still applies at the step the person is at. T2 had filed her defence (step `defendant:defence-filed`) and
still saw the 20 days to respond, being noted in default, r. 8.10 and r. 9.03 instalments. Once a step is past, its
help is hidden. Small Claims only: the catalogue results (scResults) run for Small Claims alone; Civil and Family have
no such step-past list on a case page today.

## Every place

Stored (read, not changed):

1. `src/lib/case-system/applicability/catalogueConditions.generated.ts` (each item's showing condition, generated from
   its text; the step is not a fact in it). Unchanged: a step condition is not generated from the item's words.
2. `src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-1.ts`, `sc-defendant-side-2.ts`, `claimTypes.ts`
   (the items themselves). Unchanged: no library entry or wording changes.
3. `src/lib/case-system/stage-map/stageSequence.ts:546` `movesFrom` (the step graph). Read, not changed.

Worked out:

4. `src/lib/case-system/applicability/itemApplies.ts:14` `itemApplies`: THE OWNER of whether an item shows. Gains the
   step: an item whose own steps are past hides, asking nothing.
5. NEW `src/lib/case-system/applicability/stagePast.ts`: each step-bound item's own steps (by item key, beside the
   generated conditions, the catalogue untouched) and `stepIsPast` (the step can be reached from the item's own steps
   through `movesFrom` and is not one of them).
6. `src/lib/case-system/results/scResults.ts:224` `evidenceForRecord` and `:236` `scResults`: pass the step to
   `itemApplies`.

Shown:

7. `app/builder/_flow/ResultsBlocks.tsx:35` (page 2's "What you will need to show", "What the other side may raise"
   and notes): passes `shownStepId`, the step the card above shows.
8. `app/builder/_flow/CaseTogether.tsx:233` (`TogetherForms`, the evidence people often gather): passes its
   `shownStepId`.
9. `app/builder/page.tsx:2040`: already passes `shownStepId` to ResultsBlocks; unchanged.

Read the items, not changed, with the reason:

10. `app/claims/[id]/page.tsx:89`: the public page of one kind of claim, with no case and no step; it lists the whole
    kind by design.
11. `app/api/small-claims/analyze/route.ts:181`: element ids, to validate; shows nothing.
12. `src/lib/case-system/intelligence/groundedCognition.ts:149` `libraryItems`: the AI's source pack for a question
    the person asks, which can be about an earlier step; the answer goes through the checked answer. Not help shown.
13. `src/lib/content-library/contentInventory.ts:173`: the content inventory (a document list), no case.

5a. NEW `src/lib/case-system/stage-map/stepGroups.ts`: the two step groups (before the Defence; and r. 8.10's, adding noted in default and default judgment) and `stepIsPast`, kept with the steps so a step id is written only in the stage map (test:side-one-owner reads "defendant:" anywhere else as a reading of the person's side).

Count: 14 places; 6 changed (4, 5, 5a, 6, 7, 8; 5 and 5a are new files).

Items bound to steps: 19 (7 elements or considerations, 12 procedural notes), from a survey of every Small Claims item whose words name the 20 days, noting in
default, r. 8.10, r. 9.03, default judgment or setting aside (141 items, 26 distinct statements). Items whose step
sentence only opens a substantive defence (the r. 9.01 / r. 9.02 openings, 105 items) are not step help and stay.

## Owner

`itemApplies` (applicability/itemApplies.ts), with the step-bound list in applicability/stagePast.ts. The person's
step is the one the card shows (`shownStepId`), from the stage map; "past" is read from the stage sequence's moves.

## How searched

- `git grep` for the words T2 saw: "instalment", "8\.10", "9\.03", "noted in default", "20 days" over src/ and app/.
- `git grep` for readers of the catalogue lists: `plaintiffElements`, `defendantConsiderations`, `proceduralNotes`
  in app/ and src/ (outside the catalogue files).
- `grep` for callers of `itemApplies(`, `scResults(`, `evidenceForRecord(` in app/, src/ and scripts/.
- A survey script over every Small Claims claim type listing items whose text matches the 20 days, noting in default,
  r. 8.10, r. 9.03 / terms of payment / instalment, default judgment, r. 11.06 / set aside; grouped by distinct text.
