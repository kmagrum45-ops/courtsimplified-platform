/**
 * A working draft of the document a party files to RESPOND to a case: Defence
 * (Small Claims Form 9A), Statement of Defence (civil Form 18A), Answer
 * (family Form 10) -- laid out from the person's own answers.
 *
 * WHY (2026-10-06). The site drafted the document that starts a case and
 * nothing for the other side: a defendant or respondent, who has the shorter
 * clock, was told only that the starting document was "not offered". The
 * form numbers and what each form is for come from the sourced form
 * summaries (src/lib/content-library/forms/formSummaries.json: Small Claims
 * 9A, civil 18A, family 10).
 *
 * Same rules as startingDocumentDraft.ts: every line is the person's own
 * answer or a plain label, "Not entered" marks what they have not given, and
 * nothing here says how the case will go. It is a layout to compare with the
 * official form, which the person completes and files themselves.
 *
 * Offered only to the side responding (callers gate on userIsResponding).
 * Asserted by `npm run test:responding-draft`.
 */

import { userStory } from "../userStory";
import { otherPartyHeldOfIntake } from "../caseFile/caseFileOfMaster";

/** One "Not entered" line when the case names no other party (the one owner, caseFileOfMaster.ts otherPartyHeldOfIntake, reads an
 *  older saved case's copy; this draft no longer reads it itself: site owner, 31 Dec 2026, every allowed list to zero). */
const namesOrBlank = (names: string[]): string[] => (names.length ? names : [""]);
import { sideWordsOf } from "../parties/parties";
import { newId, type CaseDraft, type DraftSection } from "./caseDrafts";

export type RespondingDocumentIntake = {
  yourName?: string;
  otherParty?: string;
  facts?: string;
  timeline?: string;
  evidence?: string;
  goal?: string;
  extra?: Record<string, unknown>;
};

const RESPONDING_DOCUMENT: Record<string, { title: string; responseHeading: string }> = {
  "small-claims": { title: "Draft Defence (Form 9A)", responseHeading: "What you dispute in the claim, and why" },
  civil: { title: "Draft Statement of Defence (Form 18A)", responseHeading: "What you admit, deny, or do not know about the claim" },
  family: { title: "Draft Answer (Form 10)", responseHeading: "What you agree with and disagree with in the application" },
};

export function respondingDocumentTitle(courtPath: string | null | undefined): string | null {
  return (courtPath && RESPONDING_DOCUMENT[courtPath]?.title) || null;
}

const part = (heading: string, lines: string[]): DraftSection => ({
  id: newId("part"),
  heading,
  text: lines.join("\n\n"),
  reviewed: false,
});

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function respondingDocumentDraft(
  courtPath: string | null | undefined,
  /**
   * The saved intake, which a case started on the Small Claims pages does not have: read as empty, never thrown on (story 5's
   * live run of #723: "Defence (Form 9A)" did nothing when pressed, its click stopped on `intake.extra`; rule (D)).
   */
  given: RespondingDocumentIntake | null | undefined,
  now: Date,
  /** The parties from the Parties record (parties.ts partyNames); the form's copies only for a case with none. */
  names?: { you: string; others: string[] },
  /** The story from the case file's one owner (caseFile.ts storyWordsOfFile; Part 1.4), when the caller has the case file. */
  story?: string,
): CaseDraft | null {
  const spec = courtPath ? RESPONDING_DOCUMENT[courtPath] : undefined;
  if (!spec) return null;
  const intake: RespondingDocumentIntake = given ?? {};
  const words = sideWordsOf(courtPath);
  const extra = (intake.extra ?? {}) as Record<string, unknown>;
  const response = text(extra.defenceResponse);
  const stamp = now.toISOString();
  return {
    id: newId("draft"),
    title: spec.title,
    kind: "responding-document",
    createdAt: stamp,
    updatedAt: stamp,
    sections: [
      // The court's own words for each side and every party its own name (parties.ts sideWordsOf, partyNames; 16 Nov 2026).
      part("Parties", [`${words.responds} (you): ${names?.you || text(intake.yourName) || "Not entered"}`, ...((names ? names.others : namesOrBlank(otherPartyHeldOfIntake(intake, courtPath).names)).map((name) => `${words.starts}: ${name || "Not entered"}`))]),
      part(spec.responseHeading, [response || "Not entered yet. Go through the other side's document paragraph by paragraph and note each point you agree with, disagree with, or do not know about."]),
      part("Your account of what happened", [story?.trim() || userStory(intake) || "Not entered yet."]),
      part("Dates", [text(intake.timeline) || "No dates entered yet."]),
      part("What you are asking the court to do", [text(intake.goal) || "Not entered yet."]),
      part("Evidence to review", [text(intake.evidence) || "No evidence description entered yet."]),
    ],
  };
}
