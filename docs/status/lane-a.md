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

## Decisions needed

1. **`docs/reference/civil-annual-practice/control_state/` holds two old control files that say "STATUS: ACTIVE".** The folder
   is deliberately preserved and guarded (`test:reference-not-shipped`), so it was left alone. Recommended: delete the
   `control_state/` folder, since it describes an older plan. Your call.
2. **Six large documents are kept for now and merged later:** `docs/OUTSTANDING_ISSUES.md` (3,554 lines), `docs/MASTER_PLAN.md`
   (decision log), `docs/ARCHITECTURE.md`, `docs/ACCURACY_ENGINE.md`, `docs/CLAIM_TYPE_INTAKE_DEPTH_DESIGN.md`,
   `docs/TEST_BATTERY_DESIGN.md`. Each is merged into `docs/PLAN.md` or `docs/DESIGN.md` or deleted in the PR that makes its
   replacement; none can be judged without reading the code it describes.
3. **`docs/status/live-run/` is not on `main`.** Run screenshots are committed on `status/lane-a`; the owner's Part D item 13
   says none are to be committed. Recommended: leave them on that branch and store future runs as CI artifacts.
