/**
 * WHAT THE SITE CANNOT CONFIRM (site owner's answer key, 2 Dec 2026). Libel and slander: "do not offer Form 7A. The site says
 * it can't confirm Small Claims Court can hear it and points to a lawyer or legal clinic." The kinds of claim that are libel
 * or slander, by id (claimTypes.ts): a person bringing one is not offered Form 7A or the step to file it; either side is told
 * the site cannot confirm the court, and to speak with a lawyer or a legal clinic. A person being sued keeps their own step
 * (the time to defend runs whatever the court). Pure.
 */
import { respondsToTheCase, type CaseFile } from "../caseFile/caseFile";
import { confirmedKindOf } from "./scResults";

/** The libel and slander kinds of claim. */
export const LIBEL_OR_SLANDER_KINDS = ["sc-claim-defamation-libel-slander", "sc-claim-bad-reference-or-employer-defamation", "sc-claim-defamation-online-or-in-print"] as const;

/** Whether the case is a libel or slander claim, by its confirmed kind. */
export function libelOrSlander(record: CaseFile | null | undefined): boolean {
  const kind = confirmedKindOf(record);
  return Boolean(kind && (LIBEL_OR_SLANDER_KINDS as readonly string[]).includes(kind));
}

/** Whether Form 7A and the step to file a claim are withheld: a libel or slander claim, for the person bringing it. */
export function claimFormWithheld(record: CaseFile | null | undefined): boolean {
  return libelOrSlander(record) && !(record && respondsToTheCase(record));
}
