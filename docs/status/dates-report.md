# Dates: report (5 Dec 2026)

PR #654, branch `fix/dates-one-owner`. Places list: `docs/status/places/fix-dates-one-owner.md` (175 places, 20
disagreements, from `fact-dates-and-deadlines.md`). Every claim is PROVEN (shown by a run, where) or NOT PROVEN.

## What this PR fixes: the "today" and "has it passed?" part of the dates fact

- **One "today".** The Timeline page, the AI's `TODAY:` line (`understandCase.ts`) and the exhibit book's prepared date took the
  UTC day, which is already tomorrow after 8 pm in Toronto. They read `todayInOntario()` now. PROVEN by `test:dates-one-owner`
  (it fails on the pre-fix code on 4 checks, passes after). NOT PROVEN on a live screen: no story runs after 8 pm Toronto time.
- **One "has it passed?".** The case page's Deadline rows (`CaseFilePanel`, from `countedStepDeadlines`) carry `passed` from
  `limitPassedState` and say "That date has already passed."; the own-claim step (`ownClaimStep.ts`) uses the same test instead
  of `date < today`. PROVEN by `test:dates-one-owner` (before today = passed, the last day itself = not passed, a statutory
  Saturday is not passed on the Sunday). NOT PROVEN live: no story reaches a Deadline row on a saved page (0 of 34 pages read).
- **A check against a new copy.** `test:dates-one-owner` is in CI: it fails on a new UTC "today" and on a new `date < today`
  outside a declared, shrink-only list (the declared ones: the two daily counters, the holiday table's formatting,
  `timeRanOut.ts passedOn`, the owner itself, the Timeline's "Coming up", a comment).
- **Left alone on purpose:** `timeRanOut.ts passedOn` keeps `date < today`: every time-ran-out deadline is a court rule's count,
  never a statutory one (its own comment).

## Live proof

Preview of `8c8cd80e`, real AI, staging database. Tables: `docs/status/live-run/dates/`.

| Run | Stories | Pages | Failing |
|---|---|---|---|
| Full, desktop | 24 of 25 | 255 | 9 (8 slow or timed-out pages, story 18 did not run) |
| Full, phone | 25 of 25 | 258 | 9 (timeouts; story 8b's case page captured while "Opening your case…") |
| Re-run alone of the affected 9 stories, desktop | 9 | 105 | 0 |
| Re-run alone of the same 9, phone | 9 | 104 | 0 |

None of the 18 failing rows is about a date or a deadline. They are the quick-page limit (21 to 124 seconds against 20), a
120-second page load and a 15-second press: the first two runs overlapped the #651 check and CI's preview traffic. The re-run, on
a quiet staging, passed every page of those stories. This is my reading of the cause (load), shown by the re-run passing; it is
not proven by a measurement of load. The 16 other stories passed in the full runs. The re-run table's 16 "did not run" rows are
the stories not selected for it.

Read by eye: nothing in this report (the checks are the rules' and the guard's). The stage line rule `(stage line)` passed on
every page of both full runs.

## Found and not fixed (decisions in `lane-a.md` where one is needed)

1. Twelve step titles that state a time with no link to the dates (places list, disagreement 1). 2. The day served stored three
ways (start answer, step page, slot; disagreement 5). 3. The Timeline's dates in ISO words, not date words (`timeline.ts:291`).
4. The Timeline, Deadlines and printable views count from the position's answers only, not the case file's
(`organisation/route.ts`). 5. The two copies of the running deadline on the card (disagreement 18, possible, not seen).
6. `scResults.ts:129` limitation line does not say it has passed.

## Cost

Active CPU for 5 Dec is not posted by Vercel yet. Four live runs and the #651 check ran for this report; no round came near $2 of
AI credit (not measured per run here).

## Next

The step fact (the order: dates, step, other party, court office, amount, kind of claim, form, fee).
