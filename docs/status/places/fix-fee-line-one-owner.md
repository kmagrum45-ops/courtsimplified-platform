# Places: a fee whose amount changes on January 1, 2027, as a line on a screen

## The fact

A court fee shown with its coming change (fees PR #1004, approved by the site owner on 29 Dec 2026: the old fee, then
"From Friday, January 1, 2027: $X."). Lane B's live run on production f4061046 (29 Dec 2026, rule D2, desktop and
phone, M-1 TM-1-17, S3 TS3-19, T4 TT4-19) read on the Case file "Filing a claim (most people): $108 From Friday,
January 1, 2027: $117." (S3: "Filing a defence: $77 From Friday, January 1, 2027: $83."): no full stop after the
amount, because the Case file put the line together itself. The next-step card did the same in three places; the
own-claim card added its own ". ". Shown only until December 31, 2026 (from January 1 there is no change to show).

Every court with a fee change (Small Claims, Superior Court civil, Family), both sides.

## Every place

Worked out (the one owner): src/lib/content-library/courtFees.ts:244 feeChangeWords (the change's words) and :251
feeLine (the guide's line). THE CHANGE: courtFees.ts gains feeLineParts(fee) (the label with its colon, the amount, the
full stop that ends the amount when a change follows, and the change's words); feeLine joins them.

Shown (each now renders feeLineParts; its own copy of the label, colon and amount is deleted):
- app/cases/[id]/case-file/page.tsx:183 the Case file's fees (was `{fee.label}: <strong>${fee.amount}</strong>` + the
  change with no full stop: the D2 failure). Now the label and the amount only, from feeLineParts: the site owner's D2
  rule of 16 Dec 2026 ("Filing fee: $108", one short line each, not the whole "What it costs" block, checked by the live
  run's "(D2) the fee is one short line each") says the Case file prints nothing else; #1004 (dd7ccd26) had added the
  change there against it. The change stays on the case page's card, with its source.
- app/_components/NextStepPractical.tsx:210 the step's fees, :225 the other fees (folded), :246 the fees if claimed
  (Family): each was `{fee.label}: <span>${fee.amount}</span>`, its source, then FeeChange (:41) with no full stop.
- app/_components/OwnClaimCard.tsx:46-47 what the other party pays to answer the person's own claim (its words are
  OWN_CLAIM_ANSWER_FEE, then ": $amount" and its own ". " before the change).
- app/guides/[id]/page.tsx the court fees guide (feeLine): unchanged words ("label: $amount." then the change).

Checked, already right, unchanged:
- src/lib/content-library/nextStepPractical.ts:1543 a fee as a plain line ("label: $amount.", the change its own line).
- src/lib/content-library/nextStepCardInventory.ts:178 feeText (the review inventory lists the fee and its change as two
  items, as before).
- src/lib/case-system/caseFile/aiContext/fee.ts:18 (label and amount as data for the AI context; no line is built).

Guard: scripts/verification/verifyCourtFees.ts (test:court-fees) gains a check that no screen under app/ writes a
fee's label and amount itself (`fee.label}:` or `.fee.amount}` beside a label), and that feeLineParts ends the amount
with a full stop exactly when a change follows.

Count: 1 owner; 5 screen places on it (Case file 1, next-step card 3, own-claim card 1) plus the guide; 3 checked and
already right.

## How searched

- grep `feeChangeWords`, `FeeChange`, `feeLine`, `fee.label`, `.fee.amount`, `answerFee.fee` over app/ and src/.
- grep the words: "From Friday", `label}: $${` over src/.
- Lane B's screens: TM-1-17, TS3-19, TT4-19 (Case file).

## Owner

src/lib/content-library/courtFees.ts feeLineParts (how a fee reads as a line), feeChangeWords (the change's words).
