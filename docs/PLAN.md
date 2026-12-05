# The plan (reset 5 Dec 2026, site owner's order: "delete everything creating conflict, start new, one thing at a time")

This is the one current plan. `docs/MASTER_PLAN.md` (Oct-Nov) is history now and is kept only for its decision log. Twenty
old design and audit documents moved to `docs/archive/`; nothing was deleted from git history.

## The goal

Small Claims works start to finish for a real person: the site and the AI remember everything the person has told us, say
the right court, side, step, dates, other party, court office, amount, kind of claim, form and fee on every page, and never
ask twice. Then Civil, then Family. The law, rules and forms are already sourced; what is left is making the site use one
answer for each fact.

## The method (one fact at a time, finished completely)

A fact is **done** only when all five are true, each shown that day:

1. its places list (`docs/status/places/`) counts every place it is stored, worked out and shown;
2. one function owns it and **every other place calls it; the copies are deleted** (not listed for later);
3. a guard in CI shows zero places computing it their own way, and fails on a new one;
4. a live page shows it right (desktop and phone, real AI), including the places the story runs did not reach, or those are
   listed as not reached;
5. the PR's CI checks were read that same turn and are green, and the owner has merged it.

Before any change: `docs/BEFORE_ANY_CHANGE.md` (a hook and CI enforce the places list). Nothing is called good, green or
fixed without being checked that turn; anything unchecked is NOT PROVEN.

## The order

side, dates, step, other party, court office, amount (including the court being chosen from the story's words instead of the
typed amount), kind of claim, form, fee. **Current job: side, to zero copies.**

| Fact | PR | What is in it | What is not done |
|---|---|---|---|
| Side | #653 | one owner `caseFile/side.ts`; start choice for a counterclaim | 8 of 15 disagreements: forms page rule, PDF route, lien step, home card, two "answers papers" rules, eight story readers, default plaintiff, Form 10A among papers |
| Dates | #654 | one "today" (Ontario), one "has it passed" | twelve unlinked step titles, day served stored three ways, Timeline date words, views counting from the position only, the card's two copies of the running deadline |
| Step | #655 | one rule for the step the person picked | 14 of 16 disagreements |
| Intake boxes | #651 | the start answers name a step by the person's own question (live proof on file) | the review list's box not proven live |
| Other party, court office, amount, kind of claim, form, fee | none | places lists exist in `docs/status/places/fact-*.md` | everything |

Re-read each PR's checks before saying anything about it. The owner merges (`CLAUDE.md` 5a); nobody merges on their own.

## What binds, and where it is written

- `CLAUDE.md`: secrets, sourced law, never grade a case, suggest never decide, environments, the owner-merges rule.
- `docs/BEFORE_ANY_CHANGE.md`: the checklist.
- Indexes: `SITE_MAP.md` (who reads what), `docs/ACCURACY_ENGINE.md` (stage map, deadlines, content), `docs/VERIFICATION_SUITES.md`,
  `docs/SOURCING_NOTES.md`.
- Decisions waiting on the owner: `docs/status/lane-a.md`, "Decision needed" (branch `status/lane-a`).
- Live run: `bash scripts/browser/liveRun.sh <preview url> <out dir> [stories] <env file>`; stories in
  `docs/acceptance/small-claims-journeys.md`; password only from `.env.local`, never printed.

## Rules for this plan

- One current job. A finding outside it goes into the fact's places list or `docs/status/places/not-fixed.md`, never into a
  side change.
- A plan or rule file that conflicts with this one is changed or archived in the same PR that finds the conflict.
