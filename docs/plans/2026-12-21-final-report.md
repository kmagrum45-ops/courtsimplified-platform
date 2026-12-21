# No-credit build: where everything stands (21 Dec 2026)

Nothing below is merged. Every item is NOT PROVEN live: the live runs are owed when OpenAI credit is back.

## The PRs, in merge order (each after its live runs pass)

| # | What | CI (typecheck-and-build) | Notes |
|---|---|---|---|
| #924 | T5 reading checks | FAILURE: only the billed ten-reading step; every reading returned "unavailable" in 0 s (run 50727397421), consistent with the empty balance | the reading; not touched. Rerun when credit is back |
| #925 | Stage 1 fast reading | success | the reading; not touched |
| #926 | 1a: the case check, one function (+ Part 2 item 5 document checks) | success | |
| #927 | 1b: the events record migration | success | DO NOT MERGE until applied. SQL: `supabase/migrations/20261221090000_one_events_record.sql`; the check query is in the PR description |
| feat/one-events-record | 1b: the code using it | local commit 165e3c702, not pushed | waits for #927 to be applied (its browser tests run on staging) |
| #928 | 1c: exhibit names and the exhibit book | success | |
| #929 | 1c: drafts that update | success | |
| #930 | 1d: preparation bar (on #926) | success | |
| #931 | 1d: titled source links (from main) | success | |
| #932 | 1d: "What the other side may raise" only in the strategy section (on #930) | success | |
| #933 | 1d: "Read more" folds, page 2 + analysis card (on #932) | success | |
| #934 | 1d: "Read more" on the next-step card (on #933) | success | |
| #935 | 1d: facts list on the Overview only; Forms tab links "Your case details" (from main) | success | |
| #936 | 1d: one main button: the bar's buttons secondary (on #934) | success | |

Places lists: `docs/status/places/<branch-with-dashes>.md` on each branch.

## Part 5 bullets

- Confirm page only, then the Overview: NEEDS OWNER. Grouping and the one "Yes, this is right" exist. Moving the next-step card
  off page 2 conflicts with 8 Dec decision 1 (page 2 is the one page asking the exact day, StageAnswerPanel asksExactDay) and
  changes the flow #924/#925 own.
- Facts list in one place: #935.
- One main button: #936 (the bar). Not done, needs the screens: UseSuggestion's filled "Yes" beside "Count my deadline" (the
  shared suggestion control), the Overview's "Update the analysis".
- "Read more": #933, #934. The Overview's deadlines show a date and a short name only (nothing to fold).
- Titled sources: #931.
- Preparation bar: #930.
- Strategy only in its section: #932.
- "What can happen next" lists every step: ALREADY MET in code (WhatComesNext movesForWords), no change.
- "Choose another step" grouped by side and stage: NEEDS OWNER. No step-to-stage mapping exists, and the group names would be
  new words on screen.

## Words not yet approved (shown only after the owner says yes)

- #930: "Nothing to count yet.", "Everything counted here is done.", "Fill in … on Form N", "…: no document is saved for it
  yet.", "Your limitation deadline is not counted yet: it needs a date you have confirmed."
- #932: "Case strategy (beta)".
- #935: none beyond the owner's "Your case details".

## Family plan

`docs/plans/2026-12-21-family-plan.md` (report only, no code).

## Owner decisions of 21 Dec on this report (what happens next)

1. The exact-day question stays on "Your case, together", inside the fact's line. Only the next-step card moves to the Overview,
   as its own PR after #924 and #925 merge, rebased on them.
2. "Choose another step": approved stage group names per court; a step-to-stage map built from the step map, with a CI check
   that every step has exactly one stage. Being built.
3. One filled button per screen (Overview: "Go to your next step"; "Your case, together": "Yes, this is right"); the shared
   suggestion "Yes" and "Update the analysis" become outlined; a check fails on more than one filled button. Being built.
4. #930 and #932 wording approved; the limitation sentence becomes "Your two-year deadline isn't counted yet. Confirm the date on
   Your case, together." Being changed on #930.

## The three migrations waiting for the owner

None is applied anywhere. Apply each to staging (icpvzwxyjsdgyqfkwycw) first, run its check query there, then production
(fddlpnibovkkkgboabqb), through `scripts/db/applyMigrations.ts`. Take a production dump first (no automatic backups).

**Order: #860, then D1 (#907), then #927.** That is the files' date order, and `supabase db push` refuses a file older than the
last one applied. #927 also reads #860's `methods` column when it exists, so applying #860 first lets #927 copy every method.
D1 shares no table with the other two.

### 1. #860, communication methods: `supabase/migrations/20261217190000_communication_methods.sql` (branch db/communication-methods)

What it changes (add only; nothing removed; safe to run twice):
- `workspace_communications.method` may also be `registered-mail` (CHECK `workspace_communications_method` redefined).
- New column `methods text[]`, NOT NULL; each existing row gets `ARRAY[method]`.
- CHECK `workspace_communications_methods`: at least one method, no empty entry, each from the seven values.
- Trigger `workspace_communications_methods_agree` keeps `method` and `methods` agreeing on every write, so the site deployed
  now (writes `method` only) keeps working.

Check query (read-only; written for this report, the PR had none):

```sql
-- 1. Expected 1 row: methods | ARRAY | NO
SELECT column_name, data_type, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'workspace_communications' AND column_name = 'methods';
-- 2. Expected 2 rows: workspace_communications_method, workspace_communications_methods (both c);
--    the first one's definition includes 'registered-mail'
SELECT conname, contype, pg_get_constraintdef(oid) FROM pg_constraint
WHERE conrelid = 'public.workspace_communications'::regclass AND conname IN ('workspace_communications_method', 'workspace_communications_methods')
ORDER BY conname;
-- 3. Expected 1 row: workspace_communications_methods_agree
SELECT tgname FROM pg_trigger WHERE tgrelid = 'public.workspace_communications'::regclass AND NOT tgisinternal;
-- 4. Expected: rows = the table's row count before applying; empty 0; disagree 0
SELECT count(*) AS rows,
       count(*) FILTER (WHERE methods IS NULL OR cardinality(methods) = 0) AS empty,
       count(*) FILTER (WHERE NOT (method = ANY (methods))) AS disagree
FROM public.workspace_communications;
-- 5. Expected: false, false (no one may call the trigger function directly)
SELECT has_function_privilege('anon', 'public.workspace_communications_methods_agree()', 'EXECUTE') AS anon_exec,
       has_function_privilege('authenticated', 'public.workspace_communications_methods_agree()', 'EXECUTE') AS signed_in_exec;
```

### 2. D1 (#907), a document's dated items: `supabase/migrations/20261219220000_document_dated_items.sql` (branch db/document-items)

What it changes:
- New table `public.workspace_document_items` (9 columns: id, document_id, case_id, user_id, item_date, item_date_precision,
  amount, label, created_at); a date or an amount required; month/year precision never carries a day; foreign key to the
  document on (document_id, case_id, user_id), cascade; RLS on, one SELECT policy for the owner; signed-in users write
  nothing directly (server routes write); anon has nothing.
- `workspace_documents` gains one UNIQUE constraint on (id, case_id, user_id); every row already satisfies it.
- No rows backfilled. #907's export route reads the new table, so #907 must not merge before the table exists on both.

Check query: `docs/security/check_20261219220000_document_dated_items.sql` on that branch. Expected:
(1) 9 columns as listed, only item_date, amount and label nullable; (2) 7 constraints: _case_fk f, _date_precision c,
_document_fk f, _month_precision_is_first c, _not_empty c, _pkey p, _user_fk f; (3) workspace_documents_id_case_user_key u;
(4) RLS true and 1 policy, SELECT for {authenticated}; (5) anon false x4; (5b) signed-in true, then false x4; (6) 0 rows.

### 3. #927, one record of events: `supabase/migrations/20261221090000_one_events_record.sql` (branch db/one-events-record)

What it changes:
- `case_events` gains the contact fields (occurred_at_time, contact_direction, contact_person, contact_methods, contact_details,
  contact_tracking_number, contact_answered).
- `related_document_id` points at `workspace_documents` with the owner-only composite key (stops with an error, changing
  nothing, if any old row holds a link; never clears one).
- `court_path` accepts Small Claims, Civil and Family.
- Copies every Communication log row, and every confirmed person-entered `workspace_timeline_events` row, into `case_events`
  under its own id (running twice copies nothing). Nothing deleted; dropping the old tables is a later migration.

Check query: in #927's description (one query, three rows). Expected: `workspace_communications` missing 0, different 0;
`workspace_timeline_events` missing 0, different 0 (`not_copied_by_design` counts unconfirmed suggestions and deadline rows);
`case_events: related_document_id not an upload of its owner` 0.
