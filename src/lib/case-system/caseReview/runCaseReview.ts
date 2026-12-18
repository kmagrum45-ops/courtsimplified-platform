/**
 * One case review: deterministic findings always, AI-located findings when the
 * scope switch is on and the model is available. Pure apart from the injected
 * locator, so the suite runs it offline.
 */

import { isInScope } from "../policy/a2iScope";
import { caseFileText, deterministicFindings, reviewCovered, type CaseReviewFinding, type ConfirmedCaseFile, type ReviewCovered } from "./caseReview";
import { locateCaseReviewFindings } from "./caseReviewModel";

/** A record longer than this is reviewed deterministically only. */
export const MAX_REVIEW_TEXT_CHARS = 20_000;

export type CaseReviewResult = {
  findings: CaseReviewFinding[];
  /** False when the AI half did not run or failed -- shown so nothing implies a full read happened. */
  aiRan: boolean;
  /** What the check read, in counts (E8). */
  covered: ReviewCovered;
};

export async function runCaseReview(
  file: ConfirmedCaseFile,
  apiKey: string | null,
  locate: typeof locateCaseReviewFindings = locateCaseReviewFindings,
): Promise<CaseReviewResult> {
  const fixed = deterministicFindings(file);
  const covered = reviewCovered(file);
  if (!isInScope("caseReviewGaps") || !apiKey) return { findings: fixed, aiRan: false, covered };

  const text = caseFileText(file);
  if (!text || text.length > MAX_REVIEW_TEXT_CHARS) return { findings: fixed, aiRan: false, covered };

  try {
    const located = await locate(file, apiKey);
    return { findings: [...fixed, ...located], aiRan: true, covered };
  } catch {
    return { findings: fixed, aiRan: false, covered };
  }
}
