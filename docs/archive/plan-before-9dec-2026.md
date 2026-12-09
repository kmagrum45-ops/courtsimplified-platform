# docs/PLAN.md as it stood before 9 Dec 2026: the replaced sections, word for word

Moved here on 9 Dec 2026 by the owner's docs-only PR ("bring the written rules up to date so no session follows an old one").
Nothing below is in force. Each section names what replaced it. The whole old file is also in git history
(`git show 2a964247:docs/PLAN.md`).

## Replaced on 9 Dec 2026 by "The current work" in docs/PLAN.md (the method and the 5 Dec order and table)

```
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
```

## Replaced on 9 Dec 2026 by the new G1, G2b and G2c in docs/PLAN.md

```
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
```

## Replaced on 9 Dec 2026 by "How a run is done" in docs/PLAN.md (full runs on GitHub's machines, at most two at once)

```
- **One live run at a time, nothing else running** (overlapping runs gave false timeouts on 5 Dec).
  `bash scripts/browser/liveRun.sh <preview url> <out dir> [stories] <env file>`; stories in
  `docs/acceptance/small-claims-journeys.md`; the password only from `.env.local`, never printed.
```

## Replaced on 9 Dec 2026 by step 7 of docs/BEFORE_ANY_CHANGE.md

```
## 7. Proof, once, at the end

- [ ] One live run per change, desktop and phone, after everything above. Not a loop of runs.
- [ ] Every place on the places list is looked at on screen, or listed as "not reached by the live run".
- [ ] The report gives: the places list with its count, what was fixed, and what was found but not fixed and why. It
      also says which pages were read by eye and which were not. Every claim is PROVEN, with the run, or NOT PROVEN.
- [ ] Nothing is called fixed until it is merged and the live run on it passes.
```

## Replaced on 9 Dec 2026 in CLAUDE.md s. 6 (Civil and Family follow Small Claims; the line cap is 165)

```
- **Finish a job completely before the next.** Every change to a job is made for all of it, for Small Claims, Civil, Family and
  tenancy: find every user by search; move each to the owner or delete it; delete the old versions (the search comes back
  empty); add a check that blocks a copy; pass the full live run.
- Document set: only the files listed in `scripts/verification/verifyDocsAllowList.ts` may exist as markdown, and this file
  stays under 150 lines (`npm run test:docs-allow-list`).
```

## Replaced on 9 Dec 2026 in .claude/hooks/checklist-reminder.mjs

```
`THE PLAN (docs/PLAN.md). One fact at a time, finished completely; stay on the current job; never say good, green or fixed without checking that turn.\n\n${plan}\n\n` +
```
