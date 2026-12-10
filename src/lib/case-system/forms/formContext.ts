/**
 * What a form is filled from: the case record, read through caseFileOf, and nothing else (site owner, 14 Nov 2026,
 * rules 1, 6 and 7). The parties by the person's role, each its own entry; the amount the record holds; the reasons in
 * the person's own words (the site's questions and the sentences that only give party details taken out).
 *
 * Pure. States no law.
 */
import { askedQuestionsOf, caseFileOf, confirmedOnly, knownSideOf, storyOfFile, storyPendingFacts, type CaseFile } from "../caseFile/caseFile";
import { parseRecordedAmount } from "../format/recordedAmount";
import { partiesByRole, storyWithoutPartyDetails, type Party } from "../parties/parties";
import { otherPartyOf } from "../caseFile/otherParty";
import { personWordsOnly } from "../personWords";
import type { Checkpoint } from "../intakeCheckpoint";
import type { FormContext } from "./formMap";

/** A party's address on one line, as given (street, city, province, postal code). */
export function addressLine(party: { details: Partial<Record<string, string>> } | undefined): string {
  if (!party) return "";
  const { street, city, province, postalCode } = party.details;
  return [street, [city, province].filter(Boolean).join(" "), postalCode].map((part) => (part ?? "").trim()).filter(Boolean).join(", ");
}

/** The amount the record holds, if answered. */
export function heldAmount(file: CaseFile): number | null {
  if (file.amount.state !== "answered") return null;
  return typeof file.amount.value === "number" ? file.amount.value : parseRecordedAmount(String(file.amount.value ?? ""));
}

/** The person's own words for the reasons for the claim. */
export function reasonsOf(file: CaseFile, asked: readonly string[]): string {
  return storyWithoutPartyDetails(personWordsOnly(storyOfFile(file), asked)).trim();
}

/** The context a form is filled from, for a saved case's checkpoint (and its saved master, for an older case). */
export function formContextOf(checkpoint: Checkpoint | null, master?: unknown): FormContext {
  return formContextOfFile(caseFileOf(checkpoint, master), askedQuestionsOf(checkpoint));
}

/** The same, from a case file already read (a screen that holds one), with the questions the case recorded as asked. */
export function formContextOfFile(fileAsHeld: CaseFile, asked: readonly string[]): FormContext {
  // A form box is filled only from the person's own facts: what the AI read from the story waits for their confirmation
  // on "Your case, together" (site owner, 9 Dec 2026); its box says so (formMap.ts, state "pending").
  const file = confirmedOnly(fileAsHeld);
  const pending = storyPendingFacts(fileAsHeld);
  const pendingAnswers = Object.keys(fileAsHeld.storyPendingAnswers ?? {});
  // The side the case file holds (side.ts, the one owner's order). Not known: nobody is the plaintiff by default; the
  // parties stay as "yours" and "others", and no form is filled (round 11, rows 109 and 111).
  const side = knownSideOf(file);
  // The other side is the other party's one owner's (caseFile/otherParty.ts), the person's own side the record's.
  const theirs = otherPartyOf(file).list;
  const mine = { plaintiffs: partiesByRole(file.parties.list, true).plaintiffs, defendants: theirs };
  const sides = side ? (side === "bringing" ? { plaintiffs: mine.plaintiffs, defendants: theirs } : { plaintiffs: theirs, defendants: mine.plaintiffs }) : { plaintiffs: [] as Party[], defendants: [] as Party[] };
  return { file, sideKnown: side !== null, plaintiffs: sides.plaintiffs, defendants: sides.defendants, yours: mine.plaintiffs, others: mine.defendants, amount: heldAmount(file), reasons: reasonsOf(file, asked), ...(pending.length ? { pending } : {}), ...(pendingAnswers.length ? { pendingAnswers } : {}) };
}
