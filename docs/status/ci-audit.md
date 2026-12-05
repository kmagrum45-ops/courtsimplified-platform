# CI audit

Status: **started, not finished.** This file holds the evidence collected so far. The full audit (every test, script and
workflow marked LIVE, GUARD or THEATRE, with before-and-after counts and minutes) is still to do and replaces this
section's "next" list. Minutes below are job wall-clock minutes read from the GitHub Actions API on 5 Dec 2026 (a
parallel shard counts in full; GitHub bills each job separately, rounded up per job, so billed minutes are at least these).

## 1. Evidence: what a docs-only PR (#657) cost

#657 changes markdown, `CLAUDE.md`, two small suites, one workflow line, `package.json` and `.gitignore`. No file under
`app/` or `src/` changed. Attempt 1 of its checks (head `f481a590`):

| Workflow | Jobs | Job minutes | Failed | Could a path filter skip it for a docs-only change? |
|---|---|---|---|---|
| ask once on every page | 7 (6 shards + 1 aggregate) | 148 | 2 (see section 2) | Yes. It runs the site on a local stack (`AI_RATE_LIMITS: local`) and reads no markdown |
| journey matrix | 9 | 112 | 0 | Yes. Same reason; it also runs on push to `main` and nightly, so docs-only merges are still covered there |
| CI (`typecheck-and-build` 17.6 + `browser-regression` x4, 12 to 13 each + totals) | 6 | 69 | 0 | **Split it.** The cheap guards that read markdown (`test:docs-allow-list`, `test:site-map`, `test:db-environments`, `test:places-list`, `docs:suites`) must always run. `typecheck-and-build` is the required check on `main`, so it must still report; use a `changes` job and put `if:` on the heavy steps (a skipped job counts as passing for a required check), never `paths-ignore` on the whole workflow (a docs-only PR would then never report it and could not merge) |
| story pack | 6 | 51 | 0 | Yes |
| acceptance replay | 5 | 30 | 0 | Yes |
| carry end to end | 3 | 18 | 0 | Yes |
| **Total** | **36** | **427** | 2 | about 357 of 427 skippable by `if:`; about 70 stay (the CI workflow's guards and type check) |

No workflow has a `paths` filter today (read from each `on:` block). Two have `cancel-in-progress` on new commits, which is
why superseded runs stop, but nothing skips a run for a docs-only change and no workflow is draft-aware.

What the heavy jobs are (LIVE, GUARD or THEATRE) is decided in the full audit. Read so far, from each workflow's own header:

- acceptance replay: the AI step is answered from a recording; "no OpenAI secret is given"; local Supabase stack.
- journey matrix: on every pull request and push to `main` it runs in `report` mode, every AI step replayed from a recording; local stack. (`verify` mode, with the real model, runs nightly and by hand.)
- carry end to end: local stack; "only the routes that would call a model are stood in. No AI spend."
- ask once on every page: local stack (`AI_RATE_LIMITS: local`).
- browser-regression, story pack: header not yet read: NOT PROVEN.

None of the four read runs against the Vercel preview with a real browser and the real AI. By the owner's rule ("no CI that shows green without a person's view") they are THEATRE candidates; they do guard structure, so each needs a read before deletion.

The same cost shows on every PR, docs or not: #656 (also docs-only) ran the same set, its ask-once shards alone taking 19 to 32
minutes each.

## 2. Evidence: the two failures on #657 (attempt 1) were not caused by the PR

- `ask-once` (2s): the aggregate job. Its log says `shards: failure`; it only reports that a shard failed.
- `ask-once (2)` (2m12s): the log ends at `failed to start docker container "supabase_db_cs-carry-local-0": Error response
  from daemon: ... failed to bind host port 0.0.0.0:56022/tcp: address already in use`. The local database container
  could not start, so `scripts/browser/carryLocal.sh` exited 1 before any browser test ran. Nothing the PR changed is
  involved: no test code ran.
- Comparison: on #656's run (same base, same workflow, `01a67346`), `ask-once (2)` passed in 21m42s.
- Re-run once (`gh run rerun 47529049435 --failed`): result recorded in section 3.
- Cause of the flake: a runner port collision when Docker allocates the database's host port. NOT PROVEN why the port was
  taken. Cheap fix to consider in the audit PR: have `carryLocal.sh` retry the stack start once on a bind error.

## 3. Result of the re-run

Re-run of the failed jobs (`gh run rerun 47529049435 --failed`, attempt 2): `ask-once (2)` PASSED in 21m05s (14:56:36 to 15:17:41 UTC) and the aggregate `ask-once` passed. All 38 checks on #657 are green on head `f481a590` (read with `gh pr checks 657` on 5 Dec 2026). Recorded cause: runner port collision on the local database container, a flake. The re-run cost about 21 more job-minutes beyond the 427 above (the other five shards were not re-run).

## 4. Next in this audit

1. List every test, script and workflow: what it checks, run time, cost, and whether it looks at the rendered page from a
   real browser with the real AI. Mark each LIVE, GUARD or THEATRE.
2. Delete THEATRE tests and the minutes behind them; record before-and-after counts and minutes here.
3. Path filters and draft-aware runs as in section 1, without ever making `typecheck-and-build` stop reporting.
4. Monthly minutes and cost against the Vercel and GitHub plans.

## 5. What the docs-only-skip PR changes (6 Dec 2026)

- `scripts/ci/docsOnly.mjs` is the one definition of "documentation only": root markdown, markdown directly in `docs/`, and
  `docs/status/**`. The live stories (`docs/acceptance/`), the library and corpus (`docs/law-map/`, `docs/sources/`,
  `docs/forms/`), `docs/reference/`, and any script, workflow, test, `app/` or `src/` file are NOT documentation only.
- The five browser-heavy workflows (ask once, journey matrix, story pack, acceptance replay, carry) get `paths-ignore` for exactly
  those globs under `pull_request` (their `push` and the matrix's nightly schedule are unchanged).
- The CI workflow keeps every job reporting. A new `changes` job answers `docs_only`; the four `browser-regression` shards skip
  on it; the aggregate `browser-regression` accepts "skipped" only then. `typecheck-and-build`, the required check, has no
  `if` and no path filter, because it also runs the guards that read documents (`test:docs-allow-list`, `test:db-environments`,
  `test:places-list`).
- `npm run test:docs-only-skip` (a GUARD of structure, in the CI step beside the allow-list) fails if a heavy workflow's
  `paths-ignore` differs from the classifier, if the CI workflow gets a path filter, or if `typecheck-and-build` gets an `if`.
  It has negative controls for both.

Before (measured, #657, 5 Dec 2026): 36 jobs, 427 job-minutes. After, for a docs-only PR (expected from the structure, NOT PROVEN
until the first such PR runs): the CI workflow's `changes` job (about 1 minute), `typecheck-and-build` (about 18 minutes) and
the aggregate (about 1 minute), about 20 job-minutes in 3 jobs; the five other workflows do not start. A PR that also changes a
script, workflow, test or site file runs everything, as before (this PR is one).
