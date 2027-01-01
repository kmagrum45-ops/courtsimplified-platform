"use client";

/**
 * Case file: the whole case on one page, laid out to print or save as a PDF
 * (the browser's own "Save as PDF"), for a meeting, a duty counsel visit, or
 * the user's own binder.
 *
 * Everything on it is the user's own record: what they told us, the stage they
 * confirmed, the steps they recorded, their documents in exhibit order, the
 * deadlines worked out from dates they gave, and the titles of their drafts.
 * It adds no assessment of the case (CLAUDE.md section 3).
 *
 * Replaced /document-export and /court-package on 2026-10-04: both sat behind
 * a gate that required a "case strategy" no part of the site produces, so no
 * user could ever reach their output.
 */

import { useEffect, useState } from "react";
import { FeeLine } from "@/app/_components/NextStepPractical";
import { DecisionAttribution, DecisionCaution } from "@/app/cases/_components/CourtDecisionPanel";
import { DeadlineStandingNote } from "@/app/cases/_components/CaseWorkspace";
import type { TimelineStanding } from "@/src/lib/case-workspace/timeline";
import { caseDeadlinesShown, caseIfRightDeadline } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { togetherHref } from "@/src/lib/case-system/flow/pageAddress";
import IfRightDeadlineLine from "@/app/_components/IfRightDeadline";
import { CountedDeadline, countMyDeadlineHref } from "@/app/_components/CountedFrom";
import { shownCaseFileOfMaster } from "@/src/lib/case-system/flow/flowCaseFile";
import { storyWordsOfFile } from "@/src/lib/case-system/caseFile/caseFile";
import { CARD_TEXT } from "@/src/lib/content-library/nextStepPractical";
import { CASE_FILE_PREPARING } from "@/src/lib/case-system/copy/caseWords";
import { formatForPerson, formatMomentForPerson } from "@/src/lib/case-system/dates";
import { keyDateLines } from "../../_components/keyDateLines";
import { casePracticalOf } from "../../_components/casePractical";
import CaseFactsPanel from "../../_components/CaseFactsPanel";
import type { DecisionDetails } from "@/src/lib/case-workspace/courtDecision";

import { readCaseDrafts } from "@/src/lib/case-system/drafts/caseDrafts";
import { COURT_LABELS, authHeaders, caseTitle, useCaseHome } from "../../_components/CaseHomeContext";
import { communicationWhen, trackingLineOf, type CommunicationEntry, COMMUNICATION_LOG_NAME } from "@/src/lib/case-workspace/communicationLog";
import { WHEN_IN_YOUR_WORDS_LABEL, whenInYourWords } from "@/src/lib/case-system/events/caseEventAdapter";
import { evidenceRecordOf, type EvidenceDocumentIn } from "@/src/lib/case-system/evidence/evidenceRecord";

type EventRow = {
  id: string;
  title: string;
  description: string | null;
  occurred_at_raw: string | null;
  occurred_at_normalized: string | null;
  date_certainty: string;
  source: string;
  /** Set on a contact with the other side: listed in the Communication log section, not under the steps. */
  contact_direction?: string | null;
};

type DocumentRow = EvidenceDocumentIn & {
  id: string;
  exhibitNumber: number | null;
  exhibitSuffix: string | null;
  originalName: string;
  label: string | null;
  displayDate: string | null;
  dateConfirmedByUser: boolean;
};

/** A court decision saved from CanLII (2026-10-07): listed apart, with "Source: CanLII". */
type DecisionRow = {
  id: string;
  originalName: string;
  label: string | null;
  decision: DecisionDetails | null;
};

type TimelineItem = {
  date?: string;
  displayDate: string;
  title: string;
  source: { kind: string; description: string; rule?: string | null };
  notes?: string[];
  /** Passed, or ran on past a closed day: the Overview card's words (route: deadlineStandingFor). */
  standing?: TimelineStanding;
};

function whenText(event: EventRow): string {
  if (event.date_certainty === "exact" && event.occurred_at_normalized) return formatMomentForPerson(`${event.occurred_at_normalized}T12:00:00`);
  if (event.occurred_at_raw) return `${event.occurred_at_raw} (approximate)`;
  return "No date recorded";
}

export default function CaseFileSection() {
  const { caseRecord, stepId, record, courtPath, responding } = useCaseHome();
  const master = (caseRecord.master_result ?? {}) as Record<string, unknown>;
  const drafts = readCaseDrafts(master);
  // The one record the case page shows (flowCaseFile.ts shownCaseFileOfMaster; Part 1.4, round of 10 Dec 2026: "Read the one
  // case record"): the story and the documents' links read it. Every fact line (the parties, the amounts, what the person
  // wants, where the case is) is printed by CaseFactsPanel, the case page's own lines (D2, round of 15 Dec 2026).
  const file = shownCaseFileOfMaster(caseRecord.master_result, courtPath);
  const keyDates = keyDateLines(record);
  // The step's fees, from the one owner with the case's own inputs, as the Forms tab and the next-step card list them
  // (casePractical.ts; D2 part 2, site owner, 16 Dec 2026: "a short line from the same owner, not the whole block").
  const fees = casePracticalOf({ master: caseRecord.master_result, courtPath, stepId, city: record.city, responding }).practical?.fees ?? [];

  const [events, setEvents] = useState<EventRow[] | null>(null);
  // The Communication log's entries, listed with the steps (site owner, 15 Dec 2026, C4).
  const [communications, setCommunications] = useState<CommunicationEntry[]>([]);
  const [documents, setDocuments] = useState<DocumentRow[] | null>(null);
  const [decisions, setDecisions] = useState<DecisionRow[]>([]);
  // The timeline route's counted items: read only for a deadline's standing (passed, a closed day), in the card's words.
  const [deadlines, setDeadlines] = useState<TimelineItem[] | null>(null);
  // The deadlines themselves: the one source the case page shows too (stepDeadlines.ts caseDeadlinesShown; Chrome check of
  // #544, F4: the next-step card said 3 March 2028, this page "None yet"). The count is the card's; nothing is counted here.
  const counted = caseDeadlinesShown(master, courtPath, stepId || null);
  // A day the story writes outright says the deadline it would give (stepDeadlines.ts ifRightDeadline), beside any counted
  // ones (it leaves out a deadline already counted), as the header, dashboard and Timeline say it.
  // Civil and family used to show here, when nothing was counted, the full answer's deadline text over the person's dates
  // (the step-answer route): a second count, with its own dates and every notice on the step. Deleted in the round of
  // 10 Dec 2026, 1.1 ("stepDeadlines.ts is the one owner"); caseDeadlines counts those dates (page review, 2026-10-06).
  const ifRight = caseIfRightDeadline(master, courtPath, stepId || null);

  useEffect(() => {
    void (async () => {
      const headers = await authHeaders();
      if (!headers) {
        // Signed out mid-visit: nothing more is coming, so stop saying
        // "Working out your deadlines…" and "Preparing…" (review 2026-10-13).
        setEvents([]);
        setDocuments([]);
        setDeadlines([]);
        return;
      }
      const id = encodeURIComponent(caseRecord.id);
      const [eventsBody, documentsBody, timelineBody, communicationsBody] = await Promise.all([
        fetch(`/api/cases/events?caseId=${id}`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${id}&view=documents`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${id}&view=timeline`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${id}&view=communications`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      setCommunications((communicationsBody?.entries ?? []) as CommunicationEntry[]);
      setEvents((eventsBody?.events ?? []) as EventRow[]);
      setDocuments([...((documentsBody?.dated ?? []) as DocumentRow[]), ...((documentsBody?.dateNeeded ?? []) as DocumentRow[])]);
      setDecisions((documentsBody?.decisions ?? []) as DecisionRow[]);
      setDeadlines(((timelineBody?.items ?? []) as TimelineItem[]).filter((item) => item.source.kind === "computed"));
    })();
  }, [caseRecord.id]);

  const loaded = events !== null && documents !== null && deadlines !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="max-w-2xl text-sm text-[#4f685f]">
          Your case on one page. Print it, or choose &ldquo;Save as PDF&rdquo; in the print window to keep a copy.
        </p>
        <button
          type="button"
          disabled={!loaded}
          onClick={() => window.print()}
          className="rounded-xl bg-[#2f7d67] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loaded ? "Print or save as PDF" : "Preparing…"}
        </button>
      </div>

      <article data-testid="case-file" className="rounded-3xl border border-[#d8e6df] bg-white p-8 text-[#10231f] print:rounded-none print:border-0 print:p-0">
        <header className="border-b border-[#e3efe9] pb-4">
          <p className="text-sm text-[#4f685f]">{(caseRecord.court_path && COURT_LABELS[caseRecord.court_path]) || "Court not chosen yet"}</p>
          <h2 className="mt-1 text-2xl font-bold">{caseTitle(caseRecord)}</h2>
          <p className="mt-1 text-sm text-[#4f685f]">Printed {formatMomentForPerson(new Date().toISOString())}</p>
        </header>

        {/* Every fact the case holds, the same lines as the case page and the Forms tab (CaseFactsPanel; D2, round of 15 Dec
            2026: court office, claim number, both parties with addresses, the own claim and whom it is against, the conference
            with its time), printed with no links or buttons. */}
        <FileSection title="What we have so far">
          <CaseFactsPanel printed />
        </FileSection>

        {/* The fee, one short line each: the fee's own label and amount (the next-step card's "What it costs" items), without
            its source, notes or waiver (D2 part 2); under its own heading, never under the fact lines' last group, "Your evidence"
            (retest of test B, 27 Dec 2026, item 10). */}
        {fees.length ? (
          <FileSection title={CARD_TEXT.costs}>
            <ul className="space-y-1" data-testid="case-file-fees">
              {/* One line each, the next-step card's own (NextStepPractical.tsx FeeLine): the label, the amount and, before a fee changes,
                  "From Friday, January 1, 2027: $117." with its source (the owner's R94, 29 Dec 2026, replacing the D2 line of 16 Dec). */}
              {fees.map((fee) => <li key={fee.id} data-fact="fee" data-fee={fee.id}><FeeLine fee={fee} /></li>)}
            </ul>
          </FileSection>
        ) : null}

        {/* The case's dates, each with its time when it was given with one, as the Timeline lists them (keyDateLines; round of
            15 Dec 2026, C3: the conference's "1:30 p.m." was not on this page). */}
        {keyDates.length ? (
          <FileSection title="Key dates in your case">
            <ul className="space-y-1" data-testid="case-file-key-dates">
              {keyDates.map((line) => <li key={line.id} data-testid="case-file-key-date" data-date={line.date}><strong>{line.shown}</strong>: {line.label}</li>)}
            </ul>
          </FileSection>
        ) : null}

        <FileSection title="Deadlines worked out from your dates">
          {counted.length && deadlines !== null ? (
            <ul className="space-y-2" data-testid="case-file-deadlines">
              {counted.map((counted) => {
                const item = deadlines.find((entry) => entry.date === counted.date);
                return (
                  // The one deadline line, with its "Counted from" line from the one builder (site owner, 31 Dec 2026); the
                  // standing note below it, in the same words as the Overview card and the Timeline (walkthrough 2026-10-14, SW).
                  <CountedDeadline key={counted.id} testId="case-file-deadline" id={counted.id} date={counted.date} found={counted.countedFrom} countHref={countMyDeadlineHref(caseRecord.id)} after={item?.standing ? <DeadlineStandingNote standing={item.standing} /> : null}>
                    <strong>{formatForPerson(counted.date)}</strong>: {counted.what}
                  </CountedDeadline>
                );
              })}
            </ul>
          ) : null}
          {/* A day the story writes outright, not yet confirmed: the deadline it would give, as conditional (site owner,
              9 Dec 2026, decision 1 after #715), never the empty-deadlines line below for a day the case already holds. Beside
              the counted ones too, as on every other tab (round of 10 Dec 2026, 1.1; ifRightDeadline leaves out a deadline
              already counted). */}
          {ifRight ? (
            <IfRightDeadlineLine found={ifRight} href={togetherHref({ caseId: caseRecord.id, flowId: null }, caseRecord.court_path)} className={counted.length ? "mt-2 text-[#8a4b12]" : "text-[#8a4b12]"} />
          ) : null}
          {ifRight || (counted.length && deadlines !== null) ? null : deadlines === null ? (
            // Still being counted: "None yet" here was read as the dates being
            // lost (walkthrough 2026-10-13, R5, captured while "Preparing…").
            <p data-testid="case-file-deadlines-loading">Working out your deadlines from the dates you gave…</p>
          ) : (
            <p data-testid="case-file-no-deadlines">
              {caseRecord.court_path === "small-claims"
                ? "None yet. Give the dates asked for under \u201cYour next step\u201d on the Overview tab, and the deadlines for your step are worked out for you."
                : "None yet. Give the dates asked for under \u201cYour next step\u201d on the Overview tab, and the deadline for your step is worked out for you."}
            </p>
          )}
        </FileSection>

        <FileSection title="What happened, in your words">
          {/* The story from the case file's one owner (caseFile.ts storyWordsOfFile: the saved story in the person's words, else an older intake's),
              never the older intake field alone: it said "Not recorded." while the story was saved (Part 1.4). */}
          <p className="whitespace-pre-line" data-testid="case-file-story">{storyWordsOfFile(file).trim() || "Not recorded."}</p>
        </FileSection>

        <FileSection title="Steps you recorded">
          {events?.some((event) => !event.contact_direction) ? (
            <ul className="space-y-2">
              {/* The events that are not contacts, oldest first as the events route gives them (eventsOldestFirst); a contact with
                  the other side is listed once, in the Communication log section below (E7; BIG TEST 1, item 4). */}
              {events.filter((event) => !event.contact_direction).map((event) => (
                <li key={event.id}>
                  <strong>{whenText(event)}</strong>: {event.title}
                  {event.description ? ` — ${event.description}` : ""}
                  {whenInYourWords(event) ? <span data-testid="case-file-event-words"> ({WHEN_IN_YOUR_WORDS_LABEL}: {whenInYourWords(event)})</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            // Before the records arrive, never "Nothing recorded yet" (round "BIG TEST 1", 8b).
            <p data-testid="case-file-steps-empty">{loaded ? "Nothing recorded yet." : CASE_FILE_PREPARING}</p>
          )}
        </FileSection>

        <FileSection title={COMMUNICATION_LOG_NAME}>
          {communications.length ? (
            <ul className="space-y-2" data-testid="case-file-communication-log">
              {/* Each entry oldest first (buildCommunicationLog), with its document by exhibit and label (D5), through the same owner as the Timeline. */}
              {communications.map((entry) => (
                <li key={entry.id} data-testid="case-file-communication">
                  <strong>{communicationWhen(entry)}</strong>: {entry.headline}{entry.summary ? ` — ${entry.summary}` : ""}
                  {trackingLineOf(entry.trackingNumber) ? <span data-testid="communication-entry-tracking">. {trackingLineOf(entry.trackingNumber)}</span> : null}
                  {entry.documentLine ? <span data-testid="communication-entry-document"> ({entry.documentLine})</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p data-testid="case-file-communications-empty">{loaded ? "Nothing recorded yet." : CASE_FILE_PREPARING}</p>
          )}
        </FileSection>

        <FileSection title="Documents">
          {documents?.length ? (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#e3efe9]">
                  <th className="py-1 pr-3">Exhibit</th>
                  <th className="py-1 pr-3">Document</th>
                  <th className="py-1 pr-3">Date</th>
                  <th className="py-1">Linked to</th>
                </tr>
              </thead>
              <tbody>
                {/* The case's evidence from the one record (evidenceRecord.ts; round of 15 Dec 2026, A1): each document by what
                    it is (its label, else its type), never its file name, with the checklist items it is linked to. */}
                {evidenceRecordOf(file, documents).documents.map((doc) => (
                  <tr key={doc.id} data-testid="case-file-document" className="border-b border-[#f0f5f3]">
                    <td className="py-1 pr-3">{doc.exhibit ?? "—"}</td>
                    <td className="py-1 pr-3">{doc.label}{doc.typeLabel && doc.typeLabel !== doc.label ? ` (${doc.typeLabel})` : ""}</td>
                    <td className="py-1 pr-3">
                      {doc.dateWords ?? "Date needed"}
                      {doc.dateWords && !documents.find((row) => row.id === doc.id)?.dateConfirmedByUser ? " (not confirmed)" : ""}
                    </td>
                    <td className="py-1">{doc.linkedTo.length ? doc.linkedTo.join("; ") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p data-testid="case-file-documents-empty">{loaded ? "No documents saved yet." : CASE_FILE_PREPARING}</p>
          )}
        </FileSection>

        {decisions.length ? (
          <FileSection title="Court decisions you saved for your research">
            <ul className="space-y-2">
              {decisions.map((item) => (
                <li key={item.id}>
                  <span className="block">{item.decision?.caseName?.trim() || item.label?.trim() || item.originalName}</span>
                  <DecisionAttribution details={item.decision} />
                </li>
              ))}
            </ul>
            <DecisionCaution />
          </FileSection>
        ) : null}

        <FileSection title="Your drafts">
          {drafts.length ? (
            <ul className="space-y-1">
              {drafts.map((draft) => (
                <li key={draft.id}>
                  {draft.title || "Untitled draft"} (updated {formatMomentForPerson(draft.updatedAt)})
                </li>
              ))}
            </ul>
          ) : (
            <p>No drafts yet.</p>
          )}
        </FileSection>

        <p className="mt-8 border-t border-[#e3efe9] pt-4 text-xs text-[#4f685f]">
          Prepared with CourtSimplified from what you recorded. CourtSimplified guides you through the court process but is
          not your lawyer. Check each date and rule against its official source before you rely on it.
        </p>
      </article>
    </div>
  );
}

function FileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 break-inside-avoid">
      <h3 className="text-lg font-bold">{title}</h3>
      <div className="mt-2 text-sm leading-6">{children}</div>
    </section>
  );
}
