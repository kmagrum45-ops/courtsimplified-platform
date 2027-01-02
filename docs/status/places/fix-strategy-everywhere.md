# The case strategy follows the case's own kind and answers (owner, 1 Jan 2027, after reg7: items 3, 6 and 1)

The facts, in one line each:

1. TMS Lighting / authorities: a strategy cites only the case's own sources: the confirmed kind's catalogue entries (each
   element's, consideration's and note's `sourceUrl` and `alsoCites`) and its court's own procedure sources. reg7 S3 (kind
   sc-defence-sued-over-a-fallen-tree, negligence only) cited TMS Lighting v. KJS Transport, 2014 ONCA 1 (nuisance), which no
   kind in the library cites.
2. R71/R88: a "No" that rules a point out hides it in the strategy too (L-1: "No" to the letter question, so no cancellation
   or refund-after-cancellation point). Today the strategy is given no answers at all.
3. The jurisdiction-question repeat: investigated, see the report (no saved run text shows it; not changed here).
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
  consumer's own s. 10 point is moved from the other side's part to what has to be proven (fix 4, `isConsumersOwnPoint`).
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
  point) and B7's `isConsumersOwnPoint` (her own point is under "What you will need to show"). No change.
- Prompts to the AI: the four part questions (`strategyQuestions`) unchanged; the case facts text (`caseRecord.ts
  caseFactsText`) unchanged.
- Found, not changed: `civilStrategyEngine.ts`, `familyStrategyEngine.ts` (old engines; no authority, no answer, no estimate;
  not the strategy section).

Checks: `scripts/verification/verifyStrategy.ts` section 6 (every court, both sides, every part), each failing on the old code.

## Owner

- Which sources a strategy may cite: `retrieval/strategy.ts strategySources` (the confirmed kind's catalogue sources and the
  court's own, `storyRetrieval.ts ownCourtSource`).
- What a "No" rules out: `caseFile/cpaQuestions.ts answersRuleOut` (B6).
- Whose point the s. 10 estimate rule is: `caseFile/estimateExceeded.ts isConsumersOwnPoint` (B7).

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
