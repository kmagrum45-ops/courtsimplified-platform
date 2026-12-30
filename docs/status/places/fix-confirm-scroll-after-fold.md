# Places list: fix/confirm-scroll-after-fold (R19; every story, both sides)

## The fact

Where page 2 is scrolled straight after one press of "Yes, this is right": "Confirmed" and "Go to your next step" fully
visible below the sticky header (the owner's R19, four reports). The regression runs of 30 Dec 2026 (Lane B's saved
pictures): 3 of 6 stories passed and 3 failed on the same build, and L-1 passed once and failed once. In the failures the
window sat at the bottom of the short folded page (scroll kept from the long page 2 and clamped), with the card above the
window, so the scroll that brings the card into view never ran. That scroll started only when `storyConfirmedNow` turned true,
after the saves. But the list folds as soon as the record says confirmed (`folded`), and a remount of page 2 during the saves
loses `storyConfirmedNow`. The fix: the press time is noted before any save, at module scope so a remount keeps it. The
scroll, and keeping the card in view, start when either `storyConfirmedNow` or the folded card appears within
KEEP_IN_VIEW_MS of the press.

Courts: Small Claims page 2 ("Your case, together", WhatWeHave); both sides.

## Every place

Stored: none (scroll position).

Worked out:
- app/builder/_flow/CaseTogether.tsx:191 `confirmStory` (changed: notes the press time first).
- app/builder/_flow/CaseTogether.tsx:270 the confirmed scroll effect (changed: also starts on the folded card just after a
  press).
- app/_components/scrollFocus.ts `keepInView`, `KEEP_IN_VIEW_MS`, `personMoves` (read, unchanged).

Shown:
- app/builder/_flow/CaseTogether.tsx the folded card (`together-have`, data-folded="yes") and the just-confirmed block
  (:432), both holding `confirmedNext`.

Tests:
- scripts/verification/verifyChangeLands.ts (new check 6b).

Count: 1 component changed in 2 places; 0 copies (page 1's landing uses the same keepInView, unchanged).

## How searched

- grep `keepInView\|confirmedRef\|storyConfirmedNow` over app, scripts and tests: CaseTogether.tsx, CaseQuestions.tsx (page
  1), verifyChangeLands.ts, verifyPageTwoFactsOnly.ts.
- grep the words the person sees, "Go to your next step" (GO_TO_NEXT_STEP): CaseTogether.tsx only.

## Owner

app/builder/_flow/CaseTogether.tsx:270 (the confirmed scroll), with app/_components/scrollFocus.ts keepInView.
