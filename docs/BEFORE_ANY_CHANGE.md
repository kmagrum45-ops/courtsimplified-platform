# Before any change: the checklist

Site owner's order, 4 Dec 2026, after the same mistake was made again: "make a list you always check before you do stuff."

The site owner wrote these rules. Each one is here because breaking it already cost the owner time and money. Nothing on
the site is edited until steps 1 to 4 are done. A hook enforces step 3: Claude cannot edit `app/` or `src/` on a branch
until that branch's places list exists. CI enforces it too (`test:places-list`).

## 1. Read before deciding anything

- [ ] `docs/PLAN.md` (the one current plan and the order of facts), the job in progress and the owner's decisions in `docs/status/lane-a.md`, which lives ONLY on branch `status/lane-a`
      (`git show origin/status/lane-a:docs/status/lane-a.md`), and the decision log in
      `docs/MASTER_PLAN.md`. Is this change on the plan? If not, it goes on the list, not into code.
- [ ] `CLAUDE.md`, `SITE_MAP.md` (how the site works, who reads what) and, for law, `docs/SOURCING_NOTES.md`.
- [ ] The open PRs and what they change, so nothing is done twice or conflicts.

## 2. Name the fact, not the screen

- [ ] Which fact or behaviour is wrong? (The step, a date, the amount, the other party, the court office, the form, the
      fee, the deadline, a sentence of law.) Write it in one line.
- [ ] Which stories and which courts have it? (Small Claims, Civil and Family; the person suing and the person sued.)

## 3. Find EVERY place, before writing any code

Write `docs/status/places/<branch>.md`, with `/` in the branch name written as `-`. It holds:

- [ ] **The fact.**
- [ ] **Every place it is stored**: the record fields, saved columns, browser copies.
- [ ] **Every place it is worked out**: each function.
- [ ] **Every place it is shown**: every page, card, panel, printable page, email and dashboard, plus every prompt or fact
      list given to the AI.
- [ ] For each place, its `file:line`, with the count.
- [ ] **How you searched**: grep the owning function's name, grep its callers, and grep the WORDS the person sees on
      screen. A screen can build the same words from its own copy.
- [ ] **Which place is the one owner.**

The 4 Dec failure this step exists for: the step's words were fixed on the next-step card only. Six other places worded
the same step. Story 17's case page kept saying "time to defend still running" 32 days after the person was served.

## 4. The fix removes copies, it does not add checks

- [ ] One function owns the fact. Every place on the list calls it. The copies are deleted.
- [ ] If that is not possible in one small PR, STOP and tell the owner plainly. Never patch one screen and call it fixed.
- [ ] A build guard fails CI when a new copy appears. Extend an existing guard (`test:case-file-guard`,
      `test:one-loader`, `test:one-save-route`, `test:one-writer`, `test:tab-copy`) before writing a new one.
- [ ] A new wording rule in `tests/browser/acceptance/rules.ts` is never the fix and never the proof.

## 5. Law

- [ ] Legal words come from the saved official text, word for word, with source and pinpoint. A second agent checks them.
- [ ] Every new or changed legal sentence is added to `docs/status/needs-review-wording.md`, marked quote or ours.
- [ ] Our own paraphrase that the owner has not approved is not shown.

## 6. Before pushing

- [ ] `tsc --noEmit`.
- [ ] Every suite that reads a changed file (billed suites excluded).
- [ ] `test:site-map` (the generated "who reads what" is not committed; nothing to regenerate).
- [ ] `test:no-control-characters`.
- [ ] `test:case-file-guard`.
- [ ] Regex code is written with the Edit or Write tool only: the shell turns `\b` into a backspace.
- [ ] Any suite that fails: is it failing on main too? Prove it by running it there, or fix it.

## 7. Proof, once, at the end

- [ ] The proof (9 Dec 2026, `docs/PLAN.md` G2 to G2d; replaces "one live run per change"): the judge (the calibrated
      page readers, a separate agent, story b0 plus the ten Chrome stories; three readings per story when the AI reading
      changes) on the PR's preview, then one full run on GitHub's machines before merge. The owner's Chrome run is the final
      test. The tag-based agreement check is never proof. Not a loop of runs.
- [ ] Every place on the places list is looked at on screen, or listed as "not reached by the live run".
- [ ] The report gives: the places list with its count, what was fixed, and what was found but not fixed and why. It
      also says which pages were read by eye and which were not. Every claim is PROVEN, with the run, or NOT PROVEN.
- [ ] Nothing is called fixed until it is merged and the live run on it passes.
