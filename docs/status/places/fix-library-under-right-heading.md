# Places: library text under the right heading (owner's fix list of 22 Dec 2026, item 11)

## The fact

Site owner, 22 Dec 2026, item 11: "Library text under the wrong heading: check every entry, move or split mismatches, and
list them." Seen on T5's run 50957001914 (task A item 16): "The amount claimed reflects the overcharge or repair loss" was
explained with "Small Claims Court's jurisdiction covers claims for money, up to $50,000, not counting interest and costs."

The fact: each catalogue entry's explanation (`plainExplanation`) answers its own heading (`name`). Stored once, in the
claim-kind catalogues: `src/lib/case-system/intake/claimTypes.ts` (with `moreClaimTypes/*`, Small Claims, 196 kinds,
642 elements and 358 considerations), `civilClaimTypes.ts` (27 kinds, 136 entries), `familyMatterTypes.ts` (26 kinds,
152 entries).

## Every place

Checked: all 1,288 entries (Small Claims 1,000, Civil 136, Family 152), by
- every explanation that is the court's monetary limit ("jurisdiction", "$50,000") under an amount heading: 17 in Small Claims; 15 right (13 under a heading
  about the limit ("falls within Small Claims Court's jurisdiction", "is money, within the Small Claims limit"), 2 with the guide's "calculate and explain" words);
  **2 under "the amount claimed reflects ..." with the limit alone, wrong** (below); Civil and Family: 6, each using "jurisdiction" in
  another sense (the Divorce Act's court, a society, a municipality's road), right;
- every explanation shared by 3 or more different headings: 9 texts, 55 entries, each the same law under its kind's
  heading (Mustapha, Negligence Act ss. 1 and 3, Occupiers' Liability Act s. 1, Sale of Goods Act s. 12 (3), CPA ss. 10
  and 93), right;
- every entry whose heading and explanation share no word: 51 Small Claims, 5 Civil, 3 Family, each read: 8 general
  "the plaintiff has the burden of proof" explanations under "an agreement existed" headings (true and on point, kept);
  the rest the law of the heading in other words, right.

Mismatches (3), each in `src/lib/case-system/intake/claimTypes.ts`, all Small Claims elements, all shown on page 2's
"What you will need to show", the case check and the preparation bar's "Still to do". The rule found: **the limit is on
point beside how the amount is worked out** (about 90 amount elements carry the limit and the guide's "calculate and
explain" words, and three value elements the limit's "value of all goods" with "how that value was worked out"); **the
limit alone, or leading an explanation of something else, is not**:
- `loss-amount-dog-bite` "The amount claimed reflects the injury or damage": the limit only. **Moved: the guide's
  sentence (one copy, `GUIDE_AMOUNT_EXPLANATION`), the words `loss-amount-goods` and `loss-amount-services` already
  carry.**
- `amount-claimed-repair` "The amount claimed reflects the overcharge or repair loss" (T5's): the limit only. **Moved,
  the same.**
- `services-or-money-provided` "Services were provided, or money was loaned or is owed": the limit, then the guide's "give
  a full explanation of what happened". **Split: the limit removed; the rest word for word.**

Both guide sentences checked against `docs/sources/corpus/guide-making-a-claim.txt` line 60 ("Give a full explanation of
what happened, including the dates and places and nature of the occurrences involved. Calculate and explain the amount
of money and any interest you are claiming.") and line 61 ("Attach a copy of supporting documents to the claim."); source
URL unchanged (ontario.ca, making a claim). Listed in `docs/status/needs-review-wording.md`.

Given to the AI: the kind's elements are not given to the reading.

## Owner

The catalogue entry itself (`claimTypes.ts`); every screen reads it through `results/scResults.ts` and `kindView.ts`.
The check: `test:library-headings` (new) fails when the monetary limit alone explains a heading that is not about the
limit, or a "the amount claimed reflects" heading is not explained by how the amount is worked out. Old code: 2 of 4
checks fail, naming these 3 entries.

## How searched

Scripts over `CLAIM_TYPES`, `CIVIL_CLAIM_TYPES`, `FAMILY_MATTER_TYPES` (the three scans above), and
`git grep -n "jurisdiction covers claims for money\|can handle any action for the payment of money"` over src/.
