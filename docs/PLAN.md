# The plan (reset 5 Dec 2026, site owner's order: "delete everything creating conflict, start new, one thing at a time")

This is the one current plan. A larger master-plan prompt from the owner is coming; it merges into this file, it does not
replace it. `docs/MASTER_PLAN.md` (Oct-Nov) is history, kept only for its decision log. The old design and audit documents
were deleted in #657 and stay in git history. Rules replaced on 9 Dec 2026 are kept word for word in
`docs/archive/plan-before-9dec-2026.md`, each with what replaced it; nothing there is in force.

The checklist hook (`.claude/hooks/checklist-reminder.mjs`) puts this file in front of Claude on every message, with
`docs/BEFORE_ANY_CHANGE.md`. If this file is wrong, fix it here, in the PR that finds it.

## The goal

Small Claims works start to finish for a real person: the site **and the AI** remember everything the person has told us,
say the right court, side, step, dates, other party, court office, amount, kind of claim, form and fee on every page and in
every AI answer, and never ask twice. Then Civil, then Family. The law, rules and forms are already sourced; what is left is
making the site and the AI use one answer for each fact.

**The AI is a reader of the same case file as every page.** What the AI is told (its facts, its prompt, its chat context) is
one of the three kinds of place in every places list (stored, worked out, shown, and given to the AI). A fact is not done
while the AI can say something different from the page.

## The current work (owner, 9 Dec 2026; replaces "one fact at a time" and "Current job: side, to zero" of 5 Dec)

In this order, one PR in CI at a time:

1. **B0 parts 2 and 3, in #715** (`fix/b0-part2`): the reading understands the story as a person does; every fact the AI
   fills is shown "from your story, not yet confirmed" until the person confirms it on the one review page ("Your case,
   together"). Part 1 is merged (#713). Part 4 (Form 7A's court office and the reasons-box dates in one form) follows.
2. **The Chrome list, B1 to B11** (the owner's list of the findings from the Chrome run): B10 merged as #706, B11 as #708;
   B1 (the step in one wording, `fix/b1-step-words`) is not merged: #710 was closed, the branch is kept.
3. **Civil and Family to the same standard,** after Small Claims passes the owner's Chrome run (item F; the four Civil and
   Family readers left on the one-decider guard's allowed list by #715 go in that PR).
4. **The later list:** `docs/status/places/not-fixed.md` and the not-fixed parts of each places list.

A piece of work is **done** only when all of these are true, each shown that day:

1. its places list (`docs/status/places/`) counts every place it is stored, worked out, shown and given to the AI;
2. one function owns it and **every other place calls it; the copies are deleted** (not listed for later);
3. **its counter reads 0**: one command prints how many places still compute the fact their own way, and a CI guard fails if
   the number goes up. The counter is proven on a known-bad build (shown reading more than 0 on code with a copy planted or on
   the code before the fix), and a **separate reviewer agent**, given only the places list, the counter and the code, checks
   that the counter's search patterns miss nothing, before the fact is marked done;
4. a live page shows it right (desktop and phone, real AI), including the places the story runs did not reach, or those are
   listed as not reached;
5. it is merged under the merge authority (below): Claude merges when every gate is shown in the PR; legal wording and
   library entries are the owner's.

A fact stays **open** until its counter reads 0, however many PRs it takes. A small correct slice is merged, but it does not
close the fact.

Before any change: `docs/BEFORE_ANY_CHANGE.md` (a hook and CI enforce the places list). Nothing is called good, green or fixed
without being checked that turn; anything unchecked is NOT PROVEN.

Re-read each PR's checks before saying anything about it. Merging is governed by the gates in the next section.

## The merge gates (owner, 5 Dec 2026: all must be shown in the PR description before Claude merges)

- **G1 (amended 9 Dec 2026)** Every CI check on the PR's newest commit is green, read with `gh pr checks` in the same turn. No
  "known errors". The heavy browser workflows are manual-only (#709) and are not part of G1; a report-only check may still be
  queued at merge time only if the PR names it.
- **G2** The live run (real AI, real browser, the preview): the preview is Ready and its commit equals the PR's newest commit,
  stated first. Per PR: the stories and pages the change can reach pass and the page texts are read. Before merge: one full
  run on GitHub's machines on the site built there (`target=build`: all stories, desktop and phone; `live_spec=other-courts`
  for Civil, Family, tenancy) shows no new failing page, and the short preview check passes on the PR's preview (stories
  T1, T2, B1 and 1, desktop, and one Family or Civil case: `live_spec=other-courts`, `stories=family`). Runs as in "How a run is done".
- **G2b (replaced 9 Dec 2026) The judge.** The calibrated page readers (`tests/browser/judge/`, branch `test/judge-readers`), each
  a separate agent told nothing about the change, read the pages of story b0 plus the ten Chrome stories on the PR's preview,
  given today's date; their whole lists are pasted. The PR's findings are gone and there is no new mismatch against the
  earlier reports. A change to the AI reading is judged on three readings per story, each fact compared with the story's
  answer key. The tag-based agreement check (the page tags counted against each other) is never proof.
- **G2c (replaced 9 Dec 2026) The final test is the owner's Chrome run.** Nothing is called ready for people until the
  owner's own Chrome run passes; the judge's calibration (#705's preview, 38 Chrome findings, 0 missed:
  `docs/status/live-run/judge-calibration-705.md` on branch `status/lane-a`) is what lets the judge stand in for it per PR.
- **G2d** The guard and the everywhere review: a separate agent that did not write the change searches every place the
  behaviour appears (Small Claims, Civil and Family) and its report is pasted. A change to the intake or the reading also
  has the paid fixture run (`courtsimplified-story-review.yml`, `npm run test:fixtures`).
- **G3** The live check failed on the commit before the fix, with the failing words pasted.
- **G4** The counter did not rise. For a finished fact or group: it reads 0, was proven on the known-bad build, and the separate
  reviewer agent's report is pasted.
- **G5** The branch has its places list; the diff touches only files named in it; under about 400 lines outside tests, or a pure
  deletion shown by an empty search. (The four PRs #651, #653, #654, #655 as already built are exempt from the size limit only.)
- **G6** No secret, migration, production change, deleted protected path or switch turned on: show
  `git diff --name-status origin/main...HEAD` and the checks run.
- **G7** No new or changed user-visible legal wording and no library entry. Such a PR is never merged by Claude: it is opened,
  listed in `docs/status/needs-review-wording.md` and the day report, and left for the owner.
- **G8** Every claim in the PR description is PROVEN (command and real output) or NOT PROVEN; a NOT PROVEN claim the change
  depends on means no merge.
- After every merge: run the affected live check on main's deployment; if it fails, revert first (a revert PR, same G1 and G2).
- Stop conditions (S1 to S6) are in `docs/status/current-job.md` on branch `status/lane-a`; its 5 Dec queue and "single job"
  were replaced on 9 Dec 2026 by "The current work" above.

## Decisions in force (owner)

- **Side unknown (5 Dec 2026):** never assume a side and never default to plaintiff. Page 1 asks. Page 2 shows only
  side-neutral material until the side is known.
- **Form 10A is the Defendant's Claim (5 Dec 2026).** It belongs among the papers of "I was served" only when what was served is
  a defendant's claim. A defendant served with a plaintiff's claim was served Form 7A and files a Defence, Form 9A; Form 10A
  appears for them only as the optional "make your own claim" step.
- **Merge authority (5 Dec 2026, restated 9 Dec 2026):** Claude may push branches, open PRs and merge a PR itself when every
  gate (G1 to G8 above, with G2b to G2d) is shown in the PR; never to `main` directly, never force-push, never `--admin`, never
  a migration, production change, secret or LSO switch. Legal wording and library entries are the owner's (G7). The
  `case-workspace` branch is never touched (9 Dec 2026; replaces "fast-forward `case-workspace` after each merge"):
  production deploys `main`.
- **Sign-in only (6 Dec 2026):** a person signs in before any case; only the public content and the one story description
  are open without signing in. No guest cases.
- **How the work is divided (9 Dec 2026):** `CLAUDE.md` section 0. The AI reads and understands the whole story; the site
  is the source of truth and the organizer; code checks the AI and never does its understanding for it.
- **Safety first, the halt kept with the case (8 Dec 2026):** the safety check runs before the reading; when it halts the
  intake, the halt stays with the case and the page offers no way on past it (#706).
- **Dates are never assumed (8 Dec 2026):** a date with no year is held as "November 3 (year not given)"; the year is
  taken only when the story gives it for the same events, otherwise it is asked once, on the review page. A numeric date
  where both numbers could be the month is asked once ("Did you mean November 3, 2026 or March 11, 2026?") unless the
  story makes one impossible. A date held to the month reads "March 2026 (day not given yet)" on every page and the day
  is asked once, on page 2.
- **What the AI fills is not the person's fact until they confirm it (9 Dec 2026).** "From 9 Dec 2026, what the AI reads
  from the story is shown as 'from your story, not yet confirmed' and becomes the person's answer only when they confirm it
  on the one review page ('Your case, together'); this replaces the 1 Dec 2026 rule that page 1 writes the story's values
  as the person's answers." Until then it fills no form box and counts no deadline; a value the person typed or confirmed
  is never overwritten by the reading. A date the reading works out ("the day before", within a month of a written day)
  is shown as worked out, with its quote ("worked out from: '…'"), and no deadline is counted from it until confirmed; a
  date written outright is used as now. The old rule is written in `src/lib/case-system/flow/storyAnswers.ts:1-7` and
  `app/builder/_flow/CaseQuestions.tsx:4-8` (and applied at `CaseQuestions.tsx:83`); those comments change in #715 with
  the code.
- **"Amount paid" (9 Dec 2026):** the amount the person paid is labelled "Amount paid" and shown with the story's sentence
  it comes from.
- **Run costs are not tracked or reported (8 Dec 2026).**
- Earlier decisions: `docs/status/lane-a.md` ("Decision needed" and answers). **That file lives only on branch `status/lane-a`**
  (`git show origin/status/lane-a:docs/status/lane-a.md`); there is no copy on `main`, so there is one status file. It holds the
  job in progress, where it stands, the last PR and preview, and the next step; every session reads it first and updates it last.

## How a run is done

- **Costs (site owner, 11 Dec 2026: the Vercel plan's included usage is used up until Jan 4).** Full runs never use a Vercel
  preview. A branch push builds no preview unless its commit message says `[vercel build]`; put it only on the commit about
  to be checked before merge (`scripts/ci/vercelIgnoreBuild.mjs`, `test:vercel-ignore`). Production (main) always builds.
  Any message that contains the marker builds, even one that only describes the rule: #734's first commit did, and cost a
  build. Describe it in words ("the build marker"), never by writing it, unless the build is wanted.
  Lane B's `forms/` branches never build a preview; their gates are typecheck-and-build, `test:form-maps` and the samples.
- **Each story is its own visitor (11 Dec 2026).** The site allows 30 readings per visitor per clock hour. A full run on the
  runner used to send all 31 stories from one address, so a run inside one clock hour lost its 31st reading: story B1 stalled
  at "Reading your story" in four runs and passed in the runs that crossed an hour and alone. The journeys spec now gives
  each story its own test address on its `/api/` requests (`ownVisitor`). A story that stalls at the reading in a full run
  only, never alone, points here first.
  The owner's Chrome tests still use previews.
- **Full runs on GitHub's machines, on the site built there, at most two at once (9 Dec 2026; target=build from 11 Dec):**
  `gh workflow run courtsimplified-acceptance.yml --ref <branch> -f target=build -f workers=4`, then the same with
  `-f viewport=phone`, and `-f live_spec=other-courts`; after a merge, the same on `--ref main`.
- **Switches (site owner, 11 Dec 2026).** Every run (desktop, phone, preview) builds the one switch file,
  `src/lib/case-system/policy/switches.ts`, as committed, so every run tests what it turns on (everything, today). One
  short run shows the plain site still works with every switch off (`scripts/ci/switchesAllOff.mjs` rewrites the file
  in the run's checkout before the build; target=build only):
  `gh workflow run courtsimplified-acceptance.yml --ref <branch> -f target=build -f switches=all-off -f stories=1,T1,B1 -f workers=1`.
  What it judges: every page loads, the flow reaches the Forms tab and a reload, with no error and no blank page. The
  acceptance rules that need a switched-off feature fail there by design (the first all-off run, 48872973878 on #743:
  the amount asked when the AI reading is off, no counted limitation, "Suggested step"). Found by it, not yet fixed:
  with form filling off, page 2 still shows the filled Form 7A (FilledForm7A/FilledForm read no switch) while the Forms
  tab shows the paused notice without naming the step's form and fee.
- **The short preview check before merge** (the hosted site behaves the same), on the commit with `[vercel build]`:
  `gh workflow run courtsimplified-acceptance.yml --ref <branch> -f target=preview -f preview_url=<url>
  -f preview_commit=<sha> -f stories=T1,T2,B1,1 -f workers=4`, and the same with `-f live_spec=other-courts -f stories=family` (one Family or Civil case). On this machine only the fast loop: a single story or the judge's driver
  (`npx tsx tests/browser/judge/chromeStories.ts <preview> <out>`), one at a time. Stories in
  `docs/acceptance/small-claims-journeys.md`; the password only from `.env.local`, never printed.
- Run costs are not tracked or reported (owner, 8 Dec 2026). The workflows' own spend guard (`CLAUDE.md` s. 7) stays.
- **CI is the truth for suites.** 52 suites fail on a Windows checkout and on `main` alike (environment); never read a local
  red as a regression without running the same suite on `main`.
- Every report: PROVEN (with the run and where) or NOT PROVEN, which pages were read by eye, and the counter.

## What binds, and where it is written

- `CLAUDE.md`: secrets, sourced law, never grade a case, suggest never decide, environments, the merge gates.
- `docs/BEFORE_ANY_CHANGE.md`: the checklist.
- Indexes: `SITE_MAP.md` (who reads what), `docs/ACCURACY_ENGINE.md` (stage map, deadlines, content),
  `docs/VERIFICATION_SUITES.md`, `docs/SOURCING_NOTES.md`.

## Rules for this plan

- One current work list, in its order ("The current work" above). A finding outside the piece in hand goes into the fact's
  places list or `docs/status/places/not-fixed.md`, never into a side change.
- A plan or rule file that conflicts with this one is changed or archived in the same PR that finds the conflict.
- **`CLAUDE.md` s. 3 names the stage map, the deadline engine and the content library as the owner of procedure.** That naming
  is changed in the same PR that replaces the stage map; until then it stays true and binds.
