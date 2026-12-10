/**
 * THE ONE CONFIRMATION every gate reads (site owner, 10 Dec 2026, round 0.3): "Yes, this is right" on "Your case, together".
 *
 * The owner's Chrome tests: after "Yes, this is right", "Check my case file" and the Exhibit book still refused with "Answer
 * the initial questions, review your information and confirm it…". The guidance gate (security/intakeGuidanceGate.ts) read
 * the review's own confirm and, on most routes, also wanted a saved AI analysis made for it, which a Small Claims case never
 * has: its next step is built from the record by rules (flow/stepFromRecord.ts). Eleven routes refused every Small Claims
 * case, whatever the person pressed.
 *
 * Now:
 *   - Small Claims is confirmed once page 1 is finished (the review stamp its "Show me my case" writes, kept only as the
 *     revision the later checks compare) and no fact read from the story still waits on "Yes, this is right" (the case
 *     file's storyPendingAnswers; that Yes clears them). A case whose story gave nothing to confirm has nothing waiting.
 *   - Civil and Family keep their review's Confirm, their only confirmation.
 *   - Whether guidance needs a saved AI analysis is decided here, once, by the court (needsSavedAnalysis), never by each
 *     route.
 */
import { confirmedIntakeRevision } from "./intakeReview";
import { caseFileOfMaster } from "./caseFile/caseFileOfMaster";
import { stepFromRecordOnly } from "./flow/stepFromRecord";

/** What a case's confirmation stands at: its confirmed revision, or what it still waits on. */
export type CaseConfirmation =
  | { revision: string; waiting: null }
  /** "intake": page 1 (Small Claims) or the review (civil, Family) is not finished; "yes": a story fact waits on "Yes, this is right". */
  | { revision: null; waiting: "intake" | "yes" };

/** Read from the whole saved case (master_result): the case file is built from all of it, so a part could miss a waiting fact. */
export function caseConfirmation(master: unknown, court: string | null | undefined, caseId?: string): CaseConfirmation {
  const revision = confirmedIntakeRevision(master, court, caseId);
  if (!revision) return { revision: null, waiting: "intake" };
  if (stepFromRecordOnly(court) && Object.keys(caseFileOfMaster(master, court).storyPendingAnswers ?? {}).length > 0) return { revision: null, waiting: "yes" };
  return { revision, waiting: null };
}

/** Whether a guidance route here needs a saved AI analysis made for the confirmed answers: never where the next step is built from the record. */
export const needsSavedAnalysis = (court: string | null | undefined): boolean => !stepFromRecordOnly(court);
