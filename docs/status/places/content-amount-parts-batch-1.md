# Places list: amount parts, batch 1 (owner's decision 4 on #946; batch approved 26 Dec 2026)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is either one whose id begins "amount", or one flagged `amountPart: true`.

Batch 1 covers 10 Small Claims kinds:
- **8 existing parts are flagged.** Their words are unchanged.
- **2 kinds gain a new part,** "The amount claimed is accurate and remains unpaid". Its text is that of the approved part on sc-claim-unpaid-debt-services, with each changed letter shown in brackets ("[f]ill", "[c]alculate"; owner, 26 Dec 2026).
- **The original part takes the same brackets,** and its verification record is updated.
- **Each new part has its own verification record.**
- **The "every amount needs a part" check skips the 13 defence kinds** where the person sued claims nothing of their own. "Wanting to claim back" stays on the list, for batch 2.

## Every place

**The flag and its reader**
- [src/lib/case-system/intake/claimTypes.ts:306](src/lib/case-system/intake/claimTypes.ts#L306): `PlaintiffElement.amountPart`.
- [src/lib/case-system/results/evidenceCovers.ts:51](src/lib/case-system/results/evidenceCovers.ts#L51): `EvidenceTarget.amountPart`.
- [src/lib/case-system/results/evidenceCovers.ts:89](src/lib/case-system/results/evidenceCovers.ts#L89): `amountTargetOf`, the one reader.
- [src/lib/case-system/results/scResults.ts:380](src/lib/case-system/results/scResults.ts#L380): the targets carry the flag.

**The 8 flagged parts**
- [src/lib/case-system/intake/claimTypes.ts:1207](src/lib/case-system/intake/claimTypes.ts#L1207): loss-amount-goods.
- [src/lib/case-system/intake/claimTypes.ts:2211](src/lib/case-system/intake/claimTypes.ts#L2211): loss-amount-services.
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:528](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L528): b2b-amount-and-interest.
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts:452](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts#L452): deposit-amount-unpaid-deposit.
- [src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-1.ts:786](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-1.ts#L786): loss-defp.
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:784](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L784): rent-arrears-amount.
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts:845](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts#L845): payments-missed-settlement.
- [src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-3.ts:317](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-3.ts#L317): loss-wr.

**The 2 new parts**
- [src/lib/case-system/intake/claimTypes.ts:2489](src/lib/case-system/intake/claimTypes.ts#L2489): sc-claim-consumer-cancellation-refund, after refund-not-received-in-time.
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts:597](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts#L597): sc-claim-overpayment-not-refunded, after no-reason-to-keep-overpay.

**The original part**
- [src/lib/case-system/intake/claimTypes.ts:647](src/lib/case-system/intake/claimTypes.ts#L647): amount-unpaid, with the brackets.

**Every copy of the quote, now in brackets (43 lines in 23 files; the shared text is in [src/lib/case-system/intake/amountPartText.ts:16](src/lib/case-system/intake/amountPartText.ts#L16))**
- src/lib/case-system/intake/amountPartText.ts: [7](src/lib/case-system/intake/amountPartText.ts#L7), [17](src/lib/case-system/intake/amountPartText.ts#L17), [18](src/lib/case-system/intake/amountPartText.ts#L18).
- src/lib/case-system/intake/claimTypes.ts: [590](src/lib/case-system/intake/claimTypes.ts#L590), [1220](src/lib/case-system/intake/claimTypes.ts#L1220), [1349](src/lib/case-system/intake/claimTypes.ts#L1349), [1536](src/lib/case-system/intake/claimTypes.ts#L1536), [1711](src/lib/case-system/intake/claimTypes.ts#L1711), [2226](src/lib/case-system/intake/claimTypes.ts#L2226), [3218](src/lib/case-system/intake/claimTypes.ts#L3218), [4146](src/lib/case-system/intake/claimTypes.ts#L4146), [4674](src/lib/case-system/intake/claimTypes.ts#L4674), [5120](src/lib/case-system/intake/claimTypes.ts#L5120).
- src/lib/case-system/intake/moreClaimTypes/gaps-1.ts: [91](src/lib/case-system/intake/moreClaimTypes/gaps-1.ts#L91).
- src/lib/case-system/intake/moreClaimTypes/gaps-2.ts: [99](src/lib/case-system/intake/moreClaimTypes/gaps-2.ts#L99).
- src/lib/case-system/intake/moreClaimTypes/gaps-5.ts: [81](src/lib/case-system/intake/moreClaimTypes/gaps-5.ts#L81).
- src/lib/case-system/intake/moreClaimTypes/gaps-6.ts: [95](src/lib/case-system/intake/moreClaimTypes/gaps-6.ts#L95).
- src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-2.ts: [398](src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-2.ts#L398), [513](src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-2.ts#L513), [911](src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-2.ts#L911).
- src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts: [64](src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts#L64).
- src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-1.ts: [84](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-1.ts#L84).
- src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-2.ts: [63](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-2.ts#L63).
- src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-3.ts: [80](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-3.ts#L80).
- src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-4.ts: [73](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-4.ts#L73).
- src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-5.ts: [79](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-5.ts#L79).
- src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts: [67](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts#L67).
- src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts: [116](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L116), [256](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L256), [385](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L385), [533](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L533), [646](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L646), [793](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L793), [901](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L901).
- src/lib/case-system/intake/moreClaimTypes/sc-neighbours-1.ts: [64](src/lib/case-system/intake/moreClaimTypes/sc-neighbours-1.ts#L64).
- src/lib/case-system/intake/moreClaimTypes/sc-neighbours-2.ts: [74](src/lib/case-system/intake/moreClaimTypes/sc-neighbours-2.ts#L74).
- src/lib/case-system/intake/moreClaimTypes/sc-other-1.ts: [87](src/lib/case-system/intake/moreClaimTypes/sc-other-1.ts#L87).
- src/lib/case-system/intake/moreClaimTypes/sc-other-2.ts: [127](src/lib/case-system/intake/moreClaimTypes/sc-other-2.ts#L127).
- src/lib/case-system/intake/moreClaimTypes/sc-other-3.ts: [79](src/lib/case-system/intake/moreClaimTypes/sc-other-3.ts#L79).
- src/lib/case-system/intake/moreClaimTypes/sc-property-damage-1.ts: [76](src/lib/case-system/intake/moreClaimTypes/sc-property-damage-1.ts#L76).
- src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts: [84](src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts#L84).
- src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts: [72](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts#L72), [1110](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts#L1110).

**Records and lists**
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json) and 22 files under docs/sources/catalogue-verification/:
  - 112 records re-fingerprinted for the brackets (quotes and verifiedAt unchanged; the change is noted in howRead);
  - two new records.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): the 10 kinds and the 13 defence kinds come off.
- [scripts/verification/verifyEvidenceLinks.ts](scripts/verification/verifyEvidenceLinks.ts):
  - check 5 reads the flag;
  - defence kinds with no own claim are skipped;
  - "Wanting to claim back" is kept.
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): the rows.

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| Its words and sources | claimTypes.ts with its record in catalogue-verification.json, checked by test:catalogue-verified |

## How searched

- **Names**, with grep in `app/`, `src/` and `scripts/`:
  - amountTargetOf, `/^amount/`, startsWith("amount");
  - EvidenceTarget, plaintiffElements.
- **Words:**
  - "ill in the amount that you are claiming" and "alculate and explain the amount", with git grep in src and app. 43 lines in 23 files, listed above. Each is the original part's quote, copied into another kind's amount part.
  - defendantViews.json's internal "why" note quotes it too. That note is never shown, so it is left as it is.
- **Count:** 20 places, plus the 43 quote lines.
