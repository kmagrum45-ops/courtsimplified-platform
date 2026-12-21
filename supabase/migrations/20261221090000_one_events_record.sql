-- ===========================================================================
-- ONE RECORD OF EVENTS (Big Test 1, item 4; site owner, 19 Dec 2026, and the
-- no-credit build order of 21 Dec 2026, item 1b).
--
-- NOT APPLIED. The site owner applies it (CLAUDE.md s. 6): staging first, then
-- production, through scripts/db/applyMigrations.ts. The code that reads the new
-- columns is a separate PR that waits for this one to be applied.
--
-- The owner's words: "A contact with the other side is an event. One entry form
-- ('Add something that happened') with an optional 'This was a contact with the
-- other side' section (sent/received, who, how: email, text, phone, letter,
-- registered mail, in person, something else; tracking number; document).
-- Communication log = a filtered view of those events. Delete the separate log
-- store and form; migrate existing log rows into events."
--
-- What this file does, and nothing else:
--
--   1. case_events gains the contact fields. A contact is an ordinary event of
--      the type "Something else that happened" (other-user-described, the one
--      type that is no procedural step, so no new legal source is needed) whose
--      contact_direction is set. The Communication log is the events whose
--      contact_direction is set.
--
--   2. case_events.related_document_id points at the documents people upload
--      (workspace_documents), not the old case_documents table. No code has ever
--      written it, so every row holds NULL; if any row does not, this file stops
--      with an error rather than clear it.
--
--   3. case_events.court_path accepts the three courts cases.court_path accepts
--      (Small Claims, Civil, Family), so Family and Civil keep a timeline too.
--      The events route still refuses the procedural types outside Small Claims
--      until their vocabulary is sourced.
--
--   4. Every Communication log row is copied into case_events, with the SAME id,
--      so running the copy twice copies nothing the second time.
--
--   5. Every confirmed, person-entered row of workspace_timeline_events is copied
--      the same way. No code writes that table, and its one read
--      (app/api/workspace/organisation/route.ts, view=timeline) asks for columns
--      the table does not have (title, event_date_precision), so it has shown an
--      empty list since it was written. Unconfirmed suggestions (confirmed_at
--      NULL) and computed deadline rows are not copied: a suggestion nobody
--      confirmed is not a fact (CLAUDE.md s. 4).
--
-- What it does NOT do: delete or empty workspace_communications or
-- workspace_timeline_events. They stay, untouched, until the owner has run the
-- check query below and said the copy is right; dropping them is a later
-- migration. Nothing in this file deletes a row.
--
-- PR #860 (db/communication-methods: "methods" and registered mail on
-- workspace_communications) is the owner's decision: this file carries the same
-- seven methods on the event, so #860 is no longer needed if this is applied.
-- Whether #860 is applied first or never, the copy below reads its "methods"
-- column when it exists and the single "method" otherwise.
--
-- Safe to run again: columns and indexes are added only if missing, constraints
-- are dropped and re-added under the same names, and the copies skip ids that
-- are already there.
-- ===========================================================================


-- ---------------------------------------------------------------------------
-- 1. The contact fields
-- ---------------------------------------------------------------------------

ALTER TABLE "public"."case_events"
    ADD COLUMN IF NOT EXISTS "occurred_at_time" "text",
    ADD COLUMN IF NOT EXISTS "contact_direction" "text",
    ADD COLUMN IF NOT EXISTS "contact_person" "text",
    ADD COLUMN IF NOT EXISTS "contact_methods" "text"[],
    ADD COLUMN IF NOT EXISTS "contact_details" "text",
    ADD COLUMN IF NOT EXISTS "contact_tracking_number" "text",
    ADD COLUMN IF NOT EXISTS "contact_answered" boolean;

COMMENT ON COLUMN "public"."case_events"."occurred_at_time" IS
    'The time of day the person gave, in their words (as workspace_communications.occurred_at_time held it). NULL when none was given.';
COMMENT ON COLUMN "public"."case_events"."contact_direction" IS
    'Set only on a contact with the other side: sent (the person reached out) or received. The Communication log is the live events where this is set.';
COMMENT ON COLUMN "public"."case_events"."contact_person" IS
    'Who the contact was with, as the person wrote it. NULL when not given.';
COMMENT ON COLUMN "public"."case_events"."contact_methods" IS
    'How: one or more of the seven methods, in the order given. Required on a contact, absent otherwise.';
COMMENT ON COLUMN "public"."case_events"."contact_details" IS
    'The number, email address or mailing address used, as the person wrote it ("Phoned Derek Holloway (613-555-0188). No answer."). NULL when not given.';
COMMENT ON COLUMN "public"."case_events"."contact_tracking_number" IS
    'A registered mail or courier tracking number, as the person wrote it. NULL when not given.';
COMMENT ON COLUMN "public"."case_events"."contact_answered" IS
    'false only when the person said nobody answered (an unanswered call reads "Phoned X. No answer."). NULL when not said; never inferred.';

ALTER TABLE "public"."case_events"
    DROP CONSTRAINT IF EXISTS "case_events_contact_direction_check";
ALTER TABLE "public"."case_events"
    ADD CONSTRAINT "case_events_contact_direction_check" CHECK (
        "contact_direction" IS NULL
        OR "contact_direction" = ANY (ARRAY['sent', 'received']::"text"[])
    );

ALTER TABLE "public"."case_events"
    DROP CONSTRAINT IF EXISTS "case_events_contact_methods_check";
ALTER TABLE "public"."case_events"
    ADD CONSTRAINT "case_events_contact_methods_check" CHECK (
        "contact_methods" IS NULL OR (
            "cardinality"("contact_methods") >= 1
            AND "array_position"("contact_methods", NULL) IS NULL
            AND "contact_methods" <@ ARRAY[
                'email', 'text-message', 'phone', 'letter', 'registered-mail', 'in-person', 'other'
            ]::"text"[]
        )
    );

-- A contact has its methods; a row that is not a contact carries no contact field.
ALTER TABLE "public"."case_events"
    DROP CONSTRAINT IF EXISTS "case_events_contact_fields_together";
ALTER TABLE "public"."case_events"
    ADD CONSTRAINT "case_events_contact_fields_together" CHECK (
        CASE WHEN "contact_direction" IS NULL THEN
            "contact_person" IS NULL AND "contact_methods" IS NULL AND "contact_details" IS NULL
            AND "contact_tracking_number" IS NULL AND "contact_answered" IS NULL
        ELSE
            "contact_methods" IS NOT NULL
        END
    );

-- The Communication log's read: the live contacts of one case.
CREATE INDEX IF NOT EXISTS "case_events_case_id_contacts_idx"
    ON "public"."case_events" USING "btree" ("case_id")
    WHERE ("contact_direction" IS NOT NULL AND "retracted_at" IS NULL);


-- ---------------------------------------------------------------------------
-- 2. related_document_id points at the documents people upload
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "public"."case_events" e
    WHERE e."related_document_id" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "public"."workspace_documents" d
        WHERE d."id" = e."related_document_id" AND d."user_id" = e."user_id"
      )
  ) THEN
    RAISE EXCEPTION 'case_events rows hold a related_document_id that is not one of their owner''s uploaded documents. Nothing was changed. Run: SELECT id, case_id, related_document_id FROM public.case_events WHERE related_document_id IS NOT NULL;';
  END IF;
END
$$;

ALTER TABLE "public"."case_events"
    DROP CONSTRAINT IF EXISTS "case_events_related_document_id_fkey";
ALTER TABLE "public"."case_events"
    DROP CONSTRAINT IF EXISTS "case_events_related_document_owner_fk";

ALTER TABLE "public"."case_events"
    ADD CONSTRAINT "case_events_related_document_id_fkey"
    FOREIGN KEY ("related_document_id") REFERENCES "public"."workspace_documents"("id") ON DELETE SET NULL;
-- The owner's own document only (the pattern of 20261002090000_close_rls_gaps.sql, F3).
ALTER TABLE "public"."case_events"
    ADD CONSTRAINT "case_events_related_document_owner_fk"
    FOREIGN KEY ("related_document_id", "user_id")
    REFERENCES "public"."workspace_documents"("id", "user_id") ON DELETE SET NULL ("related_document_id");

COMMENT ON COLUMN "public"."case_events"."related_document_id" IS
    'The uploaded document (workspace_documents) this event is about or comes from, chosen by the person. NULL when none.';


-- ---------------------------------------------------------------------------
-- 3. The three courts
-- ---------------------------------------------------------------------------

ALTER TABLE "public"."case_events"
    DROP CONSTRAINT IF EXISTS "case_events_court_path_check";
ALTER TABLE "public"."case_events"
    ADD CONSTRAINT "case_events_court_path_check" CHECK (
        "court_path" = ANY (ARRAY['small-claims', 'civil', 'family']::"text"[])
    );


-- ---------------------------------------------------------------------------
-- 4. The Communication log's rows, copied
-- ---------------------------------------------------------------------------
-- Each row becomes an event of the person's own (source user-stated), dated the
-- day they picked (exact), with their words as its description and the
-- Communication log's own headline as its title ("Sent to Ms Tremblay by email",
-- communicationLog.ts toEntry). The site builds the line it shows from the
-- contact fields, so the stored title is only what a plain read of the row sees.
-- metadata.copiedFrom names the table it came from.

DO $$
DECLARE
  methods_sql text;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'workspace_communications' AND column_name = 'methods'
  ) THEN
    methods_sql := 'COALESCE(NULLIF(c."methods", ''{}''::text[]), ARRAY[c."method"])';
  ELSE
    methods_sql := 'ARRAY[c."method"]';
  END IF;

  EXECUTE format($copy$
    INSERT INTO "public"."case_events" (
        "id", "case_id", "user_id", "event_type", "court_path", "title", "description",
        "occurred_at_raw", "occurred_at_normalized", "date_certainty", "source",
        "related_document_id", "metadata", "created_at",
        "occurred_at_time", "contact_direction", "contact_person", "contact_methods"
    )
    SELECT
        c."id", c."case_id", c."user_id", 'other-user-described', k."court_path",
        (CASE c."direction" WHEN 'sent' THEN 'Sent' ELSE 'Received' END)
          || CASE WHEN NULLIF(btrim(c."other_party"), '') IS NULL THEN ''
                  ELSE CASE c."direction" WHEN 'sent' THEN ' to ' ELSE ' from ' END || btrim(c."other_party") END
          || ' by ' || CASE c."method"
                         WHEN 'email' THEN 'email'
                         WHEN 'text-message' THEN 'text message'
                         WHEN 'phone' THEN 'phone call'
                         WHEN 'letter' THEN 'letter'
                         WHEN 'registered-mail' THEN 'registered mail'
                         WHEN 'in-person' THEN 'in person'
                         ELSE 'something else' END,
        c."summary",
        to_char(c."occurred_on", 'FMMonth FMDD, YYYY'), c."occurred_on", 'exact', 'user-stated',
        c."document_id", jsonb_build_object('copiedFrom', 'workspace_communications'), c."created_at",
        NULLIF(btrim(c."occurred_at_time"), ''), c."direction", NULLIF(btrim(c."other_party"), ''), %s
    FROM "public"."workspace_communications" c
    JOIN "public"."cases" k ON k."id" = c."case_id" AND k."user_id" = c."user_id"
    ON CONFLICT ("id") DO NOTHING
  $copy$, methods_sql);
END
$$;


-- ---------------------------------------------------------------------------
-- 5. The confirmed rows of workspace_timeline_events, copied
-- ---------------------------------------------------------------------------
-- A day keeps its day (exact); a month or a year keeps only its words, with no
-- picked date (approximate), as a month from the story is saved
-- (storyEvents.ts savedEventRequest).

INSERT INTO "public"."case_events" (
    "id", "case_id", "user_id", "event_type", "court_path", "title", "description",
    "occurred_at_raw", "occurred_at_normalized", "date_certainty", "source",
    "related_document_id", "metadata", "created_at"
)
SELECT
    t."id", t."case_id", t."user_id", 'other-user-described', k."court_path",
    t."description", NULL,
    CASE t."date_precision"
      WHEN 'day' THEN to_char(t."event_date", 'FMMonth FMDD, YYYY')
      WHEN 'month' THEN to_char(t."event_date", 'FMMonth YYYY')
      ELSE to_char(t."event_date", 'YYYY') END,
    CASE WHEN t."date_precision" = 'day' THEN t."event_date" END,
    CASE WHEN t."date_precision" = 'day' THEN 'exact' ELSE 'approximate' END,
    CASE WHEN t."source" = 'document' AND t."document_id" IS NOT NULL THEN 'confirmed-from-document' ELSE 'user-stated' END,
    t."document_id",
    jsonb_build_object('copiedFrom', 'workspace_timeline_events', 'eventType', t."event_type", 'source', t."source"),
    t."created_at"
FROM "public"."workspace_timeline_events" t
JOIN "public"."cases" k ON k."id" = t."case_id" AND k."user_id" = t."user_id"
WHERE t."confirmed_at" IS NOT NULL
  AND t."source" <> 'deadline-engine'
ON CONFLICT ("id") DO NOTHING;


-- ===========================================================================
-- CHECK QUERY, for the owner to run after applying (read-only). Every number in
-- the "missing" and "different" columns must be 0; "not copied by design" counts
-- the timeline rows left out on purpose (unconfirmed suggestions and computed
-- deadlines).
--
-- WITH comm AS (
--   SELECT c.*, e.id AS event_id,
--          (e.occurred_at_normalized IS DISTINCT FROM c.occurred_on
--           OR e.contact_direction IS DISTINCT FROM c.direction
--           OR e.description IS DISTINCT FROM c.summary
--           OR e.related_document_id IS DISTINCT FROM c.document_id
--           OR e.case_id IS DISTINCT FROM c.case_id
--           OR e.user_id IS DISTINCT FROM c.user_id
--           OR NOT (c.method = ANY (e.contact_methods))) AS differs
--   FROM public.workspace_communications c
--   LEFT JOIN public.case_events e ON e.id = c.id
-- ), tl AS (
--   SELECT t.*, e.id AS event_id,
--          (t.confirmed_at IS NOT NULL AND t.source <> 'deadline-engine') AS should_copy,
--          (e.title IS DISTINCT FROM t.description
--           OR e.related_document_id IS DISTINCT FROM t.document_id
--           OR (t.date_precision = 'day' AND e.occurred_at_normalized IS DISTINCT FROM t.event_date)) AS differs
--   FROM public.workspace_timeline_events t
--   LEFT JOIN public.case_events e ON e.id = t.id
-- )
-- SELECT 'workspace_communications' AS store,
--        count(*) AS rows,
--        count(*) FILTER (WHERE event_id IS NULL) AS missing,
--        count(*) FILTER (WHERE event_id IS NOT NULL AND differs) AS different,
--        0 AS not_copied_by_design
-- FROM comm
-- UNION ALL
-- SELECT 'workspace_timeline_events',
--        count(*),
--        count(*) FILTER (WHERE should_copy AND event_id IS NULL),
--        count(*) FILTER (WHERE should_copy AND event_id IS NOT NULL AND differs),
--        count(*) FILTER (WHERE NOT should_copy)
-- FROM tl
-- UNION ALL
-- SELECT 'case_events: related_document_id not an upload of its owner',
--        count(*), count(*), 0, 0
-- FROM public.case_events e
-- WHERE e.related_document_id IS NOT NULL
--   AND NOT EXISTS (SELECT 1 FROM public.workspace_documents d
--                   WHERE d.id = e.related_document_id AND d.user_id = e.user_id);
-- ===========================================================================
