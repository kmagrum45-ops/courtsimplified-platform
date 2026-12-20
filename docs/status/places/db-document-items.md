# Places: a document's dated items after its first (D1, migration only)

## The fact

A document can hold more than one dated item. Site owner, round of 18 Dec 2026, D1: "A document can hold more than one
dated item ("Another date and amount in this document"): T1's A4 has the Sep 9 invoice and the Sep 5 tow; T2's C7 has
the conference and "received Dec 8"; C1 has issued Nov 6 and served Nov 13." On 19 Dec 2026 the owner asked for the
migration on its own pull request, NOT applied: the owner applies it (after 20261217190000_communication_methods.sql,
#860) once checked.

This branch adds the STORE only. The screens that offer, save and show the items come in a later pull request, after
the table exists on both databases.

Courts: every court (documents are the same for all three).

## Every place

Stored (2):
- `supabase/migrations/20261219220000_document_dated_items.sql:1` new table `workspace_document_items` (date, precision,
  amount, label; tied to its document, case and owner by one foreign key; the owner reads their own rows and only server routes write, as every workspace table (close_rls_gaps F4); anon revoked). The first item
  stays in `workspace_documents.user_date` / `amount`, unchanged.
- `supabase/migrations/20261219220000_document_dated_items.sql:46` one UNIQUE constraint on `workspace_documents`
  (`id`, `case_id`, `user_id`) so the foreign key can name all three. No row is changed or backfilled.

Read (1):
- `app/api/workspace/export/route.ts:57` `EXPORTED_TABLES` lists the table: a person's export includes their items
  (test:workspace-export requires every table holding a person's data to be exported).

Documented (1):
- `docs/data-map.md:27` the store's row in "What the workspace holds".

Shown: none yet (the later pull request). Worked out: none yet.

Check query (read only, for the owner after applying): `docs/security/check_20261219220000_document_dated_items.sql`.

## Owner

The table `workspace_document_items` owns the dated items after a document's first; `workspace_documents` keeps owning
the first.

## How searched

- `grep -rn "workspace_documents" src app` (20 files) for the readers of a document's date and amount; none changes.
- `grep -lE "supabase/migrations|docs/security" scripts/verification/*.ts`: the 17 suites reading migrations, all run;
  test:workspace-export named the export and the data map.
- `src/lib/case-system/storage/storyDataRegistry.ts` TABLES lists tables the site WRITES; nothing writes this one yet,
  so it is added with the code that writes it.
