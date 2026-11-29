/**
 * WHAT THE UNDERSTOOD STEP SHOWS (site owner, 29 Nov 2026, finding E): the facts of "Here is what we understood", in order,
 * from the record alone, so two readings of the same story show the same lines.
 *
 * The "Kind of claim" line comes first on every read. Its value is the kind the person picked, or "not chosen yet"; the
 * kind is never offered from the story here (the AI's matter title decided it: it showed only when exactly one kind's
 * first word was in the title, and "Unpaid" starts eleven kinds). The person picks it on the Questions page.
 * Pure: no React, no AI. States no law.
 */
import type { CaseFile } from "../caseFile/caseFile";
import { missingFacts } from "../caseFile/missingFacts";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { KIND_NOT_CHOSEN } from "../copy/flowCopy";

/** The facts the Understood step shows, one per line, in order: "Kind of claim" first, then the story's offers. */
export function understoodLineFacts(record: CaseFile): string[] {
  return ["claimKind", ...missingFacts(record, "reading").map((item) => item.field).filter((field) => field !== "claimKind")];
}

/** The "Kind of claim" line's value: the kind the person picked (answered and confirmed), else "not chosen yet". */
export function understoodKindWords(record: CaseFile | null | undefined): string {
  const slot = record?.claimKind;
  const picked = slot?.state === "answered" && slot.confirmed && typeof slot.value === "string" ? CLAIM_TYPES.find((type) => type.id === slot.value)?.name : undefined;
  return picked ?? KIND_NOT_CHOSEN;
}
