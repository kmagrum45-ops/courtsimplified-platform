# Places: a block brought into view stays there until the person moves the page (R19, reg7 of 1 Jan 2027)

## The fact

R19: after the one press of "Yes, this is right" on page 2, "Confirmed" and "Go to your next step" must be on the screen.
Regression run reg7 (1 Jan 2027, production 93e8c8f02): T5 and T4 showed empty space and the footer, the card above the
window (008-T5-p2yes-screen.jpg, 105-T4-p2yes-screen.jpg); S3, L-1 and M-1 passed. The runner pictures the window after the
network is idle and the page's busy lines are gone. Its screenshot times against the last page-2 picture before the press:
T5 10.3 s, T4 8.9 s (both failed); S3 3.9 s, L-1 4.9 s, M-1 6.0 s (all passed). The keeping in view ended at 8 s
(`KEEP_IN_VIEW_MS`), and what was drawn after that still moved the card. It would be disproved by a failing story pictured
before 8 s, or a passing one pictured well after.

The same keeping serves page 1's landing box, so the rule is the helper's: no time limit. The block is checked every 150 ms
for the first 8 s, then each time the page changes size, until the person moves the page (wheel, touch, pointer, key) or the
caller stops it. A scrollbar drag does not change the page's size, so the page is never pulled back from under the person.
The keeping's scrolls are instant: the html element's `scroll-smooth` made "auto" a smooth scroll.

## Every place

Where a block is kept in view (1): `app/_components/scrollFocus.ts:41` `keepInView` (the one copy), with
`WATCH_CLOSELY_MS` at `:23` and the size watch at `:55`. **Changed**: no `ms` argument; a ResizeObserver on the body after the
close watch; instant scrolls.

Its callers (2):
- `app/builder/_flow/CaseQuestions.tsx:128` page 1's landing box, `keepInView(target, person.theirs)`; its first scroll at
  `:130` is now instant.
- `app/builder/_flow/CaseTogether.tsx:290` page 2's "Confirmed", `keepInView(() => confirmedRef.current, press.theirs)`.
  The press is held at module scope (`:164` `sincePress`, set at `:199` before the first save is awaited), and the effect at
  `:287` starts the keeping whenever the card is drawn after the press, until the person moves the page (no 8 s window).

`KEEP_IN_VIEW_MS` had no other reader (searched below) and is deleted.

Other `scrollIntoView` calls (17 in app/ and src/) are single scrolls to a block the person asked for, not a keeping while the
page fills in; unchanged.

## Owner

`app/_components/scrollFocus.ts keepInView`. Guard: `npm run test:change-lands` checks 6, 6b and 6c (no time limit in the
helper's signature, the size watch, instant scrolls, the press at module scope before the first await, no clock in page 2's
effect), and `npm run test:case-check` (d): page 2's first scroll is instant.

## How searched

- `grep -rn "keepInView\|KEEP_IN_VIEW_MS\|personMoves\|confirmPressedAt" app src scripts` before the change: scrollFocus.ts,
  CaseQuestions.tsx, CaseTogether.tsx, scripts/verification/verifyChangeLands.ts. After: no `KEEP_IN_VIEW_MS` or
  `confirmPressedAt` anywhere.
- `grep -rn "scrollIntoView" app src`: 17 calls, each read.
