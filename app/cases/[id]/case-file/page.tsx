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
import { AMOUNT_AGAINST_LABEL, claimsOf } from "@/src/lib/case-system/caseFile/amounts";
import { partyNames } from "@/src/lib/case-system/parties/parties";
import { otherPartyOf } from "@/src/lib/case-system/caseFile/otherParty";
import { DecisionAttribution, DecisionCaution } from "@/app/cases/_components/CourtDecisionPanel";
import { DeadlineStandingNote } from "@/app/cases/_components/CaseWorkspace";
import type { TimelineStanding } from "@/src/lib/case-workspace/timeline";
import { caseDeadlinesShown, caseIfRightDeadline } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { togetherHref } from "@/src/lib/case-system/flow/pageAddress";
import IfRightDeadlineLine from "@/app/_components/IfRightDeadline";
import { shownCaseFileOfMaster } from "@/src/lib/case-system/flow/flowCaseFile";
import { heldWordsOf } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { slotText, storyWordsOfFile } from "@/src/lib/case-system/caseFile/caseFile";
import { formatForPerson, formatMomentForPerson } from "@/src/lib/case-system/dates";
import { keyDateLines } from "../../_components/keyDateLines";
import type { DecisionDetails } from "@/src/lib/case-workspace/courtDecision";

import { getStageLabel } from "../../../builder/_components/builderTypes";
import { readCaseDrafts } from "@/src/lib/case-system/drafts/caseDrafts";
import { findStage, type StagePathway } from "@/src/lib/case-system/stage-map/stageMap";
import { caseStageWords } from "@/src/lib/case-system/caseStep";
import { COURT_LABELS, authHeaders, caseTitle, useCaseHome } from "../../_components/CaseHomeContext";
import { answerWords } from "@/src/lib/case-system/caseFile/unsureAnswer";
import { communicationWhen, eventDayOf, recordedSteps, type CommunicationEntry } from "@/src/lib/case-workspace/communicationLog";
import { storyNotesForPage } from "@/src/lib/case-system/flow/storyNotes";
import { evidenceRecordOf, type EvidenceDocumentIn } from "@/src/lib/case-system/evidence/evidenceRecord";

type EventRow = {
  id: string;
  title: string;
  description: string | null;
  occurred_at_raw: string | null;
  occurred_at_normalized: string | null;
  date_certainty: string;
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
  const { caseRecord, position, stepId, record, courtPath } = useCaseHome();
  const master = (caseRecord.master_result ?? {}) as Record<string, unknown>;
  const intake = (master.intakeData ?? {}) as { facts?: string; goal?: string; yourName?: string; otherParty?: string };
  const drafts = readCaseDrafts(master);
  // The amount and the other party, read from the case file (the one reader "What we have so far" uses): shown when
  // recorded, nothing when not (Chrome check of #545 at 7bce410, 1.6c: no amount line here after three changes).
  // The one record the case page shows (flowCaseFile.ts shownCaseFileOfMaster; Part 1.4, round of 10 Dec 2026: "Read the one
  // case record"): what the story states comes with it, so this page and the Overview show the same amount, other side and
  // story. It joined caseFileOfMaster with the shown file for who the other side is only (B0 answer 3, 8 Dec 2026), so an
  // amount the reading held showed on the Overview and not here.
  const file = shownCaseFileOfMaster(caseRecord.master_result, courtPath);
  const keyDates = keyDateLines(record);
  // The other party from its one owner (#679); the two amounts from theirs (#684).
  const fileWords = (fact: "amount" | "wants") => (file[fact].state === "answered" && !file[fact].removed ? slotText(file[fact], (iso) => formatForPerson(iso)) : "");
  // What the person wants: the case file's (their answer, or the story's words with their note); an older intake's goal only
  // when the file holds nothing (heldWordsOf): a removal or "not sure" never brings the older copy back. Its note is made
  // where the line is drawn, so the page's story notes quote each sentence once, in order.
  const wants = heldWordsOf(file, "wants").held ? answerWords(fileWords("wants")) : answerWords(intake.goal);
  const otherParty = otherPartyOf(file);
  const claims = claimsOf(file);
  // This page's story notes: each sentence of the story quoted once, in the order the lines are shown (flow/storyNotes.ts).
  const notes = storyNotesForPage();
  const names = { you: partyNames(file.parties.recorded ? file.parties.list.filter((party) => party.you) : [], { you: record.yourName }).you, others: otherParty.names };
  // The chosen step, or the one the confirmed stage points to (Phase 1).
  const step = stepId ? findStage(stepId) : undefined;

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

        <FileSection title="Where the case is">
          <p>{caseStageWords(caseRecord.master_result, caseRecord.court_path as StagePathway | null) ?? (position.confirmedStage ? getStageLabel(position.confirmedStage) : "Not confirmed yet.")}</p>
          {/* The step is named once: above when it is the step picked, else here. */}
          {step && caseStageWords(caseRecord.master_result, caseRecord.court_path as StagePathway | null) !== step.title ? <p className="mt-1">Exact step: {step.userQuestion}</p> : null}
        </FileSection>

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
                  <li key={counted.id} data-testid="case-file-deadline" data-deadline={counted.date} data-deadline-id={counted.id}>
                    <strong>{formatForPerson(counted.date)}</strong>: {counted.what}
                    {/* The same words as the Overview card and the Timeline (walkthrough 2026-10-14, SW). */}
                    {item?.standing ? <DeadlineStandingNote standing={item.standing} /> : null}
                  </li>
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
          {/* Names from the one case record (Step 2A, 2026-10-12): civil keeps
              them in civilInput, so reading intakeData alone left them blank. */}
          {/* The parties from the one function (parties.ts partyNames): each party its own name (Chrome milestone test of
              #550, row 21: "Other side" named only the first defendant). */}
          {names.you || names.others.length || otherParty.described ? (
            <p className="mb-2" data-testid="case-file-parties" data-fact="otherParty">
              {names.you ? `You: ${names.you}` : null}
              {names.you && (names.others.length || otherParty.described) ? " · " : null}
              {/* The other party's name alone is marked (data-party-name): the element the cross-page check reads (owner, 15 Dec 2026). */}
              {names.others.length || otherParty.described ? <>{otherParty.label}: {otherParty.words ? <span data-fact="otherParty" data-party-name="">{otherParty.words}</span> : otherParty.described}</> : null}
            </p>
          ) : null}
          {fileWords("amount") ? <p className="mb-2" data-testid="case-file-amount" data-fact="amount" data-claim="own">Amount: {fileWords("amount")}{file.amount.storyPending ? ` ${notes.pending(file.amount.storyPending, fileWords("amount"))}` : file.amount.source?.kind === "story" && !file.amount.confirmed ? ` ${notes.offered(file.amount.source.quote, fileWords("amount"))}` : ""}</p> : null}
          {claims.against ? <p className="mb-2" data-testid="case-file-amount-against" data-fact="amount" data-claim="against">{AMOUNT_AGAINST_LABEL}: {claims.against.value}{file.storyPendingAnswers?.claimAgainst ? ` ${notes.pending(file.storyPendingAnswers.claimAgainst, claims.against.value)}` : claims.against.confirmed ? "" : ` ${notes.offered(claims.against.quote, claims.against.value)}`}</p> : null}
          {/* The story from the case file's one owner (caseFile.ts storyWordsOfFile: the saved story in the person's words, else an older intake's),
              never the older intake field alone: it said "Not recorded." while the story was saved (Part 1.4). */}
          <p className="whitespace-pre-line" data-testid="case-file-story">{storyWordsOfFile(file).trim() || "Not recorded."}</p>
          {/* "I do not know yet" is never shown as what the person wants (unsureAnswer.ts answerWords). */}
          {wants ? (
            <p className="mt-3 whitespace-pre-line" data-testid="case-file-wants" data-fact="wants">
              <strong>What you want:</strong> {wants}
              {fileWords("wants") && file.wants.storyPending ? ` ${notes.pending(file.wants.storyPending, wants)}` : fileWords("wants") && file.wants.source?.kind === "story" && !file.wants.confirmed ? ` ${notes.offered(file.wants.source.quote, wants)}` : ""}
            </p>
          ) : null}
        </FileSection>

        <FileSection title="Steps you recorded">
          {events?.length || communications.length ? (
            <ul className="space-y-2">
              {/* Events and log entries in one list, by the day each happened (communicationLog.ts recordedSteps). */}
              {recordedSteps(events ?? [], eventDayOf, communications).map((step) => step.kind === "event" ? (
                <li key={step.event.id}>
                  <strong>{whenText(step.event)}</strong>: {step.event.title}
                  {step.event.description ? ` — ${step.event.description}` : ""}
                </li>
              ) : (
                <li key={step.entry.id} data-testid="case-file-communication">
                  <strong>{communicationWhen(step.entry)}</strong>: {step.entry.headline} — {step.entry.summary}
                </li>
              ))}
            </ul>
          ) : (
            <p>Nothing recorded yet.</p>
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
            <p>No documents saved yet.</p>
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
