# Environment: Supabase, Vercel, GitHub, CI, secrets

The one place for where the site runs and how not to damage it. Written 5 Dec 2026 from `CLAUDE.md` section 6 and
`docs/infra/projects.md` (both now retired into this file). Facts marked "as of <date>" were last read from the live system
on that date and have **not** been re-read since; check before relying on them.

A project is identified by its REF, never by its name: a name is editable in a dashboard, a ref is not. Every script
resolves by ref (`supabase/environments.json`).

## Supabase projects

| Ref | Name | Region | What it is |
|---|---|---|---|
| `fddlpnibovkkkgboabqb` | `courtsimplified-prod` | `ca-central-1` | **PRODUCTION, the live database.** Vercel Production points here |
| `icpvzwxyjsdgyqfkwycw` | `courtsimplified-staging` | `ca-central-1` | **STAGING.** Vercel Preview points here. Holds no real user data and must never hold any |

Both are in `ca-central-1` (Canadian data residency, see `docs/ARCHITECTURE.md`); nothing of ours is in the United States.
Both are on the free plan, which allows two active projects (a third needs a pause or an upgrade).

**Wording written before 2026-09-26 that says "dev" may mean PRODUCTION.** Production was called `courtsimplified-dev` from
2026-08-26 until the rename on 2026-09-26. The old name survives in git history, in old passages of documents and in four
migration files (never edited: the migration ledger stores their hashes). When you read an older instruction, resolve the
ref, not the word. `npm run test:db-environments` fails if an instruction anywhere sends someone to "dev" literally,
and if this file stops warning about it.

**`ffymjxjcnwakgdmldpne` no longer exists** (the original April project, `us-west-2`, deleted 2026-09-26 on the owner's
instruction after a backup verified against a census of its contents: `courtsimplified-backups/april-ffymjx-20260926-143148/`).
A ref found anywhere else as staging is stale.

### Rules

- **Never modify `fddlpnibovkkkgboabqb` without the owner's explicit go-ahead.** It is production whatever it is called.
- **Never apply a migration to any project unless asked.** Write the file; the owner applies it.
  `scripts/db/applyMigrations.ts` enforces staging before production and does nothing without `--confirm`.
- `npm run db:staging` and `npm run db:prod` print the target before anything runs; `scripts/db/assertNotProduction.ts`
  refuses fixture and eval runs against production.
- **Take a backup before any change to production** and check its byte count (a dump with Docker down writes a 0-byte file and
  still reports success): `npm run db:backup -- --env production`.
- **There are no automatic backups of production** (free plan: no daily backups, no point-in-time recovery; PITR is a paid add-on
  needing Pro; as of 2026-09-26). The only backups are the manual dumps under `courtsimplified-backups/`.
- **Never conclude a table is empty from `supabase inspect db table-stats`.** Its `estimated_row_count` is `pg_class.reltuples`,
  a planner estimate that reads 0 on a table nobody has analysed. Use `count(*)` or count rows in a dump. (This mistake once
  recorded a project as empty when it held 3 accounts and 2 cases.)

### Schema and data

- The whole base schema is in `supabase/migrations/20260823020500_add_case_evidence_storage_bucket.sql` (48 KB, 24 `CREATE
  TABLE` statements). The name is misleading: it is the output of `supabase migration squash`, which kept the last migration's
  name. `supabase/seed.sql` records why.
- **Migrations alone give no reference data.** A fresh project built from the migrations has 27 tables, RLS on all of them and
  zero catalogue rows. The catalogue (1371 rows: 723 `court_form_library`, 113 `court_forms`, 104 `forms`, the `legal_*` rules,
  the lookups) comes from `supabase/seed.sql` plus `supabase/snapshots/20260822_catalogue_data_snapshot.sql`, loaded by
  `supabase db reset`. Without it the `test:cohort2-*` suites fail on `must be present in court_form_library`. That snapshot is
  also the only surviving copy of that data's origin.
- Migration fingerprints are taken over normalised line endings (a Windows checkout otherwise shows recorded migrations as
  pending).

### Auth

- Production: `password_min_length` 12, email confirmation required (`mailer_autoconfirm` false means confirmation is
  required), TOTP MFA on. Signup therefore depends on Resend SMTP delivering; if it stops, new users cannot finish signup.
- Staging: minimum length 6 (the browser harness signs up real accounts and a longer minimum would break it), confirmation also
  required (as of 2026-10-09). Do not copy production's hardening to staging without fixing the harness first.

## Vercel

- Production environment: the production Supabase variables. Preview environment: the staging variables, its own
  `SITE_ACCESS_PASSWORD` (not production's) and the OpenAI key. As of 2026-09-30.
- The site is behind a password gate (`middleware.ts`, cookie `cs_site_access`); it fails closed when
  `SITE_ACCESS_PASSWORD` is unset. Test harnesses use `grantSiteAccess`.
- **A branch that is not the site must never be built by Vercel.** Anything that publishes reports or data to its own branch
  carries a `vercel.json` with `{"git": {"deploymentEnabled": false}}` (see `courtsimplified-story-review.yml`). Each failed
  preview emails the owner.
- Do not run `npm run build` while a dev server is running: it overwrites `.next`, and pages hang while middleware still
  answers. Verify with `tsc --noEmit` and the suites; build when nothing is serving.

## GitHub and CI

- **Merging (owner's authority, 5 Dec 2026):** open the PR into `main` with auto-merge OFF; never push to `main`, never
  force-push, never `--admin`. Claude may push branches and merge a PR itself only when gates G1 to G8 in `docs/PLAN.md` are
  shown in the PR; legal wording and library entries are never merged by Claude. Merge with
  `gh pr merge <n> --squash --delete-branch`. Start every session from `git fetch origin main` and branch from `origin/main`.
- A live run needs a Preview (staging data), never the production URL. `case-workspace` holds a merge commit, so it cannot be
  fast-forwarded without a force-push; for a preview of main's tree push a new branch whose only commit is an empty
  `[vercel build]` commit on `origin/main`, for example `preview/live-main`.
- Claude does not start long dev servers.
- The ruleset "main must pass checks" requires `typecheck-and-build` on `main` with an EMPTY bypass list. Keep it empty:
  Claude sessions act on GitHub as the owner's own account, so a bypass for "Repository admin" lets a direct merge through.
- CI runs on pull requests into `main` with the real OpenAI key. Its billed suite runs only when the code it runs (its import
  closure, `scripts/ai/importClosureHash.mjs`) changed since it last passed, and is postponed with a warning when the OpenAI
  balance is empty (`scripts/ai/openaiCredit.mjs`).
- The walkthrough, story review, nightly AI, corpus index, retrieval eval, coverage and law exam workflows are manual-only
  (`workflow_dispatch`) because they spend the OpenAI balance (October 2026 reached about $396 against a $100 budget).
  Every AI workflow runs `scripts/ai/spendGuard.mjs` first and shows today's spend (Toronto time), warning over $15; it never
  stops a run. Reading the spend needs the repository secret `OPENAI_ADMIN_KEY`.
- Every call to a GPT-5.6+ model is sent with `prompt_cache_options: {mode: "explicit"}` and no breakpoint, so nothing is written
  to the prompt cache (`withoutCacheWrites` in `openaiClient.ts`). `npm run test:openai-cost` checks this in CI.
- As of 2026-10-04 the repository secrets `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and
  `SUPABASE_SERVICE_ROLE_KEY` resolved to **production**, so `courtsimplified-ci.yml`, `courtsimplified-nightly-ai.yml` and
  `supabase-keep-alive.yml` run with production credentials. The walkthrough reads `STAGING_SUPABASE_*` first. Not re-read
  since; NOT PROVEN today.
- Staging fills with harness accounts (`@example.test`, flagged `courtSimplifiedHarness`): `npm run db:clean-staging` (dry run)
  and `-- --confirm` delete only those, over a day old, with their files; it refuses production outright. The free plan allows
  500 MB per project.

## Secrets

- Never display, echo, print, log or commit a secret: database passwords, API keys (OpenAI, Supabase, Resend, CanLII), service
  role keys, access tokens, the site access password. Not in commands, explanations, commit messages, code comments, file
  contents or error output.
- When a command needs a secret, read it from `.env.local` or the environment inside the command. Never paste a literal value
  into a command line, and never ask the user to paste one.
- `.env.local` and `.env.diagnose` are gitignored and stay that way. Project refs are identifiers, not credentials.
- If a task cannot be done without a secret becoming visible, stop and say so.
