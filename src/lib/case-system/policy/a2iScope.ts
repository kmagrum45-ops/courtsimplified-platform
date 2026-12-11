/**
 * What CourtSimplified is allowed to do for a user, one record per kind of
 * help, in the order the A2I Stage 1 application asked to discuss them.
 *
 * WHY ONE REGISTRY (2026-09-28). The site owner's goal is for the platform to
 * do as much of what a lawyer does as the Law Society's Access to Innovation
 * program allows, and to widen that step by step as A2I approves more. The
 * application submitted on 2026-09-28 lists the steps.
 *
 * ON OR OFF IS NOT DECIDED HERE (site owner, 11 Dec 2026). Each capability's
 * state ("everyone", "owner" or "off") is in the one switch file,
 * policy/switches.ts, under the same name; isInScope(key) is featureOn(key).
 * This file keeps what each capability is: its tier, its description, and the
 * A2I approval once there is one.
 *
 * TWO TIERS.
 *   - "information": the platform explains the law generally, organises the
 *     user's own material, and points out what is absent. The USER applies
 *     the law. This is what the platform does today (CLAUDE.md section 2).
 *   - "needs-a2i-approval": the platform applies the law to the user's facts
 *     or prepares a court document for them. Legal services under Law Society
 *     Act s. 1(6) on the face of the words (REGULATORY_POSITION.md 6.3-6.5).
 *
 * A "needs-a2i-approval" capability that is on with no recorded approval is
 * on for testing only: scopeIsPreviewOnly() says so, every screen showing it
 * carries the testing notice (ScopePreviewNotice), and verifyA2iScope.ts fails
 * if the site password gate is removed while any such capability is on.
 * When A2I approves one, record the approval (date, who, scope) in its
 * `approval` field. That is a regulatory record, never a code decision.
 */

import { featureOn, type SwitchOptions } from "./switches";

export type ScopeTier = "information" | "needs-a2i-approval";

export type ScopeApproval = {
  /** ISO date of A2I's written approval. */
  approvedOn: string;
  /** Who at A2I approved it, and where the approval is filed. */
  reference: string;
  /** The scope as A2I worded it, including any conditions. */
  conditions: string;
};

export type ScopeCapability = {
  id: string;
  title: string;
  tier: ScopeTier;
  /** A2I's written approval, once there is one (needs-a2i-approval capabilities only). */
  approval?: ScopeApproval;
  /** What it does, in plain words. */
  description: string;
};

export const A2I_SCOPE = {
  /** Point out what is absent, unclear or inconsistent in the user's own record. */
  caseReviewGaps: {
    id: "case-review-gaps",
    title: "Case review: gaps and things to check",
    tier: "information",
    description:
      "Reads the user's confirmed case and points out what is missing, unclear or inconsistent in " +
      "their own record -- a document they mention but have not added, a date given only roughly, two " +
      "entries that do not match. Each item quotes the user's own words, verified by code. Nothing is " +
      "said about whether the facts meet any legal test.",
  },
  /** Say which kinds of claim the confirmed facts may raise, and what such a claim generally requires. */
  claimElementMapping: {
    id: "claim-element-mapping",
    title: "Case review: which kinds of claim the facts may raise",
    tier: "needs-a2i-approval",
    description:
      "Application step 1. Maps the user's confirmed facts to the kinds of claim or legal concepts they " +
      "may raise and to what a person bringing that claim generally has to show. Applies law to facts.",
  },
  /** Turn the user's confirmed facts into clear text for the reasons section of their form. */
  wordingHelp: {
    id: "wording-help",
    title: "Help with wording",
    tier: "needs-a2i-approval",
    description:
      "Application step 2. Drafts concise text for the reasons section of the user's court form from " +
      "their confirmed facts; the user reviews, edits and files it. Drafting a document for a proceeding.",
  },
  /** Complete court forms from confirmed facts. */
  formCompletion: {
    id: "form-completion",
    title: "Completing court forms",
    tier: "needs-a2i-approval",
    description:
      "Application step 3. Completes the court form from the user's confirmed facts. Behind the " +
      "formCompletion switch (policy/switches.ts); see COURT_DOCUMENT_DRAFTING_ENABLED.",
  },
  /** Itemise the amount claimed from the user's documents. */
  amountItemization: {
    id: "amount-itemization",
    title: "Itemizing the amount claimed",
    tier: "needs-a2i-approval",
    description:
      "Application step 4. Builds the amount claimed line by line from the user's own receipts, quotes " +
      "and invoices, showing the arithmetic and the document behind each line.",
  },
  /** Case-specific procedural answers computed from the user's confirmed dates. */
  caseSpecificDeadlines: {
    id: "case-specific-deadlines",
    title: "Case-specific procedural answers",
    tier: "needs-a2i-approval",
    description:
      "Application step 5. Answers procedural questions about the user's own case, such as which " +
      "deadline applies at their stage, calculated from the rule and dates they confirm.",
  },
  /**
   * Answer legal questions about the user's own matter instead of deflecting
   * them -- CLAUDE.md "Guide like a lawyer; never judge the case" (site owner,
   * 2026-10-04). Off: any legal question gets the fixed deflection. On: only a
   * request to JUDGE the case (do I have a case, will I win, how strong, should
   * I settle) is turned aside; "what is the limitation period", "what do I
   * have to prove", "help me word this" go on to the guidance.
   */
  answerLegalQuestions: {
    id: "answer-legal-questions",
    title: "Answering legal questions about the user's matter",
    tier: "needs-a2i-approval",
    description:
      "Lets the intake carry on with a question about what the law is or what applies to the user, " +
      "instead of turning it aside as legal advice. A request to judge the case -- whether they have " +
      "one, will win, or should settle -- is still turned aside, with any setting of this switch.",
  },
} as const satisfies Record<string, ScopeCapability>;

export type ScopeKey = keyof typeof A2I_SCOPE;

/**
 * Whether a capability may be used for real users: an "information" capability
 * always may; a "needs-a2i-approval" one only with a recorded A2I approval.
 * Whether it is ON is the switch file's question, not this one's.
 */
function approvedForRealUsers(capability: ScopeCapability): boolean {
  if (capability.tier === "needs-a2i-approval") {
    return Boolean(capability.approval?.approvedOn && capability.approval.reference && capability.approval.conditions);
  }
  return true;
}

/** The one question every feature asks: the capability's switch in policy/switches.ts. */
export function isInScope(key: ScopeKey, opts?: SwitchOptions): boolean {
  return featureOn(key, opts);
}

/**
 * True when a capability is on but has no A2I approval yet: on for testing
 * only, so a screen showing it carries the testing notice (ScopePreviewNotice).
 */
export function scopeIsPreviewOnly(key: ScopeKey, opts?: SwitchOptions): boolean {
  return isInScope(key, opts) && !approvedForRealUsers(A2I_SCOPE[key]);
}

export function listScope(): ScopeCapability[] {
  return Object.values(A2I_SCOPE);
}
