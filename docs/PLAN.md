# The plan (reset 5 Dec 2026, site owner's order: "delete everything creating conflict, start new, one thing at a time")

This is the one current plan. A larger master-plan prompt from the owner is coming; it merges into this file, it does not
replace it. `docs/MASTER_PLAN.md` (Oct-Nov) is history, kept only for its decision log. Twenty old design and audit documents
moved to `docs/archive/`; nothing was deleted from git history.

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

## The method: one fact at a time, finished completely

A fact is **done** only when all of these are true, each shown that day:

1. its places list (`docs/status/places/`) counts every place it is stored, worked out, shown and given to the AI;
2. one function owns it and **every other place calls it; the copies are deleted** (not listed for later);
3. **its counter reads 0**: one command prints how many places still compute the fact their own way, and a CI guard fails if
   the number goes up. The counter is proven on a known-bad build (shown reading more than 0 on code with a copy planted or on
   the code before the fix), and a **separate reviewer agent**, given only the places list, the counter and the code, checks
   that the counter's search patterns miss nothing, before the fact is marked done;
4. a live page shows it right (desktop and phone, real AI), including the places the story runs did not reach, or those are
   listed as not reached;
5. the PR's CI checks were read that same turn and are green, and the owner has merged it.

A fact stays **open** until its counter reads 0, however many PRs it takes. A small correct slice is merged, but it does not
close the fact.

Before any change: `docs/BEFORE_ANY_CHANGE.md` (a hook and CI enforce the places list). Nothing is called good, green or fixed
without being checked that turn; anything unchecked is NOT PROVEN.

## The order

side, dates, step, other party, court office, amount (including the court being chosen from the story's words instead of the
typed amount), kind of claim, form, fee. **Current job: side, to zero.**

| Fact | PRs | Done so far | Counter (places not reading the owner) | Not done |
|---|---|---|---|---|
| Side | #653 | one owner `caseFile/side.ts`; start choice for a counterclaim | not built yet; the places list names 8 open disagreements | forms page rule, PDF route, lien step, home card, two "answers papers" rules, eight story readers, unknown-side default (decided, below), Form 10A among papers (decided, below) |
| Dates | #654 | one "today" (Ontario), one "has it passed" | not built yet | twelve unlinked step titles, day served stored three ways, Timeline date words, views counting from the position only, the card's two copies of the running deadline |
| Step | #655 | one rule for the step the person picked | not built yet; 14 of 16 disagreements open | see `docs/status/places/fact-step.md` |
| Intake boxes | #651 | start answers name a step by the person's own question (live proof on file) | n/a | the review list's box not proven live |
| Other party, court office, amount, kind of claim, form, fee | none | places lists exist in `docs/status/places/fact-*.md` | not built | everything |

Re-read each PR's checks before saying anything about it. Merging is governed by the gates in the next section.

## The merge gates (owner, 5 Dec 2026: all must be shown in the PR description before Claude merges)

- **G1** Every CI check on the PR's newest commit is green, read with `gh pr checks` in the same turn. No "known errors".
- **G2** The live run (real AI, real browser, the preview): the preview is Ready and its commit equals the PR's newest commit,
  stated first. Per PR: the stories and pages the change can reach pass and the page texts are read. A finished fact or call-site
  group: the full run (all stories, desktop and phone; `LIVE_SPEC=other-courts` for Civil, Family, tenancy). One run at a time.
- **G2b (amended 6 Dec 2026, owner round 4)** A separate sub-agent reads the pages with free judgement (full visible text from the saved
  `screens-<story>.json` where it exists, plus the screenshots cut into screen-sized slices), given today's date and the three checks (who the
  case is against; each deadline against today; empty bands), told nothing about the change; its whole list is pasted. The site already has many
  listed problems (`docs/status/reader-findings.md`, 169 items in 38 causes), so G2b is a regression test, not a demand to clear the list:
  (a) the list is deduplicated by cause in `docs/status/reader-findings.md`, one row per cause with the job that fixes it;
  (b) a **narrow** PR (changed words) shows its changed words appear on none of the listed pages; a **broad** PR (the facts #653, #654, #655,
  M1 and M2 and later) runs the readers on main's preview and on the PR's preview for the stories it can reach, pastes both lists and the
  difference, and shows it adds no new item;
  (c) a PR meant to fix a listed problem shows that item gone.
- **G2c** The reader was calibrated on the CONFIRMED findings of `full-review.md` plus the four Chrome findings A1 to A4
  (`docs/status/live-run/reader-calibration.md` on branch `status/lane-a`); done 6 Dec 2026 with exceptions, listed there and being closed
  (the link check for A4, the A1 sequence check, the save-message contradiction).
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
- Stop conditions (S1 to S6) and the queue are in `docs/status/current-job.md` on branch `status/lane-a`.

## Decisions in force (owner)

- **Side unknown (5 Dec 2026):** never assume a side and never default to plaintiff. Page 1 asks. Page 2 shows only
  side-neutral material until the side is known.
- **Form 10A is the Defendant's Claim (5 Dec 2026).** It belongs among the papers of "I was served" only when what was served is
  a defendant's claim. A defendant served with a plaintiff's claim was served Form 7A and files a Defence, Form 9A; Form 10A
  appears for them only as the optional "make your own claim" step.
- **Merge authority (5 Dec 2026):** Claude may push branches, open PRs and merge a PR itself when gates G1 to G8 (above) are all
  shown; never to `main` directly, never force-push, never `--admin`, never a migration, production change, secret or LSO
  switch. The owner's review is for legal wording and library entries.
- Earlier decisions: `docs/status/lane-a.md` ("Decision needed" and answers). **That file lives only on branch `status/lane-a`**
  (`git show origin/status/lane-a:docs/status/lane-a.md`); there is no copy on `main`, so there is one status file. It holds the
  job in progress, where it stands, the last PR and preview, and the next step; every session reads it first and updates it last.

## How a run is done

- **One live run at a time, nothing else running** (overlapping runs gave false timeouts on 5 Dec).
  `bash scripts/browser/liveRun.sh <preview url> <out dir> [stories] <env file>`; stories in
  `docs/acceptance/small-claims-journeys.md`; the password only from `.env.local`, never printed.
- **CI is the truth for suites.** 52 suites fail on a Windows checkout and on `main` alike (environment); never read a local
  red as a regression without running the same suite on `main`.
- Every report: PROVEN (with the run and where) or NOT PROVEN, which pages were read by eye, and the counter.

## What binds, and where it is written

- `CLAUDE.md`: secrets, sourced law, never grade a case, suggest never decide, environments, the merge gates.
- `docs/BEFORE_ANY_CHANGE.md`: the checklist.
- Indexes: `SITE_MAP.md` (who reads what), `docs/ACCURACY_ENGINE.md` (stage map, deadlines, content),
  `docs/VERIFICATION_SUITES.md`, `docs/SOURCING_NOTES.md`.

## Rules for this plan

- One current job. A finding outside it goes into the fact's places list or `docs/status/places/not-fixed.md`, never into a
  side change.
- A plan or rule file that conflicts with this one is changed or archived in the same PR that finds the conflict.
- **`CLAUDE.md` s. 3 names the stage map, the deadline engine and the content library as the owner of procedure.** That naming
  is changed in the same PR that replaces the stage map; until then it stays true and binds.
