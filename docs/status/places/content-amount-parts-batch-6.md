# Places list: amount parts, batch 6, the exempt tenancies (owner's decision 4 on #946; approved 26 Dec 2026)

## The fact

Each amount a person claims sits under a checklist part about the amount. The kind's amount part is either one whose id begins "amount", or one flagged `amountPart: true`. `amountTargetOf` (evidenceCovers.ts) reads it.

This PR, as approved by the owner on 26 Dec 2026 ("Batch 6 as drafted"):
- **4 kinds gain a new part,** with batch 1's approved shared text (amountPartText.ts), its own verification record and a plain evidence line with no law: tenant against a former landlord, rooming or boarding house, landlord against a former tenant, a landlord who got rid of your things.
- **No ground is added** (owner: "Until then, don't add any ground"). In a home the Residential Tenancies Act exempts (s. 5), none of these kinds' grounds applies; that is recorded as a gap in the law map, to be drafted next and shown to the architect before it ships.
- No procedural note and no other part is changed; the new parts only add an element.

## Every place

(Line numbers are before the edit.)

**The 4 new parts**
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts:211](src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts#L211): amount-tenantformer before landlord-conduct-listed-in-s29, first in its kind.
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts:55](src/lib/case-system/intake/moreClaimTypes/sc-housing-1.ts#L55): amount-landlordformer before rent-lawfully-required-not-paid, first in its kind.
- [src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts:199](src/lib/case-system/intake/moreClaimTypes/sc-housing-2.ts#L199): amount-rooming after room-is-a-rental-unit.
- [src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts:570](src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts#L570): amount-ld after value-of-belongings-ld, last in its kind.
- [src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts:39](src/lib/case-system/intake/moreClaimTypes/sc-property-damage-2.ts#L39): the file gains the amountPartText import.

**Grounds, records, lists**
- [src/lib/case-system/intake/claimGrounds.ts:52](src/lib/case-system/intake/claimGrounds.ts#L52), [:60](src/lib/case-system/intake/claimGrounds.ts#L60), [:67](src/lib/case-system/intake/claimGrounds.ts#L67): the `needed` lists of sc-claim-landlord-against-former-tenant, sc-claim-rooming-or-boarding-house and sc-claim-tenant-against-former-landlord gain the new part. The disposed-of-belongings kind has no grounds entry.
- [docs/status/f2-parts-check.json](docs/status/f2-parts-check.json): an "ALL" entry for each of the 3 new `needed` items.
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): 4 new records.
- [scripts/verification/evidenceLinksNoAmountItem.json](scripts/verification/evidenceLinksNoAmountItem.json): 4 kinds come off (30 to 26).
- [docs/status/needs-review-wording.md](docs/status/needs-review-wording.md): the batch 6 rows.
- [docs/law-map/gap-rta-exempt-home-ground-2026-12-26.md](docs/law-map/gap-rta-exempt-home-ground-2026-12-26.md): the gap, recorded; nothing reads it on screen.

## Owner

| What | One owner |
|---|---|
| Which part is the amount part | `amountTargetOf` (evidenceCovers.ts) |
| The new parts' words and sources | amountPartText.ts, with each record in catalogue-verification.json, checked by test:catalogue-verified |
| Which parts are needed whatever the ground | CLAIM_GROUNDS (claimGrounds.ts), checked against f2-parts-check.json by test:claim-grounds |

## How searched

- **Names**, with git grep in `src`, `scripts` and `docs`: each kind id and element id above; each new id (none was in use); `amountPart`, `amountTargetOf`.
- **Words:** the shared text is only in amountPartText.ts; the four kinds' proceduralNotes were read and are not touched.
- **Count:** 12 places.
