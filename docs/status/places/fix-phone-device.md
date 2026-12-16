# fix/phone-device: places list (site owner, 16 Dec 2026, phone runs)

## The fact

The width a "phone" live run is at. The owner (16 Dec 2026): the phone screenshots of #823-#825 were 1280 px wide; use a
real phone (a Playwright device), fail a phone run wider than 430 px, rerun T1, T2, B1 and D1 on phone on main.

## Every place

### Decided, 3 places (before)
- tests/browser/acceptance/small-claims-journeys.spec.ts:40-42: its own PHONE and a hand-set 390 x 844 (DELETED; reads phone.ts).
- The 16 `-live` specs (tests/browser/acceptance/*-live.spec.ts): no phone at all, so Playwright's default 1280 x 720.
- playwright.config.ts:27 `use`: no viewport.

### Decided, 1 place (after)
- tests/browser/acceptance/phone.ts (new, the one owner): Playwright's "Pixel 7" (412 x 839, its pixel ratio, touch, a
  phone's user agent), given to every spec by playwright.config.ts `use` under LIVE_VIEWPORT=phone.

### Measured, 2 places
- scripts/browser/phoneWidths.ts (new): every screenshot's width from its header, at the phone's ratio; fails past 430 px or
  with no screenshot.
- .github/workflows/courtsimplified-acceptance.yml:176 "Phone width (viewport=phone)": runs it on every phone run.

### Described, 2 places
- .github/workflows/courtsimplified-acceptance.yml:36 the viewport input's description.
- scripts/browser/liveRun.sh:9 the laptop run's LIVE_VIEWPORT note.

### Checks
- scripts/verification/verifyPhoneViewport.ts (new, `test:phone-viewport`, in CI).

## Owner

tests/browser/acceptance/phone.ts decides the phone; playwright.config.ts gives it to every spec.

## How searched

- `grep -rn "LIVE_VIEWPORT" tests scripts .github`: small-claims-journeys.spec.ts, liveRun.sh, rules.ts (a comment), the workflow.
- `grep -n "newContext\|viewport\|test.use\|setViewportSize" tests/browser/acceptance/*.ts`: only the journeys spec set a size; no spec makes its own context.
- `git log -S"LIVE_VIEWPORT"`: #629 (journeys spec, 2 Dec) and #734 (the workflow input, 11 Dec).
