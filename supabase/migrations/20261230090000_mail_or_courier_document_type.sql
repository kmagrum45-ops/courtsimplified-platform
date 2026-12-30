-- One more document type: "Registered mail or courier record" (site owner, decision 2 of 29 Dec 2026, part (b)).
-- NOT APPLIED. The site owner says yes to applying it before the pull request that carries this file is merged.
--
-- WHY. A demand letter's proof of delivery (T4's and T5's "Canada Post delivery confirmation", a tracking page, a
-- registered mail receipt) had no type of its own: people typed it "Something else" or "Invoice or receipt", so it could
-- not be told apart from a bill. The new value is `mail-or-courier-record`.
--
-- APPLY ORDER. Staging (icpvzwxyjsdgyqfkwycw) first, then production (fddlpnibovkkkgboabqb), both BEFORE the pull request
-- that carries this file is merged: the picker offers the new type, so a database without it refuses that write. The live
-- runs use staging, so staging needs it before they run.
--
-- REVERSIBLE. The change only widens what is allowed: the CHECK accepts every value it accepted before. Rolling back means
-- restoring the CHECK from 20261212180000_document_types_and_date_range.sql, once no row uses the new value.

-- The document type ------------------------------------------------------------
-- Redefines the CHECK last defined in 20261212180000_document_types_and_date_range.sql, with 'mail-or-courier-record'
-- added. documentTypes.ts must list the same values (test:workspace-catalogue reads the latest migration that defines it).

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
            'mail-or-courier-record',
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
