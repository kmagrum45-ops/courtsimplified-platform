-- Three more document types and a date range for a document (round of 10 Dec 2026, Part 2.2; the site
-- owner said yes to this migration on 12 Dec 2026).
--
-- WHY. The round asked for "Bill of sale", "Advertisement", "Notice from the court" and "Photos of the work
-- or damage" ("check the list first, add only what's missing"), and for a document to carry a date range
-- (T1's texts run from August 10 to September 10). The list already has "Photo or video" ("A picture of
-- damage, a place, an object, or a screen"), so photos of the work or damage are that type and no new value
-- is added for them. The other three are new values. A range is a second day, `user_date_end`.
--
-- APPLY ORDER. Staging (icpvzwxyjsdgyqfkwycw) first, then production (fddlpnibovkkkgboabqb), both BEFORE the
-- pull request that carries this file is merged: the picker offers the new types and the document routes read
-- and write `user_date_end`, so a database without them refuses those writes. The live runs use staging, so
-- staging needs it before they run.
--
-- REVERSIBLE. Both changes only widen what is allowed: the CHECK accepts every value it accepted before, and
-- the new column is nullable with no default. Rolling back means dropping the column and restoring the CHECK
-- from 20261007090000_court_decisions_and_canlii.sql, once no row uses the new values.

-- 1. The document type ------------------------------------------------------
-- Redefines the CHECK last defined in 20261007090000_court_decisions_and_canlii.sql, with 'bill-of-sale',
-- 'advertisement' and 'court-notice' added. documentTypes.ts must list the same values (test:workspace-catalogue
-- reads the latest migration that defines it).

ALTER TABLE "public"."workspace_documents"
    DROP CONSTRAINT IF EXISTS "workspace_documents_type_in_catalogue";

ALTER TABLE "public"."workspace_documents"
    ADD CONSTRAINT "workspace_documents_type_in_catalogue" CHECK (
        "user_type" IS NULL OR "user_type" = ANY (ARRAY[
            'contract-agreement',
            'bill-of-sale',
            'invoice-receipt',
            'bank-or-transfer-record',
            'letter-demand-letter',
            'email-or-text-message',
            'advertisement',
            'photo-or-video',
            'court-form',
            'court-notice',
            'court-order-endorsement',
            'proof-of-service',
            'witness-statement',
            'estimate-quote',
            'insurance-document',
            'court-decision',
            'other'
        ]::"text"[])
    );

-- 2. A date range -------------------------------------------------------------
-- `user_date` stays the first (or only) day; `user_date_end` is the last day of a range. A range is whole days
-- only (a month-precision start already stands for a whole month), and its end is never before its start.

ALTER TABLE "public"."workspace_documents"
    ADD COLUMN IF NOT EXISTS "user_date_end" "date";

ALTER TABLE "public"."workspace_documents"
    DROP CONSTRAINT IF EXISTS "workspace_documents_date_range";

ALTER TABLE "public"."workspace_documents"
    ADD CONSTRAINT "workspace_documents_date_range" CHECK (
        "user_date_end" IS NULL
        OR (
            "user_date" IS NOT NULL
            AND "user_date_precision" = 'day'
            AND "user_date_end" >= "user_date"
        )
    );
