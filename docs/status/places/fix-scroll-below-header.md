# Places list: fix/scroll-below-header

## The fact

Where a scroll the site makes leaves the block it brings into view. Every scroll to a block's top stops BELOW the sticky
site header (app/layout.tsx:72, `sticky top-0 z-50`, 77 px tall), never under it.

Owner's live Chrome test of 29 Dec 2026, item 2 (screenshots 36, 119, 120): after "Yes, this is right", "Confirmed" and "Go to
your next step" were hidden behind the header, in both cases. Cause, read from the code: CaseTogether.tsx:274 scrolls the
block with `scrollIntoView({ block: "start" })`, which puts its top at the window's top (y = 0), under the header. Then
scrollFocus.ts:29 keepInView re-scrolls only when the top is more than 48 px from y = 0, so the block stays under the header.
The browser check (small-claims-journeys.spec.ts:1225 and 1240) asks `isVisible()`, which is true for a box under a header. That is why
it was reported fixed (item J of 28 Dec) while the owner could not see it.

## Every place

Worked out (where a scroll stops):

- app/globals.css:29, the `html` rule: the ONE OWNER. `scroll-padding-top` is added, the header's height plus a gap. Every
  `scrollIntoView` and every `#anchor` jump on the site stops below the header.
- app/_components/scrollFocus.ts:23 keepInView: it compared the top to 0. It now compares to the page's scroll padding
  (new `headerClearance()`, read from the html rule), so it no longer fights the padding.
- app/_components/NextStepStatus.tsx:95: "off screen" was `box.top < 0`. Now `box.top < headerClearance()`.

Scrolls that now stop below the header through the html rule, with no other change (count 14):

- app/builder/_flow/CaseTogether.tsx:274 ("Confirmed" and the next button, item 2)
- app/builder/_flow/CaseQuestions.tsx:123, 137 (page 1's section, the box after a change)
- app/builder/page.tsx:1679
- app/cases/[id]/page.tsx:226 (hash jump on the case page)
- app/cases/_components/CaseWorkspace.tsx:253 (block nearest)
- app/_components/ChangeAnswer.tsx:98, IntakeRecovery.tsx:125, 494, IntakeReviewPanel.tsx:64, 168, 192, 243,
  ReviewNeededNotice.tsx:34, scrollFocus.ts:5 scrollAndFocus (block center: centred in the space below the header)

Copies that made up for the header on their own: deleted, because the html rule now does it once (count 4):

- app/_components/IntakeReviewPanel.tsx:494 `scroll-mt-28` and its comment at 493
- app/civil/page.tsx:174, app/family/page.tsx:159, app/small-claims/page.tsx:143 `scroll-mt-20`

Checked (proof):

- tests/browser/acceptance/small-claims-journeys.spec.ts pageTwoYes: new row "(y0)". About 3 seconds after "Yes, this is right",
  with no reload and no scroll by the run, "Confirmed" and the next button lie wholly inside the window, below the header's
  bottom edge (measured with getBoundingClientRect on the screen, not isVisible).
- scripts/verification/verifyChangeLands.ts: check 6 extended. The html rule holds the padding; keepInView compares to
  headerClearance(); no `scroll-mt-2x` header copy is left in app/.

## How searched

- `grep -rn "scrollIntoView\|scrollTo(" app src`: 18 hits, every one listed above or a scroll to the top of the page
  (builder/page.tsx:475, CaseTogether.tsx:148, HomeLocationGate.tsx:316, IntakeRecovery.tsx:740,
  ScrollToTopOnNavigation.tsx:12; y = 0 is the page's own top, above the header's place, so unaffected).
- `grep -rn "scroll-mt-" app`: 6 hits. 4 were header copies (deleted). scroll-mt-4 (CaseQuestions.tsx:311) and scroll-mt-6
  (cases/[id]/page.tsx:259) are small gaps, kept.
- `grep -rn "keepInView\|scrollFocus" app src scripts tests`: the 2 callers and verifyChangeLands.ts.
- `grep -rn "sticky top-0" app`: the header (layout.tsx:72) and SituationQuestions.tsx:233 (a line drawn under the header on
  page 1, z-30; unchanged).
- The words: "Confirmed" (STORY_CONFIRMED, flowCopy.ts), "Go to your next step": shown only in CaseTogether.tsx's confirmedNext.

## Owner

app/globals.css `html { scroll-padding-top }` owns where a scroll stops. scrollFocus.ts `headerClearance()` reads it for code
that asks "is this block in view?".
