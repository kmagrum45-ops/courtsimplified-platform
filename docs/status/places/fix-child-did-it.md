# Places list: fix/child-did-it (round of 10 Dec 2026, Part 3.6, first part)

## The fact

Whether a party is under 18 (the catalogue's applicability fact `partyIsMinor`, catalogueConditions.ts:25), read from
the story ("son", "daughter", "kid", "child", "teenager", an age under 18) with the story's own words, so that "A child
was flying or playing" (Parental Responsibility Act, 2000, s. 2) and the kind's other items gated on it show, the child
items first on page 2. Today nothing reads the fact: `readingAnswersOf` gives only the newspaper fact, and the results
step's `asks` are read by no page, so the eleven items gated on it never show. Small Claims only (the catalogue
conditions and page 2's results are Small Claims). The parent's name on the Parties step is the second part (its own PR).

## Every place

Stored:

1. `src/lib/case-system/caseFile/readingStated.ts:35` `READ_FACTS`: the reading's list (what the AI is told to read).
   Gains `partyIsMinor` (yes-no). Kept on the record as `readStated.partyIsMinor` by the checked reading, like every
   reading fact; nothing new is saved.

Worked out:

2. `src/lib/case-system/caseFile/readingStated.ts:163` `YES_NO_SHOWN`: one quote check per yes/no fact (a fact with no
   check is never kept). Gains the `partyIsMinor` check.
3. `src/lib/case-system/caseFile/readingStated.ts:111` `readingAnswersOf`: THE OWNER of the applicability answers the
   story gives. Gains `partyIsMinor`, through `storyReadOf` (flow/storyStated.ts:79), never read directly.
4. `src/lib/case-system/applicability/itemApplies.ts:14` and `catalogueConditions.generated.ts` (the eleven items gated
   on `partyIsMinor`): read, not changed.
5. `src/lib/case-system/results/scResults.ts:236` `scResults`: the child items that name the Parental Responsibility
   Act (`sc-claim-drone-ball-or-sports-equipment|consideration|child-was-playing-ds`,
   `sc-claim-vandalism-known-person|consideration|child-did-it-vk`) come back first, as `leading`.

Shown:

6. `app/builder/_flow/ResultsBlocks.tsx:35` (page 2): draws `leading` at the top, above "What you will need to show".
7. The AI's fact list: `readFactsCatalogue` (readingStated.ts:127), from `READ_FACTS`, so the new line reaches the
   reading's prompt with no other change.

Read the fact, not changed, with the reason:

8. `src/lib/case-system/caseFile/factMeanings.ts`, `factRegistry.ts`, `factTypes.ts`, `missingFacts.ts`: the case-file
   facts. `partyIsMinor` is an applicability fact, not a case-file fact; it is asked on no page (the owner's item says
   to read it from the story) and fills no form box.

Count: 8 places; 3 files changed (readingStated.ts, scResults.ts, ResultsBlocks.tsx).

## Owner

`readingAnswersOf` (caseFile/readingStated.ts) for the answer, through `storyReadOf`; `itemApplies` for whether each
item shows; `scResults` for the order.

## How searched

- `git grep "A child was flying or playing"` and `partyIsMinor` over src/ and app/.
- The generated conditions searched for every item whose condition names `partyIsMinor` (11).
- `grep -rn "\.asks\b"` over app/ and src/: no page reads the results step's asks.
- `git grep` for `publishedInNewspaperOrBroadcast` and `READING_ONLY_FACTS`, the one other applicability fact the
  reading gives, to follow its path.
