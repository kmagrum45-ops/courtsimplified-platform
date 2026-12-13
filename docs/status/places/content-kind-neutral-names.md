# Places: the kind of claim's neutral name (round of 10 Dec 2026, 3.5; approved 12 Dec 2026)

## The fact

The name shown for a combined kind of claim when the story names none of its parts: the site owner's approved neutral
name (PR #750 comment 7644423417, approved on 12 Dec 2026 with 12 changes), else the library name. For the two
side-chosen kinds (construction lien, moving with a child) the neutral name shows only before the side is known.
Display only: kind ids and library entries are unchanged.

## Every place

Stored:
- src/lib/case-system/copy/kindNames.ts:145 `KIND_NEUTRAL_NAMES`: was empty, now 121 names (122 drafted; the hit and
  run kind keeps its library name, as approved). (1)

Worked out:
- src/lib/case-system/caseFile/kindShown.ts:42 `kindShownName`: the one owner of the shown name; the neutral name when
  no part is read, and now for a side-chosen kind while the side is not known. (1)

Shown (every screen reads `kindShownName`; none has its own copy):
- src/lib/case-system/caseFile/caseFile.ts:1299 `kindNameForSide` (Case file and Overview, `claimKindOf`). (1)
- src/lib/case-system/caseFile/storyLines.ts:104 the confirmed kind on the Case file. (1)
- src/lib/case-system/flow/reviewLines.ts:55 the review page. (1)
- app/builder/_components/IntelligenceOverviewPanel.tsx:202 the Overview's chosen kind. (1)
- Lists to choose a kind from keep every kind's full library name (unchanged, by design). (0)

Total: 6 places, 1 owner.

## Owner

kindShown.ts `kindShownName`, reading kindNames.ts `KIND_NEUTRAL_NAMES` and `KIND_PARTS`.

## How searched

- `grep -rn "kindShownName\|KIND_NEUTRAL_NAMES"` over app, src, scripts.
- The words a person sees: the library names of the split kinds are read only through `kindShownName` (test:kind-short-names
  asserts the one owner).
