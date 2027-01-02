# The case strategy follows the case's own kind and answers (owner, 1 Jan 2027, after reg7: items 3, 6 and 1)

The facts, in one line each:

1. TMS Lighting / authorities: a strategy cites only the case's own sources: the confirmed kind's catalogue entries (each
   element's, consideration's and note's `sourceUrl` and `alsoCites`) and its court's own procedure sources. reg7 S3 (kind
   sc-defence-sued-over-a-fallen-tree, negligence only) cited TMS Lighting v. KJS Transport, 2014 ONCA 1 (nuisance), which no
   kind in the library cites.
2. R71/R88: a "No" that rules a point out hides it in the strategy too (L-1: "No" to the letter question, so no cancellation
   or refund-after-cancellation point). Today the strategy is given no answers at all.
3. The jurisdiction-question repeat: the court's monetary limit said in two parts ("What the court must decide" and "Steps,
   tools and timing") from one passage of the law cited at two subsections (O. Reg. 626/00, s. 1 (1) and s. 1 (2)): each
   citation is narrowed to its own quote (citationCheck.ts citationForQuote), so withoutRepeatedPoints, which compared
   citation strings only, kept both. Now one passage is one source. (No saved reg7 page text shows the exact words seen.)
4. R70: the consumer's own CPA s. 10 estimate point, when she is the one suing, is hers ("What has to be proven"), never
   "What the law gives the other side".

## Every place

Stored (read only, no change):
- The confirmed kind: the case file's `claimKind` slot, read by `applicability/catalogueConditions.ts:52 confirmedKind` (the
  one reader conditions and the results step use). System map entry "claimKind" (held by a case-file slot).
- The person's answers: the case file's `answers` (`sc-letter-cancelled`, `sc-estimate-exceeded`), read by
  `caseFile/cpaQuestions.ts answersRuleOut` and `estimateExceeded.ts`. System map entry "estimateExceeded" (asked on page 1).
- The kind's sources: the catalogue (`intake/claimTypes.ts`, `civilClaimTypes.ts`, `familyMatterTypes.ts`, one list in
  `content-library/claimLibrary.ts:20 LIBRARY_MATTER_TYPES`, `libraryMatterType`), mapped to the corpus's sources
  (`docs/sources/retrieval/corpus-index.json` `sources`: url, readableUrl, path, file).
- The court's own procedure sources: `retrieval/storyRetrieval.ts:78-81` (SMALL_CLAIMS_ONLY, CIVIL_ONLY, FAMILY_ONLY), read
  by `excludedForCourt`.

Worked out:
- `src/lib/case-system/retrieval/strategy.ts buildStrategy`: the one place the four parts' statements are put together
  (list number, question, step card, each point once). Changed: each statement is kept only if every source it cites is the
  case's own (fix 1), its words are not ruled out by the person's answers (fix 2, `answersRuleOut`, the one test), and the
  consumer's own s. 10 point is moved from the other side's part to what has to be proven (fix 4, `consumerOwnsPointAsPersonSuing`).
- `src/lib/case-system/retrieval/storyRetrieval.ts excludedForCourt`: the court lists; a new `ownCourtSource` reads the
  same lists (no second copy).
- `app/api/case/strategy/route.ts loadCase`: the saved case now gives the strategy its case file (the answers, the story and
  the confirmed kind), read the way every screen reads it (`caseFile/caseFileOfMaster.ts caseFileOfMaster`).
- Not changed, read: `retrieval/checkedAnswer.ts` (each part is a checked answer; its sources come from the corpus and from
  `libraryOwned.ts`); `caseFile/cpaQuestions.ts` (B6, the one owner of "No"); `caseFile/estimateExceeded.ts` (B7, the one
  owner of "her own point").

Shown:
- `app/_components/StrategyPanel.tsx`: draws the four parts from the route (no change; it draws what the route returns).
- `app/_components/CaseStrategySection.tsx`: the section's "What the other side may raise" list is `scResults.considerations`
  (Small Claims only): the catalogue's own words and sources (so the kind's own), B6's `itemApplies` (a "No" hides a ruled-out
  point) and B7's `consumerOwnsPointAsPersonSuing` (her own point is under "What you will need to show"). No change.
- Prompts to the AI: the four part questions (`strategyQuestions`) unchanged; the case facts text (`caseRecord.ts
  caseFactsText`) unchanged.
- Found, not changed: `civilStrategyEngine.ts`, `familyStrategyEngine.ts` (old engines; no authority, no answer, no estimate;
  not the strategy section).

Changed, with lines:
- src/lib/case-system/retrieval/strategy.ts:98 `caseKindsOf` (side: caseFile.ts respondingFromRecord), :120
  `strategySources`, :135 `ownPointTest` (side: bringsTheCase), :187-193 `withoutRepeatedPoints` (same passage = same source),
  :207 and :227 (the filter: the case's own sources, then `answersRuleOut`), :233 (her own point moved to "prove"), :246 (a
  part given a moved point shows it).
- src/lib/case-system/retrieval/storyRetrieval.ts:85 `ownCourtSource`, :89 `excludedForCourt` (reads it).
- src/lib/case-system/retrieval/corpusIndex.ts:141 `corpusSourceIdsOf`.
- app/api/case/strategy/route.ts:61 `savedCaseOf` (the owned row), :92 (`loadCase` reads it), :113 (the file goes to the strategy).
- SITE_MAP.md, the strategy route's entry.

Checks: `scripts/verification/verifyStrategy.ts:276` section 6 (the jurisdiction repeat at :397) (every court, both sides, every part), each failing on the
old code.

Carried from the two branches this one is built on, each with its own places list
(docs/status/places/fix-no-answer-hides-everywhere.md, fix-s10-own-point-everywhere.md), not changed here:
- src/lib/case-system/caseFile/cpaQuestions.ts:127, src/lib/case-system/evidence/evidenceRecord.ts:140,
  src/lib/case-system/flow/elementMapForKind.ts:32, src/lib/case-system/intake/claimTypeOverviewContent.ts:193,
  src/lib/case-system/results/storyFit.ts:81 (B6);
- src/lib/case-system/caseFile/estimateExceeded.ts:59, src/lib/case-system/results/scResults.ts:432, app/claims/[id]/page.tsx:58 (B7).
- src/lib/case-system/policy/switches.ts: not changed by this branch; it shows only because origin/main has moved on to
  #1103 (strategy off) since B6 was cut, and goes when the branch is rebased.

## Owner

- Which sources a strategy may cite: `retrieval/strategy.ts strategySources` (the confirmed kind's catalogue sources and the
  court's own, `storyRetrieval.ts ownCourtSource`).
- What a "No" rules out: `caseFile/cpaQuestions.ts answersRuleOut` (B6).
- Whose point the s. 10 estimate rule is: `caseFile/estimateExceeded.ts consumerOwnsPointAsPersonSuing` (B7).

## How searched

- `npm run docs:system-map`: entries "claimKind" and "estimateExceeded".
- `grep -rn "buildStrategy\|strategyQuestions\|api/case/strategy" app src`: route.ts, StrategyPanel.tsx, strategy.ts
  (familyMasterCaseEngine.ts's `buildStrategyInput` is the old family engine).
- The words the person sees: `grep -rn "What the law gives the other side\|What has to be proven\|What the court must decide\|Steps, tools and timing" app src`:
  strategy.ts only.
- `grep -rln "TMS Lighting"`: the corpus index, decisionSources.ts, gaps-6.ts (a comment), SOURCING_NOTES.md; no kind's
  catalogue entry (probe over LIBRARY_MATTER_TYPES: none).
- Catalogue URLs to corpus sources: 2,499 of 2,509 catalogue source links resolve to a corpus source by url, readable url
  or saved path (the 10 that do not: 4 CanLII links, 3 ontario.ca car-repair page, 2 Moore v. Sweet pdf, 1 ontario.ca page).
