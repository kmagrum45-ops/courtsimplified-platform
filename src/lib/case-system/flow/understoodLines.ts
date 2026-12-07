/**
 * WHAT THE UNDERSTOOD STEP SHOWS (site owner, 29 Nov 2026, finding E): the facts of "Here is what we understood", in order,
 * from the record alone, so two readings of the same story show the same lines.
 *
 * The "Kind of claim" line comes first on every read (its words come from the kind's one owner, caseFile.ts claimKindOf;
 * this file's own name lookup had no caller and was deleted in Round 20). The kind is never offered
 * from the story here (the AI's matter title decided it: it showed only when exactly one kind's
 * first word was in the title, and "Unpaid" starts eleven kinds). The person picks it on the Questions page.
 * Pure: no React, no AI. States no law.
 */
import type { CaseFile } from "../caseFile/caseFile";
import { missingFacts } from "../caseFile/missingFacts";

/** The facts the Understood step shows, one per line, in order: "Kind of claim" first, then the story's offers. */
export function understoodLineFacts(record: CaseFile): string[] {
  return ["claimKind", ...missingFacts(record, "reading").map((item) => item.field).filter((field) => field !== "claimKind")];
}
