# fix/three-red-checks: three checks red on main, each pinned to page 2's code layout

## The fact

Three verification checks fail on main (none of them in CI's list), each reading `app/builder/page.tsx`'s code as text.
The owner's rule of 10 Dec 2026: "No check stays red on main"; owner, 11 Dec 2026: "say for each whether behaviour
changed". No site code changes in this PR.

## Owner

Each check's own suite. For the third, the behaviour moves to the browser test that walks the real path a new case starts
on today.

## Every place

1. `scripts/verification/verifyCaseLoadRestore.ts:78-83` "the builder stores the completed intake as
   master_result.intakeData": regex `intakeData:\s*caseData`. **Behaviour unchanged.** `app/builder/page.tsx:884` still
   writes `intakeData` from the completed intake (`caseData`), with `extra` (the restore's read path,
   `page.tsx:715`) intact; since #545 (Chrome check of #544, note 1) it drops only `masterResultPatch`, which nothing
   reads, because nesting it grew rows to 4.6 MB. Rewritten: the save writes an `intakeData` key whose value is built
   from `caseData` (any wrapping), with a self-test.
2. `scripts/verification/verifyMountConditions.ts:224-225` "the intake section is hidden by a named value": regex required
   `<div className="mb-6">` straight after `<section hidden={…}>`. **Behaviour unchanged.** The section is still hidden by
   `resultsVisible` (`page.tsx:1919`); since the two pages (one path, #622), its "Structured intake" heading is inside
   `{scV2 ? null : <div …>}`. Rewritten: the section whose contents hold the "Structured intake" heading, wherever in
   the section, is hidden by a named value; the two gating checks that follow (ChildSupportIntake, FamilyStatusTriage)
   are unchanged and run on the value found.
3. `scripts/verification/verifyNoStaleIntake.ts:160-161` "starting a new case clears the story": looked for the builder's
   `startNewCase` (`setChatSessionId(createChatSessionId(courtPath)); … setHomeStory(""); … router.replace(/builder?path=…)`).
   **The code path is gone, not broken:** `startNewCase` was deleted in #622 (one path). A new case now starts from My
   cases, "Start a new case" (`app/dashboard/page.tsx:258-264`, `href=/?path=<court>`), which opens the home page with a
   new intake id in the address (`?intake=<new id>`), so its story is that new intake's, empty. Whether that is so on
   screen was not asserted anywhere: `tests/browser/address-opens-chosen-case.spec.ts` had a helper for that path,
   `newCaseFromMyCases`, but no test had called it since #674 deleted its caller (found by the review of #732). Changed:
   the helper is replaced by test (f) in that spec (CI's browser shard 4, run on dispatch): a saved case with a story is
   opened, then "Start a new case" in the same court; the new case has its own id, its story box is empty once the page
   is quiet (read once, no retry), and the earlier story is nowhere on the page; the stale text check is removed from verifyNoStaleIntake with a note saying where the property is now
   asserted. Checks 6a and 6b (leaving a case, opening a case) are unchanged and pass.

## How searched

- Each suite run on origin/main (all three FAIL) and the failing check's source read.
- `git log -S"intakeData: caseData" -- app/builder/page.tsx` (#545), `git log -S'router.replace(\`/builder?path='` (#622),
  `git show 1a3ba7ab -- app/builder/page.tsx` (startNewCase removed).
- `grep -rn "Start a new case\|dashboard-start" app tests` (the new path and its browser test);
  `grep -n "address-opens-chosen-case" .github/workflows/courtsimplified-ci.yml` (shard 4).
