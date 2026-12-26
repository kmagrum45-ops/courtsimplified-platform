# Places list: amount parts, batch 3 (owner's decision 4 on #946; batch 3 and the held rows decided 26 Dec 2026)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is either one whose id begins "amount", or one flagged `amountPart: true`. `amountTargetOf` (evidenceCovers.ts) reads it.

Batch 3 covers 16 Small Claims kinds:
- **5 existing parts are flagged.** Their words are unchanged:
  - short-term rental, engagement ring, energy bill (batch 3 rows 1-3);
  - jointly bought, return of belongings (held rows, marked).
- **11 kinds gain a new part,** with batch 1's approved shared text (amountPartText.ts), its own verification record and an evidence line:
  - ticket resale (row 4, owner: not a flag);
  - door-to-door, timeshare, solar, travel agent, e-transfer, towing (rows 5-10);
  - co-owners and home purchase (held rows);
  - "Wanting to claim back" and roommate (from batch 2).
- **Placement.** In a kind with grounds (ticket, timeshare, solar), the new part goes in `needed` (claimGrounds.ts) and in the second check's record as ALL (f2-parts-check.json). It sits right after the kind's first needed item, so a paper that ties links to it. In other kinds it goes last.
- **Not in this PR:** the replacement of the home purchase part's too-broad sentence. The owner asked to see the exact line first.

## Every place

**The 5 flagged parts**
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts:77](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts#L77): short-stay-money-owed.
- [src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts:362](src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts#L362): gift-value-ring.
- [src/lib/case-system/intake/moreClaimTypes/gaps-5.ts:552](src/lib/case-system/intake/moreClaimTypes/gaps-5.ts#L552): refund-not-received-ecb.
- [src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts:639](src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts#L639): share-claimed-joint.
- [src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts:498](src/lib/case-system/intake/moreClaimTypes/sc-family-adjacent-1.ts#L498): value-of-items-belongings.

(Line numbers are before the edit.)

**The 11 new parts, each after the item named**
- [gaps-1.ts](src/lib/case-system/intake/moreClaimTypes/gaps-1.ts): amount-tix after ticket-and-seller-tix (line 955); amount-tra after false-information-tra (line 592).
- [sc-goods-and-services-4.ts](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-4.ts): amount-d2d after refund-after-cancelling-d2d (line 318); amount-tsv after time-share-agreement-tsv (line 1416).
- [sc-goods-and-services-3.ts](src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-3.ts): amount-sol after consumer-agreement-sol (line 1187).
- [sc-money-owed-1.ts](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-1.ts): amount-etransfer after no-reason-to-keep-etransfer (line 344).
- [claimTypes.ts](src/lib/case-system/intake/claimTypes.ts): amount-tow after no-rate-disclosure (line 1076).
- [sc-housing-1.ts](src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts): amount-coowner after co-owner-amount-within-limit (line 995); amount-roommate after burden-of-proof-roommate.
- [sc-housing-2.ts](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts): amount-homepurchase after home-purchase-amount-within-limit (line 726).
- [sc-defendant-side-1.ts](src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-1.ts): amount-claimback after what-the-claim-contains-back.

**Grounds and their record**
- [src/lib/case-system/intake/claimGrounds.ts](src/lib/case-system/intake/claimGrounds.ts): amount-tix, amount-tsv and amount-sol added to `needed`.
- [docs/status/f2-parts-check.json](docs/status/f2-parts-check.json): the same three, recorded as ALL.

**Records and lists**
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): 11 new records. The flags change no fingerprint.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): the 16 kinds come off.
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): the batch 3 rows.
- [scripts/verification/verifyBothSidesEveryKind.ts](scripts/verification/verifyBothSidesEveryKind.ts) R6. In the claim back kind, the one kind where the person being sued makes a claim of their own (Form 10A), "you are claiming" is allowed. The new part quotes the guide's "[f]ill in the amount that you are claiming", and the guide applies that list to both forms. "The person you are suing" is still caught there, and two self-tests hold both halves.

**Found, held for the architect (not changed here)**
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts:732](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts#L732): "or for something other than money, is outside it". This is the only copy of the sentence.

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| The new parts' words and sources | amountPartText.ts, with each record in catalogue-verification.json, checked by test:catalogue-verified |
| Grounds and items needed | CLAIM_GROUNDS (claimGrounds.ts), with its record f2-parts-check.json, checked by test:claim-grounds |

## How searched

- **Names**, with git grep in `src`:
  - each element id and each kind id;
  - each new id (none was in use);
  - `amountPart`, `amountTargetOf`.
- **Words:**
  - "something other than money", "other than money", "not money" and "is outside it" in src, app, docs/sources and scripts. The home purchase sentence is the only copy; the other hits are unrelated (a writ of delivery, the court-path rule, number parsing).
  - the shared text is only in amountPartText.ts.
- **Count:** 36 places.
