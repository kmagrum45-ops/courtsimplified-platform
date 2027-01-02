# Legal job 3: CPA "personal development services" is defined in s. 20(1), not s. 1 (owner, 1 Jan 2027, item C3)

## Every place

- src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:350 — citation pinpoint "s. 1 (personal development services)" becomes "s. 20(1) (\"personal development services\")".
- src/lib/case-system/intake/moreClaimTypes/sc-money-owed-2.ts:985 — the same pinpoint, second entry.
- scripts/verification/verifyCitations.ts — new check: a claim type pinpoint naming a defined term cites the section the saved text defines it in; it fails on the two old "s. 1" pinpoints.
- docs/status/needs-review-wording.md — row 297 for the owner.

Already right, not changed: sc-goods-and-services-2.ts:719 and :881, sc-other-3.ts:225 and :325 say s. 20(1).

## Owner

The claim-type entries in src/lib/case-system/intake/moreClaimTypes/ own their citations.

## How searched

`git grep -n 's\. 1 (personal' -- src docs scripts`: the two lines above, no other. The saved text, docs/sources/corpus/consumer-protection-act-2002.txt:875-889, reads "20 (1) In this Part, ... "personal development services" means,".
