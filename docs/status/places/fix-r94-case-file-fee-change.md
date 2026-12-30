# Places list: fix/r94-case-file-fee-change (R94; every story)

## The fact

A court fee as a line, with its coming change. The owner's R94 (29 Dec 2026): "fees show today's amount plus 'From Friday,
January 1, 2027: $X.' before that day; only the new amount from Jan 1", on every fee line (next-step card, Case file, forms).
The full regression run of 30 Dec 2026: the Case file showed only "$108", not "From Friday, January 1, 2027: $117.". The Case
file left the change out on purpose (the owner's D2 rule of 16 Dec 2026, "Filing fee: $108"); R94 is the owner's later
order and names the Case file. The fix: the Case file draws each fee with the next-step card's own line (NextStepPractical.tsx
`FeeLine`, now exported): label, amount, source, and the coming change with its source. From January 1, 2027, feeOn gives no
change, so only the new amount shows (unchanged).

Courts: all three (the Case file's fees are the step's practical fees, casePracticalOf). Both sides.

## Every place

Stored: none (fees are content: src/lib/content-library/courtFees.ts FEE_ITEMS).

Worked out (unchanged): src/lib/content-library/courtFees.ts:257 `feeLineParts`, :245 `feeChangeWords`, :208 `feeOn`.

Shown:
- app/_components/NextStepPractical.tsx:44 `FeeLine` (exported; the one fee line of the screens), used at :218, :231, :250.
- app/cases/[id]/case-file/page.tsx:185 (changed: draws `FeeLine`; the import at :19 changes).
- app/_components/OwnClaimCard.tsx:48 (already shows the change through feeLineParts; unchanged).
- app/guides/[id]/page.tsx:92 (the fees guide, feeLine with the change; unchanged).

Tests:
- scripts/verification/verifyCourtFees.ts (new check 6e: the Case file draws FeeLine, never the label and amount alone).

Count: 4 screens show a fee line; 1 changed; 0 copies (test:court-fees 6c).

## How searched

- grep `feeLineParts\|feeChangeWords\|feeLine(\|feeOn(\|feesOn(` over app and src: the places above, plus the inventories
  (contentInventory.ts, nextStepCardInventory.ts, nextStepPractical.ts) that build words for checks and the card.
- grep the words the person sees, "From Friday": NextStepPractical.tsx and courtFees.ts only.

## Owner

src/lib/content-library/courtFees.ts `feeLineParts` (the words); app/_components/NextStepPractical.tsx `FeeLine` (the line
on a screen).
