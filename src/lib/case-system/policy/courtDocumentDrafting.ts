/**
 * Whether the platform assembles drafts of court documents (Plaintiff's Claim
 * Form 7A, Statement of Claim Form 14A, Family Application Form 8).
 *
 * Follows the formCompletion switch in policy/switches.ts (site owner,
 * 11 Dec 2026: every switch in one file), the same switch that decides
 * official-form filling (FORM_COMPLETION_PAUSED in content-library/phaseScope.ts).
 *
 * It was OFF from 2026-09-28, for all three areas equally: the site owner's
 * standing decision then was that users fill in court forms themselves, and
 * the LSO Access to Innovation submission describes claim drafting as paused.
 * docs/REGULATORY_POSITION.md section 6.4 is the reason: Law Society Act
 * s. 1(6)2.vii names "selects, drafts, completes or revises, on behalf of a
 * person" a document for use in a proceeding, and a deterministic template
 * does not obviously take the platform outside it. Turning it on for real
 * users is a regulatory decision, not a code one (a2iScope.ts records no A2I
 * approval for formCompletion).
 */
import { featureOn } from "./switches";

/** The formCompletion switch, evaluated once when the module loads (it has no viewer: "owner" reads as off here). */
export const COURT_DOCUMENT_DRAFTING_ENABLED: boolean = featureOn("formCompletion");
