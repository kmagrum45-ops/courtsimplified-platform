/**
 * The record the case list (My cases) builds from the columns it reads of each case (DASHBOARD_CASE_COLUMNS, in
 * app/dashboard/page.tsx, where the case-file guard lists the columns it reads).
 *
 * ONLY THE PARTS OF EACH CASE THE CARDS SHOW (2026-10-14, run 38525903567). This read every case's whole master_result --
 * the analysis, the intake, the reading, several copies of each -- to show a stage, a draft count and the other party's
 * name. PostgREST's JSON paths read just those parts.
 *
 * The whole intake checkpoint is one of them (round 0.3 leftovers, 10 Dec 2026): the one confirmation
 * (intakeReview.ts intakeIsConfirmed) keeps a Small Claims case confirmed after a change only while page 1 is finished,
 * which it reads from the checkpoint's sections. With only the checkpoint's ids, every Small Claims case changed after
 * page 1 read "not confirmed" here while its case page read "confirmed" (the review of the leftovers PR, B1).
 * test:intake-guidance-gate reads those columns from the page, builds this record from a full case through them, and asks
 * for the same answer as the full case.
 */
import type { CaseRecord } from "../cases/_components/CaseHomeContext";

/**
 * The case as My cases holds it, built from the column list alone: a column read from the case's own columns stays on the
 * case; one read from master_result (`alias:master_result->key`, each alias the key's own name) goes back into
 * master_result under its alias, unless it is empty (missing, null, or a blank title). No fact is named here, so the column
 * list is the one place that says what My cases reads.
 */
export function dashboardRecordOf(row: Record<string, unknown>, columns: string): CaseRecord {
  const record: Record<string, unknown> = {};
  const master: Record<string, unknown> = {};
  for (const part of columns.split(",")) {
    const [alias, expression = alias] = part.split(":");
    const value = row[alias];
    if (!expression.startsWith("master_result->")) record[alias] = value;
    else if (value !== null && value !== undefined && !(typeof value === "string" && !value.trim())) master[alias] = value;
  }
  return { ...record, master_result: master } as CaseRecord;
}
