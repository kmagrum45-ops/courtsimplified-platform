import { answeredInStory, caseFileOfChat } from "./answeredInStory";
import { sideWordOf } from "../caseFile/side";
import { readSideOfStory } from "../../../../app/builder/_components/storyAnswers";
import { type CaseFile, type ChatTurn } from "../caseFile/caseFile";
import { chatQuestionFor } from "../caseFile/heldAnswer";
import { sentences as sharedSentences } from "../sentences";
import { findDates, findDayMonthWithoutYear, mentionsDate, mentionsRelativeDate } from "../dates";
import {
  extractDollarAmounts,
  ONTARIO_SMALL_CLAIMS_LIMIT,
} from "../utils";

import {
  getReasoningProfilesForDomain,
  LegalReasoningProfile,
} from "../knowledge/legalReasoningProfiles";

import type { CaseProvince } from "../architecture/masterCaseSchema";
import { userStory } from "../userStory";
import { COMMERCIAL_TENANCY_WORDS, RESIDENTIAL_TENANCY_WORDS, hasTenancyDisputeSignal } from "../intelligence/tenancyWords";

export type CasePartnerRole = "user" | "assistant" | "system";

export type CasePartnerConfidence = "low" | "medium" | "high";

export type CasePartnerCourtArea =
  | "small-claims"
  | "family"
  | "civil"
  | "ltb"
  | "hrto"
  | "wsiat"
  | "cat"
  | "social-benefits-tribunal"
  | "lat"
  | "divisional-court"
  | "immigration"
  | "criminal-related"
  | "mixed"
  | "unknown";

export type CasePartnerProceduralStage =
  | "not-started"
  | "starting-case"
  | "responding"
  | "already-filed"
  | "conference"
  | "motion"
  | "settlement"
  | "disclosure"
  | "trial-preparation"
  | "trial"
  | "enforcement"
  | "appeal-or-review"
  | "urgent"
  | "not-sure"
  | "unknown";

export type CasePartnerJurisdiction = CaseProvince | "Canada";

export type CasePartnerCourtContext = {
  courtPath?: CasePartnerCourtArea;
  jurisdiction?: CasePartnerJurisdiction;
  proceduralStage?: CasePartnerProceduralStage;
};

export type CasePartnerQuestionPriority = "critical" | "high" | "medium" | "low";

export type CasePartnerConversationMessage = {
  role: CasePartnerRole;
  content: string;
};

export type CasePartnerInput = {
  message: string;
  conversation?: CasePartnerConversationMessage[];
  caseMemory?: unknown;
  courtContext?: CasePartnerCourtContext;
  mode?: string;
};

export type CasePartnerQuestion = {
  id: string;
  priority: CasePartnerQuestionPriority;
  question: string;
  reason: string;
  relatedTo:
    | "jurisdiction"
    | "timeline"
    | "evidence"
    | "procedure"
    | "parties"
    | "remedy"
    | "authority"
    | "risk"
    | "unknown";
};

export type CasePartnerFact = {
  id: string;
  text: string;
  source: "current-message" | "conversation" | "case-memory";
  confidence: CasePartnerConfidence;
  category:
    | "event"
    | "date"
    | "party"
    | "evidence"
    | "procedure"
    | "harm"
    | "remedy"
    | "legal-signal"
    | "unknown";
};

export type CasePartnerLegalSignal = {
  id: string;
  label: string;
  explanation: string;
  confidence: CasePartnerConfidence;
  needsVerification: boolean;
};

export type CasePartnerInferredActor = {
  id: string;
  label: string;
  actorType:
    | "police"
    | "crown"
    | "judge-or-justice"
    | "court-staff"
    | "municipality"
    | "ministry"
    | "school-board"
    | "cas"
    | "landlord"
    | "tenant"
    | "family-party"
    | "private-person"
    | "unknown";
  confidence: CasePartnerConfidence;
  whyInferred: string;
  needsConfirmation: boolean;
};

export type CasePartnerHypothesis = {
  id: string;
  label: string;
  explanation: string;
  confidence: CasePartnerConfidence;
  priority: CasePartnerQuestionPriority;
};

export type ConversationIntelligenceResult = {
  version: "1.4.0";
  generatedAt: string;
  userFacingAnswer: string;
  conversationFocus: {
    primaryGoal: string;
    userRole: string;
    courtArea: CasePartnerCourtArea;
    selectedCourtArea: CasePartnerCourtArea;
    jurisdiction: CasePartnerJurisdiction;
    proceduralStage: CasePartnerProceduralStage;
    confidence: CasePartnerConfidence;
  };
  extractedFacts: CasePartnerFact[];
  inferredActors: CasePartnerInferredActor[];
  hypotheses: CasePartnerHypothesis[];
  legalSignals: CasePartnerLegalSignal[];
  missingInformation: string[];
  /**
   * Non-blocking advisories. Mirrors the field courtSimplifiedBrain populates on
   * the builder routes, so both paths surface warnings through one channel.
   */
  systemWarnings: string[];
  questions: CasePartnerQuestion[];
  selectedNextQuestion: CasePartnerQuestion | null;
  caseMemoryPatch: {
    summary: string;
    factsToAdd: string[];
    timelineItemsToReview: string[];
    evidenceToRequest: string[];
    legalIssuesToReview: string[];
    proceduralItemsToReview: string[];
    riskFlags: string[];
    userQuestionsAnswered: string[];
    outstandingQuestions: string[];
  };
  validation: {
    answerDecision:
      | "safe-to-answer"
      | "answer-with-caution"
      | "ask-follow-up-first"
      | "requires-human-review";
    confidence: CasePartnerConfidence;
    shouldAvoidDeadlineAdvice: boolean;
    shouldAvoidFinalConclusion: boolean;
    shouldAvoidFormRecommendation: boolean;
    needsLegalVerification: string[];
  };
};

type IssueKey =
  | "defamation"
  | "contract"
  | "debt"
  | "property-damage"
  | "negligence"
  | "personal-injury"
  | "harassment"
  | "employment"
  | "family-parenting"
  | "family-support"
  | "landlord-tenant"
  | "public-authority"
  | "bail-record"
  | "charter"
  | "unknown";

type IssueFramework = {
  key: IssueKey;
  label: string;
  plainMeaning: string;
  courtArea: CasePartnerCourtArea;
  confidence: CasePartnerConfidence;
  priority: CasePartnerQuestionPriority;
  elements: string[];
  proofNeeded: string[];
  commonDefences: string[];
  keyRisks: string[];
  firstQuestion: string;
  firstQuestionReason: string;
  nextQuestions: Array<{
    question: string;
    reason: string;
    relatedTo: CasePartnerQuestion["relatedTo"];
    priority: CasePartnerQuestionPriority;
  }>;
  reasoningProfile?: LegalReasoningProfile;
};

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeText(value: unknown): string {
  return clean(value).toLowerCase().replace(/\s+/g, " ").trim();
}

function normalizeCourtArea(value: unknown): CasePartnerCourtArea {
  const normalized = normalizeText(value).replace(/_/g, "-");

  if (
    normalized === "small-claims" ||
    normalized === "family" ||
    normalized === "civil" ||
    normalized === "ltb" ||
    normalized === "immigration" ||
    normalized === "criminal-related" ||
    normalized === "mixed"
  ) {
    return normalized;
  }

  return "unknown";
}

function normalizeProceduralStage(
  value: unknown,
): CasePartnerProceduralStage {
  const normalized = normalizeText(value).replace(/_/g, "-");

  if (
    normalized === "not-started" ||
    normalized === "starting-case" ||
    normalized === "responding" ||
    normalized === "already-filed" ||
    normalized === "conference" ||
    normalized === "motion" ||
    normalized === "settlement" ||
    normalized === "disclosure" ||
    normalized === "trial-preparation" ||
    normalized === "trial" ||
    normalized === "enforcement" ||
    normalized === "appeal-or-review" ||
    normalized === "urgent" ||
    normalized === "not-sure"
  ) {
    return normalized;
  }

  return "unknown";
}

function normalizeJurisdiction(value: unknown): CasePartnerJurisdiction {
  const normalized = normalizeText(value);

  const jurisdictions: Record<string, CasePartnerJurisdiction> = {
    ontario: "Ontario",
    alberta: "Alberta",
    "british columbia": "British Columbia",
    manitoba: "Manitoba",
    "new brunswick": "New Brunswick",
    "newfoundland and labrador": "Newfoundland and Labrador",
    "northwest territories": "Northwest Territories",
    "nova scotia": "Nova Scotia",
    nunavut: "Nunavut",
    "prince edward island": "Prince Edward Island",
    quebec: "Quebec",
    saskatchewan: "Saskatchewan",
    yukon: "Yukon",
    federal: "Federal",
    canada: "Canada",
  };

  return jurisdictions[normalized] || "Unknown";
}

function unique(items: string[]): string[] {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function includesAny(text: string, terms: string[]): boolean {
  const normalized = normalizeText(text);
  return terms.some((term) => normalized.includes(term.toLowerCase()));
}

function countSignals(text: string, terms: string[]): number {
  const normalized = normalizeText(text);
  return terms.filter((term) => normalized.includes(term.toLowerCase())).length;
}

/**
 * Whole-word matching, for the few terms that are also the start or end of
 * unrelated words. 2026-09-28: the civil list's "contract" matched inside
 * "contractor" and "sue" inside "sued"/"issue"/"pursue", so "take the
 * contractor to small claims" scored one civil point against one small-claims
 * point and came back "mixed" (story review battery, SC1 and SC7). The same
 * precision bug as bare "rent" in "parent", fixed the same narrow way.
 */
function countWholeWordSignals(text: string, terms: string[]): number {
  const normalized = normalizeText(text);
  return terms.filter((term) =>
    new RegExp(`\\b${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(normalized),
  ).length;
}

function currentDomainText(
  text: string,
  domainTerms: string[],
  domainNonCurrentTerms: string[],
): string {
  return sharedSentences(text)
    .flatMap((sentence) => sentence.split(/\s*;\s*|\s+but\s+/i))
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => {
      if (!includesAny(item, domainTerms)) return true;

      return !includesAny(item, [
        "background only",
        "only as background",
        "mentioned only as background",
        "background motive",
        "not alleged",
        "hypothetically",
        "what if",
        "wondered whether",
        "previously sought",
        "years ago",
        "the other person wrote",
        "a letter says",
        ...domainNonCurrentTerms,
      ]);
    })
    .join(" ");
}

const familyReliefTerms = [
  "custody",
  "custady",
  "parenting",
  "child support",
  "spousal support",
  "family court",
  "family order",
  "parenting relief",
];

const reputationReliefTerms = [
  "defamation",
  "defamatory",
  "false message",
  "false mesage",
  "false statement",
  "false publication",
  "false post",
  "false email",
  "published lies",
  "spread lies",
  "reputation",
  "slander",
  "libel",
  "compensation",
  "compansation",
  "damages",
];

const nonCurrentFamilyReliefTerms = [
  "do not want custody",
  "don't want custody",
  "do not want a parenting",
  "do not want parenting",
  "not seeking custody",
  "not seeking child support",
  "not seeking spousal support",
  "not asking for custody",
  "not a parenting",
  "not child support",
  "no request",
  "no parenting order",
  "discussed custody",
];

const nonCurrentReputationReliefTerms = [
  "do not want compensation",
  "don't want compensation",
  "not seeking compensation",
  "not seeking damages",
  "no compensation requested",
  "no compensation is requested",
  "no damages requested",
];

const nonCurrentContractTerms = [
  "unrelated agreement",
  "unrelated people discussed",
  "historical conversation",
  "not part of this dispute",
  "quoted agreement",
  "hypothetical agreement",
  "no agreement was reached",
  "did not reach an agreement",
];

function hasRequestedFamilyRelief(text: string): boolean {
  const normalized = normalizeText(text);

  return includesAny(normalized, [
    "i want custody",
    "i need custody",
    "seeking custody",
    "get custody",
    "change custody",
    "custody order",
    "parenting order",
    "parenting relief",
    "parenting time order",
    "change the parenting schedule",
    "decision-making responsibility",
    "decision making responsibility",
    "i want child support",
    "i need child support",
    "seeking child support",
    "child support order",
    "spousal support order",
    "support payments",
    "support arrears",
    "not paying support",
    "family court relief",
    "family court order",
  ]);
}

function isFamilyProceedingBackgroundOnly(text: string): boolean {
  const normalized = normalizeText(text);
  const mentionsFamilyProceeding = includesAny(normalized, [
    "custody case",
    "custody proceeding",
    "family court case",
    "family court proceeding",
    "parenting case",
    "parenting proceeding",
    "support case",
    "support proceeding",
  ]);
  const backgroundContext = includesAny(normalized, [
    "witness for",
    "witness in",
    "because of",
    "related to",
    "in connection with",
    "during",
    "mentioned in",
    "evidence in",
    "background",
    "motive",
  ]);

  return (
    mentionsFamilyProceeding &&
    backgroundContext &&
    !hasRequestedFamilyRelief(normalized)
  );
}

function countFamilyLawSignals(text: string): number {
  const normalized = normalizeText(
    currentDomainText(text, familyReliefTerms, nonCurrentFamilyReliefTerms),
  );

  if (isFamilyProceedingBackgroundOnly(normalized)) {
    return 0;
  }

  const explicitFamilyLawSignals = countSignals(normalized, [
    "child support",
    "spousal support",
    "family court",
    "family law",
    "custody",
    "custady",
    "parenting order",
    "parenting relief",
    "parenting time",
    "parenting schedule",
    "decision-making responsibility",
    "decision making responsibility",
    "co-parenting",
    "co-parent",
    "visitation",
    "divorce",
    "separation agreement",
    "child protection",
    "children's aid",
    "childrens aid",
  ]);

  const childRelationshipPattern =
    /\b(?:my|our)\s+(?:child|children|daughter|daugheter|daugther|son|kid|kids)\b/;

  const otherParentPattern =
    /\b(?:other parent|child'?s mother|child'?s father|children'?s mother|children'?s father)\b/;

  const parentingDisputeSignals = countSignals(normalized, [
    "wont let me see",
    "won't let me see",
    "will not let me see",
    "not letting me see",
    "cannot see my child",
    "can't see my child",
    "cant see my child",
    "denied parenting time",
    "denying parenting time",
    "missed parenting time",
    "change the parenting schedule",
    "change custody",
    "sole custody",
    "shared custody",
    "primary residence",
    "where the child lives",
    "where my child lives",
    "where our child lives",
    "decision about our child",
    "decision about my child",
    "support payments",
    "support arrears",
    "not paying support",
  ]);

  const hasFamilyRelationship =
    childRelationshipPattern.test(normalized) ||
    otherParentPattern.test(normalized);

  const contextualFamilySignals =
    hasFamilyRelationship && parentingDisputeSignals > 0
      ? Math.max(2, parentingDisputeSignals + 1)
      : 0;

  return explicitFamilyLawSignals + contextualFamilySignals;
}

function needsFamilyRelationshipClarification(text: string): boolean {
  const normalized = normalizeText(text);

  const thirdPartyChildPattern =
    /\b(?:her|his|their)\s+(?:child|children|daughter|daugheter|daugther|son|kid|kids)\b/;

  const contactDispute = includesAny(normalized, [
    "wont let me see",
    "won't let me see",
    "will not let me see",
    "not letting me see",
    "cannot see",
    "can't see",
    "cant see",
    "denied contact",
    "refusing contact",
  ]);

  return thirdPartyChildPattern.test(normalized) && contactDispute;
}

function confidenceFromSignals(count: number): CasePartnerConfidence {
  if (count >= 5) return "high";
  if (count >= 2) return "medium";
  return "low";
}

/** The conversation as the conversation check reads it (caseFile.ts ChatTurn). */
export function chatTurnsOf(conversation: CasePartnerConversationMessage[] = []): ChatTurn[] {
  return conversation.map((item) => ({ role: item.role, text: item.content }));
}

function getConversationText(conversation: CasePartnerConversationMessage[] = []): string {
  return conversation
    .filter((item) => item.role === "user")
    .slice(-12)
    .map((item) => item.content)
    .join(" ");
}

function wasQuestionAlreadyAsked(
  question: string,
  conversationText: string,
): boolean {
  const normalizedQuestion = normalizeText(question);
  const normalizedConversation = normalizeText(conversationText);

  if (!normalizedQuestion || !normalizedConversation) return false;

  const keyTerms = normalizedQuestion
    .replace(/[?.,]/g, "")
    .split(" ")
    .filter((word) => word.length > 4)
    .slice(0, 7);

  return (
    keyTerms.length >= 2 &&
    keyTerms.every((word) => normalizedConversation.includes(word))
  );
}

function getFirstProfile(domain: Parameters<typeof getReasoningProfilesForDomain>[0]) {
  return getReasoningProfilesForDomain(domain)[0];
}

function profileQuestionReason(profile: LegalReasoningProfile, question: string): string {
  const lower = question.toLowerCase();

  // Plain words only: the profile's own label and lists are the site's machinery, never shown
  // (Charter re-test 27 Oct: "This is the first investigation step for Public authority / Crown /
  // police: Identify each public actor").
  void profile;
  if (lower.includes("exactly") || lower.includes("word")) {
    return `This helps put what happened in the order a court will look at it.`;
  }

  if (lower.includes("proof") || lower.includes("evidence")) {
    return `This helps you gather the records that show what happened.`;
  }

  if (lower.includes("who")) {
    return `This helps identify the parties, witnesses, and burden points that need to be proven.`;
  }

  // Plain words: "reasoning profile" is the site's own machinery, not something a person needs (Charter re-test).
  return `This helps put what happened in the order a court will look at it.`;
}

function profileQuestions(
  profile: LegalReasoningProfile,
  fallback: IssueFramework["nextQuestions"],
): IssueFramework["nextQuestions"] {
  const fromProfile = profile.firstQuestions.slice(1).map((question, index) => ({
    question,
    reason: profileQuestionReason(profile, question),
    relatedTo:
      question.toLowerCase().includes("proof") ||
      question.toLowerCase().includes("screenshot") ||
      question.toLowerCase().includes("record")
        ? "evidence"
        : question.toLowerCase().includes("who")
          ? "parties"
          : "unknown",
    priority: index === 0 ? "critical" : "high",
  })) satisfies IssueFramework["nextQuestions"];

  return unique([...fromProfile.map((item) => item.question), ...fallback.map((item) => item.question)])
    .map((question) => {
      const profileMatch = fromProfile.find((item) => item.question === question);
      const fallbackMatch = fallback.find((item) => item.question === question);
      return profileMatch || fallbackMatch;
    })
    .filter((item): item is IssueFramework["nextQuestions"][number] => Boolean(item));
}

function enrichFrameworkWithProfile(
  framework: IssueFramework,
  profile?: LegalReasoningProfile,
): IssueFramework {
  if (!profile) return framework;

  const firstQuestion = profile.firstQuestions[0] || framework.firstQuestion;

  return {
    ...framework,
    reasoningProfile: profile,
    elements: unique([...framework.elements, ...profile.burdenFocus]).slice(0, 10),
    proofNeeded: unique([...profile.evidencePriorities, ...framework.proofNeeded]).slice(0, 12),
    keyRisks: unique([
      ...framework.keyRisks,
      ...profile.proceduralWatchPoints,
      ...profile.userMistakesToPrevent,
    ]).slice(0, 14),
    firstQuestion,
    firstQuestionReason:
      firstQuestion === framework.firstQuestion
        ? framework.firstQuestionReason
        : profileQuestionReason(profile, firstQuestion),
    nextQuestions: profileQuestions(profile, framework.nextQuestions),
  };
}

/** Exported for test:date-entry-points: the chat reads dates as every other place does. */
export function extractDateSignals(message: string): string[] {
  // The shared reader (dates.ts): every date written, and whether a time relative to now is.
  const dates = [
    ...findDates(message).filter((date) => date.precision !== "year").map((date) => date.source),
    ...findDayMonthWithoutYear(message).map((date) => date.source),
  ];
  if (!dates.length && mentionsDate(message)) dates.push("date mentioned");
  if (mentionsRelativeDate(message) || includesAny(message, ["recently", "before", "after", "then", "years ago"])) {
    dates.push("relative date mentioned");
  }
  return unique(dates);
}

/**
 * Exported for courtPathClassifier.ts, which needs this raw signal
 * independent of buildConversationIntelligence's blended result -- see that
 * classifier's detectFromKeywords() for why. Purely additive: no existing
 * caller's behavior changes, this function's own logic is untouched.
 */
export function inferCourtArea(message: string): CasePartnerCourtArea {
  const family = countFamilyLawSignals(message);

  // "rent" and "lease" were bare substrings here until this fix -- countSignals
  // does plain .includes(), so "rent" matched inside "parent"/"different"/
  // "currently" and "lease" matched inside "please". Confirmed live: a
  // step-parent adoption story was classified "ltb" purely because it said
  // "step-parent" twice. "tribunal" is dropped too -- it's not LTB-specific
  // and would collide with every other tribunal's own keyword list added
  // below. Every remaining term is either a whole word unlikely to appear as
  // a substring of something unrelated, or a multi-word phrase.
  // 2026-09-28. The LTB decides residential tenancies only: the Residential
  // Tenancies Act, 2006 s. 3 (1) "applies with respect to rental units in
  // residential complexes" (docs/sources/corpus, e-Laws 06r17_e.doc,
  // retrieved 2026-09-27). A restaurant owner's lease in a strip mall scored
  // "landlord" + "lease" here and was routed to the LTB (story review SC17).
  // A lease described as commercial, with nothing residential in the story,
  // scores no LTB signal and falls through to the ordinary court paths.
  const commercialTenancy =
    countSignals(message, [...COMMERCIAL_TENANCY_WORDS]) > 0 &&
    countSignals(message, [...RESIDENTIAL_TENANCY_WORDS]) === 0;
  // A tenancy word alone is not a tenancy dispute (site owner, 10 Nov 2026; tenancyWords.ts hasTenancyDisputeSignal).
  const ltb = commercialTenancy || !hasTenancyDisputeSignal(message) ? 0 : countSignals(message, [
    "landlord",
    "tenant",
    "eviction",
    "unpaid rent",
    "rent increase",
    "rent arrears",
    "residential lease",
    "rental unit",
    // A tenant who names the apartment they rent, or a property manager, without the word "landlord" (site owner,
    // 10 Nov 2026: "I rent an apartment from a property management company and there is mould" is the LTB's).
    "rent an apartment",
    "renting an apartment",
    "property management company",
    "property manager",
    // Not "locked me out" alone: "he locked me out of the bank accounts" is a
    // business partner, not a landlord (coverage test, 2026-10-05).
    "locked me out of my apartment",
    "locked me out of my unit",
    "locked me out of my home",
    "locked me out of the apartment",
    "changed the locks on my apartment",
    "ltb",
    "landlord and tenant board",
  ]);

  const hrto = countSignals(message, [
    "human rights tribunal",
    "hrto",
    "human rights complaint",
    "human rights code",
    "discriminated against",
    "discrimination based on",
    "duty to accommodate",
  ]);

  const wsiat = countSignals(message, [
    "wsib",
    "wsiat",
    "workplace safety and insurance",
    "workplace injury claim",
    "workers compensation",
    "workers' compensation",
    "injured at work",
    "return to work plan",
  ]);

  const cat = countSignals(message, [
    "condominium authority tribunal",
    "condo board dispute",
    "condominium corporation",
    "condo corporation",
    "condominium by-law",
    "condo by-law",
  ]);

  const socialBenefitsTribunal = countSignals(message, [
    "social benefits tribunal",
    "ontario works appeal",
    "odsp appeal",
    "disability support appeal",
    "social assistance appeal",
  ]);

  const lat = countSignals(message, [
    "licence appeal tribunal",
    "license appeal tribunal",
    "statutory accident benefits",
    "accident benefits claim",
    "denied my accident benefits",
    "auto insurance dispute",
  ]);

  const divisionalCourt = countSignals(message, [
    "divisional court",
    "judicial review",
    "application for judicial review",
  ]);

  const smallClaims = countSignals(message, [
    "small claims",
    "plaintiff's claim",
    "plaintiffs claim",
    "form 7a",
    "settlement conference",
    "money owed",
    "damaged my car",
    "repair cost",
  ]);

  // Bare "police"/"charges"/"criminal" were here until this fix -- all three
  // appear constantly in ordinary family and civil stories with no criminal
  // matter at all ("the police were called," "additional charges on my
  // card," "not a criminal issue"). Every remaining term is a phrase
  // specific enough that it shouldn't appear incidentally.
  const criminalRelated = countSignals(message, [
    "crown attorney",
    "criminal charges",
    "criminal court",
    "bail hearing",
    "was arrested",
    "being detained",
    "surety",
    "release order",
    "prosecutor",
    "criminal record",
  ]);

  const civil =
    countSignals(message, [
      "lawsuit",
      "statement of claim",
      "civil",
      "negligence",
      "defamation",
      "damages",
      "false statement",
      "third party",
      "reputation",
    ]) + countWholeWordSignals(message, ["contract", "contracts", "sue"]);

  // Bare "removal" was here until this fix -- it appears in ordinary civil
  // property stories ("removal of the fence," "removal of debris") with no
  // immigration matter at all.
  const immigration = countSignals(message, [
    "immigration",
    "refugee",
    "ircc",
    "removal order",
    "deportation",
  ]);

  const scores: Array<[CasePartnerCourtArea, number]> = [
    ["family", family],
    ["ltb", ltb],
    ["hrto", hrto],
    ["wsiat", wsiat],
    ["cat", cat],
    ["social-benefits-tribunal", socialBenefitsTribunal],
    ["lat", lat],
    ["divisional-court", divisionalCourt],
    ["small-claims", smallClaims],
    ["criminal-related", criminalRelated],
    ["civil", civil],
    ["immigration", immigration],
  ];

  const matched = scores
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (matched.length === 0) return "unknown";
  if (matched.length > 1 && matched[0][1] === matched[1][1]) return "mixed";

  return matched[0][0];
}

function inferProceduralStage(message: string): CasePartnerProceduralStage {
  if (includesAny(message, ["urgent", "emergency", "immediate", "without notice"])) {
    return "urgent";
  }

  if (includesAny(message, ["appeal", "review", "judicial review"])) {
    return "appeal-or-review";
  }

  if (includesAny(message, ["trial", "trial record", "trial package"])) {
    return "trial-preparation";
  }

  if (includesAny(message, ["motion", "notice of motion"])) {
    return "motion";
  }

  if (includesAny(message, ["case conference", "settlement conference", "conference"])) {
    return "conference";
  }

  if (includesAny(message, ["already filed", "i filed", "served", "court file number", "issued"])) {
    return "already-filed";
  }

  if (includesAny(message, ["defence", "defense", "responding", "answer", "i was served"])) {
    return "responding";
  }

  if (includesAny(message, ["want to sue", "start a claim", "starting", "not filed", "thinking of suing", "can i sue"])) {
    return "starting-case";
  }

  return "unknown";
}

function detectIssueFrameworks(message: string): IssueFramework[] {
  const frameworks: IssueFramework[] = [];
  const reputationText = currentDomainText(
    message,
    reputationReliefTerms,
    nonCurrentReputationReliefTerms,
  );

  let defamationSignals = countSignals(reputationText, [
    "defamation",
    "defamatory",
    "false message",
    "false messages",
    "false msg",
    "false msgs",
    "false mesage",
    "false mesages",
    "false post",
    "false email",
    "published lies",
    "false statement",
    "false statements",
    "false publication",
    "said about me",
    "lied about me",
    "third party",
    "sent to someone",
    "posted",
    "reputation",
    "slander",
    "libel",
    "accused me",
    "spread lies",
  ]);

  const hasFalseStatementContext = includesAny(reputationText, [
    "false",
    "not true",
    "untrue",
    "lied",
    "lies",
    "lying",
    "accused me",
    "called me",
    "saying i was",
    "said i was",
  ]);
  const hasCommunicationContext = includesAny(reputationText, [
    "sent messages",
    "sent false messages",
    "sent msgs",
    "sent false msgs",
    "sent a message",
    "messages sent",
    "texted",
    "emailed",
    "posted",
    "published",
    "told",
    "said",
    "saying",
    "wrote",
  ]);
  const hasRecipientContext = includesAny(reputationText, [
    "sent to",
    "messages to",
    "msgs to",
    "message to",
    "told my",
    "told his",
    "told her",
    "told their",
    "third party",
    "someone else",
    "other people",
    "to other people",
    "sent to others",
  ]);

  if (
    defamationSignals === 0 &&
    hasFalseStatementContext &&
    hasCommunicationContext &&
    hasRecipientContext
  ) {
    defamationSignals = 3;
  }

  if (defamationSignals > 0) {
    frameworks.push(
      enrichFrameworkWithProfile(
        {
          key: "defamation",
          label: "Possible defamation / reputation harm",
          plainMeaning:
            "This is a possible reputation-harm issue. The case needs to focus on the exact statement, who received it, whether it referred to you, what proof exists, and what harm followed.",
          courtArea: "civil",
          confidence: confidenceFromSignals(defamationSignals),
          priority: "critical",
          elements: [
            "The exact words or meaning of the statement.",
            "The statement was about or identifiable as referring to you.",
            "The statement was communicated to at least one third party.",
            "The statement could lower your reputation in the eyes of a reasonable person.",
            "The statement was false or misleading, subject to possible defences.",
          ],
          proofNeeded: [
            "The exact statement, not just a summary.",
            "Who made the statement.",
            "Who received or saw the statement.",
            "Date and method of publication, such as text, email, post, report, or letter.",
            "Screenshots, messages, emails, witnesses, or records proving publication.",
            "What harm happened afterward.",
          ],
          commonDefences: [
            "Truth / justification.",
            "Fair comment or opinion.",
            "Qualified privilege.",
            "Absolute privilege in certain legal or court-related settings.",
            "Responsible communication on a matter of public interest.",
            "No publication, no identification, or no reputational harm.",
          ],
          keyRisks: [
            "Exact wording matters. A paraphrase may not be enough.",
            "Statements made in court or some legal processes may involve privilege issues.",
            "The forum and remedy need verification before recommending a claim path.",
            "Damages must be connected to evidence, not just upset feelings.",
          ],
          firstQuestion: "What exactly was said about you, word for word if possible?",
          firstQuestionReason:
            "For defamation, the exact words are the foundation. CourtSimplified needs the actual statement before it can assess publication, identification, meaning, possible defences, and harm.",
          nextQuestions: [
            {
              priority: "critical",
              relatedTo: "parties",
              question: "Who made the statement, and who received it or saw it?",
              reason:
                "Defamation usually requires publication to someone other than you. The speaker and recipient are central facts.",
            },
            {
              priority: "high",
              relatedTo: "evidence",
              question: "Do you have a screenshot, message, email, letter, post, recording, or witness who can prove the statement was sent?",
              reason:
                "The system needs to connect the alleged statement to proof before treating it as usable evidence.",
            },
          ],
        },
        getFirstProfile("defamation"),
      ),
    );
  }

  const contractText = currentDomainText(
    message,
    ["contract", "agreement", "breach", "promised", "paid", "owed", "invoice", "services"],
    nonCurrentContractTerms,
  );
  const contractSignals = countSignals(contractText, [
    "contract",
    "agreement",
    "breach",
    "promised",
    "paid",
    "did not pay",
    "owed me",
    "invoice",
    "services",
  ]);
  const hasAgreementFacts = includesAny(contractText, [
    "contract",
    "agreement",
    "agreed",
    "promised",
    "quote",
    "invoice",
    "paid for",
  ]);
  const hasObligationFacts = includesAny(contractText, [
    "required to",
    "supposed to",
    "promised to",
    "agreed to",
    "work",
    "repairs",
    "services",
    "deliver",
    "pay",
    "owed",
  ]);
  const hasBreachFacts = includesAny(contractText, [
    "breach",
    "did not",
    "didn't",
    "failed to",
    "not completed",
    "unfinished",
    "not pay",
    "never paid",
    "owed me",
  ]);

  if (
    contractSignals > 0 &&
    hasAgreementFacts &&
    hasObligationFacts &&
    hasBreachFacts
  ) {
    frameworks.push(
      enrichFrameworkWithProfile(
        {
          key: "contract",
          label: "Possible contract / payment dispute",
          plainMeaning:
            "This appears to involve an agreement, payment issue, service dispute, or breach.",
          courtArea: "small-claims",
          confidence: confidenceFromSignals(contractSignals),
          priority: "high",
          elements: [
            "There was an agreement.",
            "The terms can be proven.",
            "One side performed or was ready to perform.",
            "The other side breached.",
            "A loss or remedy can be proven.",
          ],
          proofNeeded: [
            "Written contract, texts, invoices, emails, receipts, bank records, or witnesses.",
            "Proof of payment or non-payment.",
            "Proof of what work or goods were provided.",
            "Damages calculation.",
          ],
          commonDefences: [
            "No agreement.",
            "Terms were different.",
            "Work was defective.",
            "Payment was already made.",
            "No loss proven.",
          ],
          keyRisks: [
            "The terms must be clear enough.",
            "Damages need records.",
            "Limitation dates may matter.",
          ],
          firstQuestion: "What was the agreement, and what exactly did the other person fail to do?",
          firstQuestionReason:
            "Contract and payment disputes depend on the terms of the agreement, breach, and proof of loss.",
          nextQuestions: [
            {
              priority: "high",
              relatedTo: "evidence",
              question: "What proof do you have of the agreement, such as messages, invoices, receipts, or emails?",
              reason:
                // Was "...before the system can assess strength." The worst of the five:
                // it denies assessing strength in the same breath as asserting that
                // assessing strength is something this system does. What a string
                // claims about the product matters as much as what it outputs.
                "The agreement and its terms are not yet recorded.",
            },
          ],
        },
        getFirstProfile("contract"),
      ),
    );
  }

  const propertySignals = countSignals(message, [
    "damaged my car",
    "property damage",
    "repair",
    "broken",
    "destroyed",
    "vehicle",
    "damage to my",
  ]);

  if (propertySignals > 0) {
    frameworks.push(
      enrichFrameworkWithProfile(
        {
          key: "property-damage",
          label: "Possible property damage claim",
          plainMeaning:
            "This appears to involve damage to property and a possible request for repair costs or compensation.",
          courtArea: "small-claims",
          confidence: confidenceFromSignals(propertySignals),
          priority: "high",
          elements: [
            "What property was damaged.",
            "Who caused the damage.",
            "How the damage happened.",
            "Repair cost or loss value.",
            "Proof connecting the other person to the damage.",
          ],
          proofNeeded: [
            "Photos.",
            "Repair estimates or invoices.",
            "Witnesses.",
            "Messages or admissions.",
            "Timeline.",
          ],
          commonDefences: [
            "They did not cause it.",
            "Damage already existed.",
            "Cost is too high.",
            "No proof of loss.",
          ],
          keyRisks: [
            "Causation must be proven.",
            "Repair cost must be documented.",
          ],
          firstQuestion: "What property was damaged, and what proof shows the other person caused it?",
          firstQuestionReason:
            "Property damage cases usually turn on causation, photos, repair costs, and any admissions.",
          nextQuestions: [
            {
              priority: "high",
              relatedTo: "evidence",
              question: "Do you have photos, repair estimates, invoices, messages, or witnesses?",
              reason:
                "Those records help prove both damage and amount claimed.",
            },
          ],
        },
        getFirstProfile("property-damage"),
      ),
    );
  }

  const familySignals = countFamilyLawSignals(message);

  if (familySignals > 0) {
    frameworks.push(
      enrichFrameworkWithProfile(
        {
          key: "family-parenting",
          label: "Possible family parenting/support issue",
          plainMeaning:
            "This appears to involve parenting, support, safety, disclosure, or family court procedure.",
          courtArea: "family",
          confidence: confidenceFromSignals(familySignals),
          priority: "high",
          elements: [
            "Current order or agreement.",
            "Child-related facts.",
            "Current schedule or status quo.",
            "Safety or risk concerns.",
            "Requested change or order.",
            "Evidence supporting the request.",
          ],
          proofNeeded: [
            "Current orders.",
            "Messages.",
            "School/medical records.",
            "Payment records.",
            "Police/CAS records if relevant.",
            "Timeline.",
          ],
          commonDefences: [
            "Status quo should continue.",
            "No material change.",
            "Request is not in the child's best interests.",
            "Evidence is incomplete.",
          ],
          keyRisks: [
            "Court needs child-focused facts.",
            "Support requires income/payment proof.",
            "Urgency must be supported by evidence.",
          ],
          firstQuestion: "What order or arrangement exists right now, and what are you trying to change?",
          firstQuestionReason:
            "Family cases depend heavily on the current order/status quo and the specific child-focused outcome requested.",
          nextQuestions: [
            {
              priority: "high",
              relatedTo: "procedure",
              question: "Is there already a court order, agreement, upcoming conference, motion, or court date?",
              reason:
                "The next step depends on the current family court stage.",
            },
          ],
        },
        getFirstProfile("family-parenting"),
      ),
    );
  }

  const publicSignals = countSignals(message, [
    "crown",
    "police",
    "government",
    "ministry",
    "public authority",
    "clpa",
    "crown liability",
    "prosecutor",
    "bail",
    "charter",
  ]);

  if (publicSignals > 0) {
    frameworks.push(
      enrichFrameworkWithProfile(
        {
          key: "public-authority",
          label: "Possible public-authority / Crown / police issue",
          plainMeaning:
            "This appears to involve a government, police, Crown, court, or institutional actor and needs careful threshold screening.",
          courtArea: "civil",
          confidence: confidenceFromSignals(publicSignals),
          priority: "critical",
          elements: [
            "Which public actor was involved.",
            "What they did or failed to do.",
            "Whether the conduct was operational, discretionary, judicial, prosecutorial, or administrative.",
            "Causation between the conduct and the harm.",
            "Notice, leave, limitation, immunity, jurisdiction, and proper defendant issues.",
          ],
          proofNeeded: [
            "Chronology.",
            "Court records.",
            "Police/Crown records.",
            "Transcripts or audio.",
            "Orders or endorsements.",
            "Correspondence.",
            "Proof of harm.",
          ],
          commonDefences: [
            "Immunity.",
            "No duty of care.",
            "Protected discretion.",
            "Collateral attack.",
            "Wrong defendant.",
            "No causation.",
            "Limitation/notice problem.",
          ],
          keyRisks: [
            "Public-authority claims can be dismissed early if not framed correctly.",
            "CourtSimplified must not treat disagreement with a decision as automatically actionable.",
            "Rules, leave, notice, and limitation periods must be verified.",
          ],
          firstQuestion: "Which public actor is involved, and what exactly did they do or fail to do?",
          firstQuestionReason:
            "Public-authority cases require separating operational conduct from protected decision-making and identifying each actor's role.",
          nextQuestions: [
            {
              priority: "critical",
              relatedTo: "procedure",
              question: "Has anything already been filed, ordered, appealed, reviewed, or decided by a court or tribunal?",
              reason:
                "Public-authority and court-process issues can involve jurisdiction, appeal, review, collateral attack, and limitation risks.",
            },
            {
              priority: "high",
              relatedTo: "evidence",
              question: "What records do you have: transcript, audio, disclosure, order, endorsement, police records, Crown correspondence, or court file documents?",
              reason:
                "The record is often central to proving what happened and what was relied on.",
            },
          ],
        },
        getFirstProfile("civil-institutional-liability"),
      ),
    );
  }

  return frameworks.sort((a, b) => {
    const priorityScore: Record<CasePartnerQuestionPriority, number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    return priorityScore[b.priority] - priorityScore[a.priority];
  });
}

export function detectContextualLegalDomains(message: string): string[] {
  return unique(detectIssueFrameworks(message).map((framework) => framework.key));
}

function inferActors(message: string): CasePartnerInferredActor[] {
  const actors: CasePartnerInferredActor[] = [];

  function addActor(
    label: string,
    actorType: CasePartnerInferredActor["actorType"],
    confidence: CasePartnerConfidence,
    whyInferred: string,
    needsConfirmation = true,
  ) {
    if (actors.some((actor) => actor.actorType === actorType && actor.label === label)) return;

    actors.push({
      id: createId("actor"),
      label,
      actorType,
      confidence,
      whyInferred,
      needsConfirmation,
    });
  }

  if (includesAny(message, ["police", "officer", "arrested", "charged", "investigation"])) {
    addActor(
      "Police or investigating officer",
      "police",
      "medium",
      "The user mentioned police, arrest, charges, or investigation facts.",
    );
  }

  if (includesAny(message, ["crown", "prosecutor", "crown attorney", "opposed bail"])) {
    addActor(
      "Crown prosecutor",
      "crown",
      "medium",
      "The user mentioned Crown/prosecutor involvement or Crown position.",
    );
  }

  if (includesAny(message, ["judge", "justice", "jp", "justice of the peace", "bail hearing"])) {
    addActor(
      "Judge or justice of the peace",
      "judge-or-justice",
      "medium",
      "The user mentioned a judge, justice, justice of the peace, or hearing decision.",
    );
  }

  if (includesAny(message, ["court staff", "clerk", "recording", "transcript", "missing tape", "audio"])) {
    addActor(
      "Court staff or court records process",
      "court-staff",
      "medium",
      "The user mentioned court records, transcript, audio, recording, clerk, or missing record issues.",
    );
  }

  if (includesAny(message, ["cas", "children's aid", "childrens aid", "child protection"])) {
    addActor(
      "Children's Aid / child protection agency",
      "cas",
      "medium",
      "The user explicitly mentioned CAS, Children's Aid, or child protection facts.",
    );
  }

  if (includesAny(message, ["landlord"])) {
    addActor("Landlord", "landlord", "high", "The user mentioned a landlord.", false);
  }

  if (includesAny(message, ["tenant"])) {
    addActor("Tenant", "tenant", "high", "The user mentioned a tenant.", false);
  }

  if (
    includesAny(message, [
      "former spouse",
      "ex-spouse",
      "ex husband",
      "ex-husband",
      "ex wife",
      "ex-wife",
      "co-parent",
      "child support",
      "spousal support",
      "custody",
      "parenting time",
      "decision-making responsibility",
      "decision making responsibility",
      "family court",
      "divorce",
    ])
  ) {
    addActor(
      "Family party",
      "family-party",
      "medium",
      "The user mentioned family-law relationship terms.",
    );
  }

  if (
    includesAny(message, [
      "someone",
      "person",
      "friend",
      "neighbour",
      "neighbor",
      "coworker",
      "co-worker",
      "employer",
      "third party",
      "private person",
    ])
  ) {
    addActor(
      "Private person",
      "private-person",
      "medium",
      "The user described a private person or third-party communication.",
    );
  }

  return actors;
}

function extractFacts(
  message: string,
  actors: CasePartnerInferredActor[],
  frameworks: IssueFramework[],
): CasePartnerFact[] {
  const facts: CasePartnerFact[] = [];
  const dates = extractDateSignals(message);

  for (const date of dates) {
    facts.push({
      id: createId("fact"),
      text: `Date or time signal mentioned: ${date}`,
      source: "current-message",
      confidence: date === "relative date mentioned" ? "low" : "medium",
      category: "date",
    });
  }

  if (
    includesAny(message, [
      "text",
      "message",
      "email",
      "screenshot",
      "recording",
      "video",
      "photo",
      "bank",
      "e-transfer",
      "transcript",
      "audio",
      "court paper",
      "order",
      "letter",
      "post",
      "social media",
    ])
  ) {
    facts.push({
      id: createId("fact"),
      text: "The user appears to have or reference evidence that may need to be organized.",
      source: "current-message",
      confidence: "medium",
      category: "evidence",
    });
  }

  for (const actor of actors) {
    facts.push({
      id: createId("fact"),
      text: `Possible actor identified: ${actor.label}`,
      source: "current-message",
      confidence: actor.confidence,
      category: "party",
    });
  }

  for (const framework of frameworks) {
    facts.push({
      id: createId("fact"),
      text: `Possible legal issue identified: ${framework.label}`,
      source: "current-message",
      confidence: framework.confidence,
      category: "legal-signal",
    });

    if (framework.reasoningProfile) {
      facts.push({
        id: createId("fact"),
        text: `Reasoning profile applied: ${framework.reasoningProfile.label}`,
        source: "current-message",
        confidence: "high",
        category: "legal-signal",
      });
    }
  }

  if (includesAny(message, ["filed", "served", "conference", "motion", "trial", "appeal", "order"])) {
    facts.push({
      id: createId("fact"),
      text: "The message contains procedural-stage information that should be checked against the case timeline.",
      source: "current-message",
      confidence: "medium",
      category: "procedure",
    });
  }

  if (includesAny(message, ["damages", "loss", "harm", "stress", "money", "cost", "injury", "missed work", "reputation"])) {
    facts.push({
      id: createId("fact"),
      text: "The user mentions harm, loss, damages, reputation impact, or other consequences.",
      source: "current-message",
      confidence: "medium",
      category: "harm",
    });
  }

  if (facts.length === 0 && message.trim()) {
    facts.push({
      id: createId("fact"),
      text: message.trim().slice(0, 500),
      source: "current-message",
      confidence: "low",
      category: "unknown",
    });
  }

  return facts;
}

function detectLegalSignals(
  message: string,
  frameworks: IssueFramework[],
): CasePartnerLegalSignal[] {
  const signals: CasePartnerLegalSignal[] = [];

  for (const framework of frameworks) {
    signals.push({
      id: createId("signal"),
      label: framework.label,
      explanation: framework.plainMeaning,
      confidence: framework.confidence,
      needsVerification: true,
    });

    // The reasoning profile is the site's own machinery, never a legal issue shown to the person
    // (reviewer, 26 Oct: "Public authority / Crown / police reasoning profile" in the issues answer).
  }

  if (includesAny(message, ["limitation", "limitations", "two years", "deadline to sue", "out of time"])) {
    signals.push({
      id: createId("signal"),
      label: "Limitation period issue",
      explanation:
        "Timing may matter. CourtSimplified should verify jurisdiction, dates, discovery, defendant type, and the legal framework before giving deadline guidance.",
      confidence: "medium",
      needsVerification: true,
    });
  }

  // Not on the bare word "court", which every case says (reviewer, 26 Oct: shown for a Charter claim).
  if (includesAny(message, ["privilege", "police report", "employer", "cas", "children's aid"])) {
    signals.push({
      id: createId("signal"),
      label: "Context / privilege / recipient issue",
      explanation:
        "The setting and recipient may affect the legal analysis, possible defences, and next steps.",
      confidence: "medium",
      needsVerification: true,
    });
  }

  return signals;
}

function buildHypotheses(frameworks: IssueFramework[]): CasePartnerHypothesis[] {
  return frameworks.map((framework) => {
    // The reasoning profile's own steps are the site's machinery, never shown (Charter re-test 27 Oct).
    const profileText = "";

    return {
      id: createId("hypothesis"),
      label: framework.label,
      explanation:
        `${framework.plainMeaning} The key issues to investigate are: ${framework.elements
          .slice(0, 3)
          .join("; ")}.${profileText}`,
      confidence: framework.confidence,
      priority: framework.priority,
    };
  });
}

function buildMissingInformation(args: {
  message: string;
  frameworks: IssueFramework[];
  stage: CasePartnerProceduralStage;
  jurisdiction: CasePartnerJurisdiction;
}): string[] {
  const missing: string[] = [];

  const hasProvince =
    args.jurisdiction !== "Unknown" ||
    includesAny(args.message, [
      "ontario",
      "alberta",
      "british columbia",
      "quebec",
      "manitoba",
      "saskatchewan",
      "nova scotia",
      "new brunswick",
      "province",
      "canada",
    ]);

  if (!hasProvince) missing.push("province or jurisdiction");

  if (extractDateSignals(args.message).length === 0) {
    missing.push("important dates or timeline");
  }

  if (args.stage === "unknown" || args.stage === "not-sure") {
    missing.push("current court/procedural stage");
  }

  if (
    !includesAny(args.message, [
      "text",
      "email",
      "screenshot",
      "record",
      "photo",
      "video",
      "document",
      "bank",
      "transcript",
      "evidence",
      "audio",
      "order",
      "letter",
      "post",
      "witness",
    ])
  ) {
    missing.push("what evidence exists");
  }

  if (
    !includesAny(args.message, [
      "want",
      "need",
      "asking",
      "seeking",
      "sue",
      "dismiss",
      "order",
      "money",
      "custody",
      "support",
      "appeal",
      "apology",
      "retraction",
      "damages",
    ])
  ) {
    missing.push("what outcome the user wants");
  }

  for (const framework of args.frameworks.slice(0, 2)) {
    if (framework.key === "defamation") {
      if (!includesAny(args.message, ["said", "wrote", "sent", "posted", "statement", "words"])) {
        missing.push("exact defamatory words");
      }

      if (!includesAny(args.message, ["third party", "sent to", "posted", "published", "told", "received", "saw"])) {
        missing.push("publication recipient");
      }

      if (!includesAny(args.message, ["false", "lie", "untrue", "not true", "misleading"])) {
        missing.push("why the statement is false or misleading");
      }

      if (!includesAny(args.message, ["harm", "lost", "reputation", "job", "stress", "money", "damage"])) {
        missing.push("reputation or damages impact");
      }
    }

    // The profile's investigation steps ("Identify each public actor") are instructions to the site,
    // not something missing from the person's case: none is listed (Charter re-test 27 Oct).
  }

  return unique(missing).slice(0, 12);
}

function buildQuestions(args: {
  missing: string[];
  frameworks: IssueFramework[];
  signals: CasePartnerLegalSignal[];
  actors: CasePartnerInferredActor[];
  conversationText: string;
  /** The saved story and timeline: a question they answer is not asked (answeredInStory.ts). */
  knownText?: string;
  /** The saved case file: a question whose fact it holds (answered or unsure) is not asked (caseFile.ts chatMayAsk). */
  caseFile?: CaseFile | null;
  /** This conversation: a question it asked that the person replied to is not asked again (caseFile.ts askedAndReplied). */
  conversation?: readonly ChatTurn[];
}): CasePartnerQuestion[] {
  const questions: CasePartnerQuestion[] = [];

  function pushQuestion(asked: CasePartnerQuestion) {
    // By fact, through the one gate: the question, its open part once its fact is held, or nothing
    // (caseFile/heldAnswer.ts chatQuestionFor; factsOfQuestion.ts CHAT_QUESTIONS).
    const words = chatQuestionFor(args.caseFile, asked.question, args.conversation);
    if (!words) return;
    const question = words === asked.question ? asked : { ...asked, question: words };
    if (wasQuestionAlreadyAsked(question.question, args.conversationText)) return;
    if (answeredInStory(question.question, `${args.knownText ?? ""} ${args.conversationText}`)) return;
    if (questions.some((existing) => existing.question === question.question)) return;
    questions.push(question);
  }

  const primary = args.frameworks[0];

  if (primary) {
    pushQuestion({
      id: createId("question"),
      priority: primary.priority,
      question: primary.firstQuestion,
      reason: primary.firstQuestionReason,
      relatedTo:
        primary.key === "defamation"
          ? "evidence"
          : primary.key === "public-authority"
            ? "parties"
            : "unknown",
    });

    for (const item of primary.nextQuestions) {
      pushQuestion({
        id: createId("question"),
        priority: item.priority,
        question: item.question,
        reason: item.reason,
        relatedTo: item.relatedTo,
      });
    }
  }

  if (args.missing.includes("province or jurisdiction")) {
    pushQuestion({
      id: createId("question"),
      priority: primary ? "medium" : "critical",
      question: "What province or territory did this happen in?",
      reason:
        "The province matters because court procedure, limitation rules, available remedies, and public-authority rules can change by jurisdiction.",
      relatedTo: "jurisdiction",
    });
  }

  if (args.actors.length > 0 && args.actors.some((actor) => actor.needsConfirmation)) {
    const labels = args.actors.slice(0, 3).map((actor) => actor.label).join(", ");

    pushQuestion({
      id: createId("question"),
      priority: "medium",
      question: `From what you described, it sounds like this may involve ${labels}. Is that right, or is the main concern with someone else?`,
      reason:
        "CourtSimplified should confirm the people or institutions involved before building the case structure.",
      relatedTo: "parties",
    });
  }

  if (args.missing.includes("important dates or timeline")) {
    pushQuestion({
      id: createId("question"),
      priority: "high",
      question: "What are the main dates, including when the problem happened and when you first found out about it?",
      reason:
        "Dates are needed for the timeline, limitation review, credibility, and procedural next steps.",
      relatedTo: "timeline",
    });
  }

  if (args.missing.includes("what evidence exists")) {
    pushQuestion({
      id: createId("question"),
      priority: "high",
      question: "What proof do you already have, such as messages, emails, screenshots, witnesses, court papers, recordings, receipts, or transcripts?",
      reason:
        "CourtSimplified needs to connect each important fact to proof instead of treating the story as unsupported allegations.",
      relatedTo: "evidence",
    });
  }

  if (args.missing.includes("current court/procedural stage")) {
    pushQuestion({
      id: createId("question"),
      priority: "medium",
      question: "Has anything already been filed, served, ordered, scheduled, or decided by a court or tribunal?",
      reason:
        "The next step depends on the current stage. The system should not suggest forms, deadlines, or workflow steps until that is clear.",
      relatedTo: "procedure",
    });
  }

  if (args.missing.includes("what outcome the user wants")) {
    pushQuestion({
      id: createId("question"),
      priority: "medium",
      question: "What are you trying to get or fix through the legal process?",
      reason:
        "The outcome helps identify the correct remedy, documents, evidence, and next workflow step.",
      relatedTo: "remedy",
    });
  }

  return questions;
}

function selectNextQuestion(questions: CasePartnerQuestion[]): CasePartnerQuestion | null {
  const priorityOrder: CasePartnerQuestionPriority[] = ["critical", "high", "medium", "low"];

  for (const priority of priorityOrder) {
    const found = questions.find((question) => question.priority === priority);
    if (found) return found;
  }

  return questions[0] ?? null;
}

function buildPrimaryGoal(args: {
  frameworks: IssueFramework[];
  signals: CasePartnerLegalSignal[];
  missing: string[];
}): string {
  if (args.frameworks.length > 0) {
    const profile = args.frameworks[0].reasoningProfile;
    return profile
      ? `Investigate: ${args.frameworks[0].label}`
      : `Investigate: ${args.frameworks[0].label}`;
  }

  if (args.signals.length > 0) {
    return "Clarify and organize the user's legal issue into a structured case file.";
  }

  if (args.missing.length > 0) {
    return "Gather the missing facts needed to understand the case.";
  }

  return "Continue organizing the case.";
}

function buildUserFacingAnswer(args: {
  courtArea: CasePartnerCourtArea;
  stage: CasePartnerProceduralStage;
  actors: CasePartnerInferredActor[];
  frameworks: IssueFramework[];
  signals: CasePartnerLegalSignal[];
  nextQuestion: CasePartnerQuestion | null;
  /** A date is already known (this message or the saved case): "the main dates" is not asked for (messy pack case 11). */
  datesKnown?: boolean;
}): string {
  const primary = args.frameworks[0];

  if (primary) {
    const elementsText = primary.elements
      .slice(0, 4)
      .map((element) => `- ${element}`)
      .join("\n");

    const proofText = primary.proofNeeded
      .slice(0, 4)
      .map((proof) => `- ${proof}`)
      .join("\n");

    // Never named to the person: the profile is the site's machinery (Charter re-test 27 Oct; reviewer 26 Oct).
    const profileText = "";

    const riskText = primary.keyRisks.length
      ? `\n\nImportant caution: ${primary.keyRisks[0]}`
      : "";

    const questionText = args.nextQuestion
      ? `\n\nMy next question is: ${args.nextQuestion.question}\n\nI'm asking because ${args.nextQuestion.reason}`
      : args.datesKnown
        ? "\n\nTell me the exact facts, the proof you have, and what you want the legal process to fix."
        : "\n\nTell me the exact facts, the proof you have, the main dates, and what you want the legal process to fix.";

    return [
      `I understand. This looks like ${primary.label.toLowerCase()}.`,
      primary.plainMeaning,
      profileText,
      "",
      "The key things CourtSimplified needs to sort out are:",
      elementsText,
      "",
      "The proof that will usually matter includes:",
      proofText,
      riskText,
      questionText,
    ]
      .filter(Boolean)
      .join("\n");
  }

  const opening =
    args.signals.length > 0
      ? `I can see some possible legal issues to organize, including ${args.signals
          .map((signal) => signal.label.toLowerCase())
          .slice(0, 3)
          .join(", ")}.`
      : "I can help turn this into a structured case file.";

  const actorText =
    args.actors.length > 0
      ? `\n\nPossible people or institutions involved include ${args.actors
          .map((actor) => actor.label)
          .slice(0, 3)
          .join(", ")}.`
      : "";

  const courtText =
    args.courtArea !== "unknown"
      ? `\n\nThis appears connected to ${args.courtArea.replace("-", " ")}.`
      : "\n\nI do not want to assume the court path yet.";

  const stageText =
    args.stage !== "unknown"
      ? ` The procedural stage may be ${args.stage.replace("-", " ")}.`
      : "";

  const questionText = args.nextQuestion
    ? `\n\nMy next question is: ${args.nextQuestion.question}\n\nI'm asking because ${args.nextQuestion.reason}`
    : args.datesKnown
      ? "\n\nTell me the proof you have, and what you want the legal process to fix."
      : "\n\nTell me the main dates, the proof you have, and what you want the legal process to fix.";

  return `${opening}${actorText}${courtText}${stageText}${questionText}`;
}

/**
 * The chat's note of who the person is (memory.userRole): the side read through the one story reader (storyAnswers.ts readSideOfStory)
 * and the owner's word reader (side.ts sideWordOf), never a list of phrases of its own (row 131 family, side finish 2). It is the AI
 * layer's note of what the person's words said, a suggestion; the person's side is the case file's.
 */
function buildUserRole(message: string): string {
  const side = readSideOfStory(message, "small-claims").side?.value ?? sideWordOf(message);
  if (side === "bringing") return "potential claimant/applicant";
  if (side === "responding") return "responding party";
  return "unknown";
}

/**
 * Plain-language name for a court area, for user-facing advisories.
 */
function courtAreaLabel(area: CasePartnerCourtArea): string {
  switch (area) {
    case "family":
      return "family law";
    case "small-claims":
      return "small claims";
    case "civil":
      return "civil";
    default:
      return String(area).replace("-", " ");
  }
}

/** The person's story and recorded timeline from the saved case, for what is already known. */
function savedCaseText(caseMemory: unknown): string {
  const data = caseMemory && typeof caseMemory === "object" ? (caseMemory as { caseData?: unknown }).caseData : null;
  if (!data || typeof data !== "object") return "";
  const timeline = (data as { timeline?: unknown }).timeline;
  return [userStory(data as Parameters<typeof userStory>[0]), typeof timeline === "string" ? timeline : ""].join(" ");
}

export function buildConversationIntelligence(
  input: CasePartnerInput,
): ConversationIntelligenceResult {
  const message = clean(input.message);
  const conversationText = getConversationText(input.conversation);
  const combinedText = `${conversationText} ${message}`;
  const selectedCourtArea = normalizeCourtArea(
    input.courtContext?.courtPath,
  );
  const jurisdiction = normalizeJurisdiction(
    input.courtContext?.jurisdiction,
  );
  const providedStage = normalizeProceduralStage(
    input.courtContext?.proceduralStage,
  );

  // This path never reaches courtSimplifiedBrain, so it carries its own check.
  // Guarded to money-relief areas the same way the client-side check in
  // CourtAssistantChat is: a figure mentioned in a purely family conversation
  // is far more likely a home value or income than a claim amount.
  const highestAmount = (() => {
    const amounts = extractDollarAmounts(combinedText);
    return amounts.length > 0 ? Math.max(...amounts) : null;
  })();

  const frameworks = detectIssueFrameworks(combinedText);
  const requiresFamilyRelationshipClarification =
    needsFamilyRelationshipClarification(combinedText);
  const frameworkAreas = new Set(
    frameworks
      .map((framework) => framework.courtArea)
      .filter((area) => area !== "unknown"),
  );

  const hasFamilyFramework = frameworkAreas.has("family");
  const hasCivilFramework =
    frameworkAreas.has("civil") ||
    frameworkAreas.has("small-claims");
  const hasCourtAreaConflict =
    hasFamilyFramework && hasCivilFramework;

  // A declared courtPath wins by default, but the two detection checks below
  // run first so they are reachable even when a path was declared. Without
  // that, anyone arriving from a court-specific intake could never reach
  // "mixed" or the family-relationship clarification, and genuinely
  // cross-area relief was silently kept in the declared court.
  const courtArea = requiresFamilyRelationshipClarification
    ? "unknown"
    : hasCourtAreaConflict
      ? "mixed"
      : selectedCourtArea !== "unknown"
        ? selectedCourtArea
        : frameworks[0]?.courtArea &&
            frameworks[0].courtArea !== "unknown"
          ? frameworks[0].courtArea
          : inferCourtArea(combinedText);

  // A declared path that disagrees with an unambiguous single-area detection is
  // reported, not acted on. Rerouting silently would move someone into another
  // court's engine, forms and workflow without their say; keeping the declared
  // path but saying nothing is how a family matter was accepted as Small Claims.
  // A genuine cross-area conflict is already answered above by "mixed", and the
  // family-relationship case by "unknown", so neither reaches this check.
  const detectedSingleArea =
    frameworkAreas.size === 1 ? [...frameworkAreas][0] : null;
  const declaredPathDisagreesWithDetection =
    !requiresFamilyRelationshipClarification &&
    !hasCourtAreaConflict &&
    selectedCourtArea !== "unknown" &&
    detectedSingleArea !== null &&
    detectedSingleArea !== selectedCourtArea;

  const systemWarnings = declaredPathDisagreesWithDetection
    ? [
        `Based on what you've described, this may be a ${courtAreaLabel(detectedSingleArea)} matter, but ${courtAreaLabel(selectedCourtArea)} is selected. It's worth confirming you're in the right place before continuing.`,
      ]
    : [];

  const inferredStage = inferProceduralStage(combinedText);
  const stage =
    providedStage !== "unknown" && providedStage !== "not-sure"
      ? providedStage
      : inferredStage;
  const inferredActors = inferActors(combinedText);
  // The dates the saved case already holds (the story and timeline) are facts too: the chat
  // asked a person served on a stated day for "the main dates" (messy pack case 11).
  const savedDates = extractDateSignals(savedCaseText(input.caseMemory)).filter((date) => date !== "relative date mentioned" && date !== "date mentioned");
  const extractedFacts = [
    ...extractFacts(message, inferredActors, frameworks),
    ...savedDates.map((date): CasePartnerFact => ({ id: createId("fact"), text: `Date or time signal mentioned: ${date}`, source: "case-memory", confidence: "medium", category: "date" })),
  ];
  const legalSignals = detectLegalSignals(combinedText, frameworks);

  const hypotheses = buildHypotheses(frameworks);

  const missingInformation = buildMissingInformation({
    // The saved case counts too: a served date already recorded was asked for again as "the
    // main dates" because only the message just sent was read (#470 re-test).
    message: `${combinedText} ${savedCaseText(input.caseMemory)}`,
    frameworks,
    stage,
    jurisdiction,
  });

  const baseQuestions = buildQuestions({
    missing: missingInformation,
    frameworks,
    signals: legalSignals,
    actors: inferredActors,
    conversationText,
    knownText: savedCaseText(input.caseMemory),
    caseFile: caseFileOfChat(input.caseMemory),
    conversation: chatTurnsOf(input.conversation),
  });

  const questions: CasePartnerQuestion[] =
    requiresFamilyRelationshipClarification
      ? [
          {
            id: createId("question"),
            priority: "critical",
            question:
              "Are you the child's legal parent or guardian, or do you have an existing court order or legally recognized parenting role?",
            reason:
              "The phrase describing someone else's child does not establish whether this is a family court parenting matter. CourtSimplified must confirm the user's legal relationship to the child before selecting an intake.",
            relatedTo: "parties",
          },
          ...baseQuestions,
        ]
      : hasCourtAreaConflict
    ? [
        {
          id: createId("question"),
          priority: "critical",
          question:
            "Is the main issue about parenting, support, or a family order, or are you seeking compensation for a separate civil wrong?",
          reason:
            "The facts contain both family-law and civil-dispute signals. CourtSimplified must clarify the main legal problem before selecting a court intake.",
          relatedTo: "jurisdiction",
        },
        ...baseQuestions,
      ]
    : baseQuestions;

  const selectedNextQuestion = selectNextQuestion(questions);

  const confidence = confidenceFromSignals(
    extractedFacts.length +
      inferredActors.length +
      hypotheses.length +
      legalSignals.length -
      Math.min(missingInformation.length, 4),
  );

  const answer = buildUserFacingAnswer({
    courtArea,
    stage,
    actors: inferredActors,
    frameworks,
    signals: legalSignals,
    nextQuestion: selectedNextQuestion,
    datesKnown: extractedFacts.some((fact) => fact.category === "date" && fact.confidence !== "low"),
  });

  return {
    version: "1.4.0",
    generatedAt: nowIso(),
    userFacingAnswer: answer,
    conversationFocus: {
      primaryGoal: buildPrimaryGoal({
        frameworks,
        signals: legalSignals,
        missing: missingInformation,
      }),
      userRole: buildUserRole(combinedText),
      courtArea,
      selectedCourtArea,
      jurisdiction,
      proceduralStage: stage,
      confidence,
    },
    extractedFacts,
    inferredActors,
    hypotheses,
    legalSignals,
    missingInformation,
    systemWarnings,
    questions,
    selectedNextQuestion,
    caseMemoryPatch: {
      summary: message.slice(0, 500),
      factsToAdd: [
        ...extractedFacts.map((fact) => fact.text),
        ...inferredActors.map(
          (actor) => `Possible actor: ${actor.label} (${actor.actorType})`,
        ),
        ...hypotheses.map((hypothesis) => `Hypothesis: ${hypothesis.label}`),
      ],
      timelineItemsToReview: extractedFacts
        .filter((fact) => fact.category === "date" || fact.category === "event")
        .map((fact) => fact.text),
      evidenceToRequest: questions
        .filter((question) => question.relatedTo === "evidence")
        .map((question) => question.question),
      legalIssuesToReview: [
        ...legalSignals.map((signal) => signal.label),
        ...hypotheses.map((hypothesis) => hypothesis.label),
      ],
      proceduralItemsToReview:
        stage !== "unknown" ? [`Possible procedural stage: ${stage}`] : [],
      riskFlags: unique([
        ...(highestAmount !== null &&
        highestAmount > ONTARIO_SMALL_CLAIMS_LIMIT &&
        (courtArea === "small-claims" ||
          courtArea === "civil" ||
          courtArea === "mixed")
          ? [
              `Claim amount $${highestAmount.toLocaleString()} exceeds the Ontario Small Claims Court limit of $${ONTARIO_SMALL_CLAIMS_LIMIT.toLocaleString()}; Small Claims Court may not have jurisdiction and the Superior Court of Justice should be considered.`,
            ]
          : []),
        ...legalSignals
          .filter((signal) => signal.needsVerification)
          .map((signal) => `${signal.label} needs legal verification.`),
        ...frameworks.flatMap((framework) => framework.keyRisks),
        ...frameworks.flatMap((framework) =>
          framework.reasoningProfile
            ? [
                ...framework.reasoningProfile.proceduralWatchPoints,
                ...framework.reasoningProfile.credibilityChecks,
                ...framework.reasoningProfile.contradictionChecks,
              ]
            : [],
        ),
        ...missingInformation.map((item) => `Missing: ${item}`),
      ]),
      userQuestionsAnswered: [],
      outstandingQuestions: questions.map((question) => question.question),
    },
    validation: {
      answerDecision:
        selectedNextQuestion || missingInformation.length > 0
          ? "ask-follow-up-first"
          : "answer-with-caution",
      confidence,
      shouldAvoidDeadlineAdvice: true,
      shouldAvoidFinalConclusion: true,
      shouldAvoidFormRecommendation: true,
      needsLegalVerification: legalSignals
        .filter((signal) => signal.needsVerification)
        .map((signal) => signal.label),
    },
  };
}
