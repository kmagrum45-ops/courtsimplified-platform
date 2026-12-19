-- More than one dated item in a document (round of 18 Dec 2026, D1; the site owner asked on 19 Dec 2026 for this
-- migration to be written on its own pull request and NOT applied: the owner applies it after checking).
--
-- WHY. The owner's D1: "A document can hold more than one dated item ("Another date and amount in this document"):
-- T1's A4 has the Sep 9 invoice and the Sep 5 tow; T2's C7 has the conference and "received Dec 8"; C1 has issued
-- Nov 6 and served Nov 13." A document row holds ONE date (`user_date`, with `user_date_precision` and, since
-- 20261212180000, a range end `user_date_end`) and ONE `amount`. A second dated item has nowhere to go. This adds a
-- table for the items after the first: each is a day (or month, or year), an amount, or both, with the person's own
-- words for what it is.
--
-- THE FIRST ITEM STAYS WHERE IT IS. `workspace_documents.user_date` / `amount` remain the document's own date and
-- amount, read by the exhibit order, the chronology and every screen that reads them today. Nothing is moved, so no
-- reader changes and no row is rewritten. This table holds only the ADDITIONAL items a person confirms.
--
-- NO BACKFILL. No existing row is changed or copied. The table starts empty; the only change to an existing table is
-- a UNIQUE constraint on workspace_documents ("id", "case_id", "user_id"), which every row already satisfies because
-- "id" is the primary key. It exists only so the foreign key below can require that an item's case and owner are its
-- document's case and owner.
--
-- THE EXPORT READS IT. app/api/workspace/export/route.ts lists this table (test:workspace-export requires every
-- table holding a person's data to be exported and in docs/data-map.md), and an export whose read fails gives the
-- person an error. So the pull request carrying this file is merged only AFTER it is applied to both databases.
--
-- APPLY ORDER. After 20261217190000_communication_methods.sql (#860): that file is dated earlier, and `supabase db
-- push` refuses a migration older than the last one applied unless told to include it. The two touch different tables
-- (#860 only workspace_communications), so neither needs the other's columns. Staging (icpvzwxyjsdgyqfkwycw) first,
-- then production (fddlpnibovkkkgboabqb). The code that reads and writes this table comes in a later pull request,
-- merged only after this is applied to both, because a database without the table refuses its writes.
--
-- REVERSIBLE. `DROP TABLE "public"."workspace_document_items";` then
-- `ALTER TABLE "public"."workspace_documents" DROP CONSTRAINT "workspace_documents_id_case_user_key";`.
-- Dropping the table loses only items people added after the code shipped.

-- 1. Let an item name its document, case and owner together ------------------------------------------------------

-- Added only when missing: once the items' foreign key depends on it, it cannot be dropped and re-added, so a second
-- run of this file leaves it as it is.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'public.workspace_documents'::regclass
          AND conname = 'workspace_documents_id_case_user_key'
    ) THEN
        ALTER TABLE "public"."workspace_documents"
            ADD CONSTRAINT "workspace_documents_id_case_user_key" UNIQUE ("id", "case_id", "user_id");
    END IF;
END
$$;

-- 2. The items ----------------------------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "public"."workspace_document_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,

    "document_id" "uuid" NOT NULL,
    -- Denormalised so the RLS policies need no join (as workspace_document_text does); the composite foreign key
    -- below keeps them equal to the document's own.
    "case_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,

    -- The item's day, as precise as the document gives it (the same rule as workspace_documents.user_date).
    "item_date" "date",
    "item_date_precision" "text" DEFAULT 'day'::"text" NOT NULL,

    "amount" numeric(12, 2),

    -- The person's own words for what this item is ("the tow", "served"). Never model prose.
    "label" "text",

    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,

    CONSTRAINT "workspace_document_items_pkey" PRIMARY KEY ("id"),

    -- The item belongs to its document, and to that document's case and owner: deleting the document (or the case,
    -- or the account) deletes its items, so nothing is left behind.
    CONSTRAINT "workspace_document_items_document_fk"
        FOREIGN KEY ("document_id", "case_id", "user_id")
        REFERENCES "public"."workspace_documents"("id", "case_id", "user_id")
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT "workspace_document_items_case_fk"
        FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE CASCADE,
    CONSTRAINT "workspace_document_items_user_fk"
        FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE,

    -- An item is a date, an amount, or both: never an empty row.
    CONSTRAINT "workspace_document_items_not_empty"
        CHECK ("item_date" IS NOT NULL OR "amount" IS NOT NULL),

    CONSTRAINT "workspace_document_items_date_precision" CHECK (
        "item_date_precision" = ANY (ARRAY['day', 'month', 'year']::"text"[])
    ),

    -- A month or year must not carry a day the document never gave (workspace_documents_month_precision_is_first).
    CONSTRAINT "workspace_document_items_month_precision_is_first"
        CHECK (
            "item_date" IS NULL
            OR "item_date_precision" = 'day'
            OR ("item_date_precision" = 'month' AND EXTRACT(DAY FROM "item_date") = 1)
            OR (
                "item_date_precision" = 'year'
                AND EXTRACT(DAY FROM "item_date") = 1
                AND EXTRACT(MONTH FROM "item_date") = 1
            )
        )
);

CREATE INDEX IF NOT EXISTS "workspace_document_items_document_idx"
    ON "public"."workspace_document_items" ("document_id", "item_date" NULLS LAST);

CREATE INDEX IF NOT EXISTS "workspace_document_items_case_date_idx"
    ON "public"."workspace_document_items" ("case_id", "item_date" NULLS LAST);

COMMENT ON TABLE "public"."workspace_document_items" IS
    'Dated items in a document after its first (round of 18 Dec 2026, D1): a date, an amount or both, with the person''s own label.';

-- 3. RLS: own rows only, four policies, as every workspace table ------------------------------------------------

ALTER TABLE "public"."workspace_document_items" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "workspace_document_items_select_own" ON "public"."workspace_document_items";
CREATE POLICY "workspace_document_items_select_own" ON "public"."workspace_document_items"
    FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));
DROP POLICY IF EXISTS "workspace_document_items_insert_own" ON "public"."workspace_document_items";
CREATE POLICY "workspace_document_items_insert_own" ON "public"."workspace_document_items"
    FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
DROP POLICY IF EXISTS "workspace_document_items_update_own" ON "public"."workspace_document_items";
CREATE POLICY "workspace_document_items_update_own" ON "public"."workspace_document_items"
    FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"()))
    WITH CHECK (("user_id" = "auth"."uid"()));
DROP POLICY IF EXISTS "workspace_document_items_delete_own" ON "public"."workspace_document_items";
CREATE POLICY "workspace_document_items_delete_own" ON "public"."workspace_document_items"
    FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));

REVOKE ALL ON TABLE "public"."workspace_document_items" FROM "anon";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "public"."workspace_document_items" TO "authenticated";
GRANT ALL ON TABLE "public"."workspace_document_items" TO "service_role";
