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

**Records and lists**
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json):
  - the amount-unpaid record (new fingerprint, quotes unchanged);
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
  - "ill in the amount that you are claiming" (the one copy is claimTypes.ts:665);
  - "alculate and explain the amount" (the same part).
- **Count:** 20 places.
