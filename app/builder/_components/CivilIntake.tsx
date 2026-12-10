"use client";

import { useOpenWholeForm } from "./openWholeForm";
import { usePrepareCaseGuidance, intakeGuidanceHeaders, useIntakeRecovery, useIntakeState, useInputWithStory, useContinueHandler, useBeforeIntakeAI, useValidateIntakeResponse, useSituation } from "../../_components/IntakeRecovery";
import { situationAnswers, stageWords } from "../../../src/lib/case-system/situation/situation";
import { caseFileOf } from "../../../src/lib/case-system/caseFile/caseFile";
import { sideLabelOf, sideToldToAi, sideWordOf } from "../../../src/lib/case-system/caseFile/side";
import { formAnalysisInput } from "../../../src/lib/case-system/caseFile/chatTurnFacts";
import { NotAnsweredYetField } from "../../_components/NotAnsweredYet";
import { useBoxesFollow } from "../../_components/AskedField";
import { researchCaseContext } from "../../../src/lib/case-system/caseFile/aiCaseContext";
import AnalysisProgress, { ANALYSIS_TIMEOUT_MS } from "./AnalysisProgress";
import StoryChangedNotice, { useStoryAnswersOutdated } from "../../_components/StoryChangedNotice";
import ReviewNeededNotice from "../../_components/ReviewNeededNotice";
import StoryEditor from "./StoryEditor";

import { IntakeRequest } from "../../_components/intakeRequest";

import TidyWordingReview from "./TidyWordingReview";
import GuidedFormChat, { type GuidedValues } from "./GuidedFormChat";
import { CIVIL_DOCUMENT_OPTIONS, CIVIL_ISSUE_OPTIONS, civilGuidedFields } from "./guidedFields";
import type { PersonAnswers } from "./stageFromAnswers";
import { dateAnswerCheck } from "../../../src/lib/case-system/dates";
import { SourcedQuestionsCard, useSourcedQuestions, withSourcedAnswerList, type SourcedAnswer } from "./SourcedQuestions";
import MunicipalNoticeFirst from "./MunicipalNoticeFirst";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnalysisResult,
  StoredCaseData,
  UniversalStage,
  cleanList,
  getStageLabel,
} from "./builderTypes";

import {
  type CivilMasterCaseResult,
} from "../../../src/lib/case-system/civilMasterCaseEngine";
import { buildCivilGeneratedQuestions } from "./civilAnalysis";
import type {
  CivilCanonicalIntakeInput,
  CivilCanonicalIntakeResult,
} from "../../../src/lib/case-system/orchestration/civilIntakeCanonicalAdapter";
import { supabase } from "../../../src/lib/supabase/client";
import { ensureSafetyChecked, safetyConcernFromAnalysis } from "../../../src/lib/case-system/intake/clientSafetyCheck";
import { IMMEDIATE_DANGER_MESSAGE } from "@/src/lib/content-library/crisisMessages";
import SafetyHalt from "@/app/_components/SafetyHalt";
import LegalAdviceDeflection from "../../_components/LegalAdviceDeflection";
import {
  assignReferences,
  describeFileType,
  evidenceFileId,
  readSelectedFiles,
} from "../../../src/lib/case-system/evidence/evidenceReference";
import EvidenceFileNotice from "../../_components/EvidenceFileNotice";
import { formatRecordedAmount } from "../../../src/lib/case-system/format/recordedAmount";
import {
  type NarrativePrefillFact,
} from "../../../src/lib/case-system/intelligence/narrativePrefill";

type EvidenceFile = {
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

type Props = {
  onComplete: (analysis: AnalysisResult, payload: StoredCaseData) => void;
  /** Follow-up answers this case already holds (intakeData.extra.sourcedAnswers; Step 2A). */
  earlierSourcedAnswers?: SourcedAnswer[];
  caseId?: string | null;
  location: { province: "Ontario"; city: string };
  initialStory: string;
  /** The case's stored entries, when the person comes back to update it (caseRecord.storedIntakeValues). */
  storedValues?: Record<string, string | string[]>;
};

type CivilIssue =
  | "contract"
  | "negligence"
  | "institutional-negligence"
  | "professional-negligence"
  | "human-rights"
  | "disability-accommodation"
  | "employment-human-rights"
  | "housing-human-rights"
  | "education-human-rights"
  | "charter"
  | "government-public-authority"
  | "police-conduct"
  | "judicial-review"
  | "tribunal-overlap"
  | "defamation"
  | "privacy"
  | "property"
  | "debt"
  | "employment"
  | "fraud-misrepresentation"
  | "intentional-tort"
  | "injunction"
  | "estate"
  | "motion"
  | "appeal"
  | "enforcement"
  | "other";

type CivilDocument =
  | "statement-claim"
  | "statement-defence"
  | "notice-application"
  | "notice-motion"
  | "affidavit-service"
  | "affidavit"
  | "order"
  | "judgment"
  | "tribunal-application"
  | "human-rights-application"
  | "judicial-review-materials"
  | "demand-letter"
  | "discovery"
  | "trial-record"
  | "nothing"
  | "not-sure";

type CivilInput = Omit<
  CivilCanonicalIntakeInput,
  "caseId" | "caseStage" | "issues" | "documents" | "uploadedEvidenceFiles"
> & {
  province: string;
  city: string;
  caseStage: UniversalStage;
  issues: CivilIssue[];
  documents: CivilDocument[];
  uploadedEvidenceFiles: EvidenceFile[];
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

const defaultInput: CivilInput = {
  province: "",
  city: "",
  caseStage: "not-sure",
  issues: [],
  documents: [],
  uploadedEvidenceFiles: [],
  yourName: "",
  otherParty: "",
  yourRole: "",
  courtLocation: "",
  courtFileNumber: "",
  amountClaimed: "",
  limitationDeadline: "",
  facts: "",
  timeline: "",
  evidence: "",
  missingEvidence: "",
  damagesBreakdown: "",
  legalRemedy: "",
  settlementEfforts: "",
  serviceDetails: "",
  urgent: "",
  humanRightsGrounds: "",
  discriminationFacts: "",
  accommodationRequests: "",
  governmentActor: "",
  publicDecisionOrConduct: "",
  institutionalFacts: "",
  privacyRecordsFacts: "",
};

const issueOptions = CIVIL_ISSUE_OPTIONS as { value: CivilIssue; label: string }[];

const documentOptions = CIVIL_DOCUMENT_OPTIONS as { value: CivilDocument; label: string }[];

function toggleArrayValue<T extends string>(items: T[], value: T): T[] {
  if (value === "nothing") return items.includes(value) ? [] : [value];
  if (value === "not-sure") return items.includes(value) ? [] : [value];

  const cleaned = items.filter((item) => item !== "nothing" && item !== "not-sure");

  return cleaned.includes(value)
    ? cleaned.filter((item) => item !== value)
    : [...cleaned, value];
}

function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function labelsFromValues<T extends string>(
  selected: T[],
  options: { value: T; label: string }[],
): string[] {
  return cleanList(
    selected.map((value) => options.find((option) => option.value === value)?.label || value),
  );
}

function buildCivilNarrative(input: CivilInput): string {
  return cleanList([
    `Court path: Civil`,
    `Stage: ${getStageLabel(input.caseStage)}`,
    input.yourName ? `User / party name: ${input.yourName}` : "",
    input.otherParty ? `Other party: ${input.otherParty}` : "",
    sideToldToAi(input.yourRole) ? `User role: ${sideToldToAi(input.yourRole)}` : "",
    input.courtLocation ? `Court or tribunal location: ${input.courtLocation}` : "",
    input.courtFileNumber ? `File number: ${input.courtFileNumber}` : "",
    input.amountClaimed ? `Amount claimed or disputed: ${formatRecordedAmount(input.amountClaimed)}` : "",
    input.limitationDeadline ? `Limitation or deadline concern: ${input.limitationDeadline}` : "",
    input.issues.length ? `Selected issue signals: ${labelsFromValues(input.issues, issueOptions).join("; ")}` : "",
    input.documents.length ? `Existing document signals: ${labelsFromValues(input.documents, documentOptions).join("; ")}` : "",
    input.facts ? `Main story: ${input.facts}` : "",
    input.timeline ? `Timeline: ${input.timeline}` : "",
    input.evidence ? `Known evidence: ${input.evidence}` : "",
    input.missingEvidence ? `Missing evidence: ${input.missingEvidence}` : "",
    input.damagesBreakdown ? `Damages / impact: ${input.damagesBreakdown}` : "",
    input.legalRemedy ? `Requested remedy: ${input.legalRemedy}` : "",
    input.settlementEfforts ? `Settlement efforts: ${input.settlementEfforts}` : "",
    input.serviceDetails ? `Service details: ${input.serviceDetails}` : "",
    input.urgent ? `Urgent concerns: ${input.urgent}` : "",
    input.humanRightsGrounds ? `Human Rights ground: ${input.humanRightsGrounds}` : "",
    input.discriminationFacts ? `Discrimination facts: ${input.discriminationFacts}` : "",
    input.accommodationRequests ? `Accommodation requests: ${input.accommodationRequests}` : "",
    input.governmentActor ? `Government / public actor: ${input.governmentActor}` : "",
    input.publicDecisionOrConduct ? `Public decision or conduct: ${input.publicDecisionOrConduct}` : "",
    input.institutionalFacts ? `Institutional / professional facts: ${input.institutionalFacts}` : "",
    input.privacyRecordsFacts ? `Privacy / records facts: ${input.privacyRecordsFacts}` : "",
    input.uploadedEvidenceFiles.length
      ? `Uploaded evidence files: ${input.uploadedEvidenceFiles
          .map((file) =>
            cleanList([
              file.reference,
              file.title,
              file.description,
              file.relatedIssue,
              file.evidenceDate,
              file.createdBy,
              file.whyItMatters,
            ]).join(" | "),
          )
          .join("; ")}`
      : "",
  ]).join("\n");
}

function buildCompactCivilPayload(
  payload: StoredCaseData,
  input: CivilInput,
): Record<string, unknown> {
  return {
    courtPath: payload.courtPath,
    pathLabel: payload.pathLabel,
    caseStage: payload.caseStage,
    yourName: payload.yourName,
    otherParty: payload.otherParty,
    facts: payload.facts,
    timeline: payload.timeline,
    evidence: payload.evidence,
    missingEvidence: payload.missingEvidence,
    goal: payload.goal,
    urgent: payload.urgent,
    extra: {
      architectureMode: "civil-canonical-integration",
      sourceOfTruth: "MasterCaseSchema",
      issues: input.issues,
      documents: input.documents,
      yourRole: input.yourRole,
      courtLocation: input.courtLocation,
      courtFileNumber: input.courtFileNumber,
      amountClaimed: input.amountClaimed,
      limitationDeadline: input.limitationDeadline,
      damagesBreakdown: input.damagesBreakdown,
      legalRemedy: input.legalRemedy,
      settlementEfforts: input.settlementEfforts,
      serviceDetails: input.serviceDetails,
      humanRightsGrounds: input.humanRightsGrounds,
      discriminationFacts: input.discriminationFacts,
      accommodationRequests: input.accommodationRequests,
      governmentActor: input.governmentActor,
      publicDecisionOrConduct: input.publicDecisionOrConduct,
      institutionalFacts: input.institutionalFacts,
      privacyRecordsFacts: input.privacyRecordsFacts,
      uploadedEvidenceFileCount: input.uploadedEvidenceFiles.length,
      uploadedEvidenceFileNames: input.uploadedEvidenceFiles.map(
        (file) => file.reference,
      ),
    },
  };
}

function buildCivilAnalysisFromMaster(
  input: CivilInput,
  masterResult: CivilMasterCaseResult,
  result: CivilCanonicalIntakeResult,
): AnalysisResult {
  const masterCase = masterResult.masterCase;

  // Real questions the engine generated for this case. Without these the
  // overview has nothing ending in "?" to show and falls back to its generic
  // placeholder, which is what every Civil case used to display.
  const generatedQuestions = buildCivilGeneratedQuestions(
    result.brain.intelligence,
    input.documents,
  );

  const completedForms = labelsFromValues(
    input.documents.filter((doc) => doc !== "nothing" && doc !== "not-sure"),
    documentOptions,
  );

  const receivedForms = completedForms;

  const requiredNextForms = cleanList([
    ...masterCase.formNeeds.map((form) => form.title),
    ...masterResult.formRouting.requiredNow.map((form) => form.title),
    ...masterResult.formRouting.recommendedNow.map((form) => form.title),
  ]);

  const risksAndGaps = cleanList([
    ...masterCase.risks.map((risk) => `${risk.title}: ${risk.description}`),
    ...masterCase.missingInformation,
    ...masterResult.strategy.proofGaps,
  ]);

  const proceduralRisks = cleanList([
    ...masterCase.risks
      .filter((risk) => risk.source === "procedure")
      .map((risk) => `${risk.title}: ${risk.description}`),
    ...masterCase.procedureProfile.limitationConcerns,
    ...masterCase.procedureProfile.jurisdictionConcerns,
    ...masterCase.procedureProfile.readinessWarnings,
  ]);

  const damagesIssues = cleanList([
    ...masterCase.damagesProfile.financialLosses,
    ...masterCase.damagesProfile.emotionalHarms,
    ...masterCase.damagesProfile.reputationalHarms,
    ...masterCase.damagesProfile.physicalHarms,
    ...masterCase.damagesProfile.causationConcerns,
    ...masterCase.damagesProfile.damagesProofMissing,
  ]);

  const suggestedFocus = cleanList([
    ...masterResult.dashboardSummary.immediateNextSteps,
    ...masterResult.strategy.tacticalNextMoves,
    ...masterResult.strategy.readinessStrategy,
  ]);

  const documentUploadRequests = cleanList([
    ...masterCase.caseFileCatalog.missingCriticalDocuments,
    ...masterCase.evidenceProfile.missingEvidence,
    ...masterCase.caseFileCatalog.nextDocumentActions,
  ]);

  const inferredFacts = cleanList([
    // Was `Readiness level: organized (52/100).` and `Strongest theories: X`
    // — a grade with a number, and a ranking of the user's own theories
    // against each other. The count is the fact the grade stood for; the
    // theories are reported as detected, in full.
    `${masterCase.readiness.recordedCount} of ${masterCase.readiness.expectedCount} case sections have something recorded.`,
    `Procedural track: ${masterCase.procedureProfile.proceduralTrack}.`,
    masterCase.civilCaseTypes.length
      ? `Detected civil path: ${masterCase.civilCaseTypes.join(", ")}.`
      : "",
    masterResult.strategy.recordedTheories.length
      ? `Legal theories recorded: ${masterResult.strategy.recordedTheories.join(", ")}.`
      : "",
    input.amountClaimed ? `Amount claimed or disputed: ${formatRecordedAmount(input.amountClaimed)}.` : "",
    input.limitationDeadline ? `Limitation/deadline issue: ${input.limitationDeadline}.` : "",
    input.uploadedEvidenceFiles.length
      // "uploaded ... captured" said the file was held. Nothing is uploaded and
      // nothing is captured -- the name and what the user typed are listed.
      ? `${input.uploadedEvidenceFiles.length} evidence file(s) listed.`
      : "",
  ]);

  const guidance = cleanList([
    ...masterCase.nextSteps,
    ...masterResult.strategy.readinessStrategy,
    ...masterResult.strategy.draftingWarnings,
  ]);

  const summary = [
    "Civil Litigation Analysis",
    "",
    `${masterCase.readiness.recordedCount} of ${masterCase.readiness.expectedCount} case sections have something recorded`,
    `Procedural track: ${masterCase.procedureProfile.proceduralTrack}`,
    "",
    "Legal theories recorded:",
    masterResult.strategy.recordedTheories.map((item) => `- ${item}`).join("\n") ||
      "- No legal theory detected yet",
    "",
    // Was "Immediate risks:" / "No major risks detected". The list is gaps and
    // missing information; "immediate" and "major" were the grading words.
    "Gaps and missing information:",
    risksAndGaps.slice(0, 10).map((item) => `- ${item}`).join("\n") ||
      "- Nothing recorded as missing",
    "",
    "Recommended next documents / packages:",
    requiredNextForms.slice(0, 10).map((item) => `- ${item}`).join("\n") ||
      "- No form recommendations generated",
    "",
    "Next focus:",
    suggestedFocus.slice(0, 10).map((item) => `- ${item}`).join("\n") ||
      "- No next focus generated",
  ].join("\n");

  return {
    courtPath: "civil",
    caseStage: getStageLabel(input.caseStage),
    completedForms,
    receivedForms,
    requiredNextForms,
    notNeededNow: masterResult.formRouting.notNeededNow.map((form) => form.title),
    detectedIssues: cleanList([
      ...labelsFromValues(input.issues, issueOptions),
      ...masterCase.civilCaseTypes,
    ]),
    inferredFacts,
    missingInformation: cleanList([
      ...generatedQuestions,
      ...masterCase.missingInformation,
    ]),
    risksAndGaps,
    guidance,
    summary,
    proceduralRisks,
    damagesIssues,
    suggestedFocus,
    documentUploadRequests,
    nextBestActions: generatedQuestions,
    ...(result.brain.intelligence.appliedLaw?.length ? { appliedLaw: result.brain.intelligence.appliedLaw } : {}),
    ...(result.brain.intelligence.research ? { research: result.brain.intelligence.research } : {}),
  };
}

/** The question each civil field answers in the questions one at a time, for the shared date check. */
const CIVIL_QUESTIONS = new Map(civilGuidedFields({ issues: CIVIL_ISSUE_OPTIONS, documents: CIVIL_DOCUMENT_OPTIONS }).map((item) => [item.key, item.question]));

/** The free-text fields of the civil intake, as [field, label, placeholder]. */
const CIVIL_TEXT_FIELDS: [keyof CivilInput, string, string][] = [
          ["courtLocation", "Court or tribunal location", "Example: Ottawa Superior Court, HRTO, Divisional Court, tribunal location"],
          ["courtFileNumber", "Court / tribunal file number, if already started", "Example: CV-25-00000000 or tribunal file number"],
          ["amountClaimed", "Amount claimed or disputed", "Example: $75,000 plus costs"],
          ["limitationDeadline", "Limitation/deadline concerns", "When did the issue happen? Any filing deadline?"],
          ["humanRightsGrounds", "Human Rights ground, if any", "Example: disability, race, sex, family status, age, creed, reprisal, accommodation"],
          ["discriminationFacts", "Discrimination / Human Rights facts", "What unequal treatment, denial, harassment, reprisal, or failure to accommodate happened?"],
          ["accommodationRequests", "Accommodation requests or responses", "What was requested, when, from whom, and what response was received?"],
          ["governmentActor", "Government / public authority involved", "Police, Crown, ministry, school board, hospital, tribunal, municipality, public institution"],
          ["publicDecisionOrConduct", "Government decision, policy, omission, or conduct", "What decision, process, omission, failure, or action is being challenged?"],
          ["institutionalFacts", "Institutional / professional failure facts", "What did the organization or professional know, fail to do, fail to record, or fail to communicate?"],
          ["privacyRecordsFacts", "Privacy / records facts", "What record was accessed, disclosed, withheld, misused, altered, or requested?"],
          ["timeline", "Timeline", "Important dates in order."],
          ["evidence", "Evidence you have", "Contracts, texts, emails, photos, records, receipts, witnesses, policies, reports, decisions."],
          ["missingEvidence", "Evidence still missing", "Documents, records, witnesses, disclosure, policies, recordings, or proof still needed."],
          ["damagesBreakdown", "Damages / loss / impact breakdown", "Money loss, harm, expenses, discrimination impacts, reputational harm, emotional impact, lost opportunity, records harm."],
          ["legalRemedy", "What do you want ordered?", "Money, declaration, injunction, accommodation, correction of records, dismissal, order, costs, tribunal remedy."],
          ["settlementEfforts", "Settlement efforts", "Offers, letters, discussions, refusals, payment proposals, accommodation discussions."],
          ["serviceDetails", "Service details", "Who was served, when, where, how, and by whom?"],
          ["urgent", "Anything urgent?", "Deadlines, injunction, ongoing harm, limitation issue, enforcement urgency, accommodation urgency."],
];

/** Fields worth a spelling check: free prose, not file numbers or amounts. */
const CIVIL_TIDY_SKIP = new Set<string>(["courtLocation", "courtFileNumber", "amountClaimed"]);

const NO_EARLIER_ANSWERS: SourcedAnswer[] = [];

export default function CivilIntake({ onComplete, caseId, location, initialStory, storedValues, earlierSourcedAnswers }: Props) {
  const [storedInput, setInput] = useInputWithStory<CivilInput>("civil", () => {
    // What the case already holds, under anything newly read from a story
    // (master plan Phase 1: "Update your story" opened a blank form).
    const values: Record<string, unknown> = {
      ...(storedValues ?? {}),
    };
    return {
      ...defaultInput,
      province: location.province,
      city: location.city,
      facts: String(values.facts || initialStory || ""),
      yourName: String(values.yourName || ""),
      otherParty: String(values.otherParty || ""),
      yourRole: String(values.yourRole || ""),
      caseStage: values.caseStage ? values.caseStage as UniversalStage : defaultInput.caseStage,
      amountClaimed: String(values.amountClaimed || ""),
      damagesBreakdown: String(values.damagesBreakdown || ""),
      legalRemedy: String(values.legalRemedy || ""),
      timeline: String(values.timeline || ""),
      serviceDetails: String(values.serviceDetails || ""),
      settlementEfforts: String(values.settlementEfforts || ""),
      urgent: String(values.urgent || ""),
      evidence: String(values.evidence || values.existingOrderDetails || values.enforcementDetails || ""),
      documents: Array.isArray(values.documentStatus)
        ? values.documentStatus as CivilInput["documents"]
        : defaultInput.documents,
    };
  });
  // The situation answers, given before the story (situation.ts), answer the side and what
  // was filed: read from there, never asked again (step 2).
  const [situation] = useSituation();
  const fromStart = useMemo(() => situationAnswers("civil", situation), [situation]);
  const input: CivilInput = useMemo(
    () => ({
      ...storedInput,
      ...(fromStart.role ? { yourRole: fromStart.role } : {}),
      documents: (fromStart.documents ?? storedInput.documents.filter((item) => !(fromStart.excludeDocuments ?? []).includes(item))) as CivilInput["documents"],
      // A stage the situation answers settle; for a case already going, never "starting".
      caseStage: fromStart.caseStage ?? (situation.where === "going" && storedInput.caseStage === "starting-case" ? "already-started" : storedInput.caseStage),
    }),
    [storedInput, fromStart.role, fromStart.documents, fromStart.excludeDocuments, fromStart.caseStage, situation.where],
  );

  const [storageWarning, setStorageWarning] = useState("");
  const [analysisError, setAnalysisError] = useState("");
  // Answers based on an earlier version of the story: no next step until the questions start again (storyBasis.ts).
  const storyChanged = useStoryAnswersOutdated();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const analysisRequest = useRef(new IntakeRequest());
  const requestScope = input;
  useEffect(() => {
    const request = analysisRequest.current;
    return () => request.cancel();
  }, [requestScope, caseId]);
  // One question at a time by default (Step 2C, 2026-10-12); the whole form
  // is one click away and holds exactly the same answers.
  const [mode, setMode] = useIntakeState<"chat" | "form">("civil", "mode", "chat");
  // The overview's "Open the whole form (all your answers)" on a confirmed case (Chrome check of #544, 7 Nov).
  useOpenWholeForm(() => setMode("form"));
  /** Set only on "immediate-danger". Blocks analysis and shows crisis resources. */
  const [safetyHalt, setSafetyHalt] = useState("");
  /** Set on "distress". Shown alongside the intake, which continues. */
  const [safetyNotice, setSafetyNotice] = useState("");
  /** Step 6d: set when the safety pass reports the user asked for legal advice. */
  const [asksForAdvice, setAsksForAdvice] = useState(false);
  const [extractedFacts, setExtractedFacts] = useState<NarrativePrefillFact[]>(
    () => [],
  );
  const submissionInFlight = useRef(false);
  /*
   * The side and the filed documents the PERSON set, by answering the chat or
   * choosing on the form -- never a value prefilled from the story or a saved
   * case they have not touched (stageFromAnswers.ts, walkthrough SW
   * 2026-10-14). Only these can stand as their confirmation of the stage.
   */
  const recovery = useIntakeRecovery();
  // The one continue rule (intakeReview.ts continueNeeds): this route's continue is held while the review still needs something.
  const beforeIntakeAI = useBeforeIntakeAI();
  // The whole form's boxes follow the newest saved answer (rule 3; Chrome check of #544, step 14).
  useBoxesFollow("civil", "input");
  const prepareCaseGuidance = usePrepareCaseGuidance();
  const validateIntakeResponse = useValidateIntakeResponse();
  const [storedPersonSet] = useIntakeState<Set<"yourRole">>("civil", "personSet", new Set());
  const personSet = useRef(new Set(storedPersonSet));
  // Each document item the person chose or cleared themselves; a chat
  // answer sets the whole list. The list counts as theirs only when every
  // item on it is one they chose (review 2026-10-14: one click made a whole
  // prefilled list theirs).
  const [storedPersonDocuments] = useIntakeState<Set<string>>("civil", "personDocuments", new Set());
  const personDocuments = useRef(new Set(storedPersonDocuments));
  // A side or filing answered in the review panel is the person's own answer too: taken in
  // when it arrives, before the line below writes these back (#470 re-test: "Nothing filed
  // yet" answered there settled no stage). The panel sets the whole filing list, like a chat answer.
  useEffect(() => { for (const item of storedPersonSet) personSet.current.add(item); }, [storedPersonSet]);
  useEffect(() => { personDocuments.current = new Set(storedPersonDocuments); }, [storedPersonDocuments]);
  useEffect(() => { recovery?.put("civil", "personSet", [...personSet.current], false); recovery?.put("civil", "personDocuments", [...personDocuments.current], false); });

  function updateField<K extends keyof CivilInput>(field: K, value: CivilInput[K]) {
    setExtractedFacts((current) => current.filter((fact) => fact.field !== field));
    setInput((current) => ({ ...current, [field]: value }));
  }

  function updateEvidenceFile(fileId: string, field: keyof EvidenceFile, value: string) {
    setInput((current) => ({
      ...current,
      uploadedEvidenceFiles: current.uploadedEvidenceFiles.map((file) =>
        file.id === fileId ? { ...file, [field]: value } : file,
      ),
    }));
  }

  function handleEvidenceFilesSelected(files: FileList | null) {
    if (!files) return;

    /*
     * The FileList is read by evidenceReference.readSelectedFiles, which
     * touches size, type and lastModified and never `name`. See that module
     * for why the name is not captured rather than scrubbed later.
     *
     * Numbering happens inside the state updater because "Document N"
     * continues from what is already listed, and only the updater can see
     * that without racing another selection.
     */
    const chosen = readSelectedFiles(files);

    setInput((current) => {
      const existingIds = new Set(current.uploadedEvidenceFiles.map((file) => file.id));
      const newUniqueFiles: EvidenceFile[] = assignReferences(
        current.uploadedEvidenceFiles.map((file) => file.reference),
        chosen.filter((facts) => !existingIds.has(evidenceFileId(facts))),
      ).map((file) => ({
        ...file,
        title: "",
        description: "",
        relatedIssue: "",
        evidenceDate: "",
        createdBy: "",
        whyItMatters: "",
      }));

      return {
        ...current,
        uploadedEvidenceFiles: [...current.uploadedEvidenceFiles, ...newUniqueFiles],
      };
    });
  }

  function removeEvidenceFile(fileId: string) {
    setInput((current) => ({
      ...current,
      uploadedEvidenceFiles: current.uploadedEvidenceFiles.filter((file) => file.id !== fileId),
    }));
  }

  // Questions from the law that applies to the story, asked for as soon as
  // there is a story (it usually arrives from the home page) and again when
  // it is edited. Never blocks the analysis.
  const restoredSourced = useRef(recovery?.read("sourced", "state") !== undefined);
  const sourced = useSourcedQuestions("civil", earlierSourcedAnswers ?? NO_EARLIER_ANSWERS);
  const startSourced = sourced.start;

  /** "Save story" in the story editor (StoryEditor, L42): never called with an empty story. */
  function saveStoryDraft(draft: string) {
    if (draft !== input.facts) updateField("facts", draft);
    void sourced.start(draft, input.yourRole || undefined);
  }
  useEffect(() => {
    if (restoredSourced.current) return;
    void startSourced(input.facts, input.yourRole || undefined);
    // Once, for the story the page opened with; edits ask again on blur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useContinueHandler("civil", () => { void handleAnalyze(); });

  async function handleAnalyze() {
    // The halt offers no way on, from any control: this file's buttons, its retry, and the review panel's "Show my next
    // step", which reaches this through runContinue("civil") (owner's note 8 Dec 2026, item 2; the everywhere review of #706).
    if (safetyHalt) return;
    if (analysisRequest.current.pending) return;
    try {
      await analysisRequest.current.run(async (signal) => {
        await beforeIntakeAI(signal);
        if (!(await prepareCaseGuidance("civil"))) return;
    if (submissionInFlight.current) return;
    if (!input.facts.trim()) {
      setAnalysisError("Add a short description of what happened before continuing the core intake.");
      return;
    }
    // Guests sign in first: the AI danger/distress safety check runs before every
    // analysis and needs an account (site owner, 2026-10-18; same rule as Small Claims).
    const { data: { session: signedIn } } = await supabase.auth.getSession();
    if (!signedIn?.access_token) return;
    submissionInFlight.current = true;
    setStorageWarning("");
    setAnalysisError("");
    setIsAnalyzing(true);

    /*
     * THE SAFETY PASS RUNS BEFORE EXTRACTION. Civil KEEPS the halt.
     *
     * The family path deliberately does not halt (see FamilyIntake.tsx) —
     * someone mid-application about a child may need the form as well as the
     * resources. Civil is closer to Small Claims: nothing here is
     * time-critical in that way, so an explicit statement of current danger
     * stops the intake and shows the crisis resources instead, which is the
     * behaviour Small Claims has had since the pass was introduced.
     *
     * Recorded rather than assumed: the three paths now differ on purpose, and
     * that difference is itself a question for the clinical reviewer
     * (OUTSTANDING_ISSUES section 0a).
     */
    // A check that failed twice is "failed", never clear; the route checks again and records it (item N).
    let safetyFailed = true;
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      // The case id goes with the check, so the server keeps the halt marker with the case (decision 1, 8 Dec 2026).
      const safety = await ensureSafetyChecked(input.facts, session?.access_token, undefined, recovery?.getCaseId() ?? null);
      safetyFailed = safety.status === "failed";
      await validateIntakeResponse(signal);
      signal.throwIfAborted();
      setAsksForAdvice(safety.requestsLegalAdvice);

      if (safety.classification === "immediate-danger") {
        setSafetyHalt(safety.userMessage || IMMEDIATE_DANGER_MESSAGE);
        setIsAnalyzing(false);
        submissionInFlight.current = false;
        return;
      }

      setSafetyNotice(safety.classification === "distress" ? safety.userMessage || "" : "");
    } catch {
      if (signal.aborted) return;
      // Fails open. A classifier fault must never stop someone reaching their
      // own case.
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const { province: _province, city: _city, ...civilBoxes } = input;
      // The form's boxes with the record's answers, the record winning (chatTurnFacts.ts formAnalysisInput, the one
      // function every route builds its analysis input with; site owner, 14 Nov 2026).
      const checkpointNow = recovery?.getReview().checkpoint ?? null;
      const civilAnalysisInput = formAnalysisInput(civilBoxes, checkpointNow, caseFileOf(checkpointNow, recovery?.getSavedMaster() ?? undefined));
      signal.throwIfAborted();
      const response = await fetch("/api/civil/analyze", {
        signal,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...intakeGuidanceHeaders(recovery),
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          input: {
            ...civilAnalysisInput,
            facts: withSourcedAnswerList(civilAnalysisInput.facts, sourced.answeredList()),
            // No side recorded ("I do not know yet") is "not-sure" to the route; "" was refused with a 400.
            yourRole: civilAnalysisInput.yourRole || "not-sure",
            caseId: caseId || undefined,
            // The issues picked, in words, told to the AI research, from the case file through the shared
            // builder (aiCaseContext.ts, rule 8; site owner, 31 Oct).
            caseContext: researchCaseContext(caseFileOf(recovery?.getReview().checkpoint ?? null)),
          },
        }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        result?: CivilCanonicalIntakeResult;
        authenticated?: boolean;
        reasoningMode?: "structured-ai" | "deterministic-fallback";
        analysisAvailable?: boolean;
        error?: string;
      };
      // The server refused a halted case (decision 3, 8 Dec 2026: 423, analysisSafetyGate.ts haltedResponse): the safety page.
      if ((body as { halted?: unknown }).halted === true) {
        setSafetyHalt(IMMEDIATE_DANGER_MESSAGE);
        setIsAnalyzing(false);
        submissionInFlight.current = false;
        return;
      }
      if (!response.ok || !body.ok || !body.result) {
        throw new Error(body.error || "Civil analysis could not be completed.");
      }
      // The browser's check failed: the route checked the same story itself.
      const late = safetyFailed ? safetyConcernFromAnalysis(body) : null;
      if (late?.classification === "immediate-danger") {
        setSafetyHalt(late.userMessage || IMMEDIATE_DANGER_MESSAGE);
        setIsAnalyzing(false);
        submissionInFlight.current = false;
        return;
      }
      if (late?.classification === "distress") setSafetyNotice(late.userMessage || "");

      const result = body.result;
      const masterResult = result.civilMasterResult;
      const analysis = buildCivilAnalysisFromMaster(input, masterResult, result);
      const narrative = buildCivilNarrative(input);

    const payload: StoredCaseData = {
      courtPath: "civil",
      pathLabel: "Civil",
      caseStage: input.caseStage,
      yourName: input.yourName,
      otherParty: input.otherParty,
      facts: narrative,
      timeline: input.timeline,
      evidence: input.evidence,
      missingEvidence: input.missingEvidence,
      goal: input.legalRemedy,
      urgent: input.urgent,
      analysis,
      intelligence: result.brain.intelligence,
      masterResultPatch: result.masterResultPatch,
      dashboardPatch: result.dashboardPatch,
      recommendedNextRoute: result.recommendedNextRoute,
      extra: {
        architectureMode: "civil-canonical-integration",
        sourceOfTruth: "MasterCaseSchema",
        specializedSource: "civilMasterCaseEngine",
        analysisExecution: {
          reasoningMode: body.reasoningMode,
          analysisAvailable: body.analysisAvailable === true,
          authenticated: body.authenticated === true,
          completedAt: new Date().toISOString(),
        },
        civilInput: input,
        // What the person answered themselves about their side and filings
        // (stageFromAnswers.ts): only fields they set, never a prefill.
        personAnswers: {
          // The situation answers are the person's own (step 2), as much as a field they set.
          ...((fromStart.role || personSet.current.has("yourRole")) && input.yourRole ? { side: input.yourRole } : {}),
          ...(input.documents.length > 0 && (fromStart.documents || input.documents.every((item) => personDocuments.current.has(item)))
            ? { filed: [...input.documents], filedLabels: labelsFromValues(input.documents, documentOptions) }
            : {}),
        } satisfies PersonAnswers,
        // Follow-up answers, kept with the case so a return visit doesn't ask them again (Step 2A).
        sourcedAnswers: sourced.answeredList(),
        province: input.province,
        city: input.city,
        issues: input.issues,
        documents: input.documents,
        uploadedEvidenceFiles: input.uploadedEvidenceFiles,
        yourRole: input.yourRole,
        courtLocation: input.courtLocation,
        courtFileNumber: input.courtFileNumber,
        amountClaimed: input.amountClaimed,
        limitationDeadline: input.limitationDeadline,
        damagesBreakdown: input.damagesBreakdown,
        legalRemedy: input.legalRemedy,
        settlementEfforts: input.settlementEfforts,
        serviceDetails: input.serviceDetails,
        humanRightsGrounds: input.humanRightsGrounds,
        discriminationFacts: input.discriminationFacts,
        accommodationRequests: input.accommodationRequests,
        governmentActor: input.governmentActor,
        publicDecisionOrConduct: input.publicDecisionOrConduct,
        institutionalFacts: input.institutionalFacts,
        privacyRecordsFacts: input.privacyRecordsFacts,
      },
    };

      await validateIntakeResponse(signal);

      signal.throwIfAborted();
      onComplete(analysis, payload);
    } catch (error) {
      if (signal.aborted) return;
      setAnalysisError(
        error instanceof Error ? error.message : "Civil analysis could not be completed.",
      );
    }
      }, ANALYSIS_TIMEOUT_MS);
    } catch {
      setAnalysisError("That request did not finish. Your answers are still here; please try again.");
    } finally {
      submissionInFlight.current = false;
      setIsAnalyzing(false);
    }
  }

  // With the day of service already given, the service question asks only how they were served.
  // "Nothing filed yet" is not offered once papers exist (they were served, or something was filed).
  const documentChoices = documentOptions.filter((option) => !(fromStart.excludeDocuments ?? []).includes(option.value));
  const guidedFields = civilGuidedFields({ issues: issueOptions, documents: documentChoices }).map((field) =>
    field.key === "serviceDetails" && fromStart.servedOn ? { ...field, question: "How were you served with the papers (in person, by mail, by email)?" } : field,
  );
  const guidedValues: GuidedValues = {
    facts: input.facts,
    yourRole: input.yourRole,
    documents: input.documents,
    issues: input.issues,
    amountClaimed: input.amountClaimed,
    serviceDetails: input.serviceDetails,
    courtFileNumber: input.courtFileNumber,
    legalRemedy: input.legalRemedy,
    otherParty: input.otherParty,
    urgent: input.urgent,
  };
  function answerGuided(key: string, value: string | string[]) {
    const list = Array.isArray(value) ? value : [value];
    const one = Array.isArray(value) ? value.join(", ") : value;
    switch (key) {
      case "facts": updateField("facts", one); void startSourced(one, input.yourRole || undefined); break;
      case "yourRole": personSet.current.add("yourRole"); updateField("yourRole", one); break;
      case "documents": personDocuments.current = new Set(list); updateField("documents", list.filter((item): item is CivilDocument => documentOptions.some((option) => option.value === item))); break;
      case "issues": updateField("issues", list.filter((item): item is CivilIssue => issueOptions.some((option) => option.value === item))); break;
      case "amountClaimed": updateField("amountClaimed", one); break;
      case "serviceDetails": updateField("serviceDetails", one); break;
      case "courtFileNumber": updateField("courtFileNumber", one); break;
      case "legalRemedy": updateField("legalRemedy", one); break;
      case "otherParty": updateField("otherParty", one); break;
      case "urgent": updateField("urgent", one); break;
    }
  }

  // Answers based on an earlier version of the story are not shown or pre-filled anywhere in
  // this form until the questions start again from the story (storyBasis.ts, re-test 2026-10-18).
  if (storyChanged) {
    return (
      <section data-testid="civil-intake-story-changed" className="mt-6 rounded-3xl border border-[#d8e6df] bg-white p-6">
        <h2 className="text-xl font-bold text-[#10231f]">Civil intake</h2>
        <StoryChangedNotice where="questions" />
        <button type="button" data-testid="civil-intake-continue" disabled className="mt-4 rounded-2xl bg-[#2f7d67] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">Continue to your next steps</button>
      </section>
    );
  }

  return (
    <section onChangeCapture={() => analysisRequest.current.cancel()} className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-bold text-[#10231f]">Civil Intake</h2>

      <p className="mt-3 text-[#4d675f]">
        Confirm the civil details needed next, including the amount, important
        dates, parties, and available documents.
      </p>


      {/*
        Both blocks show safetyPass.ts's fixed constants, never generated text.
        The halt blocks analysis; the notice does not.
      */}
      {asksForAdvice && (
        <div className="mt-5">
          <LegalAdviceDeflection reason="legal-advice" />
        </div>
      )}

      {safetyHalt ? <SafetyHalt testId="civil-safety-halt" message={safetyHalt} /> : null}

      {safetyNotice && !safetyHalt && (
        <div
          role="note"
          aria-live="polite"
          className="mt-5 whitespace-pre-line rounded-2xl border border-[#f0c88a] bg-[#fffaf2] p-4 text-[15px] leading-7 text-[#7a4b12]"
        >
          {safetyNotice}
        </div>
      )}

      {storageWarning && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {storageWarning}
        </div>
      )}


      {analysisError && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {analysisError}
        </div>
      )}
      <AnalysisProgress reading={isAnalyzing} error={analysisError} onRetry={() => void handleAnalyze()} onStop={() => { analysisRequest.current.cancel(); setAnalysisError("Stopped. Your answers are still here; you can try again."); }} />

      {extractedFacts.length > 0 && (
        <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-[#24463d]">
          <p className="font-semibold">Found in your description — review/edit</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {extractedFacts.map((fact) => (
              <li key={fact.field}>
                {fact.field}: {Array.isArray(fact.value) ? fact.value.join(", ") : fact.value}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-5">
        {/* In both views once there is a story: in the questions it was hidden (#470 re-test). */}
        {(mode !== "chat" || input.facts.trim()) ? <StoryEditor section="civil" story={input.facts} onSave={saveStoryDraft} ids={{ draft: "civil-story-draft", save: "civil-story-save" }} /> : null}

        {/* THE HALT OFFERS NO WAY ON (owner's note, 8 Dec 2026, item 2): while "this intake cannot continue right now"
            shows, the questions and their Continue are not drawn. The story stays editable above. test:safety-coverage. */}
        {safetyHalt ? null : (<>
        {mode === "chat" ? (<>
          <GuidedFormChat
            tribunalCourt="civil"
            fields={guidedFields}
            values={guidedValues}
            fromStart={[...(fromStart.role ? ["yourRole"] : []), ...(fromStart.documents ? ["documents"] : [])]}
            startWords={{ yourRole: fromStart.roleWords }}
            onAnswer={answerGuided}
            onDone={handleAnalyze}
            onShowForm={() => setMode("form")}
            busy={isAnalyzing || sourced.state === "loading"}
          />
          {/* The one-at-a-time route too: its Continue says what is missing beside it (#468 re-test). */}
          <ReviewNeededNotice from="civil" />
        </>) : (
          <button type="button" onClick={() => setMode("chat")} className="justify-self-start text-sm font-semibold text-[#2f7d67] underline">
            Answer one question at a time instead
          </button>
        )}
        <div hidden={mode === "chat"} className="grid gap-5">
        <div className="rounded-3xl border border-[#cde7dc] bg-[#f8fcfa] p-5">
          <h3 className="text-lg font-bold text-[#10231f]">Location confirmed on Home</h3>
          <p className="mt-2 text-sm text-[#4d675f]">Location: {input.city}, {input.province}.</p>
        </div>
        <label className="block">
          <span className="font-semibold text-[#16302b]">Case stage</span>
          {fromStart.caseStage ? (
            <p data-testid="stage-from-start" className="mt-2 rounded-2xl border border-[#d8e6df] bg-[#f3f8f5] px-4 py-3">{stageWords(fromStart)} <span className="text-sm text-[#4d675f]">(from your answers at the start; change them at the top of the page)</span></p>
          ) : (
          <select
            value={input.caseStage}
            onChange={(e) => updateField("caseStage", e.target.value as UniversalStage)}
            className="mt-2 w-full rounded-2xl border border-[#d8e6df] bg-white px-4 py-3"
          >
            <option value="not-sure">Not sure</option>
            <option value="starting-case">Starting a new civil case</option>
            <option value="responding">Responding to a civil case</option>
            <option value="already-started">Case already started</option>
            <option value="conference">Pre-trial conference or case management</option>
            <option value="motion">Motion stage</option>
            <option value="trial">Trial preparation</option>
            <option value="enforcement">Enforcement</option>
            <option value="urgent">Urgent issue</option>
          </select>
          )}
        </label>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="font-semibold text-[#16302b]">Your name</span>
            <input
              value={input.yourName}
              onChange={(e) => updateField("yourName", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
              placeholder="Full legal name or business name"
            />
          </label>

          {/* A "not sure" in this box is never shown as its answer (item 4, 6 Nov). */}
          <NotAnsweredYetField field="otherParty" value={input.otherParty} label="Other party">
          <label className="block">
            <span className="font-semibold text-[#16302b]">Other party</span>
            <input
              value={input.otherParty}
              onChange={(e) => updateField("otherParty", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
              placeholder="Person, business, institution, employer, landlord, school, police, government body"
            />
          </label>
          </NotAnsweredYetField>
        </div>

        <label className="block">
          <span className="font-semibold text-[#16302b]">Your role</span>
          {fromStart.role ? (
            <p data-testid="role-from-start" data-fact="side" className="mt-2 rounded-2xl border border-[#d8e6df] bg-[#f3f8f5] px-4 py-3">{sideLabelOf(sideWordOf(fromStart.role), "civil")} <span className="text-sm text-[#4d675f]">(from your answers at the start; change them at the top of the page)</span></p>
          ) : (
          <select
            value={input.yourRole}
            onChange={(e) => {
              personSet.current.add("yourRole");
              updateField("yourRole", e.target.value);
            }}
            className="mt-2 w-full rounded-2xl border border-[#d8e6df] bg-white px-4 py-3"
          >
            <option value="">Select your role</option>
            <option value="plaintiff">Plaintiff</option>
            <option value="defendant">Defendant</option>
            <option value="applicant">Applicant</option>
            <option value="respondent">Respondent</option>
            <option value="moving-party">Moving party</option>
            <option value="responding-party">Responding party</option>
            <option value="other">Other</option>
            <option value="not-sure">Not sure</option>
          </select>
          )}
        </label>

        <div>
          <h3 className="font-semibold text-[#16302b]">What documents already exist?</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {documentChoices.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  personDocuments.current.add(option.value);
                  updateField("documents", toggleArrayValue(input.documents, option.value));
                }}
                className={`rounded-2xl border px-4 py-3 text-left text-sm ${
                  input.documents.includes(option.value)
                    ? "border-[#2f7d67] bg-[#e9f7f2] text-[#16302b]"
                    : "border-[#d8e6df] bg-white text-[#4d675f]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-[#16302b]">What issues may be involved?</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {issueOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  updateField("issues", toggleArrayValue(input.issues, option.value))
                }
                className={`rounded-2xl border px-4 py-3 text-left text-sm ${
                  input.issues.includes(option.value)
                    ? "border-[#2f7d67] bg-[#e9f7f2] text-[#16302b]"
                    : "border-[#d8e6df] bg-white text-[#4d675f]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {CIVIL_TEXT_FIELDS.map(([field, label, placeholder]) => {
          // The same date check as the questions one at a time (dates.ts): a box whose
          // question asks for a date says what it still needs (step 1 reviewer: "Oct 6,
          // in person" was kept here without asking for the year).
          const question = CIVIL_QUESTIONS.get(field);
          const typed = String(input[field as keyof CivilInput] ?? "").trim();
          const needsMore = question && typed ? dateAnswerCheck(question, typed) : null;
          return (
          // A fact said "not sure" (here or anywhere) is not asked again: the quiet line, with "Add it" (site owner, 31 Oct).
          <NotAnsweredYetField key={field} field={field} facts={field === "timeline" ? ["whenHappened"] : undefined} value={input[field as keyof CivilInput]} label={label}>
          <label className="block">
            <span className="font-semibold text-[#16302b]">{label}</span>
            <textarea
              value={String(input[field as keyof CivilInput])}
              onChange={(e) =>
                updateField(field as keyof CivilInput, e.target.value as never)
              }
              className="mt-2 min-h-24 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
              placeholder={placeholder}
            />
            {needsMore ? <span data-testid="civil-field-needs-more" className="mt-1 block text-sm text-[#8a4b12]">{needsMore}</span> : null}
          </label>
          </NotAnsweredYetField>
          );
        })}

        <div className="rounded-3xl border border-dashed border-[#b8d8cc] bg-[#f8fcfa] p-5">
          <h3 className="text-lg font-bold text-[#10231f]">
            List your civil evidence
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#4d675f]">
            Add contracts, screenshots, emails, PDFs, court documents, invoices,
            receipts, photos, government records, accommodation records, policies,
            medical records, police records, school records, tribunal documents,
            or other civil evidence.
          </p>

          {/*
            LSO Step 8. Sits directly under the heading, before the picker: a
            caution a person reads after choosing is a caution that arrived too
            late. See EvidenceFileNotice.tsx for what actually happens to a file.
          */}
          <EvidenceFileNotice />

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#d8e6df] bg-white px-4 py-6 text-center hover:bg-[#f4fbf8]">
            <span className="font-semibold text-[#2f7d67]">
              Choose files to list
            </span>
            <span className="mt-1 text-sm text-[#6b8078]">
              You can select multiple files
            </span>
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(event) => handleEvidenceFilesSelected(event.target.files)}
            />
          </label>

          {input.uploadedEvidenceFiles.length > 0 && (
            <div className="mt-5">
              <h4 className="font-semibold text-[#16302b]">
                Selected evidence files
              </h4>

              <div className="mt-3 grid gap-4">
                {input.uploadedEvidenceFiles.map((file) => (
                  <div
                    key={file.id}
                    className="rounded-2xl border border-[#d8e6df] bg-white p-4"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        {/* File name deliberately absent -- see evidenceReference.ts. */}
                        <p className="font-semibold text-[#16302b]">{file.reference}</p>
                        <p className="mt-1 text-sm text-[#6b8078]">
                          {describeFileType(file.type)} · {formatFileSize(file.size)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeEvidenceFile(file.id)}
                        className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-4 grid gap-4">
                      <label className="block">
                        <span className="text-sm font-semibold text-[#16302b]">
                          Your label for this document
                        </span>
                        <span
                          data-testid="evidence-label-hint"
                          className="mt-1 block text-xs leading-5 text-[#6b8078]"
                        >
                          Your own label for this document. Optional, and sent to our AI provider along with what you write about it.
                        </span>
                        <input
                          value={file.title}
                          onChange={(e) => updateEvidenceFile(file.id, "title", e.target.value)}
                          className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
                          placeholder="Example: Accommodation denial email"
                        />
                      </label>

                      <label className="block">
                        <span className="text-sm font-semibold text-[#16302b]">
                          Description
                        </span>
                        <textarea
                          value={file.description}
                          onChange={(e) => updateEvidenceFile(file.id, "description", e.target.value)}
                          className="mt-2 min-h-20 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
                          placeholder="What is this file? What does it show?"
                        />
                      </label>

                      <div className="grid gap-4 md:grid-cols-2">
                        <label className="block">
                          <span className="text-sm font-semibold text-[#16302b]">
                            Related issue
                          </span>
                          <input
                            value={file.relatedIssue}
                            onChange={(e) => updateEvidenceFile(file.id, "relatedIssue", e.target.value)}
                            className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
                            placeholder="Example: Human Rights, contract, negligence, damages, privacy"
                          />
                        </label>

                        <label className="block">
                          <span className="text-sm font-semibold text-[#16302b]">
                            Date or event connected to this file
                          </span>
                          <input
                            value={file.evidenceDate}
                            onChange={(e) => updateEvidenceFile(file.id, "evidenceDate", e.target.value)}
                            className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
                            placeholder="Example: March 12, 2026"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-sm font-semibold text-[#16302b]">
                          Who created, sent, or provided it?
                        </span>
                        <input
                          value={file.createdBy}
                          onChange={(e) => updateEvidenceFile(file.id, "createdBy", e.target.value)}
                          className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
                          placeholder="Example: defendant, plaintiff, employer, school, tribunal, police, doctor"
                        />
                      </label>

                      <label className="block">
                        <span className="text-sm font-semibold text-[#16302b]">
                          Why does it matter?
                        </span>
                        <textarea
                          value={file.whyItMatters}
                          onChange={(e) => updateEvidenceFile(file.id, "whyItMatters", e.target.value)}
                          className="mt-2 min-h-20 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
                          placeholder="Explain what this helps prove or why the court/tribunal may need to see it."
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        </div>

        {/* The 10-day notice to a municipality comes before any question (round 4 review, 2026-10-14). */}
        <MunicipalNoticeFirst story={input.facts} city={input.city} />

        <SourcedQuestionsCard
          state={sourced.state}
          questions={sourced.questions}
          answers={sourced.answers}
          setAnswer={sourced.setAnswer}
        />

        <TidyWordingReview
          fields={[
            { key: "facts", label: "Case story", value: input.facts, setValue: (next: string) => updateField("facts", next) },
            ...CIVIL_TEXT_FIELDS.filter(([field]) => !CIVIL_TIDY_SKIP.has(field)).map(([field, label]) => ({
              key: field,
              label,
              value: String(input[field] ?? ""),
              setValue: (next: string) => updateField(field, next as never),
            })),
          ]}
        />

        {sourced.state === "loading" ? (
          // Page review, 2026-10-06: Continue was pressed before these
          // questions loaded, so on the normal path nobody saw them; they
          // appeared only after pressing Back.
          <p className="text-sm text-[#4d675f]">
            Questions about your situation are loading. They usually take under a minute.{" "}
            <button type="button" onClick={handleAnalyze} disabled={isAnalyzing} className="font-semibold text-[#2f7d67] underline">
              Continue without them
            </button>
          </p>
        ) : null}
        {/* In the one-at-a-time view, its own Continue is the one to press. */}
        {mode === "form" ? (<>
        <button
          type="button"
          data-testid="civil-intake-continue"
          onClick={handleAnalyze}
          disabled={isAnalyzing || storyChanged}
          className="rounded-2xl bg-[#2f7d67] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAnalyzing ? "Reading what you told us..." : sourced.state === "loading" ? "Continue without them" : "Continue to your next steps"}
        </button>
        <StoryChangedNotice where="button" />
        <ReviewNeededNotice from="civil" />
        </>) : null}
        </>)}
      </div>
    </section>
  );
}
