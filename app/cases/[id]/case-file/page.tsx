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
import { recordedDateAnswers } from "@/src/lib/case-system/caseRecord";
import { DecisionAttribution, DecisionCaution } from "@/app/cases/_components/CourtDecisionPanel";
import { DeadlineStandingNote } from "@/app/cases/_components/CaseWorkspace";
import type { TimelineStanding } from "@/src/lib/case-workspace/timeline";
import { caseDeadlines, caseIfRightDeadline } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { togetherHref } from "@/src/lib/case-system/flow/pageAddress";
import IfRightDeadlineLine from "@/app/_components/IfRightDeadline";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { flowCaseFileOf } from "@/src/lib/case-system/flow/flowCaseFile";
import { readCheckpoint } from "@/src/lib/case-system/intakeCheckpoint";
import { slotText } from "@/src/lib/case-system/caseFile/caseFile";
import { formatForCourt } from "@/src/lib/case-system/dates";
import type { DecisionDetails } from "@/src/lib/case-workspace/courtDecision";

import { getStageLabel } from "../../../builder/_components/builderTypes";
import { readCaseDrafts } from "@/src/lib/case-system/drafts/caseDrafts";
import { findStage, type StagePathway } from "@/src/lib/case-system/stage-map/stageMap";
import { caseStageWords } from "@/src/lib/case-system/caseStep";
import { COURT_LABELS, authHeaders, caseTitle, formatDate, useCaseHome } from "../../_components/CaseHomeContext";
import { userStory } from "@/src/lib/case-system/userStory";
import { answerWords } from "@/src/lib/case-system/caseFile/unsureAnswer";
import { storyNotesForPage } from "@/src/lib/case-system/flow/storyNotes";

type EventRow = {
  id: string;
  title: string;
  description: string | null;
  occurred_at_raw: string | null;
  occurred_at_normalized: string | null;
  date_certainty: string;
};

type DocumentRow = {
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
  if (event.date_certainty === "exact" && event.occurred_at_normalized) return formatDate(`${event.occurred_at_normalized}T12:00:00`);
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
  // Who the other side is when no name is given ("your client (name not given)") comes from the builder the case page
  // reads (flowCaseFileOf), so this page says it in the same words (B0 answer 3, 8 Dec 2026).
  const file = { ...caseFileOfMaster(caseRecord.master_result, courtPath), otherPartyDescribed: flowCaseFileOf(courtPath ? readCheckpoint(master.intakeCheckpoint, courtPath) : null, master, true).otherPartyDescribed };
  // The other party from its one owner (#679); the two amounts from theirs (#684).
  const fileWords = (fact: "amount") => (file[fact].state === "answered" && !file[fact].removed ? slotText(file[fact], formatForCourt) : "");
  const otherParty = otherPartyOf(file);
  const claims = claimsOf(file);
  // This page's story notes: each sentence of the story quoted once, in the order the lines are shown (flow/storyNotes.ts).
  const notes = storyNotesForPage();
  const names = { you: partyNames(file.parties.recorded ? file.parties.list.filter((party) => party.you) : [], { you: record.yourName }).you, others: otherParty.names };
  // The chosen step, or the one the confirmed stage points to (Phase 1).
  const step = stepId ? findStage(stepId) : undefined;

  const [events, setEvents] = useState<EventRow[] | null>(null);
  const [documents, setDocuments] = useState<DocumentRow[] | null>(null);
  const [decisions, setDecisions] = useState<DecisionRow[]>([]);
  // The timeline route's counted items: read only for a deadline's standing (passed, a closed day), in the card's words.
  const [deadlines, setDeadlines] = useState<TimelineItem[] | null>(null);
  // The deadlines themselves: the one source the case page shows too (stepDeadlines.ts caseDeadlines; Chrome check of
  // #544, F4: the next-step card said 3 March 2028, this page "None yet"). The count is the card's; nothing is counted here.
  const counted = caseDeadlines(master, courtPath, stepId || null);
  // With nothing counted, a day the story writes outright says the deadline it would give (stepDeadlines.ts ifRightDeadline).
  const ifRight = counted.length ? null : caseIfRightDeadline(master, courtPath, stepId || null);
  // Civil and family: the step's deadline section counted from the dates the
  // user gave on the Overview (page review, 2026-10-06: the printed file said
  // deadlines were only shown as periods, even after a date was given).
  const [stepDeadline, setStepDeadline] = useState<string | null>(null);
  // Every date the person gave, in the guided questions or on the Overview
  // (the one case record; walkthrough R5: guided-only dates were ignored here).
  const givenDates = recordedDateAnswers(record);
  const givenKey = JSON.stringify(givenDates);
  const datesGiven = Object.keys(givenDates).length > 0;

  useEffect(() => {
    if (caseRecord.court_path === "small-claims" || !stepId || !datesGiven) return;
    void (async () => {
      const response = await fetch("/api/case/stage-answer", {
        method: "POST",
        headers: await authHeaders() ?? {},
        body: JSON.stringify({
          caseId: caseRecord.id,
          stageId: stepId,
          courtPath: caseRecord.court_path,
          confirmedFacts: {},
          dateAnswers: givenDates,
          // The dates the step page kept from the story (casePosition datesFromStory): the deadline says so (B6).
          datesFromStory: position.datesFromStory ?? [],
        }),
      }).catch(() => null);
      const body = response?.ok ? await response.json() : null;
      const sections = (body?.answer?.sections ?? []) as { heading: string; text: string }[];
      setStepDeadline(sections.find((section) => /deadline/i.test(section.heading))?.text ?? null);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseRecord.court_path, stepId, givenKey, datesGiven]);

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
      const [eventsBody, documentsBody, timelineBody] = await Promise.all([
        fetch(`/api/cases/events?caseId=${id}`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${id}&view=documents`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/workspace/organisation?caseId=${id}&view=timeline`, { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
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
          <p className="mt-1 text-sm text-[#4f685f]">Printed {formatDate(new Date().toISOString())}</p>
        </header>

        <FileSection title="Where the case is">
          <p>{caseStageWords(caseRecord.master_result, caseRecord.court_path as StagePathway | null) ?? (position.confirmedStage ? getStageLabel(position.confirmedStage) : "Not confirmed yet.")}</p>
          {/* The step is named once: above when it is the step picked, else here. */}
          {step && caseStageWords(caseRecord.master_result, caseRecord.court_path as StagePathway | null) !== step.title ? <p className="mt-1">Exact step: {step.userQuestion}</p> : null}
        </FileSection>

        <FileSection title="Deadlines worked out from your dates">
          {counted.length && deadlines !== null ? (
            <ul className="space-y-2" data-testid="case-file-deadlines">
              {counted.map((counted) => {
                const item = deadlines.find((entry) => entry.date === counted.date);
                return (
                  <li key={counted.id} data-testid="case-file-deadline" data-deadline={counted.date} data-deadline-id={counted.id}>
                    <strong>{formatForCourt(counted.date)}</strong>: {counted.what}
                    {/* The same words as the Overview card and the Timeline (walkthrough 2026-10-14, SW). */}
                    {item?.standing ? <DeadlineStandingNote standing={item.standing} /> : null}
                  </li>
                );
              })}
            </ul>
          ) : stepDeadline ? (
            <p className="whitespace-pre-line">{stepDeadline}</p>
          ) : ifRight ? (
            // A day the story writes outright, not yet confirmed: the deadline it would give, as conditional (site owner,
            // 9 Dec 2026, decision 1 after #715), never the empty-deadlines line below for a day the case already holds.
            <IfRightDeadlineLine found={ifRight} href={togetherHref({ caseId: caseRecord.id, flowId: null }, caseRecord.court_path)} className="text-[#8a4b12]" />
          ) : deadlines === null ? (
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
              {[names.you && `You: ${names.you}`, (names.others.length || otherParty.described) && `${otherParty.label}: ${otherParty.words || otherParty.described}`].filter(Boolean).join(" · ")}
            </p>
          ) : null}
          {fileWords("amount") ? <p className="mb-2" data-testid="case-file-amount" data-fact="amount" data-claim="own">Amount: {fileWords("amount")}{file.amount.storyPending ? ` ${notes.pending(file.amount.storyPending, fileWords("amount"))}` : ""}</p> : null}
          {claims.against ? <p className="mb-2" data-testid="case-file-amount-against" data-fact="amount" data-claim="against">{AMOUNT_AGAINST_LABEL}: {claims.against.value}{file.storyPendingAnswers?.claimAgainst ? ` ${notes.pending(file.storyPendingAnswers.claimAgainst, claims.against.value)}` : claims.against.confirmed ? "" : ` ${notes.offered(claims.against.quote, claims.against.value)}`}</p> : null}
          <p className="whitespace-pre-line">{userStory(intake) || "Not recorded."}</p>
          {/* "I do not know yet" is never shown as what the person wants (unsureAnswer.ts answerWords). */}
          {answerWords(intake.goal) ? (
            <p className="mt-3 whitespace-pre-line">
              <strong>What you want:</strong> {answerWords(intake.goal)}
            </p>
          ) : null}
        </FileSection>

        <FileSection title="Steps you recorded">
          {events?.length ? (
            <ul className="space-y-2">
              {events.map((event) => (
                <li key={event.id}>
                  <strong>{whenText(event)}</strong>: {event.title}
                  {event.description ? ` — ${event.description}` : ""}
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
                  <th className="py-1">Date</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-[#f0f5f3]">
                    <td className="py-1 pr-3">{doc.exhibitNumber !== null ? `${doc.exhibitNumber}${doc.exhibitSuffix ?? ""}` : "—"}</td>
                    <td className="py-1 pr-3">{doc.label?.trim() || doc.originalName}</td>
                    <td className="py-1">
                      {doc.displayDate ?? "Date needed"}
                      {doc.displayDate && !doc.dateConfirmedByUser ? " (not confirmed)" : ""}
                    </td>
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
                  {draft.title || "Untitled draft"} (updated {formatDate(draft.updatedAt)})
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
