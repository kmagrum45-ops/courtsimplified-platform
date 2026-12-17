# Places list: fix/one-way-in (round of 15 Dec 2026, H1)

## The fact

The way into a court's case from its court page. Owner, H1: "One way in, worded for both sides: 'Start or respond to a
Small Claims case' (delete the second 'Continue to Small Claims Intake ->')." Each court page had two links to the same
place (`/?path=<court>`), the first worded only for the person starting ("Start my ... case"), the second lower down
("Continue to ... Intake ->"). The same two links are on the Civil and Family pages, so all three get the one way in.

## Every place

Stored: nothing.

Worded (one owner, new):
- `src/lib/case-system/copy/flowCopy.ts:369` `COURT_PAGE_START`: "Start or respond to a Small Claims case" (the owner's
  words), and the same for Civil and Family.

Shown (the way in kept, worded from the owner):
- `app/small-claims/page.tsx:65` (was "Start my Small Claims case").
- `app/civil/page.tsx:92` (was "Start my Civil case").
- `app/family/page.tsx:84` (was "Start my Family case").

Deleted (the second way in; line numbers before the change):
- `app/small-claims/page.tsx:171-176` "Continue to Small Claims Intake ->".
- `app/civil/page.tsx:202-209` "Continue to Civil Intake ->".
- `app/family/page.tsx:192-199` "Continue to Family Intake ->".
"My cases ->" beside each stays (it goes to the dashboard, not into a case).

Check:
- `scripts/verification/verifyPhaseScope.ts` (test:phase-scope, the suite that already reads the three court pages):
  each page links into its case once, worded by COURT_PAGE_START, and no "Continue to ... Intake" link is left.

## Owner

`COURT_PAGE_START` in `src/lib/case-system/copy/flowCopy.ts`.

## How searched

- `git grep -n "Start my Small Claims case\|Continue to Small Claims Intake\|Continue to .* Intake\|Start my .* case"` in
  app, src, tests and scripts: 6 hits, two on each court page; no test or rule reads them.
- `grep -n 'href="/?path='` in the three pages: the two links each.
