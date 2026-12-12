# Places: the kind of claim's shown name (short names for combined kinds)

## The fact

The NAME shown for the kind of claim the case holds. A combined kind ("Damage by a drone, ball or sports equipment") shows
only the part the story names ("Damage by a ball or sports equipment"), read by the AI reading through storyReadOf with its
quote checked against the story. Site owner, 10 Dec 2026 (round 3.5): 122 kinds split, 21 kept whole, side-chosen parts for
the construction lien and relocation kinds. Display only: the kind id and the library entry never change.

A story that names no part: the neutral name once the owner approves it; until then the full library name (unchanged).

## Every place

Stored:
- `src/lib/case-system/caseFile/caseFile.ts` `CaseFile.readStated` (the reading's checked facts): the new read fact
  `kindPart` is held here like every other read fact. No new record field, no new column.
- `src/lib/case-system/copy/kindNames.ts` (new): the short names, by kind id, in the one text store.

Worked out:
- `src/lib/case-system/caseFile/readingStated.ts` `READ_FACTS` (the read fact and what it means) and `checkedStated`
  (code checks the value: a split kind, its own part numbers, the quote in the story).
- `src/lib/case-system/understanding/understandCase.ts` `kindCatalogue` (the parts beside each combined kind in the list
  the reading chooses from) and the Civil and Family combined kinds list in both prompts (lines ~767, ~784).
- `src/lib/case-system/caseFile/kindShown.ts` (new): `kindShownName(file, kindId)`, THE ONE OWNER of the shown name.
- `src/lib/case-system/caseFile/kindPart.ts` (new): `kindPartOf` (code checks the reading's value: a combined kind a case can
  hold, its own part numbers), `quoteNamesParts` (site owner, 11 Dec 2026, answer 2: the quote must share a word with each
  chosen part's wording, else the full library name. After the separate review (11 Dec 2026): only a part's own words count
  (in no other part of the kind, not a small word); a word matches whole, as the end of a longer word of 4 letters or more
  ("ball" in "baseball", never "ball" in "balloon" or "bus" in "business"), or with a common ending ("canceled",
  "cancellation", "nannies"); a quote over 30 words names nothing. 271 of the 275 story-read parts can be named this way;
  the other 4 (listed in the suite) always show the library name) and
  `kindPartsCatalogue` (THE COMBINED KINDS list in both reading prompts). `readingStated.ts checkedStated` rejects a
  `kindPart` whose quote does not name its parts.
- `src/lib/case-system/caseFile/caseFile.ts:1299` `kindNameForSide` (now the side's kind, then its shown name).
- `src/lib/case-system/caseFile/kindShown.ts` `partsLine`: one named part shows its approved name; two parts or more show
  the library name (a joined line, "A flight delayed or a flight cancelled", was never approved; separate review).
- Not changed (looked at): `factRegistry.ts`, `factMeanings.ts`, `factTypes.ts`. `kindPart` is a read fact of the reading
  only (`READ_FACTS`), never a slot, so it needs no entry there.

Shown (each now reads the one owner):
- `src/lib/case-system/caseFile/caseFile.ts:1310, 1328, 1338` `claimKindOf(...).words`: the Case file, the Overview's
  Civil and Family kind line, the builder (`app/builder/page.tsx:1334`), the review panel
  (`app/_components/IntakeReviewPanel.tsx:345`), `app/cases/_components/CaseFilePanel.tsx:91`.
- `src/lib/case-system/caseFile/storyLines.ts:104` `caseFileKindWords` (the confirmed kind on the Case file): read the
  library name directly; now the owner.
- `src/lib/case-system/flow/reviewLines.ts:55` (the review page's kind line): read the library name directly; now the owner.
- `app/builder/_components/IntelligenceOverviewPanel.tsx:197` `pickedName` (the Overview's "Kind of claim you chose"):
  read the library name directly; now the owner.
- `app/cases/[id]/page.tsx:411` the Overview's kind (`claimKind`): built from the person's own record (`ownFile`), which
  holds no reading, so it would have shown the library name beside "What we have so far" showing the part; now the shown
  file (`shownFile`, #748), the same record the panel reads. The kind id is the same in both (the reading never offers a kind).

Which record each screen's kind reads, after #748: every saved-case screen reads the shown file
(`flow/flowCaseFile.ts shownCaseFileOfMaster`), page 1 and 2 the flow record (`flowCaseFileOf`), so they show the part. The
in-progress review panel (`app/_components/IntakeReviewPanel.tsx:260, 345`, `caseFileOf`) and the AI's case context
(`aiContext/savedCase.ts`, `caseRecord.ts`) read the person's own record and show the library name (the AI is told the
whole kind, by design; the review panel is listed for the builder's own PR).

Kept as the full library name, on purpose (count 9):
- Lists to choose a kind from: `app/builder/_flow/CaseQuestions.tsx:269`, `app/builder/_components/IntelligenceOverviewPanel.tsx:661`.
  A list of every kind names each in full so the person can choose.
- What the AI is told (it needs the whole kind): `src/lib/case-system/caseFile/aiContext/kindOfClaim.ts:26`,
  `src/lib/case-system/caseFile/aiCaseContext.ts:45` (claimKindOf words on the record it is given; the AI context is
  built from the person's own record, which holds no reading, so it gets the library name), `src/lib/case-system/intake/claimTypeAiClassifier.ts:68`, `understandCase.ts:488` (the catalogue, with parts).
- Not on any screen today (grep of `app/` for `.explanation` of a claim classification and `requiredProof`: none):
  `src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2323, 2333`.
- The old guided chat's suggestion (`src/lib/case-system/intake/orchestrateIntakeTurn.ts:472`, roleView.ts
  `kindNameForSide`): the chat holds no case file to read a part from.
- `src/lib/content-library/contentInventory.ts:150`: an internal inventory, not shown to a person.

Also changed: `src/lib/case-system/intake/moreClaimTypes/gaps-6.ts` (a comment only: the lawyer/paralegal fee kind's id is
historical, kept because saved cases hold it; site owner, 10 Dec 2026). `SITE_MAP.md` (the kind's shown name).

Not held by any case today (22 of the 122 approved kinds): 11 Civil and Family library kinds (a Civil or Family case holds a
category, `caseFile.ts DISPUTE_KIND`, never one of these) and 11 claim-type profiles (`claim-types/*Profiles.ts`). Their
names are in the store and shown nowhere until a case can hold them; the reading is not offered them.

For the site owner (a reading of the approved row, flagged): the approved commercial tenancy row ends "(by who the other
party is)". The store reads that from the story like any other part (the reading names "a dispute with a commercial
tenant" or "... landlord" with its quote, which must say "tenant" or "landlord"). It is not the side-chosen kind's rule
(by the person's own side), because the person bringing the case can be either the landlord or the tenant.

Forms: no form box holds the kind's name (grep of `src/lib/case-system/forms`, `src/lib/forms`, `app/forms` for
`claimKindOf`, `caseFileKindWords`: only `applicabilitySuggestions.ts`, which reads the kind's id).

The live check (`tests/browser/acceptance/rules.ts`, rule (i) kept and every answer on its line): a chosen kind passes when
the screen shows its library name or one of its approved part or neutral names (`kindShownAs`, read from copy/kindNames.ts,
never a copy). Run 48926781548 failed stories 9, 19, 20 and 21 only because the case page showed the approved part ("A
contractor left work unfinished") where the check wanted the library name. test:acceptance-rules checks that a name not
the kind's own still fails.

## Owner

`src/lib/case-system/caseFile/kindShown.ts` `kindShownName(file, kindId)`: the side's kind (roleView `kindForSide`), then
the part the reading named (storyReadOf `kindPart`), else the side's part for a side-chosen kind, else the approved
neutral name, else the library name.

## How searched

- `grep -rn "claimKindOf(" app src`: 11 callers.
- `grep -rnE "(CLAIM_TYPES|claimTypes|kinds?|claimType|kind)\b[^;]*\.name\b" app src` (the words read straight from the
  library): 18 lines, each listed above.
- `grep -rn "claimTypeName" app src`: the old chat and the classifier only.
- `grep -rn "kindNameForSide" src`: caseFile.ts (4) and roleView.ts / orchestrateIntakeTurn.ts.
- Words on screen: "Kind of claim you chose", "Kind of claim" (Case file, review), checked to come from the lines above.
