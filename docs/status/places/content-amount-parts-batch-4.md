# Places list: amount parts, batch 4, and the home purchase line (owner's decision 4 on #946; approved 26 Dec 2026)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is either one whose id begins "amount", or one flagged `amountPart: true`. `amountTargetOf` (evidenceCovers.ts) reads it.

This PR, as approved by the owner on 26 Dec 2026:
- **2 existing parts are flagged.** Their words are unchanged: non-compete ("The money claimed") and shared well ("The other side did not do what was agreed, and the amount claimed").
- **7 kinds gain a new part,** with batch 1's approved shared text (amountPartText.ts), its own verification record and an evidence line in plain words with no law: credit report, airline, bank, funeral, financial advisor, real estate agent, partnership.
- **Placement.** In a kind with grounds (airline, bank, funeral, partnership), the new part goes in `needed` (claimGrounds.ts) and in the second check's record as ALL (f2-parts-check.json), right after the kind's first needed item; the funeral kind has none, so its part goes first. In other kinds it goes last.
- **The check skips the 2 kinds Small Claims does not hear at all:** government benefits and parking/traffic/by-law. The owner approved five; the three Landlord and Tenant Board kinds (tenant against a former landlord, rooming house, mobile home park) stay on the list, because their own notes give a case Small Claims does hear (a home the Residential Tenancies Act exempts, s. 5). Held for the owner.
- **The home purchase line.** The part home-purchase-amount-within-limit loses "or for something other than money" and quotes s. 23 (1) of the Courts of Justice Act word for word, (a) and (b); its record's fingerprint is renewed.

## Every place

(Line numbers are before the edit.)

**The 2 flagged parts**
- [src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts:1396](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts#L1396): money-lost-noncompete.
- [src/lib/case-system/intake/moreClaimTypes/sc-neighbours-2.ts:493](src/lib/case-system/intake/moreClaimTypes/sc-neighbours-2.ts#L493): not-done-and-amount-sw.

**The 7 new parts**
- [src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-5.ts](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-5.ts): amount-crd after damages-crd (line 1113, last); amount-bnk after account-and-transaction-bnk (line 873).
- [src/lib/case-system/intake/moreClaimTypes/gaps-5.ts](src/lib/case-system/intake/moreClaimTypes/gaps-5.ts): amount-apd after disruption-in-carrier-control-apd (line 115).
- [src/lib/case-system/intake/moreClaimTypes/gaps-1.ts](src/lib/case-system/intake/moreClaimTypes/gaps-1.ts): amount-fun before contract-requirements-fun (line 751, first); amount-rea after false-information-rea (line 407, last).
- [src/lib/case-system/intake/moreClaimTypes/gaps-6.ts](src/lib/case-system/intake/moreClaimTypes/gaps-6.ts): amount-fam after false-information-fam (line 580, last).
- [src/lib/case-system/intake/moreClaimTypes/sc-other-2.ts](src/lib/case-system/intake/moreClaimTypes/sc-other-2.ts): amount-partner after agreement-partner (line 1428).

**The home purchase line**
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts:732](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts#L732): home-purchase-amount-within-limit, plainExplanation. The only copy of the sentence.
- [docs/sources/catalogue-verification/sc-housing-2.json:564](docs/sources/catalogue-verification/sc-housing-2.json#L564): its record. It already quotes s. 23 (1) (a) and (b); the fingerprint is renewed.

**Grounds and their record**
- [src/lib/case-system/intake/claimGrounds.ts](src/lib/case-system/intake/claimGrounds.ts) lines 27, 28, 38, 57: amount-apd, amount-bnk, amount-fun, amount-partner added to `needed`.
- [docs/status/f2-parts-check.json](docs/status/f2-parts-check.json): the same four, recorded as ALL.

**Records, lists and the check**
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): 7 new records. The flags change no fingerprint.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): 11 kinds come off (9 gain a part, 2 are skipped).
- [scripts/verification/verifyEvidenceLinks.ts](scripts/verification/verifyEvidenceLinks.ts) check 5: the 2 kinds Small Claims does not hear at all are skipped, each held to still exist and to name the body that hears it.
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): the batch 4 rows and the home purchase line.

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| The new parts' words and sources | amountPartText.ts, with each record in catalogue-verification.json, checked by test:catalogue-verified |
| Grounds and items needed | CLAIM_GROUNDS (claimGrounds.ts), with its record f2-parts-check.json, checked by test:claim-grounds |

## How searched

- **Names**, with git grep in `src`, `scripts` and `docs`: each element id and kind id above; each new id (none was in use); `amountPart`, `amountTargetOf`; `home-purchase-amount-within-limit` (the part, its record, and two status notes).
- **Words:** "something other than money", "other than money" and "is outside it" in src, app, docs/sources and scripts: the home purchase sentence is the only copy. The shared text is only in amountPartText.ts.
- **Count:** 22 places.
