/**
 * WHEN THE NEXT STEP IS BUILT FROM THE RECORD (site owner, 30 Nov 2026; acceptance rule (w)).
 *
 * The new Small Claims flow (SC_FLOW_V2) builds its results step from the case record, by rules, with no analysis
 * (app/builder/page.tsx scV2Results). So the marker the older flow saved with its analysis (guidanceInputRevision) is
 * never written, and anything that reads that marker as "the next step was made" must ask this rule first:
 *   - the stage-answer route, which needs no analysis for these cases (intakeGuidanceGate.ts noAnalysisFor);
 *   - the Case page's confirmed screen, which said "Your next step has not been shown yet" after it was shown.
 * One rule, read by both. `on` is the switch's value, a parameter so a test can read both states.
 */
import { SC_FLOW_V2 } from "./scFlowSwitch";

export function stepFromRecordOnly(court: string | null | undefined, on: boolean = SC_FLOW_V2): boolean {
  return on && court === "small-claims";
}
