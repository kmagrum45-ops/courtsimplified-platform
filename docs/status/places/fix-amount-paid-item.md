# Places list: fix/amount-paid-item

## The fact

The label of the amount paid (round of 18 Dec 2026, E9: "'Amount paid' → 'Amount paid for the car' (the kind's own word
for the item)"). Small Claims; the person bringing the case and the person sued alike (the label is the record's).

## Every place

Stored (1): the amount paid is `record.answers["amountPaid"]` (storyStated.ts extraAnswerId); the kind is
`record.claimKind.value`. Unchanged.

Worked out (1, the change):
- `src/lib/case-system/caseFile/flowAnswers.ts:159 amountPaidLabel`: the label by the direction its sentence gives. Its
  plain fallback, "Amount paid", now names the kind's item where the kind has one: "Amount paid for the car".

The kind's word for its item (1, new owner):
- `src/lib/case-system/copy/flowCopy.ts KIND_ITEM_WORDS`: by kind id, holding only the owner's own example,
  `sc-claim-used-vehicle-private-sale` → "the car". A kind with no word keeps "Amount paid". More words are drafted for
  the owner in the PR, not shipped.

Shown (3, all through `extraLabelOf`, flowAnswers.ts:185, unchanged):
- page 2 (`src/lib/case-system/flow/reviewLines.ts:67`);
- the case page, the Forms tab and the Case file (`src/lib/case-system/caseFile/storyLines.ts:137`, CaseFilePanel).

The labels "Paid by you", "Paid to you" and "Paid by <payer>" are unchanged (no approved words with the item).

## Owner

`amountPaidLabel` (through `extraLabelOf`) is the one label on every screen; `KIND_ITEM_WORDS` is the one place a kind's
item word lives.

## How searched

- `grep -rn "amountPaidLabel\|extraLabelOf\|UNDERSTOOD_EXTRA_LABELS.amountPaid\|\"Amount paid\"" src app tests scripts`:
  flowAnswers (owner), storyLines, reviewLines; suites verifyReadingStated, verifyCaseUnderstanding (its own rows, not
  this label).
- `readingStated.ts:612 LINE_ACT` keys the "act" check by fact id, not label words: unaffected.
- Words on screen: "Amount paid" in flowCopy.ts:57 only.

## Checks

- `test:amount-paid-item`: the used car kind's plain label is "Amount paid for the car"; a kind with no word keeps
  "Amount paid"; a direction label is unchanged; one owner of the item words.
- Journeys spec: an (E9) row on page 2 for T1: the amount paid's line reads "Amount paid for the car".
