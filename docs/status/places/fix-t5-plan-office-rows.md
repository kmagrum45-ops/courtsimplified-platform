# Places: T5's court office rows are on the live run's plan

## The fact

The live run's plan (tests/browser/acceptance/journeyRows.ts) lists the rows "(E1) a chosen court office shows no "I'm not
sure" or "Saved"" and "(E7) the chosen court office's address is on the Case file" for T1 to T4 only. T5 (Sophie Tremblay
v. Rideau Auto Care, Ottawa, the owner's live story of 21 Dec 2026) chooses its court office on page 1 too, so both rows run
on T5 and pass, and the plan row "(plan) every row is on JOURNEY_ROWS" fails (#924's live runs 50820660314 desktop and
50820665065 phone; the same row failed before #924 in 50717191689 and 50717188929).

## Every place

Stored: nothing. Worked out: nothing on the site. Test plan only:

1. `tests/browser/acceptance/journeyRows.ts:81` the (E1) chosen office row: T5 added.
2. `tests/browser/acceptance/journeyRows.ts:144` the (E7) Case file office row: T5 added.

The spec that runs the rows (`tests/browser/acceptance/small-claims-journeys.spec.ts:403` E1, the E7 row) is unchanged: it
already runs them on every story that chooses an office. Count: 2 places, both changed.

## Owner

`tests/browser/acceptance/journeyRows.ts` JOURNEY_ROWS, the one plan of every live row (test:live-rows-never-skip).

## How searched

grep -n "(E1) a chosen court office\|(E7) the chosen court office" tests/browser/acceptance/*.ts; read T5's table-T5.md in
both #924 runs (both rows PASS on T5, desktop and phone).
