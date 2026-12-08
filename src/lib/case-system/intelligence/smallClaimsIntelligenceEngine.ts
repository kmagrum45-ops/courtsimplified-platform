import { sideOfStageAndRole, sideToldToAi } from "../caseFile/side";
import { readSideOfStory } from "../../../../app/builder/_components/storyAnswers";
import {
  AnalysisResult,
  StoredCaseData,
  UniversalStage,
  cleanList,
  getStageLabel,
  mapIntelligenceToAnalysisPatch,
} from "../../../../app/builder/_components/builderTypes";

import {
  filingFactsFromDocuments,
} from "./answeredQuestions";
import { missingWords } from "../caseFile/heldAnswer";
import { runCourtSimplifiedBrain } from "./courtSimplifiedBrain";
import { formatRecordedAmount } from "../format/recordedAmount";
import type { ProceduralEvent } from "../procedure/proceduralStateArchitecture";
import type { ResearchCaseContext } from "../caseFile/aiCaseContext";
import { sanitizeSummaryText } from "./caseStrengthLanguageValidator";
import { nameRecorded } from "../privacy/modelPayloadNames";

export type SmallClaimsIssue =
  | "unpaid-money"
  | "contract-dispute"
  | "property-damage"
  | "loan-or-debt"
  | "work-or-services"
  | "deposit-refund"
  | "consumer-purchase"
  | "vehicle-dispute"
  | "defamation-reputation"
  | "harassment-communications"
  | "defending-claim"
  | "settlement"
  | "enforcement"
  | "other";

export type SmallClaimsFiledDocument =
  | "plaintiffs-claim"
  | "defence"
  | "affidavit-service"
  | "offer-settle"
  | "settlement-conference"
  | "default-judgment"
  | "witness-list"
  | "enforcement-documents"
  | "nothing"
  | "not-sure";

export type SmallClaimsEvidenceFile = {
  id: string;
  /**
   * A NEUTRAL HANDLE, NEVER THE FILE NAME. "Document 1", "Document 2".
   *
   * The file name used to live here and was sent to OpenAI as part of the
   * case description. A file name is a disclosure nobody decides to make:
   * "restraining-order-application-2025.pdf" and "hiv-results-march.pdf"
   * both say something the user never chose to say, because nobody thinks
   * of a file name as content.
   *
   * The name is not scrubbed on the way out; it is never captured. There is
   * no field on this type that can hold one, which is what makes
   * verifyNoFilenamesToModel able to assert the property rather than test a
   * sample of payloads.
   */
  reference: string;
  size: number;
  type: string;
  lastModified: number;
  title: string;
  description: string;
  category: string;
  evidenceDate: string;
  source: string;
  relevance: string;
};

export type SmallClaimsIntelligenceInput = {
  /** The person's side held in the case file (the start answer first; caseFile/side.ts), when the caller has it: read before anything else here. */
  heldSide?: "bringing" | "responding" | null;
  caseStage: UniversalStage;
  issues: SmallClaimsIssue[];
  filedDocuments: SmallClaimsFiledDocument[];
  uploadedEvidenceFiles: SmallClaimsEvidenceFile[];

  yourName: string;
  yourAddress: string;
  yourCity: string;
  yourProvince: string;
  yourPostalCode: string;
  yourPhone: string;
  yourEmail: string;

  otherParty: string;
  otherPartyPhone: string;
  otherPartyEmail: string;

  yourRole: string;
  courtLocation: string;
  claimNumber: string;
  amountClaimed: string;
  defendantAddress: string;
  agreementDetails: string;
  paymentHistory: string;
  damagesBreakdown: string;
  serviceDetails: string;
  deadlineDetails: string;
  facts: string;
  timeline: string;
  evidence: string;
  missingEvidence: string;
  settlementEfforts: string;
  defenceResponse: string;
  goal: string;
  urgent: string;
  /**
   * The catalogue claim type the user CONFIRMED in the guided intake, and what
   * the depth phase recorded for each of its elements (states only). Optional:
   * absent when no claim type was confirmed. Validated by the analyze route
   * against intake/claimTypes.ts. See CourtSimplifiedBrainInput.catalogueClaim.
   */
  confirmedClaimTypeId?: string;
  elementStates?: Record<string, "provided" | "cannot-provide" | "not-yet">;
  /** The case file's kind of case in words, for the AI research (caseFile/aiCaseContext.ts researchCaseContext). Checked by the route. */
  caseContext?: ResearchCaseContext;
};

export type SmallClaimsIntelligenceOutput = {
  analysis: AnalysisResult;
  payload: StoredCaseData;
  masterResultPatch: Record<string, unknown>;
  dashboardPatch: Record<string, unknown>;
  recommendedNextRoute?: string;
};

export type SmallClaimsAnalysisOptions = {
  allowExternalCognition?: boolean;
  /**
   * Live `case_events` rows, already mapped through
   * `events/caseEventAdapter.toProceduralEvents` by the route.
   *
   * Threaded down rather than fetched here so every layer between the route and
   * the procedural engine stays a pure function — which is what lets the
   * fixture harness and verifyCaseOutcomeMatrix call them with no database stub.
   *
   * Absent means NO events, never a fallback to the narrative parse. A caller
   * that forgets these produces an empty procedural event list, which is
   * visible, rather than silently reverting to unconfirmed inferences.
   */
  confirmedEvents?: ProceduralEvent[];
};

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

// Session 39 -- deterministic backstop for the confirmed-evidence-flagged-
// as-missing bug: the prompt now asks the model not to re-list evidence the
// user already described as missing, but that instruction alone isn't
// guaranteed to hold on every story. Same "narrow now, expand deliberately"
// posture as caseStrengthLanguageValidator.ts -- no second AI call judging
// the first one, just a coarse deterministic filter, deliberately using the
// same >=2-shared-significant-word technique as
// scripts/verification/fixtures/ruleChecks.ts's own Rule 3 check
// (independently implemented here, not imported, so the production filter
// and the test that verifies it stay honestly separate).
const CONFIRMED_EVIDENCE_STOPWORDS = new Set([
  "a", "an", "the", "of", "or", "and", "to", "for", "with", "your", "you",
  "if", "this", "that", "these", "those", "is", "are", "was", "were", "in",
  "on", "at", "from", "by", "it", "its", "as", "be", "been", "being", "not",
  "any", "all", "showing", "confirming", "email", "records",
]);

function confirmedEvidenceKeywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2 && !CONFIRMED_EVIDENCE_STOPWORDS.has(word)),
  );
}

/**
 * Drops any missingEvidence item that shares 2+ significant words with the
 * evidence the user already described having -- whether it's an exact
 * re-flag ("Condo declaration" when the user said "the condo declaration
 * excerpt") or an adequacy-framed request for a fuller/original/complete
 * version of something already provided. Both are the same underlying bug:
 * missingEvidence should state factual absence, not re-surface or grade
 * evidence that was already confirmed.
 */
function filterConfirmedEvidenceFromMissing(
  missingEvidence: string[],
  confirmedEvidenceText: string,
): string[] {
  const confirmedKeywords = confirmedEvidenceKeywords(confirmedEvidenceText);
  if (confirmedKeywords.size === 0) return missingEvidence;

  return missingEvidence.filter((item) => {
    const itemKeywords = confirmedEvidenceKeywords(item);
    let overlap = 0;
    for (const word of itemKeywords) {
      if (confirmedKeywords.has(word)) overlap += 1;
    }
    return overlap < 2;
  });
}

function issueLabel(issue: SmallClaimsIssue): string {
  const labels: Record<SmallClaimsIssue, string> = {
    "unpaid-money": "Unpaid money / invoice",
    "contract-dispute": "Contract or agreement dispute",
    "property-damage": "Physical property damage",
    "loan-or-debt": "Loan or debt",
    "work-or-services": "Work, services, or renovation dispute",
    "deposit-refund": "Deposit or refund dispute",
    "consumer-purchase": "Consumer purchase issue",
    "vehicle-dispute": "Vehicle-related dispute",
    "defamation-reputation": "Defamation / reputational harm",
    "harassment-communications": "Harassment or harmful communications",
    "defending-claim": "Defending a Small Claims case",
    settlement: "Settlement / offer to settle",
    enforcement: "Enforcement / collecting judgment",
    other: "Other Small Claims issue",
  };

  return labels[issue];
}

function filedDocumentLabel(document: SmallClaimsFiledDocument): string {
  const labels: Record<SmallClaimsFiledDocument, string> = {
    "plaintiffs-claim": "Form 7A — Plaintiff's Claim",
    defence: "Form 9A — Defence",
    "affidavit-service": "Form 8A — Affidavit of Service",
    "offer-settle": "Form 14A — Offer to Settle",
    "settlement-conference": "Settlement conference scheduled or completed",
    "default-judgment": "Default judgment step started",
    "witness-list": "Witness list prepared",
    "enforcement-documents": "Enforcement documents started",
    nothing: "Nothing filed yet",
    "not-sure": "Not sure what has been filed",
  };

  return labels[document];
}

/**
 * The person's side for this analysis (row 65, side finish 2): the confirmed stage and the chat's role through the one owner
 * (side.ts sideOfStageAndRole), else what the story says through the one story reader (storyAnswers.ts readSideOfStory). The
 * engine keeps no phrase list of its own for either side.
 */
function sideOfInput(input: SmallClaimsIntelligenceInput, storyText: string): "bringing" | "responding" | null {
  return input.heldSide ?? sideOfStageAndRole(input.caseStage, input.yourRole) ?? readSideOfStory(storyText, "small-claims").side?.value ?? null;
}

function userIsResponding(input: SmallClaimsIntelligenceInput): boolean {
  if (input.heldSide === "responding" || sideOfStageAndRole(input.caseStage, null) === "responding") return true;
  // Two signals that are not a reading of the side: the issue the person ticked, and a filed Defence (a filed paper, which ends the "forms to respond" list).
  if (input.issues.includes("defending-claim")) return true;
  if (input.filedDocuments.includes("defence")) return false;
  return sideOfInput(input, [input.facts, input.defenceResponse, input.serviceDetails, input.deadlineDetails, input.goal].join(" ")) === "responding";
}

function userIsPlaintiffStarting(input: SmallClaimsIntelligenceInput): boolean {
  if (userIsResponding(input)) return false;
  return sideOfInput(input, [input.facts, input.goal].join(" ")) === "bringing";
}

function determineProceduralStage(input: SmallClaimsIntelligenceInput): UniversalStage {
  // Procedural stage is an explicit intake field. Documents, role, and issue
  // signals can inform review guidance but cannot manufacture a confirmed stage.
  return input.caseStage || "not-sure";
}

/**
 * Exported so verifyNoFilenamesToModel can assert on the ACTUAL prompt text
 * rather than on a copy of it. A test that rebuilds the payload itself proves
 * only that the copy is clean.
 */
export function buildRawUserText(input: SmallClaimsIntelligenceInput): string {
  const evidenceFiles = input.uploadedEvidenceFiles.map((file) =>
    [
      `Evidence file: ${file.reference}`,
      file.type ? `File type: ${file.type}` : "",
      file.title ? `Title: ${file.title}` : "",
      file.category ? `Category: ${file.category}` : "",
      file.evidenceDate ? `Date: ${file.evidenceDate}` : "",
      file.source ? `Source: ${file.source}` : "",
      file.description ? `Description: ${file.description}` : "",
      file.relevance ? `Relevance: ${file.relevance}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    "Small Claims Ontario intake",
    `Stage selected: ${getStageLabel(input.caseStage)}`,
    `Selected issue hints: ${input.issues.map(issueLabel).join(", ") || "None selected"}`,
    `Filed or received documents: ${
      input.filedDocuments.map(filedDocumentLabel).join(", ") || "None selected"
    }`,
    `User role: ${sideToldToAi(input.yourRole) ?? "not entered"}`,
    // Names are never sent to the model -- only whether one was entered.
    // See src/lib/case-system/privacy/modelPayloadNames.ts.
    `User name: ${nameRecorded(input.yourName)}`,
    `Other party: ${nameRecorded(input.otherParty)}`,
    `Court location: ${input.courtLocation}`,
    `Claim number: ${input.claimNumber}`,
    `Amount claimed or disputed: ${formatRecordedAmount(input.amountClaimed)}`,
    `Damages breakdown: ${input.damagesBreakdown}`,
    input.agreementDetails ? `Agreement details: ${input.agreementDetails}` : "",
    input.paymentHistory ? `Payment history: ${input.paymentHistory}` : "",
    `Service details: ${input.serviceDetails}`,
    `Deadline details: ${input.deadlineDetails}`,
    `Facts: ${input.facts}`,
    `Timeline: ${input.timeline}`,
    `Evidence described: ${input.evidence}`,
    `Missing evidence: ${input.missingEvidence}`,
    `Settlement efforts: ${input.settlementEfforts}`,
    input.defenceResponse ? `Defence response: ${input.defenceResponse}` : "",
    `Goal / requested outcome: ${input.goal}`,
    `Urgent concerns: ${input.urgent}`,
    ...evidenceFiles,
  ]
    .filter((line) => line.trim().length > 0)
    .join("\n\n");
}

function buildCompletedForms(input: SmallClaimsIntelligenceInput): string[] {
  return cleanList(
    input.filedDocuments
      .filter((item) =>
        ["plaintiffs-claim", "affidavit-service", "offer-settle", "witness-list"].includes(item),
      )
      .map(filedDocumentLabel),
  );
}

function buildReceivedForms(input: SmallClaimsIntelligenceInput): string[] {
  return cleanList(
    input.filedDocuments.filter((item) => item === "defence").map(filedDocumentLabel),
  );
}

function buildNotNeededNow(
  input: SmallClaimsIntelligenceInput,
  stage: UniversalStage,
): string[] {
  const notNeeded: string[] = [];
  const responding = userIsResponding(input);

  if (responding) {
    notNeeded.push("Form 7A — Plaintiff's Claim unless you are starting your own separate claim");
  }

  if (!responding) {
    notNeeded.push("Form 9A — Defence unless you were served with someone else's claim");
  }

  if (stage === "conference" || stage === "trial" || stage === "enforcement") {
    notNeeded.push("New starting claim forms unless the case has not already been started");
  }

  if (stage === "enforcement") {
    notNeeded.push("Starting forms unless there is a separate new claim");
  }

  return cleanList(notNeeded);
}

function buildAuthoritativeRequiredForms(
  input: SmallClaimsIntelligenceInput,
  stage: UniversalStage,
): string[] {
  const forms: string[] = [];
  const responding = userIsResponding(input);
  const plaintiffStarting = userIsPlaintiffStarting(input);

  const claimAlreadyStarted =
    input.filedDocuments.includes("plaintiffs-claim") || hasText(input.claimNumber);

  const plaintiffClaimFiled = input.filedDocuments.includes("plaintiffs-claim");
  const affidavitFiled = input.filedDocuments.includes("affidavit-service");
  const defenceFiledOrReceived = input.filedDocuments.includes("defence");

  if (!responding && (stage === "starting-case" || plaintiffStarting) && !plaintiffClaimFiled) {
    forms.push("Form 7A — Plaintiff's Claim");
  }

  if (!responding && (claimAlreadyStarted || plaintiffClaimFiled) && !affidavitFiled) {
    forms.push("Form 8A — Affidavit of Service");
  }

  if (responding && !defenceFiledOrReceived) {
    forms.push("Form 9A — Defence");
  }

  if (stage === "conference") {
    forms.push(
      "Settlement conference preparation package",
      "Evidence list or document bundle",
      "Settlement position summary",
    );
  }

  if (stage === "trial") {
    forms.push("Trial evidence package", "Witness and exhibit preparation");
  }

  if (stage === "enforcement") {
    forms.push("Enforcement information package");
  }

  if (
    hasText(input.settlementEfforts) ||
    input.issues.includes("settlement") ||
    normalizeText(input.goal).includes("settle")
  ) {
    forms.push("Form 14A — Offer to Settle, if making a formal offer");
  }

  return cleanList(forms);
}

function buildDetectedIssuesFromIntelligence(primaryClaims: string[]): string[] {
  return cleanList(primaryClaims);
}

function buildInferredFacts(input: SmallClaimsIntelligenceInput): string[] {
  const facts: string[] = [];

  if (hasText(input.amountClaimed)) {
    facts.push(`Amount claimed or disputed was provided: ${formatRecordedAmount(input.amountClaimed)}.`);
  }

  if (hasText(input.damagesBreakdown)) {
    facts.push("Damages breakdown or calculation was provided.");
  }

  if (hasText(input.facts)) {
    facts.push("Narrative facts were provided.");
  }

  if (hasText(input.timeline)) {
    facts.push("Timeline information was provided.");
  }

  if (input.uploadedEvidenceFiles.length > 0) {
    facts.push(
      `${input.uploadedEvidenceFiles.length} evidence file${
        input.uploadedEvidenceFiles.length === 1 ? "" : "s"
      } selected for evidence mapping.`,
    );
  }

  if (hasText(input.goal)) {
    facts.push("Requested outcome or goal was provided.");
  }

  return cleanList(facts);
}

function buildContactMissingInfo(
  input: SmallClaimsIntelligenceInput,
  stage: UniversalStage,
): string[] {
  const missing: string[] = [];

  if (!hasText(input.yourName)) missing.push("Your legal name or business name.");
  if (!hasText(input.otherParty)) missing.push("Other party name.");

  if (stage === "starting-case" && !userIsResponding(input)) {
    if (!hasText(input.yourAddress)) missing.push("Your address for court forms.");
    if (!hasText(input.defendantAddress)) missing.push("Other party address for service.");
  }

  return missing;
}

function buildEvidenceFromFiles(input: SmallClaimsIntelligenceInput) {
  return input.uploadedEvidenceFiles.map((file) => ({
    id: file.id,
    reference: file.reference,
    title: file.title || file.reference,
    description: file.description,
    category: file.category,
    evidenceDate: file.evidenceDate,
    source: file.source,
    relevance: file.relevance,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
  }));
}

/*
 * The older catalogue of next steps per coarse stage (nextSteps.ts) is no longer
 * read here (CLAUDE.md s. 2a, 2026-10-14: one copy of procedure). The next step,
 * its form and deadline come only from the stage map, on the case page's step
 * panel; this document points there instead of repeating a second, coarser copy.
 */
const NEXT_STEP_POINTER =
  "Your next step, its form and its deadline are on your case page, from the court's rules for the step you confirm there.";

function buildSummary(args: {
  input: SmallClaimsIntelligenceInput;
  stage: UniversalStage;
  analysis: AnalysisResult;
}): string {
  const { input, stage, analysis } = args;

  return [
    input.filedDocuments.includes("plaintiffs-claim") && input.filedDocuments.includes("affidavit-service")
      ? "Case status: Claim already filed and served."
      : `Current case status: ${getStageLabel(stage)}.`,
    input.filedDocuments.includes("plaintiffs-claim") && input.filedDocuments.includes("affidavit-service")
      ? "Service was completed and an Affidavit of Service was filed with the court."
      : "",
    input.filedDocuments.includes("plaintiffs-claim") && input.filedDocuments.includes("affidavit-service") && !input.filedDocuments.includes("defence")
      ? "The case needs default-stage review based on the facts entered."
      : "",
    "Case story",
    input.facts || "No detailed facts entered yet.",
    "",
    "Important dates",
    input.timeline || "No timeline entered yet.",
    "",
    // The user's own words, always. This line used to prefer
    // `analysis.missingEvidence` -- model prose -- and fall back to what the
    // user wrote. The preference was backwards: the one thing in this document
    // that is certainly safe to show a user is what they typed themselves.
    "Evidence recorded",
    input.evidence || "No evidence details entered yet.",
    "",
    // This heading is the one that reached the downloadable document. It now
    // renders catalogue text or nothing -- never model prose. See the note on
    // `guidance` above.
    "What to do next",
    `- ${NEXT_STEP_POINTER}`,
  ].join("\n");
}

export async function analyzeSmallClaimsWithBrain(
  input: SmallClaimsIntelligenceInput,
  options: SmallClaimsAnalysisOptions = {},
): Promise<SmallClaimsIntelligenceOutput> {
  const stage = determineProceduralStage(input);
  const rawUserText = buildRawUserText(input);

  const brain = await runCourtSimplifiedBrain({
    courtPath: "small-claims",
    province: input.yourProvince === "Ontario" ? "Ontario" : "Unknown",
    stage,
    rawUserText,
    existingMasterResult: {
      courtPath: "small-claims",
      province: input.yourProvince || "Unknown",
      city: input.yourCity || undefined,
    },
    sourceType: "user-intake",
    allowExternalCognition: options.allowExternalCognition,
    confirmedEvents: options.confirmedEvents,
    ...(input.caseContext ? { caseContext: input.caseContext } : {}),
    ...(input.confirmedClaimTypeId
      ? {
          catalogueClaim: {
            claimTypeId: input.confirmedClaimTypeId,
            elementStates: input.elementStates,
          },
        }
      : {}),
  });

  const intelligence = brain.intelligence;

  const intelligencePatch = mapIntelligenceToAnalysisPatch({
    id: intelligence.id,
    // Carried through so the route can detect fallback mode from a field rather
    // than by pattern-matching warning prose.
    cognitionMode: intelligence.cognitionMode,
    confidence: intelligence.confidence,
    primaryClaimTypes: intelligence.primaryClaimTypes,
    rejectedFalsePositives: intelligence.rejectedFalsePositives,
    claimClassifications: intelligence.claimClassifications,
    proceduralPosture: intelligence.proceduralPosture,
    evidenceIssueLinks: intelligence.evidenceIssueLinks,
    contradictions: intelligence.contradictions,
    missingInformation: intelligence.missingInformation,
    litigationRisks: intelligence.litigationRisks,
    formRecommendations: intelligence.formRecommendations,
    plainLanguageSummary: intelligence.plainLanguageSummary,
    structuredCaseSummary: intelligence.structuredCaseSummary,
    /*
     * The model's raw next-step suggestions are carried into the INTERNAL
     * patch and go no further. Nothing user-facing reads them any more: the
     * four fields that used to spread them now select from the reviewed
     * catalogue instead (see the note further down).
     *
     * They are kept rather than dropped because Step 7's audit log needs the
     * model's actual output to be reviewable — the same reason the court-path
     * classifier's `reasoning` is retained but never rendered. Deleting the
     * evidence of what the model said would make monitoring impossible.
     */
    nextBestActions: intelligence.nextBestActions,
    systemWarnings: intelligence.systemWarnings,
    normalizedIntake: intelligence.normalizedIntake,
    legalKnowledge: intelligence.legalKnowledge,
  });

  const completedForms = buildCompletedForms(input);
  const receivedForms = buildReceivedForms(input);
  const notNeededNow = buildNotNeededNow(input, stage);
  const requiredNextForms = buildAuthoritativeRequiredForms(input, stage);
  // A Defence on record answered this already; so does a default judgment,
  // which only exists because no Defence was filed. Both decisions come from
  // the shared filing-facts table rather than a local document check.
  const smallClaimsFilingFacts = filingFactsFromDocuments(input.filedDocuments);
  // The plaintiff's own default step only: for someone being sued, "the defendant" is themselves (role audit, 11 Nov).
  const defaultStageReview =
    sideOfInput(input, [input.facts, input.goal].join(" ")) !== "responding" &&
    input.filedDocuments.includes("plaintiffs-claim") &&
    input.filedDocuments.includes("affidavit-service") &&
    missingWords(null, ["Has the defendant filed a Defence?"], { filing: smallClaimsFilingFacts }).length > 0;
  const defaultStageGuidance = defaultStageReview
    ? [
        "Service was completed and an Affidavit of Service was filed with the court.",
        "The case needs default-stage review based on the facts entered.",
        "Has the defendant filed a Defence?",
      ]
    : [];

  const analysis: AnalysisResult = {
    courtPath: "small-claims",
    caseStage: getStageLabel(stage),

    completedForms,
    receivedForms,
    notNeededNow,
    requiredNextForms,

    detectedIssues: buildDetectedIssuesFromIntelligence(intelligence.primaryClaimTypes),
    inferredFacts: buildInferredFacts(input),

    /*
     * MODEL PROSE IS STRIPPED HERE, AT THE ONE ASSEMBLY POINT.
     *
     * An independent review on 2026-09-23 found that the LSO work closed the
     * "What to do next" heading and left three sibling fields carrying model
     * prose straight into the downloadable document:
     *
     *   missingInformation -> documentGenerationEngine.ts:91 (baseWarnings)
     *   missingEvidence    -> buildSummary -> CaseContext.summary
     *                         -> documentGenerationEngine.ts:105 (body)
     *   risksAndGaps       -> app/api/document-export/route.ts:151
     *
     * Fixing each render site would have left the next one. These three fields
     * are assembled once, here, so removing the model's contribution here
     * covers every consumer that exists and every consumer someone adds.
     *
     * `intelligencePatch.missingInformation` was model-authored free text about
     * this user's matter. `buildContactMissingInfo` is deterministic (does the
     * intake have a name, an address for service, a claim amount) and the
     * defence question is a fixed string, so both stay.
     *
     * Nothing is lost for supervision: the model's version is still carried on
     * `intelligence` below, which is what the audit log records.
     */
    missingInformation: cleanList([
      ...buildContactMissingInfo(input, stage),
      ...(defaultStageReview ? ["Has the defendant filed a Defence?"] : []),
    ]),

    /*
     * EMPTY, deliberately. `intelligencePatch.risksAndGaps` was model prose
     * about this user's matter, and app/api/document-export/route.ts:151 put
     * it into the "Risks and gaps" section of a package the user downloads.
     *
     * There is no reviewed catalogue of risk wording to select from, and a
     * risk statement about a specific case is close to the line CLAUDE.md
     * section 3 draws anyway. So the honest answer is nothing, not a
     * substitute: the export section renders empty and the user is not told
     * something no licensee has checked.
     *
     * The model's version is retained on `intelligence` for the audit log.
     */
    risksAndGaps: [],

    /*
     * MODEL-WRITTEN NEXT STEPS REMOVED, 2026-09-22 (LSO Step 2).
     *
     * `intelligence.nextBestActions` is model output. It used to be spread into
     * `guidance`, `nextBestActions`, `suggestedFocus` and
     * `intelligenceNextActions`, and from `nextBestActions` it reached
     * buildSummary()'s "What to do next" heading, then context.summary, then
     * documentGenerationEngine.ts, and so into a document the user downloads.
     *
     * That is AI-generated procedural content delivered to a user with no human
     * review — the clearest breach of the LSO A2I policy in this codebase
     * (docs/lso-ai-audit.md finding B-4).
     *
     * Next steps now come from the reviewed catalogue in
     * src/lib/content-library/nextSteps.ts, selected by pathway and stage. The
     * two lines below are fixed, non-legal process reminders, not procedure.
     */
    guidance: cleanList([
      ...defaultStageGuidance,
      "Use the evidence step to connect each fact to proof before generating final documents.",
      "Verify current court filing and service requirements before filing anything.",
    ]),

    summary: "",

    detectedClaimTypes: intelligence.primaryClaimTypes,
    /*
     * EMPTY, deliberately. Same reason as risksAndGaps above.
     *
     * This one reached the user by the least obvious route, which is why it
     * survived the first pass: buildSummary()'s "Evidence to gather" heading
     * emitted `Missing proof: ${analysis.missingEvidence.join("; ")}` three
     * lines ABOVE the "What to do next" heading that was fixed. The comment
     * added there in Step 2 even named the document as the destination.
     *
     * Users have not lost the capability. IntelligenceOverviewPanel already
     * shows "Evidence to organize or confirm" from the claim-type catalogue
     * (buildClaimTypeOverviewContent), which is reviewed library content with
     * source links. Deriving this field from that catalogue as well is the
     * right follow-up and is recorded in the report; until then, empty is
     * correct and a model-written list is not.
     */
    missingEvidence: [],
    // Catalogue text only. See the note on `guidance` above.
    nextBestActions: cleanList([...defaultStageGuidance]),
    userWarnings: cleanList(intelligence.systemWarnings || []),
    proceduralRisks: cleanList(intelligence.proceduralPosture.warnings || []),
    suggestedFocus: [],

    damagesIssues: hasText(input.amountClaimed)
      ? ["Amount was captured. The next step is explaining the calculation and connecting it to proof."]
      : ["Amount claimed or disputed still needs to be entered."],

    intelligence: intelligencePatch.intelligence,
    intelligenceSummary: sanitizeSummaryText(intelligence.plainLanguageSummary || "", "intelligenceSummary"),
    structuredIntelligenceSummary: sanitizeSummaryText(intelligence.structuredCaseSummary || "", "structuredIntelligenceSummary"),
    intelligenceWarnings: cleanList(intelligence.systemWarnings),
    // Catalogue text only. See the note on `guidance` above.
    intelligenceNextActions: [],
    intelligenceEvidenceIssues: intelligence.evidenceIssueLinks,
    intelligenceFormRecommendations: intelligence.formRecommendations,
    ...(intelligence.appliedLaw?.length ? { appliedLaw: intelligence.appliedLaw } : {}),
    ...(intelligence.research ? { research: intelligence.research } : {}),
  };

  const finalAnalysis: AnalysisResult = {
    ...analysis,
    summary: buildSummary({
      input,
      stage,
      analysis,
    }),
  };

  const payload: StoredCaseData = {
    courtPath: "small-claims",
    pathLabel: "Small Claims",
    caseStage: stage,
    yourName: input.yourName,
    otherParty: input.otherParty,
    facts: input.facts,
    timeline: input.timeline,
    evidence: input.evidence,
    missingEvidence: input.missingEvidence,
    goal: input.goal,
    urgent: input.urgent,
    analysis: finalAnalysis,
    intelligence,
    masterResultPatch: brain.masterResultPatch,
    dashboardPatch: brain.dashboardPatch,
    recommendedNextRoute: brain.recommendedNextRoute,
    extra: {
      ...input,
      uploadedEvidenceFiles: buildEvidenceFromFiles(input),
      intelligence,
      brainDashboardPatch: brain.dashboardPatch,
      recommendedNextRoute: brain.recommendedNextRoute,
    },
  };

  return {
    analysis: finalAnalysis,
    payload,
    masterResultPatch: brain.masterResultPatch,
    dashboardPatch: brain.dashboardPatch,
    recommendedNextRoute: brain.recommendedNextRoute,
  };
}
