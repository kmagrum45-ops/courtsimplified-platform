# Document clean-up (5 Dec 2026): where every old rule and file went

Written for the owner to check that no still-true rule was lost. Base: #656's branch (161 markdown files tracked). After this
PR: 121 tracked (this file included). Every file with a reader was checked by searching code, tests, workflows, scripts,
hooks and package.json for its path and its name, then reading the match to see whether it loads the file or only mentions it
in a comment. The old text is in git history; nothing was rewritten there.

## A. The readers that had to change in the same PR

| Reader | What it read | What changed |
|---|---|---|
| `scripts/verification/verifyDatabaseEnvironments.ts` (check 2) | `CLAUDE.md`: both project refs, "by REF, never by name", a warning about the pre-2026-09-26 "dev" wording | Reads `docs/ENVIRONMENT.md` instead, which says all three. Its own pattern also failed on main: `docs/law-exam/holdout-2026-10-08.md:71` ("does not apply to Dev's cedar invoice", a person named Dev) matched the pattern for an instruction sending someone to the dev project. The pattern now ignores a possessive, so the answer key was not touched |
| `scripts/verification/verifyStrategy.ts` | `CLAUDE.md`: "Case strategy is the one exception" and "ban on grading the case stays absolute" | Unchanged; both phrases are in the new `CLAUDE.md` section 4 (PROVEN: the suite passes) |
| `scripts/db/assertNotProduction.ts`, `scripts/db/backup.ts`, `scripts/verification/a2iGuardKnown.ts`, `scripts/verification/verifyA2iGuard.ts`, `supabase/environments.json`, `docs/ARCHITECTURE.md` | `docs/infra/projects.md` named in messages and a note | Point at `docs/ENVIRONMENT.md` |
| `scripts/verification/verifyTimeRanOut.ts` | comment naming `fix-stage-line-dates.md` | Comment says the list is in git history |
| `.claude/hooks/checklist-reminder.mjs`, `.claude/hooks/require-places-list.mjs`, `scripts/verification/verifyPlacesList.ts` | `docs/PLAN.md`, `docs/BEFORE_ANY_CHANGE.md`, `docs/status/places/` | Unchanged; the files stay |
| `scripts/docs/generateSiteMapGraph.ts`, `scripts/docs/generateSuiteIndex.ts` | `SITE_MAP.md`, `docs/VERIFICATION_SUITES.md` | Unchanged; the files stay |
| `scripts/verification/verifyWorkspaceExport.ts`, `scripts/verification/verifyWorkspaceOcr.ts`, `scripts/verification/verifyScFlowCore.ts`, `scripts/verification/runStoryJourneyReport.ts` | `docs/data-map.md`, `docs/security/DATA_FLOW_INVENTORY.md`, `docs/acceptance/small-claims-journeys.md`, `docs/journeys/SMALL_CLAIMS_JOURNEYS.md` | Unchanged; the files stay |

New check: `scripts/verification/verifyDocsAllowList.ts` (`npm run test:docs-allow-list`, a CI step): any markdown file not on its
list fails, and `CLAUDE.md` over 150 lines fails. It never requires a listed file to exist.

## B. `CLAUDE.md` (382 lines) to the new `CLAUDE.md` (about 135 lines) and `docs/ENVIRONMENT.md`

### B0. Index: every section of the old `CLAUDE.md`, and each rule inside 5, 7 and 8

| Old section | New home | Rules inside it, one by one |
|---|---|---|
| Intro ("0": the rules are absolute) | new intro, with the read order | kept |
| 1 Secrets | `CLAUDE.md` s. 1; `ENVIRONMENT.md` "Secrets" | all kept |
| 2 Legal content | s. 2 | all kept except the items named as dropped in the detail table below |
| 2a Smart AI reasons; map decides | s. 3 | kept; "the one design, propose no other" dropped (replaced by the owner-reviewed `PLAN.md` and `DESIGN.md`) |
| 3 Never assess case strength (and the strategy exception) | s. 4 | all kept |
| 4 Suggest, never decide | s. 5 | kept |
| 5 Working style | s. 6, s. 7, `ENVIRONMENT.md` | (a) one change at a time: s. 6. (b) report findings before changing: s. 6. (c) prove claims by running: s. 6. (d) say plainly when wrong: s. 6. (e) no `git push`, no dev servers: s. 6. (f) no `npm run build` while a dev server runs: s. 6 and `ENVIRONMENT.md` "Vercel". (g) a check asserts a property, not a value: s. 6 (the three-failure table is dropped as a dated incident story) |
| 5a One line of work | s. 6, s. 7, `ENVIRONMENT.md` "GitHub and CI" | owner merges, never push to `main`, start from `origin/main`, `case-workspace` follows `main`: kept (replaced on 9 Dec 2026 by `docs/PLAN.md` "Decisions in force": Claude merges when every gate is shown, and `case-workspace` is never touched). Suspended auto-merge bullets and "finish with work in `main`": dropped, because owner-merges replaced them. Branch-not-the-site Vercel rule: kept. "Say plainly what is not live": now the open-PR list in `lane-a.md` (branch `status/lane-a`) |
| 6 Environment facts | `ENVIRONMENT.md`; s. 7 for the binding rules | every still-true rule kept; the rename and deleted-project narrative dropped |
| 7 Intake changes, fixture harness, OpenAI spending | s. 6 (fixtures); `ENVIRONMENT.md` "GitHub and CI" (spending) | (a) run `npm run test:fixtures` before an intake or content change ships: s. 6. (b) explain every behaviour change in the `*.expected.md`, never let `.actual.md` drift: s. 6 ("never absorbed silently"). (c) no cache writes, spend guard, skip-if-passed, billed workflows manual-only, law exam manual-only: `ENVIRONMENT.md`. (d) `test:openai-cost` checks (c) in CI: named in `ENVIRONMENT.md`; the `test:law-exam` sentence is dropped (the suite's header says it) |
| 7a The master plan | deleted | `docs/PLAN.md` is the plan; the decision log is carried into `PLAN.md` s. 9 before `MASTER_PLAN.md` is deleted |
| 8 Know what exists before adding | s. 6 | (a) read `ACCURACY_ENGINE.md` before touching `stage-map/`, `deadlines/`, `scripts/content/`: s. 6, until `DESIGN.md` replaces it. (b) `VERIFICATION_SUITES.md` is generated, never edited by hand: s. 6. (c) `SITE_MAP.md`: a PR changing a shared piece updates it, a fixed bypass is deleted, a new screen gets a row: s. 6. (d) every new suite gets a header comment, the headerless count only goes down: s. 6. (e) write down what a finding cost: s. 6. Dropped: the counts "68 documents, 177 suites" (stale) |

Detail, row by row:

| Old place | What it said | Where it went |
|---|---|---|
| Intro | rules are absolute | New intro; adds the read order and that this file holds standing rules only |
| s. 1 Secrets | never display any secret; read from `.env.local` inside the command; stop if impossible | New s. 1, and `ENVIRONMENT.md` "Secrets". Adds the CanLII key to the list |
| s. 2 first rule | every legal statement cites a real, resolvable, retrieved source | New s. 2 |
| s. 2 "Draft from knowledge; publish only what is verified" | drafts allowed, nothing reaches a user until matched to the official text; second agent checks | New s. 2 |
| s. 2 "Practical guidance is a separate lane" | model may write practical guidance behind `PRACTICAL_GUIDANCE`; never states law; institution facts from its own page | New s. 2 |
| s. 2 acceptable sources | list of sites and the 2026-10-07 manual-download route | New s. 2 |
| s. 2 citation rules | verify before shipping; never from recall; source and date on every claim | New s. 2 |
| s. 2 "read `docs/SOURCING_NOTES.md` before sourcing" | read first; record new techniques there | New s. 2 |
| s. 2 CanLII bullets (never fetch; API metadata only with limits; uploaded decisions stay in the case; no bulk nudging; cited is not upheld; `test:canlii`) | each rule | New s. 2 "CanLII". Two restored after a first draft dropped them: not in the timeline or exhibit book, never fills in an anonymised name. Dropped as detail the code states: "with no key the site works as before" |
| s. 2 "Guide like a lawyer; never judge the case" | what the site may and may not say about the person's own matter; the "do I have a case?" answer | New s. 2 |
| s. 2 sentences about code gates "being revisited" and "design context: AI_INTAKE_DESIGN.md" | history of the 2026-10-04 change | Dropped: history, and the design file was deleted (section D) |
| s. 2a Smart AI reasons; map decides procedure | AI thinks; code rules for fixed regimes win; procedure only from the map; gaps said not filled; one copy | New s. 3, rewritten with the owner's 5 Dec decisions 2 and 4 and the LSO policy. Dropped: "This is the one design. Do not propose another" (the owner now reviews the design in `docs/PLAN.md` and `docs/DESIGN.md`) |
| s. 3 Never assess case strength, and the strategy exception | the ban; the one exception inside the strategy feature; the ban stays absolute there | New s. 4 (shortened; both phrases `verifyStrategy` needs kept) |
| s. 4 Suggest, never decide | | New s. 5 |
| s. 5 Working style (one change; findings first; prove by running; say when wrong) | | New s. 6 |
| s. 5 "no `git push`, no dev servers" and "no build while a dev server runs" | | New s. 6 and `ENVIRONMENT.md` |
| s. 5 "A check must assert a property, not a current value" and the table of three failures | rule plus three dated incidents | Rule kept in s. 6. Dropped: the table, as a dated incident story |
| s. 5a TEMPORARY owner merges | PR into `main`, auto-merge off, never push to `main`, owner merges, fast-forward `case-workspace` (replaced on 9 Dec 2026: Claude merges when every gate is shown, and `case-workspace` is never touched; `docs/PLAN.md` "Decisions in force") | New s. 6 and `ENVIRONMENT.md` "GitHub and CI" |
| s. 5a "Start every session from the latest `main`" | | New s. 6 |
| s. 5a "Finish every session with the work in `main`" and the auto-merge bullets | merge through auto-merge on `typecheck-and-build`; "do not tell the user it is fixed until merged and deployed" | Dropped: suspended while owner-merges stands. The never-called-fixed-until-merged-and-live rule lives in `BEFORE_ANY_CHANGE.md` step 7. The empty-bypass ruleset fact is in `ENVIRONMENT.md` |
| s. 5a "a branch that is not the site must never be built by Vercel" | `vercel.json` with `deploymentEnabled: false` | New s. 7 and `ENVIRONMENT.md` |
| s. 5a "If a PR cannot be merged yet, say so and list it" | | Now the open-PR list in `lane-a.md` on branch `status/lane-a` |
| s. 6 Supabase table, rules, history (rename, deleted project, estimated row counts, baseline schema file name, seed, auth hardening, no backups, residency, password gate, gitignore) | environment facts | `docs/ENVIRONMENT.md` in full, keeping every still-true rule and fact. Dropped as dated narrative: the story of how the names were backwards, the account counts of the deleted project, the paragraph quoting the old wrong entry |
| s. 6 "never modify production; never apply a migration; backup before changes" | | New s. 7 and `ENVIRONMENT.md` |
| s. 7 Intake changes: run the fixture harness; explain behaviour changes | | New s. 6 |
| s. 7 OpenAI spending (cache writes off, spend guard, skip-if-passed, manual-only workflows, October overspend) | | `ENVIRONMENT.md` "GitHub and CI"; one line in s. 7. Dropped: "`test:law-exam` checks the answer keys for free in CI" (the suite's own header says it) |
| s. 7a The master plan | `MASTER_PLAN.md` is the plan and the finish line | Deleted by the owner's decision; `docs/PLAN.md` is the plan |
| s. 8 Know what exists (`ACCURACY_ENGINE.md`, `VERIFICATION_SUITES.md`, `SITE_MAP.md`; header comment on every suite; write down what a finding cost) | | New s. 6 (read `ACCURACY_ENGINE.md` until `DESIGN.md` replaces it; header comments; `SITE_MAP.md` updated in the same PR; write down what a finding cost). Dropped: the counts "68 documents and 177 suites" (stale) |

## C. Files other than `CLAUDE.md`

| Old place | What it said | Decision and where it went |
|---|---|---|
| `AGENTS.md` (124 lines) | the retired "who does the applying" test; a "locked canonical architecture" chain (Brain, MigrationLayer, MasterCaseSchema); "CONTROL STATE CHECKPOINT"; product scope | REPLACED by a 3-line pointer to `CLAUDE.md`. The old test contradicted `CLAUDE.md` s. 2; the chain and checkpoint ritual conflict with the new design. Three-courts scope is in `PLAN.md` |
| `docs/infra/projects.md` (254 lines) | which Supabase project is which, and the state-to-fix history | MERGED into `docs/ENVIRONMENT.md`, then deleted. Dropped: the finished state-to-fix table, the account counts of the deleted project, the correction narrative |
| `docs/infra/setup-report.md` (1448 lines) | a one-off 26 Sept setup log | DELETED: dated log; its lasting facts were already in `projects.md`, now `ENVIRONMENT.md` |
| `docs/archive/*` (20 files, created by #656) | old intake phase reports, designs, audits | DELETED (history keeps them). No reader (searched) |
| `docs/AI_INTAKE_DESIGN.md` | AI-guided intake, written under the retired information-only test | DELETED: conflicts with `CLAUDE.md` s. 2 and 3 |
| `docs/DEADLINE_TRACKING_DESIGN.md` | "design only, not implemented" | DELETED: the deadline engine exists and is described by `ACCURACY_ENGINE.md` |
| `docs/INTAKE_ENTRY_POINT_DESIGN.md` | "designed, not built" | DELETED: old intake flow design |
| `docs/accuracy-diagnosis.md` | pre-rewrite diagnosis | DELETED: one-off diagnosis |
| `docs/audits/2026-09-30-accuracy-audit.md` | dated audit | DELETED: one-off |
| `docs/lso-fixes-report.md`, `docs/lso-ai-audit.md` | dated LSO compliance audit and fix report | DELETED: dated reports. The position is kept in `docs/REGULATORY_POSITION.md`; the LSO limits are in `CLAUDE.md` s. 3 |
| `docs/chat-engine-report.md` | report on what the chat engine can say | DELETED: one-off report on code that Part C will inventory |
| `docs/walkthrough/FIX_LEDGER.md` | history ledger of walkthrough fixes | DELETED: history |
| `docs/PRIVATE_REAL_WORLD_CASE_REVIEW.md` | a 12-line manual checklist | DELETED: not read; its points are in `CLAUDE.md` s. 4 and 5 |
| `docs/reference/scenario-sample-review.md` | dated review of 35 scenarios | DELETED: one-off review |
| `docs/journeys/sections/L1, L4, L5, L7, L8` | generated section reports, 15 Sept | DELETED: generated output of `runStoryJourneyReport.ts`, which writes them again if run. `SMALL_CLAIMS_JOURNEYS.md` stays (read by a suite) |
| `docs/status/places/fix-stage-line-dates.md` | places list of #649 | DELETED: one merged PR's list; no check reads it (the only mention was a comment) |
| `docs/BEFORE_ANY_CHANGE.md` | the checklist | KEPT unchanged |
| `docs/PLAN.md` | #656's plan | KEPT; merged into by the PLAN and DESIGN PR |
| `docs/MASTER_PLAN.md` | Oct to Nov plan and the decision log | KEPT for now (transitional): its dated owner decisions are carried into `PLAN.md` section 9 in the PLAN PR, then it goes |
| `docs/ARCHITECTURE.md` (802 lines) | architecture map; production-outage note; security section 10 named by three scripts | KEPT for now: replaced by `docs/DESIGN.md` written from the code in the PLAN and DESIGN PR; three scripts name it in messages |
| `docs/ACCURACY_ENGINE.md` | stage map, deadline engine, content pipeline and their traps | KEPT until `DESIGN.md` carries the traps (the new `CLAUDE.md` s. 6 still says to read it) |
| `docs/CLAIM_TYPE_INTAKE_DEPTH_DESIGN.md`, `docs/TEST_BATTERY_DESIGN.md` | design of the depth questions; design of the journey battery | KEPT for now: the inventory (code) and the CI audit decide whether the code they describe stays |
| `docs/OUTSTANDING_ISSUES.md` (3554 lines) | issues register; some test messages cite its "section 0" | KEPT for now: could not be read in full this session, so deleting it would risk losing still-true open items. NOT PROVEN that it is stale. Open items go to `not-fixed.md` or `library-gaps.md` when read |
| `docs/review-packet.md` (98k lines) | the readable copy of the generated review packet | DELETED and added to `.gitignore` (the exporter `scripts/content/exportReviewPacket.ts` still writes it locally, so a reviewer who runs `npm run content:export` still gets it; it is no longer committed). Searched for readers: the only mentions are the exporter writing it and a message naming the csv, so nothing reads the md. `docs/review-packet.csv` is KEPT: `npm run content:import` reads it |
| `docs/REGULATORY_POSITION.md`, `SOURCED_FACT_CONVENTIONS.md`, `SOURCING_NOTES.md`, `SMALL_CLAIMS_RULES_MAP.md`, `SMALL_CLAIMS_TAXONOMY_ROADMAP.md`, `PROCEDURAL_RULES_INVENTORY.md`, `STRATEGY_PLAN.md`, `PRACTICAL_GUIDANCE_DESIGN.md`, `SCENARIOS.md`, `spot-check-guide.md` | legal position, source conventions, sourcing technique, rule maps, strategy and practical-guidance designs, scenarios | KEPT: information or the design of a feature that exists and is named in `CLAUDE.md` |
| `docs/data-map.md`, `docs/ONTARIO_COMPLETE_FORM_ROUTING_REPORT.md`, `docs/security/*` (3), `docs/statement-checks/README.md`, `docs/infra/human-list.md`, `docs/reference/doctrine-needs-source.md`, `scripts/*` briefs and READMEs (4), `.github/pull_request_template.md` | read by a suite, written by a script, or information | KEPT |
| `docs/law-map/`, `docs/sources/`, `docs/forms/`, `docs/acceptance/`, `docs/law-exam/`, `scripts/verification/fixtures/`, the rest of `docs/reference/civil-annual-practice/` | information, answer keys, fixtures, a guarded reference folder | UNTOUCHED |
| `docs/reference/civil-annual-practice/control_state/` (4 files: two control-update files, a previous control state, a README) | old control files marked as the active source of truth for the old pipeline; no law | DELETED on the owner's order of 5 Dec. The folder's own README and manifest no longer name them. The guard `test:reference-not-shipped` checks the whole folder by path, so only a file count in a comment changed. A search for the deleted names over the whole tree outside `docs/status/` returns 0 hits |
| `SITE_MAP.md`, `docs/VERIFICATION_SUITES.md` | generated parts checked by CI | KEPT |
| `README.md` | Windows setup and verification commands | KEPT: a person needs the setup steps. NOT PROVEN that every command in it still works |
| New: `docs/ENVIRONMENT.md`, `docs/status/library-gaps.md`, this file | | `library-gaps.md` is information and lives on `main` only: the status branch's copy is to be removed by the other chat. The status file `docs/status/lane-a.md` is NOT on `main`: it lives only on branch `status/lane-a` (one status file), and `PLAN.md`, `BEFORE_ANY_CHANGE.md` and the hook text point there. `docs/status/live-run/` is not on `main` either (screenshots stay on that branch). `code-inventory.md` and `ci-audit.md` are on the allow-list and come in their own PRs |

## D. What is not done in this PR

- `docs/DESIGN.md` is not written (it needs the code read first; it is in the PLAN and DESIGN PR).
- `docs/PLAN.md` is #656's text, not yet the full Part B plan.
- **Six documents remain. Each is decided in the code inventory pass, which writes its named deletion trigger here and in `PLAN.md`:** `OUTSTANDING_ISSUES.md` (read in full; every open item goes to `not-fixed.md` or the fact's places list with its source line; then the file is deleted), `MASTER_PLAN.md`, `ARCHITECTURE.md`, `ACCURACY_ENGINE.md` (marked "replaced by DESIGN.md" in the plan, deleted when `DESIGN.md` lands), `CLAIM_TYPE_INTAKE_DEPTH_DESIGN.md`, `TEST_BATTERY_DESIGN.md`. None is decided yet.
