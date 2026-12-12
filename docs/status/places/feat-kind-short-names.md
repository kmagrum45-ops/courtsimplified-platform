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
  chosen part's wording, "ball" in "baseball" counts, else the full library name; only words that tell the kind's parts
  apart count; 270 of the 275 story-read parts can be named this way, the other 5 always show the library name) and
  `kindPartsCatalogue` (THE COMBINED KINDS list in both reading prompts). `readingStated.ts checkedStated` rejects a
  `kindPart` whose quote does not name its parts.
- `src/lib/case-system/caseFile/caseFile.ts:1287` `kindNameForSide` (now the side's kind, then its shown name).
- `src/lib/case-system/caseFile/factRegistry.ts` (the read fact's registry entry), `factMeanings.ts`, `factTypes.ts`
  if the fact needs an entry there to be read.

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
  `src/lib/case-system/caseFile/aiCaseContext.ts:45` (claimKindOf words: now the short name, which is what the case
  holds), `src/lib/case-system/intake/claimTypeAiClassifier.ts:68`, `understandCase.ts:488` (the catalogue, with parts).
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

Forms: no form box holds the kind's name (grep of `src/lib/case-system/forms`, `src/lib/forms`, `app/forms` for
`claimKindOf`, `caseFileKindWords`: only `applicabilitySuggestions.ts`, which reads the kind's id).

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
