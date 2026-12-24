"use client";

/**
 * Drafts: the user's own working documents for this case, saved on the case.
 *
 * Each draft starts from something the user already gave us — their timeline,
 * their story, their intake answers — or from nothing, and is theirs to edit.
 * Nothing here is written by a model and nothing here judges the case. The
 * optional spelling check (TidyWordingReview) only offers fixes the user
 * accepts one by one.
 *
 * Replaced /document-workspace and /ai-drafting-assistant on 2026-10-04. Those
 * kept a single draft in this browser only, generated mostly boilerplate from
 * an evidence store nothing fills, and offered regex "rewrites" that changed
 * meaning ("I think" became "The available information suggests").
 */

import { formatMomentForPerson } from "@/src/lib/case-system/dates";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { partyNames } from "@/src/lib/case-system/parties/parties";
import { otherPartyOf } from "@/src/lib/case-system/caseFile/otherParty";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { storyWordsOfFile } from "@/src/lib/case-system/caseFile/caseFile";

import TidyWordingReview from "../../../builder/_components/TidyWordingReview";
import ScopePreviewNotice from "../../../builder/_components/ScopePreviewNotice";
import {
  DRAFT_KIND_LABELS,
  blankDraft,
  draftAsPlainText,
  draftAsWordHtml,
  importLegacyWorkspaceDocument,
  newId,
  readCaseDrafts,
  type CaseDraft,
  type IntakeStory,
  type TimelineEntry,
} from "@/src/lib/case-system/drafts/caseDrafts";
import { startingDocumentDraft, startingDocumentTitle, type StartingDocumentIntake } from "@/src/lib/case-system/drafts/startingDocumentDraft";
import { affidavitOutlineOfRecord, chronologyOfRecord, claimDraftOfRecord, defenceDraftOfRecord, draftEntries, ownClaimDraftOfRecord, stepDraftsOf, witnessListDraftOfRecord, yourStoryOfRecord } from "@/src/lib/case-system/drafts/recordDrafts";
import type { EvidenceDocumentIn } from "@/src/lib/case-system/evidence/evidenceRecord";
import { formContextOf } from "@/src/lib/case-system/forms/formContext";
import { readCheckpoint } from "@/src/lib/case-system/intakeCheckpoint";
import { respondingDocumentDraft, respondingDocumentTitle, type RespondingDocumentIntake } from "@/src/lib/case-system/drafts/respondingDocumentDraft";
import { COURT_DOCUMENT_DRAFTING_ENABLED } from "@/src/lib/case-system/policy/courtDocumentDrafting";
import { FORM_COMPLETION_PAUSED } from "@/src/lib/content-library/phaseScope";
import { originatingDocumentRecorded, respondingDocumentStillDue } from "../../../builder/_components/respondingSide";
import type { StoredCaseData } from "../../../builder/_components/builderTypes";
import { caseRouteWrite } from "../../../builder/_components/positionSave";
import { authHeaders, useCaseHome } from "../../_components/CaseHomeContext";
import { WorkingButton } from "@/app/_components/Working";
import { DRAFT_UPDATE_WORDS, draftChanges, draftToShow, draftUpdateOf, madeFromOf, updateChangesSomething, withMadePrints, type DraftChange, type DraftUpdate } from "@/src/lib/case-system/drafts/draftFreshness";
import { COMMUNICATION_LOG_NAME, communicationTimeline, eventDayOf, sameCommunication, type CommunicationEntry } from "@/src/lib/case-workspace/communicationLog";

type SaveState = "idle" | "saving" | "saved" | "failed";

/** The key the old browser-only drafting page used (workflowCaseLoader, removed 2026-10-04). */
const legacyKey = (caseId: string) => `courtSimplifiedWorkspaceDocument:case:${caseId}`;

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const fileName = (title: string) => (title.trim() || "draft").replace(/[^\w\- ]+/g, "").replace(/\s+/g, "-").slice(0, 80) || "draft";

export default function CaseDraftsSection() {
  const { caseRecord, reload, responding, courtPath, position, stepId } = useCaseHome();
  const caseId = caseRecord.id;
  const master = (caseRecord.master_result ?? {}) as Record<string, unknown>;

  const [drafts, setDrafts] = useState<CaseDraft[]>(() => readCaseDrafts(master));
  const [openId, setOpenId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [savedAt, setSavedAt] = useState<string>("");
  const [savingLegacy, setSavingLegacy] = useState(false);
  const [message, setMessage] = useState("");
  const [timeline, setTimeline] = useState<TimelineEntry[] | null>(null);
  // The case's saved documents, for the one evidence record the drafts list (evidenceRecord.ts; A1).
  const [evidenceDocuments, setEvidenceDocuments] = useState<EvidenceDocumentIn[]>([]);
  const [legacy, setLegacy] = useState<CaseDraft | null>(null);
  const pending = useRef<CaseDraft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = useMemo(() => drafts.find((draft) => draft.id === openId) ?? null, [drafts, openId]);

  // ?open=<id> from the builder's "create draft" buttons.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("open");
    if (requested && drafts.some((draft) => draft.id === requested)) setOpenId(requested);
    try {
      const raw = localStorage.getItem(legacyKey(caseId));
      if (raw) setLegacy(importLegacyWorkspaceDocument(JSON.parse(raw), new Date()));
    } catch {
      setLegacy(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The user's own record, for the chronology and affidavit starting points.
  useEffect(() => {
    void (async () => {
      const headers = await authHeaders();
      if (!headers) return setTimeline([]);
      const [events, documents, communications] = await Promise.all([
        fetch(`/api/cases/events?caseId=${encodeURIComponent(caseId)}`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=documents`, { headers })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=communications`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      const entries: TimelineEntry[] = [];
      const logged = (communications?.entries ?? []) as CommunicationEntry[];
      // A log entry that is the same thing as a story event on the same day is one line, the event's, naming the log too
      // (communicationLog.ts sameCommunication; round of 18 Dec 2026, E5).
      const joined = new Set<CommunicationEntry>();
      // Oldest first (the route lists the newest first), so two things on one day keep the order they were recorded in: the
      // story's own order for events added from page 2 (C4; the first live run listed T1's tow before the transmission failure).
      for (const event of [...((events?.events ?? []) as Array<Record<string, unknown>>)].reverse()) {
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
          // The story's own sentence a confirmed event was read from, in the person's own (first-person) words: the
          // affidavit outline's statement (A2, owner's round of 18 Dec 2026; caseDrafts.ts affidavitStatement).
          said: typeof event.narrative_basis === "string" && event.narrative_basis.trim() ? event.narrative_basis : null,
        });
      }
      // The documents reach the drafts only through the one evidence record (recordDrafts.ts draftEntries; round of 15 Dec
      // 2026, A2: this page named them by file name, "Exhibit 1: A2-online-ad.pdf").
      // And every Communication log entry, through its one owner (communicationLog.ts communicationTimeline; site owner,
      // 15 Dec 2026, C4).
      entries.push(...communicationTimeline(logged.filter((entry) => !joined.has(entry))));
      setTimeline(entries);
      // A document's date is in the record only once the person confirmed it (the organisation route's dateConfirmedByUser):
      // the drafts list its confirmed details, never a date the site read and they have not checked.
      const dated = (documents?.dated ?? []) as (EvidenceDocumentIn & { dateConfirmedByUser?: boolean })[];
      setEvidenceDocuments([...dated.map(({ dateConfirmedByUser, ...doc }) => (dateConfirmedByUser ? doc : { ...doc, date: null, dateRangeEnd: null })), ...((documents?.dateNeeded ?? []) as EvidenceDocumentIn[])]);
    })();
  }, [caseId]);

  const persist = useCallback(
    async (draft: CaseDraft): Promise<boolean> => {
      setSaveState("saving");
      const headers = await authHeaders();
      const response = headers
        ? // In the case's one write queue: the route rewrites the case's row (positionSave.ts).
          await caseRouteWrite(caseId, "/api/cases/drafts", { method: "POST", headers, body: JSON.stringify({ caseId, draft }) })
        : null;
      if (!response?.ok) {
        const body = response ? await response.json().catch(() => ({})) : {};
        setSaveState("failed");
        setMessage(typeof body.error === "string" ? body.error : "Not saved. Check your connection and try again.");
        return false;
      }
      setSaveState("saved");
      setSavedAt(new Date().toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }));
      setMessage("");
      return true;
    },
    [caseId],
  );

  /** Edits apply at once on screen and are saved a moment after typing stops. */
  function change(edit: CaseDraft) {
    // The person changed it: their words are kept from now on (a later change to the case is said, never rewritten).
    const next: CaseDraft = { ...edit, edited: true };
    setDrafts((current) => current.map((draft) => (draft.id === next.id ? next : draft)));
    pending.current = next;
    setSaveState("idle");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (pending.current) void persist(pending.current);
      pending.current = null;
    }, 1200);
  }

  async function flush() {
    if (timer.current) clearTimeout(timer.current);
    if (pending.current) {
      const draft = pending.current;
      pending.current = null;
      await persist(draft);
    }
  }

  async function create(fresh: CaseDraft) {
    // One Chronology per case (site owner, BIG TEST 1, Part 2, item 6): starting one when the case has one opens it, where
    // "Update this draft" brings in what is new.
    const chronology = fresh.kind === "chronology" ? drafts.find((existing) => existing.kind === "chronology") : undefined;
    if (chronology) {
      setOpenId(chronology.id);
      return;
    }
    // Made from the case: it keeps what the case said, so a later change is said on it (draftFreshness.ts; Chrome pass 2
    // on #550, C.5), and each part keeps what it was made with, so an update keeps the person's changes (item 6). A blank
    // or imported draft is not made from the case.
    const draft = fresh.kind === "blank" || fresh.kind === "imported" ? fresh : { ...fresh, sections: withMadePrints(fresh.sections), madeFrom: madeFromOf(caseFileOfMaster(master, courtPath)), edited: false };
    if (await persist(draft)) {
      setDrafts((current) => [draft, ...current.filter((existing) => existing.id !== draft.id)]);
      setOpenId(draft.id);
      void reload();
    }
  }

  async function remove(draft: CaseDraft) {
    if (!window.confirm(`Delete "${draft.title || "Untitled draft"}"? This cannot be undone.`)) return;
    const headers = await authHeaders();
    const response = headers
      ? await caseRouteWrite(caseId, "/api/cases/drafts", { method: "DELETE", headers, body: JSON.stringify({ caseId, draftId: draft.id }) })
      : null;
    if (!response?.ok) {
      setMessage("That draft could not be deleted. Please try again.");
      return;
    }
    setDrafts((current) => current.filter((existing) => existing.id !== draft.id));
    setOpenId(null);
    void reload();
  }

  const intake = (master.intakeData ?? {}) as IntakeStory;
  // Above its first use: an open draft is rebuilt from the case while it is drawn (freshOf, below), before the early return
  // for an open draft. Declared after that return, it was read before it existed, and every draft crashed on open and on
  // create ("Cannot access 'ep' before initialization"; owner's Chrome tests, 10 Dec 2026, round 0.1).
  const now = () => new Date();
  // The parties and facts every draft reads, from the case record (site owner, 14 Nov 2026, rule 7; recordDrafts.ts).
  const recordCtx = formContextOf(courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? readCheckpoint(master.intakeCheckpoint, courtPath, caseId) : null, master);
  const recordGiven = (entries: TimelineEntry[]) => ({ timeline: entries, intake: intake as Record<string, unknown>, now: now(), documents: evidenceDocuments });
  // The count is the list the Chronology is made from (recordDrafts.ts draftEntries), so it is what the draft shows (A2).
  const entryCount = draftEntries(recordCtx, recordGiven(timeline ?? [])).length;

  // The document that starts a case, offered only where the builder offers it:
  // drafting in scope, not paused, not already filed, and not to the side
  // responding to a case someone else started.
  const startingTitle = startingDocumentTitle(courtPath);
  const offerStartingDocument =
    COURT_DOCUMENT_DRAFTING_ENABLED &&
    !FORM_COMPLETION_PAUSED &&
    Boolean(startingTitle) &&
    !responding &&
    !originatingDocumentRecorded({
      courtPath: courtPath ?? "",
      caseData: (master.intakeData as StoredCaseData | undefined) ?? null,
      intakeFacts: (master.intakeFacts as Record<string, unknown> | undefined) ?? null,
      confirmedStage: position.confirmedStage,
    });

  // The document that RESPONDS to a case, offered to the side responding
  // (respondingDocumentDraft.ts), under the same drafting gates.
  const respondingTitle = respondingDocumentTitle(courtPath);
  const offerRespondingDocument =
    COURT_DOCUMENT_DRAFTING_ENABLED &&
    !FORM_COMPLETION_PAUSED &&
    Boolean(respondingTitle) &&
    responding &&
    // Not past the defence (noted in default, a judgment, a defence filed).
    respondingDocumentStillDue(stepId);

  // The court-form drafts the person's step and side offer (recordDrafts.ts stepDraftsOf; round of 15 Dec 2026, A3), under
  // the same drafting gates.
  const stepDrafts = COURT_DOCUMENT_DRAFTING_ENABLED && !FORM_COMPLETION_PAUSED ? stepDraftsOf(recordCtx, stepId) : [];

  const fileNow = caseFileOfMaster(master, courtPath);
  /** The same kind of draft made from the case as it is now: the builders the "start" buttons below use. */
  const freshOf = (draft: CaseDraft): CaseDraft | null => {
    const given = recordGiven(timeline ?? []);
    if (draft.kind === "chronology") return chronologyOfRecord(recordCtx, given);
    if (draft.kind === "your-story") return yourStoryOfRecord(recordCtx, given);
    if (draft.kind === "affidavit-outline") return affidavitOutlineOfRecord(recordCtx, given);
    if (draft.kind === "starting-document") return courtPath === "small-claims" ? claimDraftOfRecord(recordCtx, given) : startingDocumentDraft(courtPath, master.intakeData as StartingDocumentIntake | undefined, new Date(), fileNow);
    if (draft.kind === "responding-document") return courtPath === "small-claims" ? defenceDraftOfRecord(recordCtx, given) : respondingDocumentDraft(courtPath, master.intakeData as RespondingDocumentIntake | undefined, new Date(), { you: partyNames(fileNow.parties.recorded ? fileNow.parties.list : []).you, others: otherPartyOf(fileNow, (master.intakeData as RespondingDocumentIntake | undefined)?.otherParty).names }, storyWordsOfFile(fileNow));
    if (draft.kind === "witness-list") return witnessListDraftOfRecord(recordCtx, given);
    if (draft.kind === "own-claim") return ownClaimDraftOfRecord(recordCtx, given);
    return null;
  };
  /**
   * A draft as shown: one the person has not changed is built from the case as it is now (site owner, 19 Nov 2026; Chrome
   * pass 3 on #550, CA-4: a Form 7A draft made before the amount changed still said $5,468.45). Shown, never saved by
   * opening it (opening writes nothing); their first edit saves it. One they changed keeps their words.
   */
  const shownDraft = (draft: CaseDraft): CaseDraft => draftToShow(draft, fileNow, freshOf);
  /** What "Update this draft" would do to this draft (draftFreshness.ts draftUpdateOf), or null for a draft not made from the case. */
  const updateOf = (draft: CaseDraft): DraftUpdate | null => {
    const fresh = freshOf(draft);
    return fresh ? draftUpdateOf(shownDraft(draft), fresh) : null;
  };
  /** Out of date: a fact it was made with changed, or the case has new documents, dates or answers for it. */
  const outOfDate = (draft: CaseDraft): DraftChange[] | null => {
    const changes = draftChanges(shownDraft(draft).madeFrom, fileNow);
    const update = updateOf(draft);
    return changes.length || (update && updateChangesSomething(update)) ? changes : null;
  };
  /**
   * "Update this draft" (site owner, BIG TEST 1, Part 2, item 6): the person's own press. Their changes and checked parts are
   * kept, the case's new items added, and what changed is shown (lastUpdate).
   */
  const [lastUpdate, setLastUpdate] = useState<{ draftId: string; update: DraftUpdate } | null>(null);
  const updateFromCase = (draft: CaseDraft) => {
    const update = updateOf(draft);
    if (!update) return;
    const next: CaseDraft = { ...draft, sections: update.sections as CaseDraft["sections"], madeFrom: madeFromOf(fileNow) };
    setDrafts((current) => current.map((existing) => (existing.id === next.id ? next : existing)));
    setLastUpdate({ draftId: draft.id, update });
    void persist(next);
  };

  if (open) {
    return (
      <DraftEditor
        draft={shownDraft(open)}
        changes={outOfDate(open)}
        onUpdate={freshOf(open) ? () => updateFromCase(open) : undefined}
        lastUpdate={lastUpdate?.draftId === open.id ? lastUpdate.update : null}
        saveState={saveState}
        savedAt={savedAt}
        message={message}
        onChange={change}
        onBack={async () => {
          await flush();
          setOpenId(null);
          void reload();
        }}
        onDelete={() => void remove(open)}
        onRetry={() => void persist(open)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {message ? <p role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">{message}</p> : null}

      {legacy ? (
        <section className="rounded-3xl border border-[#d8e6df] bg-[#f8fcfa] p-5">
          <p className="font-semibold text-[#10231f]">A draft from the old drafting page is saved in this browser</p>
          <p className="mt-1 text-sm text-[#4f685f]">
            &ldquo;{legacy.title}&rdquo; was kept only on this device. Save it to your case so you can open it anywhere.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <WorkingButton
              working={savingLegacy}
              workingLabel="Saving it to your case…"
              onClick={async () => {
                // Once: a second press while it saves would save it twice (fresh review, 28 Oct).
                setSavingLegacy(true);
                try {
                  await create(legacy);
                } finally {
                  setSavingLegacy(false);
                }
                try {
                  localStorage.removeItem(legacyKey(caseId));
                } catch {
                  // Saved to the case either way.
                }
                setLegacy(null);
              }}
              className="rounded-xl bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70"
            >
              Save it to this case
            </WorkingButton>
            <button type="button" onClick={() => setLegacy(null)} className="rounded-xl border border-[#d8e6df] bg-white px-4 py-2 text-sm font-semibold text-[#24463d]">
              Not now
            </button>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="start-draft-heading" className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
        <h2 id="start-draft-heading" className="text-xl font-bold text-[#10231f]">Start a draft</h2>
        <p className="mt-1 text-sm text-[#4f685f]">
          Each one starts from what you have already told us, laid out under plain headings for you to edit. It is saved to
          your case, and you can download it for Word.
        </p>
        {offerStartingDocument || offerRespondingDocument || stepDrafts.length ? (
          <div className="mt-3">
            <ScopePreviewNotice scope="formCompletion" />
          </div>
        ) : null}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <StartOption
            title="Chronology"
            description={
              timeline === null
                ? "What happened, in date order, from your timeline and dated documents."
                : `What happened, in date order: ${entryCount} item${entryCount === 1 ? "" : "s"} from your timeline and dated documents.`
            }
            onClick={() => void create(chronologyOfRecord(recordCtx, recordGiven(timeline ?? [])))}
            disabled={timeline === null}
          />
          <StartOption
            title="Your story"
            description="What happened and what you want, in the words you used when you told us."
            onClick={() => void create(yourStoryOfRecord(recordCtx, recordGiven(timeline ?? [])))}
          />
          <StartOption
            title="Affidavit outline"
            description="Numbered statements, one per thing that happened, for you to rewrite in your own words."
            onClick={() => void create(affidavitOutlineOfRecord(recordCtx, recordGiven(timeline ?? [])))}
            disabled={timeline === null}
          />
          {offerStartingDocument && startingTitle ? (
            <StartOption
              title={startingTitle.replace(/^Draft /, "")}
              description="The document that starts your case, laid out from your answers, to compare with the official form."
              onClick={() => {
                // Small Claims: from the case record (rule 7); civil and Family still from the saved intake.
                const draft = courtPath === "small-claims" ? claimDraftOfRecord(recordCtx, recordGiven(timeline ?? [])) : startingDocumentDraft(courtPath, master.intakeData as StartingDocumentIntake | undefined, now(), caseFileOfMaster(master, courtPath));
                if (draft) void create(draft);
              }}
            />
          ) : null}
          {offerRespondingDocument && respondingTitle ? (
            <StartOption
              title={respondingTitle.replace(/^Draft /, "")}
              description="Your response to the case, laid out from your answers, to compare with the official form."
              onClick={() => {
                const held = caseFileOfMaster(master, courtPath);
                // Small Claims: from the case record, as the claim draft is; civil and Family still from the saved intake.
                const draft = courtPath === "small-claims" ? defenceDraftOfRecord(recordCtx, recordGiven(timeline ?? [])) : respondingDocumentDraft(courtPath, master.intakeData as RespondingDocumentIntake | undefined, now(), { you: partyNames(held.parties.recorded ? held.parties.list : []).you, others: otherPartyOf(held, (master.intakeData as RespondingDocumentIntake | undefined)?.otherParty).names }, storyWordsOfFile(held));
                if (draft) void create(draft);
              }}
            />
          ) : null}
          {stepDrafts.map((step) => (
            <StartOption
              key={step.kind}
              title={step.title}
              description={step.description}
              onClick={() => void create(step.build(recordCtx, recordGiven(timeline ?? [])))}
            />
          ))}
          <StartOption title="Blank draft" description="Start from an empty page." onClick={() => void create(blankDraft(now()))} />
        </div>
      </section>

      <section aria-labelledby="your-drafts-heading">
        <h2 id="your-drafts-heading" className="text-xl font-bold text-[#10231f]">Your drafts</h2>
        {drafts.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-[#d8e6df] bg-white p-4 text-sm text-[#4f685f]">No drafts yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {drafts.map((draft) => {
              const checked = draft.sections.filter((part) => part.reviewed).length;
              return (
                <li key={draft.id}>
                  <button
                    type="button"
                    data-testid="case-draft"
                    onClick={() => setOpenId(draft.id)}
                    className="block w-full rounded-3xl border border-[#d8e6df] bg-white p-5 text-left transition hover:border-[#2f7d67]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">{DRAFT_KIND_LABELS[draft.kind]}</p>
                    <p className="mt-1 font-bold text-[#10231f]">{draft.title || "Untitled draft"}</p>
                    <p className="mt-2 text-xs text-[#4f685f]">
                      Updated {formatMomentForPerson(draft.updatedAt)} · {checked} of {draft.sections.length} part
                      {draft.sections.length === 1 ? "" : "s"} checked by you
                    </p>
                    <DraftOutOfDate compact changes={outOfDate(draft)} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function StartOption({
  title,
  description,
  onClick,
  disabled = false,
}: {
  title: string;
  description: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      data-testid="draft-start"
      disabled={disabled}
      onClick={onClick}
      className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] p-4 text-left transition hover:border-[#2f7d67] disabled:opacity-60"
    >
      <p className="font-semibold text-[#10231f]">{title}</p>
      <p className="mt-1 text-sm text-[#4f685f]">{description}</p>
    </button>
  );
}

/**
 * The case changed since the draft was made (site owner, BIG TEST 1, Part 2, item 6, 19 Dec 2026: "Your case has changed
 * since this draft was made (new documents, dates or answers)." with "Update this draft"; before, Chrome pass 2 on #550,
 * C.5 and pass 3, CA-4): the owner's sentence, each fact the draft was made with that the case now says differently, with
 * both, and the update button. null: nothing changed. Words by id (DRAFT_UPDATE_WORDS).
 */
function DraftOutOfDate({ changes, compact = false, onUpdate }: { changes: DraftChange[] | null; compact?: boolean; onUpdate?: () => void }) {
  if (!changes) return null;
  if (compact) return <p data-testid="draft-out-of-date" className="mt-2 text-xs font-semibold text-[#8a4b12]">{DRAFT_UPDATE_WORDS.changed}</p>;
  return (
    <div data-testid="draft-out-of-date" role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <p className="font-semibold">{DRAFT_UPDATE_WORDS.changed}</p>
      <ul className="mt-2 list-disc pl-5">
        {changes.map((change) => (
          <li key={change.fact} data-testid="draft-out-of-date-fact" data-fact={change.fact}>
            {change.label}: {change.fact === "story" ? "changed" : change.now ? <>now &ldquo;{change.now}&rdquo;</> : "now removed or not known"}
            {change.then ? <>; this draft was made with &ldquo;{change.then}&rdquo;</> : null}
          </li>
        ))}
      </ul>
      {onUpdate ? <button type="button" data-testid="draft-update-from-case" onClick={onUpdate} className="mt-2 rounded-xl border border-amber-400 bg-white px-3 py-1 font-semibold text-amber-950">{DRAFT_UPDATE_WORDS.update}</button> : null}
    </div>
  );
}

/** What the update changed (item 6: "shows what changed"), each list by its name; nothing listed when nothing changed. */
function DraftUpdated({ update }: { update: DraftUpdate }) {
  const lists = ([["added", update.added], ["linesAdded", update.linesAdded], ["refreshed", update.refreshed], ["removed", update.removed], ["kept", update.kept]] as const).filter(([, names]) => names.length);
  return (
    <div data-testid="draft-updated" role="status" className="rounded-2xl border border-[#cfe3da] bg-[#f1f8f6] p-4 text-sm text-[#10231f]">
      <p className="font-semibold">{updateChangesSomething(update) ? DRAFT_UPDATE_WORDS.updated : DRAFT_UPDATE_WORDS.nothing}</p>
      {lists.map(([key, names]) => (
        <div key={key} className="mt-2" data-testid={`draft-updated-${key}`}>
          <p className="font-semibold">{DRAFT_UPDATE_WORDS[key]}</p>
          <ul className="list-disc pl-5">{names.map((name, n) => <li key={n}>{name}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

function DraftEditor({
  draft,
  changes,
  saveState,
  savedAt,
  message,
  onChange,
  onBack,
  onDelete,
  onRetry,
  onUpdate,
  lastUpdate,
}: {
  draft: CaseDraft;
  changes: DraftChange[] | null;
  /** "Update this draft" (absent for a draft not made from the case). */
  onUpdate?: () => void;
  /** What the last update of this draft changed, shown after the press. */
  lastUpdate: DraftUpdate | null;
  saveState: SaveState;
  savedAt: string;
  message: string;
  onChange: (draft: CaseDraft) => void;
  onBack: () => void;
  onDelete: () => void;
  onRetry: () => void;
}) {
  const setSection = (index: number, patch: Partial<CaseDraft["sections"][number]>) =>
    onChange({ ...draft, sections: draft.sections.map((part, i) => (i === index ? { ...part, ...patch } : part)) });
  const move = (index: number, by: number) => {
    const target = index + by;
    if (target < 0 || target >= draft.sections.length) return;
    const sections = [...draft.sections];
    [sections[index], sections[target]] = [sections[target], sections[index]];
    onChange({ ...draft, sections });
  };

  return (
    <div className="space-y-5" data-testid="draft-editor">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="text-sm font-semibold text-[#2f7d67] underline">
          ← All drafts
        </button>
        <p className="text-sm text-[#4f685f]" aria-live="polite">
          {saveState === "saving" ? "Saving…" : saveState === "saved" ? `Saved to your case${savedAt ? ` at ${savedAt}` : ""}` : saveState === "failed" ? "" : "Changes save automatically"}
        </p>
      </div>

      <DraftOutOfDate changes={changes} onUpdate={onUpdate} />
      {lastUpdate ? <DraftUpdated update={lastUpdate} /> : null}

      {saveState === "failed" ? (
        <p role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          {message || "Not saved."}{" "}
          <button type="button" onClick={onRetry} className="font-semibold underline">
            Try again
          </button>
        </p>
      ) : null}

      <section className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">{DRAFT_KIND_LABELS[draft.kind]}</span>
          <input
            aria-label="Draft title"
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
            className="mt-1 w-full rounded-xl border border-transparent px-2 py-1 text-2xl font-bold text-[#10231f] hover:border-[#d8e6df] focus:border-[#2f7d67] focus:outline-none"
          />
        </label>

        <ol className="mt-5 space-y-5">
          {draft.sections.map((part, index) => (
            <li key={part.id} className="rounded-2xl border border-[#e3efe9] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  aria-label={`Heading for part ${index + 1}`}
                  placeholder="Heading (optional)"
                  value={part.heading}
                  onChange={(event) => setSection(index, { heading: event.target.value })}
                  className="min-w-0 flex-1 rounded-xl border border-[#d8e6df] px-3 py-2 font-semibold"
                />
                <button type="button" aria-label="Move up" onClick={() => move(index, -1)} disabled={index === 0} className="rounded-lg border border-[#d8e6df] px-2 py-1 text-sm disabled:opacity-40">↑</button>
                <button type="button" aria-label="Move down" onClick={() => move(index, 1)} disabled={index === draft.sections.length - 1} className="rounded-lg border border-[#d8e6df] px-2 py-1 text-sm disabled:opacity-40">↓</button>
                <button
                  type="button"
                  aria-label="Remove this part"
                  onClick={() => {
                    if (part.text.trim() && !window.confirm("Remove this part and its text?")) return;
                    onChange({ ...draft, sections: draft.sections.filter((_, i) => i !== index) });
                  }}
                  className="rounded-lg border border-[#d8e6df] px-2 py-1 text-sm"
                >
                  Remove
                </button>
              </div>
              <textarea
                aria-label={`Text for part ${index + 1}`}
                value={part.text}
                rows={Math.min(24, Math.max(4, part.text.split("\n").length + 1))}
                onChange={(event) => setSection(index, { text: event.target.value })}
                className="mt-3 w-full rounded-xl border border-[#d8e6df] px-3 py-2 leading-7"
              />
              <label className="mt-2 inline-flex items-center gap-2 text-sm text-[#24463d]">
                <input type="checkbox" checked={part.reviewed} onChange={(event) => setSection(index, { reviewed: event.target.checked })} />
                I have checked this part
              </label>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={() => onChange({ ...draft, sections: [...draft.sections, { id: newId("part"), heading: "", text: "", reviewed: false }] })}
          className="mt-4 rounded-xl border border-[#2f7d67] px-4 py-2 text-sm font-semibold text-[#2f7d67]"
        >
          Add a part
        </button>
      </section>

      <TidyWordingReview
        fields={draft.sections.map((part, index) => ({
          key: part.id,
          label: part.heading || `Part ${index + 1}`,
          value: part.text,
          setValue: (next: string) => setSection(index, { text: next }),
        }))}
      />

      <section className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => download(`${fileName(draft.title)}.doc`, draftAsWordHtml(draft), "application/msword")}
          className="rounded-xl bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white"
        >
          Download for Word
        </button>
        <button
          type="button"
          onClick={() => download(`${fileName(draft.title)}.txt`, draftAsPlainText(draft), "text/plain;charset=utf-8")}
          className="rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]"
        >
          Download as text
        </button>
        <button
          type="button"
          onClick={() => {
            const printWindow = window.open("", "_blank");
            if (!printWindow) return;
            printWindow.document.write(draftAsWordHtml(draft));
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
          }}
          className="rounded-xl border border-[#d8e6df] bg-white px-4 py-2 text-sm font-semibold text-[#24463d]"
        >
          Print
        </button>
        <button type="button" onClick={onDelete} className="ml-auto rounded-xl border border-[#e6c9c9] bg-white px-4 py-2 text-sm font-semibold text-[#7c2d2d]">
          Delete draft
        </button>
      </section>
    </div>
  );
}
