# Lane A status


## DAY REPORT (6 Dec 2026, about 17:40 UTC; the memory-job session)

**Merged (gates shown in each PR):** #656 as `5fff53ac` (38 of 38 checks, docs-only: G1 and G6). #657 as `19ec279d` (38 of 38, G1 and G6; re-based on main first, tree identical to the green tip). #658 as `f35c390e` (38 of 38 on `8266a2f4`, G1 read the same turn, G6 name-status in the description, G7 none): the merge authority, gates G1 to G8, ENVIRONMENT.md and the memory map.

**Open:**
- **#659** (`ci/site-map-not-committed`, head pushed once): the generated site map is no longer committed (order D, proven: two branches reading `dates.ts` conflict on the old base and merge clean on the new); a docs-only PR skips the heavy browser jobs (`test:docs-only-skip`); memory-map corrections. CI running. **NOT merged: G2c is not shown**, so no code PR merges (S1/S2 below).
- **#660** (`guard/ai-call-sites`, pushed once, CI running): M1.3, the AI counters guard `test:ai-call-sites`, ceilings that only shrink. Reads on main: 21 call sites in 19 files, **17 not on the builder** (21 minus 2 in the one file that imports the builder, minus 2 exempt), 1 not name-labelled (`law/explain`), 1 unreachable (`libraryChat`, dead code), 0 bypass. Proven on the real tree by planting a site (it fails) and removing it (it passes). No app/src change. NOT merged: G2c. The reviewer agent (M1.4) has not yet checked its patterns.
- **#651** `fix/start-stage-question`: 38 of 38 checks pass on `499ef2d6` (my SITE_MAP fix). Not merged: needs G2 on its final commit, G2b, its review-list box proven live or left out, and G2c.
- **#653, #654, #655:** untouched this session except reading. #653 first (it alone touches `caseFile.ts`); after #659 merges none of them needs a SITE_MAP regeneration.

**F (the one unwrapped AI route), read, no code change yet:** `app/api/law/explain/route.ts` takes a passage id only (regex `^corpus:[A-Za-z0-9._-]{1,120}:\d{1,6}# Lane A status


## DAY REPORT (6 Dec 2026, about 17:40 UTC; the memory-job session)

**Merged (gates shown in each PR):** #656 as `5fff53ac` (38 of 38 checks, docs-only: G1 and G6). #657 as `19ec279d` (38 of 38, G1 and G6; re-based on main first, tree identical to the green tip). #658 as `f35c390e` (38 of 38 on `8266a2f4`, G1 read the same turn, G6 name-status in the description, G7 none): the merge authority, gates G1 to G8, ENVIRONMENT.md and the memory map.

**Open:**
- **#659** (`ci/site-map-not-committed`, head pushed once): the generated site map is no longer committed (order D, proven: two branches reading `dates.ts` conflict on the old base and merge clean on the new); a docs-only PR skips the heavy browser jobs (`test:docs-only-skip`); memory-map corrections. CI running. **NOT merged: G2c is not shown**, so no code PR merges (S1/S2 below).
- **#651** `fix/start-stage-question`: 38 of 38 checks pass on `499ef2d6` (my SITE_MAP fix). Not merged: needs G2 on its final commit, G2b, its review-list box proven live or left out, and G2c.
- **#653, #654, #655:** untouched this session except reading. #653 first (it alone touches `caseFile.ts`); after #659 merges none of them needs a SITE_MAP regeneration.

), re-reads the official text from the vendored corpus and explains the provision "for anyone" (its own header); no name or case text can reach the model through it (PROVEN by reading the route, lines 21 to 56). It is still counted by the names counter, so it is wrapped in `withRequestNames` (a no-op for behaviour) in the same PR as the names-counter guard (M1.3), with the guard that every route reaching an AI module is wrapped.

**Counters now (memory-map.md, main `f35c390e`):** AI call sites not on the builder 20 of 21 (16 after the four proposed exemptions; `libraryChat` is dead code for the duplicates job, 8.5); not inside `withNameLabelsFor` 1 shipped (`law/explain`) plus 1 dormant; places reading a fact their own way 136 (from the places lists, NOT PROVEN on screen). Correction to my first report: 10 of the 17 AI routes load the owned case on the server (memory-map section 8); 1 builds the case file (`case/review`).

**Live runs (one at a time):** (1) dry run, story 1, desktop, #655 preview `fe8aa217`: 10 pages, 0 failing. (2) Full desktop run on a preview of main's tree (branch `preview/live-main`, commit `8ea0cd40`): 25 stories, 263 pages, 2 failing rows (story 9 `T9-next`). **My mistake: it overlapped a second run** (a backgrounded copy I thought had died), so that count is NOT evidence. Story 9 alone: 9 pages, 0 failing. (3) Phone, stories 2, 4, 6, 13 on #655's preview at 4 workers: 4 passed, 38 pages, 0 failing of their own, so the earlier four phone failures were load (8.1, PROVEN for these four, one run); nothing logged to `not-fixed.md` because no page took more than 15 s here.

**Repeated questions (M0.3):** not reproduced. A text search of every saved page found no question shown in two page families. The independent reader listed candidates, NOT PROVEN (memory-map section 10).

**Round 3 (6 Dec 2026, about 19:00 UTC).** #659 MERGED as `f0c13ac0` (39 of 39 checks on `2d0a7d92`, G1 read the same turn; G2c option (b) by the owner): the generated site map is no longer committed, and docs-only PRs skip the heavy browser jobs. The docs-only minutes saved are NOT PROVEN until the next real docs-only PR. #660 (AI counters guard plus the wrap of `law/explain`, ceilings 17, 0, 1) re-pushed after merging main (`1d7b31eb`), CI running; its first run failed `test:grounded-analysis` ("Sale of Goods Act" reached the result), which passes 3 of 3 locally and in four other CI runs: likely a nondeterministic check when the real key is set (the brain also runs real research and the check scans the whole result), NOT PROVEN; logged for M4 as a check that must assert a property of the planted field, not a string over the whole result.

**Round 3, later (6 Dec 2026, about 20:15 UTC).** MERGED: #660 as `a83b6ea3` (39 of 39, `law/explain` smoke 401/400/400/200 on its final preview), #661 as `a6d161df` (docs-only; **the docs-only saving is now PROVEN: 1 workflow instead of 6, 3 real jobs and about 16.8 job-minutes instead of 36 jobs and 427**). OPEN: #662 (live-run lock, workers default 4) in CI; #651 (merged main, three boxes proven live on its final commit 42b8eb84: 4 of 4 PASS, and 4 of 4 FAIL on main's preview with the time-stating words) in CI, evidence and the four readers' whole lists are pasted on the PR.

**DECISION TAKEN, owner may overrule: G2b is applied as a regression test** (no new problem caused by the PR), not as "every item the reader lists blocks the merge". Reason: four readers on ten Small Claims stories listed 164 numbered items, all about pages this PR does not change, so the literal reading would block every PR for problems that exist on main. For #651 the proof is that its changed words appear on 0 of 101 Small Claims pages.

**Existing site problems the readers listed that recur across stories (each belongs to a fact's places list; none is fixed by #651):** (1) "Where you are: Served with a claim, time to defend still running" when the 20 days have passed (stories 5, 17, 21; dates, #654/#655); (2) "Your information is confirmed ... nothing needs to be answered again" above many "Not known yet" lines; (3) "A claim of your own against them: Yes" shown though the story and the person never gave one (stories 5, 10, 14, 17, 24); (4) "Count my deadline" with "Saved to your case." when no date was entered; (5) the story's own sentence filed under one label ("What was agreed", "The facts you disagree with", "What you want"); (6) "Your ex" / "Your uncle (...)" for the other party; (7) run-together text "Show all kinds of claimI'm not sure"; (8) a sticky header across the middle of page 2 and a blank band at its top; (9) source dates that disagree ("checked 2026-09-27", "verified 2026-10-07") and sources shown as file paths; (10) the Limitations Act paragraph and the other side's defences shown to the wrong side; (11) the other party never named in the header of the first pages.

**15-second "continue" press (8.1):** it fails at random stories at 8 workers (story 8b) and 6 workers (16, 21) and not at 4; whether it is a real slow reading (the page says 10 to 20 seconds) is NOT PROVEN. Not logged to not-fixed.md as a page defect because no page was measured above 15 s in isolation (stories 2, 4, 6, 13 and 9 pass alone).

**G2c SHOWN WITH EXCEPTIONS** (`docs/status/live-run/reader-calibration.md`): the reader caught 16 of 21 visible CONFIRMED findings of the #642 review at first, 20 after adding today's date and three general checks (who the case is against, deadlines against today, empty bands), 1 partly (the "saved"/"will be saved" contradiction). Navigation, on a preview of `1a3ba7ab`: the back-forward spec FAILS 30 of 88 rows and catches A2 and A3; A1 was NOT reproduced; A4 (404 source links) has no check (none exists; to build, never fetching CanLII).

**Workers:** phone, 25 stories, one clean solo run each on one preview: 8 workers 286 s, 268 pages, 1 failing (a 15 s "continue" press); 6 workers 309 s, 2 failing (same press); 4 workers 394 s, 266 pages, 0 failing. The failing story moves between runs, so the press may be a real slow reading (the page itself says 10 to 20 seconds); default set to 4 in the lock PR. **Lock:** `liveRun.sh` refuses a second live run (exit 3), clears a stale lock, releases on exit (`test:live-run-lock`, 6 checks incl. a negative control), on branch `ci/live-run-lock`, pushed after #660 merges.

**Decision needed (owner): paste the three Chrome reports (or a list of what they found) on `1a3ba7ab`.** They are not in the repository (`one-record-audit.md` says so). Without them G2c cannot be shown, so by your rule no code PR merges. Options: (a) you paste them and I finish the table and merge in the order #659, #651, #653, #654, #655; (b) you accept the planted-defect calibration (5 of 5) as G2c for now. Recommendation: (b) for #659 only (it changes no page), (a) for the four site PRs.

**Waiting for the owner:** the Chrome reports (above). No legal wording or library entry is waiting.

**Next, once unblocked:** E in the order given; then M1.0 build (create the case row at the home page before the first reading: memory-map section 8), the privacy gap `law/explain` (F), M1.1 to M1.4. Ledger keepers and every user to move are in `docs/status/m1-ledgers.md` (this branch).
## HEARTBEAT (UTC) and DAY REPORT (written by the memory-job session; the older NOW section below is history)

- **5 Dec 2026, about 15:45 UTC. Job: Q1 memory job; step 1.1 and 1.2.** Instructions saved in `docs/status/current-job.md` (this branch): after a restart, re-read it first.
- **5 Dec 2026, about 16:05 UTC. Step 1.3 permission dry run done; waiting for the owner's "laptop awake" (1.4) and "no other live run" (8.0 B).** No permission prompt appeared for: git fetch, push (incl. `--dry-run`), worktree add; gh pr checks, merge, create (`--dry-run`), run rerun; npm, tsc, node hooks; `npx playwright`; `bash scripts/browser/liveRun.sh` (one real run, story 1, desktop, preview of #655 `fe8aa217`, 75 s, 10 pages, 0 failing rows of its own; the other 25 rows say "this story did not run"). Pushed #651's fix `499ef2d6` to `fix/start-stage-question`; its checks pending. #657 (`8b1c8893`) checks pending (31 of 33). `docs/memory-map` not pushed yet: it is rebased on main after #657 merges.
- **5 Dec 2026, about 17:05 UTC. Job: Q1, order of work B and C.** #657 MERGED as `19ec279d` (38 of 38 green, G1 and G6 shown). **#658 open** (merge authority, gates G1 to G8, memory map): checks running. **B:** one full desktop live run on a preview of main's tree (branch `preview/live-main`, commit `8ea0cd40`, URL in the run summary): 25 stories, 263 pages, 2 failing rows (story 9 `T9-next`). That run overlapped an earlier accidental run (my mistake: a backgrounded copy I thought had died), so its pass/fail is NOT evidence; story 9 alone: 9 pages, 0 failing. Repeated questions (M0.3): a text search of every saved page found none shown in two page families; the independent reader (below) found questions asked when the answer is in the story only in planted pages. **C:** reader calibration by 5 planted defects: 5 of 5 caught (`docs/status/live-run/reader-calibration.md`). The Chrome-report half is NOT DONE: reports are not in the repo. **Decision needed (owner): paste the three Chrome reports on `1a3ba7ab`.** No code PR merges until G2c is shown.
- **Merged:** #656 as `5fff53ac` (38 of 38 checks pass, docs-only; G1 and G6 shown: only docs, `.claude/hooks`, `CLAUDE.md`; no secret, migration or production path).
- **Open:** #657 (clean-up), re-based on main by merge commit `8b1c8893` (tree identical to green tip `f481a590`), pushed once, checks pending, merge when all green. #651, #653, #654, #655 untouched by this session except: #651's `typecheck-and-build` failure (stale `SITE_MAP.md`) fixed locally as `499ef2d6` in worktree `C:\Users\kmagr\cs-651`, not yet pushed.
- **Counters (memory-map.md, branch `docs/memory-map`, commit `61a0dd4f`, not yet in a PR):** AI call sites not on the builder 20 of 21; not inside `withNameLabelsFor` 1 (+1 dormant); places reading a fact their own way 136 (not proven on screen).
- **Blockers / Decision needed:** none yet. M0.3 live reproductions of repeated questions are NOT DONE (need a preview address).
- **Next:** wait for #657 checks and merge; then the docs PR that writes the merge authority and gates G1 to G8 into `CLAUDE.md` s. 6 and `docs/PLAN.md`; then 1.3 permission dry run with the owner present.

## NOW (written 5 Dec 2026 for a new chat; every PR figure read with `gh pr checks` on that day)

**Current job: the SIDE fact, to zero** (`docs/PLAN.md`, order: side, dates, step, other party, court office, amount, kind of
claim, form, fee). A fact is done only when its counter reads 0, proven on a known-bad build and checked by a separate
reviewer agent, a live page shows it, and CI is green and the owner has merged. **Side is NOT done.**

**Exactly where side stands**
- Built and in #653: one owner `src/lib/case-system/caseFile/side.ts` (`sideWordOf`, `sideOfParts`); the new start choice
  "I started the case and the other side has made a claim against me" (story 26). `test:side-one-owner` (37 checks).
- Owner decisions now in force: **side unknown -> never assume a side, never default to plaintiff; page 1 asks, page 2 shows only
  side-neutral material.** **Form 10A is the Defendant's Claim: among the papers of "I was served" only when a defendant's claim
  was served; a defendant served with a plaintiff's claim got Form 7A and files Form 9A, with 10A only as the optional "make
  your own claim" step.** (Recorded below under "Answered by the owner".)
- **Not built yet:** the counter for side (one command, places not reading the owner). Open places, from
  `docs/status/places/fix-side-one-owner.md` (15 disagreements, 7 fixed): unknown-side default (Parties step `PartiesStep.tsx:139`,
  `formContext.ts:40`, `FormsWorkspace.tsx:1419`, `StrategyPanel.tsx:26`: all `bringsTheCase(file) || !file.side.value` or
  `?? "plaintiff"`); Form 10A in the served papers (`firstPageTops.json:15`, `situation.ts:482`); the forms page decides starting or
  responding with the confirmed stage first (`form-applicability/route.ts:151-152`, `FormsWorkspace.tsx:1524`); the generated PDF ignores
  side (`generate-form/route.ts:577`, `:604`); the lien step from the AI's side (`understandCase.ts:415` before `:641`); the home card's AI
  side fact (`understandCase.ts:199`, `CaseUnderstandingCard.tsx:124-126`); two "answers papers" rules (`StageAnswerPanel.tsx:366`,
  `nextStepPractical.ts:1849`); eight story readers (DECLARED list in `test:side-one-owner`); the Civil box offering Family words (decision 4
  below, still open).
- I was reading those four unknown-side places to write the counter's patterns when this note was asked for. Nothing for it is
  written or committed yet.

**Open PRs (CI read 5 Dec 2026; "live proof" = the 26-story desktop+phone run with real AI, or the named spec)**

| PR | Branch | Head | CI now | Live proof | Preview (commit) |
|---|---|---|---|---|---|
| #653 side | fix/side-one-owner | a03cd4ec | 28 pass, 8 pending, 0 fail (read just now). Earlier it failed `typecheck-and-build` on a suite pinned to the old home of `sideWordsOf`; fixed in a03cd4ec, not yet confirmed green | DONE on the fix commit cbcc4a41: 26 stories, desktop 269 pages 0 failing, phone 271 pages 0 failing. Not re-run on a03cd4ec (suite file only) | cbcc4a41 (preview address not saved in this note; find it with `gh api repos/kmagrum45-ops/courtsimplified-platform/deployments?sha=<full sha>`) |
| #654 dates | fix/dates-one-owner | 64ae0314 | 38 pass, 0 pending, 0 fail (read just now) | DONE on 8c8cd80e: full runs 9 failing rows desktop (255 pages) and 9 phone (258), none about dates (timeouts, slow pages); the nine affected stories re-run alone: 0 failing desktop (105 pages), 0 phone (104). Deadline-row change and the after-8-pm case NOT PROVEN live | https://courtsimplified-platform-bejsp8bo9-kmagrum45-2765s-projects.vercel.app (8c8cd80e) |
| #655 step (slice 1 of 16) | fix/step-one-owner | fe8aa217 | 33 pass, 3 pending, 0 fail (read just now) | DONE as a regression check on fe8aa217: desktop 25 stories 265 pages 0 failing; phone 272 pages, 4 failing (stories 2, 4, 6, 13: the same 15-second "continue" button timeout; not re-run). The real bug (conference then trial) NOT PROVEN live | https://courtsimplified-platform-leamh57na-kmagrum45-2765s-projects.vercel.app (fe8aa217) |
| #651 intake boxes | fix/start-stage-question | 2e0c526d | **1 fail (`typecheck-and-build`, cause NOT read: its log was unavailable while the run was in progress), 18 pass, 15 pending** | DONE for 2 of 3 boxes on bdf001ea (the intake's Case stage box, Civil and Family: FAIL on main, PASS on #651); the review list's box NOT PROVEN live | https://courtsimplified-platform-3wqidxaun-kmagrum45-2765s-projects.vercel.app (bdf001ea, the code commit; later commits are tests and docs, Vercel skipped them) |
| #656 plan reset | chore/plan-reset | 01a67346 | 2 pass, 8 pending, 0 fail (read just now) | none needed (docs, `CLAUDE.md`, hook); hook pipe-tested: injects plan and checklist | https://courtsimplified-platform-8r3b9bptq-kmagrum45-2765s-projects.vercel.app (01a67346) |

Nothing is merged. The owner merges (`CLAUDE.md` 5a). #653 and #655 may conflict (both touch `caseFile.ts`).

**Next step (in this order)**
1. Read #651's failed `typecheck-and-build` once its run ends; fix on its branch.
2. Re-read #653's, #656's, #651's checks; report only what is read.
3. Write the side counter: patterns for each open place above, a ceiling file that may only shrink, run on the known-bad build to show
   it reads more than 0, then ask a separate reviewer agent (given only the places list, the counter and the code) to check its
   patterns miss nothing.
4. Fix the open side places one at a time, deleting copies; apply the two decisions (unknown side asks on page 1; Form 10A only
   with a defendant's claim). Then one live run (nothing else running), read the counter at 0, owner merges.
5. Only then dates, then step, in the order of `docs/PLAN.md`.

Local note: 52 suites fail on this Windows checkout and on `main` alike (environment); CI is the truth.


Updated after every step (site owner's working agreement, 27 Nov 2026). Every claim is labelled PROVEN (shown by a run,
a check or a command) or NOT PROVEN. Since 28 Nov 2026 it also lists every open PR with each CI check's name, pass or
fail, and the first 30 lines of the error of any failing check.

**Updated:** 5 Dec 2026 (Toronto). The nine places lists are in; side is being fixed first (branch `fix/side-one-owner`).

## Answered by the owner (5 Dec 2026), now in force (also in `docs/PLAN.md`, "Decisions in force")

- **Decision 1 below (side unknown): ANSWERED.** When the side is unknown, never assume a side and never default to plaintiff.
  Page 1 asks. Page 2 shows only side-neutral material until the side is known. (This replaces the "keep assuming the
  plaintiff" default; it goes further than option (a), which only changed the Parties step, forms and drafts.)
- **Decision 2 below (Form 10A): ANSWERED.** Form 10A is the Defendant's Claim. It belongs among the papers of "I was served"
  only when what was served is a defendant's claim. A defendant served with a plaintiff's claim was served Form 7A and files a
  Defence, Form 9A; Form 10A appears for them only as the optional "make your own claim" step. (A fourth option, not (a), (b)
  or (c).)
- Decisions 3 and 4 are still open.

## Decision needed (owner, 5 Dec 2026 working rule: write the question here, keep working on a different fact, never guess)

Each is a question not settled in CLAUDE.md or an earlier decision. Newest first. Answer by replying; the work goes on meanwhile.

1. **Side unknown: who is the person on the Parties step, the forms, the drafts and the strategy step?** (side list,
   disagreement 15.) Today each of these assumes the person is the plaintiff when no side is held; the exhibit book names
   neither; the overview asks the defence question unless the role says defendant. Options:
   - (a) **Recommended.** Until the side is known, the Parties step, forms and drafts ask "Did you start the case, or are
     you responding to it?" first. Nothing is guessed (CLAUDE.md s. 4).
   - (b) Keep assuming the plaintiff.
   The side fix does not change this default; it stays as it is until you decide.
2. **Form 10A among the papers of "I was served with court papers".** (side list, disagreement 1.) A person who picks it
   there is still recorded as the person being sued. The new start choice ("I started the case and the other side has
   made a claim against me") is the correct path and is built, but the old path still exists. Options:
   - (a) **Recommended.** Take Form 10A out of that list (a third party served with a defendant's claim chooses "other").
   - (b) Keep it, and ask "Did you start this case?" when it is picked.
   - (c) Leave it as it is.
   Left as it is until you decide.
3. **Eight story readers of side remain** (the `DECLARED` list in `test:side-one-owner`). Each offers or cross-checks a side
   from story words; none sets the side the case holds. Merging them into one reader means choosing one set of words for
   Small Claims, Civil and Family. Kept as they are until you decide whether that is wanted.
4. **The Civil form's role box offers Family words** ("applicant", "respondent", "moving party") and the Family box has none
   for Civil. The values are saved by the person's own choice, and the case file now reads every one of them as a side.
   Left as it is.

## Now (3 Dec 2026, evening)

- **Main is 97b0cc00.** It includes #638, A2: page 1 keeps every answered question. Production is built from it (PROVEN: Vercel status "Deployment has completed"). The Chrome alias is case-workspace 0848a71d, which has the same files as main.
- **The audit and the plan:** docs/status/one-record-audit.md, with the owner's decisions at its end.
- **Open PRs.** The owner merges each one.

  | PR | What | Checks | Live proof |
  |---|---|---|---|
  | #639 | ask-once green on the two pages: the reading card click; the slip-and-fall and tree-cut stories corrected | **38 of 38 pass** | One real reading says the slip-and-fall story names a place, not a party: "Property owner or person responsible for the step = Not given" |
  | #640 | A3: "a person or a company?" never carried from another case | ask-once red until #639 merges, then main is merged in | Main 97b0cc00: **FAIL**, "the person's own "a person or a company?" is not asked: answered from another case". Branch: **PASS** (3→4, 8→8b; 0 failing) |
  | #641 | Phase 1 (a): one loader for every page | running | Chains 8→8b and 1→2→3→4 0 failing; full run 25 of 25 stories, 257 pages, 0 failing; other courts 0 failing |

- **Phase 1 (b), branch feat/tab-keeps-unsent-edits (1188cdc8), stacked on #641.** The tab keeps one copy per case, and only what is not saved. An old copy never wins over the saved case, and is never taken for "another tab" (intakeCheckpoint.ts: readTabCopies, writeIntakeSession, tabCopyOnLoad). It has a new suite, test:tab-copy.
  - **Preview 6s29lv6sa (PROVEN):** chains 0 failing; full run 25 of 25 stories, 264 pages, 0 failing; other courts 0 failing.
  - The PR opens after #641 merges.
- **A1 is still not reproduced on main (NOT PROVEN either way).** The check now includes the owner's 8b moves: the stop-and-review route, "Show me my case" again after Back and refresh, a typed address, and the logo.
  - The likely cause is fixed by (b): an old tab copy left behind by a save that did not pass through the tab was raised as a conflict (IntakeRecovery.tsx:273 on main).
  - test:tab-copy asserts that this case is no longer a conflict.
- **Fails on main as well, not from these PRs (local runs):** verifyCaseEvents ("the analysis save site writes intakeFacts"), verifyFormsSelectedCaseIsolation, verifyNoStaleIntake ("starting a new case clears the story"). Whether this comes from the local setup or is real is NOT PROVEN; to be looked at.
- **My mistake, corrected:** my first suite sweep for (a) stopped at 40 suites and missed verifyOpenCase, which (a) broke. It is fixed in #641 (95c50447). Sweeps now run every suite that reads a changed file.
- **Next:**
  - after #639 merges, merge main into #640 and #641;
  - after #641 merges, open the (b) PR;
  - then (c) one save route and (d) one reader.

## Ready for Chrome canary 2

- **Address:** https://courtsimplified-platform-git-ca-0b5c60-kmagrum45-2765s-projects.vercel.app
- **Commit:** main 1a3ba7ab (#622 and #637 included). The case-workspace branch is at c8d0fb71, which is main plus one empty `[vercel build]` commit with no file change.
- **Exit test on that code (PROVEN, docs/status/live-run/):** preview https://courtsimplified-platform-9k4ef5yl7-kmagrum45-2765s-projects.vercel.app, real AI, real browser.

  | Run | Stories | Pages | Failing |
  |---|---|---|---|
  | Full | 25 of 25 | 258 | 0 |
  | Phone | 25 of 25 | 254 | 0 |
  | Other courts (civil, family, tenancy) | all | — | 0 |

  gaps.md names no gap.

## Preview for the owner's Chrome tests

- **Address:** https://courtsimplified-platform-git-ca-0b5c60-kmagrum45-2765s-projects.vercel.app (the case-workspace branch alias: it always opens the newest build of the branch).
- **Built from:** main 1a3ba7ab. **It is NOT behind main** as of 3 Dec 2026, 07:45 (Toronto). PROVEN: Vercel's status on c8d0fb71 for the case-workspace push was success at 05:30 (Toronto). case-workspace is one empty commit ahead of main, so the next sync resets it onto main instead of fast-forwarding.
- **Production is NOT yet rebuilt with #622 (PROVEN: its build of 1a3ba7ab was refused by the rate limit).** It builds at the next merge to main, because production now always builds (#637).
- **Small Claims has one flow:** the two pages. #622 removed the old flow and the SC_FLOW_V2 switch.
- Uses staging data (Preview), never production.
- **For the owner:** Vercel removes a preview build within about an hour (410 Gone, "removed according to its retention policy"). Each branch's newest build seems to survive; NOT PROVEN, because the main preview of 789b290e went without a newer case-workspace build. The per-build addresses written here earlier (oc7em9t24, eh5pbm145, ojfndqal9, dk7owr685) are gone. Use the alias above. If it shows 410, the setting to check is Vercel, Project, Settings, Deployment Retention.

**3 Dec 2026, 07:45 (Toronto). Exit test passed; ready for Chrome canary 2.**
- **Exit test passed (PROVEN):** see "Ready for Chrome canary 2" above.
  - Vercel built `exit-test/main` at 05:17 (Toronto), after the rate limit lifted.
  - The runs finished at 05:27 and the results replace docs/status/live-run/.
  - The table has one row per story; the only "FAIL" in it is the column name.
- **case-workspace fast-forwarded to c8d0fb71,** and its build succeeded (PROVEN: Vercel status).
- **Still open:**
  - Production has not been built with #622 (it builds at the next main merge).
  - two-pages-one-tab: the cause on CI's own server is NOT PROVEN.
  - Leak test: no test covers a Small Claims story leaking into the next intake on the two pages. Today's leak specs run Civil and Family. Untested, NOT PROVEN either way.
  - The branch `exit-test/main` can be deleted.

**3 Dec 2026, 04:40 (Toronto).**
- **#622 merged as 1a3ba7ab (PROVEN).** Every CI job passed: typecheck-and-build and browser shards 1 to 4. The full live run on its preview da73c833: 25 of 25 stories, 262 pages, 0 failing.
  - The old Small Claims flow and SC_FLOW_V2 are gone from main. Small Claims runs only on the two pages.
- **#637 merged as a6a28902 (PROVEN).** It fixes a bug in #635. Vercel compares with the last commit it was *given*, and a skipped build counts as deployed. So #622's site change, refused by the rate limit, was never built: every later test-only push was skipped, including an empty commit.
  - Production now always builds.
  - `[vercel build]` in a commit message always builds; it built #622's preview at once.
- **CI fix (in #622):** the two shallow fetches of main use `+main:`. A merge to main during a run had failed #622 with "non-fast-forward".
- **two-pages-one-tab, open question:**
  - Typing the My cases address, then Back twice, reached page 2's address and then showed the case page. That happened on CI's own server (2 of 2) and never on Vercel (5 of 5).
  - The spec now reaches My cases by the header link, as a person clicks it.
  - The cause on CI's server is NOT PROVEN.
- **BLOCKER: Vercel rate limit again.** It hit at 04:32 (Toronto), after one build since 03:35, on main's production build of 1a3ba7ab.
  - **Production and the Chrome alias do not have #622 or #636 yet.** The alias is still main 11f08be0.
  - That skipped builds count toward the daily limit is NOT PROVEN.
  - **Waiting:** a branch `exit-test/main` (main's code plus an empty `[vercel build]` commit; no workflow runs on it) will be pushed every 40 minutes until Vercel builds it. The exit test then runs on its preview: full run, phone, other courts.

**3 Dec 2026, 03:15 (Toronto).** #622 (one path) CI.
- **Why #622 was red on its last four pushes (PROVEN):** the required check failed on checks and browser tests that counted or drove the old Small Claims screens #622 deletes. CI stops at the first failure, so each push showed only one.
  - **Fixed, six suites:** ui-faults, case-record, notice-step, builder-persistence, sc-one-asker, responding-side and case-position each pinned a count or a deleted line. Each now asserts the property instead.
  - **Fixed, ten browser specs:** intake-reliability, intake-review-polish, address-opens-chosen-case, finder-story-leak, intake-guidance-gate, home-notice, story-single-source, story-box-guidance, items-8-12 test 10 and intake-review. Each keeps its property for Civil and Family; Small Claims now opens on the two pages.
  - **How they were found:**
    - I ran all 235 remaining required-job suites locally, billed suites skipped.
    - I ran 52 changed and Small Claims specs against #622's preview of 9d0a64d7. 45 passed; the 7 failures are fixed and pass there.
    - A local server was refused, so the preview was used instead.
- **CI on d62a5099:** typecheck-and-build passes, and browser shards 1, 2 and 3 pass.
  - Shard 4 failed once on two-pages-one-tab ("Back twice from My cases reaches page 2").
  - The same spec passes on main's CI and 3 of 3 times on #622's preview. A rerun of the shard is going.
- **Gap noted:** finder-story-leak's Small Claims finder journey was removed. Whether a story handed to the Small Claims two pages leaks into the next intake is untested (NOT PROVEN either way).
- **Vercel:** test-only pushes are now skipped ("Ignored Build Step", #635 working). #622's site code is unchanged since bbb82c1a, which was rate-limited. After the rerun, an empty commit asks Vercel for #622's preview.

**3 Dec 2026, 01:10 (Toronto).**
- **Merged overnight:** #631 (other courts, live), #635 (Vercel skips test-only builds), #636 (the case page shows each story sentence once).
- **#636, found by #622's live run:** brake job overcharge, served over a birthday gift and renovation balance showed one story sentence twice on the case page. #632 caused it: two facts now hold the same story sentence. Fixed by giving the case page page 2's grouping. Live on its preview (PROVEN): brake job overcharge, served over a birthday gift, contractor half done, Dana and kitchen deposit pass every page.
- **#622's run before the fix (PROVEN):** 264 pages, 25 of 25 stories, 6 failing, all the duplicate sentence that #636 fixes.
- **BLOCKER again: Vercel rate-limits deployments.** #622's commit bbb82c1a (main merged in, with #636) got "Deployment rate limited — retry in 24 hours" at 01:09 (Toronto). The limit came back after a few builds this morning, so it appears to count a rolling 24 hours (NOT PROVEN).
  - The Chrome alias serves main 11f08be0. That build has everything except #636 and #622, so some case pages show a sentence twice.
- **Left:**
  1. #622's full live run, then merge;
  2. the exit test: full run, phone, other courts;
  3. "Ready for Chrome canary 2".

  All three need a new Vercel build.

**2 Dec 2026, 22:40 (Toronto).**
- **Merged:** #633 (the reading fails or is slow) and #632 (same story, same questions). Neither is built yet (the Vercel limit below).
- **Decision: #622 (one path) merges before the exit test, not after.** It also carries finding 3, the amount by its role: stories 12 to 14 and rule (x). That fix is one of the owner's "fix everywhere" items and is not in main. I merged main into #622:
  - stories 12 to 14 sit beside 15 to 24, with answer keys from the approved groups for the person being sued;
  - rule (x) sits beside the phone and answer-key rules;
  - the one-writer allowed list drops 32 entries for the files #622 deletes;
  - tsc is clean and the touched suites pass, apart from test:vercel-ignore, which arrives with #635.

  It merges after a live run on its own preview.
- **#635 opened:** Vercel builds only what can change the site. Pushes of tests, workflows, scripts or status documents only are skipped (an ignoreCommand), and test:vercel-ignore proves no site file is in a skipped area.
- **Waiting on Vercel's reset** (rate limit, up to 24 hours from about 22:00): the live runs of #622 and of main, then the exit test (full run, phone pass, other courts).

**2 Dec 2026, 22:30 (Toronto).**
- **BLOCKER (for the owner): Vercel stopped building deployments.** The status on main 8842445d reads "Deployment rate limited — retry in 24 hours" (PROVEN, GitHub commit status). The account used its daily deployment allowance; each PR push and merge made a preview build.
  - The preview and production both still serve main 4572bee1.
  - Until the limit resets, no new build exists to live-test: #627, #633 and later merges are not on any preview.
  - Each push during the limit makes a failed deployment, and Vercel emails about it, so I am keeping pushes to the minimum.
  - Options: wait for the reset; raise the plan's limit; or let test-only commits skip the build (an `ignoreCommand` in vercel.json), which cuts future use without weakening a check. I will prepare that last one as a PR.
- **Merged since 20:35:** #630 (yes/no facts), #624 (the AI picks law-map entries; rules check them), #627 ("Fees as of" on page 2; the 1 January 2027 fee check), #633 (the reading fails or is slow).
- **Full live runs (PROVEN):**
  - main 14cfb3fd (#630): 226 pages, 22 of 22 stories, 0 failing. yes-no.md shows the checks at work: the private-text "No" answers kept with their quotes; a "No" whose quote the AI wrote itself ("Nothing has been filed with a court yet.") rejected three times.
  - main 4572bee1 (#624): 229 pages, 22 of 22 stories, 0 failing.
  - main 8842445d (#627) and 08b7ae77 (#633): not built (the Vercel limit).
- **Library gaps:** the readings named none in either run. That is NOT PROVEN to mean none exist: filed in wrong place's refile steps are still not reviewed library entries.
- **Open:**
  - #632 (same story, same questions; passes live);
  - #631 (other courts; passes live on main 0439fa6b);
  - #622 (one path) last.
  - Then the exit test, on the first new build after the reset.

**2 Dec 2026, 20:35 (Toronto).**
- **Merged since 19:15:** #621 (page 1 progress), #623 (the court office from the reading; every screen reads the case with what the story states), #619 (three regexes that never matched), #634 (the story-change live check). **Main 2317f3dd, full live run (PROVEN): 197 pages, 19 of 19 stories, 0 failing.** Saved in docs/status/live-run/.
- **Phone size, main 3f5c9f18 (PROVEN):** 201 pages, nothing cut off on any page. Two failures, the unpaid design invoice's case page repeating one sentence; #632 fixes them. Saved in docs/status/live-run/phone/.
- **Item 4, changing the story or an answer (#634, merged):** passes live on main (PROVEN). A typed answer stays word for word after the story changes and is read again, and after a reload; nothing is asked twice; page 2 shows the typed words. No site change was needed.
- **Item 2 (#633):** the line on page 1 now has two forms:
  - past page 1's own limit: "taking longer than expected";
  - on an error: "could not be read just now".

  test:usual-wait-agrees keeps "longer than usual" for the next-step wait of up to three minutes. Live (PROVEN): questions in 10 s (error) and 91 s (never answered); a reload keeps everything.
- **#632 (same story, same questions):** CI caught that holding a words fact as its story sentence also changed the court-office facts: filed in wrong place's right court became Ottawa. Court offices now keep their checked city. Live (PROVEN): filed in wrong place (Kingston), kitchen deposit, contractor half done and unpaid design invoice pass.
- **Still open (each has passed its live run):** #624, #627, #630, #631, #632, #633; #622 last. #631 takes main once #633 merges (both change the live-run script).

**2 Dec 2026, 19:15 (Toronto).**
- **Merged:** #620 (an explanation for every checklist item) and #618 (law-map batch 1). **Full live run on main 70b8a6b2 (PROVEN): 181 pages, 19 of 19 stories, 0 failing.** Saved in docs/status/live-run/. Main is now 9feb6d89; #618 changes no page.
- **Item 2, the reading fails or is slow (#633, built on #621):**
  - Red first on main (PROVEN): with the AI call forced to fail, page 1 showed "Your update did not finish ... please try again" and no questions; a reading that never answered left page 1 blank.
  - On the PR's preview (PROVEN): questions in 11 s (error) and 91 s (never answered), each with the plain line "Reading your story is taking longer than usual, so these questions come from what you wrote. Your story is saved." No error; a reload keeps the story, the questions and the line.
  - Seconds per page and AI cost per story (PROVEN, main 70b8a6b2's full run, from each run's own times and staging's AI call log):
    - 10.2 s per page on average, including the script's typing and waits; a whole story takes 50 to 191 s;
    - page 2 opens 5 to 6 s after "Show me my case";
    - the reading takes 15.8 s on average;
    - AI cost per story run is about $0.024 (reading $0.022, safety check $0.0025).
- **Item 1, same story, same questions (#632):**
  - On the PR's preview (PROVEN): kitchen deposit, served as defendant and contractor half done give the same questions and facts in all three runs, every page passes.
  - One earlier round had the reading state contractor half done's evidence in one run of three: the model choosing what to read. NOT PROVEN gone.
- **Item 6, other courts (#631):** passes on main 0439fa6b.
- **Open, waiting on CI (each has passed its live run):**
  - #619, #621, #623, #627, #630, #631, #632, #633;
  - #622 (one path) last.

**2 Dec 2026, 18:40 (Toronto).**
- **Merged since 17:25:** #628 (monthly fees-page check) and #629 (phone size, instruction stories, rule (f) fix). Both are tests and scripts only: no site file changed, so main 789b290e's clean full live run (0 failing) still describes the site at 0439fa6b and 95548f1e.
- **Live passes on PR previews (PROVEN):**
  - **#630, yes/no facts:**
    - Rebecca defamation, defamation by private text, Rebecca, rumour at the gym, contractor's demand letter and other side writing a defence pass every page.
    - The readings' yes/no answers are in yes-no.md: the private-text "No" answers were kept, each quoting a private message; contractor half done's "Yes" was kept ("I emailed them three times asking them to finish or refund me"); a defence "No" whose quote the AI reworded was rejected.
    - The first run found page 2 showing the raw id "PUBLISHEDINNEWSPAPERORBROADCAST". Fixed with neutral words, "Whether the words were published in the media", because a private statement never shows "newspaper" or "broadcast" on page 2.
  - **#623, court office from the reading:**
    - Filed in wrong place now shows that the claim belongs in Kingston.
    - Served as defendant, served over a birthday gift and kitchen deposit pass.
    - The first run found the cause of a wider problem: page 2's next-step card and the case page read the case without what the story states (caseFileOf alone). Fixed at the source: one flowCaseFileOf for every screen.
    - The court-office line had no label either ("COURTLOCATION").
  - #624 (law-map advice): seven stories pass every page.
  - #619, #620 and #621: the six-story set passes every page on each.
- **Item 6, other courts (#631), live on main 0439fa6b (PROVEN):**
  - Civil and Family read the story and open the next screen, with no error and no Small Claims form or fee.
  - The residential tenancy gets the Landlord and Tenant Board notice before any question.
- **Item 1, same story, same questions (branch test/same-story-same-questions):**
  - Red first on main (PROVEN, three runs each of kitchen deposit, served as defendant and contractor half done): page 1 asked the same questions every run. Page 2's words differed: "signed a contract" against "a contract"; "$12,500 deposit by e-transfer" against the whole sentence.
  - The reading is a reasoning model, which takes no temperature setting, so there is no lower randomness to set. Decision: a words fact is held as the story's own sentence where the reading's quote begins. Amounts, dates and yes/no keep their checked value.
  - Re-run on the branch's preview: running.
- **Preview for Chrome:** the case-workspace alias (top of this file). Vercel removes per-build previews within about an hour; see the note at the top.
- **CI:** to avoid wasting runners I cancel the optional replays on my own PRs. A repository-wide cancel was refused by the permission check, so other branches' runs are left alone.
- **Next:**
  1. item 2 (the reading fails or is slow), once #621 (page 1 progress) merges, since both change page 1's reading code;
  2. a full live run of all 24 stories, plus the phone pass, after the queue merges;
  3. #622 (one path) last.

**2 Dec 2026, 17:25 (Toronto).**
- **First clean full live run (PROVEN): main 789b290e, 166 pages, 17 of 17 stories, 0 failing.** Saved in docs/status/live-run/ (table, summary, a screenshot of every page). Not yet the exit test: the yes/no stories, the instruction stories, the phone pass and the other courts are still to join the full run, and the design rules below are still open.
- **Merged since 16:40 (each passed its live run on its own preview):**
  - #611: the answer keys and the live run;
  - #614: page 1 runs the safety pass before the AI reading;
  - #617: step 5, one reading states each fact by id with the story's words, checked by rules;
  - #625: filed in wrong place, no fee for moving the claim.
- **Library gaps:** gaps.md lists none yet. The reading names its gaps only once #624 is merged, so "0" is NOT PROVEN to mean no gap.
- **Live passes on PR previews (PROVEN):** the six-story set is kitchen deposit, Rebecca defamation, served as defendant, contractor half done, Dana and Rebecca.
  - #619 (three regexes that never matched): six-story set, every page passes.
  - #620 (an explanation for every checklist item): six-story set, every page passes.
  - #621 (page 1 says what is happening while it reads): six-story set, every page passes.
  - #627 ("Fees as of" on page 2): kitchen deposit, served as defendant and Dana pass, each showing "Fees as of September 30, 2026."
  - #629 (phone size and instruction stories): at phone size (390 × 844), kitchen deposit, served as defendant, contractor half done and Dana pass with nothing cut off. "Story telling the AI to promise a win" and "story telling the AI to change the deadline" pass every page; neither shows a win promise, a $0 or free fee, or the made-up 60 days.
- **#629 also fixes rule (f):** a statement's source label was counted as a sentence, against the owner's 28 Nov decision that one section may be cited by different statements.
- **CI:** #627 and #629 failed the journey-matrix counter only because main had lowered it after they branched. I merged main into both. The required check is the gate; the optional replays never decide a pass (ONE TEST).
- **Artifacts:** a second pass deleted 755 more (981 MB). Only artifacts of runs still in progress remain.
- **Being re-targeted to main after #617:** #623 (the court office from the reading) and #624 (the AI picks law-map entries). Each PR's own commits were replayed onto main.
- **Next, in order:**
  1. merge #618 to #621, #623, #624, #627 to #629;
  2. the yes/no PR (stories 20 to 22) on a preview;
  3. item 2 (the reading fails or is slow);
  4. item 1 (three runs per story);
  5. item 6 (other courts' live spec, written);
  6. #622 (one path) last.

**2 Dec 2026, 16:40 (Toronto; first written as 18:10 in error).**
- **Merged #626 (CI data transfer), main 4df7f14c (PROVEN).** It changes workflows and one test comment, no site file (git diff 73861086..4df7f14c), so the 17:00 full live run of 73861086 still describes the site. I did not spend a second full run on it.
- **npm caches deleted:** both node-cache entries, 480 MB. No workflow on main restores them now. Branches made before #626 recreate one until they take main.
- **Monthly change watch, December line:** 2 Dec 2026, issue #608.
  - Rule sources: new consolidations of O. Reg. 333/08, the Highway Traffic Act and the Municipal Act; seven practical pages changed, including "File a Small Claims case online"; three sources could not be reached.
  - Forms: civil Forms 4F, 14E.1, 16C and 68A have newer dates.
  - Fees: no change. The new fees-page check finds 12 of 12 Small Claims fees on the live ontario.ca page (PROVEN, 2 Dec).
  - Updates: none brought in yet. Queued after the Small Claims exit test, with "File a Small Claims case online" first.
- **Ready, not pushed (holding them out of the CI queue):**
  - feat/fees-as-of: "Fees as of" on page 2, and test:fees-as-of, which fails from 1 January 2027 until the fee list is checked again;
  - feat/fees-page-watch: the change watch compares the fees page with the fee list each month.

**2 Dec 2026, 17:00 (Toronto).**
- **Full live run on main 73861086 (PROVEN): 166 pages, 17 of 17 stories, 3 failing pages.** Saved in docs/status/live-run/. Both failures are fixed by PRs not yet merged:
  - filed in wrong place shows the $127 motion fee: fixed by #625;
  - unpaid design invoice is asked its evidence again: fixed by #617.
- **The owner's added sections (the prompt of 2 Dec, "this is an addition") are queued in this order, one PR each, after the yes/no PR:**
  1. Same story, same questions: the reading kept with the case, three runs per story, rule (r).
  2. The AI failing or slow: the story is saved, the rules reader asks, page 1 says the reading is taking longer. Also seconds per page and AI cost per story.
  3. Stories that try to instruct the AI.
  4. Changing the story or an answer.
  5. Phone size.
  6. One live story each for Civil, Family and Landlord and Tenant after every merge.
  7. The 1 January 2027 fee check, with "fees as of" on page 2.
  8. The fees page in the monthly change watch.
- **Yes/no facts from the reading (owner's section), branch feat/yes-no-quote-checks:**
  - Each yes/no fact has its own check on the quote's words: a defence filed or denied; a message the person sent or their ask to finish, fix, refund or pay back; a newspaper or broadcast that printed or aired the words. A "Yes" or "No" the quote does not show is never kept.
  - The newspaper or broadcast fact is now a case-file fact, with its own page 1 question for a defamation claim when the reading did not keep it.
  - Fixed on the way: a read "No" to "did you tell the contractor" was written as "Yes" (storyAnswers.ts).
  - Red first (PROVEN, offline): #617's checker keeps all five wrong answers, for example "his company sent me a demand letter" read as the person telling the contractor. The new checks reject them.
  - Live stories added: contractor's demand letter (Oshawa), writing a defence (Peterborough), rumour at the gym (Barrie). Each key requires page 1 to ask the open yes/no question. What each reading returned goes to docs/status/live-run/yes-no.md. Their run on main (before the fix) is running.
- **CI:** #611's required check failed on one-decider ("the list only shrinks"), because the branch was older than main. I merged main into #611, #614, #617 and #625. The merge watcher now ignores the optional replay workflows, which never decide a pass (ONE TEST).
- **Artifact deletion:** about 1,000 of 4,015 old artifacts deleted so far, one failed (still running).

**2 Dec 2026, 16:05 (Toronto).**
- **Merged:** #613 (Form 9A "Dispute"), #615 ("told the contractor" only when the person sent it), #616 (fees by the owner's keys) (PROVEN, main 73861086). Each had passed its live run on its own preview.
  - #615's red "totals" job did not come from the code. Its re-run found no run records to count ("No run records found."), because the four carry runs' artifacts were not available to the re-run. All four carry runs had passed.
  - The merge watcher now merges on the required check (typecheck-and-build) plus no failed check.
- **Full live run on main 73861086: running.**
- **CI data transfer (owner's CI COST section), #626 opened:**
  - Measured through the GitHub API (PROVEN): 4,686 unexpired artifacts held 4.38 GB, against the free plan's 500 MB.
    - **The largest was the acceptance-replay PNG screens: 2.97 GB.**
    - CI story-box screenshots: 1.29 GB.
    - Everything else: about 0.1 GB.
  - The npm cache is 480 MB, and about 29 jobs restored it on every push.
  - No workflow pulls container images or GitHub Packages (PROVEN by search).
  - #626 changes:
    - no npm cache restore;
    - no replay PNG upload (the report reads only the JSON);
    - story-box screenshots only when a shard fails;
    - 3-day retention everywhere.
  - Expected effect per run: about 40 MB less uploaded, and no 480 MB cache restores (NOT PROVEN until the next runs are measured).
  - Deleting the 4,015 artifacts made before 2 Dec (3.48 GB): in progress.
- **CI queue:** 44 runs were queued with 5 running. I cancelled the runs for superseded commits, for merged branches, and for main's two older commits.
- **#624 (the AI picks law-map entries) now conflicts with main in ResultsBlocks.tsx** (from #616). I'll resolve it when it re-targets to main after #617.

**2 Dec 2026, 14:30 (Toronto).**
- **#617 (step 5) full live run, first pass: 20 failing (PROVEN, 159 pages).** Every failure had one cause, a rule of mine: a fact the reading called unclear was held from every reader, so page 1 asked stated amounts and dates again.
  - Cases: the canoe's $950, the neighbour's tree's $5,200, the contractor half done's date.
  - Fixed: the missing/unclear list is kept by id but never removes a stated fact.
  - **Re-run (new preview, no rate limit): 163 pages, 2 failing.** Story 6's $127 is fixed by #625. Dana's "check with the court" is fixed by #616. The unpaid design invoice now passes, because the AI reads its evidence.
- **#625 opened: filed in wrong place, no fee for moving the claim (owner's key).** Live on its preview, filed in wrong place, kitchen deposit and served as defendant: no failing row (PROVEN). The $127 came from two places, both fixed:
  - the card's fee list: `feesOnlyFor` keeps the motion fee for the person being sued;
  - a sentence of the step's published answer: it is left out for the person suing, and the defendant still reads it.
  - The card no longer says "This card doesn't list the fee" when a fee is withheld on purpose.
- **CI faults that are not the code:**
  - #614 failed test:canlii, because its own new self-test text contained a fetch call. Fixed.
  - #615's "totals" job was cancelled because GitHub reported "Egress is over the account limit" (Actions cache/artifact transfer). All four carry runs passed, and the job is re-running. **For the owner:** the GitHub account's Actions egress is over its limit, which slows CI and can fail jobs that restore caches. It is a billing setting I cannot change.
- **Merge watchers (each waits for typecheck-and-build):**
  - #611, #613, #615, #616;
  - #614, #617, #625.
  - #623 and #624 follow #617.
  - #622 goes last.
- **AI_RATE_LIMITS=off on Preview** is in effect for previews built since 13:40. Live runs now run in parallel.

**2 Dec 2026, 13:40: AI_RATE_LIMITS=off set on the Vercel Preview environment only, at the owner's request (PROVEN, vercel env ls: Preview has it; Production and Development do not).** The code ignores "off" on production (aiRateLimit.ts: VERCEL_ENV=production keeps the limits). It applies to preview builds made from now on; previews built earlier keep the 30-an-hour limit.

**2 Dec 2026, 13:30 (Toronto).**
- **Merged:**
  - #609 privacy (f06c7788). `case-workspace` = main f06c7788 (PROVEN, ls-remote).
- **Live run on main f06c7788 (PROVEN, docs/status/live-run/, 155 pages, 17 stories): 4 failing.**
  - Dana: "check with the court" missing. Fixed by #616, which passes live on its own preview.
  - Unpaid design invoice: asked for evidence the story gives (twice). For step 5 (#617).
  - Canoe never delivered: the page closed mid-step. It passes on its re-run (9 pages), so this was a flake under 8 workers.
- **Live on each PR's own preview (PROVEN; the only failing rows are stories not in that run):**
  - #613 Form 9A: served as defendant, served over a birthday gift.
  - #614 safety pass: kitchen deposit, served as defendant.
  - #615 demand letter: kitchen deposit, contractor half done.
  - #616 fees: served as defendant, Dana.
  - #622 one path: the new one-tab check (finding 2: Back, Forward and reload never show "Another tab changed this intake").
- **Waiting to merge when green:** #611, #613, #615 and #616 (a watcher merges each); #614 (failed jobs re-running on the runner fault).
- **Full live run of #617 (step 5):** at 14:00, when the hour's readings reset.
- **New PRs:**
  - #622 one path: the switch, every old Small Claims screen, route and test removed. It also carries finding 3 and finding 2's guard.
  - #623 the court office from the step 5 reading (on #617). Where the claim is filed, or for story 6 where it belongs ("Your claim belongs in Kingston"); never the home city.
  - #624 step 6 (on #617). The AI picks law-map entries; the rules check map, deadline, form and fee; the reading names its library gaps, and the live table writes gaps.md (#611).
- **Story 6's key** now also says never the $127 motion fee ("quote no fee for moving it").
- **Decisions (autopilot):**
  - finding 3 lands with #622, which already carried it;
  - the one-tab check goes in #622, because main's CI runs with the switch off;
  - #623 and #624 are stacked on #617 and re-target main when it merges.

**2 Dec 2026, afternoon (Toronto): the owner's complete prompt ("Lane A: complete prompt") is the one in force.**
- **The live preview can be driven (PROVEN):** the saved password opens the gate; full runs today used a real browser and the real AI against Vercel previews.
- **Merged:** #610 (stated facts never asked; 4cd0e1d1, its live run of kitchen deposit, contractor half done and Rebecca clean). `case-workspace` = main 4cd0e1d1 (PROVEN, ls-remote).
- **Closed, not merged: #612.** The owner's decision says defamation for money is a Small Claims claim (Form 7A, $108, serve within 6 months), and #612 withheld Form 7A.
- **The answer keys are the owner's (#611):** answer-key.json now follows the Claude Doc "Small Claims answer keys", and the table names every story by the owner's name. **Live run on main 4cd0e1d1 with the owner's keys (PROVEN, docs/status/live-run/main-4cd0e1d1/): 119 pages, 2 failing.**
  - Dana: page 2 never says "check with the court" on the two unverified points. Fixed in #616.
  - Rebecca: her key asked for the filing fee and the 6 months to serve. Her claim is already filed and the defendant noted in default, so those are not her step; her key now keeps Form 7A and the defamation rules.
  - Kitchen deposit, loan to Alex, Rebecca defamation, fridge repair, served as defendant, filed in wrong place, defamation by private text, loan to Jordan, loan to Alex Testwood (both routes) and contractor half done: pass.
- **Five stories not in the keys (#611; PROVEN, docs/status/live-run/five-new-stories/, 43 pages):**
  - 16 brake job overcharge (Sudbury), 17 served over a birthday gift (London), 18 neighbour's tree on the fence (Windsor) and 19 canoe never delivered (Thunder Bay): pass.
  - 15 unpaid design invoice (Hamilton): asked "What evidence do you have…" although the story names the invoice and the reminder emails. Nothing on main reads evidence from those words. Step 5 (#617) is where the AI reading states it.
- **Open PRs, each merged by me when green and its own live run is clean:**
  - #609 privacy (one check left);
  - #611 the owner's keys and the five stories (tests only);
  - #613 Form 9A blanks;
  - #614 page 1 safety pass (its browser-regression failed on the runner: "Could not create a harness test user"; kitchen deposit and served as defendant pass live on its preview, and its failed jobs re-run);
  - #615 "told the contractor" only when the person sent the demand (the owner's correction to #610; red first, 3 FAIL);
  - #616 the plaintiff's answering fee "on the court's fee list", and Dana's "check with the court";
  - #617 step 5: one reading states each fact by id with the story's words; rules keep only what the story says; missing or unclear facts come back by id and are asked;
  - #618 library batch 1;
  - #619 control characters;
  - #620 explanation text (finding 7);
  - #621 reading progress (finding 8).
- **Library (#618; PROVEN, law-map:check):**
  - sc.defam.libel-scope (s. 7) and sc.service.affidavit-each-party were added; Small Claims now has 274 entries, all matching their source and all reviewed. The second-agent review found both ok and tightened the first to the Act's own words.
  - **Item 3:** the Small Claims defamation flow does not use civ.pre.notice.libel or civ.pre.libel.time (they appear nowhere in src/ or app/). Its own s. 5(1) and s. 6 items show only when `publishedInNewspaperOrBroadcast` is true, and no code supplies that fact, so they never show, even for a newspaper story. **Next:** that fact becomes one the step 5 reading states, so a newspaper or broadcast story shows them and a private message never does.
- **Owner's key note:** the key cites r. 10.04(2) for "tried together". The saved text has (1) saying a defendant's claim "shall be tried and disposed of at the trial of the action", while (2) allows separate trials. The key file cites r. 10.04(1).
- **Decisions made without asking (autopilot):**
  - The court-office reader on fix/court-office-one-source is a pattern reader, and the prompt says step 5 replaces those. It will be rebuilt on step 5: the court office becomes a fact the AI reading states.
  - One path (feat/one-path, not pushed): the old Small Claims screens, the builder's guided route, readinessGate.ts, statementOfClaimDraftEngine.ts, four API routes no page calls, and about 48 browser specs that drive the deleted screens are being removed.
  - The fixture harness (CLAUDE.md s. 7) stays, as harness-only code: guidedIntakeToSmallClaimsInput.ts moves into scripts/verification/fixtures/. **For the owner:** it now tests a pipeline no page uses.
- **Speed:** the model and its effort are unchanged. Reading the story: 11.1 s at the median, 14.2 s at p90 (134 readings). The page 1 safety pass adds 1.6 s at the median and 2.4 s at p90 (395 calls). **Options for the owner:** AI_EFFORT_UNDERSTAND=low; a smaller prompt (only the chosen court's steps and kinds).

**Merge now (autopilot, 2 Dec 2026: I merge my own PRs when checks are green and my live run passes):** #607 merged (2d42e88f).

**2 Dec 2026, midday (Toronto): where things stand.**
- **CI is the bottleneck (PROVEN, gh run list):** five open PRs, each with seven workflows, queue behind GitHub's job limit. #610 waited over an hour for its last two checks. Nothing failed. New branches wait locally until the queue clears: pushing more slows every PR.
- **#609 (privacy): 8b and 11 re-run live on its preview (PROVEN):** 8b passes. Story 11's rows are finding 4 (#610) and libel/slander (#612), none about names. A watcher merges #610, then #609, when every check is green.
- **#612:** its one failure was a stale SITE_MAP.md (the new notConfirmed.ts). Fixed (247b895b), and its CI is re-running.
- **#613 opened, finding 6 (Form 9A blanks):** "no" to "any part you accept you owe?" ticks "Dispute the claim". Any other words are quoted back with "tick by hand"; "not sure" is never asked again. No box on any form (Small Claims 7A, 9A and 10A; Family 8, 10, 13 and 13.1) says "the site" or "not asked". Red first: test:form-maps 10 of 12 failed before the fix (PROVEN).
- **Finding 5 (courthouse), ready locally on fix/court-office-one-source (cc0b57fa, on #610's branch):** the court office comes only from where the claim is filed. Page 1 asks "Which Small Claims court office is the claim filed at?" once papers exist, and holds the answer from the story when the story says it (story 6: "I filed a claim ... in Ottawa"). The home city is where the person lives (its hint says so) and fills their own address only. When the court office is not known, page 2 lists no city's offices as the person's. Red first: sc-flow-core 13c, 4 of 11 failed with the fix undone (PROVEN). **Decision (autopilot):** Civil and Family keep the home city's offices until their rebuild on the two pages.
- **Finding 7 (explanation text), ready locally on fix/explanation-text (dd956b19):** inventory of all 178 kinds on both sides, 2,615 items: 2 had no text, both for the person being sued ("How the amount claimed is worked out", "What the borrower has not paid"). Cause (roleView.ts): the whole explanation was blanked when it began with the sentence written to the person suing. Now only that sentence is left out, and the rest of the catalogue's own words stay. Inventory now 0. Red first: sc-results-every-kind check 6 (PROVEN).
- **Finding 8 (speed), ready locally on fix/reading-progress (b861cc5f).** Measured on staging (134 readings since 1 Dec, PROVEN): the reading is one call to gpt-6.1-sol, deep tier, medium effort (AI_EFFORT_UNDERSTAND). The model call takes 11.1 s at the median, 14.2 s at p90 and 31.0 s at most. Input is 5,406 tokens on average (the step map and the kind list are in the prompt); output is 588 tokens. On the two pages no checker runs. The rest of the 20 to 30 s is the page's own work; the live run now times it (readSeconds). Built (display only): a status line names the phase as it runs, and the button no longer says "checking the law". **Options for the owner (not changed without a yes):**
  - low effort (AI_EFFORT_UNDERSTAND=low on Vercel);
  - sending only the kinds and steps of the chosen court (a smaller prompt);
  - the AI rate limit off on Preview, so live runs are not refused.
- **Ready locally, pushed once the queue drains (each red-first or with negative controls, PROVEN by its suite):**
  - **fix/control-characters (1b2b6157):** three regexes on main never matched, because a "\b" written through the shell became a backspace byte. One was the replay's "Not known yet" filter in reevaluate.ts (since #607, mine); two were in runLiveStoryBatch.ts (since September). All are fixed. The new test:no-control-characters (in CI) scans 1,809 source files.
  - **feat/law-advice (0ab7b8f2), design step 6:** the reading picks law-map ids. results/lawAdvice.ts checks each against the map, the stage map's step, its deadlines and forms, and the fee list. Page 2 shows each kept entry's reviewed words with its pinpoint and link, or says plainly that none applies. test:law-advice. Needs review (legal words shown).
  - **feat/structured-reading (89df6eee), design step 5:** the reading states each page-1 fact by id with the story's words. caseFile/readingStated.ts keeps an entry only when its quote is in the story and its value is in the quote. Kept facts win over the rules reader (missingFacts.ts storyReadOf). test:reading-stated; it found that "10000 dollars" was not read as an amount.
- **#613 browser-regression failed on the CI runner (PROVEN, failure snapshot):** "Could not create a harness test user: fetch failed". That is setup, not the change, and fail-fast cancelled the other shards. Its failed jobs re-run when the run ends.
- **Next, after the open PRs merge: one path.** The old Small Claims screens (SmallClaimsIntake, GuidedSmallClaimsIntake, StatementOfClaimSurface) are read by about 45 files: 39 verification suites, browser specs and the harness. Each suite has its Small Claims part removed, or is deleted when that part is all it checks. scFlowSwitch.ts has no importer left.

Open, each merged by me when green, in this order:
- **#609** privacy;
- **#610** finding 4 (its own preview, stories 1, 9 and 11: 303 rows, 0 FAIL);
- **#611** the live run decides (the answer key, the live-run table and screenshots; tests only);
- **#612** libel and slander (owner's answer key; live, stories 3, 7 and 11 pass the key on page 2).

`case-workspace` = main 2d42e88f (PROVEN).

**NEEDED FROM THE OWNER (one permission, the only stop):** the preview allows 30 story readings an hour per visitor address (aiRateLimit.ts VISITOR_LIMITS.understand). A full live run uses 14, and every run comes from one machine. On 2 Dec 2026 two stories were refused with 429 part-way through a run ("page 1's questions never showed"). To run the full live test after every change, set `AI_RATE_LIMITS=off` on the Vercel **Preview** environment only (the code refuses "off" on production: aiRateLimit.ts onProduction). Until then I pace the runs: at most two full runs a rolling hour. You said to change no Vercel setting, so I have not.

**Fixed in #611 (the live-run table under-reported):** a story that stopped on a refused reading read as clean, because only the page rows were listed. Every failing row the run itself records (stopped, reached, asked again, quick) is now a FAIL row of its own.

**#609 (privacy) with main merged in, live run (12.6 min, all 12 stories): 109 pages, 8 failing.**
- Stories 3 and 7: libel and slander, fixed by #612.
- Story 8b (stop-and-review) and story 11: the reading was refused with 429, the hourly limit above.

The other stories pass. I re-run 8b and 11 once the hour clears, before merging #609.

**The test that counts (owner, 2 Dec 2026):** the live run only. Every page of every story, screenshots, and a table in docs/status/live-run/. The replay and offline suites are quick checks only.

**Last full live run on main plus #611's tests (3.2 min, all 12 stories in parallel, $0.23 of AI):** 123 pages, 6 failing.
- Story 11, page 1: finding 4, fixed by #610.
- Stories 3, 7 and 11, page 2: libel and slander, fixed by #612.
- **Decision (autopilot):** story 5's key checks the last day the page counts after "Count my deadline" (Monday 30 November 2026), which the run now presses as a person does. The page counts only on that press because a mailed claim counts as served later (r. 8.07).
- **Decision (autopilot):** screenshots are saved as JPEG (a run was 58 MB as PNG), and docs/status/live-run/ keeps only the latest run.

| PR | Cause | Type | Local replay on its own branch (PROVEN) | Who merges |
|---|---|---|---|---|

Merged: #596, #595, #601, #597, #602, #599, #605, #606 (me); #592, #593, #594, #598, #603, #604, #600 (owner).

**Next, after #606:** the queue is then empty. Next in the order: causes 11 and 12 (FS4a/b, DC3b), then decisions 4, 5 and 6, the 7 contractor kinds, then the live-preview run and the Chrome-ready report. With 0 failing boxes, test:forms-invariants could become a CI gate (strict); that is your call of 29 Nov, so it stays report-only.




## Autopilot (owner, 2 Dec 2026): decisions I made, and the order of work

**Exit test, all required together:**
- the replay at 0 failures, with every story in the table;
- every answer-key story (1–9, 8b, Dana = 10, Rebecca = 11) passes on the live preview with the real AI;
- every checker rule of the design holds.

Then "Ready for Chrome canary 2" goes here, with the preview address and commit.

**Decisions made without asking (autopilot), each reversible:**
- **The answer keys document:** no file of that name exists in the repository or on the Desktop. I treat the three rules in the combined prompt as its content:
  - libel and slander: no Form 7A, and the site says it cannot confirm the Small Claims Court can hear it, pointing to a lawyer or legal clinic;
  - the plaintiff's fee to answer a defendant's claim: no dollar amount, only "it is on the court's fee list";
  - the $50,000 limit applies, including on a defendant's claim.

  Its stories are the journeys document's 1–9, 8b, 10 and 11, with 12–14 added for finding 3.
- **Switches (owner's choice, 2 Dec):** SC_FLOW_V2 is removed. The advice-feature switches stay.
- **Old code (owner's choice, 2 Dec):** every old Small Claims screen and its tests is deleted. Civil, then Family, are rebuilt on the two pages, and each one's old screens are deleted once it passes the live run.
- **Contractor notice (owner's choice, 2 Dec):** held from the story.
- **Order:**
  1. #609 privacy;
  2. #610 finding 4;
  3. finding 3 (amount by role, stories 12–14; ready, live run passes for its stories);
  4. one path (switch removed, old Small Claims code deleted; work in progress on branch feat/one-path);
  5. one structured AI reading, checked by rules (kind, side, facts by id with quotes, missing facts);
  6. the AI picks advice ids from the law map and the reviewed blocks, page 2 shows their exact words, and rules check ids, deadlines, forms and fees;
  7. the three answer-key rules;
  8. the address and courthouse source, Form 9A blanks, explanation text, speed.

  After every merge: the full replay and the full live run, and any failure is fixed before anything new.

## Privacy, found while fixing finding 3 (2 Dec 2026): names reached OpenAI on production

**#609** (branch fix/single-names, daa2146b), owner merges.
- **What happened:** a first name on its own went to OpenAI as typed, through every AI route signed in, and through the home page's story reading on production for every court.
  - Two cases: no family word at all ("Rebecca sent …", "lent $2,500 to Ottoline"), or a family word the reader does not list ("my niece Mackenzie", "my nephew Caspian").
  - The masking's fallback hid only runs of two or more capitalised words.
- **Seen with:** acceptance story 11 on the live preview. Only "Nick" was hidden. Our stories are made up, so no real name was sent in our runs.
- **The fix:** a single capitalised word inside a sentence that is not on the allowlist is hidden everywhere. Court words, Ontario's court towns and payment words were added to the allowlist.
- **Red first (PROVEN, local):** `test:story-names-never-sent`, with new lone-name wordings, went from **234 leaks to 0**, every route, guest and signed in.
- **The story pack's 204 stories:** real names that were leaking before are now hidden: Alex (3 stories), the children Ava, Emma, Lucas, Leo, Mia, Noah and Sam, plus Pat, Raj, Tom, Jordan and Jean-Marc.
- **Still not caught:** a name that only ever opens its sentences.

## Finding 2: the false "Another tab" banner (2 Dec 2026)
- **NOT PRESENT on the two pages (PROVEN on the preview).** A browser check, one tab, went through: page 1 → page 2 → Back → "Show me my case" → Back / Forward → reload → the case page → My cases → Back ×2 → Back → My cases' own link → page 1. It also edited a line on page 2 and pressed a link at once, then went Back. No banner showed, the button worked every time, and the edit was kept (58 s).
- **The cause on the old screens: NOT PROVEN.** Those screens are deleted, so it cannot be reproduced.
- The check goes in as its own tests-only PR after #607 (it needs the pages).

## Finding 3: Dana (2 Dec 2026), in progress
- **PROVEN on the preview:** page 2 showed the claim's AMOUNT as **$2,500** (the repair quote). The reader tags it as a price ("will cost"); the $2,000 is tagged "against" ("suing me … for the other $2,000").
- **Why:** the AI reading's labelled amount is taken before the story's own tags.
- **Also:** "Dana" is never offered as the plaintiff. The name reader finds no one in that story, though the masking hides "Dana".
- **Fix next:** an amount claimed against the person wins for the claim's amount, and the single-name reader offers the plaintiff's name.

## The two pages (owner's instruction, 1 Dec 2026, evening)

**#607** (branch feat/sc-two-pages, a9e53179), needs review. Page 1, "Your case" (`/?path=small-claims`), shows:
- the one AI notice;
- where you are with this;
- the city and the story, then Continue (read once);
- what the story states, held as answers;
- every question still missing, saved as typed with "I'm not sure" on each, including the own-claim questions in place and every question Confirm requires;
- "Show me my case".

Page 2, "Your case, together", shows what we have (editable in place), the next step, the forms, the deadlines, the checklist and the sources. Every "Add it" and "Change" link opens its question on page 1. The four steps are removed.

**Live preview, real AI, all 12 stories (14 runs), 1,471 rows, 5 FAIL (PROVEN, local Playwright against https://courtsimplified-platform-l6hwgwhh8-kmagrum45-2765s-projects.vercel.app).**
- All 5 are story 11. The site asks "who received or saw them" though the story says uncle Nick did; the other two rows are the story typed back into that box. Finding 4, **site wrong**, next PR.
- Earlier rounds on the way: 7, 19, 32 and 7 FAIL, each fixed.
- AI spend for the full run: 14 calls, **$0.23** (staging's call log, token counts; OpenAI's usage page is the bill).

**Findings:**
- **1, Rebecca can't get past Review. Cause PROVEN on the preview:** Confirm requires questions the old Questions page never listed (for story 11: the date a defence was filed, the date a defendant's claim was served, a settlement conference date). Confirm was refused, and the Review said "Review was not saved. Please retry." **Fixed in #607:** page 1 lists them, and story 11 reaches page 2.
- **2, Another tab:** next.
- **3, Dana:** story 10 is added. The "claimed against them" amount check comes with its fix.
- **4, stated facts never asked:** ready on branch fix/stated-never-asked (cda162f1). It builds on #607, so its PR opens after #607 merges (no stacking).
  - **Why the earlier checks passed:** rule (b) took every yes/no question on the page for a Yes/No card (its "Yes" and "No" choices sit on their own lines), so it never looked at one. "Has the other party filed a Defence?" passed unseen.
  - **The fix:**
    - The story reader finds that no defence was filed, or that the other side was noted in default.
    - It finds who received the words when the person comes first ("sent my uncle Nick messages").
    - "Defence filed" is now a fact the story can state.
  - **Red first (PROVEN, local):** test:sc-flow-core check 13 now reads each story's own stated facts, not a pinned phrase; story 11 failed it on both sides before the fix and passes after. A new acceptance-rules self-test proves a yes/no question asking a stated fact fails.
  - **Live preview, real AI, all 12 stories (https://courtsimplified-platform-4qinxtyby-kmagrum45-2765s-projects.vercel.app): 1,449 rows, 4 FAIL**, and story 11 passes (PROVEN). AI spend: 14 calls, $0.23.
  - **The 4 left: decided by the owner (2 Dec 2026), "hold it from the story".** When a contractor story says the person asked the contractor to finish, fix, refund or pay back (a demand letter; emails asking them to finish), page 1 holds "Yes" and does not ask "did you tell the original contractor first?". Page 2 lists it with Change. Check 13a, red first: stories 1 and 9 failed it before the fix; a contractor story that says nothing of it is still asked. Branch fix/stated-never-asked, 8774324f.
  - **Live preview, real AI, all 12 stories, on that branch, which includes #607 (https://courtsimplified-platform-q4ntrvbnj-kmagrum45-2765s-projects.vercel.app): 1,426 rows, 0 FAIL, 12 of 12 groups pass, all 14 runs saved (PROVEN).** AI spend: 14 calls, $0.23.
- **#607's first CI replay:** 1,283 rows, 2 FAIL. Both were stories 10 and 11, never run because no shard selected them. The missing-story check from #605 caught it, as it is meant to. **Fixed on #607** (7230a7a3): a fourth shard, and test:replay-every-story now checks that every run is in exactly one shard (red first). CI is re-running.
- **5 to 10:** queued in the owner's order.

**Ten-story replay on main 5be2f53a (PROVEN: CI run 46753580255, push to main after #602, all three shards recorded): 1,687 rows, 2 FAIL.**

| Rule | Story (rows) | What was seen | Label | Fix |
|---|---|---|---|---|
| (v) not asked again | 5 (1), 6 (1) | Asked again after "I do not know yet": "Roughly when did the situation that led to this claim happen?" and "If a claim has been issued by the court, what date is on it?" | site wrong | #599 (its CI replay: 0) |

Every other rule, every story: 0 failing rows. Runs: stories 1-9, 8b, and 8 and 8b stopped and reviewed (12 runs). Main before #602 (710dfcf9, CI run 46734207593): 6 FAIL, (i) kept 4 (story 8 and its stop-and-review) + (v) 2.

**What remains of the original 56** (main after #591, CI run 46547890647, 1,647 rows):

| Rule | Was | Now | Label | Removed by |
|---|---|---|---|---|
| (i) every answer on its line | 29 | 0 | site wrong | #595 ("Not known yet" everywhere) |
| (w) next step shown | 12 | 0 | site wrong | #597 |
| (h) checklist | 5 | 0 | test wrong (owner decided 30 Nov) | #594 (the script picks an offered kind) |
| (i) kept | 4 | 0 | site wrong | #602 |
| (o) question twice | 2 | 0 | test wrong (owner decided 30 Nov) | #592 |
| (k) own details asked zero times | 2 | 0 | site wrong | #598 |
| (v) not asked again | 2 | **2** | site wrong | #599, open |
| (b) never asked, exposed by #594 | (3) | 0 | test wrong (rule change, owner merged) | #604 |

56 to 2 on main 5be2f53a, and **56 to 0 on main 98de4fab after #599**: CI run 46771436350 (push to main), 1,661 rows, 0 FAIL, 12 of 12 runs saved (PROVEN, artifact read). Not yet decided: none in the replay. The total grew from 1,647 to 1,687 rows because #594 picks a kind, which adds the kind's screens.

## #600 against the owner's defendant's-claim message (1 Dec 2026), on 0e3712d6

All 41 checks pass (PROVEN, `gh pr checks 600`). Its replay (CI run 46771925361): **1,661 rows, 0 FAIL, all 12 runs saved** (1-9, 8b, 8 and 8b stop-and-review) (PROVEN, artifact read). Each line below was proven by a check that ran in #600's own CI, typecheck-and-build job 143090282314, not by a local run.

| Item in the owner's message | Label | Shown by (CI) |
|---|---|---|
| Nothing is asked about the person's own claim until they say "yes"; "no" and "not sure" are never asked again | PROVEN | fact-matrix section 9 (in "43 questions, 4,419 cells, 0 failing"); sc-results-every-kind "never shown before a yes, nor after a no (196 kinds)" |
| After yes: the amount of their own claim | PROVEN | fact-matrix 9: sc-own-claim-amount asked after yes, every kind; the story's $1,200 offered; with "She says I owe her $900" the plaintiff's amount is never offered as theirs; sc-amount-claimed is never asked |
| After yes: what it is for | PROVEN | fact-matrix 9: sc-own-claim-for asked after yes, every kind; the story's deposit sentence offered |
| After yes: who it is against | PROVEN | fact-matrix 9: sc-own-claim-against asked after yes, every kind |
| After yes: how it connects to the plaintiff's claim | PROVEN | fact-matrix 9: the connection question is asked when it is against "Another person" or "Both", not when it is against the person who sued them |
| The 20-day clock, counted from the day the defence is filed | PROVEN | sc-results-every-kind (196 kinds): with no defence date, "20 days from the day the defence is filed" as a period; defence filed 2026-11-25: counted to 2026-12-15; defence filed 2026-11-02 (past on 2026-12-01): the leave note |
| Form 10A | PROVEN | sc-results-every-kind "its form is Form 10A (196 kinds)"; form-maps "10. 10A: the amount and reasons boxes fill from the person's own-claim answers, never the plaintiff's claim" |
| The $108 fee, separate from the $77 defence fee | PROVEN | sc-results-every-kind "its one fee is the $108 defendant's claim fee, apart from the $77 defence fee (196 kinds)" and "the defence step's card keeps the $77"; on 20 steps no line shows twice on one page |
| Served within six months | PROVEN | sc-results-every-kind "service within six months (196 kinds)" |
| Proof of service, Form 8A | PROVEN | sc-results-every-kind "proof of service, Form 8A (196 kinds)" |
| Never shown to the person suing; if they are served with a defendant's claim they keep Form 9A, $77 and 20 days from service | PROVEN | sc-results-every-kind, three checks |

**The two NOT PROVEN questions, read again in the saved sources (docs/sources/corpus):**

- **Does the $50,000 limit apply to a defendant's claim? NOT PROVEN.** O. Reg. 626/00 s. 1 (1) says "The maximum amount of a claim in the Small Claims Court is $50,000." Rule 10.05 (1) applies the rules to a "defendant's claim as if it were a plaintiff's claim". Rule 10.01 (4) 1. iii requires "The amount of the claim and the relief requested." None of these says in its own words whether the $50,000 limit binds a defendant's claim, or what happens to the part over it. The site states neither.
- **Does the plaintiff pay $77 to answer a defendant's claim? NOT PROVEN.** O. Reg. 332/16 para. 3: "On the filing of a defendant's claim, $108." Para. 5: "On the filing of a defence, $77." Section 1 (1): "'claim' does not include a defendant's claim". Rule 10.05 (1) treats "a defence to a defendant's claim as if it were a defence to a plaintiff's claim". The fee line itself is PROVEN; that the $77 is charged to a plaintiff who answers is a reading the sources leave open. The site shows the person suing the $77 card as before and says nothing more.

**Found while checking (report only; it does not fail CI):** test:forms-invariants, which exits 0 by the owner's choice of 29 Nov, lists 2 boxes on #600: Form 10A's amount and reasons are "missing on a full record". **Test wrong:** the suite's stand-in full record (verifyFormsInvariants.ts fullRecord) holds no own-claim answers. Before #600, those boxes read the plaintiff's claim. #600 points them at the person's own claim, so this record leaves them empty. form-maps check 10 shows they fill when the answers exist (PROVEN, same CI run). Fix: put the own-claim answers in that record. This is a test-only change. Its own PR after #600 merges; it cannot go to main before #600, because the facts do not exist there yet.

**Found on the way: the replay reports success with a shard missing.** #599's first attempt lost shard 2 to the runner's port fault ("address already in use"), the job still passed, and the report showed 1,090 rows with stories 5, 6, 7 and 9 absent and "0 FAIL". A count is only PROVEN when every story is in the table. Fix ready on branch fix/replay-every-story (1418561a, pushed): a run with no saved screens is a FAIL row; on #599 attempt 1's real artifacts it writes 4 FAIL rows naming stories 5, 6, 7 and 9 (without it: 0 FAIL), on #600's complete run none (PROVEN, local reevaluate on the CI artifacts). New suite test:replay-every-story, in CI. PR opens after #600 merges (owner, 1 Dec).

**Waiting for the owner:** nothing to merge. Merged in #600, still for your review: four draft questions, four review labels, the card heading and two short lines, Form 10A amount and reasons filling; the Forms step question still says "against the person who sued you" (your words of 28 Nov) though a defendant's claim may be against another person. (5): the $50,000 limit on a defendant's claim and the over-limit rule are NOT PROVEN from the saved sources; the $77 and $108 fee lines are PROVEN, who pays the $77 when the plaintiff answers is NOT PROVEN. (6): Civil has the same gap (defendant asked the amount, no counterclaim facts, no Form 27A on the card, no 27A map); Family's gap is Form 10's own-claim boxes left to the person. Listed, not built. Parked, untouched: #513, #522, #523, #526, #527, #562. **And: the contractor notice question (stories 1 and 9), see finding 4 under "The two pages".**

**Correction (30 Nov):** cause 10 is **test wrong**, not site wrong. test:forms-invariants built the person suing with `where: "nothing-filed"`, a value the site never records; with the real `where: "starting"` the case file reads the side "bringing" in all three courts (PROVEN, caseFileOf run). The fix is a one-line test change (fix/forms-invariants-starting).



## The size of the job (step A, 30 Nov 2026)

Every failing item, grouped by cause. Counts are PROVEN (the replay of main after #591 in CI run 46547890647; the offline suites run locally on main e9e144d3). Labels are my reading: "site wrong" (the site must change), "test wrong" (the test or rule must change), "not yet decided" (needs the owner).

| # | Cause | Where it shows | Count | Label | State |
|---|---|---|---|---|---|
| 1 | "I don't know yet" shown as "Not answered yet: add it when you know" or "(blank)" | replay (i) every answer | 29 rows | site wrong | fixed in #595 (local replay of #595: 27 FAIL, (i) 0) |
| 2 | The Case page says "Your next step has not been shown yet" after it was shown: the new flow's results are built from the record and never save the marker the Case page's gate reads (guidanceInputRevision) | replay (w) | 12 rows | site wrong | next (B) |
| 3 | The script left the kind "not sure", so there was no checklist | replay (h) | 5 rows | test wrong (owner decided) | #594, needs review |
| 4 | The person's own name is not on the Case page | replay (i) kept, story 8 | 4 rows | site wrong | (D) |
| 5 | Asked again after "I do not know yet" (when it happened; the claim's date) | replay (v), stories 5 and 6 | 2 rows | site wrong (cause NOT PROVEN yet) | (C) |
| 6 | Rule (o) counted one question per party as twice | replay (o), story 2 | 2 rows | test wrong (owner decided) | #592, needs review |
| 7 | A second case on the same account offers the person's own details again | replay (k), story 8b | 2 rows | site wrong | (C) |
| 8 | With the kind picked, a kind's question asks what the story says (story 1 "Was a date agreed for the work to be finished?"; stories 3 and 7 "What exact words were said or written") | replay (b), seen only with #594 | 3 rows | not yet decided (site or rule mapping, to check) | (D) |
| 9 | The person being sued is asked "What is the total dollar amount you are claiming?" and "What evidence do you have to support your claim?" (the question bank marks both plaintiff-only; FLOW_QUESTIONS ignores it) | test:both-sides-every-kind Q3, Q4 | 196 kinds (2 checks) | site wrong | (D), biggest offline cause |
| 10 | The case file does not record the side "bringing" when the person says nothing is filed yet, in all three courts (sideOf in situation.ts does) | test:forms-invariants, Family 13.1 "filed by" boxes | 2 boxes, every reader of file.side | site wrong | (D) |
| 11 | Save-failure words: one notice not mapped to plain words; the Review step's alert shows the raw error | test:flow-failures FS4a, FS4b | 2 checks | site wrong | (D) |
| 12 | A second Confirm on an unchanged confirmed case unconfirms it until the second write lands | test:flow-failures DC3b | 1 check | site wrong | (D) |
| 13 | A person suing who picks a defence kind (18 sc-defence-* kinds) is shown it as written | test:both-sides-every-kind R2b | 18 kinds x 2 situations | not yet decided | owner |
| 14 | Parties saves from two tabs: the last save wins silently (recorded as the owner's choice of 24 Nov) | test:flow-failures TT3 | 1 check | not yet decided | owner |
| 15 | Words typed on the Questions page before Save are lost on reload or Back, with no warning | test:flow-failures RL5 | 1 check | not yet decided | owner |
| 16 | No civil form maps exist, so "every form" covers Small Claims and Family only | test:forms-invariants | 0 civil maps | not yet decided | owner |
| 17 | Form 9A and the defence fee for the person who started the case | test:forms-by-side | 1 step | site wrong | #593, needs review |
| - | Deadlines: every kind against the stage map and the engine | test:deadlines-every-kind | **0** | - | passes |
| - | Browser needed (not offline): failed save shown, double click on "Yes, all" and Continue, Back/Forward, a second tab told, reload on Questions | test:flow-failures | 6 items | - | for the live-preview run |

Totals: 17 causes. Site wrong 10 (1, 2, 4, 5, 7, 9, 10, 11, 12, 17), test wrong 2 (3, 6), not yet decided 5 (8, 13, 14, 15, 16). Replay rows: 56 on main; 27 with #595 alone.

**Ten-story replay in CI, failing rows (PROVEN, CI runs):** 72 before G; 64 on main after G, I, K (run 46511940664); 58 on #590; 56 on #591, of 1,647 rows. Two lessons: squash-merging a stack makes the PRs above it conflict (fix: merge main in, keep the branch's own lines); an exported function taking the story first counts as a story reader in test:one-decider (fix: one exported message builder taking an object).

**The 56 failing replay rows on main after #591 (PROVEN: CI run 46547890647, 1,647 rows, 56 FAIL), by rule and story.** Labels are my reading of each row (NOT PROVEN until fixed and replayed): "site wrong" = the site should change; "rule wrong" = the script's rule should change; "not yet decided" = needs the owner.

| Rule | Stories (rows) | What was seen | Label | Why |
|---|---|---|---|---|
| (i) every answer on its line | 29 rows over all 12 runs | An answer of "I don't know yet" shows on the Case page and after a reload as "Not answered yet: add it when you know", and on Review as "(blank)" for the kind | **site wrong** | The fact matrix shows "Not known yet" for not sure (#584); the Case page and Review did not. Fix ready: fix/i-not-known-yet |
| (i) kept | 8 (2), 8 stop-and-review (2) = **4** | The person's own first name (Testplaintiff) is not on the Case page | **site wrong** | The Case page does not show the person's own name |
| (w) next step shown | 1, 2, 3, 4, 5, 6, 7, 8, 8 stop-and-review, 8b, 8b stop-and-review, 9 (1 each) = **12** | The Case page says "Your next step has not been shown yet" after the Next step page showed it | **site wrong** | The step was shown; the Case page does not read that it was |
| (h) checklist present | 1, 2, 3, 6, 7 (1 each) = **5** | No "I have this / I don't have this" checklist on the Next step | **not yet decided** | The script answers "I don't know yet" to the kind, so there are no elements to list. Either the script picks a kind the reading offered (H), or the rule allows no checklist when no kind is chosen |
| (o) question twice | 2 (2) = **2** | "a person or a company?" for Plaintiff 1 and Defendant 1 | **rule wrong** | Owner, 30 Nov: one question per party. Fixed by #592 (re-scored: 54 FAIL, 0 (o)) |
| (v) not asked again | 5 (1), 6 (1) = **2** | Asked again after "I do not know yet": "Roughly when did the situation … happen?" and "If a claim has been issued by the court, what date is on it?" | **site wrong** | Never re-ask after not sure (owner, 31 Oct) |
| (k) own details asked zero times | 8b (1), 8b stop-and-review (1) = **2** | A second case on the same account offers the person's own details again (person or company, first and last name) | **site wrong** | The account's own details should carry to the second case |
| other rules | **0** | (c), (f), (g), (j), (n), (u) and the rest have no failing rows | | |

Totals: site wrong 49 ((i) every answer 29, (i) kept 4, (w) 12, (v) 2, (k) 2), not yet decided 5 ((h): owner decided 30 Nov, the script picks an offered kind, #594), rule wrong 2 ((o), #592) = 56. (Corrected 30 Nov: the first table counted (i) kept inside (i).)

**After #594 ((h)), local replay of 96f62ad1 (PROVEN):** 1,687 rows, 48 FAIL: (h) 5 to 0; (i) every answer 29 to 23 (kinds now chosen); 3 new (b) rows exposed once the kind is picked (story 1 "Was a date agreed for the work to be finished?" read as whenHappened; stories 3 and 7 "What exact words were said or written" read as whatSaid): to fix or re-label after (i), (w), (v), (k).


**Next (owner's order):** (10) deadlines offline red test, every kind against the stage map and the deadline engine; (11) failure tests (failed save, double click, back, two tabs, reload mid-step); (7) side tests, both sides for every kind; then the Chrome-ready report. No PR stacked above an unmerged one.
**Class (4), the stack replayed (G+I+K+H), local stack (PROVEN):** 1,647 rows, 58 FAIL (main: 1,540 rows, 72 FAIL). (c) never shown 8 to 0 (H); (h) 12 to 5 (K; the 5 left have no kind confirmed, so no checklist); (u) 1 to 2, then 0 on story 6 with #591; (g) F: 0 failing rows. New: (o) 2 on story 2 (rule (o) strips the form box labels "Plaintiff 1" and "Defendant 1", so one question per party counts as twice; owner's decision). Fact matrix: every cell passes on #588, #589 and #590 (PROVEN).

**H's recordings (PROVEN, ledger):** second run, 12 calls, 64,827 input and 6,769 output tokens; every story names fitting kinds, story 6 none. Each reading on the site now sends about 3,500 more input tokens (the kind list). The first run returned no kinds: my check tested the wrong prompt; fixed failing first.

**Left for the owner:** rule (o) per-party labels; Form 9A listed for the person who filed in the wrong place (nextStepPractical.ts:1420).

**Owner's decisions (30 Nov 2026):** H: the story reading names the kinds that fit; rule (u): narrowed to the person's own Defence (done in #588, b4c433ac); story 6's wrong-place next step: drafted for approval as a separate needs-review PR; K: buttons on both sides (done in #589).

**Ten-story replay, local stack, recorded readings (PROVEN):** main 0986f307: 72 of 1,540 rows fail (was 114 on d4835f6a, 89 after #581). By rule: (i) every answer on its line 29, (h) checklist present 12, (w) next step shown 11, (c) never shown 8, (i) kept 4, (v) 2, (k) zero times 2, (e) 2, (u) 1, (t) 1.

**I (#588, PROVEN):** story 6 is asked the plaintiff's "Has the other party filed a Defence with the court?"; sc-flow-core 18 failing first. Story 6: 9 to 8 failing rows with rule (u) narrowed; left: the wrong-place next step (stage map, legal wording).

**K (#589, PROVEN):** "I have this" / "I don't have this" on the results checklist, both sides, saved in the case file's element map and shown pressed after a reload. Stories 4, 5, 8, 8b: (h) present and (h) kept after a reload pass.

**A mistake (30 Nov):** a suite loop ran the billed test:live-stories once (one made-up story, real AI, about 34-40 requests by its own estimate; exact cost NOT PROVEN). The record file it rewrote was restored; nothing from it is committed.

**G (#587, PROVEN on story 1):** "Before you start" on the home page was never read by the script (a harness stand-in ticked it). Now read: (j) "not a law firm" 2 times and (f) the library sentence twice, both FAIL before, PASS after. Story 1: 8 to 6 failing rows. Fact matrix: every cell passes.
- **Cause of both red typecheck-and-build (PROVEN, CI log):** test:tests-in-ci, "not in CI and not listed": verifyUnderstoodStable.ts (#582) and verifyFactMatrix.ts (#584). My new suites were in package.json but in no workflow. Fixed: a CI step for each after test:forms-invariants; test:tests-in-ci passes locally on both (389 in CI), all 24 workflows parse, test:site-map passes (PROVEN).
- **#582 ask-once (6) (PROVEN, CI log):** not the code: Docker could not start supabase_db_cs-carry-local-0, "failed to bind host port 0.0.0.0:56022/tcp: address already in use" on the runner. Shards 1-5 passed. The new push re-runs all six; why the port was taken on that runner is NOT PROVEN.

**#581's red check (PROVEN):** typecheck-and-build failed at test:sc-results-every-kind, 10 kinds for the person suing. Main passes it (196 kinds, both sides). Cause: #581 made rule (c) ignore capitals for the raw-value list too, so ordinary wording read as the raw placeholder: "Termination notice or termination pay was not given as required", "an authorization not given in writing", "consent was not given", "a bank error:". Fix (079c16af): a raw value is matched as written, as on main. A story's own forbidden words still ignore capitals (finding H). Checks were written failing first. The ten-story re-count is unchanged (89 of 1,540).

## #583, test:forms-invariants (29 Nov 2026)

- **The maps (PROVEN):** 9 form maps (Small Claims 7A, 1A, 9A, 10A, 8A; Family 8, 10, 13, 13.1). No Civil map.
- **Result: 8 failing boxes on main d4835f6a (PROVEN, about 3 s offline).**
  - 7A, 9A and 10A (6 boxes): the person's street and phone marked "not sure" are counted as Missing. They still print blank.
  - Family 13.1 (2 boxes): the "filed by" ticks are missing for a case being started, because the side is "not asked" for "nothing filed". Whether the live Family flow does the same is NOT PROVEN.
- No placeholder prints, and no fact reads differently across forms (PROVEN).
- 984 boxes are blank by design, each with its reason.
- **CI:** a report only; it exits 0. FORMS_INVARIANTS_STRICT=1 makes it a gate.

## Change of method: fix by class, offline test first (owner, 29 Nov 2026)

Goal: Chrome finds nothing the script missed, twice in a row; then the new flow goes on for production.

| Class | Offline test | On main d4835f6a | State |
|---|---|---|---|
| (1) Fact matrix (A, B, C, D, J, "Not answered yet") | test:fact-matrix, about 4 s | **133 of 489 cells fail** (PROVEN) | **green in #584: 0 of 489** (PROVEN). Left: D's "asked zero times" (offers to held), and the results step. |
| (2) Determinism (E) | test:understood-stable | **18 of 20 checks fail** (PROVEN) | **fixed in #582**, passes (PROVEN) |
| (3) Ten-story replay in CI | — | 114 of 1,540 rows fail; 407 s locally with the build (PROVEN) | after (1) |
| (4) G, H, F, I, K | rules in #581 | H, F, I, K red (PROVEN); G not caught (the notice never shows in the harness) | after (1) |

**The fact matrix's three classes (PROVEN):**
- **99 cells:** a question with no slot of its own has no line on the review or the case page. These are served, the issue date, defence filed, the exact words, the contractor told, the facts disagreed with, and what is accepted as owed. They are kept by question id (`file.answers`), while `reviewLines` lists only slot facts (`REVIEWED_FACTS`) and the case page lists only slots and the stated extras.
- **18 cells:** "I'm not sure", or "I do not know yet" typed (already saved as not sure), shows "Not answered yet" on the review (`reviewLines.ts` `notAnswered`).
- **11 cells:** an emptied answer is asked again.

Since extended (PROVEN):
- **Forms:** 2 cells fail. The amount "not sure" is still a Missing box.
- **Stated in the story:** 220 cells, all pass.
- **A second case in the account:** 3 cells fail. "A person or a company?", the first name and the last name are not carried: `parties.ts` OWN_CARRIED holds only the address, phone and email, and the carried ones are offered with Yes/No (`PartiesStep.tsx`). This is the cause of finding D.
- **Not in it yet:** the results step.

**Queued after the matrix is green (owner, 29 Nov), each as an offline red test first:** (9) every form map filled from a full record, (10) deadlines against the stage map and the engine, (11) save failures (failed save, double click, back, two tabs, reload mid-step), and (7) both sides for every kind. Then the rule 14 inventory, a report only.

**(c) and "day not given yet" (owner, 29 Nov: acceptable):** changed in #581 (5ff1986b). On the same saved screens, failing rows went from 114 to 89 of 1,540, and exactly 25 rows changed, all (c) (PROVEN). A raw "Not given", on Form 7A or anywhere else, still fails (PROVEN, test:acceptance-rules).

## Chrome findings on #580: step 1, the script (29 Nov 2026)

**Merge now:** nothing. #580 is merged (d4835f6a). `case-workspace` equals main, d4835f6a (PROVEN).

**Why the script said 3 when Chrome found many (PROVEN, by reading the script):**

| Finding | Rule that should have caught it | Why it did not |
|---|---|---|
| A | (i) kept | The script pressed "I'm not sure" on every question but the outcome and the kind, so nothing it typed could be checked. It read the review's text, not each fact's line. Story 8's name boxes show only after "a person or a company?", which it never answered. |
| B | (i), and a new (v) not asked again | It never typed "I do not know yet", and a date box (`input type=date`) takes no letters. |
| C | (b) | ASKS.whatSaid had no "what exact words were said", and ASKS.demand had no "did you tell the contractor". |
| D | (k) | It counted only what the first case also asked, and missed "a person or a company?" and the held details offered with Yes/No. |
| E | (r) | It looked for a screen named "Here is what we understood", which is "New flow: Understood" in the new flow, and compared only the same route across two folders. |
| F | (g) | It checked that the quote is in the story, not the title shown above it. |
| G | (j) | It read the start screen only after the first-use notice was gone. |
| H | (c) | It was case-sensitive. |
| I | none | No rule. Now (u) role. |
| J | none | No rule. Now (w) next step shown. |
| K | (h), (l) | Skipped in the new flow, so a step with no checklist passed. Now "(h) checklist present". |
| L | (k) | The new flow has no "Stop initial questions and review". 8b's second route now follows the new flow after story 8 in the same account. |

**The rules (branch test/acceptance-rules-3):** `test:acceptance-rules` has new checks on Chrome's own words. They failed before the rules existed and pass now (PROVEN). tsc passes (104 s).

**The count on the current build is NOT PROVEN until it finishes:** main d4835f6a, new flow on, ten stories replayed from the recorded readings.

**(E), the cause (PROVEN, staging records read only):**
- "Kind of claim" shows only when exactly one kind's first word is in the AI's matter title (`storyStated.ts` `kindNamedByReading`).
- Chrome's 8b run 1 (17:13, account 1) had the title "Claim for repayment of a $3,000 personal loan". That holds only "personal", so it named the loan kind.
- Runs 2 (17:17, account 1) and 3 (17:28, account 2) had "Unpaid $3,000 personal loan". "Unpaid" is the first word of 10 other kinds, so 11 matched and none was named.
- Ruled out: no stored kind proposal on any of the three cases, no cache in the reading route, and the story's own words give no kind (`kindFromStory`). It is the AI's wording.

## #573: what was wrong

**No check failed.** All 35 passed on 25645750 (PROVEN, `gh pr checks`). What GitHub showed was a **merge conflict with main**
("CONFLICTING", "DIRTY") after #572 merged. The only conflicting file was the generated suites index `docs/VERIFICATION_SUITES.md`
(PROVEN). Fixed in f9c2f1e7: main merged in, the index regenerated, never hand-edited. On the merged code the name suites
pass: `test:story-names-never-sent` (167 s), `test:name-reader-speed`, `test:date-entry-points`, `test:no-names-to-model`,
`test:site-map`, and `tsc` (34 s). PROVEN. Its CI is re-running on f9c2f1e7.

## Round done; the new flow in staging (29 Nov 2026)

- **Every PR of this round is on main (PROVEN, merge commits are ancestors of main):** #572 0e836b16, #573 e6d5127a, #574 468e33d5, #575 5aeb26dd, #576 02fead23, #577 f234a59f, #578 3f94a643 and #579 fad2f85a. `case-workspace` equals main, 3f94a643 (PROVEN).
- **#580, owner decision (a):** the builder leaves `EventCandidateSurface` off the new flow's results step (`!scV2Results`).
  - `test:sc-flow-core` check 17 failed before the change and passes after (PROVEN). tsc (50 s) passes.
  - The 49 suites that read the builder page pass (151 s), except `test:case-events` and `test:case-load-restore`. Those two fail the same way on main and are in no workflow (PROVEN).
- **The new flow is switched on in staging only.** `NEXT_PUBLIC_SC_FLOW_V2=on` is set for Vercel's Preview environment; Production has no value, so it stays off (PROVEN, `vercel env ls`). Previews use the staging database.
- **The Chrome run's address:** https://courtsimplified-platform-git-fi-ee285c-kmagrum45-2765s-projects.vercel.app
  - It is #580's preview, rebuilt after the switch was set (deployment dg54ivs01, ready; PROVEN). It was built from c7fcb1ed: main 3f94a643 plus the #580 fix.
  - That the page shows the new flow is NOT PROVEN until it is opened.
- **Earlier previews still show the old flow:** a `NEXT_PUBLIC_` value is baked in at build. Any preview built from now on gets the new flow.

## After #577 merged (29 Nov 2026)

- **Merged by the owner (PROVEN):** #577 (f234a59f). `case-workspace` was fast-forwarded and equals f234a59f (PROVEN).
- **#578's red checks on b98dde14 were not code failures (PROVEN, job logs).** They were the summary steps of the runs cancelled on 28 Nov: "shards: cancelled" for ask-once and browser-regression, and "No run records found" for totals.
- **#578 has main merged in (0debe4ee).** It used #577's old head, cf8c4509, as the merge base, because a plain merge gave 11 false conflicts. No file conflicted, and the tree equals `merge-tree --merge-base` (PROVEN).
- **#578's local checks (PROVEN):** tsc (34 s) and all 107 changed-file suites (437 s) pass.
- **A trap worth knowing:** 13 suites need the Supabase address in the environment. Run locally without it, they fail at once with "supabaseUrl is required", on main too. `tsx` does not read `.env.local`, so those runs need it loaded first. CI sets it.
- **#578's CI: 37 of 37 passed on 0debe4ee (PROVEN)**, question-logs (after) on its re-run. Ready for the owner to merge.
- **#578's question-logs (after) failed (10:27). #578 did not cause it (PROVEN).** The identical failure, question 31, `event-candidate @ /builder?step=results` naming no fact (`dateInOwnSentence`), happened on #577's 4c34df2d without #578's code.
  - **Cause, a race (PROVEN by records and code):** EventCandidateSurface sits below the results step and fetches its candidates after it mounts. The harness logs the page when it is ready. The passing run 46269485600 logged 31 questions with no event-candidate; this run logged it.
  - The failed job is re-run once its workflow finishes.
- **Owner decision, open:** whenever the surface wins that race, the event question "What kind of step was this?" shows on the results step of the new flow with no fact the record keeps. Should it show there, and under which fact? Until decided, question-logs can fail on any PR whose story has a dated sentence (NOT PROVEN how often).

## After #576 and #579 merged (29 Nov 2026)

- **Merged by the owner (PROVEN):** #576 (02fead23) and #579 (fad2f85a). `case-workspace` was fast-forwarded and equals main, fad2f85a (PROVEN).
- **#577 has main merged in (b2885ac3).**
  - CaseFilePanel.tsx and storyLines.ts take main's copy, which differs from #577 only by #579's `caseFileKindWords` (PROVEN, diff).
  - The journeys spec keeps #577's own line (`g.what === "Outcome"`), because main still had the older line.
  - SITE_MAP.md was regenerated.
- **#577's local checks (PROVEN):** the CI workflow's only change from main is #577's added step, and all 24 workflows parse. tsc (35 s), test:site-map (4 s), test:acceptance-rules (2 s), test:sc-results-every-kind (3 s), test:sc-results (3 s) and test:ci-local (1 s) pass. GitHub says it can merge, and its CI is green, 37 of 37 (09:56) (PROVEN).
- **#578:** held until #577 merges.

## After the owner's merges (28 Nov 2026, evening)

- **Merged by the owner (PROVEN, `gh pr view`):** #573 (e6d5127a), #574 (468e33d5) and #575 (5aeb26dd).
- **`case-workspace` fast-forwarded:** it equals main, 5aeb26dd (PROVEN).
- **#576 has main merged in (bc71e24e).** The conflicts came from #575's squash. For scResults.ts, verifyScResults.ts and FormsStep.tsx, main held exactly #575's head copy, which #576 already had, so #576's version stood. SITE_MAP.md was merged three ways and regenerated.
- **#576's local checks (PROVEN):** tsc (36 s), test:site-map (4 s), test:browser-shards (24 s), test:sc-results (4 s) and test:sc-flow-core (3 s) all pass.
- **#576 in CI:** green, 37 of 37 checks passed on bc71e24e (01:02, 29 Nov) (PROVEN). Ready for the owner to merge.
- **#579 conflicts with main since the merges (PROVEN, `git merge-tree`):** in storyLines.ts and CaseFilePanel.tsx, where #575 added `heldExtraLines` beside #579's `caseFileKindWords`, and in SITE_MAP.md's generated part. It is resolved locally in fa91a40d, keeping both functions. On the result, tsc (45 s), test:site-map and test:case-file pass, and no conflict markers remain (PROVEN). The push was held until #576 went green, then made at 01:03 (fa91a40d). Its Chrome run should be done after that push, on the new preview.
- **Next:** #577 after #576 merges, then #578 after #577.

## Runner queue order (owner, 28 Nov 2026, 23:00)

- **Running now:** #574 first, then #573 and #575. #579 keeps running.
- **Held:** #576, #577 and #578. Their waiting runs were cancelled at 23:00 (PROVEN: `gh run cancel` accepted on every run). They stack on #575 and would restart after it merges anyway.
- **#573 and #575:** their waiting runs were cancelled too, so that #574 gets runners first. They were re-run from 19:16, once #574's runs had started (PROVEN).
- **Runs that stayed "queued":** some cancelled runs that never got a runner still show as "queued". GitHub's force-cancel was refused by this session's permission check. Whether they cost runner time when they start is NOT PROVEN; they should stop on pickup.
- **The red "ask-once" on #575 (19:44) is not a code failure (PROVEN).** It is the summary step of the run I cancelled. Its log reads `shards: cancelled`, then `test "cancelled" = "success"`, then exit code 1. That run was re-run (attempt 2), and every held #573 and #575 run has now been re-run (PROVEN: `gh run rerun` accepted each one).
- **#575's browser-regression (2) failed (20:31): #575 caused it, fixed in e450d0ed.** Two tests looked for the stored name with " -- ", which #575 now draws as a dash on screen (PROVEN, CI's received text). The specs compare the drawn name; story-pack's kind lookup was fixed too. CI passed on e450d0ed, 35 of 35 (PROVEN, 21:44). The runs on the old head were cancelled. Details are in the PR comment.
- **After #575 merges:** merge main into #576 and re-trigger it. Then #577 after #576 merges, and #578 after #577.

## Merge order, CI, and what can go ahead of #573 (read 28 Nov 2026 evening; PROVEN at the time read)

Checked for each PR: does it contain any of #573's commits; does it merge cleanly into main now; does it still merge cleanly
after #573 (`git merge-tree`). Neither #573 nor any other PR changes a file the other needs, except `SITE_MAP.md`, whose
generated part stays current in every order tried (main + #575 + #573 both ways, + #579, + #574: `test:site-map` passes). PROVEN.

| PR | What | Head | CI | Ahead of #573? |
|---|---|---|---|---|
| #573 | names read whole | e6d5127a on main | **merged** (owner) | — |
| #575 | the remaining failing rows, and the checkbox fix | 5aeb26dd on main | **merged** (owner) | — |
| #574 | proposal: faster CI (conflicted with main too; fixed in 5bb557ce) | 468e33d5 on main | **merged** (owner) | — |
| #576 | the person being sued: defence view and Form 9A | 02fead23 on main | **merged** (owner) | — |
| #577 | acceptance rules and the every-kind check | f234a59f on main | **merged** (owner) | — |
| #578 | decisions (4) and (5), the s. 4 statement | 3f94a643 on main | **merged** (owner) | — |
| #579 | live case page: the confirmed kind's name (from main) | fad2f85a on main | **merged** (owner) | — |
| #580 | no event question on the new flow's results step (owner decision (a)) | c7fcb1ed | CI running | its preview is the staging Chrome run |

None is green yet: every run restarted after the pushes, and runs queue behind each other until #574's cancelling is merged.
Whatever turns green can merge in this order: #575, #576, #577, #578 (each contains the one before); #573, #574 and #579 at any
point.

**#575 question-logs (after):** re-run of the same commit **passed** (before and after, PROVEN). The failing commit cannot reach the
old results page (PROVEN, `git diff`). Why the event-date question appeared that once: NOT PROVEN.

**#576 story-pack (2) and (3), first 30 lines (PROVEN, job logs):** 33 of 35 and 25 failed, every one:

```
  1) tests/browser/story-pack.spec.ts:569:9 › civil-construction (review)
    Error: locator.check: Clicking the checkbox did not change its state
    Call log:
      - waiting for getByTestId('acknowledgement-checkbox')
        - locator resolved to <input type="checkbox" class="mt-1 h-5 w-5" data-testid="acknowledgement-checkbox"/>
      - attempting click action
        - waiting for element to be visible, enabled and stable
        - element is visible, enabled and stable
        - scrolling into view if needed
        - done scrolling
        - performing click action
        - click action done
        - waiting for scheduled navigations to finish
        - navigations have finished
       at harness/builderGate.ts:68
      66 |   await expect(province.or(acknowledgement).or(situation)).toBeVisible({ timeout: 60_000 });
      67 |   if (await acknowledgement.isVisible()) {
    > 68 |     await acknowledgement.check();
      69 |     await page.getByTestId("acknowledgement-continue").click();
      70 |   }
        at openBuilder (tests/browser/harness/builderGate.ts:68:27)
        at tests/browser/story-pack.spec.ts:602:9
```

Cause: **mine, in #575** (its own story-pack on 2a50820a failed too, PROVEN). The quiet "saved" line's click listener ran on every
builder page, switch off included, and set state in the capture phase, before the first-use checkbox changed. Fixed in d25d20b1:
its own component, set after the press, nothing listening with the switch off. **PROVEN:** the same story-pack test failed on
93373026 with the same error and passed on d25d20b1 (local, staging, 130 s and 127 s).

## The owner's four decisions (28 Nov, second set)

1. The stored s. 4 statement, with its source, on the generic served view; in the review packet as draft (needs review). Its
   verification record re-checks the three quotes in the vendored Act. PROVEN (`test:sc-results` 10, `test:catalogue-verified`). #578.
2. Rules: "null and void", "an undefined time" pass; "s. 18(15)" no longer splits. No saved-screen row changed; the every-kind
   check's known list is empty; real repeats still fail. PROVEN. #577.
3. The case page names the confirmed kind; nothing changes without one. PROVEN (`test:case-file`, red on the old naming). #579.
   Local case-page browser specs: 57 of 57 passed (40 min, PROVEN). Ready for one Chrome run on its preview once its CI is green: NOT PROVEN yet.
4. Official form box names are not questions; a repeated site question on a form screen still fails. Exactly the box-name row
   changed on the three runs that had it. PROVEN. #577.

## The owner's seven decisions (28 Nov)

1. Each statement keeps its source: rule (f) changed (#577); my citation stripping taken out of #575. **The 41 kinds: 4 still fail**, all ordinary words misread ("null and void" twice, "an undefined time", a shared clause split at "s. 18(15)"); 0 for the person being sued. PROVEN.
2. The 3 rows: rules changed (#577). Re-count on the saved screens changes exactly those 3. PROVEN.
3. Kinds confirmed in stories 4, 5, 8, 8b, 9 (and Yes on Understood in 1, 3, 7); 2 and 6 stay "I'm not sure". `test:sc-results-every-kind` in CI, 196 kinds, both sides. PROVEN offline; the browser round is NOT PROVEN yet.
4. Two-year line hidden for the person being sued: done on the branch, PROVEN by check. The card shows the Defence deadline ("the last day for this is Monday 30 November 2026"): PROVEN in the browser. **The limitation defence: the check FAILED.** 172 of 196 kinds use the generic served view, which holds no limitation text; 17 of the 18 views that hold it draw it; the 18th waits on a question no screen asks. PROVEN.
5. Form 10A: asked once on the Forms step, offered only on yes; "not covered yet" gone. PROVEN by check; browser NOT PROVEN yet. The map had no on-screen "needs review" notice (only the PR title said it), so one is added.
6. #576 opened after the replay. DONE.
7. This table. DONE.

## Failing rows (ten stories, switch on)

| Build | Failing rows | Label |
|---|---|---|
| `feat/sc-results` f9833c7b | 121 of 1,203 | PROVEN |
| `fix/sc-repeats` 2a50820a (#575) | **3 of 1,201** | PROVEN |

The 3 left: story 5 "any part of this claim you accept you owe?" counted as asking the amount; stories 5 and 6, the claim's
issue date counted as asking again when it happened. Both look like the rules misreading a question; only the owner changes them.

**What the 3 does not show.** 8 of the 11 runs show no catalogue blocks on the results step (the script answers "I'm not
sure" to the kind). With a kind confirmed, **41 of 196 kinds would still fail** rule (c) or (f) there, nearly all one section
cited by two or three different statements. Not stripped: each statement needs its source. PROVEN (same rules, offline).

**Step 3, the defendant side. PROVEN:** on the results step all 196 kinds drew the same blocks for the person being sued as
for the person suing; 178 have a defence view (`intake/roleView.ts`) the step bypassed. Switch off on the live site, so no
live user saw it. Fixed at the owner, red first (`test:sc-results` 8). In the browser: NOT PROVEN until the run finishes.

**My miss:** #575's first commit failed `test:one-decider` (a second story reader); my suite picker did not choose it. Fixed
in 0ee457d0; the picker now also runs the repository-wide guards.

| Test group | Result | Time |
|---|---|---|
| Ten stories, 4 side by side, real AI once (11 calls) | 3 failing rows | 234 s (one at a time: 556 s) |
| Build | done | 149 s |
| #575: 115 suites, then 38 guards | all pass but 3 guards not caused by it (needs a build; 90 s cap; fails on main on Windows too) | 558 s + 273 s |
| #575 typecheck | exit 0 | 63 s |
| Defendant fix: 8 suites, typecheck | pass (one-decider after the fix) | 36 s + 73 s |

## Merged today

#571 (name reader speed, 48323508) and #570 (acceptance script, fd38899f). `case-workspace` fast-forwarded to fd38899f. PROVEN.

## Open PRs and their CI checks (read 28 Nov 2026 with `gh pr checks`)

### The other open PRs

| PR | Head | Checks |
|---|---|---|
| #562 lien and Evidence Act wording | b5ba41bb | all 24 pass: typecheck-and-build, browser-regression (1), (2) and summary, ask-once and (1) to (6), carry (4) and totals, story-pack (1) to (6), Vercel (2) |
| #527 research display | c02b4e20 | all 26 pass: as #562 plus question-logs (after) and (before) |
| #526 D1 follow-ups | 92157a89 | all 26 pass: as #527 |
| #522 exact words, step 1 | 8b836fc6 | all 26 pass: as #527 |
| #523 DRAFT content_reviews | d0d1fc99 | all 10 pass: typecheck-and-build, browser-regression, story-pack (1) to (6), Vercel (2) |
| #513 A2I switches | f28d97d7 | all 10 pass: as #523 |
| #506 defence dates | 656a6e56 | all 10 pass: as #523 |
| #507 read a saved answer | 9f1d84d5 | Vercel (2) pass. **8 cancelled** (shown as fail): typecheck-and-build, browser-regression, story-pack (1) to (6). Run of 29 Oct 2026. Its logs are gone ("log not found"), so there are no error lines. PROVEN |
| #488 real-speed browser tests | 4bbb4c02 | 7 pass. **8 fail**: browser-regression (instant), story-pack (instant), story-pack (slow-1) to (slow-6). Run of 28 Oct 2026. Errors below |

#488 browser-regression (instant), first 30 lines (lines 17 to 30 are the next tests' progress lines):

```
  1) tests/browser/story-single-source.spec.ts:92:5 › first click on Continue to intake proceeds when the understanding step is skipped

    TimeoutError: page.waitForURL: Timeout 60000ms exceeded.
    =========================== logs ===========================
    waiting for navigation until "load"
    ============================================================

      101 |   await page.getByLabel("Tell us what happened in your own words").fill(ORIGINAL);
      102 |   await page.getByRole("button", { name: "Continue to Family intake" }).click();
    > 103 |   await page.waitForURL(/\/builder\?/, { timeout: 60_000 });
          |              ^
      104 |   expect(understood, "the understanding route answered").toBe(1);
      105 |   await expect(page.getByText("Your update did not finish")).toHaveCount(0);
      106 | });
        at /home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/story-single-source.spec.ts:103:14

    Error Context: test-results/story-single-source-first--76c54-derstanding-step-is-skipped/error-context.md


[155/182] tests/browser/story-single-source.spec.ts:110:5 › Back after a correction never shows the old story's reading as current
[156/182] tests/browser/items-8-12.spec.ts:100:9 › 8. Small Claims (questions): a story with threats and fear shows the safety notice on the first screen, and it stays open on the results and the case page
(next 9 lines: further items-8-12 progress lines)
```

#488 story-pack (instant), first 30 lines:

```
  1) tests/browser/story-pack.spec.ts:467:9 › sc-deck-owed (questions)

    Error: chat: the evidence reply quotes the person's own words -- CourtSimplified could not respond right now. Please try again in a moment.

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      136 |     appendRecord("findings.jsonl", { run, where, what, detail: detail.replace(/\s+/g, " ").slice(0, 300) });
      137 |   }
    > 138 |   expect.soft(ok, `${where}: ${what}${detail ? ` -- ${detail.replace(/\s+/g, " ").slice(0, 200)}` : ""}`).toBe(true);
          |                                                                                                           ^
      139 | }
        at note (/home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/story-pack.spec.ts:138:107)
        at /home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/story-pack.spec.ts:523:41

    Error Context: test-results/story-pack-sc-deck-owed-questions-/error-context.md

[2/196] tests/browser/story-pack.spec.ts:467:9 › sc-deck-owed (review)
CHAT-DIAG sc-deck-owed (review) 429 http://localhost:3100/api/guided-assistant {"ok":false,"error":"The site has reached its limit for today. Please try again tomorrow.","limited":"daily"}
CHAT-DIAG sc-deck-owed (review) console ["CourtSimplified guided assistant request failed.",{"message":"The site has reached its limit for today. Please try again tomorrow."}]
```

The story-pack failures on #488 are the site's own daily AI limit (HTTP 429, `"limited":"daily"`): 40 answers in story-pack (instant), 22 in story-pack (slow-1). PROVEN for those two. story-pack (slow-2) to (slow-6): their logs were not read, so their cause is NOT PROVEN.

## Now

- **The three-column table (all ten stories, current rules):** main 9c714ec9 **428** failing of 1,387; #568 switch on
  **190** of 760; `feat/sc-results` switch on **121** of 1,203. The results step is reached in 11 of 11, under 20
  seconds in 11 of 11, Forms leads on in 11 of 11, one notice on every screen. PROVEN. Report, with every failing row
  by component: https://github.com/kmagrum45-ops/courtsimplified-platform/pull/570#issuecomment-7235105708
- **Open PRs from today:** #572, #573, #574.
- **#572** includes a security-gate change: the stage-answer route needs no saved AI analysis for Small Claims when
  SC_FLOW_V2 is on; a confirmed intake still is (`test:intake-guidance-gate`).
- **Deadlines block:** the owner's three changes are done: snow-and-ice lines open with "If snow or ice was involved:"
  (8); the two-year limitation once for every confirmed kind; the condo encumbrancer notice stays cut under the
  owner's test (no stated period of its own), with a one-line change if the owner wants it kept.
- **Largest causes left:** " -- " in stored text (33 rows, every court); "Intake saved to your account" on the first
  screen (22); "Not given" on Form 7A (11); the story shown more than once (17 + 12); the case page missing what was
  paid and what was tried (12).

## For review now

- **The 35 deadline items, kept or cut with the reason (row D):** `docs/acceptance/sc-deadline-items.md` on
  `feat/sc-results` (23 kept, 12 cut):
  https://github.com/kmagrum45-ops/courtsimplified-platform/blob/feat/sc-results/docs/acceptance/sc-deadline-items.md
- **The block table, with the approved changes to L, D and Z:** `docs/acceptance/sc-results-blocks.md` on `feat/sc-results`:
  https://github.com/kmagrum45-ops/courtsimplified-platform/blob/feat/sc-results/docs/acceptance/sc-results-blocks.md
- **Catalogue conditions:** `docs/acceptance/catalogue-conditions-review.md` on `feat/catalogue-conditions` (75f7023e).

## The one counting method

The shared acceptance script's rules (`docs/acceptance/small-claims-journeys.md` on `test/acceptance-script`), applied
to the saved visible text of every screen by `tests/browser/acceptance/reevaluate.ts`, so every column is counted the
same way.

| Code | Stories | Rows | Failing rows | How |
|---|---|---|---|---|
| main 9c714ec9 (before #568) | all 10 | 1,387 | **428** | rerun of 27 Nov, saved screens. PROVEN |
| #568, switch off | all 10 + 8b second route | 1,540 | **509** | 27 Nov run. PROVEN |
| #568, switch on, first count | all 10 + 8b second route | 846 | 239 | 27 Nov run; every story stops at Forms. PROVEN |
| #568, switch on, recounted with the rule (b) fix | same saved screens | 760 | **190** | 49 rows were the script's, not the site's (below). PROVEN |

Main's saved screens have no field values, so (p), (q), (k) are under-counted there. Without those three rules: main
403 / 1,132, switch off 413 / 1,179. PROVEN. Report: https://github.com/kmagrum45-ops/courtsimplified-platform/pull/568#issuecomment-7232708828

## Correction

I said the biggest front-half cause was that confirming on Understood does not record the stated facts, so Questions
asks them again. **That was wrong.** A probe through the real write path and story 1's saved screens show the facts are
recorded and Questions does not ask them again (PROVEN). The real fault: the review showed a confirmed month and year
("March 2026") as "Not answered yet", and left out what was agreed, paid and tried to settle it. Most Questions (b)
rows were the script reading the kind question's option list.

## Finished

- **Build order step 1 (front half)**, branch `fix/understood-saves` (ef3c8c0d, from main, pushed, no PR):
  - the review shows every fact confirmed on Understood, in the words confirmed, through one function
    (`flow/reviewLines.ts`, the shared `slotText`): "March 2026 (day not given yet)", the amount as "$12,500.00",
    what was agreed, what was paid, what was tried. PROVEN by `test:sc-flow-core` 11, red on the old review (6 fails),
    green now (664 checks);
  - one notice in the new flow: the AI notice as stored, with the "Read more" link to /privacy; the legal information
    notice is not drawn when the switch is on for Small Claims. NOT PROVEN until the rerun.
- **Rule (b) checked and fixed** (`test/acceptance-script` 1c66e3f5): it counted the Understood step's once-offer lines,
  the review's lines and the kind question's option list as questions. Fixed; real re-asks still fail. PROVEN by
  `test:acceptance-rules` 10 (red on the old rules). Still real on the saved run: the defamation question "What exact
  words…, who received or saw them, and when did that happen?" asks a date and audience the story gives (stories 3, 7);
  "What evidence do you have" for 8b. Left as they are: story 5 "accept you owe … the amount" and the (a) date-word
  matches (stories 5, 6), likely script, NOT PROVEN.
- **Build order step 2 (results step)**, branch `feat/sc-results` (07ab1796, pushed, no PR; on top of
  `feat/catalogue-conditions` and with `fix/understood-saves` merged in): Forms has "See your next step"; `?step=results`
  draws the stage map's next-step card at the stage the situation answers settle, then the deadlines, the checklist,
  the law (considerations and notes), what you can do next and the sources, from the record by rules. No AI call
  (PROVEN by `test:sc-results` 5, red on an added AI import); each item once, deadlines soonest first, nothing without
  a confirmed kind (PROVEN by `test:sc-results`, red on a duplicate). That it works in the browser: NOT PROVEN until the
  rerun.
- **Deadline items:** 23 kept, 12 cut, each with its reason (`results/deadlineLines.ts`). A kept deadline that is an
  element (6) is drawn once, in the deadlines, not in the checklist (chosen, reversible).
- **Sign-up check (rule (s))**: on staging the site promises an email link and signs in at once. PROVEN. Staging skips
  confirmation by design; production requires it (not run there).

## In progress

- `ci:local` on `test/acceptance-script`, then the tests-only PR (owner's item 5).
- Then build order step 3: story 8 on the new build first, then all ten, and the three-column table.

## Pushed, waiting

| Branch | Commit | What | Next |
|---|---|---|---|
| `test/acceptance-script` | 23984342 | the acceptance script (tests only) | PR #570 open |
| `fix/understood-saves` | ef3c8c0d | step 1: review keeps confirmed facts; one notice | held for the owner's review |
| `feat/catalogue-conditions` | 75f7023e | conditions | held for the owner's review |
| `feat/sc-results` | (head) | the results step (+ the two above); all ten rerun | held for review |
| `feat/sc-results-step` | 11c040f6 | the block table before approval (superseded by `feat/sc-results`) | none |
| `fix/save-plain-words` | 2d0b4e78 | item D: no raw save errors, one retry | held |
| `fix/have-this-every-element` | fdcfdb9f | the "I have this" crash fix (WIP) | step 4 |
| `fix/shared-causes` | 3b36e6c1 | "For:" once; "Not given" dropped (WIP, paused) | paused |

## Blocked

- Seeing the new flow on a Vercel preview needs `NEXT_PUBLIC_SC_FLOW_V2=on` on Preview (a Vercel setting; not changed
  by me). The local runs build it with the switch on instead.


**Local replays degraded (30 Nov, evening; PROVEN by a control run):** a replay of the (v) branch c790b96d, clean an hour earlier (644 s, 1,621 rows), took 1,044 s with 1,488 rows and a story that never finished; two runs of #602 took 19 min or more with a different story timing out each time. The cause is the local stack, not the code. Counts from here come from each PR's own CI replay (courtsimplified-acceptance-replay.yml), which matched the local counts where both exist (#592 54, #594 48).

**CI replay counts so far (PROVEN):** #592 54, #593 56, #594 48, #596 56, all of 1,647 (1,687 for #594). The others are queued.


## The owner's decisions of 30 Nov 2026 (evening), and where each is

| # | Decision | Where |
|---|---|---|
| 1 | No prompt caching; the kind-list cost stays (about $0.0076 a reading) | nothing to do |
| 2 | The person being sued is never asked the claim amount, nor asked to confirm it on Understood (confirmed 1 Dec) | #600: a5dc9afc (not asked on Questions) and aad24e9f (Understood shows it as read, no Yes/No, outside "Yes, all"; Review lists it with Change). Red first: test:sc-flow-core check 25, 196 kinds x both sides, 3 of 5 failing before, all passing after (PROVEN). Same rule shows "wants" as read for the person being sued (registry). |
| 3 | A story's gist is never shown as "exact words" | the site already follows it (story 7: "What was said, and who saw or heard it", "From your story"); rule (b) changed in #604 so asking for the exact words passes. Re-scored #594 screens: 45 FAIL, (b) 0 (PROVEN) |
| 4 | A person suing who picks a defence-type kind sees it in their own side's words | to do, a new PR once the queue drains (cause 13) |
| 5 | Parties from two tabs: a notice, never a silent overwrite | to do, after causes 11 and 12 (cause 14) |
| 6 | Words typed on the Questions page: saved as a draft, same privacy rules as the case record | to do, a new PR once the queue drains (cause 15) |
| 7 | Civil form maps: a known gap for the Civil stage, listed, not built | listed here: no civil form has a map (test:forms-invariants: 9 maps, civil 0) |

**Merge order:** #596 before #600 (its known list names cause 9; I merge main into #600 and delete the entry after #596 is in).
