import { otherPartyOf } from "./caseFile/otherParty";
import { sentences as sharedSentences } from "./sentences";
import { personWordsOnly } from "./personWords";
import { formatRecordedAmount } from "./format/recordedAmount";
import { factStatus, stillNeeded } from "./caseFile/factStatus";
import { slotText, type CaseFile, type SlotFact } from "./caseFile/caseFile";
import { formatForCourt } from "./dates";

/**
 * The case file's own answer for a fact, when the one function says it is known (caseFile/factStatus.ts): the draft is
 * built from the record, never from a copy kept beside it (Chrome milestone pass 2: the draft kept "$5,468.45" after the
 * amount was changed to $5,100). Null when not known: the copy the caller passed is used, as before.
 */
function heldWords(file: CaseFile | null | undefined, fact: SlotFact): string | null {
  if (!file || factStatus(file, fact) !== "known") return null;
  const words = slotText(file[fact], (iso) => formatForCourt(iso)).trim();
  return words || null;
}
export type ClaimDraftInput = {
  courtPath?: string;
  caseStage?: string;
  yourName?: string;
  otherParty?: string;
  facts?: string;
  timeline?: string;
  evidence?: string;
  missingEvidence?: string;
  goal?: string;
  urgent?: string;
  extra?: Record<string, any>;
  analysis?: {
    detectedIssues?: string[];
    detectedClaimTypes?: string[];
    missingInformation?: string[];
    risksAndGaps?: string[];
    damagesIssues?: string[];
    proceduralRisks?: string[];
    suggestedFocus?: string[];
    guidance?: string[];
    summary?: string;
  };
};

export type ClaimDraftResult = {
  title: string;
  partySection: string[];
  claimOverview: string[];
  numberedClaimFacts: string[];
  damagesSection: string[];
  evidenceSection: string[];
  missingInformation: string[];
  suggestedImprovements: string[];
  draftText: string;
};

function cleanList(items: string[]) {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function splitIntoSentences(text?: string) {
  if (!text) return [];

  return sharedSentences(text)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function getExtraString(input: ClaimDraftInput, key: string) {
  const value = input.extra?.[key];

  if (typeof value === "string") return value.trim();

  return "";
}

function getAmountClaimed(input: ClaimDraftInput) {
  return (
    getExtraString(input, "amountClaimed") ||
    getExtraString(input, "damagesBreakdown") ||
    ""
  );
}

function getDefendantAddress(input: ClaimDraftInput) {
  return getExtraString(input, "defendantAddress");
}

function getPlaintiffAddress(input: ClaimDraftInput) {
  const address = getExtraString(input, "yourAddress");
  const city = getExtraString(input, "yourCity");
  const province = getExtraString(input, "yourProvince");
  const postal = getExtraString(input, "yourPostalCode");

  return cleanList([address, city, province, postal]).join(", ");
}

function buildNumberedFacts(input: ClaimDraftInput) {
  // The person's words only: the site's questions are never numbered as their facts (personWords.ts).
  const facts = splitIntoSentences(personWordsOnly(input.facts ?? ""));
  const timeline = splitIntoSentences(input.timeline);

  const combined = cleanList([...timeline, ...facts]);

  if (combined.length === 0) {
    return [
      "The Plaintiff has not yet provided enough facts to draft numbered claim paragraphs.",
    ];
  }

  return combined.map((fact, index) => `${index + 1}. ${fact}`);
}

function buildDamagesSection(input: ClaimDraftInput) {
  const amount = getAmountClaimed(input);
  const damagesBreakdown = getExtraString(input, "damagesBreakdown");

  const damages: string[] = [];

  if (amount) {
    // As the rest of the site shows an amount ("$1,500.00"); words that are not a plain sum, as written.
    damages.push(`The Plaintiff claims ${formatRecordedAmount(amount)}.`);
  } else {
    damages.push("The amount claimed has not yet been clearly entered.");
  }

  if (damagesBreakdown && damagesBreakdown !== amount) {
    damages.push(`The claimed amount is described as follows: ${damagesBreakdown}`);
  }

  if (input.analysis?.damagesIssues?.length) {
    damages.push(...input.analysis.damagesIssues);
  }

  return cleanList(damages);
}

function buildEvidenceSection(input: ClaimDraftInput) {
  const evidence: string[] = [];

  if (input.evidence) {
    evidence.push(`The Plaintiff intends to rely on the following evidence: ${input.evidence}`);
  }

  if (input.extra?.uploadedEvidenceFiles && Array.isArray(input.extra.uploadedEvidenceFiles)) {
    const uploaded = input.extra.uploadedEvidenceFiles
      .map((file: any) => {
        const title = file.title || file.reference || "Untitled evidence";
        const relevance = file.relevance ? ` — ${file.relevance}` : "";
        return `${title}${relevance}`;
      })
      .filter(Boolean);

    evidence.push(...uploaded);
  }

  if (evidence.length === 0) {
    evidence.push("No supporting evidence has been clearly listed yet.");
  }

  return cleanList(evidence);
}

export function draftSmallClaimsPlaintiffClaim(
  given: ClaimDraftInput,
  file?: CaseFile | null,
): ClaimDraftResult {
  // The record's answers over the copies passed in (the amount, the other party, the outcome).
  const amountHeld = heldWords(file, "amount");
  const input: ClaimDraftInput = {
    ...given,
    // The one owner (caseFile/otherParty.ts): the record, the case file's answer, the given copy only when the case holds none.
    otherParty: file ? otherPartyOf(file, given.otherParty).words : given.otherParty,
    goal: heldWords(file, "wants") ?? given.goal,
    extra: amountHeld ? { ...given.extra, amountClaimed: amountHeld } : given.extra,
  };
  const plaintiff = input.yourName || "Plaintiff name not entered";
  const defendant = input.otherParty || "Defendant name not entered";
  const plaintiffAddress = getPlaintiffAddress(input) || "Plaintiff address not entered";
  const defendantAddress = getDefendantAddress(input) || "Defendant address not entered";

  const partySection = [
    `Plaintiff: ${plaintiff}`,
    `Plaintiff address: ${plaintiffAddress}`,
    `Defendant: ${defendant}`,
    `Defendant address: ${defendantAddress}`,
  ];

  const detectedIssues = input.analysis?.detectedIssues || [];

  const claimOverview = [
    detectedIssues.length > 0
      ? `This claim appears to involve: ${detectedIssues.join(", ")}.`
      : "The legal issue has not yet been clearly identified.",
    input.goal
      ? `The Plaintiff asks the court for: ${input.goal}`
      : "The specific court order or result requested has not yet been entered.",
  ];

  const numberedClaimFacts = buildNumberedFacts(input);
  const damagesSection = buildDamagesSection(input);
  const evidenceSection = buildEvidenceSection(input);

  const missingInformation = cleanList([
    ...(input.analysis?.missingInformation || []),
    !input.yourName ? "Plaintiff name is missing." : "",
    // With the case file, what is missing is what the one function says is not known (stillNeeded).
    (file ? stillNeeded(file, ["otherParty"]).length > 0 && !input.otherParty : !input.otherParty) ? "Defendant name is missing." : "",
    (file ? stillNeeded(file, ["amount"]).length > 0 && !getAmountClaimed(input) : !getAmountClaimed(input)) ? "Amount claimed or damages breakdown is missing." : "",
    !input.facts ? "Facts explaining what happened are missing." : "",
    !input.timeline ? "Timeline is missing." : "",
  ]);

  const suggestedImprovements = cleanList([
    ...(input.analysis?.suggestedFocus || []),
    ...(input.analysis?.guidance || []),
    "Use short numbered paragraphs.",
    "Avoid emotional labels unless they are directly supported by evidence.",
    "Connect each major fact to a document, message, photo, receipt, witness, or record.",
    "Make the damages calculation clear enough that a judge can follow it quickly.",
  ]);

  const draftText = [
    "DRAFT PLAINTIFF’S CLAIM — COURTSIMPLIFIED WORKING DRAFT",
    "",
    "PARTIES",
    ...partySection.map((item) => `- ${item}`),
    "",
    "CLAIM OVERVIEW",
    ...claimOverview.map((item) => `- ${item}`),
    "",
    "FACTS",
    ...numberedClaimFacts,
    "",
    "DAMAGES / AMOUNT CLAIMED",
    ...damagesSection.map((item) => `- ${item}`),
    "",
    "EVIDENCE TO SUPPORT THE CLAIM",
    ...evidenceSection.map((item) => `- ${item}`),
    "",
    "MISSING INFORMATION TO FIX BEFORE FINALIZING",
    ...(missingInformation.length
      ? missingInformation.map((item) => `- ${item}`)
      : ["- No major missing information detected."]),
  ].join("\n");

  return {
    title: "Draft Plaintiff’s Claim",
    partySection,
    claimOverview,
    numberedClaimFacts,
    damagesSection,
    evidenceSection,
    missingInformation,
    suggestedImprovements,
    draftText,
  };
}