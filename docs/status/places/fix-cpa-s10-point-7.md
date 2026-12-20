# Places: the Consumer Protection Act s. 10 point (BIG TEST 1, item 7)

## The fact

Whether the case holds the person's confirmed fact "the price the other side gave was an estimate, and they charged more
than it", and so whether the s. 10 point (an estimate exceeded by more than 10 per cent) shows.

Site owner, round "BIG TEST 1" of 19 Dec 2026, item 7: "CPA s. 10 POINT: shown only when the confirmed record says the price
the person being sued gave was an estimate and the final charge went over it. A different contractor's estimate (T3:
Ridgeback) never triggers it. Live row on T3: not shown." Owner, 20 Dec 2026: "Hide the point everywhere until the case holds
a confirmed fact ... Approved wording for the question that records it: "Did {the other side} give you an estimate of the
price before doing the work, and then charge you more than that estimate?" Yes / No. Ask it once, on page 1, only for
consumer goods and services kinds where the story or a document mentions an estimate or quote from the person being sued,
or a final bill higher than what was quoted. Never ask it when the price was a fixed contract price, and never because of
another business's estimate (T3: Ridgeback). Live rows: T3 never asked and never shown; a fixture where the contractor
quoted $5,000 and billed $6,200 is asked and, on Yes, shown."

Before (read in the code, and proved by test:cpa-s10-point on main's conditions: 9 checks fail, "T3: never shown" among
them): the s. 10 items had no showing condition beyond their kind, so they showed whenever the story fit chose them (the
AI's numbers, `src/lib/case-system/results/storyFit.ts`) or always with no fit; the home-services kind's note showed on
every case of that kind. Nothing in the case file recorded an estimate from the other side.

Courts: Small Claims only (the kinds that carry s. 10). Side: the consumer in each kind.

## Every place

Stored (1): the case's answers, by question id `sc-estimate-exceeded` (caseFile.ts `answers`), as page 1 keeps every intake
answer with no slot of its own. No new column, no new slot.

Whether the point shows (the catalogue's one owner of "when an item applies", no second gate):
- `src/lib/case-system/applicability/catalogueConditions.ts:31` the applicability fact `estimateExceeded`.
- `scripts/content/generateCatalogueConditions.ts:43` the rule giving it to every item whose words are s. 10 of the
  Consumer Protection Act ("s. 10 (n) ... of the Consumer Protection Act"); `catalogueConditions.generated.ts` regenerated:
  exactly the 6 items, nothing else (+70 lines):
  1. sc-claim-contractor-poor-or-incomplete-work, consideration estimate-exceeded-cpw;
  2. sc-claim-homeowner-wont-pay-contractor, consideration estimate-exceeded-hwp;
  3. sc-claim-item-damaged-by-a-service, consideration estimate-exceeded-dmg;
  4. sc-claim-home-services-not-performed, note 1;
  5. sc-claim-website-app-or-software-build, consideration extra-work-web;
  6. sc-defence-sued-by-a-contractor, consideration estimate-ten-per-cent-rule.
- `src/lib/case-system/caseFile/readingStated.ts` readingAnswersOf: `estimateExceeded` from the person's own answer only
  (never the story's, never an answer still waiting on its confirm).
- `src/lib/case-system/results/storyFit.ts:94` an item waiting on the fact is never offered to the story-fit call.
- Shown through scResults (page 2, the case page, the forms guide: SITE_MAP.md "Who reads what"); unchanged code there.

Whom it is asked of, and when:
- `src/lib/case-system/caseFile/estimateExceeded.ts` (new, the owner module): the question id, the consumer's side in each
  kind, and the kinds that carry the point (read from the generated conditions, never a second list).
- `src/lib/case-system/caseFile/factRegistry.ts` rule `estimateExceeded`: a kind that carries the point, the consumer's side.
- `src/lib/case-system/caseFile/readingStated.ts` READ_FACTS `estimateFromOtherSide` (yes-no) and its quote check
  (YES_NO_SHOWN: an estimate, quote or bill over it in the quote; never another business's, never a fixed price, never one denied; a "No"
  is kept when the quote shows a fixed contract price or says no estimate was given, and asks and shows nothing, as nothing
  kept does). The AI reading states it; code keeps it only when its quote shows it (site owner, 10 Dec 2026: story facts
  from the reading through storyReadOf, never a new story pattern).
- `src/lib/case-system/caseFile/missingFacts.ts` FLOW_QUESTIONS entry; asked only when the checked reading kept it; the
  other side's name in place of "the other side" (the other party's one owner).
- `src/lib/case-system/intake/questionBank.ts` `sc-estimate-exceeded`, the owner's words, yes-no, with "I'm not sure" as on
  every question (test:select-questions: no question dead-ends; only the person's Yes shows the point).
- Registries every fact is in (each guarded by its own suite): `factsOfQuestion.ts`, `factRecord.ts`, `factTypes.ts`,
  `factMeanings.ts`, `factPlaces.ts`.

Found, not changed (with why):
- `app/claims/[id]/page.tsx:102,148` the public claims library: the kind's general page, not about anyone's case.
- `src/lib/content-library/contentInventory.ts:173` the inventory of library items: no person's case.
- `src/lib/case-system/intelligence/groundedCognition.ts:159,224` the analysis engine's source pack (material the AI may
  cite, each legal statement checked): no case file reaches `buildSourcePack` (its caller `courtSimplifiedBrain.ts:2609`
  passes the intake, not the record). Listed for the engine's retirement (owner, 12 Dec 2026).
- `src/lib/case-system/intake/claimTypes.ts:2994` dispute-overcharge (repair shops): s. 58 (2), not s. 10; not item 7.
- A document that mentions the estimate: the documents' text is not in the case file; not covered yet.
- Without credit the reading states nothing, so the question is not asked and the point does not show: the safe side.

### The fact's registry entries (one line each, as every case fact has)

- `src/lib/case-system/caseFile/factsOfQuestion.ts`: the CaseFact union and `"sc-estimate-exceeded": ["estimateExceeded"]`.
- `src/lib/case-system/caseFile/factRecord.ts`, `src/lib/case-system/caseFile/factTypes.ts` ("yes-no"),
  `src/lib/case-system/caseFile/factMeanings.ts`, `src/lib/case-system/caseFile/factPlaces.ts` (page 1, gate FILE).
- `src/lib/case-system/applicability/catalogueConditions.generated.ts`: regenerated by
  `scripts/content/generateCatalogueConditions.ts` (the six items naming s. 10 wait on the fact; +70 lines).

### The live rows (site owner, 20 Dec 2026: "T3 never asked and never shown; a fixture where the contractor quoted $5,000 and billed $6,200 is asked and, on Yes, shown")

- `docs/acceptance/small-claims-journeys.md` T3 (from item 0a, the branch this one is on): its neverShown list holds the
  question's words and every name the library gives the point (a contractor's, a homeowner's, a business's).
- New story Q1 (Kingston deck: the contractor's own $5,000 estimate billed at $6,200), written for this check; its
  `answers.yesNo` makes the script answer the question Yes (the estimate is never a stated fact: a stated fact is never asked,
  rule (b)). `docs/acceptance/answer-key.json` Q1: $2,000 shown and the point under any of its three names; source
  owner-20dec-item7.
- `tests/browser/acceptance/small-claims-journeys.spec.ts`: the yes/no select reads `answers.yesNo`; row "(7) the estimate
  question is asked once and answered Yes" (Q1; `journeyRows.ts`); `rules.ts` the journey type's `answers.yesNo`.
- `.github/workflows/courtsimplified-acceptance-replay.yml` shard 4 selects Q1 (test:replay-every-story).

## Owner

`src/lib/case-system/caseFile/estimateExceeded.ts` (whom and when); the catalogue's conditions (whether it shows); the
question's words: `questionBank.ts` sc-estimate-exceeded.

## How searched

- `grep -rn "more than 10 per cent" src/lib` and `grep -rn "s\. 10\b" src/lib/case-system/intake` (every s. 10 item; the
  suite repeats this on the library objects and fails on any s. 10 item without the condition, or any other item with it).
- `grep -rln "defendantConsiderations\|considerationsForSide\|proceduralNotes" src app` (every reader of the items).
- `grep -rn "noticeToContractor\|bankruptcy"` (every registry a yes-no kind question and a reading-only yes-no fact are in).
- The words on screen: `grep -rn "What you may be able to raise\|What the other side may raise"`.
