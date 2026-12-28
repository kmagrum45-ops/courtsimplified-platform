/**
 * WHAT THE DRAFTED REASONS' ROUTE READS OF A SAVED CASE (A1b; site owner, 23 Dec 2026), and nothing more: the side, the
 * person's reasons (formContext.ts reasonsOf: the story without site questions or party-detail sentences), the amount the
 * record holds, and the documents paragraph built by code. The route (app/api/case/reasons-draft) reaches the AI client,
 * so it may read no party detail (site owner, 14 Nov 2026, rule 3; test:parties-never-to-ai): the form context, which
 * holds the parties, is read here, in forms/, and only these values go back. Whether the person writes "I" or "we" in the
 * documents paragraph (more than one on their side) is worked out here too, so no count of parties leaves this file.
 *
 * Pure. States no law.
 */
import { readCheckpoint } from "../intakeCheckpoint";
import { knownSideOf } from "../caseFile/caseFile";
import type { EvidenceDocumentIn } from "../evidence/evidenceRecord";
import { formContextOf } from "./formContext";
import { documentsParagraphOf } from "./reasonsDocuments";
import type { DraftInput, ReasonsForm } from "./reasonsDraft";
import { claimedAgainstOf, draftAmountOf } from "./claimReasons";

export type ReasonsDraftCase = {
  side: ReturnType<typeof knownSideOf>;
  reasons: string;
  amount: number | null;
  /** The documents paragraph for these documents (the case's numbered exhibits only; "" when none). */
  documentsParagraph: (documents: readonly EvidenceDocumentIn[]) => string;
  /** The draft saved with the case as last offered (caseFile.ts reasonsDraftOffered), for reasonsDraft.ts offeredDraftFor. */
  offered: unknown;
  /** Form 9A: the code's sentence of what is claimed against the person, put in date order with the draft (reasonsDraft.ts DraftInput). */
  claimed: DraftInput["claimed"];
};

/**
 * The saved case's draft inputs for one form; null when the case holds no Small Claims story (the checkpoint is read for
 * that court only, so another court's case, or a case with no saved story, gives null).
 */
export function reasonsDraftCaseOf(master: unknown, caseId: string, form: ReasonsForm): ReasonsDraftCase | null {
  const saved = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const checkpoint = readCheckpoint(saved.intakeCheckpoint, "small-claims", caseId);
  if (!checkpoint) return null;
  const ctx = formContextOf(checkpoint, saved);
  // The person's own side: the plaintiffs on Form 7A, the defendants on Form 9A.
  const we = (form === "7A" ? ctx.plaintiffs : ctx.defendants).length > 1;
  // Form 9A is drafted and checked against the amount claimed against the person (claimReasons.ts draftAmountOf): live S3
  // (27 Dec 2026) had none, so the check demanded "$3,200" back and refused both drafts.
  const claimed = form === "9A" ? claimedAgainstOf(ctx) : null;
  return { side: knownSideOf(ctx.file), reasons: ctx.reasons, amount: draftAmountOf(ctx, form), documentsParagraph: (documents) => documentsParagraphOf(ctx.file, documents, we), offered: ctx.file.reasonsDraftOffered, claimed: claimed ? { sentence: claimed.paragraph, amount: claimed.amount, said: claimed.said } : null };
}
