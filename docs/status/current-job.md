# Current job: the full text of the owner's two instructions (saved verbatim, 5 Dec 2026)

> **Replaced on 9 Dec 2026** as the job and the queue by `docs/PLAN.md` "The current work" on `main`. The design rules and
> the stop conditions (S1 to S6) below still apply where `CLAUDE.md` and `docs/PLAN.md` do not say otherwise.

This file exists so that, after any context compaction or restart, the work can carry on. FIRST ACTION AFTER A RESTART: re-read
`CLAUDE.md`, `docs/PLAN.md`, `docs/BEFORE_ANY_CHANGE.md` (all on `main`), then this file and `docs/status/lane-a.md` (both on
branch `status/lane-a`: `git show origin/status/lane-a:docs/status/current-job.md`), find the step you were on, and carry on.

Part 1 is the memory job. Part 2 is the add-on that lets the work run without the owner. Where Part 1 or `CLAUDE.md` says "the
owner pushes" or "the owner merges", Part 2 wins, within its limits.

---

## PART 1: THE MEMORY JOB (verbatim)

NEW SINGLE JOB: THE CASE REMEMBERS EVERYTHING (5 Dec 2026). THIS REPLACES lane-a-runbook-stage-1.md AND EVERY OLDER PROMPT, EXCEPT: the master plan prompt's decisions and rules still stand (docs/PLAN.md, CLAUDE.md), and the old Lane A chat is retired: you now own the SIDE work as part of this job, starting from the status file on branch status/lane-a.

WHY THE CHANGE
The owner's first and main problem is memory: the site and the AI must remember every fact the person has given, at every step, so nothing is asked twice and every page and every AI answer agrees. We have spent days on documents, inventories and CI audits around it. Stop that. Do this one job, completely, before anything else. Everything else follows from it.

WHAT ALREADY EXISTS (read it first; do not rebuild it)
- The case file: src/lib/case-system/caseFile/ (caseFile.ts, caseFileOfMaster.ts, answeredElsewhere.ts, boxFollow.ts, boxView.ts, factMeanings.ts, factPlaces.ts, chatTurnFacts.ts, courtCity.ts). 54 files under app/ and src/ mention caseFileOf (a search of main by the owner's Claude; recount it).
- The AI's case context: src/lib/case-system/caseFile/aiCaseContext.ts. Its own header says it started with one fact (the kind of claim), plus the story and the side, and that "each fact converted next adds its part here, and each AI call converted next reads it here". That is exactly this job.
- AI call sites (from a search of main, to be verified by you): decision-help route, caseReviewModel, libraryChat, caseReaderModel, claimTypeAiClassifier, extractIntakeFacts, safetyPass, storyAnswerProposals, tidyWording, courtPathClassifier, courtSimplifiedBrain, checkedAnswer, explainProvision, researchQuestion, researchStory, sourcedQuestions, storyRetrieval, resolveCasePosition, understandCase, crisisMessages, decisionHelp. Only some of them read the case file or aiCaseContext. Which ones receive their facts from screens or from their callers instead is NOT PROVEN: prove it.
- The nine places lists in docs/status/places/ (side, dates, step, other party, court office, amount, kind of claim, form, fee), and the side work in #653 (one owner caseFile/side.ts), #654 (dates), #655 (step), #651 (intake boxes), from the status file on branch status/lane-a.

THE JOB, IN ONE SENTENCE
The case file holds every fact the person has given (with its source and state) and every question already asked; every page reads facts only from it; every AI call is given its case context only from it, through the one builder; and nothing is asked twice. Small Claims, Civil, Family and tenancy.

THE DESIGN (rules the finished system must follow)
1. One case file per case, loaded by case id through the one loader. It holds: the story; every fact (id, value, source: a quote from the story, the person's answer, or a document; state: stated, answered, unsure, not asked); the questions asked and how each was answered ("not sure" is a state, never a Yes); the timeline. The source field must be able to say "document" (reading uploaded documents into facts is a later phase; do not build it in this job, but do not block it).
2. One builder gives the AI its case context from the case file. No AI call builds its own context, reads a screen's state, or receives facts from a caller. Names are replaced by labels and put back by the ONE model client (openaiClient.ts), for every call made inside `withNameLabelsFor` (privacy/modelNameContext.ts, security/requestNames.ts, privacy/nameLabels.ts). Do not add name handling to the builder. Instead, prove that every AI route and every call site runs inside `withNameLabelsFor`, and count the ones that do not: that is a third counter (names not labelled: N left), checked the same way as the others.
3. Every page (Home, page 1, page 2, the case page, forms, drafts, exhibit book, chat, timeline) reads a fact only through the owner function of that fact. No page works out a fact its own way.
4. A question is asked only if the case file shows the fact unanswered and not unsure-and-already-asked. The same question never appears twice, on any page, in any story, in any court.
5. Changing a fact (the person presses Change) updates the case file and everything that depends on it (deadlines, step, form, fee), and the page says what changed.
6. The AI reads and selects; code and the library state facts of law (CLAUDE.md s. 3). Nothing here changes that.

STEP 0. HOUSEKEEPING FIRST (do these before M0; report them with the M0 report)
0.1 Result of the #657 re-run (the two failed "ask-once" jobs; the log showed a docker port collision before any test ran). Passed: record "runner port collision, flake" in docs/status/ci-audit.md. Failed again: find the cause from the log, fix on the branch, give the owner the push command. Confirm all checks green on the newest commit. Then tell the owner: merge #656 first, then #657.
0.2 Keep docs/status/ci-audit.md (written locally, not committed): commit it with the docs-only-skip PR (see "What is paused").
0.3 Read the open PRs' checks (#651, #653, #654, #655), one command each (gh pr checks <n>), and report only what you read. #651's typecheck-and-build failed: read its log and fix it on its branch. #653 and #655 both touch caseFile.ts: say which should merge first and whether the second needs a rebase.
0.4 Branches from the old chat (fix/side-one-owner, fix/dates-one-owner, fix/step-one-owner, fix/start-stage-question) are checked out in another worktree on the owner's laptop, so you cannot check them out in yours. Use `git worktree add <new folder> <branch>` in a new folder, or branch from the remote branch, and tell the owner the exact commands if any of them must be run by the owner.
0.5 Read, in this order, before any other work: CLAUDE.md, docs/PLAN.md, docs/BEFORE_ANY_CHANGE.md, docs/status/lane-a.md on branch status/lane-a (`git show origin/status/lane-a:docs/status/lane-a.md`), and docs/status/places/README.md and fact-side.md.

STEP M0. THE MEMORY MAP (read-only; write docs/status/memory-map.md; one report)
M0.1 AI CALL SITES. Search the whole tree (app, src, scripts used at runtime) for every call to the model client (openaiClient.ts and any direct OpenAI use). List every call site: file:line, what it asks, and WHERE ITS CASE FACTS COME FROM: the case file through aiCaseContext, the case file another way, a screen's state, a caller's arguments, or nothing. Paste the search commands and outputs. Count the sites that do NOT take their facts from aiCaseContext: this is the AI counter (N left). Do the same for every route under app/api. A site that genuinely needs no case facts (for example a fixed crisis message, or a safety pass that sees only the story text) is marked EXEMPT with the reason, listed in the report, and kept in an explicit allow-list file the guard reads; it is never silently left out of the count.
M0.2 FACTS TABLE. For each of the nine facts plus the story, the questions-asked ledger, the timeline and the documents list: is it held in the case file (field, file:line)? Which function owns it? Is it in aiCaseContext? Which pages read it through the owner and which work it out their own way (use the places lists; count them)? Table columns: fact, in case file (yes/no/partly), owner function, in AI context (yes/no), places still reading it their own way (count), pages affected, courts affected.
M0.3 QUESTIONS ASKED. Find every place a question is chosen or shown (page 1, page 2, intake boxes, chat, forms, stage questions, the AI's own questions). For each: what decides that it is still needed, and whether it checks the case file's answers, the story, other pages' answers and uploaded documents. List every way a question can be asked twice today, with file:line, and reproduce at least three on the preview (live), pasting the words seen.
M0.4 PAGES. Every page that shows case facts: which read the case file, which keep their own copy.
M0.5 OUTPUT: the table, the three counters (AI call sites not on the builder; AI call sites not inside withNameLabelsFor; places reading a fact their own way, by fact), the list of repeated-question causes, and the requirement table.

STEP M1. THE ONE BUILDER AND THE LEDGER
M1.1 Extend the case file where a field is missing so every fact has value, source, state (reuse what exists: do not add a second structure).
M1.2 Extend aiCaseContext into the one builder that returns the whole case context (every fact with its state and source, the questions asked, the timeline, the documents list, the current step). Each call asks it for the part it needs; none builds its own.
M1.3 A CI guard (one command, ceiling file that may only shrink): the number of AI call sites not on the builder. It must read the real count on current main (the known-bad build) and fall to 0 as sites are converted.
M1.4 A separate reviewer agent, given only the call-site list, the counter and the code, checks the counter's patterns miss nothing (including dynamic calls and helper wrappers) before M2 starts.

STEP M2. CONVERT EVERY AI CALL SITE (one PR per group; each group complete, for all courts)
Groups, in this order: (a) reading the story (caseReaderModel, extractIntakeFacts, storyAnswerProposals, claimTypeAiClassifier, courtPathClassifier, safetyPass, tidyWording); (b) understanding and position (understandCase, resolveCasePosition, courtSimplifiedBrain); (c) research and answers (researchStory, researchQuestion, sourcedQuestions, storyRetrieval, checkedAnswer, explainProvision); (d) chat and help (libraryChat, decisionHelp, decision-help route, caseReviewModel, crisisMessages). For each group: show a failing live check first (the AI said something the page contradicts, or asked something already answered), convert the sites, delete the old context-building code, add the guard step, show the live check passing. The counter reaches 0 only when all groups are done.

STEP M3. THE FACTS, ONE AT A TIME, TO ZERO (the order is side, dates and deadlines, step, other party, court office, amount, kind of claim, form, fee; side continues from the status file)
For each fact, all of this, completely, before the next: (1) the fact is in the case file with source and state; (2) one owner function, every other place calls it, copies deleted, for every court; (3) it is in the AI context from the builder and the AI's wording matches the page (live check); (4) its counter is 0, proven on the known-bad build and checked by a separate reviewer agent; (5) the live run shows it right on every page, desktop and phone, real AI, read by eye; (6) CI green; the owner merges. A fact stays open until all six are shown.

STEP M4. NOTHING IS ASKED TWICE
One check, live, in the run: across every page of every story, no question appears twice, and no question is asked whose answer is in the story, another answer or a document. Fix every cause M0.3 found, everywhere.

EVERY PR (the hook and CI require it)
Each branch that changes app/ or src/ has its own places list at docs/status/places/<branch name with "/" as "-">.md with "## Every place" (file:line), "## Owner", "## How searched", and it names every site file the PR changes. Use memory-map.md and the nine fact lists as the source, but the per-branch file must exist before the first edit.

HOW A LIVE CHECK IS DONE IN THIS JOB (no new harness; add to the existing live run)
- scripts/browser/liveRun.sh against the preview, nothing else running, the preview address and commit stated first. It runs the 26 Small Claims stories; the other courts run with LIVE_SPEC=other-courts. In M0 state which stories exist for Civil, Family and tenancy; where a fact has no story in a court, add at least one before calling the fact done for that court.
- For each fact, capture the visible text of every page the fact appears on and extract its words; fail if two pages disagree, or if text the AI wrote that reaches the page (home card, chat answers, explanations) disagrees with the fact. The AI call log keeps only a hash and a length of the input (audit/aiCallLog.ts), so it cannot show what the AI was told or said; do not use it for that. To check what the AI is told: the run (which already holds the staging keys, refuses any other database, and never prints a secret) loads the saved case for each story through the one loader, runs the builder on it, and fails if any fact in the builder's output differs from the case file or from the page.
- Show every new check FAILING on the commit before the fix, then passing after.
- Leak check across stories in one tab: no word, name, amount or date from the earlier story appears in the next.
- Back, Forward and refresh on page 1, page 2 and the case page.

DONE FOR THE WHOLE JOB
(a) all three counters read 0 (AI call sites not on the builder; AI call sites not inside withNameLabelsFor; places reading a fact their own way, for all nine facts); (b) the live run passes on all stories, desktop and phone, and I (the owner's other Claude) read the page texts; (c) no question appears twice; (d) the owner's Chrome chats find no memory problem twice in a row.

WHAT IS PAUSED UNTIL THIS IS DONE
The whole-site inventory, the CI audit PR, the PLAN and DESIGN rewrite, the calibration harness, and the AI output check (rejecting an invented fee, date or citation, a statement of case strength, or an instruction hidden in a story), which comes right after this job. Uploaded documents read into facts are also later. Two small things are not paused: (1) the cleanup PR #657 (read its re-run, and the owner merges #656 then #657); (2) after that merge, one small PR that makes docs-only changes skip the heavy CI jobs (typecheck-and-build is the required check: keep it reporting and put `if:` on its heavy steps; paths-ignore on the others), with the before and after job and minute counts pasted. Keep docs/status/lane-a.md on branch status/lane-a current at every step.

TEST SPEED (the owner's standing rule: always the fastest efficient way, but only live tests count)
Two tiers, both live (real AI, real browser, the preview), no stand-ins. Per PR: only the stories and pages the change can reach, run once. Per finished fact or call-site group: the full run (all stories, desktop and phone). Look for the fastest live method (short stories first, one sign-in reused, nothing else running) and write down what you used. Do not re-run the full set for every small push.

DECISIONS AND THINGS NOT TO RAISE
Decide by how the site should work, in the court's own terms; ask the owner only for a legal-risk choice or a library approval, and keep working on something else while waiting. Decisions in force are in docs/PLAN.md (side unknown is never assumed; Form 10A is the Defendant's Claim; the AI does more while code and the library state facts of law; duplicates deleted and a second blocked; only information is never deleted). Do not raise: the LSO approval request, the Small Claims monetary limit, OpenAI Zero Data Retention, or deleting or protecting saved cases. CanLII's rules apply strictly (CLAUDE.md s. 2). New library entries go to the owner for approval before they go live. Anything the LSO might disallow stays behind a switch, off by default.

RULES THAT STAY
Every claim PROVEN with pasted output or NOT PROVEN. Offline green never counts. One live run at a time. You do not push or merge: give the owner the exact commands. Small PRs, each complete for its group. Report at each milestone (step 0 with M0, M1, each M2 group, each fact); between reports keep working on the next piece, and branch from the tip of an unmerged PR when you must, saying so, rather than waiting; only owner merges are waited for. Anything found outside the job goes in docs/status/places/not-fixed.md, not into the PR. Every report ends with the requirement table: one row per numbered item above, DONE or NOT DONE with proof. If you cannot do something, say NOT DONE and why; never skip silently.

FIRST REPORT: step 0 (0.1 to 0.5) and the memory map (M0), with the requirement table (one row for each of 0.1 to 0.5, M0.1 to M0.5, and the design rules 1 to 6 marked as "applies to M1 to M4").

---

## PART 2: ADD-ON, WORK ALL DAY WITHOUT THE OWNER (verbatim)

ADD-ON TO THE MEMORY JOB: WORK ALL DAY WITHOUT THE OWNER (5 Dec 2026). Send this after (or together with) lane-a-memory-job.md. Where the memory job or CLAUDE.md says "the owner pushes" or "the owner merges", THIS FILE WINS, within the limits below. Everything else in the memory job stands.

THE OWNER'S DECISION (5 Dec 2026)
The owner wants the work to run without him until it is actually ready and functions properly. He authorises you to: push branches, open pull requests, and MERGE a pull request yourself, but only when every gate in section 2 is shown for that PR. Nothing else changes: you never push to main directly, never force-push, never skip hooks or checks, never apply a migration, never touch production data or settings, never print or store a secret, never delete information (docs/law-map, docs/sources, docs/forms, fees and form data, docs/acceptance, scripts/verification/fixtures, supabase migrations), never change a switch the LSO might care about (they stay off).

1. FIRST ACTIONS, IN ORDER
1.1 Merge the cleanup pull requests yourself once their checks are green: #656 first, then #657 (read each PR's checks that turn; docs-only, so gates G1 and G6 apply). Then write the authority above into the repo in one small docs PR: CLAUDE.md s. 6 ("The owner merges" becomes: you may merge a PR only when gates G1 to G8 in docs/PLAN.md hold; the owner's review is for legal wording and library entries), and docs/PLAN.md "Decisions in force". Keep CLAUDE.md under 150 lines.
1.2 Save the full text of lane-a-memory-job.md and of this file, verbatim, into docs/status/current-job.md on branch status/lane-a. After any context compaction or restart, your first action is to re-read CLAUDE.md, docs/PLAN.md, docs/BEFORE_ANY_CHANGE.md, docs/status/current-job.md and docs/status/lane-a.md (all on that branch), find the step you were on, and carry on.
1.3 Permission dry run, while the owner is still at the computer: run once each kind of command you will need unattended (git fetch, push, worktree add; gh pr create, checks, merge; npm and tsc; the live run script; playwright; the hook scripts) so any permission prompt appears now. List every prompt that appeared. Tell the owner exactly which button to click for each, one at a time, with "always allow" where that is offered. Do not tell him to type in a browser address bar. Then list any command that will still stop and ask, and either avoid it or name it to the owner now. Do not start the long unattended work until this list is empty.
1.4 Tell the owner, as one short message, the one thing he must do before leaving: keep the laptop awake and online (a sleeping laptop stops you). Then wait for him to say he has done it.

2. THE MERGE GATES (all of them, shown in the PR description and docs/status/lane-a.md BEFORE you merge; if one cannot be shown, you do not merge)
G1 Every CI check on the PR's newest commit is green, read with gh pr checks in the same turn. No exceptions, no "known errors".
G2 The live run (real AI, real browser, the preview): the preview is Ready and its commit equals the PR's newest commit, stated first. Per PR: the stories and pages the change can reach pass, and you read the page texts. At the end of a finished fact or call-site group: the full run passes (all stories, desktop and phone; LIVE_SPEC=other-courts for Civil, Family and tenancy). One live run at a time.
G2b INDEPENDENT READING. The live run's PASS and FAIL come from fixed rules in tests/browser/acceptance/rules.ts applied to each page's text (liveTable.ts says it calls no AI), so a problem nobody wrote a rule for can never fail. That is why the run showed 0 failing while Chrome found about 40 problems. So, for every PR's live run, a SEPARATE sub-agent reads the pages with free judgement. Give it only: the story text, the answer key, the FULL visible text of every page of the stories run (read it from the saved screens-<story>.json files, not from table.md, whose "words seen" cells are cut to about 220 characters), and the screenshots of those pages (it must open them and look). Do NOT tell it what the PR changed or what you concluded. Instruction to it: "You are a stressed person with no lawyer reading these pages. List everything wrong, unclear, contradictory, missing, repeated, cut off or unsupported: any fact that differs between pages, any question asked twice or whose answer is already given, any legal statement with no source, any wording that grades the case, any layout problem you can see in a screenshot. Quote the exact words and name the page." Paste its whole list in the PR. Any item is a failure unless you show with evidence that it is a false alarm. You may not edit its list.
G2c CALIBRATE THE READER FIRST. Before the first code PR is merged: run that reader on the saved pages of a run of commit 1a3ba7ab (the build Chrome tested; look in docs/status/live-run/ on branch status/lane-a, or make one run), and make a table: each problem the three Chrome chats found that is visible in those pages, and whether the reader caught it. Problems that only show in navigation (Back, Forward, refresh, a second story in one tab) are covered by the back-forward spec and the leak check instead; say which. If the reader misses a visible problem, improve its instruction until it catches it, then repeat. Paste the table. No code PR is merged until this is done.
G3 The fail-first evidence: the live check failed on the commit before the fix, with the failing words pasted.
G4 The counter did not rise (the ceiling files). For a finished fact or group: the counter reads 0, was proven on the known-bad build, and the separate reviewer agent's report (given only the places list, the counter and the code) is pasted.
G5 The branch has its places list; the diff touches only files named in it; the PR is under about 400 lines outside tests, or is a pure deletion shown by an empty search for the deleted names.
G6 The diff contains no secret, no migration, no production change, no deleted protected path, no switch turned on. Show `git diff --name-status origin/main...HEAD` and the checks you ran.
G7 No new or changed user-visible legal wording and no library entry. A PR that adds or changes either is NEVER merged by you: open it, list it in docs/status/needs-review-wording.md and the day report, and leave it for the owner.
G8 The PR description labels every claim PROVEN (command and real output) or NOT PROVEN. Any NOT PROVEN claim that the change depends on means no merge.
After every merge: run the affected live check on main's deployment; if it fails, revert that PR first (a revert PR, same gates G1 and G2), then fix.
How you merge: `gh pr merge <number> --squash --delete-branch` unless the repository's existing history shows another method; never `--admin`.

3. COST AND PUSH DISCIPLINE (every push runs about 38 CI jobs and a Vercel preview build)
Run tsc --noEmit and the relevant local suites before pushing. Push each PR once when it is ready, not work in progress; at most two pushes per PR before you read the checks. No draft-and-watch cycles. Make the docs-only-skip PR (typecheck-and-build keeps reporting; `if:` on heavy steps; paths-ignore on the other workflows) your first code-adjacent PR after 1.1, with the before and after job and minute counts pasted. The OpenAI spend guard (scripts/ai/spendGuard.mjs) applies to every live run: never raise a cap; if a run is refused for spend, stop that run and record it.

4. THE QUEUE (each job complete under Part C 3b of the master plan; the next starts only when the last is merged and its live proof is shown)
Q1 The memory job: step 0, M0, M1, M2 (groups a to d), M3 (nine facts in order), M4.
Q2 The AI output check: reject an invented fee, date, rule or citation (any number, date, fee, form number or citation in AI text that is not the value code supplied), any statement of case strength or likely outcome, any "you must file" (suggest, never decide), any instruction coming from a story or a document; one regeneration, then show the library text alone; proven live with planted bad outputs.
Q3 The whole-site inventory with the duplicate keepers and the AI-limits audit, then each duplicate job consolidated (one job per PR, keeper chosen, others deleted, a CI check blocking a second); see the master plan Part C and lane-a-runbook-stage-1.md steps 2 and 3.
Q4 The CI audit and the live harness calibration on 1a3ba7ab (tell the owner BEFORE it starts; one live run at a time); then delete the THEATRE jobs it supersedes, with the minutes saved.
Q5 docs/PLAN.md and docs/DESIGN.md written from the code.
When Q1 is merged with its full live run passing, write "READY FOR THE OWNER'S CHROME CHECK" in docs/status/lane-a.md with the preview address, the commit and the story list, and carry on with Q2. If the owner's Chrome chats later find a memory problem, it goes to the front of the queue.

5. STOP CONDITIONS (stop that job, write the reason, and move to another job only if it does not depend on it; otherwise stop everything)
S1 A gate cannot be shown after two honest attempts.
S2 A choice that is the owner's: a legal-risk decision or a library approval. Write it under "Decision needed" in docs/status/lane-a.md with options and your recommendation, keep working on any unblocked piece, never guess.
S3 Anything that would touch production, secrets, billing, migrations or the LSO switches.
S4 A rate or usage limit, a repeated tool error, or the OpenAI spend guard refusing.
S5 A regression on main you cannot revert cleanly.
S6 You discover the plan or this file contradicts a decision in docs/PLAN.md or CLAUDE.md: stop, say which, and wait.

6. EVERY STEP: KEEP THE RECORD
After every step update docs/status/lane-a.md on branch status/lane-a: a dated heartbeat line (UTC time), the job and step, the PRs with each gate's result, counters now, blockers, and the next step. Push that branch. The owner's other Claude reads it from the repo.
At the end of the day, or when you stop, write at the TOP of that file a DAY REPORT: what merged (PR numbers with the gate evidence), what is open, every counter now, every blocker and "Decision needed", what is waiting for the owner (legal wording, library entries, the Chrome check), and the next step. Paste the same report in the chat.

7. RULES THAT STAY
Every claim PROVEN with pasted output or NOT PROVEN. Offline green never counts as a pass. One live run at a time. Decide by how the site should work in the court's own terms; ask the owner only for a legal-risk choice or a library approval. Do not raise the LSO approval request, the Small Claims monetary limit, OpenAI Zero Data Retention, or deleting or protecting saved cases. CanLII's rules apply strictly. Fix everything everywhere it appears (all courts, routes, pages) before the next job. Delete duplicates (keep the best, delete the rest, block a second); never delete information. Every report ends with the requirement table: one row for each numbered item above (1.1 to 1.4, G1 to G8 including G2b and G2c, 3, 4, 5, 6), DONE or NOT DONE with proof. If you cannot do something, say NOT DONE and why; never skip silently.

---

## Where the work stands (updated at each step in `docs/status/lane-a.md`)

Notes for the next session, 5 Dec 2026 (UTC afternoon):
- Merged: #656 as `5fff53ac` (checks 38 of 38 pass, docs-only, G1 and G6 shown). #657 re-based on main (merge commit `8b1c8893`,
  a tree identical to the green tip `f481a590`), pushed once, checks pending; merge when `gh pr checks 657` is all green.
- Branches and worktrees (all under `C:\Users\kmagr\`): `cs-cleanup` (branch `docs/cleanup-5dec`, and `docs/memory-map` holding
  `docs/status/memory-map.md`, stacked on it), `cs-651` (branch `fix/start-stage-question-w`, one local commit `499ef2d6`
  regenerating `SITE_MAP.md` for #651's failed `typecheck-and-build`, not yet pushed), `cs-status` (sparse checkout of this
  branch: `docs/status/*.md` and `vercel.json` only).
- `docs/status/ci-audit.md` is written and untracked in `cs-cleanup`; it is committed with the docs-only-skip PR.
