/**
 * The test seam for the one switch file (src/lib/case-system/policy/switches.ts; site owner, 11 Dec 2026).
 *
 * Not a suite: suites import it. A helper that takes `states` (aiAnalysisTextToUsers(states), featureOn(name, { states }))
 * is driven directly. Code that asks with no arguments, deep inside a pipeline (courtSimplifiedBrain.ts, runCaseReview,
 * isInScope), is driven with withSwitchStates, which sets FEATURE_SWITCHES' states for the length of `work` and puts
 * them back afterwards, whatever happens.
 *
 * It cannot reach a value computed once when a module loads (FORM_COMPLETION_PAUSED, COURT_DOCUMENT_DRAFTING_ENABLED,
 * AVAILABLE_PATHWAYS, REQUIRE_APPROVED_CONTENT, AI_WRITTEN_QUESTIONS): a check of one of those evaluates the switch the
 * constant is defined from, and a source check pins the definition.
 */
import { FEATURE_NAMES, FEATURE_SWITCHES, type FeatureName, type SwitchState, type SwitchStates } from "../../src/lib/case-system/policy/switches";

/** Every switch "off": the plain site. */
export const ALL_OFF: SwitchStates = Object.fromEntries(FEATURE_NAMES.map((name) => [name, "off"])) as SwitchStates;

/** Every switch "everyone". */
export const ALL_EVERYONE: SwitchStates = Object.fromEntries(FEATURE_NAMES.map((name) => [name, "everyone"])) as SwitchStates;

type Mutable = Record<FeatureName, { state: SwitchState }>;

function setStates(states: SwitchStates): () => void {
  const switches = FEATURE_SWITCHES as unknown as Mutable;
  const saved = Object.fromEntries(FEATURE_NAMES.map((name) => [name, switches[name].state])) as Record<FeatureName, SwitchState>;
  for (const [name, state] of Object.entries(states) as [FeatureName, SwitchState][]) switches[name].state = state;
  return () => {
    for (const name of FEATURE_NAMES) switches[name].state = saved[name];
  };
}

/** Run `work` with these states in FEATURE_SWITCHES itself, then restore every state. */
export async function withSwitchStates<T>(states: SwitchStates, work: () => T | Promise<T>): Promise<T> {
  const restore = setStates(states);
  try {
    return await work();
  } finally {
    restore();
  }
}

/** The same, for synchronous work. */
export function withSwitchStatesSync<T>(states: SwitchStates, work: () => T): T {
  const restore = setStates(states);
  try {
    return work();
  } finally {
    restore();
  }
}
