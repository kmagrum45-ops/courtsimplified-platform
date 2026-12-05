# Lane A status

## NOW (5 Dec 2026)

- **Job in progress:** Part A of the owner's combined prompt: document clean-up (one PR, docs and the checks that guard them).
- **Where it stands:** `CLAUDE.md` is about 140 lines of standing rules; `docs/ENVIRONMENT.md` exists; 39 documents deleted;
  `docs/status/docs-cleanup.md` has one row per old rule or file. Not yet merged. NOT PROVEN until the PR's CI is read green.
- **Last PRs and previews:** none for this job yet. Side (#653), dates (#654), step (#655) and intake boxes (#651) are open
  and unmerged; the owner merges. Their CI and previews were last recorded on branch `status/lane-a`, which holds the long
  history of this file and the live-run screenshots. Re-read each PR's checks before saying anything about it.
- **Next step:** the owner reads `docs/status/docs-cleanup.md`; then the code inventory (`docs/status/code-inventory.md`, read
  only, no deletions), then the CI audit and the calibration run on 1a3ba7ab, then `docs/PLAN.md` and `docs/DESIGN.md`.

Every session starts by reading this file and ends by updating it.

## Decisions in force (owner)

See `docs/PLAN.md`, "Decisions in force", for the list and dates (side unknown is never assumed; Form 10A is the Defendant's
Claim; the AI does more while code and the library control the facts; conflicting old code is deleted and only information is
never deleted). Open questions go here, one per item, while work continues on something else.

## Decided by the owner (5 Dec 2026), to carry out

- The `control_state/` folder of `civil-annual-practice` is deleted (done in the clean-up PR).
- Six documents (`OUTSTANDING_ISSUES.md`, `MASTER_PLAN.md`, `ARCHITECTURE.md`, `ACCURACY_ENGINE.md`,
  `CLAIM_TYPE_INTAKE_DEPTH_DESIGN.md`, `TEST_BATTERY_DESIGN.md`) each get a named deletion trigger in the code inventory pass.
  `OUTSTANDING_ISSUES.md` is read in full and every open item moved before it is deleted.
- Live-run screenshots stay on `status/lane-a`; results are kept as CI artifacts with short retention plus a short text
  summary in this file (to be written into `PLAN.md`).
