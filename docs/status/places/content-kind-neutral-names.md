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

Sent to the AI (the separate review of 13 Dec 2026 found the neutral names reached these through claimKindOf's
words, so the PR was not display only). They now read `ClaimKindHeld.aiWords` (caseFile.ts:1239, set at :1330, :1355,
:1358, :1361): the library name, or the part the story names, as before this PR, never the neutral name.
- src/lib/case-system/caseFile/aiCaseContext.ts:48 `researchCaseContext` (the research's "The kind of case ..."). (1)
- src/lib/case-system/caseFile/aiContext/kindOfClaim.ts:31, :40 `kindOfClaimForAi` (the saved case's AI context). (1)
- src/lib/case-system/caseRecord.ts:285 `caseFactsText` ("Kind of claim: ...", sent to the checked answer and strategy). (1)

Found, not changed:
- src/lib/case-system/caseReview/caseReview.ts:279 `claimKindWords`: only tested for presence, never shown or sent. (0)
- src/lib/case-system/courtSimplifiedBrain.ts:2323, :2333 reads `claimType.name` ("You confirmed this matches ..."):
  no screen renders it (`claimClassifications` has no .tsx reader), so it is not a shown name. (0)
- src/lib/case-system/intake/orchestrateIntakeTurn.ts:472: the intake suggestion's name is the library name, the name a
  person chooses from, like the lists. (0)

Total: 9 places, 1 owner of the shown name, 1 of the AI's words (claimKindOf).

## Owner

kindShown.ts `kindShownName`, reading kindNames.ts `KIND_NEUTRAL_NAMES` and `KIND_PARTS`.

## How searched

- `grep -rnE "claimKind(Of\(...\))?\.words|held\.words|proposal\.words|kindShownName"` over app and src: every
  reader of the kind's shown words, and which of them reach an AI call (aiCaseContext, kindOfClaim, caseRecord).

- `grep -rn "kindShownName\|KIND_NEUTRAL_NAMES"` over app, src, scripts.
- The words a person sees: the library names of the split kinds are read only through `kindShownName` (test:kind-short-names
  asserts the one owner).
