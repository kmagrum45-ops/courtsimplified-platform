"use client";

/**
 * THE NEW SMALL CLAIMS FLOW'S ONE RECORD (site owner, 26 Nov 2026). Every step reads the case through this hook only: the
 * case file (caseFile.ts caseFileOf, from the tab's checkpoint and the saved case), with the story's facts added as
 * stated in the story (flow/storyStated.ts; the AI reading only for a signed-in person), and the person's choices on the
 * Understood step's offers. A step never keeps its own copy of what is answered.
 *
 * storyFitReading: whether page 2 is asking for the story fit right now (useStoryFit.ts); the fit itself is in the case
 * file (flow.storyFit), like everything else.
 */
import { useIntakeRecovery, useIntakeReviewView } from "../../_components/IntakeRecovery";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import { flowCaseFileOf } from "../../../src/lib/case-system/flow/flowCaseFile";
import { useStoryFitReading } from "./useStoryFit";

export function useFlowRecord(): { record: CaseFile | null; recovery: ReturnType<typeof useIntakeRecovery>; storyFitReading: boolean } {
  const recovery = useIntakeRecovery();
  const view = useIntakeReviewView();
  const storyFitReading = useStoryFitReading(recovery?.getCaseId() ?? null);
  if (!recovery || !view) return { record: null, recovery, storyFitReading: false };
  const record = flowCaseFileOf(view.checkpoint, recovery.getSavedMaster() ?? undefined, Boolean(recovery.ownerId));
  return { record, recovery, storyFitReading };
}
