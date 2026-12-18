# Places: saving a case never writes over a case someone else owns

## The fact

POST /api/cases (saving a case) writes only the signed-in person's own case. It updates a case only where its id AND
`user_id` match the person, and otherwise inserts a new row, which never replaces an existing one. Owner's decision of
17 Dec 2026: "Saving a case: YES, split into update-or-insert to close the overwrite gap; it stays inside the one
writer, and test:one-writer's list may grow by this one entry with the reason recorded."

The gap it closes: the route read the case by id, refused it when another person owned it, then wrote with one
`upsert(row, { onConflict: "id" })`. A case another person created with the same (random) id between the read and the
write would have been written over.

## Every place

Every write of a whole case row by id (searched below; 2 found):

- `app/api/cases/route.ts:348` POST: `.from("cases").upsert(row, { onConflict: "id" })` after the ownership read at
  `:321-345`. **The one place changed:** an update `.eq("id").eq("user_id")` when the person's own row exists, and an
  insert otherwise; a clash on insert (another person's row appeared) answers 404 "Case not found.", as the refusal does.
- `src/lib/case-system/intakeCheckpoint.ts:185` `createCheckpointCase`: already `insert` only, with `user_id` set, so it
  can never replace another person's row. Unchanged.

Where it is checked:

- `scripts/verification/verifyRouteOwnership.ts:37` EXCEPTIONS["app/api/cases/route.ts POST"]: declared the gap as
  NOT closed. Removed: the update is filtered by `user_id` and the insert sets it, so the handler passes the check with
  no exception.
- `scripts/verification/oneWriterAllowed.json:233` the `cases-write` entry `upsert` for `app/api/cases/route.ts`
  (count 1): replaced by `update` (1) and `insert` (1), one more save point in total.
- `scripts/verification/verifyOneWriter.ts`: the shrink-only rule gains one owner-approved growth, recorded with the
  owner's words and date; any other growth still fails, and an approval that no longer matches an entry fails.
- `scripts/verification/a2iGuardKnown.ts:35` names `app/api/cases/route.ts:348` as a cause line; its line is updated.

Nothing a person sees changes: the same row is saved, and the answers are the same.

## Owner

`app/api/cases/route.ts` POST is the one place a whole case row is saved by id from the browser; `buildCaseRow` sets
`user_id` to the signed-in user.

## How searched

- `grep -rn -A3 'from("cases")' app src | grep "upsert\|.insert("`: 2 hits, both listed above.
- `grep -rn "buildCaseRow" app src`: 1 caller (`app/api/cases/route.ts:319`).
- `grep -rn "app/api/cases/route.ts" scripts/verification`: verifyRouteOwnership.ts, a2iGuardKnown.ts,
  verifyCaseFileCleanup.ts (reads the file's text; checked by running it).
