# Places list: amount parts, batch 7, the first damages batch (owner's damages text of 26 Dec 2026; batch approved 27 Dec 2026)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is one whose id begins
"amount", or one flagged `amountPart: true`; `amountTargetOf` (evidenceCovers.ts) reads it.

This PR, as approved by the owner ("Batch 7 approved as drafted", 27 Dec 2026):
- **The one damages text** goes into amountPartText.ts beside the debt text: `DAMAGES_PART_NAME` "The amount claimed and how
  it is shown", `DAMAGES_PART_EXPLANATION` (approved 26 Dec 2026), `DAMAGES_PART_SOURCE` (the getting-ready-court page),
  `DAMAGES_PART_ALSO_CITES` (the making-claim page), and `DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66`, made from the one text
  by leaving out guide line 66's sentence (owner, 27 Dec 2026: for the two defamation kinds, harassment and privacy).
- **10 kinds gain a new part** with its own verification record (naming its version) and a plain evidence line with no
  law. Rows 1-4 (defamation online, employer defamation, harassment, privacy) use the text without line 66; rows 5-10
  (assault, hospital or clinic, medical or dental, cosmetic, product, food poisoning) the full text.
- No procedural note and no other part is changed (damages-priv and harm-and-loss-batt stay as they are).

## Every place

(Line numbers are before the edit.)

**The text**
- [src/lib/case-system/intake/amountPartText.ts](src/lib/case-system/intake/amountPartText.ts): the damages text, once.

**The 10 new parts** (placement rule of the batch: a kind with no grounds, last, except privacy, before damages-priv; a
kind with grounds, into `needed`, after its existing needed item)
- [sc-other-1.ts:994](src/lib/case-system/intake/moreClaimTypes/sc-other-1.ts#L994): amount-defo, last (no line 66).
- [sc-other-1.ts:1173](src/lib/case-system/intake/moreClaimTypes/sc-other-1.ts#L1173): amount-priv, after highly-offensive-priv, before damages-priv (no line 66), so the calculation of the amount links to it.
- [sc-work-1.ts](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts): amount-def, last (no line 66).
- [gaps-3.ts](src/lib/case-system/intake/moreClaimTypes/gaps-3.ts): amount-har, last (no line 66); amount-batt, last.
- [sc-other-2.ts](src/lib/case-system/intake/moreClaimTypes/sc-other-2.ts): amount-hosp, last.
- [sc-injury-2.ts](src/lib/case-system/intake/moreClaimTypes/sc-injury-2.ts): amount-scmed, last; amount-sccos, after damage-and-cause-sccos (last).
- [sc-injury-1.ts](src/lib/case-system/intake/moreClaimTypes/sc-injury-1.ts): amount-scprod, after damage-and-cause-scprod (last); amount-scfood, after illness-and-cause-scfood (last).
- Each of the six files gains (or extends) the amountPartText import.

**Grounds, records, lists**
- [src/lib/case-system/intake/claimGrounds.ts:36](src/lib/case-system/intake/claimGrounds.ts#L36), [:42](src/lib/case-system/intake/claimGrounds.ts#L42), [:48](src/lib/case-system/intake/claimGrounds.ts#L48), [:49](src/lib/case-system/intake/claimGrounds.ts#L49): the `needed` lists of food poisoning, harassment, cosmetic and product gain the new part.
- [docs/status/f2-parts-check.json](docs/status/f2-parts-check.json): an "ALL" entry for each of the 4 new `needed` items.
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): 10 new records, each naming its version.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): 10 kinds come off (26 to 16).
- [scripts/verification/verifyEvidenceLinks.ts](scripts/verification/verifyEvidenceLinks.ts): check 7, the variant is the full text minus line 66's sentence and nothing else, and every part with the damages name uses one of the two texts.
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): section 38, rows 242-248.

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| The damages text and its one variant | amountPartText.ts; each record in catalogue-verification.json, checked by test:catalogue-verified; the variant by test:evidence-links check 7 |
| Which parts are needed whatever the ground | CLAIM_GROUNDS (claimGrounds.ts), checked against f2-parts-check.json by test:claim-grounds |

## How searched

- **Names**, with git grep in `src`, `scripts` and `docs`: each kind id; each new element id (none was in use in its kind);
  `amountPart`, `amountTargetOf`, `evidenceLinksNoAmountItem`, `f2-parts-check`.
- **Words:** "non-liquidated" and "The amount claimed and how it is shown" were in no source file before; the ten kinds'
  procedural notes and existing parts were read and are not touched.
- **Where papers link** (scratch check b3check/tie7.ts, recorded in the batch draft): the calculation and totals go to the
  new part on all 10 kinds (on privacy only with the part before damages-priv).
- **Count:** 18 places.
