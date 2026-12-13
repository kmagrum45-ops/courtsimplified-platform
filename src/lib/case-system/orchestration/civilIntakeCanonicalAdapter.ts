import {
  runCivilMasterCaseEngine,
  type CivilMasterCaseResult,
} from "../civilMasterCaseEngine";
import type { EvidenceItem } from "../types/civil-case";
import { formatRecordedAmount } from "../format/recordedAmount";
import { nameRecorded } from "../privacy/modelPayloadNames";
import { sideToldToAi } from "../caseFile/side";
import { runCourtSimplifiedBrain } from "../intelligence/courtSimplifiedBrain";
import type { CourtSimplifiedBrainOutput } from "../intelligence/intelligenceTypes";
import type { ResearchCaseContext } from "../caseFile/aiCaseContext";

export type CivilCanonicalStage =
  | "starting-case"
  | "responding"
  | "already-started"
  | "conference"
  | "motion"
  | "trial"
  | "enforcement"
  | "urgent"
  | "not-sure";

export type CivilCanonicalEvidenceFile = {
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
  relatedIssue: string;
  evidenceDate: string;
  createdBy: string;
  whyItMatters: string;
};

export type CivilCanonicalIntakeInput = {
  caseId?: string;
  /** The case file's kind of case in words, for the AI research (caseFile/aiCaseContext.ts researchCaseContext). Checked by the route. */
  caseContext?: ResearchCaseContext;
  caseStage: CivilCanonicalStage;
  issues: string[];
  documents: string[];
  uploadedEvidenceFiles: CivilCanonicalEvidenceFile[];
  yourName: string;
  otherParty: string;
  yourRole: string;
  courtLocation: string;
  courtFileNumber: string;
  amountClaimed: string;
  limitationDeadline: string;
  facts: string;
  timeline: string;
  evidence: string;
  missingEvidence: string;
  damagesBreakdown: string;
  legalRemedy: string;
  settlementEfforts: string;
  serviceDetails: string;
  urgent: string;
  humanRightsGrounds: string;
  discriminationFacts: string;
  accommodationRequests: string;
  governmentActor: string;
  publicDecisionOrConduct: string;
  institutionalFacts: string;
  privacyRecordsFacts: string;
};

export type CivilCanonicalIntakeResult = {
  courtPath: "civil";
  province: "Ontario";
  stage: CivilCanonicalStage;
  role: string;
  civilMasterResult: CivilMasterCaseResult;
  brain: CourtSimplifiedBrainOutput;
  masterResultPatch: Record<string, unknown>;
  dashboardPatch: Record<string, unknown>;
  recommendedNextRoute?: string;
};

function clean(value: unknown): string {
  return String(value || "").trim();
}

function cleanList(values: unknown[]): string[] {
  return Array.from(new Set(values.map(clean).filter(Boolean)));
}

const issueLabels: Record<string, string> = {
  contract: "Contract / agreement dispute",
  negligence: "Negligence / harm / damages",
  "institutional-negligence": "Institutional negligence / system failure",
  "professional-negligence": "Professional negligence",
  "human-rights": "Human Rights / discrimination",
  "disability-accommodation": "Disability accommodation issue",
  "employment-human-rights": "Employment discrimination / accommodation",
  "housing-human-rights": "Housing discrimination",
  "education-human-rights": "School / education discrimination",
  charter: "Charter / constitutional issue",
  "government-public-authority": "Government / public authority conduct",
  "police-conduct": "Police / law enforcement conduct",
  "judicial-review": "Judicial review / review of decision",
  "tribunal-overlap": "Tribunal and court overlap",
  defamation: "Defamation / reputational harm",
  privacy: "Privacy / records / disclosure issue",
  property: "Property / land / possession issue",
  debt: "Debt / money owed",
  employment: "Employment-related civil issue",
  "fraud-misrepresentation": "Fraud / misrepresentation",
  "intentional-tort": "Intentional harm / harassment / assault-related civil issue",
  injunction: "Injunction / urgent court order",
  estate: "Estate / probate / trust issue",
  motion: "Motion in an existing case",
  appeal: "Appeal / leave to appeal",
  enforcement: "Enforcement / collection after judgment",
  other: "Other civil issue",
};

const documentLabels: Record<string, string> = {
  "statement-claim": "Statement of Claim already filed / served",
  "statement-defence": "Statement of Defence already filed / received",
  "notice-application": "Notice of Application already filed / received",
  "notice-motion": "Notice of Motion already filed / received",
  "affidavit-service": "Affidavit of Service completed",
  affidavit: "Affidavit already prepared",
  "tribunal-application": "Tribunal application already started",
  "human-rights-application": "Human Rights application already started",
  "judicial-review-materials": "Judicial review materials started",
  "demand-letter": "Demand letter / warning letter sent",
  order: "Order already made",
  judgment: "Judgment already obtained",
  discovery: "Discovery / Affidavit of Documents started",
  "trial-record": "Trial record / trial materials started",
  nothing: "Nothing filed yet",
  "not-sure": "Not sure",
};

function labels(values: string[], mapping: Record<string, string>): string[] {
  return values.map((value) => mapping[value] || value);
}

/** Exported for verifyNoFilenamesToModel. See that file. */
export function buildUploadNarrative(input: CivilCanonicalIntakeInput): string {
  return input.uploadedEvidenceFiles
    .map((file) =>
      cleanList([
        `reference=${file.reference}`,
        `size=${file.size}`,
        `type=${file.type}`,
        `title=${file.title}`,
        `description=${file.description}`,
        `relatedIssue=${file.relatedIssue}`,
        `evidenceDate=${file.evidenceDate}`,
        `createdBy=${file.createdBy}`,
        `whyItMatters=${file.whyItMatters}`,
      ]).join(" | "),
    )
    .join("; ");
}

/**
 * `forModel` decides the two name lines. The same narrative is the case
 * summary saved in the Canadian database (names kept: it is the user's own
 * file) and the text sent to the model (names replaced -- see
 * privacy/modelPayloadNames.ts). Until 2026-09-29 one string served both, so
 * removing names from the model also removed them from the saved summary.
 */
function buildNarrative(input: CivilCanonicalIntakeInput, { forModel }: { forModel: boolean }): string {
  const name = (value: string) => (forModel ? nameRecorded(value) : value);
  return cleanList([
    "Court path: Civil",
    "Jurisdiction: Ontario",
    `Stage: ${input.caseStage}`,
    `User role: ${sideToldToAi(input.yourRole) ?? "not entered"}`,
    // Names are never sent to the model -- see privacy/modelPayloadNames.ts.
    input.yourName && `User / party name: ${name(input.yourName)}`,
    input.otherParty && `Other party: ${name(input.otherParty)}`,
    input.courtLocation && `Court location: ${input.courtLocation}`,
    input.courtFileNumber && `Court file number: ${input.courtFileNumber}`,
    input.amountClaimed && `Amount claimed or disputed: ${formatRecordedAmount(input.amountClaimed)}`,
    input.limitationDeadline && `Limitation or deadline concern: ${input.limitationDeadline}`,
    input.issues.length && `Selected issues: ${labels(input.issues, issueLabels).join("; ")}`,
    input.documents.length &&
      `Existing documents: ${labels(input.documents, documentLabels).join("; ")}`,
    input.facts && `Facts: ${input.facts}`,
    input.timeline && `Timeline: ${input.timeline}`,
    input.evidence && `Known evidence: ${input.evidence}`,
    input.missingEvidence && `Missing evidence: ${input.missingEvidence}`,
    input.damagesBreakdown && `Damages / impact: ${input.damagesBreakdown}`,
    input.legalRemedy && `Requested remedy: ${input.legalRemedy}`,
    input.settlementEfforts && `Settlement efforts: ${input.settlementEfforts}`,
    input.serviceDetails && `Service details: ${input.serviceDetails}`,
    input.urgent && `Urgent concerns: ${input.urgent}`,
    input.humanRightsGrounds && `Human Rights ground: ${input.humanRightsGrounds}`,
    input.discriminationFacts && `Discrimination facts: ${input.discriminationFacts}`,
    input.accommodationRequests && `Accommodation requests: ${input.accommodationRequests}`,
    input.governmentActor && `Government / public actor: ${input.governmentActor}`,
    input.publicDecisionOrConduct && `Public decision or conduct: ${input.publicDecisionOrConduct}`,
    input.institutionalFacts && `Institutional / professional facts: ${input.institutionalFacts}`,
    input.privacyRecordsFacts && `Privacy / records facts: ${input.privacyRecordsFacts}`,
    input.uploadedEvidenceFiles.length &&
      `Uploaded evidence metadata: ${buildUploadNarrative(input)}`,
  ]).join("\n");
}

function buildEvidenceItems(input: CivilCanonicalIntakeInput): EvidenceItem[] {
  const uploaded = input.uploadedEvidenceFiles.map((file, index) => ({
    id: file.id || `civil_uploaded_${index + 1}`,
    title: file.title || file.reference,
    description: cleanList([
      file.description,
      file.whyItMatters && `Why it matters: ${file.whyItMatters}`,
      file.createdBy && `Created/provided by: ${file.createdBy}`,
    ]).join(" "),
    category: "uploaded-civil-evidence",
    relevance: file.whyItMatters,
    relatedIssue: file.relatedIssue,
    relatedLegalElement: file.relatedIssue,
    source: file.createdBy || file.reference,
    date: file.evidenceDate,
    content: file.description || file.whyItMatters || file.reference,
    label: file.title || file.reference,
    reference: file.reference,
    fileType: file.type,
  }));

  if (!clean(input.evidence)) return uploaded as EvidenceItem[];
  return [
    ...uploaded,
    {
      id: "civil_described_evidence",
      title: "Described civil evidence",
      description: input.evidence,
      category: "described-evidence",
      relevance: "User described this as known evidence.",
      relatedIssue: input.issues.join(", "),
      relatedLegalElement: "general proof",
      source: "intake",
      date: "",
      content: input.evidence,
      label: "Described civil evidence",
      fileName: "",
      fileType: "text",
    } as EvidenceItem,
  ];
}

/**
 * The civil library entries (civilClaimTypes.ts) a picked issue points to.
 * Navigation only: the entries join the AI's source pack as material that MAY
 * apply, and nothing here says the user's facts meet any test. Issues with no
 * sourced library entry yet map to nothing, which is the honest answer.
 */
const CIVIL_ISSUE_LIBRARY: Record<string, string[]> = {
  contract: ["civil-claim-breach-of-contract"],
  debt: ["civil-claim-debt-or-liquidated-demand"],
  negligence: ["civil-claim-negligence"],
  "institutional-negligence": ["civil-claim-negligence"],
  "professional-negligence": ["civil-claim-negligence"],
  "fraud-misrepresentation": ["civil-claim-negligent-misrepresentation"],
  defamation: ["civil-claim-defamation"],
  employment: ["civil-claim-wrongful-dismissal"],
};

export function civilLibraryIdsForIssues(issues: readonly string[] | undefined): string[] {
  return [...new Set((issues ?? []).flatMap((issue) => CIVIL_ISSUE_LIBRARY[issue] ?? []))];
}

export async function runCivilIntakeCanonicalIntegration(
  input: CivilCanonicalIntakeInput,
  options: {
    allowExternalCognition?: boolean;
    existingMasterResult?: unknown;
  } = {},
): Promise<CivilCanonicalIntakeResult> {
  const narrative = buildNarrative(input, { forModel: false });
  const modelNarrative = buildNarrative(input, { forModel: true });
  const civilMasterResult = runCivilMasterCaseEngine({
    caseId: input.caseId,
    title: cleanList([input.yourName, input.otherParty, "Civil Case"]).join(" v. "),
    summary: narrative,
    stage: input.caseStage,
    selectedIssues: labels(input.issues, issueLabels),
    requestedRemedies: cleanList([input.legalRemedy, input.amountClaimed]),
    facts: cleanList([input.facts, input.timeline, input.evidence, input.missingEvidence, input.damagesBreakdown]),
    evidenceItems: buildEvidenceItems(input),
    timeline: [],
    liabilityTheories: [],
    existingRisks: [],
    existingForms: [],
  });

  const brain = await runCourtSimplifiedBrain({
    caseId: input.caseId,
    courtPath: "civil",
    libraryMatterIds: civilLibraryIdsForIssues(input.issues),
    province: "Ontario",
    stage: input.caseStage,
    rawUserText: modelNarrative,
    ...(input.caseContext ? { caseContext: input.caseContext } : {}),
    existingMasterResult: options.existingMasterResult || {},
    sourceType: "user-intake",
    allowExternalCognition: options.allowExternalCognition,
  });

  const masterResultPatch = {
    ...brain.masterResultPatch,
    civilMasterResult,
    civilMasterCase: civilMasterResult.masterCase,
    civilWorkflow: civilMasterResult.workflow,
    civilEvidence: civilMasterResult.evidence,
    civilFormRouting: civilMasterResult.formRouting,
    civilStrategy: civilMasterResult.strategy,
    civilNarrative: civilMasterResult.narrative,
    civilCaseFileCatalog: civilMasterResult.masterCase.caseFileCatalog,
    civilIntegration: {
      source: "civilIntakeCanonicalAdapter",
      specializedSource: "civilMasterCaseEngine",
      canonicalSource: "CourtSimplifiedBrain",
      courtPath: "civil",
      province: "Ontario",
      stage: input.caseStage,
      role: input.yourRole,
    },
  };

  return {
    courtPath: "civil",
    province: "Ontario",
    stage: input.caseStage,
    role: input.yourRole,
    civilMasterResult,
    brain,
    masterResultPatch,
    dashboardPatch: brain.dashboardPatch,
    recommendedNextRoute: brain.recommendedNextRoute,
  };
}
