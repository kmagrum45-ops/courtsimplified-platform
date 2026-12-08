import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextRequest, NextResponse } from "next/server";

import { parseResearchCaseContext } from "@/src/lib/case-system/caseFile/aiCaseContext";
import {
  runCivilIntakeCanonicalIntegration,
  type CivilCanonicalIntakeInput,
} from "@/src/lib/case-system/orchestration/civilIntakeCanonicalAdapter";
import {
  getAuthenticatedOwnedCaseMasterResult,
  getAuthenticatedUser,
} from "@/src/lib/supabase/serverAuth";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import {
  analysisCaseId,
  analysisStoryText,
  checkStoryBeforeAnalysis,
  haltedResponse,
  type AnalysisSafetyDependencies,
} from "@/src/lib/case-system/intake/analysisSafetyGate";
import { withAiCallIdentity } from "@/src/lib/audit/aiCallLog";

export const runtime = "nodejs";
// As Small Claims: the analysis researches before it writes (test:analysis-time-budget).
export const maxDuration = 300;

const MAX_REQUEST_BYTES = 200_000;
const MAX_TEXT_LENGTH = 20_000;
const MAX_SHORT_TEXT_LENGTH = 1_000;
const MAX_ARRAY_ITEMS = 50;
const allowedStages = new Set(["starting-case", "responding", "already-started", "conference", "motion", "trial", "enforcement", "urgent", "not-sure"]);
const allowedRoles = new Set(["plaintiff", "defendant", "applicant", "respondent", "moving-party", "responding-party", "other", "not-sure"]);
const allowedIssues = new Set(["contract", "negligence", "institutional-negligence", "professional-negligence", "human-rights", "disability-accommodation", "employment-human-rights", "housing-human-rights", "education-human-rights", "charter", "government-public-authority", "police-conduct", "judicial-review", "tribunal-overlap", "defamation", "privacy", "property", "debt", "employment", "fraud-misrepresentation", "intentional-tort", "injunction", "estate", "motion", "appeal", "enforcement", "other"]);
const allowedDocuments = new Set(["statement-claim", "statement-defence", "notice-application", "notice-motion", "affidavit-service", "affidavit", "order", "judgment", "tribunal-application", "human-rights-application", "judicial-review-materials", "demand-letter", "discovery", "trial-record", "nothing", "not-sure"]);
const allowedFields = new Set(["caseId", "caseContext", "caseStage", "issues", "documents", "uploadedEvidenceFiles", "yourName", "otherParty", "yourRole", "courtLocation", "courtFileNumber", "amountClaimed", "limitationDeadline", "facts", "timeline", "evidence", "missingEvidence", "damagesBreakdown", "legalRemedy", "settlementEfforts", "serviceDetails", "urgent", "humanRightsGrounds", "discriminationFacts", "accommodationRequests", "governmentActor", "publicDecisionOrConduct", "institutionalFacts", "privacyRecordsFacts"]);
const longFields = new Set(["facts", "timeline", "evidence", "missingEvidence", "damagesBreakdown", "legalRemedy", "settlementEfforts", "serviceDetails", "urgent", "humanRightsGrounds", "discriminationFacts", "accommodationRequests", "publicDecisionOrConduct", "institutionalFacts", "privacyRecordsFacts"]);
/*
 * "name" was here until 2026-09-23. It is not renamed to "reference" by
 * accident: this is a strict allowlist, so with "name" gone a body that still
 * carries a file name is REJECTED at the door rather than quietly forwarded.
 *
 * That makes the route a second, independent control. The first is structural
 * — no evidence-file type has a field that can hold a name (see
 * src/lib/case-system/evidence/evidenceReference.ts) — and if that one is ever
 * undone by a future edit, this one still refuses the request.
 */
const uploadFields = new Set(["id", "reference", "size", "type", "lastModified", "title", "description", "relatedIssue", "evidenceDate", "createdBy", "whyItMatters"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function bounded(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.length <= maximum;
}

function isUpload(value: unknown): boolean {
  if (!isRecord(value) || Object.keys(value).some((key) => !uploadFields.has(key))) return false;
  return Object.entries(value).every(([key, item]) => {
    if (key === "size" || key === "lastModified") return typeof item === "number" && Number.isFinite(item) && item >= 0;
    return bounded(item, key === "description" || key === "whyItMatters" ? MAX_TEXT_LENGTH : MAX_SHORT_TEXT_LENGTH);
  }) && uploadFields.size === Object.keys(value).length;
}

export function isCivilInput(value: unknown): value is CivilCanonicalIntakeInput {
  if (!isRecord(value) || Object.keys(value).some((key) => !allowedFields.has(key))) return false;
  if ([...allowedFields].some((key) => key !== "caseId" && key !== "caseContext" && !(key in value))) return false;
  // The case file's kind of case in words, for the AI research (aiCaseContext.ts): its own shape only.
  if (parseResearchCaseContext(value.caseContext) === false) return false;
  if (!allowedStages.has(String(value.caseStage)) || !allowedRoles.has(String(value.yourRole))) return false;
  if (!Array.isArray(value.issues) || value.issues.length > MAX_ARRAY_ITEMS || !value.issues.every((item) => bounded(item, MAX_SHORT_TEXT_LENGTH) && allowedIssues.has(item))) return false;
  if (!Array.isArray(value.documents) || value.documents.length > MAX_ARRAY_ITEMS || !value.documents.every((item) => bounded(item, MAX_SHORT_TEXT_LENGTH) && allowedDocuments.has(item))) return false;
  if (!Array.isArray(value.uploadedEvidenceFiles) || value.uploadedEvidenceFiles.length > MAX_ARRAY_ITEMS || !value.uploadedEvidenceFiles.every(isUpload)) return false;
  return Object.entries(value).every(([key, item]) => {
    if (key === "issues" || key === "documents" || key === "uploadedEvidenceFiles" || key === "caseContext") return true;
    return bounded(item, longFields.has(key) ? MAX_TEXT_LENGTH : MAX_SHORT_TEXT_LENGTH);
  });
}

function errorResponse(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

type CivilRouteDependencies = {
  authenticate: typeof getAuthenticatedUser;
  loadOwnedMasterResult: typeof getAuthenticatedOwnedCaseMasterResult;
  analyze: typeof runCivilIntakeCanonicalIntegration;
  hasExternalAiKey: () => boolean;
  /** The safety check's steps (analysisSafetyGate.ts); the real ones unless a test stands one in. */
  safety: Partial<AnalysisSafetyDependencies>;
};

export function createCivilAnalyzePost(
  overrides: Partial<CivilRouteDependencies> = {},
) {
  const dependencies: CivilRouteDependencies = {
    authenticate: getAuthenticatedUser,
    loadOwnedMasterResult: getAuthenticatedOwnedCaseMasterResult,
    analyze: runCivilIntakeCanonicalIntegration,
    hasExternalAiKey: hasConfiguredServerAi,
    safety: {},
    ...overrides,
  };

  return async function civilAnalyzePost(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) return errorResponse("The Civil intake is too large to analyze.", 413);

  let body: unknown;
  try { body = await request.json(); } catch { return errorResponse("A valid Civil intake payload is required.", 400); }
  if (!isRecord(body) || Object.keys(body).some((key) => key !== "input")) return errorResponse("A valid Civil intake payload is required.", 400);
  const serialized = JSON.stringify(body.input);
  if (!serialized) return errorResponse("A complete Civil intake is required.", 400);
  if (serialized.length > MAX_REQUEST_BYTES) return errorResponse("The Civil intake is too large to analyze.", 413);
  if (!isCivilInput(body.input)) return errorResponse("A complete Civil intake is required.", 400);

  try {
    const user = await dependencies.authenticate(request);
    const authenticated = Boolean(user);
    let existingMasterResult: unknown = {};
    if (user && body.input.caseId) {
      existingMasterResult = await dependencies.loadOwnedMasterResult(
        request,
        user,
        body.input.caseId,
      );
      if (existingMasterResult === null) {
        return errorResponse("The selected Civil case could not be found.", 404);
      }
    }
    const allowExternalCognition =
      authenticated && dependencies.hasExternalAiKey();
    // The safety check, on the exact text this analysis reads, before it
    // starts -- whichever door the person came through (analysisSafetyGate.ts).
    const caseId = analysisCaseId(request, body.input.caseId);
    const safety = await withAiCallIdentity({ userId: user?.id ?? null, caseId }, () =>
      checkStoryBeforeAnalysis(request, {
        court: "civil",
        storyText: analysisStoryText(body.input, longFields),
        userId: user?.id ?? null,
        caseId,
        aiAvailable: allowExternalCognition,
      }, dependencies.safety),
    );
    // Immediate danger: no analysis runs; the halt is kept with the case and the page shows the safety page (site owner,
    // 8 Dec 2026, decision 3: "while the case has a danger result or the halt marker, no analysis route runs").
    if (safety.classification === "immediate-danger") return haltedResponse();
    const result = await dependencies.analyze(body.input, {
      allowExternalCognition,
      existingMasterResult,
    });
    const fallbackUsed = result.brain.intelligence.cognitionMode === "fallback";
    const analysisAvailable = allowExternalCognition && !fallbackUsed;
    return NextResponse.json({ ok: true, result, authenticated, reasoningMode: analysisAvailable ? "structured-ai" : "deterministic-fallback", analysisAvailable, safety });
  } catch {
    console.error("Civil canonical intake analysis failed.");
    return errorResponse("Civil intake analysis could not be completed.", 500);
  }
  };
}

export const POST = withConfirmedGuidance(createCivilAnalyzePost(), { court: "civil", requireRevision: true });
