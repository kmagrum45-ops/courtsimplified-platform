# Places list: amount parts, batch 5 (owner's decision 4 on #946; approved 26 Dec 2026)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is either one whose id begins "amount", or one flagged `amountPart: true`. `amountTargetOf` (evidenceCovers.ts) reads it.

This PR, as approved by the owner on 26 Dec 2026:
- **3 existing parts are flagged.** Their words are unchanged: contractor lien ("The unpaid price as a money claim"), student residence ("Money is owed, within the Small Claims limit"), copyright ("The money claimed: damages and profits, or statutory damages").
- **5 kinds gain a new part,** with batch 1's approved shared text (amountPartText.ts), its own verification record and a plain evidence line with no law: airline baggage, new home defects, lawyer's or paralegal's fee, condo owner against the corporation, subletter. None of these kinds has grounds, so each goes last.
- **The owner's condition:** a new part never removes or contradicts a kind's forum note. No procedural note, and no other part, is changed; the new parts only add an element.
- **The check skips the mobile home park kind,** as it skips benefits and parking. Its own notes name the Landlord and Tenant Board's exclusive jurisdiction and give no Small Claims route.

## Every place

(Line numbers are before the edit.)

**The 3 flagged parts**
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts:894](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts#L894): unpaid-price-as-money-claim.
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts:395](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts#L395): student-housing-money-owed.
- [src/lib/case-system/intake/moreClaimTypes/gaps-5.ts:778](src/lib/case-system/intake/moreClaimTypes/gaps-5.ts#L778): damages-cop.

**The 5 new parts, each last in its kind**
- [src/lib/case-system/intake/moreClaimTypes/gaps-5.ts](src/lib/case-system/intake/moreClaimTypes/gaps-5.ts): amount-apb after terms-apb (line 407).
- [src/lib/case-system/intake/moreClaimTypes/gaps-1.ts](src/lib/case-system/intake/moreClaimTypes/gaps-1.ts): amount-nhd after claim-in-time-nhd (line 178).
- [src/lib/case-system/intake/moreClaimTypes/gaps-6.ts](src/lib/case-system/intake/moreClaimTypes/gaps-6.ts): amount-lpf after what-was-paid-lpf (line 383).
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts](src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts): amount-condocorp after loss-from-failure-to-perform-duty (line 711); amount-sublet after share-of-costs-not-a-sublet (line 588).

**Records, lists and the check**
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): 5 new records. The flags change no fingerprint.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): 9 kinds come off (8 gain a part, 1 is skipped).
- [scripts/verification/verifyEvidenceLinks.ts](scripts/verification/verifyEvidenceLinks.ts) check 5: the mobile home park kind joins the not-heard list, held to name the Board's exclusive jurisdiction in its own notes.
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): the batch 5 rows (section 34, rows 220-226).

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| The new parts' words and sources | amountPartText.ts, with each record in catalogue-verification.json, checked by test:catalogue-verified |
| Which kinds the check skips | check 5 of verifyEvidenceLinks.ts (OWN_CLAIM_DEFENCE_KINDS, NOT_HEARD_HERE) |

## How searched

- **Names**, with git grep in `src`, `scripts` and `docs`: each element id and kind id above; each new id (none was in use); `amountPart`, `amountTargetOf`.
- **Words:** the shared text is only in amountPartText.ts; the forum notes of the five kinds (proceduralNotes) were read and are not touched.
- **Count:** 13 places.
