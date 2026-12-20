-- Read-only check for 20261219220000_document_dated_items.sql (D1). Run after applying, on staging and then
-- production. Changes nothing. Expected results are on each query; anything else means the migration is not as written.

-- 1. The table's columns, in order. Expected 9 rows:
--    id uuid NO | document_id uuid NO | case_id uuid NO | user_id uuid NO | item_date date YES |
--    item_date_precision text NO | amount numeric YES | label text YES | created_at timestamp with time zone NO
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'workspace_document_items'
ORDER BY ordinal_position;

-- 2. Its constraints. Expected 7 rows: workspace_document_items_case_fk (f), _date_precision (c), _document_fk (f),
--    _month_precision_is_first (c), _not_empty (c), _pkey (p), _user_fk (f).
SELECT conname, contype
FROM pg_constraint
WHERE conrelid = 'public.workspace_document_items'::regclass
  AND contype <> 'n'  -- Postgres 17 also lists NOT NULL constraints (query 1 shows them)
ORDER BY conname;

-- 3. The one change to an existing table. Expected 1 row: workspace_documents_id_case_user_key, u.
SELECT conname, contype
FROM pg_constraint
WHERE conrelid = 'public.workspace_documents'::regclass AND conname = 'workspace_documents_id_case_user_key';

-- 4. RLS on, and its one policy (only server routes write, as every workspace table). Expected: true; then 1 row,
--    SELECT, {authenticated}.
SELECT relrowsecurity FROM pg_class WHERE oid = 'public.workspace_document_items'::regclass;
SELECT cmd, roles
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'workspace_document_items'
ORDER BY cmd;

-- 5. anon has no access. Expected: false, false, false, false.
SELECT has_table_privilege('anon', 'public.workspace_document_items', 'SELECT') AS anon_select,
       has_table_privilege('anon', 'public.workspace_document_items', 'INSERT') AS anon_insert,
       has_table_privilege('anon', 'public.workspace_document_items', 'UPDATE') AS anon_update,
       has_table_privilege('anon', 'public.workspace_document_items', 'DELETE') AS anon_delete;

-- 5b. A signed-in user reads, and writes nothing directly. Expected: true, false, false, false, false.
SELECT has_table_privilege('authenticated', 'public.workspace_document_items', 'SELECT') AS signed_in_select,
       has_table_privilege('authenticated', 'public.workspace_document_items', 'INSERT') AS signed_in_insert,
       has_table_privilege('authenticated', 'public.workspace_document_items', 'UPDATE') AS signed_in_update,
       has_table_privilege('authenticated', 'public.workspace_document_items', 'DELETE') AS signed_in_delete,
       has_table_privilege('authenticated', 'public.workspace_document_items', 'TRUNCATE') AS signed_in_truncate;

-- 6. Nothing was backfilled. Expected: 0 (until the code that writes items ships).
SELECT count(*) AS items FROM public.workspace_document_items;
