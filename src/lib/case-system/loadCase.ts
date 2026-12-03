/**
 * THE ONE LOADER OF A PERSON'S CASE (site owner, 3 Dec 2026: Phase 1 (a) of docs/status/one-record-audit.md on
 * status/lane-a). Every page that shows one case reads it from the server here: the case page (app/cases/[id]/layout.tsx),
 * and page 1, page 2 and the builder through the intake recovery (intakeCheckpoint.ts loadCheckpointCase).
 *
 * Until now the case page and the two pages each read the case their own way:
 * - the case page waited for the person's saves still on their way and tried a failed read three times;
 * - the two pages did neither, so a read could miss an answer just saved, and one failed read said "could not be loaded".
 *
 * One read, the careful one:
 * - wait for this case's saves still on their way (positionSave.ts positionSavesSettled; walkthrough 2026-10-13, R4: a read
 *   before the save landed asked for the answer again);
 * - read the row by its id AND its owner (the database's row rules say the same; this makes it plain);
 * - try a failed read twice more before saying so (2026-10-08: a reload was told its case "may have been deleted").
 *
 * A missing case is `data: null` with no error: the caller says what that means on its page.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { CASE_REQUEST_TIMEOUT_MS, positionSavesSettled } from "../../../app/builder/_components/positionSave";

type Db = Pick<SupabaseClient, "from">;

/** `columns`: what the caller reads, named by the caller (each page's own list; the loader holds none). */
/** `settleSaves: false`: for a caller that shows this case's unsaved position parts itself (the builder pages, through
 *  positionSave.ts withReplayedPosition). Waiting here first sent them and took them before that caller could show them,
 *  so a date answered just before a reload was gone after it (story-pack "28oct lost save", CI on #641, 3 Dec 2026). */
export async function loadOwnedCase<T>(db: Db, caseId: string, ownerId: string, options: { columns: string; retries?: number; settleSaves?: boolean }): Promise<{ data: T | null; error: { message: string } | null }> {
  if (options.settleSaves !== false) await positionSavesSettled(caseId);
  const read = async () => {
    const { data, error } = await db.from("cases").select(options.columns).eq("id", caseId).eq("user_id", ownerId)
      .abortSignal(AbortSignal.timeout(CASE_REQUEST_TIMEOUT_MS)).maybeSingle();
    return { data: (data ?? null) as T | null, error: error ? { message: error.message } : null };
  };
  let result = await read();
  for (let attempt = 1; result.error && attempt <= (options.retries ?? 2); attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1_500 * attempt));
    result = await read();
  }
  return result;
}
