"use client";

/**
 * The case workspace: where a litigant keeps their documents and turns them into
 * court-ready material.
 *
 * Moved from app/case-workspace/[caseId]/page.tsx on 2026-10-04. It renders
 * inside the case page now: the Documents section shows its documents,
 * communication log and exhibit book, and the Timeline section its chronology
 * and deadlines. Before the move only the builder's upload card linked here.
 *
 * *** THE ONE SENTENCE THIS SCREEN EXISTS TO HONOUR ***
 *
 * "Suggestions describe what a document is. They never say whether it helps your case."
 *
 * It is printed in the detail panel, beside every suggestion, and it is the whole
 * boundary of this feature. CLAUDE.md §3 forbids grading a case; §4 makes every
 * suggestion something the user confirms. So the panel can offer "this looks like an
 * invoice dated 3 March for $4,200" and can never offer "this is your strongest
 * document" — and the line tells the reader which of those to expect, before they
 * read the first suggestion.
 *
 * *** WHERE SUGGESTIONS COME FROM TODAY, WHICH IS NOT A MODEL ***
 *
 * No model runs here. Model analysis of a document is a separate route behind the
 * documentAnalysis switch (policy/switches.ts). Every suggestion shown here is read from the document's own text by
 * `findDates` — local parsing, no network. The panel says so, because "AI suggestion"
 * on a screen that does no AI would be a lie, and the label is the only thing telling
 * the user how much to trust it.
 *
 * *** WHY THE TABLE HAS A "DATE NEEDED" GROUP RATHER THAN NULLS AT THE BOTTOM ***
 *
 * A document with no confirmed date is not late in the chronology; it is absent from it.
 * Sorting it to the end of a date-ordered table says it happened last. A named group
 * says what is true and what to do about it.
 *
 * Accessibility is built in rather than retrofitted: a real <nav>, a real <table> with
 * scoped headers and a caption, the detail panel as an aria-labelled region, and every
 * control reachable and labelled. AODA review is Slice 4; the cheap part is done now.
 */

import { READING_POLL, readChip, readNote, readingStateOf, stillReading, waitsForBrowserReading } from "@/src/lib/case-workspace/readStatus";
import { DocumentReadingNote } from "@/app/_components/DocumentReadingNote";
import { notReadYet, readUpload, storedFileOf } from "@/src/lib/case-workspace/readUpload";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { supabase } from "../../../src/lib/supabase/client";
import { VerifiedServingPanel } from "../../../src/components/case-workspace/VerifiedServingPanel";
import { DOCUMENT_TYPES } from "../../../src/lib/case-workspace/documentTypes";
import { DOCUMENT_DATE_END_LABEL } from "../../../src/lib/case-workspace/documentDate";
import { COMMUNICATION_ADD_WORDS, COMMUNICATION_LOG_NAME, COMMUNICATION_METHODS, MAX_COMMUNICATION_PARTY, MAX_COMMUNICATION_SUMMARY } from "../../../src/lib/case-workspace/communicationLog";
import { todayInOntario, type DatePrecision, formatForPerson } from "../../../src/lib/case-system/dates";
import { EXHIBIT_NUMBERING_WORDS, exhibitLabel, placeDocumentAt, renumberWarning } from "../../../src/lib/case-workspace/exhibitNumbering";
import { DETAIL_EDIT_WORDS, SUGGESTION_WORDS, suggestedNotes } from "../../../src/lib/case-workspace/documentSuggestions";
import { amountNumber } from "../../../src/lib/case-system/format/dollarFigures";
import { formatRecordedAmount } from "../../../src/lib/case-system/format/recordedAmount";
import { COURT_DECISION_TYPE, type DecisionDetails } from "../../../src/lib/case-workspace/courtDecision";
import type { TimelineStanding } from "../../../src/lib/case-workspace/timeline";
import CourtDecisionPanel, { DecisionAttribution } from "./CourtDecisionPanel";
import { FILE_DOWNLOAD_FAILED, FILE_OPEN_FAILED, fetchFileWithRetry, fileNameFromUrl, saveFile } from "@/src/lib/case-workspace/fileFetch";
import { EXHIBIT_BOOK_INDEX_HEADER, EXHIBIT_BOOK_PAGES_HEADER, EXHIBIT_BOOK_WORDS, exhibitBookPagesOf } from "@/src/lib/case-workspace/exhibitBookWords";
import { WorkingButton, WorkingNote } from "@/app/_components/Working";
import { saveOpenEditsBeforeConfirm } from "../../_components/openEdits";
import IfRightDeadlineLine from "@/app/_components/IfRightDeadline";
import CountedFromLine from "@/app/_components/CountedFrom";
import type { CountedFrom } from "@/src/lib/case-system/caseFile/countedFrom";
import type { IfRightDeadline } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { togetherHref } from "@/src/lib/case-system/flow/pageAddress";
import { CaseHomeContext } from "./CaseHomeContext";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { linkedNow, scResults } from "@/src/lib/case-system/results/scResults";
import { linksForDocument } from "@/src/lib/case-system/evidence/documentLinks";
import { documentName, documentNameOf } from "@/src/lib/case-system/evidence/evidenceRecord";
import { DOCUMENT_LINKS, RESULTS_ELEMENT_LINK_CANCEL, RESULTS_ELEMENT_LINK_SAVE } from "@/src/lib/case-system/copy/flowCopy";

// ---------------------------------------------------------------------------
// The left nav. Order follows the work: gather, order, produce.
// ---------------------------------------------------------------------------

const SECTIONS = [
  { id: "documents", label: "Documents & evidence" },
  { id: "communications", label: COMMUNICATION_LOG_NAME },
  { id: "exhibit-book", label: "Exhibit book" },
  { id: "timeline", label: "From your documents" },
  { id: "deadlines", label: "Deadlines" },
] as const;

// "Case overview" (a duplicate of Documents) and "Stage checklist" (a
// placeholder) were dropped when this moved into the case page, which has its
// own overview with the stage and the next step.
export type SectionId = (typeof SECTIONS)[number]["id"];

type Ambiguity = { raw: string; dayFirst: string; monthFirst: string };

type DocumentView = {
  id: string;
  exhibitNumber: number | null;
  exhibitSuffix: string | null;
  originalName: string;
  label: string | null;
  /** Its one name among the case's documents (evidenceRecord.ts documentNamesOf: unique, "Needs a name"), from the route. */
  name?: string;
  type: string | null;
  date: string | null;
  datePrecision: "day" | "month" | "year";
  /** The last day of a range (round of 10 Dec 2026, Part 2.2); displayDate already says both days. */
  dateRangeEnd?: string | null;
  displayDate: string | null;
  dateConfirmedByUser: boolean;
  extractionStatus: string;
  extractionNotice: string | null;
  parties: string[];
  /** As saved (a number from the numeric column); written with formatRecordedAmount (G2). */
  amount: number | string | null;
  notes: string | null;
  ambiguity: Ambiguity | null;
  /** Only on a court decision from CanLII (2026-10-07): the details for its "Source: CanLII" line. */
  decision?: DecisionDetails | null;
  /** What the read text suggests for the details not set yet (documentSuggestions.ts, organisation route); null for none. */
  suggestion?: DocumentSuggestionView | null;
};

type DocumentSuggestionView = {
  type: { id: string; label: string; words: string } | null;
  date: { start: string; end: string | null; words: string; display: string | null } | null;
  people: string[];
  amount: { value: number; words: string } | null;
  amountsSeen: string[];
  description: string | null;
  time: string | null;
  proofOfService: string | null;
};

type TimelineItem = {
  date: string;
  displayDate: string;
  title: string;
  source:
    | { kind: "document"; exhibitLabel: string | null; description: string; dateConfirmedByUser: boolean }
    | { kind: "user-entered"; description: string }
    | { kind: "computed"; deadlineId?: string; description: string; rule: string | null; ruleUrl: string | null };
  notes: string[];
  /** A counted date that has passed or ran on past a closed day, in the Overview card's words (route: deadlineStandingFor). */
  standing?: TimelineStanding;
  /** The story event a count from the day it happened starts from (route: caseTimelineDeadlines; "Counted from", 16 Dec 2026). */
  countedFrom?: CountedFrom;
};

/**
 * Where a counted date stands today, shown where the date is (walkthrough
 * 2026-10-14, SW: the Timeline listed a passed Toronto notice with no
 * warning while the Overview card said it had passed). Exported for the Case
 * file, so every tab says the same thing in the same words.
 */
export function DeadlineStandingNote({ standing }: { standing: TimelineStanding }) {
  const tone = standing.passed || standing.urgent ? "border-[#e2a3a3] bg-[#fff5f5] text-[#5c1414]" : "border-[#d8e6df] bg-[#f6fbf9] text-[#16302b]";
  return (
    <div data-testid="deadline-standing" role={standing.passed || standing.urgent ? "alert" : undefined} className={`mt-2 rounded-xl border px-3 py-2 text-sm leading-6 ${tone}`}>
      <p className="font-semibold">
        {standing.statement}
        {standing.lines.length > 0 ? ` ${standing.lines.join(" ")}` : ""}
      </p>
      {standing.rule && standing.ruleQuote ? (
        <p className="mt-1 text-xs">
          {standing.rule}: “{standing.ruleQuote}”
        </p>
      ) : null}
    </div>
  );
}

/** The notes without the sentence the standing note already shows. */
function notesBesideStanding(item: TimelineItem): string[] {
  return item.standing ? item.notes.filter((note) => note !== item.standing!.statement) : item.notes;
}

type CommunicationEntry = {
  id: string;
  headline: string;
  displayDate: string;
  summary: string;
  noDocumentNote: string | null;
  /** "Document: <its name>" where one is attached (communicationLog.ts toEntry; G5). */
  documentLine: string | null;
};

type ExhibitIndexEntry = {
  label: string;
  description: string;
  typeLabel: string | null;
  displayDate: string | null;
  page: number | null;
  suppliedSeparately: string | null;
};

async function authHeaders(): Promise<Record<string, string> | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.access_token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }
    : null;
}

const typeLabel = (id: string | null): string | null =>
  id ? DOCUMENT_TYPES.find((type) => type.id === id)?.label ?? id : null;

/** The blocks a save keeps in view (data-keep-in-view; `load`'s `keep`, G3): the document's panel, a document's row, the
 *  Communication log, the exhibit book. */
const DOCUMENT_PANEL = "document-panel";
const documentRowBlock = (id: string) => `document-row-${id}`;
const COMMUNICATION_LOG_BLOCK = "communication-log";
const EXHIBIT_BOOK_BLOCK = "exhibit-book";

/** Whether a document has anything for Confirm to save: a suggestion for a detail not set (the route offers one only for a
 *  read document none of whose details are set yet: documentSuggestions.ts suggestionsWanted). Several amounts with none
 *  chosen offer nothing to save; once the person picks one, Confirm saves it (the panel's chosenAmount; G1). Every other detail the panel shows is already the person's own (G3: "After saving, 'Confirm'
 *  disappears"). */
function hasSuggestion(suggestion: DocumentSuggestionView | null | undefined): boolean {
  return Boolean(suggestion && (suggestion.type || suggestion.date || suggestion.people.length || suggestion.amount || suggestion.description || suggestion.time || suggestion.proofOfService));
}

// ---------------------------------------------------------------------------

export default function CaseWorkspace({
  caseId,
  sections,
  refreshKey = 0,
  courtPath = null,
}: {
  caseId: string;
  /** The case's court, for the "If … is right" line's link to "Your case, together" (the Timeline's deadlines). */
  courtPath?: string | null;
  /** Which parts to show, in order; the first opens first. */
  sections: SectionId[];
  /** Change it to reload, e.g. after an upload beside this list. */
  refreshKey?: number;
}) {
  const shown = SECTIONS.filter((entry) => sections.includes(entry.id));
  const [section, setSection] = useState<SectionId>(sections[0] ?? "documents");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dated, setDated] = useState<DocumentView[]>([]);
  const [dateNeeded, setDateNeeded] = useState<DocumentView[]>([]);
  const [decisions, setDecisions] = useState<DocumentView[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  // The header's "If … is right" deadline (stepDeadlines.ts caseTimelineDeadlines, round of 10 Dec 2026, 1.1).
  const [ifRight, setIfRight] = useState<IfRightDeadline | null>(null);
  const [communications, setCommunications] = useState<CommunicationEntry[]>([]);
  const [exhibitIndex, setExhibitIndex] = useState<ExhibitIndexEntry[]>([]);
  // The block the person just saved in, shown again once the reloaded lists are drawn (round of 15 Dec 2026, G3: after a
  // save the page "jumped to the footer, also after a log save": what was saved got shorter, and a page scrolled down was
  // held at its new bottom). `at` makes each save a new request, even in the same block.
  const [keep, setKeep] = useState<{ block: string; at: number } | null>(null);
  useEffect(() => {
    if (!keep) return;
    window.document.querySelector<HTMLElement>(`[data-keep-in-view="${keep.block}"]`)?.scrollIntoView({ block: "nearest" });
  }, [keep]);

  /** The one reload of a list; `keep`: after a save, the block the person acted in (data-keep-in-view), shown again. */
  const load = useCallback(
    async (view: string, keep?: string) => {
      setLoading(true);
      setError(null);
      try {
        const headers = await authHeaders();
        if (!headers) {
          setError("Please sign in to open your case workspace.");
          return;
        }

        const url =
          view === "exhibit-book"
            ? `/api/workspace/exhibit-book?caseId=${caseId}&preview=1`
            : `/api/workspace/organisation?caseId=${caseId}&view=${view}`;

        const response = await fetch(url, { headers });
        const payload = await response.json();

        if (!response.ok || !payload.success) {
          setError(payload.detail || payload.error || "That did not load.");
          return;
        }

        if (view === "documents") {
          setDated(payload.dated ?? []);
          setDateNeeded(payload.dateNeeded ?? []);
          setDecisions(payload.decisions ?? []);
        } else if (view === "timeline") {
          setTimeline(payload.items ?? []);
          setIfRight(payload.ifRight ?? null);
        } else if (view === "communications") {
          setCommunications(payload.entries ?? []);
        } else if (view === "exhibit-book") {
          setExhibitIndex(payload.index ?? []);
        }
      } catch {
        setError("That did not load. Please try again.");
      } finally {
        setLoading(false);
        if (keep) setKeep({ block: keep, at: Date.now() });
      }
    },
    [caseId],
  );

  useEffect(() => {
    const view = section === "deadlines" ? "timeline" : section;
    void load(view);
  }, [section, load, refreshKey]);

  const allDocuments = useMemo(() => [...dated, ...dateNeeded, ...decisions], [dated, dateNeeded, decisions]);
  // The case's evidence, never a court decision: the documents a checklist item may be linked to (G4; as the results page).
  const evidenceIds = useMemo(() => [...dated, ...dateNeeded].map((document) => document.id), [dated, dateNeeded]);

  // A document still not read when the list opens (a read that never finished: the tab closed, or the function stopped)
  // is asked for once per visit (readUpload.ts, Part 2.2). Never a court decision: those are kept apart (`decisions`),
  // and their text is read only on the person's click. A photo or scan the browser's reader has not tried yet (one
  // uploaded before it was called, or on a device that could not run it) is read here from the stored copy (owner,
  // 12 Dec 2026).
  const askedToRead = useRef(new Set<string>());
  useEffect(() => {
    const unread = [...dated, ...dateNeeded].filter((document) => (notReadYet(document.extractionStatus) || waitsForBrowserReading(document.extractionStatus, document.extractionNotice)) && !askedToRead.current.has(document.id));
    if (!unread.length) return;
    unread.forEach((document) => askedToRead.current.add(document.id));
    void (async () => {
      const headers = await authHeaders();
      if (!headers) return;
      for (const document of unread) await readUpload(caseId, document.id, headers, storedFileOf(document.id, headers));
      await load("documents");
    })();
  }, [dated, dateNeeded, caseId, load]);
  // While a document is being read (here, by the upload card, or in another tab), the list asks again, so what was read and
  // its suggestions appear without a reload (owner, 18 Dec 2026; readStatus.ts READING_POLL).
  const readingSince = useRef<number | null>(null);
  useEffect(() => {
    const anyReading = [...dated, ...dateNeeded].some((document) => stillReading(readingStateOf(document.extractionStatus, document.extractionNotice)));
    if (!anyReading) { readingSince.current = null; return; }
    readingSince.current ??= Date.now();
    if (Date.now() - readingSince.current > READING_POLL.forMs) return;
    const timer = setTimeout(() => void load("documents"), READING_POLL.everyMs);
    return () => clearTimeout(timer);
  }, [dated, dateNeeded, load]);
  const selected = useMemo(
    () => allDocuments.find((document) => document.id === selectedId) ?? null,
    [allDocuments, selectedId],
  );

  /**
   * Confirms a change. The only path that writes what a document is. Returns
   * what went wrong, in words the person can read, or null when it saved.
   */
  const save = useCallback(
    async (documentId: string, change: Record<string, unknown>, keep: string = DOCUMENT_PANEL): Promise<string | null> => {
      const headers = await authHeaders();
      if (!headers) return "Please sign in again.";
      const response = await fetch("/api/workspace/documents", {
        method: "PATCH",
        headers,
        body: JSON.stringify({ documentId, ...change }),
      }).catch(() => null);
      if (response?.ok) {
        await load("documents", keep);
        return null;
      }
      const payload = response ? await response.json().catch(() => null) : null;
      return [payload?.error, payload?.detail].filter(Boolean).join(" ") || "That was not saved. Please try again.";
    },
    [load],
  );

  /** A one-minute signed link to the person's own file: opened in a new tab, or saved with its name. */
  const openFile = useCallback(async (documentId: string, download: boolean): Promise<string | null> => {
    const headers = await authHeaders();
    if (!headers) return "Please sign in again.";
    // Opened before the request, so the browser does not treat the new tab as an unasked-for pop-up.
    const tab = download ? null : window.open("", "_blank");
    let refused: string | null = null;
    // A fresh one-minute link for each try (fileFetch.ts: one more try when the first fails).
    const link = async () => {
      const response = await fetch(`/api/workspace/documents/link?documentId=${documentId}${download ? "&download=1" : ""}`, { headers }).catch(() => null);
      const payload = response ? await response.json().catch(() => null) : null;
      if (!response?.ok || !payload?.url) { refused = payload?.error ?? null; return null; }
      return String(payload.url);
    };
    // The file is fetched before the browser gets it (Chrome, 28 Oct: a 503 on the file's link
    // showed only in the network log, and the page said nothing).
    const fetched = await fetchFileWithRetry(link);
    if (!fetched.ok) {
      tab?.close();
      return refused || (download ? FILE_DOWNLOAD_FAILED : FILE_OPEN_FAILED);
    }
    // A path on this site that ends with the file's own name (fileLink.ts): the tab is titled with it.
    // A fresh link, so a check that took a while never opens one that has expired (reviewer, 28 Oct).
    if (tab) { tab.opener = null; tab.location.href = (await link()) ?? fetched.url; return null; }
    // Saved from what arrived, under its own name, without leaving the page.
    saveFile(fetched.blob, fileNameFromUrl(fetched.url, "file"));
    return null;
  }, []);

  /** Deletes the person's own file; says plainly when it could not be removed. */
  const removeFile = useCallback(async (documentId: string): Promise<string | null> => {
    const headers = await authHeaders();
    if (!headers) return "Please sign in again.";
    const response = await fetch(`/api/workspace/documents?documentId=${documentId}`, { method: "DELETE", headers }).catch(() => null);
    const payload = response ? await response.json().catch(() => null) : null;
    if (!response?.ok) return [payload?.error, payload?.detail].filter(Boolean).join(" ") || "The file was not deleted. Please try again.";
    setSelectedId(null);
    await load("documents");
    return null;
  }, [load]);

  return (
    <div className="text-[#16302b]">
      {shown.length > 1 ? (
        <nav aria-label="Parts of this section" className="mb-4">
          <ul className="flex flex-wrap gap-2">
            {shown.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => setSection(entry.id)}
                  aria-current={section === entry.id ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC] ${
                    section === entry.id
                      ? "bg-[#e3efe9] font-semibold text-[#10231f]"
                      : "border border-[#d8e6df] bg-white text-[#24463d] hover:border-[#2f7d67]"
                  }`}
                >
                  {entry.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="min-w-0 flex-1">
          {error ? (
            <p role="alert" className="mb-4 rounded-2xl border border-[#e6c9c9] bg-white p-4 text-sm">
              {error}
            </p>
          ) : null}

          {loading ? (
            <p className="mb-4 text-sm text-[#6b8078]" aria-live="polite">
              Loading…
            </p>
          ) : null}

          {section === "documents" ? (
            <DocumentsTable
              dated={dated}
              dateNeeded={dateNeeded}
              decisions={decisions}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onConfirmDate={(id, iso) => void save(id, { userDate: iso, userDatePrecision: "day" }, documentRowBlock(id))}
            />
          ) : null}

          {/* A story day not yet confirmed: the deadline it would give, as conditional, once on this screen (the case
              header leaves it out here, as on the Case file, whose Deadlines section says it). Round of 10 Dec 2026, 1.1: T1's
              Timeline said "No deadlines can be worked out yet" under a header that said "If August 15, 2026 is right…". */}
          {sections.includes("deadlines") && (section === "timeline" || section === "deadlines") ? (
            <IfRightDeadlineLine found={ifRight} href={togetherHref({ caseId, flowId: null }, courtPath)} className="mb-4 text-sm font-semibold text-[#8a4b12]" />
          ) : null}

          {section === "timeline" ? <TimelineView items={timeline} /> : null}

          {section === "communications" ? (
            <CommunicationsView caseId={caseId} entries={communications} documents={[...dated, ...dateNeeded]} onAdded={() => void load("communications", COMMUNICATION_LOG_BLOCK)} />
          ) : null}

          {section === "exhibit-book" ? (
            <ExhibitBookView caseId={caseId} index={exhibitIndex} onNumbered={() => void load("exhibit-book", EXHIBIT_BOOK_BLOCK)} />
          ) : null}

          {section === "deadlines" ? (
            <DeadlinesView items={timeline.filter((item) => item.source.kind === "computed")} ifRight={ifRight} loading={loading} />
          ) : null}
        </div>

        {/* ---- detail panel ---- */}
        {section === "documents" ? <DetailPanel caseId={caseId} document={selected} onSave={save} onOpen={openFile} onRemove={removeFile} onNumbered={() => void load("documents", DOCUMENT_PANEL)} evidenceIds={evidenceIds} /> : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The documents table
// ---------------------------------------------------------------------------

function StatusChip({ document }: { document: DocumentView }) {
  const { extractionStatus } = document;

  const tone =
    extractionStatus === "done"
      ? "bg-[#e8f6f4] text-[#1c5c55]"
      : extractionStatus === "needs-details"
        ? "bg-[#fdf3e3] text-[#7a5418]"
        : extractionStatus === "failed"
          ? "bg-[#fbeaea] text-[#7c2d2d]"
          : "bg-[#eef2f1] text-[#4c615b]";

  const label = readChip(extractionStatus);

  return <span className={`rounded-full px-2 py-0.5 text-xs ${tone}`}>{label}</span>;
}

function DocumentRow({
  document,
  selected,
  onSelect,
  onConfirmDate,
}: {
  document: DocumentView;
  selected: boolean;
  onSelect: (id: string) => void;
  onConfirmDate: (id: string, iso: string) => void;
}) {
  return (
    <>
      <tr
        data-keep-in-view={documentRowBlock(document.id)}
        onClick={() => onSelect(document.id)}
        className={`cursor-pointer border-t border-[#e8efec] ${
          selected ? "bg-[#f1f8f6]" : "hover:bg-[#fafcfb]"
        }`}
      >
        <th scope="row" className="px-3 py-2 text-left text-sm font-semibold">
          {document.exhibitNumber !== null ? exhibitLabel(document.exhibitNumber, document.exhibitSuffix) : "—"}
        </th>
        <td className="px-3 py-2 text-sm">
          {document.name || document.originalName}
          {document.name && document.name !== document.originalName ? (
            <span className="block text-xs text-[#6b8078]">{document.originalName}</span>
          ) : null}
        </td>
        <td className="px-3 py-2">
          {document.type ? (
            <span className="rounded-full bg-[#eef2f1] px-2 py-0.5 text-xs text-[#4c615b]">
              {typeLabel(document.type)}
            </span>
          ) : (
            <span className="text-xs text-[#6b8078]">Not set</span>
          )}
        </td>
        <td className="px-3 py-2 text-sm">
          {document.displayDate ?? <span className="text-[#6b8078]">—</span>}
          {/*
            An unconfirmed date is marked on the row, not only in the detail panel. The
            table is what people scan, and a date read by a machine that looks identical
            to one the user checked is the thing that gets relied on by mistake.
          */}
          {document.displayDate && !document.dateConfirmedByUser ? (
            <span className="block text-xs text-[#7a5418]">not confirmed</span>
          ) : null}
        </td>
        <td className="px-3 py-2">
          <StatusChip document={document} />
        </td>
      </tr>

      {/*
        The inline ambiguous-date prompt. Offered, never resolved for them: "03/04/2026"
        is 3 April to most of the world and 4 March to some of it, and nothing in the
        document says which. Guessing would put a date in a chronology the document does
        not support.
      */}
      {document.ambiguity ? (
        <tr className="border-t border-[#f0e3c9] bg-[#fdfaf2]">
          <td />
          <td colSpan={4} className="px-3 py-3">
            <p className="text-sm">
              This document says <strong>{document.ambiguity.raw}</strong>. That could be
              two different dates — which one is it?
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onConfirmDate(document.id, document.ambiguity!.dayFirst)}
                className="rounded-full border border-[#cfe3dd] bg-white px-3 py-1 text-sm hover:bg-[#f1f8f6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
              >
                {document.ambiguity.dayFirst}
              </button>
              <button
                type="button"
                onClick={() => onConfirmDate(document.id, document.ambiguity!.monthFirst)}
                className="rounded-full border border-[#cfe3dd] bg-white px-3 py-1 text-sm hover:bg-[#f1f8f6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
              >
                {document.ambiguity.monthFirst}
              </button>
              <button
                type="button"
                onClick={() => onSelect(document.id)}
                className="rounded-full px-3 py-1 text-sm text-[#4c615b] underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
              >
                Neither — I will type it
              </button>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}

function DocumentsTable({
  dated,
  dateNeeded,
  decisions,
  selectedId,
  onSelect,
  onConfirmDate,
}: {
  dated: DocumentView[];
  dateNeeded: DocumentView[];
  decisions: DocumentView[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onConfirmDate: (id: string, iso: string) => void;
}) {
  return (
    <section className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-[#10231f]">Documents &amp; evidence</h2>
      <p className="mt-1 text-sm text-[#6b8078]">
        In the order they happened. {dated.length} dated, {dateNeeded.length} still need a date.
      </p>

      <table className="mt-4 w-full border-collapse">
        <caption className="sr-only">
          Your documents, sorted by the date you confirmed, with the ones still needing a
          date grouped at the end.
        </caption>
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-[#6b8078]">
            <th scope="col" className="px-3 pb-2">
              Exhibit
            </th>
            <th scope="col" className="px-3 pb-2">
              Document
            </th>
            <th scope="col" className="px-3 pb-2">
              Type
            </th>
            <th scope="col" className="px-3 pb-2">
              Date
            </th>
            <th scope="col" className="px-3 pb-2">
              Status
            </th>
          </tr>
        </thead>

        <tbody>
          {dated.map((document) => (
            <DocumentRow
              key={document.id}
              document={document}
              selected={document.id === selectedId}
              onSelect={onSelect}
              onConfirmDate={onConfirmDate}
            />
          ))}

          {dateNeeded.length > 0 ? (
            <tr>
              <th
                scope="colgroup"
                colSpan={5}
                className="px-3 pb-2 pt-5 text-left text-xs font-semibold uppercase tracking-wide text-[#7a5418]"
              >
                Date needed — {dateNeeded.length} document
                {dateNeeded.length === 1 ? "" : "s"} not yet in your timeline
              </th>
            </tr>
          ) : null}

          {dateNeeded.map((document) => (
            <DocumentRow
              key={document.id}
              document={document}
              selected={document.id === selectedId}
              onSelect={onSelect}
              onConfirmDate={onConfirmDate}
            />
          ))}
        </tbody>
      </table>

      {dated.length === 0 && dateNeeded.length === 0 && decisions.length === 0 ? (
        <p className="mt-4 text-sm text-[#6b8078]">
          No documents yet. Anything you upload will appear here.
        </p>
      ) : null}

      {/*
        Court decisions the person saved from CanLII for their own research
        (2026-10-07). Listed apart from the evidence: a decision is not part of
        what happened in their case, so it has no exhibit number and no place in
        the timeline. Each shows "Source: CanLII" (CanLII Terms s. 4.2).
      */}
      {decisions.length > 0 ? (
        <div data-testid="court-decisions" className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#4c615b]">
            Court decisions you saved for your research
          </h3>
          <ul className="mt-2 space-y-2">
            {decisions.map((document) => (
              <li key={document.id}>
                <button
                  type="button"
                  onClick={() => onSelect(document.id)}
                  aria-current={document.id === selectedId ? "true" : undefined}
                  className={`w-full rounded-2xl border px-3 py-2 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC] ${
                    document.id === selectedId ? "border-[#2f7d67] bg-[#f1f8f6]" : "border-[#e8efec] hover:bg-[#fafcfb]"
                  }`}
                >
                  <span className="block font-semibold">
                    {document.decision?.caseName?.trim() || document.name || document.originalName}
                  </span>
                  <DecisionAttribution details={document.decision} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

// ---------------------------------------------------------------------------
// The right-hand detail panel
// ---------------------------------------------------------------------------

/**
 * The line that defines this feature's boundary. Printed verbatim, every time.
 *
 * Not a tooltip, not a help link, not shown once and dismissed. A user deciding whether
 * to trust a suggestion needs to know what kind of thing it is at the moment they read
 * it, and §3 means the answer is always the same: it describes the document and says
 * nothing about the case.
 */
/** What the read text suggests, each with the words it was read from; saved only by the person's Confirm. */
function SuggestionBox({ suggestion, chosenAmount, onChooseAmount }: { suggestion: DocumentSuggestionView; chosenAmount: string | null; onChooseAmount: (words: string | null) => void }) {
  const said = (words: string) => <span className="text-[#6b8078]"> ({SUGGESTION_WORDS.readFrom} “{words}”)</span>;
  return (
    <div data-testid="document-suggestion" className="mt-4 rounded-xl border border-[#ead9b8] bg-[#fdf8ee] p-3 text-sm text-[#16302b]">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#7a5418]">{SUGGESTION_WORDS.heading}</p>
      <ul className="mt-2 space-y-1">
        {suggestion.type ? <li data-testid="suggested-type"><span className="font-semibold">{SUGGESTION_WORDS.type}:</span> {suggestion.type.label}{said(suggestion.type.words)}</li> : null}
        {suggestion.date?.display ? <li data-testid="suggested-date"><span className="font-semibold">{SUGGESTION_WORDS.date}:</span> {suggestion.date.display}{said(suggestion.date.words)}</li> : null}
        {suggestion.people.length ? <li data-testid="suggested-people"><span className="font-semibold">{SUGGESTION_WORDS.people}:</span> {suggestion.people.join(", ")}</li> : null}
        {suggestion.amount ? <li data-testid="suggested-amount"><span className="font-semibold">{SUGGESTION_WORDS.amount}:</span> {suggestion.amount.words}</li> : null}
        {/* Several amounts: each is a choice, none chosen until the person picks one (G1, round of 15 Dec 2026, A4). */}
        {!suggestion.amount && suggestion.amountsSeen.length > 1 ? (
          <li data-testid="suggested-amounts-seen">
            <span className="font-semibold">{SUGGESTION_WORDS.amountsSeen}:</span>
            <span className="mt-1 flex flex-wrap gap-2">
              {suggestion.amountsSeen.map((words) => (
                <button
                  key={words}
                  type="button"
                  data-testid="suggested-amount-option"
                  aria-pressed={chosenAmount === words}
                  onClick={() => onChooseAmount(chosenAmount === words ? null : words)}
                  className={`rounded-full border px-3 py-1 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC] ${chosenAmount === words ? "border-[#2f7d67] bg-[#e3f3ee] font-semibold" : "border-[#d8c79f] bg-white"}`}
                >
                  {words}{chosenAmount === words ? ` (${SUGGESTION_WORDS.amountChosen})` : ""}
                </button>
              ))}
            </span>
          </li>
        ) : null}
        {suggestion.description ? <li data-testid="suggested-description"><span className="font-semibold">{SUGGESTION_WORDS.description}:</span> {suggestion.description}</li> : null}
        {suggestion.time ? <li data-testid="suggested-time"><span className="font-semibold">{SUGGESTION_WORDS.time}:</span> {suggestion.time}</li> : null}
        {suggestion.proofOfService ? <li data-testid="suggested-proof-of-service"><span className="font-semibold">{SUGGESTION_WORDS.proofOfService}:</span> {SUGGESTION_WORDS.proofOfServiceSaid}{said(suggestion.proofOfService)}</li> : null}
      </ul>
      <p className="mt-2 text-xs text-[#4c615b]">{SUGGESTION_WORDS.confirmHint}</p>
    </div>
  );
}

const SUGGESTION_BOUNDARY =
  "Suggestions describe what a document is. They never say whether it helps your case.";

/**
 * Open, save or delete the person's own file (Charter re-test 2026-10-26: there was no way to).
 * Open and save use a one-minute signed link to the private bucket (/api/workspace/documents/link);
 * delete uses DELETE /api/workspace/documents, which says plainly if the file could not be removed.
 */
function FileActions({
  document,
  onOpen,
  onRemove,
}: {
  document: DocumentView;
  onOpen: (id: string, download: boolean) => Promise<string | null>;
  onRemove: (id: string) => Promise<string | null>;
}) {
  // Which action is running: that button says so, the others wait (owner, 28 Oct).
  const [busy, setBusy] = useState<"open" | "download" | "delete" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const act = async (which: "open" | "download" | "delete", work: () => Promise<string | null>) => {
    setBusy(which);
    setMessage(null);
    const problem = await work();
    setBusy(null);
    if (problem) setMessage(problem);
  };
  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2 text-sm">
        <WorkingButton data-testid="document-open" disabled={busy !== null} working={busy === "open"} workingLabel="Opening…" onClick={() => void act("open", () => onOpen(document.id, false))} className="rounded-full border border-[#2f7d67] px-3 py-1 font-semibold text-[#2f7d67] disabled:opacity-50">Open</WorkingButton>
        <WorkingButton data-testid="document-download" disabled={busy !== null} working={busy === "download"} workingLabel="Preparing the download…" onClick={() => void act("download", () => onOpen(document.id, true))} className="rounded-full border border-[#2f7d67] px-3 py-1 font-semibold text-[#2f7d67] disabled:opacity-50">Download</WorkingButton>
        <WorkingButton
          data-testid="document-delete"
          disabled={busy !== null}
          working={busy === "delete"}
          workingLabel="Deleting…"
          onClick={() => {
            if (!window.confirm(`Delete ${document.originalName}? This removes the file from your case and cannot be undone.`)) return;
            void act("delete", () => onRemove(document.id));
          }}
          className="rounded-full border border-[#b54747] px-3 py-1 font-semibold text-[#8a2d2d] disabled:opacity-50"
        >
          Delete
        </WorkingButton>
      </div>
      {message ? <p role="alert" data-testid="document-action-message" className="mt-2 text-xs text-[#8a2d2d]">{message}</p> : null}
    </div>
  );
}

function DetailPanel({
  caseId,
  document,
  onSave,
  onOpen,
  onRemove,
  onNumbered,
  evidenceIds,
}: {
  caseId: string;
  document: DocumentView | null;
  onSave: (id: string, change: Record<string, unknown>) => Promise<string | null>;
  onOpen: (id: string, download: boolean) => Promise<string | null>;
  onRemove: (id: string) => Promise<string | null>;
  /** After its exhibit number is saved in its own details (G4): the list is read again, the panel kept in view. */
  onNumbered: () => void;
  /** The case's documents a checklist item may be linked to (G4). */
  evidenceIds: string[];
}) {
  const [editing, setEditing] = useState(false);
  const [unsaved, setUnsaved] = useState("");
  const [draftDate, setDraftDate] = useState("");
  const [draftDateEnd, setDraftDateEnd] = useState("");
  const [draftType, setDraftType] = useState("");
  const [draftLabel, setDraftLabel] = useState("");
  const [draftPeople, setDraftPeople] = useState("");
  const [draftAmount, setDraftAmount] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  // The amount the person picked from several the document gives (G1, A4); saved only by Confirm or Edit.
  const [chosenAmount, setChosenAmount] = useState<string | null>(null);

  const [draftError, setDraftError] = useState("");
  // An open Edit keeps what the person is typing: a list reload (another file's read finishing) refills nothing until they
  // save, cancel or open another document (review of 13 Dec 2026: the form closed and lost their words).
  const editingRef = useRef(false);
  editingRef.current = editing;
  const filledFor = useRef<string | null>(null);
  const partiesKey = (document?.parties ?? []).join("\u0001");
  const suggestionKey = JSON.stringify(document?.suggestion ?? null);

  useEffect(() => {
    const another = filledFor.current !== (document?.id ?? null);
    if (editingRef.current && !another) return;
    filledFor.current = document?.id ?? null;
    setEditing(false);
    if (another) setChosenAmount(null);
    setDraftError("");
    setDraftDate(document?.date ?? "");
    setDraftDateEnd(document?.dateRangeEnd ?? "");
    setDraftType(document?.type ?? "");
    setDraftLabel(document?.label ?? "");
    // An open Edit starts from what is set, else what the document suggests (still the person's to change).
    const suggested = document?.suggestion ?? null;
    if (!document?.date && suggested?.date) {
      setDraftDate(suggested.date.start);
      setDraftDateEnd(suggested.date.end ?? "");
    }
    if (!document?.type && suggested?.type) setDraftType(suggested.type.id);
    setDraftPeople((document?.parties?.length ? document.parties : suggested?.people ?? []).join(", "));
    // Written as every amount is shown ("$9,800", round of 15 Dec 2026, G2); amountNumber reads it back to the same number.
    setDraftAmount(document?.amount ? formatRecordedAmount(document.amount) : suggested?.amount ? formatRecordedAmount(String(suggested.amount.value)) : "");
    setDraftNotes(document?.notes ?? suggestedNotes(suggested) ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the arrays are compared by their keys, not by identity
  }, [document?.id, document?.date, document?.dateRangeEnd, document?.type, document?.label, partiesKey, document?.amount, document?.notes, suggestionKey, editing]);

  if (!document) {
    return (
      <aside
        aria-label="Document details"
        className="hidden w-full shrink-0 rounded-3xl lg:w-80 border border-[#d8e6df] bg-white p-5 shadow-sm lg:block"
      >
        <p className="text-sm text-[#6b8078]">
          Choose a document to see its details, open it, save a copy or delete it.
        </p>
      </aside>
    );
  }

  if (document.type === COURT_DECISION_TYPE) {
    return (
      <aside
        data-keep-in-view={DOCUMENT_PANEL}
        aria-label={`Details for ${document.decision?.caseName?.trim() || document.name || document.originalName}`}
        className="w-full shrink-0 rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm lg:w-80"
      >
        <h2 className="font-semibold text-[#10231f]">
          {document.decision?.caseName?.trim() || document.name || document.originalName}
        </h2>
        <FileActions document={document} onOpen={onOpen} onRemove={onRemove} />
        <p className="mt-1 text-xs text-[#6b8078]">
          A court decision you saved from CanLII. Only you can see it, in this case.
        </p>
        <CourtDecisionPanel documentId={document.id} details={document.decision} onSave={onSave} />
        <button
          type="button"
          onClick={() => void onSave(document.id, { userType: null })}
          className="mt-3 text-xs text-[#4c615b] underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
        >
          This is not a court decision
        </button>
      </aside>
    );
  }

  const suggestedDate = document.ambiguity
    ? null
    : !document.dateConfirmedByUser && document.date
      ? document.displayDate
      : null;

  return (
    <aside
      data-keep-in-view={DOCUMENT_PANEL}
      aria-label={`Details for ${document.name || document.originalName}`}
      className="w-full shrink-0 rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm lg:w-80"
    >
      <h2 className="font-semibold text-[#10231f]">
        {document.name || document.originalName}
      </h2>
      <FileActions document={document} onOpen={onOpen} onRemove={onRemove} />

      <p className="mt-3 rounded-xl bg-[#f4f8f7] p-3 text-xs leading-5 text-[#4c615b]">
        {SUGGESTION_BOUNDARY}
      </p>

      {/*
        Provenance, stated plainly. No model runs on this branch: everything offered here
        was read out of the document's own text locally. Calling it an AI suggestion when
        no AI ran would misstate how much to trust it. And it says the file was read only when
        it was (readStatus.ts): nothing reads an upload yet, so most say it is not read.
      */}
      {/* While the file is waited on or read, and once it could not be read, the shared note (owner, 18 Dec 2026); once read,
          the read note. */}
      {(() => {
        const state = readingStateOf(document.extractionStatus, document.extractionNotice);
        return state === "read" ? (
          <p data-testid="document-read-note" className="mt-2 text-xs text-[#6b8078]">
            {readNote(document.extractionStatus)}
          </p>
        ) : (
          <DocumentReadingNote state={stillReading(state) ? "reading" : "could-not-read"} />
        );
      })()}

      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-wide text-[#6b8078]">What it is</dt>
          <dd>{typeLabel(document.type) ?? <span className="text-[#6b8078]">Not set yet</span>}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-[#6b8078]">Date</dt>
          <dd>
            {document.displayDate ?? <span className="text-[#6b8078]">Not set yet</span>}
            {suggestedDate ? (
              <span className="block text-xs text-[#7a5418]">
                Suggested from the document — please confirm
              </span>
            ) : null}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-[#6b8078]">People named</dt>
          <dd>
            {document.parties.length > 0 ? (
              document.parties.join(", ")
            ) : (
              <span className="text-[#6b8078]">None recorded</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-[#6b8078]">Amount</dt>
          <dd>{document.amount ? formatRecordedAmount(document.amount) : <span className="text-[#6b8078]">None recorded</span>}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-[#6b8078]">Description</dt>
          <dd>{document.notes ?? <span className="text-[#6b8078]">None recorded</span>}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-[#6b8078]">{EXHIBIT_NUMBERING_WORDS.number}</dt>
          <dd data-testid="document-exhibit-number">
            {document.exhibitNumber !== null ? exhibitLabel(document.exhibitNumber, document.exhibitSuffix) : <span className="text-[#6b8078]">{EXHIBIT_NUMBERING_WORDS.notNumbered}</span>}
            {/* Set here as on the Exhibit book tab: the one control, for this document (round of 15 Dec 2026, G4). */}
            <ExhibitNumbering key={document.id} caseId={caseId} documentId={document.id} onSaved={onNumbered} />
          </dd>
        </div>
      </dl>

      {/* The checklist items this document shows, set here as on the results page (round of 15 Dec 2026, G4). */}
      {evidenceIds.includes(document.id) ? <DocumentLinks key={document.id} caseId={caseId} documentId={document.id} evidenceIds={evidenceIds} /> : null}

      {document.suggestion ? <SuggestionBox suggestion={document.suggestion} chosenAmount={chosenAmount} onChooseAmount={setChosenAmount} /> : null}

      {document.extractionNotice ? (
        <p className="mt-4 rounded-xl bg-[#fdf3e3] p-3 text-xs leading-5 text-[#7a5418]">
          {document.extractionNotice}
        </p>
      ) : null}

      {editing ? (
        <form
          className="mt-4 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            // An amount is read by the one reader of amounts; one it cannot read is said, never saved as nothing
            // (review of 13 Dec 2026: "4500 CAD" became NaN, sent as null, and erased the saved amount).
            const amount = draftAmount.trim() ? amountNumber(draftAmount) : null;
            if (draftAmount.trim() && amount === null) {
              setDraftError(DETAIL_EDIT_WORDS.amountNotRead);
              return;
            }
            setDraftError("");
            void onSave(document.id, {
              userDate: draftDate || null,
              userDatePrecision: "day",
              // The last day of a range, only with a first day (the route refuses one on its own).
              userDateEnd: draftDate && draftDateEnd ? draftDateEnd : null,
              userType: draftType || null,
              userLabel: draftLabel || null,
              parties: draftPeople.split(",").map((name) => name.trim()).filter(Boolean),
              amount,
              notes: draftNotes.trim() || null,
              // Closed only when it saved; a refused save keeps what was typed and says why (second review, 13 Dec 2026).
            }).then((failed) => (failed ? setDraftError(failed) : setEditing(false)));
          }}
        >
          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            Date
            <input
              type="date"
              value={draftDate}
              onChange={(event) => setDraftDate(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]"
            />
          </label>

          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            {DOCUMENT_DATE_END_LABEL}
            <input
              type="date"
              data-testid="document-date-end"
              value={draftDateEnd}
              min={draftDate || undefined}
              disabled={!draftDate}
              onChange={(event) => setDraftDateEnd(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b] disabled:opacity-50"
            />
          </label>

          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            What it is
            <select
              value={draftType}
              onChange={(event) => setDraftType(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]"
            >
              <option value="">Not set</option>
              {DOCUMENT_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            Your label
            <input
              type="text"
              value={draftLabel}
              onChange={(event) => setDraftLabel(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]"
            />
          </label>

          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            {DETAIL_EDIT_WORDS.people}
            <input
              type="text"
              data-testid="document-people"
              value={draftPeople}
              onChange={(event) => setDraftPeople(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]"
            />
          </label>

          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            {DETAIL_EDIT_WORDS.amount}
            <input
              type="text"
              inputMode="decimal"
              data-testid="document-amount"
              value={draftAmount}
              onChange={(event) => setDraftAmount(event.target.value)}
              aria-invalid={draftError ? true : undefined}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]"
            />
          </label>
          {draftError ? <p data-testid="document-amount-error" role="alert" className="text-sm font-semibold text-[#8a4b12]">{draftError}</p> : null}

          <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
            {DETAIL_EDIT_WORDS.description}
            <textarea
              data-testid="document-notes"
              value={draftNotes}
              onChange={(event) => setDraftNotes(event.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]"
            />
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-[#2FB8AC] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#259E94] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full px-3 py-1.5 text-sm underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex gap-2">
          {/*
            Confirm and Edit, never "apply". Confirm records what is shown as the user's
            own; Edit lets them correct it first. Both go through the same PATCH, which is
            the only thing in this product that writes what a document is.
          */}
          {/* Only while a suggestion is offered: once confirmed the route offers none, and Confirm is gone (G3). An amount the
              person picked counts only until the document holds one (round of 18 Dec 2026, D6: T1's A4 and A5 kept Confirm). */}
          {hasSuggestion(document.suggestion) || (chosenAmount && document.amount === null) ? (
          <button
            type="button"
            data-testid="document-confirm"
            onClick={() => {
              // Anything typed in an open box is saved first (openEdits.ts, the one path for every Confirm).
              if (!saveOpenEditsBeforeConfirm(setUnsaved)) return;
              setUnsaved("");
              // What is set stays; a detail not set takes the document's suggestion, shown above (the person's Confirm).
              const suggested = document.suggestion ?? null;
              const useDate = !document.date && suggested?.date ? suggested.date : null;
              void onSave(document.id, {
                userDate: useDate ? useDate.start : document.date,
                userDatePrecision: useDate ? "day" : document.datePrecision,
                userDateEnd: useDate ? useDate.end : document.dateRangeEnd ?? null,
                userType: document.type ?? suggested?.type?.id ?? null,
                ...(document.parties.length === 0 && suggested?.people.length ? { parties: suggested.people } : {}),
                ...(document.amount === null && suggested?.amount ? { amount: suggested.amount.value } : {}),
                ...(document.amount === null && !suggested?.amount && chosenAmount && amountNumber(chosenAmount) !== null ? { amount: amountNumber(chosenAmount) } : {}),
                ...(!document.notes && suggestedNotes(suggested) ? { notes: suggestedNotes(suggested) } : {}),
              });
            }}
            className="rounded-full bg-[#2FB8AC] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#259E94] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
          >
            Confirm
          </button>
          ) : null}
          {unsaved ? <p data-testid="confirm-unsaved-edit" role="alert" className="text-sm font-semibold text-[#8a4b12]">{unsaved}</p> : null}
          <button
            type="button"
            onClick={() => {
              // An amount picked from several the document gives fills the Edit box, still the person's to change (G1).
              if (chosenAmount && document.amount === null) setDraftAmount(chosenAmount);
              setEditing(true);
            }}
            className="rounded-full border border-[#cfe3dd] px-4 py-1.5 text-sm hover:bg-[#f1f8f6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
          >
            Edit
          </button>
        </div>
      )}
    </aside>
  );
}

// ---------------------------------------------------------------------------
// The chronology
// ---------------------------------------------------------------------------

function SourceTag({ source }: { source: TimelineItem["source"] }) {
  /*
   * Every item carries one. Three different kinds of claim land on one line — a date on
   * paper, something the user remembers, and a date nobody has seen that was counted from
   * a rule — and presented identically the computed one looks the most solid and is the
   * least.
   */
  const tone =
    source.kind === "document"
      ? "bg-[#e8f6f4] text-[#1c5c55]"
      : source.kind === "user-entered"
        ? "bg-[#eef2f1] text-[#4c615b]"
        : "bg-[#eef0f8] text-[#3c4478]";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${tone}`}>
      {source.description}
      {source.kind === "computed" && source.ruleUrl ? (
        <a
          href={source.ruleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:no-underline"
        >
          check the rule yourself
        </a>
      ) : null}
    </span>
  );
}

function TimelineView({ items }: { items: TimelineItem[] }) {
  return (
    <section className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-[#10231f]">Timeline</h2>
      <p className="mt-1 text-sm text-[#6b8078]">
        Every entry says where it came from.
      </p>

      <ol className="mt-4 space-y-4">
        {items.map((item, index) => (
          <li key={`${item.date}-${index}`} className="border-l-2 border-[#d8e6df] pl-4">
            <p className="text-xs text-[#6b8078]">{item.displayDate}</p>
            <p className="text-sm font-medium">{item.title}</p>
            <div className="mt-1">
              <SourceTag source={item.source} />
              {item.source.kind === "document" && item.source.exhibitLabel ? (
                <span className="ml-2 text-xs text-[#6b8078]">
                  Exhibit {item.source.exhibitLabel}
                </span>
              ) : null}
            </div>
            {item.standing ? <DeadlineStandingNote standing={item.standing} /> : null}
            {notesBesideStanding(item).length > 0 ? (
              <ul className="mt-2 space-y-1 text-xs leading-5 text-[#4c615b]">
                {notesBesideStanding(item).map((note, noteIndex) => (
                  <li key={noteIndex}>{note}</li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-[#6b8078]">
          Nothing dated yet. A document gets a place here once you confirm its date.
        </p>
      ) : null}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Deadlines — the same computed items, on their own
// ---------------------------------------------------------------------------

function DeadlinesView({ items, ifRight, loading }: { items: TimelineItem[]; ifRight: IfRightDeadline | null; loading: boolean }) {
  return (
    <section className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-[#10231f]">Deadlines</h2>
      <p className="mt-1 text-sm text-[#6b8078]">
        Worked out by counting from the dates you gave us. Each one shows its working.
      </p>

      <ul className="mt-4 space-y-4">
        {items.map((item, index) => (
          <li key={index} data-testid="timeline-deadline" data-deadline={item.date} data-deadline-id={item.source.kind === "computed" ? item.source.deadlineId : undefined} className="rounded-2xl bg-[#fafcfb] p-4">
            <p className="text-sm font-medium">{item.title}</p>
            <p className="mt-1 text-sm">{item.displayDate}</p>
            {/* The story event the count starts from, when counted from the day it happened (16 Dec 2026). */}
            {item.countedFrom ? <p className="mt-1 text-sm"><CountedFromLine found={item.countedFrom} /></p> : null}
            <div className="mt-2">
              <SourceTag source={item.source} />
            </div>
            {item.standing ? <DeadlineStandingNote standing={item.standing} /> : null}
            <ul className="mt-2 space-y-1 text-xs leading-5 text-[#4c615b]">
              {notesBesideStanding(item).map((note, noteIndex) => (
                <li key={noteIndex}>{note}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {/* Not while the deadlines are still loading (review of #727: it said none for a moment before they came). */}
      {items.length === 0 && !ifRight && !loading ? (
        <p data-testid="timeline-no-deadlines" className="mt-4 text-sm text-[#6b8078]">
          No deadlines can be worked out yet. They appear once your case has a stage and you
          have given us the date each period runs from.
        </p>
      ) : null}
    </section>
  );
}

// ---------------------------------------------------------------------------
// The communication log
// ---------------------------------------------------------------------------

function CommunicationsView({
  caseId,
  entries,
  documents,
  onAdded,
}: {
  caseId: string;
  entries: CommunicationEntry[];
  documents: DocumentView[];
  onAdded: () => void;
}) {
  const words = COMMUNICATION_ADD_WORDS;
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState("");
  const [occurredOn, setOccurredOn] = useState("");
  const [occurredAtTime, setOccurredAtTime] = useState("");
  const [direction, setDirection] = useState<"sent" | "received">("received");
  const [otherParty, setOtherParty] = useState("");
  const [method, setMethod] = useState<string>(COMMUNICATION_METHODS[0].id);
  const [summary, setSummary] = useState("");
  const [documentId, setDocumentId] = useState("");

  const reset = () => {
    setOccurredOn("");
    setOccurredAtTime("");
    setDirection("received");
    setOtherParty("");
    setMethod(COMMUNICATION_METHODS[0].id);
    setSummary("");
    setDocumentId("");
    setFailed("");
  };

  const submit = async () => {
    setSaving(true);
    setFailed("");
    try {
      const headers = await authHeaders();
      if (!headers) { setFailed("Please sign in again."); return; }
      const response = await fetch("/api/workspace/communications", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ caseId, occurredOn, occurredAtTime, direction, otherParty, method, summary, documentId }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) { setFailed(payload.error || words.failed); return; }
      reset();
      setAdding(false);
      onAdded();
    } catch {
      setFailed(words.failed);
    } finally {
      setSaving(false);
    }
  };

  const field = "mt-1 w-full rounded-xl border border-[#d8e6df] px-3 py-2 text-sm";

  return (
    <section data-keep-in-view={COMMUNICATION_LOG_BLOCK} className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold text-[#10231f]">{COMMUNICATION_LOG_NAME}</h2>
        {!adding ? (
          <button
            type="button"
            data-testid="communication-add"
            onClick={() => setAdding(true)}
            className="rounded-full border border-[#2f7d67] px-3 py-1 text-sm font-semibold text-[#2f7d67]"
          >
            {words.add}
          </button>
        ) : null}
      </div>
      <p className="mt-1 text-sm text-[#6b8078]">
        What was said, when, and whether a document goes with it.
      </p>

      {adding ? (
        <form
          data-testid="communication-form"
          className="mt-4 grid gap-3 rounded-2xl border border-[#e8efec] p-4"
          onSubmit={(event) => { event.preventDefault(); void submit(); }}
        >
          <h3 className="text-sm font-semibold text-[#10231f]">{words.heading}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              {words.date}
              <input data-testid="communication-date" type="date" required max={todayInOntario()} value={occurredOn} onChange={(event) => setOccurredOn(event.target.value)} className={field} />
            </label>
            <label className="text-sm">
              {words.time}
              <input data-testid="communication-time" type="time" value={occurredAtTime} onChange={(event) => setOccurredAtTime(event.target.value)} className={field} />
            </label>
          </div>
          <fieldset className="text-sm">
            <legend>{words.direction}</legend>
            <div className="mt-1 flex gap-4">
              <label className="flex items-center gap-2">
                <input type="radio" name="communication-direction" data-testid="communication-received" checked={direction === "received"} onChange={() => setDirection("received")} />
                {words.directionReceived}
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="communication-direction" data-testid="communication-sent" checked={direction === "sent"} onChange={() => setDirection("sent")} />
                {words.directionSent}
              </label>
            </div>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              {words.otherParty}
              <input data-testid="communication-party" type="text" maxLength={MAX_COMMUNICATION_PARTY} value={otherParty} onChange={(event) => setOtherParty(event.target.value)} className={field} />
            </label>
            <label className="text-sm">
              {words.method}
              <select data-testid="communication-method" value={method} onChange={(event) => setMethod(event.target.value)} className={field}>
                {COMMUNICATION_METHODS.map((entry) => (
                  <option key={entry.id} value={entry.id}>{entry.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="text-sm">
            {words.summary}
            <textarea data-testid="communication-summary" required rows={3} maxLength={MAX_COMMUNICATION_SUMMARY} value={summary} onChange={(event) => setSummary(event.target.value)} className={field} />
          </label>
          <label className="text-sm">
            {words.document}
            <select data-testid="communication-document" value={documentId} onChange={(event) => setDocumentId(event.target.value)} className={field}>
              <option value="">{words.noDocument}</option>
              {documents.map((document) => (
                <option key={document.id} value={document.id}>{documentName({ exhibit: document.exhibitNumber !== null ? exhibitLabel(document.exhibitNumber, document.exhibitSuffix) : null, label: document.name ?? documentNameOf(document) })}</option>
              ))}
            </select>
          </label>
          {failed ? <p className="text-sm text-[#a0322b]" role="alert">{failed}</p> : null}
          <div className="flex gap-3">
            <WorkingButton type="submit" data-testid="communication-save" disabled={saving} working={saving} workingLabel={words.saving} className="rounded-full bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {words.save}
            </WorkingButton>
            <button type="button" disabled={saving} onClick={() => { reset(); setAdding(false); }} className="rounded-full border border-[#d8e6df] px-4 py-2 text-sm">
              {words.cancel}
            </button>
          </div>
        </form>
      ) : null}

      <ul className="mt-4 divide-y divide-[#e8efec]">
        {entries.map((entry) => (
          <li key={entry.id} className="py-3" data-testid="communication-entry">
            <p className="text-xs text-[#6b8078]">{entry.displayDate}</p>
            <p className="text-sm font-medium">{entry.headline}</p>
            <p className="text-sm">{entry.summary}</p>
            {entry.documentLine ? <p data-testid="communication-entry-document" className="mt-1 text-sm text-[#16302b]">{entry.documentLine}</p> : null}
            {entry.noDocumentNote ? (
              <p className="mt-1 text-xs text-[#6b8078]">{entry.noDocumentNote}</p>
            ) : null}
          </li>
        ))}
      </ul>

      {entries.length === 0 && !adding ? (
        <p className="mt-4 text-sm text-[#6b8078]">Nothing logged yet.</p>
      ) : null}
    </section>
  );
}

// ---------------------------------------------------------------------------
// The exhibit book — preview beside the verified serving content
// ---------------------------------------------------------------------------

/** One document in the exhibit-number control: its name, its confirmed date, and the number it already has. */
type NumberingRow = { documentId: string; name: string; date: string | null; datePrecision: DatePrecision; was: string | null };

/**
 * THE EXHIBIT-NUMBER CONTROL (round of 10 Dec 2026, Part 2.3: "suggest the order by date; the person can change it").
 * The suggest button asks the one writer for the date order without writing (preview); the person moves documents
 * up or down; Confirm sends their order ("your-order") with the numbers shown, so the server refuses a stale screen and
 * asks for the tick before a number already in use moves (exhibit-book route, CLAUDE.md s. 4). Nothing is saved before
 * Confirm. Words: EXHIBIT_NUMBERING_WORDS.
 */
/**
 * One document's links to checklist items, in its own details (round of 15 Dec 2026, G4). The items are the results page's
 * (scResults, from the case as saved, its story fit included: no AI runs here), each link read through linkedNow; a save
 * sends each changed item's whole list to POST /api/cases/facts, where the one writer (recordLinkedDocuments) keeps it in
 * the case file's element map, and the case is read again. Only on a case page (the case home) with a Small Claims
 * checklist; elsewhere nothing is drawn.
 */
function DocumentLinks({ caseId, documentId, evidenceIds }: { caseId: string; documentId: string; evidenceIds: string[] }) {
  const home = useContext(CaseHomeContext);
  const items = useMemo(() => {
    if (!home || home.courtPath !== "small-claims") return [];
    const results = scResults(caseFileOfMaster(home.caseRecord.master_result, home.courtPath), undefined, undefined, home.stepId || undefined);
    const existing = new Set(evidenceIds);
    return [...results.elements, ...results.raise].map((line) => ({ elementId: line.elementId, elementName: line.name, current: linkedNow(line, existing) }));
  }, [home, evidenceIds]);
  const [ticked, setTicked] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  if (!home || !items.length) return null;
  const shows = items.filter((item) => item.current.includes(documentId));

  const save = async () => {
    if (!ticked) return;
    const links = linksForDocument(documentId, items, ticked);
    if (!links.length) { setTicked(null); return; }
    setBusy(true); setFailed("");
    try {
      const headers = await authHeaders();
      if (!headers) { setFailed(DOCUMENT_LINKS.failed); return; }
      const response = await fetch("/api/cases/facts", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ caseId, facts: [], links }) });
      if (!response.ok) { setFailed(DOCUMENT_LINKS.failed); return; }
      await home.reload();
      setTicked(null);
    } catch { setFailed(DOCUMENT_LINKS.failed); } finally { setBusy(false); }
  };

  return (
    <div data-testid="document-links" className="mt-4 text-sm text-[#24463d]">
      <p data-testid="document-links-shown">
        {shows.length ? <>{DOCUMENT_LINKS.linked} {shows.map((item) => item.elementName).join(", ")}</> : <span className="text-[#6b8078]">{DOCUMENT_LINKS.none}</span>}
      </p>
      {ticked === null ? (
        <button type="button" data-testid="document-links-open" onClick={() => setTicked(new Set(shows.map((item) => item.elementId)))} className="mt-1 font-semibold text-[#2f7d67] underline">{DOCUMENT_LINKS.question}</button>
      ) : (
        <fieldset className="mt-2 rounded-xl border border-[#d8e6df] p-3">
          <legend className="px-1 font-semibold text-[#16302b]">{DOCUMENT_LINKS.question}</legend>
          {items.map((item) => (
            <label key={item.elementId} className="flex items-start gap-2 py-0.5">
              <input type="checkbox" data-testid="document-links-option" data-element-id={item.elementId} checked={ticked.has(item.elementId)} disabled={busy}
                onChange={(event) => setTicked((now) => { const next = new Set(now ?? []); if (event.target.checked) next.add(item.elementId); else next.delete(item.elementId); return next; })} />
              <span>{item.elementName}</span>
            </label>
          ))}
          <span className="mt-2 flex gap-2">
            <WorkingButton type="button" data-testid="document-links-save" onClick={() => void save()} disabled={busy} working={busy} workingLabel={RESULTS_ELEMENT_LINK_SAVE} className="rounded-xl bg-[#2f7d67] px-4 py-1.5 font-semibold text-white">{RESULTS_ELEMENT_LINK_SAVE}</WorkingButton>
            <button type="button" onClick={() => { setTicked(null); setFailed(""); }} disabled={busy} className="rounded-xl border border-[#2f7d67] px-4 py-1.5 font-semibold text-[#2f7d67]">{RESULTS_ELEMENT_LINK_CANCEL}</button>
          </span>
        </fieldset>
      )}
      {failed ? <p role="alert" data-testid="document-links-failed" className="mt-2 text-sm font-semibold text-[#8a4b12]">{failed}</p> : null}
    </div>
  );
}

function ExhibitNumbering({ caseId, onSaved, documentId }: {
  caseId: string;
  onSaved: () => void;
  /** One document's number, set in its own details (round of 15 Dec 2026, G4): the same proposal, tick and route. */
  documentId?: string;
}) {
  const words = EXHIBIT_NUMBERING_WORDS;
  const [rows, setRows] = useState<NumberingRow[] | null>(null);
  const [needDates, setNeedDates] = useState<NumberingRow[]>([]);
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState("");

  const post = async (body: Record<string, unknown>) => {
    const headers = await authHeaders();
    if (!headers) return { ok: false, payload: { error: "Please sign in again." } as Record<string, unknown> };
    const response = await fetch("/api/workspace/exhibit-book", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ caseId, ...body }) });
    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: response.ok && payload.success === true, payload };
  };

  const suggest = async () => {
    setBusy(true); setFailed(""); setMessage(""); setAcknowledged(false);
    try {
      const { ok, payload } = await post({ mode: "renumber-from-one", preview: true });
      if (!ok) { setFailed(String(payload.error || words.failed)); return; }
      // Always suggested in date order, for one document as for the whole list (round of 18 Dec 2026, D4: T2 got upload
      // order when each document's number was set in its own details). A number in use that moves asks for the tick first.
      setRows((payload.proposed as NumberingRow[]) ?? []);
      setNeedDates((payload.needDates as NumberingRow[]) ?? []);
    } catch { setFailed(words.failed); } finally { setBusy(false); }
  };

  // A move changes which numbers in use move, so a tick given before it no longer covers them.
  const move = (index: number, by: -1 | 1) => {
    setAcknowledged(false);
    setRows((old) => {
      if (!old) return old;
      const next = [...old];
      const to = index + by;
      if (to < 0 || to >= next.length) return old;
      [next[index], next[to]] = [next[to], next[index]];
      return next;
    });
  };

  // One document (G4): it moves to the number picked; the others keep their order.
  const placeAt = (number: number) => {
    if (!documentId) return;
    setAcknowledged(false);
    setRows((old) => (old ? placeDocumentAt(old, documentId, number) : old));
  };

  // A number already in use that this order changes (the server checks the same and asks for the tick).
  const moves = (rows ?? []).filter((row, index) => row.was !== null && row.was !== String(index + 1)).length;

  const confirm = async () => {
    if (!rows) return;
    // A document's date still open in its box is saved first, through the one path (verifyConfirmFlushes).
    if (!saveOpenEditsBeforeConfirm(setFailed)) return;
    setBusy(true); setFailed("");
    try {
      const order = rows.map((row) => row.documentId);
      const expect = rows.map((row, index) => ({ documentId: row.documentId, exhibitNumber: index + 1, exhibitSuffix: null }));
      // The numbers shown beside each document go back too: one given or moved since is refused, never ticked past.
      const shown = rows.map((row) => ({ documentId: row.documentId, was: row.was }));
      const { ok, payload } = await post({ mode: "your-order", order, expect, acknowledgeRenumber: acknowledged, shown });
      if (!ok) { setFailed([payload.error, payload.detail].filter(Boolean).join(" ") || words.failed); return; }
      setRows(null); setNeedDates([]); setMessage(words.saved);
      onSaved();
    } catch { setFailed(words.failed); } finally { setBusy(false); }
  };

  const dateOf = (row: NumberingRow) => (row.date ? formatForPerson(row.date, row.datePrecision) : "—");
  const close = () => { setRows(null); setNeedDates([]); setFailed(""); };
  const tick = moves > 0 ? (
    <>
      <p data-testid="exhibit-numbering-warning" className="mt-3 text-sm text-[#7a5418]">{renumberWarning(moves)}</p>
      <label className="mt-3 flex items-start gap-2 text-sm text-[#7a5418]">
        <input type="checkbox" data-testid="exhibit-numbering-acknowledge" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />
        <span>{words.acknowledge}</span>
      </label>
    </>
  ) : null;
  const saidAfter = (
    <>
      {message ? <p role="status" data-testid="exhibit-numbering-saved" className="mt-2 text-sm text-[#1f7f77]">{message}</p> : null}
      {failed ? <p role="alert" data-testid="exhibit-numbering-failed" className="mt-2 text-sm font-semibold text-[#8a4b12]">{failed}</p> : null}
    </>
  );

  // One document's number in its own details (G4): its number is picked from the list's numbers; every other document
  // whose number this changes, or that gets one, is named before the confirm.
  if (documentId) {
    const at = rows ? rows.findIndex((row) => row.documentId === documentId) : -1;
    const others = (rows ?? []).flatMap((row, index) => (row.documentId !== documentId && row.was !== String(index + 1) ? [{ row, now: String(index + 1) }] : []));
    return (
      <div data-testid="exhibit-numbering" data-document-id={documentId} className="mt-3">
        {rows === null ? (
          <button type="button" data-testid="exhibit-numbering-suggest" onClick={() => void suggest()} disabled={busy} className="rounded-full border border-[#2FB8AC] px-3 py-1 text-xs font-semibold text-[#1f7f77] disabled:opacity-50">
            {busy ? words.suggesting : words.setOne}
          </button>
        ) : at < 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-[#6b8078]">{needDates.some((row) => row.documentId === documentId) ? words.oneNeedsDate : words.noneToNumber}</p>
            <button type="button" onClick={close} className="rounded-full border border-[#d8e6df] px-3 py-1 text-xs">{words.cancel}</button>
          </div>
        ) : (
          <>
            <label className="block text-xs uppercase tracking-wide text-[#6b8078]">
              {words.number}
              <select data-testid="exhibit-numbering-number" value={at + 1} onChange={(event) => placeAt(Number(event.target.value))} disabled={busy} className="mt-1 w-full rounded-lg border border-[#cfe3dd] px-2 py-1 text-sm text-[#16302b]">
                {rows.map((row, index) => <option key={row.documentId} value={index + 1}>{exhibitLabel(index + 1, null)}</option>)}
              </select>
            </label>
            {others.length ? (
              <div data-testid="exhibit-numbering-others" className="mt-2 text-sm text-[#7a5418]">
                <p>{words.othersMove}</p>
                <ul className="ml-4 list-disc">
                  {others.map(({ row, now }) => <li key={row.documentId}>{row.name} ({row.was !== null ? `${words.was(row.was)}, ` : ""}{words.now(now)})</li>)}
                </ul>
              </div>
            ) : null}
            {tick}
            <div className="mt-3 flex gap-2">
              <button type="button" data-testid="exhibit-numbering-confirm" onClick={() => void confirm()} disabled={busy || (moves > 0 && !acknowledged)} className="rounded-full bg-[#2FB8AC] px-3 py-1 text-xs font-semibold text-white disabled:opacity-50">{busy ? words.saving : words.confirm}</button>
              <button type="button" onClick={close} disabled={busy} className="rounded-full border border-[#d8e6df] px-3 py-1 text-xs">{words.cancel}</button>
            </div>
          </>
        )}
        {saidAfter}
      </div>
    );
  }

  return (
    <div data-testid="exhibit-numbering" className="mt-4 rounded-2xl border border-[#e8efec] p-4">
      {rows === null ? (
        <button type="button" data-testid="exhibit-numbering-suggest" onClick={() => void suggest()} disabled={busy} className="rounded-full border border-[#2FB8AC] px-4 py-1.5 text-sm font-semibold text-[#1f7f77] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]">
          {busy ? words.suggesting : words.suggest}
        </button>
      ) : rows.length === 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-[#6b8078]">{words.noneToNumber}</p>
          <button type="button" onClick={close} className="rounded-full border border-[#d8e6df] px-4 py-1.5 text-sm">{words.cancel}</button>
        </div>
      ) : (
        <>
          <p className="text-sm text-[#6b8078]">{words.intro}</p>
          <ol className="mt-3 space-y-2">
            {rows.map((row, index) => (
              <li key={row.documentId} data-testid="exhibit-numbering-row" data-document-id={row.documentId} className="flex items-center gap-3 text-sm">
                <span className="w-8 font-semibold">{index + 1}</span>
                <span className="flex-1">{row.name} <span className="text-[#6b8078]">· {dateOf(row)}</span>{row.was !== null && row.was !== String(index + 1) ? <span className="ml-2 text-xs text-[#7a5418]">({words.was(row.was)})</span> : null}</span>
                <button type="button" aria-label={`${words.moveUp}: ${row.name}`} onClick={() => move(index, -1)} disabled={busy || index === 0} className="rounded border border-[#d8e6df] px-2 disabled:opacity-40">↑</button>
                <button type="button" aria-label={`${words.moveDown}: ${row.name}`} onClick={() => move(index, 1)} disabled={busy || index === rows.length - 1} className="rounded border border-[#d8e6df] px-2 disabled:opacity-40">↓</button>
              </li>
            ))}
          </ol>
          {tick}
          <div className="mt-3 flex gap-2">
            <button type="button" data-testid="exhibit-numbering-confirm" onClick={() => void confirm()} disabled={busy || (moves > 0 && !acknowledged)} className="rounded-full bg-[#2FB8AC] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? words.saving : words.confirm}</button>
            <button type="button" onClick={close} disabled={busy} className="rounded-full border border-[#d8e6df] px-4 py-1.5 text-sm">{words.cancel}</button>
          </div>
        </>
      )}
      {rows !== null && needDates.length ? (
        <div className="mt-3 text-sm text-[#6b8078]">
          <p>{words.needDates}</p>
          <ul className="ml-4 list-disc">{needDates.map((row) => <li key={row.documentId}>{row.name}</li>)}</ul>
        </div>
      ) : null}
      {saidAfter}
    </div>
  );
}

function ExhibitBookView({ caseId, index, onNumbered }: { caseId: string; index: ExhibitIndexEntry[]; onNumbered: () => void }) {
  const [building, setBuilding] = useState(false);
  const [failed, setFailed] = useState("");
  /*
   * The book once built (site owner, BIG TEST 1, Part 2, item 3: the building line, then the ready line with its page count,
   * Open and Download, all in EXHIBIT_BOOK_WORDS; "After building, the site's index shows the same page numbers as the PDF").
   * Kept in the page only; it is the person's evidence, so it is never cached anywhere else.
   */
  const [built, setBuilt] = useState<{ blob: Blob; url: string; pages: number; pageOf: Map<string, number> } | null>(null);
  useEffect(() => () => { if (built) URL.revokeObjectURL(built.url); }, [built]);

  const build = useCallback(async () => {
    setBuilding(true);
    setFailed("");
    setBuilt(null);
    try {
      const headers = await authHeaders();
      if (!headers) { setFailed("Please sign in again."); return; }
      // Fetched before anything is offered, tried once more, and a failure said here (fileFetch.ts; it was silent).
      const fetched = await fetchFileWithRetry(async () => `/api/workspace/exhibit-book?caseId=${caseId}`, { headers });
      if (!fetched.ok) { setFailed(fetched.message ?? EXHIBIT_BOOK_WORDS.failed); return; }
      const pages = Number(fetched.headers.get(EXHIBIT_BOOK_PAGES_HEADER) ?? "0");
      setBuilt({ blob: fetched.blob, url: URL.createObjectURL(fetched.blob), pages, pageOf: exhibitBookPagesOf(fetched.headers.get(EXHIBIT_BOOK_INDEX_HEADER)) });
    } catch {
      setFailed(EXHIBIT_BOOK_WORDS.failed);
    } finally {
      setBuilding(false);
    }
  }, [caseId]);
  // The index changed (numbering): the book built before no longer matches it.
  useEffect(() => { setBuilt(null); }, [index]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section data-keep-in-view={EXHIBIT_BOOK_BLOCK} className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-[#10231f]">Exhibit book</h2>
          <button
            type="button"
            data-testid="exhibit-book-build"
            onClick={() => void build()}
            disabled={building || index.length === 0}
            className="rounded-full bg-[#2FB8AC] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#259E94] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]"
          >
            {EXHIBIT_BOOK_WORDS.build}
          </button>
        </div>
        <WorkingNote working={building}><span data-testid="exhibit-book-building">{EXHIBIT_BOOK_WORDS.building}</span></WorkingNote>
        {failed ? <p role="alert" data-testid="exhibit-book-failed" className="mt-2 text-sm font-semibold text-[#8a4b12]">{failed}</p> : null}
        {built ? (
          <div role="status" data-testid="exhibit-book-ready" data-pages={built.pages} className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl bg-[#f1f8f6] px-4 py-3">
            <p className="text-sm font-semibold text-[#10231f]">{EXHIBIT_BOOK_WORDS.ready(built.pages)}</p>
            <a data-testid="exhibit-book-open" href={built.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#2FB8AC] px-3 py-1 text-sm font-semibold text-[#1f7f77] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]">{EXHIBIT_BOOK_WORDS.open}</a>
            <button type="button" data-testid="exhibit-book-download" onClick={() => saveFile(built.blob, "exhibit-book.pdf")} className="rounded-full bg-[#2FB8AC] px-3 py-1 text-sm font-semibold text-white hover:bg-[#259E94] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2FB8AC]">{EXHIBIT_BOOK_WORDS.download}</button>
          </div>
        ) : null}

        <p className="mt-1 text-sm text-[#6b8078]">
          Cover page and index. Page numbers are filled in when the book is built, from the
          pages as assembled.
        </p>

        <ExhibitNumbering caseId={caseId} onSaved={onNumbered} />

        <table className="mt-4 w-full border-collapse">
          <caption className="sr-only">The exhibit index: label, description, date and page.</caption>
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-[#6b8078]">
              <th scope="col" className="px-3 pb-2">Exhibit</th>
              <th scope="col" className="px-3 pb-2">Document</th>
              <th scope="col" className="px-3 pb-2">Date</th>
              <th scope="col" className="px-3 pb-2">Page</th>
            </tr>
          </thead>
          <tbody>
            {index.map((entry) => (
              <tr key={entry.label} className="border-t border-[#e8efec]">
                <th scope="row" className="px-3 py-2 text-left text-sm font-semibold">
                  {entry.label}
                </th>
                <td className="px-3 py-2 text-sm">
                  {entry.description}
                  {entry.typeLabel ? (
                    <span className="block text-xs text-[#6b8078]">{entry.typeLabel}</span>
                  ) : null}
                  {entry.suppliedSeparately ? (
                    <span className="block text-xs text-[#7a5418]">{entry.suppliedSeparately}</span>
                  ) : null}
                </td>
                <td className="px-3 py-2 text-sm">{entry.displayDate ?? "—"}</td>
                <td className="px-3 py-2 text-sm" data-testid="exhibit-index-page">{built?.pageOf.get(entry.label) ?? entry.page ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {index.length === 0 ? (
          <p className="mt-4 text-sm text-[#6b8078]">
            No exhibits yet. Give your documents exhibit numbers and they will appear here.
          </p>
        ) : null}
      </section>

      {/*
        The verified serving-documents content, beside the book.
        Stage-independent by construction: the panel takes no stage, case id or claim type,
        so it renders the same thing whatever position the case is in — which is right,
        because service obligations recur throughout a case.
      */}
      <VerifiedServingPanel className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm" />
    </div>
  );
}
