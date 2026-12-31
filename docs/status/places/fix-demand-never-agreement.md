# Places list: fix/demand-never-agreement (R96; L-1)

## The fact

The checklist item a demand is linked to (the person's letter, email or text asking for the money back). The owner's R96
(29 Dec 2026): "the Nov 10 letter is evidence of the demand for the refund, never of the agreement." L-1 after "No" to the
letter question (the owner's own click): "November 10, 2026 emailed letter requesting the deposit back within 14 days" was
linked to "An agreement was made and a deposit was paid" through the word "deposit" (shown on the checklist and as the
Documents page's "Shows:" line). The fix: a demand never links to an item about the agreement, in every kind (a cancellation
item, whose name also says "agreement", keeps its own rule). Other links are unchanged: T1, T3, T4, S1, S4's demand letters
were not linked to an agreement item and stay where they were.

Courts: Small Claims (the evidence links are scResults'; Civil and Family have no evidence links). The person bringing the
claim (plaintiffElements).

## Every place

Stored:
- The confirmed evidence slot (`evidence`) and the person's own moves (`evidenceItemLinks`), read, not changed.

Worked out (the one owner, changed):
- src/lib/case-system/results/evidenceCovers.ts:146 `evidenceLinksOf`: new :164 (`demand`), :176 (the rule), with
  :26 `AGREEMENT_ITEM`, :28 `DEMAND_ITEM`, :29 `MESSAGE_ITEM`.

Read through the owner (unchanged):
- src/lib/case-system/results/scResults.ts:399 (its only caller; `elements[].covered` and `evidenceLinks`).
- app/builder/_flow/ResultsBlocks.tsx:137 (the checklist's "covered by" list).
- app/cases/[id]/documents/page.tsx:40 and app/cases/_components/EvidenceItems.tsx:19 (the Documents page's "Shows:").
- app/cases/[id]/case-file/page.tsx, src/lib/case-system/caseReview/caseCheck.ts, caseCheckOfCase.ts (read scResults'
  covered items).

Tests:
- scripts/verification/verifyEvidenceLinks.ts (new item 9c).

Count: 1 function changed; 1 caller; 5 readers through it; 0 copies.

## How searched

- grep `evidenceLinksOf` over app and src: scResults.ts only (others are comments).
- grep `\.covered\b\|evidenceLinks\b` over app and src: the readers above.
- grep the words the person sees, "Shows:": EvidenceItems.tsx only.

## Owner

src/lib/case-system/results/evidenceCovers.ts `evidenceLinksOf`.
