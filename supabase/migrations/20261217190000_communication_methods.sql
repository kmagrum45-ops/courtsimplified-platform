-- A Communication log entry holds one or more methods, and "registered mail" is a method (round of 15 Dec 2026, G5:
-- '"How" allows more than one (email and registered mail)'; the site owner said yes to this migration on 17 Dec 2026).
--
-- WHAT IT CHANGES, add only. Nothing is removed and every row stays valid:
--   1. `method` (one value, NOT NULL) may also be 'registered-mail'. Every value it allowed before is still allowed.
--   2. A new column `methods` (text[]): the entry's methods, one or more, in the order the person gave them. Each
--      existing row gets the list of its one method (`ARRAY[method]`), so 'email' becomes {email}.
--   3. `methods` is checked: at least one method, every one from the same seven values, no empty entry.
--   4. A trigger keeps the two columns agreeing on every insert and update: a row written with only `method` (the
--      site as it is today, until its next version is deployed) gets `methods = ARRAY[method]`; a row written with only
--      `methods` (the next version) gets `method = methods[1]`, so `method` stays NOT NULL and valid.
--   5. `methods` is then NOT NULL: the backfill and the trigger fill it on every row.
-- `method` is kept, not dropped: the site deployed now writes it. A later migration may drop it once nothing reads it.
--
-- SAFE TO RUN TWICE. Every step checks first or replaces what it made: ADD COLUMN IF NOT EXISTS, DROP CONSTRAINT IF
-- EXISTS before each ADD CONSTRAINT, the backfill touches only rows whose `methods` is NULL, CREATE OR REPLACE FUNCTION,
-- DROP TRIGGER IF EXISTS before CREATE TRIGGER, and SET NOT NULL on a column already NOT NULL does nothing.
--
-- APPLY ORDER. Staging (icpvzwxyjsdgyqfkwycw) first, then production (fddlpnibovkkkgboabqb), both BEFORE the pull
-- request that lets the site write several methods or 'registered-mail' is merged: that version writes `methods`, which
-- a database without this column refuses. The site deployed now keeps working after this runs (it writes `method`; the
-- trigger fills `methods`).
--
-- THE SITE'S LIST. src/lib/case-workspace/communicationLog.ts COMMUNICATION_METHODS must list the same seven values
-- (the next pull request adds 'registered-mail' there and a check that the two lists match).
--
-- ROLLBACK, once no row uses 'registered-mail' or holds more than one method: DROP TRIGGER, DROP FUNCTION, DROP COLUMN
-- "methods", and restore "workspace_communications_method" from 20260927090000_case_workspace_documents.sql.

-- 1. One method may be registered mail -------------------------------------------------------------------------------
-- Redefines the CHECK made in 20260927090000_case_workspace_documents.sql, with 'registered-mail' added.

ALTER TABLE "public"."workspace_communications"
    DROP CONSTRAINT IF EXISTS "workspace_communications_method";

ALTER TABLE "public"."workspace_communications"
    ADD CONSTRAINT "workspace_communications_method" CHECK (
        "method" = ANY (ARRAY[
            'email', 'text-message', 'phone', 'letter', 'registered-mail', 'in-person', 'other'
        ]::"text"[])
    );

-- 2. The list of methods, each existing row given its one method -----------------------------------------------------

ALTER TABLE "public"."workspace_communications"
    ADD COLUMN IF NOT EXISTS "methods" "text"[];

UPDATE "public"."workspace_communications"
    SET "methods" = ARRAY["method"]
    WHERE "methods" IS NULL;

-- 3. The list is checked --------------------------------------------------------------------------------------------

ALTER TABLE "public"."workspace_communications"
    DROP CONSTRAINT IF EXISTS "workspace_communications_methods";

ALTER TABLE "public"."workspace_communications"
    ADD CONSTRAINT "workspace_communications_methods" CHECK (
        "methods" IS NULL OR (
            "cardinality"("methods") >= 1
            AND "array_position"("methods", NULL) IS NULL
            AND "methods" <@ ARRAY[
                'email', 'text-message', 'phone', 'letter', 'registered-mail', 'in-person', 'other'
            ]::"text"[]
        )
    );

-- 4. The two columns agree on every write -----------------------------------------------------------------------------
-- A trigger function, not called by anyone directly: EXECUTE is taken from everyone (a trigger fires whatever the
-- writer's EXECUTE rights). It reads nothing but the row, and its search_path is pinned.

CREATE OR REPLACE FUNCTION "public"."workspace_communications_methods_agree"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" = ''
    AS $$
BEGIN
  -- An update that changes only `method` (the site version that writes only `method`) changes the list with it.
  IF TG_OP = 'UPDATE' AND NEW.method IS DISTINCT FROM OLD.method AND NEW.methods IS NOT DISTINCT FROM OLD.methods THEN
    NEW.methods := CASE WHEN NEW.method IS NULL THEN NULL ELSE ARRAY[NEW.method] END;
  END IF;
  -- A write with no list (that version again): the list of its one method.
  IF NEW.methods IS NULL OR cardinality(NEW.methods) = 0 THEN
    NEW.methods := CASE WHEN NEW.method IS NULL THEN NULL ELSE ARRAY[NEW.method] END;
  END IF;
  IF NEW.methods IS NOT NULL AND (NEW.method IS NULL OR NOT (NEW.method = ANY (NEW.methods))) THEN
    NEW.method := NEW.methods[1];
  END IF;
  RETURN NEW;
END;
$$;

ALTER FUNCTION "public"."workspace_communications_methods_agree"() OWNER TO "postgres";
REVOKE ALL ON FUNCTION "public"."workspace_communications_methods_agree"() FROM PUBLIC, "anon", "authenticated";

DROP TRIGGER IF EXISTS "workspace_communications_methods_agree" ON "public"."workspace_communications";

CREATE TRIGGER "workspace_communications_methods_agree"
    BEFORE INSERT OR UPDATE ON "public"."workspace_communications"
    FOR EACH ROW EXECUTE FUNCTION "public"."workspace_communications_methods_agree"();

-- 5. Every row has its list -----------------------------------------------------------------------------------------

ALTER TABLE "public"."workspace_communications"
    ALTER COLUMN "methods" SET NOT NULL;

COMMENT ON COLUMN "public"."workspace_communications"."methods" IS
    'The entry''s methods, one or more, in the order given (G5, 17 Dec 2026). "method" is kept equal to one of them by the workspace_communications_methods_agree trigger, for the site version that writes only "method".';
