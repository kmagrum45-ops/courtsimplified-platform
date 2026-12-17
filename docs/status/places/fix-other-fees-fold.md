# Places list: fix/other-fees-fold

## The fact

The fee for filing a claim, as the person reads it (owner's round of 15 Dec 2026, F5: "Fee: show the $108; the $228 (10 or
more claims a year) folds under 'Other fees'").

T1's step lists two fees side by side: "Filing a claim (most people): $108" and "Filing a claim, if you have already filed
10 or more claims in that office this year: $228". The $228 is the frequent claimant's fee (O. Reg. 332/16, s. 1 (2),
para. 2); a person bringing their own case is almost never one. Now the step's own fees show, and a fee only some people
pay is listed under a folded "Other fees", with its label and source unchanged.

The one owner stays `practicalFor` (nextStepPractical.ts): a fee marked `other` goes to the view's `otherFees`, and every
screen that draws the step's fees draws `otherFees` under "Other fees". No fee is removed or reworded.

## Every place

### Stored (1)

- `src/lib/content-library/nextStepPractical.ts:143` the fee `sc-claim-frequent` ($228). It gets `other: true`. The `Fee`
  type at `:44` gets the field.

### Worked out (4)

- `src/lib/content-library/nextStepPractical.ts:3206` `practicalFor`: `fees` keeps the step's own fees; the new
  `otherFees` holds those marked `other`. The view type at `:2568` gets the field.
- `src/lib/content-library/nextStepPractical.ts:3017` `practicalKeys` and `:3025` `withoutLines`: they read `otherFees`
  too, so a card on the same page never repeats one.
- `src/lib/content-library/nextStepPractical.ts:300` `CARD_TEXT`: the words "Other fees" (text by id).
- `src/lib/content-library/nextStepCardInventory.ts:269`: the review inventory lists `otherFees` as "fee-other".

### Shown (3)

- `app/_components/NextStepPractical.tsx:194` the step card's "What it costs" (page 2, the Overview, the Forms tab, the
  own-claim card): the folded "Other fees" under the fees.
- `app/cases/[id]/case-file/page.tsx:93` the Case file's fee list (the printed summary, D2 part 2: "a short line from the same owner"): it reads `fees`, so it now lists only the step's own fees. Code unchanged.
- `src/lib/case-system/caseFile/aiContext/fee.ts:18` what the AI is told the step costs: both lists, the other fees
  named as such.

Count: 1 stored, 4 worked out, 3 shown (8).

## Owner

`practicalFor` (nextStepPractical.ts) decides which fees a step shows and which fold under "Other fees", from the fee's
own `other` mark.

## How searched

- `git grep "\.fees\b\|feesIfClaimed\|FEES\["` in app/ and src/: every reader of a step's fees (listed above; the
  own-claim step reads the defendant's claim fee, which is not marked).
- `grep "228\|frequent\|10 or more"` in nextStepPractical.ts: the only frequent-claimant fee listed on a step is
  `sc-claim-frequent` (the trial and default judgment fees list only the "most people" amount).
- The WORDS on T1's screens in run 50055960500: "Filing a claim, if you have already filed 10 or more claims".
