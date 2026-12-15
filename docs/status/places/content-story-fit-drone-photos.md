# Places: the drone-only words of "Photos of earlier balls or damage", and story D1

## The fact

On a case of the kind "Damage by a drone, ball or sports equipment" whose story names only the drone, the evidence example
"Photos of earlier balls or damage" shows as "Photos of earlier drones or damage"; a ball story, or one naming both or
neither, keeps the library line (site owner, 14 Dec 2026, 3.5 last line, approved). Story D1, the owner's drone story, is
in the acceptance document so a live run can see it.

## Owner

`src/lib/case-system/copy/kindPartWording.ts:17` `KIND_PART_WORDING` (the words, by kind and part), applied only by
`src/lib/case-system/results/storyFit.ts:125` `storyFitWording`. Nothing else holds a part's words. The library line
itself (`intake/moreClaimTypes/sc-property-damage-2.ts:1353`) is unchanged.

## Every place it is stored, worked out and shown

Stored (2): the library line, `src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts:1353` (unchanged); the
part's words, `src/lib/case-system/copy/kindPartWording.ts:17` (the new row 10, part 1 only).

Worked out (1): `src/lib/case-system/results/storyFit.ts:125` `storyFitWording` (unchanged; a row with no words for a part
leaves the line as the library writes it, which is what the ball part needs).

Shown (2), both already calling `storyFitWording`, unchanged:
- page 2's evidence examples, `src/lib/case-system/results/scResults.ts:225` `evidenceForRecord` (examples filtered by the
  library's own keys, then worded);
- the case page's overview, `src/lib/case-system/intake/claimTypeOverviewContent.ts:191` `overviewContentOf` (lists the
  category names only, not examples; the line does not reach it).

Story D1 (3 places): `docs/acceptance/small-claims-journeys.md` (the story, word for word), `docs/acceptance/answer-key.json`
(its key: the kind name, no ball word, $650, August 2, 2026, the neighbour), and
`.github/workflows/courtsimplified-acceptance-replay.yml:50` (shard 4's grep selects `D1`; `test:replay-every-story` check 5
fails a story no shard selects).

Checks: `scripts/verification/verifyStoryFit.ts` section 9 (a row with no words for a part keeps the library line for that
part; a drone-only story shows no ball word); `docs/status/needs-review-wording.md` row 84.

## How searched

- `grep -rn "Photos of earlier balls" src app scripts docs`: the library line (1353), the review record, nothing else.
- `grep -rn "storyFitWording" src app`: storyFit.ts (owner), scResults.ts (2 calls), claimTypeOverviewContent.ts (1 call).
- `grep -rn -i "ball\|sports" sc-property-damage-2.ts`: every other ball line in the kind is in rows 1 to 9 or in its
  `signals` list (search phrases, never shown).
- `grep -rn "B1"` in `.github/workflows`, `tests/browser/acceptance`, `scripts/verification`: how a T/B story is selected
  (replay shard 4) and checked (the key, read by the spec by id).
