# Places list: amount parts, batch 2 (owner's decision 4 on #946; batch approved 26 Dec 2026, two rows held)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is either one whose id begins "amount", or one flagged `amountPart: true`. `amountTargetOf` (evidenceCovers.ts) reads it, as in batch 1 (#948).

Batch 2 covers 8 Small Claims kinds:
- **7 existing parts are flagged.** Their words are unchanged.
- **The gig platform kind gains a new part,** with batch 1's approved shared text (amountPartText.ts) and its own verification record and evidence line. It is listed in claimGrounds.ts `needed`, among the items needed whichever ground is used. "The work was done and the pay or tips were not paid" is one of that kind's two separate grounds, so it cannot be the amount part. test:evidence-links checks this.
- **Two rows are held for the architect's decision** (owner, 26 Dec 2026):
  - sc-defence-want-to-claim-back;
  - sc-claim-roommate-or-shared-house.

  Both stay on the no-amount-part list.

## Every place

**The 7 flagged parts**
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:380](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L380): invoice-unpaid-amount (sc-claim-unpaid-clinic-invoice).
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:252](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L252): lessons-or-care-given-and-amount-owing (sc-claim-unpaid-lesson-or-childcare-fees).
- [src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts:993](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts#L993): hours-and-amount-caregiver (sc-claim-caregiver-or-domestic-worker-unpaid).
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:897](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L897): dues-unpaid-amount (sc-claim-club-or-association-dues).
- [src/lib/case-system/intake/claimTypes.ts:2084](src/lib/case-system/intake/claimTypes.ts#L2084): loss-amount-dog-bite (sc-claim-dog-bite-animal-injury).
- [src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:112](src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts#L112): share-of-prize-unpaid (sc-claim-group-prize-dispute).
- [src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts:1104](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts#L1104): money-or-property-employer (sc-claim-employer-suing-former-employee).

(Line numbers are before the edit; each flag adds two lines.)

**The new part**
- [src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts:766](src/lib/case-system/intake/moreClaimTypes/sc-work-1.ts#L766): amount-gig, placed right after platform-terms-gig and before the two grounds. A paper that ties between two items links to the one listed first (evidenceLinksOf); the screen still groups grounds and needed, so the person suing sees no change in order. Measured with the real evidenceLinksOf: "Platform earnings statements" and "Per-job earnings breakdown" link to amount-gig.
- [docs/status/f2-parts-check.json](docs/status/f2-parts-check.json): amount-gig recorded as needed whichever ground is used (ALL), as test:claim-grounds requires of every item of a sorted kind.
- [src/lib/case-system/intake/claimGrounds.ts:40](src/lib/case-system/intake/claimGrounds.ts#L40): amount-gig added to `needed`.

**Records and lists**
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): amount-gig's new record. The flags change no fingerprint, because the flag is not part of it.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): the 8 kinds come off. The two held kinds stay.
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): the batch 2 rows.
- [scripts/verification/verifyEvidenceLinks.ts](scripts/verification/verifyEvidenceLinks.ts) check 5. A kind's amount part (one flagged, or one whose id begins "amount") is never one of its separate grounds, and also never drawn inside one (`partOf`). The second agent found that gap while checking batch 3: the timeshare kind's refund part sits inside a ground. It holds for every kind today.

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| The new part's words and sources | amountPartText.ts, with its record in catalogue-verification.json, checked by test:catalogue-verified |
| Grounds and items needed | CLAIM_GROUNDS (claimGrounds.ts) |

## How searched

- **Names**, with git grep in `src`:
  - each element id;
  - the kind id `sc-claim-gig-platform-payment` (declaredProfiles.ts, claimGrounds.ts, defendantViews.json, plan.json, sc-work-1.ts; only claimGrounds.ts and sc-work-1.ts hold its parts);
  - `amountPart`, `amountTargetOf`.
- **Words:**
  - the shared part text is only in amountPartText.ts;
  - the new evidence line "What you were not paid" was not found anywhere before.
- **Count:** 14 places.
