/**
 * WHICH WRITTEN NOTICE BEFORE SUING APPLIES TO THE CASE: THE ONE OWNER (site owner, 1 Jan 2027, item B2: "Notice deadlines
 * fact-triggered everywhere: Municipal Act s. 44 (10 days) = municipality + road/sidewalk/bridge; OLA s. 6.1 (60 days) =
 * injury from snow or ice on private or business property ... Replace and delete the kind lists and story regexes").
 *
 * Decided from the case file's checked AI reading only (readingStated.ts READ_FACTS, through readingAnswersOf): each fact is
 * kept only when its quote shows the answer (YES_NO_SHOWN), so the AI reads the story and code checks it; nothing here reads
 * the story's words or the kind of claim.
 *
 *   municipality  injuryOnPublicWay Yes and municipalityKeepsWay Yes (Municipal Act, 2001 s. 44 (1), (2), (10): the duty
 *                 to keep a highway or bridge in repair, and the 10-day notice to the clerk). Where it happened
 *                 (whereHappened, a place name the quote writes) says which Act: the City of Toronto has its own (City of
 *                 Toronto Act, 2006 s. 42 (6); Municipal Act s. 7.1 (1)). A place in Toronto gives "toronto"; a place
 *                 outside it "municipality"; no place both, so neither Act is hidden (the Toronto step itself still asks
 *                 "Which city or town was this in?" before it shows anything: stageMap.ts requiresConfirmedFact).
 *   occupier      snowOrIceInjury Yes and injuryOnPublicWay No, the story placing it on private or business property
 *                 (Occupiers' Liability Act s. 6.1 (1): personal injury caused by snow or ice, 60 days).
 *   crown         againstOntarioGovernment Yes (Crown Liability and Proceedings Act, 2019 s. 18 (1)).
 *   libel         publishedInNewspaperOrBroadcast Yes (Libel and Slander Act s. 5 (1), newspapers and broadcasts only, s. 7).
 * Anything else: no notice. Pure. States no law. No AI call.
 */
import type { CaseFile } from "./caseFile";
import { readingAnswersOf } from "./readingStated";
import { storyReadOf } from "../flow/storyStated";
import { shownCaseFileOfMaster } from "../flow/flowCaseFile";
import { inTorontoRegion, type NoticeKind } from "../../content-library/nextStepPractical";
import { renderableProfiles } from "../claim-types/catalogue";

export type { NoticeKind };

/** The notices that apply to a case, in a fixed order; empty when none does or nothing is read yet. */
export type CaseNotices = { readonly kinds: readonly NoticeKind[] };
export const NO_NOTICES: CaseNotices = { kinds: [] };

/** The notices the case file's checked facts give. */
export function caseNoticesOf(file: CaseFile | null | undefined): CaseNotices {
  if (!file) return NO_NOTICES;
  const facts = readingAnswersOf(file);
  const kinds: NoticeKind[] = [];
  if (facts.injuryOnPublicWay === true && facts.municipalityKeepsWay === true) {
    const where = storyReadOf(file).whereHappened?.value;
    const toronto = typeof where === "string" ? inTorontoRegion(where) : null;
    if (toronto !== false) kinds.push("toronto");
    if (toronto !== true) kinds.push("municipality");
  }
  if (facts.snowOrIceInjury === true && facts.injuryOnPublicWay === false) kinds.push("occupier");
  if (facts.againstOntarioGovernment === true) kinds.push("crown");
  if (facts.publishedInNewspaperOrBroadcast === true) kinds.push("libel");
  return { kinds };
}

/** The same for a saved case: its case file as every screen shows it (flow/flowCaseFile.ts shownCaseFileOfMaster). */
export function savedCaseNoticesOf(master: unknown, courtPath: string | null | undefined): CaseNotices {
  if (!master || typeof master !== "object") return NO_NOTICES;
  return caseNoticesOf(shownCaseFileOfMaster(master, courtPath ?? null));
}

/** Whether a notice applies. */
export function noticeApplies(notices: CaseNotices | null | undefined, kind: NoticeKind): boolean {
  return Boolean(notices?.kinds.includes(kind));
}

/** The Civil step that covers every written notice before suing (Crown, municipality, occupier, libel). */
export const CIVIL_NOTICE_STEP = "civil:before-filing:notice-required-before-suing";

/**
 * The Small Claims step each notice is explained on (the stage map's steps; claimBarringProfiles.ts named the same ones):
 * the Crown's and the libel notice are on the step for deciding whether to sue.
 */
const SMALL_CLAIMS_NOTICE_STEP: Record<NoticeKind, string> = {
  toronto: "before-filing:notice-toronto",
  municipality: "before-filing:notice-municipality",
  occupier: "before-filing:notice-snow-ice-private",
  crown: "before-filing:deciding-whether-to-sue",
  libel: "before-filing:deciding-whether-to-sue",
};

/**
 * The notice step to suggest first for a person starting a case, or null. Small Claims: the one step the notices point to
 * (a municipal notice with no place known is the general Municipal Act step, which is true whichever the city; the Toronto
 * step only when the place is Toronto); more than one step, none. Civil: its one notice step when any notice applies.
 * Family: none. It is a SUGGESTION: the card says so and the person can choose another step.
 *
 * With no notice from the facts, the Insurance Act notice for an injury from a vehicle (noticeProfiles.ts, not a claim-
 * barring notice and not part of item B2) still follows the kind the case holds: `kindId`.
 */
export function noticeStepOf(notices: CaseNotices | null | undefined, courtPath: string | null | undefined, kindId?: string | null): string | null {
  const kinds = notices?.kinds ?? [];
  if (courtPath === "family" || !courtPath) return null;
  if (courtPath === "civil") return kinds.length ? CIVIL_NOTICE_STEP : null;
  const municipal = kinds.includes("municipality") ? ["municipality" as const] : kinds.includes("toronto") ? ["toronto" as const] : [];
  const steps = new Set([...municipal, ...kinds.filter((kind) => kind !== "municipality" && kind !== "toronto")].map((kind) => SMALL_CLAIMS_NOTICE_STEP[kind]));
  if (steps.size === 1) return [...steps][0];
  if (steps.size > 1) return null;
  return kindId ? vehicleNoticeStepOf(kindId) : null;
}

/** The vehicle-injury notice step for a kind its profile names (noticeProfiles.ts; the only non-barring notice profile). */
function vehicleNoticeStepOf(kindId: string): string | null {
  for (const profile of renderableProfiles()) {
    const notice = (profile.notices ?? []).find((each) => !each.claimBarring);
    if (!notice) continue;
    if (profile.id === kindId || profile.existingClaimTypeId === kindId || (profile.alsoRelevantTo ?? []).includes(kindId)) return notice.stageId;
  }
  return null;
}
