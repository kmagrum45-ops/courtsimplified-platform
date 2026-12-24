/**
 * STAND-IN: THE DRAFTS PAGE'S OFFERS AND ITS TIMELINE, COPIED FOR THE FREE CHECK (app/cases/[id]/drafts/page.tsx).
 *
 * The page decides inline which drafts it offers (its start buttons, ~:218-247), builds each with its own builders (freshOf
 * and the buttons), and makes its drafts' timeline from the events route's rows and the Communication log (~:115-146). The
 * free check's Drafts view (pages.ts) must build exactly what the page offers, so these are copies of the page's own rules,
 * with the same shared builders. Not moved into a shared module: the page's reads (intakeFacts, originatingDocumentRecorded,
 * respondingDocumentDraft, startingDocumentDraft, intakeData.otherParty) sit on test:case-file-guard's allowed list for the
 * page, a list that may only shrink, so a new site module holding them fails CI (23 Dec 2026). If the page changes what it
 * offers, this copy must change with it: test:drafts-from-record check 17 pins the page's offers to stepDraftsOf.
 */
import { partyNames } from "../../../src/lib/case-system/parties/parties";
import { otherPartyOf } from "../../../src/lib/case-system/caseFile/otherParty";
import { caseFileOfMaster } from "../../../src/lib/case-system/caseFile/caseFileOfMaster";
import { storyWordsOfFile } from "../../../src/lib/case-system/caseFile/caseFile";
import type { CaseDraft, TimelineEntry } from "../../../src/lib/case-system/drafts/caseDrafts";
import { startingDocumentDraft, startingDocumentTitle, type StartingDocumentIntake } from "../../../src/lib/case-system/drafts/startingDocumentDraft";
import { respondingDocumentDraft, respondingDocumentTitle, type RespondingDocumentIntake } from "../../../src/lib/case-system/drafts/respondingDocumentDraft";
import { affidavitOutlineOfRecord, chronologyOfRecord, claimDraftOfRecord, defenceDraftOfRecord, ownClaimDraftOfRecord, stepDraftsOf, witnessListDraftOfRecord, yourStoryOfRecord, type DraftGiven } from "../../../src/lib/case-system/drafts/recordDrafts";
import type { FormContext } from "../../../src/lib/case-system/forms/formMap";
import { COURT_DOCUMENT_DRAFTING_ENABLED } from "../../../src/lib/case-system/policy/courtDocumentDrafting";
import { FORM_COMPLETION_PAUSED } from "../../../src/lib/content-library/phaseScope";
import type { StagePathway } from "../../../src/lib/case-system/stage-map/stageMap";
import { COMMUNICATION_LOG_NAME, communicationTimeline, eventDayOf, sameCommunication, type CommunicationEntry } from "../../../src/lib/case-workspace/communicationLog";
import { originatingDocumentRecorded, respondingDocumentStillDue } from "../../../app/builder/_components/respondingSide";
import type { StoredCaseData } from "../../../app/builder/_components/builderTypes";

export type DraftsOfCase = { courtPath: StagePathway | null; master: Record<string, unknown>; confirmedStage: string | null | undefined; responding: boolean; stepId: string | null | undefined };

/** The page's drafts timeline: the route's rows (newest saved first) and the Communication log, oldest first (page ~:115-146). */
export function draftTimelineOf(events: readonly Record<string, unknown>[], logged: readonly CommunicationEntry[]): TimelineEntry[] {
  const entries: TimelineEntry[] = [];
  const joined = new Set<CommunicationEntry>();
  for (const event of [...events].reverse()) {
    const title = String(event.title ?? "");
    const day = typeof event.occurred_at_normalized === "string" ? eventDayOf({ occurred_at_normalized: event.occurred_at_normalized }) : null;
    const same = logged.find((entry) => !joined.has(entry) && sameCommunication({ day, label: title, fromStory: typeof event.narrative_basis === "string" && event.narrative_basis.trim() !== "" }, entry));
    if (same) joined.add(same);
    const description = typeof event.description === "string" ? event.description : null;
    entries.push({
      date: event.date_certainty === "exact" && typeof event.occurred_at_normalized === "string" ? event.occurred_at_normalized : null,
      when: typeof event.occurred_at_raw === "string" ? event.occurred_at_raw : null,
      title,
      detail: same ? [description, `${COMMUNICATION_LOG_NAME}: ${same.headline}`].filter(Boolean).join(" — ") : description,
      source: "timeline",
      said: typeof event.narrative_basis === "string" && event.narrative_basis.trim() ? event.narrative_basis : null,
    });
  }
  entries.push(...communicationTimeline(logged.filter((entry) => !joined.has(entry))));
  return entries;
}

/** One kind of draft made from the case: the page's freshOf and start buttons. */
function draftOfCase(kind: string, input: DraftsOfCase, ctx: FormContext, given: DraftGiven): CaseDraft | null {
  const { courtPath, master } = input;
  if (kind === "chronology") return chronologyOfRecord(ctx, given);
  if (kind === "your-story") return yourStoryOfRecord(ctx, given);
  if (kind === "affidavit-outline") return affidavitOutlineOfRecord(ctx, given);
  if (kind === "starting-document") return courtPath === "small-claims" ? claimDraftOfRecord(ctx, given) : startingDocumentDraft(courtPath, master.intakeData as StartingDocumentIntake | undefined, given.now, caseFileOfMaster(master, courtPath));
  if (kind === "responding-document" && courtPath === "small-claims") return defenceDraftOfRecord(ctx, given);
  if (kind === "responding-document") {
    const held = caseFileOfMaster(master, courtPath);
    const intake = master.intakeData as RespondingDocumentIntake | undefined;
    return respondingDocumentDraft(courtPath, intake, given.now, { you: partyNames(held.parties.recorded ? held.parties.list : []).you, others: otherPartyOf(held, intake?.otherParty).names }, storyWordsOfFile(held));
  }
  if (kind === "witness-list") return witnessListDraftOfRecord(ctx, given);
  if (kind === "own-claim") return ownClaimDraftOfRecord(ctx, given);
  return null;
}

/** Every draft the page offers (its gates, page ~:218-247), each made from the case. */
export function offeredDraftsOfCase(input: DraftsOfCase, ctx: FormContext, given: DraftGiven): CaseDraft[] {
  const { courtPath, master, confirmedStage, responding, stepId } = input;
  const drafting = COURT_DOCUMENT_DRAFTING_ENABLED && !FORM_COMPLETION_PAUSED;
  const offerStarting = drafting && Boolean(startingDocumentTitle(courtPath)) && !responding && !originatingDocumentRecorded({
    courtPath: courtPath ?? "",
    caseData: (master.intakeData as StoredCaseData | undefined) ?? null,
    intakeFacts: (master.intakeFacts as Record<string, unknown> | undefined) ?? null,
    confirmedStage: confirmedStage ?? null,
  });
  const offerResponding = drafting && Boolean(respondingDocumentTitle(courtPath)) && responding && respondingDocumentStillDue(stepId);
  const stepDrafts = drafting ? stepDraftsOf(ctx, stepId) : [];
  const kinds = ["chronology", "your-story", "affidavit-outline", ...(offerStarting ? ["starting-document"] : []), ...(offerResponding ? ["responding-document"] : []), ...stepDrafts.map((step) => step.kind)];
  return kinds.map((kind) => draftOfCase(kind, input, ctx, given)).filter((draft): draft is CaseDraft => Boolean(draft));
}
