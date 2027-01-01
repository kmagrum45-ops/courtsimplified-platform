# Places: forms/regression-run-filter

The fact: which stories and steps one regression run types (Lane A and the site owner, 1 Jan 2027: rerun only the failing
lines, and leave out the case strategy where no failing line needs it, to spend less OpenAI credit). No site code, no page,
no legal wording: test tooling under scripts/verification/ only.

## Every place

Stored: nowhere. The filter is read from the environment for one run (REGRESSION_STORIES, REGRESSION_NO_STRATEGY).

Worked out (1 place):
- scripts/verification/regression/lines.ts `runFilterFromEnv`, `isWholeRun`, `filterRun`: the run file cut down to the
  filter; every line no kept step shows goes to notRun with the reason.

Read (3 places):
- scripts/verification/regression/regression.spec.ts:234-237: the runner applies the filter to the run file, once.
- scripts/verification/regression/regression.spec.ts (report header): "- Filter: …" line in report.md.
- scripts/verification/regression/run.sh:38: prints the filter at the start of the run (usage notes at lines 10-11).

Checked (1 place):
- scripts/verification/verifyRegressionScript.ts part 4.

Shown to a person: nowhere on the site. Given to the AI: nothing.

## Owner

scripts/verification/regression/lines.ts `filterRun`. It is the only place that decides which stories and steps run.

## How searched

- `grep -rn "filterRun\|REGRESSION_STORIES\|REGRESSION_NO_STRATEGY\|OWNER_RUN" scripts tests`: only the places above.
- `grep -rn "stories\.filter"` in scripts/verification/regression/: no other story selection (the hits elsewhere are
  verifyMatrixStories.ts and verifyStoryAnswers.ts, other story lists, not the regression run).
- Strategy steps are found by their ids, `<story>-strat-wait` and `<story>-strat`, made in one place:
  scripts/verification/regression/ownerRun.ts `strategy()`.
