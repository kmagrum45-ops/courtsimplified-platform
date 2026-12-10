/**
 * WHEN THE NEXT STEP IS BUILT FROM THE RECORD (site owner, 30 Nov 2026; acceptance rule (w)).
 *
 * The new Small Claims flow (SC_FLOW_V2) builds its results step from the case record, by rules, with no analysis
 * (app/builder/page.tsx scV2Results). So the revision marker the older flow saved with its analysis is
 * never written, and anything that reads that marker as "the next step was made" must ask this rule first:
 *   - every guidance route, which needs no saved analysis for these cases (caseConfirmation.ts needsSavedAnalysis, read by
 *     intakeGuidanceGate.ts; round 0.3, 10 Dec 2026: decided once there, never per route);
 *   - the Case page's confirmed screen, which said "Your next step has not been shown yet" after it was shown.
 * One rule, read by both. `on` is the switch's value, a parameter so a test can read both states.
 */

export function stepFromRecordOnly(court: string | null | undefined, on: boolean = true): boolean {
  return on && court === "small-claims";
}
