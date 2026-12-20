# Places list: T3 joins the live journeys (BIG TEST 1, item 0a)

Site owner, round BIG TEST 1 of 19 Dec 2026, item 0: "NEW LIVE STORY T3 (add to journeys, evidence and the 10-run
reading-stability set)." This PR is part 0a, the journeys. 0b (the evidence run uploading the nine documents in
scripts/verification/fixtures/t3/) and 0c (T3 in the 10-run when-happened set, with item 2's May 29, 2026 moment) follow
with the items they need. No app or src file changes: only the acceptance story list and its answer key.

## Every place

| Place | What changes |
|---|---|
| docs/acceptance/small-claims-journeys.md | New section "Story T3" with the owner's story word for word, city Ottawa, nothing filed, the stated amount, other party and demand |
| docs/acceptance/answer-key.json | New source owner-t3 (the owner's item 0 words); story T3: the plaintiff group, the $9,700 shown, page 1's side, other party and amount |
| tests/browser/acceptance/journeyRows.ts | T3 added to the rows that apply to it as to T1 (E1, E4, E7: it chooses where to file on page 1 and holds a step); E2 (Change on "Their address") applies only to T1 and T2, the stories that give the other party's address (batch live runs 50640593805 and 50640596293: the three rows ran on T3 and passed, E2 could not run) |
| tests/browser/acceptance/small-claims-journeys.spec.ts | E2 runs only on T1 and T2, as its row says |

Places read that need no change: tests/browser/acceptance/small-claims-journeys.spec.ts (reads every story from the
document, so T3 runs through the shared path with no T3-only code; `--list` with STORIES=T3 finds it), agreement.ts (the
other-party match is a substring match, so "Brightline Renovations" matches "TEST Brightline Renovations Inc."),
journeyRows.ts's other owner-specific rows stay with their stories.

## Owner

The acceptance story list is docs/acceptance/small-claims-journeys.md; its answer key is docs/acceptance/answer-key.json.
Both stay the one place a story and its expectations are written.

## How searched

- `grep -rln '"T2"\|T1,T2'` over scripts, tests, src and .github: every place that lists story ids (whenHappenedStability.ts,
  evidence-live.spec.ts, journeyRows.ts, the journey spec, the acceptance workflow's comment, five verification suites).
  The ten-run set and the evidence run are 0c and 0b.
- `grep -rl 'small-claims-journeys.md\|answer-key.json' scripts/verification` and findsuites.cjs for the suites reading the
  two files; all 12 run and pass.

## T4 (owner's live test of 20 Dec 2026), added on this branch

The owner's "fence" story T4, word for word, joins the live stories the same way
(`docs/acceptance/small-claims-journeys.md`, city box "ottawa" as the owner left it; `docs/acceptance/answer-key.json`
source `owner-t4`, story T4: $7,150, August 3, 2026, 4 feet, $8,400). Row plan: E1, E4 and E7 name T4 (it chooses where to
file from a suggestion, as T1 and T3); E2 runs for T4 (its story gives the other party's address, as T1 and T2),
`tests/browser/acceptance/journeyRows.ts` and the spec's E2 block. The round's items 1 to 12 add their rows with their PRs.
