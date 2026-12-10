"use client";

/**
 * Confirms, corrects or rejects the procedural events read out of the intake
 * narrative.
 *
 * WHERE THIS SITS AND WHY. Directly after the case overview and BEFORE the
 * Statement of Claim surface. A user should settle what actually happened
 * before drafting anything from it: the draft is built on the record, so the
 * record is the thing to get right first. It is also the only screen that
 * writes to case_events, and everything downstream — deriveCaseStage, the
 * procedural engine, form routing — reads from there.
 *
 * A CANDIDATE IS NOT AN EVENT. Each row below is a sentence from the user's own
 * story that MIGHT describe a procedural event. The parser does not classify it
 * — it assigns no rule and no type — so the user chooses. Confirming writes a
 * case_events row with source "confirmed-from-narrative" and the sentence kept
 * in narrative_basis, so what was read into their story stays visible.
 *
 * SILENCE IS NOT "NO". A candidate left unanswered stays unanswered forever.
 * There is no expiry, no "dismiss all", and no implicit rejection when the user
 * navigates away — the schema has nowhere to record that they did not answer,
 * and this screen must not invent one. The note at the bottom says so to the
 * user rather than leaving them to guess.
 */

import { useCallback, useEffect, useState } from "react";
import { EVENT_TO_DATE_QUESTION, dateInSentence } from "@/src/lib/case-system/casePosition";
import { suggestedEventForSentence } from "@/src/lib/case-system/events/stepEvent";
import { candidatesStillInText } from "@/src/lib/case-system/events/caseEventCandidates";

import { supabase } from "../../../src/lib/supabase/client";
import {
  CASE_EVENT_TYPES,
  type CaseEventType,
} from "../../../src/lib/case-system/events/caseEventTypes";
import { WorkingButton } from "@/app/_components/Working";
import { UseSuggestion } from "@/app/_components/UseSuggestion";
import { saveOpenEditsBeforeConfirm } from "../../_components/openEdits";

type CandidateState = "confirmed" | "dismissed" | "unanswered";

type ResolvedCandidate = {
  transientId: string;
  title: string;
  narrativeBasis: string;
  fingerprint: string;
  state: CandidateState;
  confirmedEventId?: string;
  dismissalId?: string;
};

type Draft = {
  eventType: CaseEventType | "";
  title: string;
  occurredAtRaw: string;
  occurredAtNormalized: string;
  dateCertainty: "exact" | "approximate" | "unknown";
  /** The kind of step suggested for this sentence, OFFERED (never pre-selected, owner 31 Oct); gone once they choose. */
  suggestedType?: CaseEventType;
  /** Why that kind is suggested, shown with the offer. */
  suggestedBasis?: string;
};

/** The step the person confirmed, by stage-map id and its name as the Timeline shows it. */
export type ConfirmedStep = { id: string; title: string; chosen?: boolean };

export function emptyDraft(
  candidate: Pick<ResolvedCandidate, "title" | "narrativeBasis">,
  confirmedStep: ConfirmedStep | null = null,
): Draft {
  // The date the person wrote in this sentence is filled in, not asked again
  // (dateInSentence: a full date fills the picker, a date without a year only
  // the words). They still press "Record this".
  const written = dateInSentence(candidate.narrativeBasis);
  /*
   * A sentence naming the event of the step they confirmed is offered as
   * that kind of step (walkthrough 2026-10-13, R6: "I won my small claims
   * case" was asked "What kind of step was this?" after "Judgment obtained,
   * unpaid" was confirmed). OFFERED with where it came from, never pre-selected
   * (owner, 31 Oct): one click on "Use the suggestion" chooses it (and the date the
   * case holds for that kind), and it is recorded only on "Record this" (CLAUDE.md s. 4).
   */
  const suggestion = suggestedEventForSentence(candidate.narrativeBasis, confirmedStep);
  return {
    eventType: "",
    title: candidate.title,
    occurredAtRaw: written?.raw ?? "",
    occurredAtNormalized: written?.iso ?? "",
    dateCertainty: written?.iso ? "exact" : written ? "approximate" : "unknown",
    ...(suggestion ? { suggestedType: suggestion.eventType, suggestedBasis: suggestion.basis } : {}),
  };
}

async function authHeaders(): Promise<Record<string, string> | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.access_token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }
    : null;
}

export default function EventCandidateSurface({
  caseId,
  onRecorded,
  recordedDates = {},
  confirmedStep = null,
  currentText,
}: {
  caseId: string;
  /**
   * The story (and Timeline) as they are now. A sentence is offered only while it
   * is still in them: after a story change the saved case still held the OLD
   * sentences until analysed again, and quoted them (re-test 2026-10-18).
   */
  currentText?: string;
  /**
   * The step the person confirmed. A sentence that names the event of that
   * step is offered as that kind of step instead of being asked cold (R6).
   */
  confirmedStep?: ConfirmedStep | null;
  /**
   * Dates the case already holds, by date-question id. Choosing a step type
   * whose date is recorded fills it in (master plan Phase 1: the timeline
   * asked again for a service date the case page had already counted from).
   * Recorded only when the person confirms the step.
   */
  recordedDates?: Record<string, string>;
  /** Called after the user confirms an event, so a timeline beside this can refresh. */
  onRecorded?: () => void;
}) {
  const [candidates, setCandidates] = useState<ResolvedCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  // Which action is running on that candidate, so its own button says so (owner, 28 Oct).
  const [busyAction, setBusyAction] = useState<"confirm" | "dismiss" | "restore" | null>(null);
  const [error, setError] = useState("");

  /**
   * Always reaches the `finally`, whatever the guard does.
   *
   * An earlier version returned early when `caseId` was absent and never
   * cleared `loading`, leaving the surface stuck rendering nothing forever.
   * The lint rule about synchronous setState in an effect is what surfaced it.
   */
  const load = useCallback(async () => {
    try {
      if (!caseId) return;

      const headers = await authHeaders();
      if (!headers) return;

      const response = await fetch(
        `/api/cases/event-candidates?caseId=${encodeURIComponent(caseId)}`,
        { headers },
      );
      const body = response.ok ? await response.json() : null;
      setCandidates(Array.isArray(body?.candidates) ? body.candidates : []);
    } catch {
      setError("The events from your story could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    let active = true;

    // Deferred so the effect does not setState synchronously on mount.
    void (async () => {
      await load();
      if (!active) return;
    })();

    return () => {
      active = false;
    };
  }, [load]);

  const draftFor = (candidate: ResolvedCandidate): Draft =>
    drafts[candidate.fingerprint] ?? emptyDraft(candidate, confirmedStep);

  const setDraft = (candidate: ResolvedCandidate, patch: Partial<Draft>) =>
    setDrafts((current) => ({
      ...current,
      [candidate.fingerprint]: { ...draftFor(candidate), ...patch },
    }));

  /** The person chooses a kind of step (the list, or the suggestion): the date the case holds for it fills an empty date. */
  const chooseType = (candidate: ResolvedCandidate, draft: Draft, eventType: CaseEventType) => {
    const known = recordedDates[EVENT_TO_DATE_QUESTION[eventType] ?? ""];
    setDraft(
      candidate,
      known && !draft.occurredAtNormalized
        ? { eventType, occurredAtRaw: known, occurredAtNormalized: known, dateCertainty: "exact", suggestedType: undefined, suggestedBasis: undefined }
        : { eventType, suggestedType: undefined, suggestedBasis: undefined },
    );
  };

  async function confirm(candidate: ResolvedCandidate) {
    // Anything typed in an open box is saved first (openEdits.ts, the one path for every Confirm).
    if (!saveOpenEditsBeforeConfirm(setError)) return;
    const draft = draftFor(candidate);
    if (!draft.eventType || !draft.title.trim()) {
      setError("Choose what kind of event this was, and give it a short title.");
      return;
    }

    setBusyId(candidate.fingerprint);
    setBusyAction("confirm");
    setError("");

    try {
      const headers = await authHeaders();
      if (!headers) return;

      const response = await fetch("/api/cases/events", {
        method: "POST",
        headers,
        body: JSON.stringify({
          caseId,
          eventType: draft.eventType,
          title: draft.title.trim(),
          // The sentence is kept so the user can always see what this came from.
          narrativeBasis: candidate.narrativeBasis,
          source: "confirmed-from-narrative",
          occurredAtRaw: draft.occurredAtRaw || undefined,
          // Only ever a date the user picked. The server rejects prose here.
          occurredAtNormalized: draft.occurredAtNormalized || undefined,
          dateCertainty: draft.dateCertainty,
        }),
      });

      if (response.status === 409) {
        const body = await response.json();
        // The singleton prompt. Not a silent merge and not a silent duplicate —
        // the user says which it is.
        const same = window.confirm(
          `${body.message}\n\n` +
            (body.ruleQuote ? `${body.rule}: "${body.ruleQuote}"\n\n` : "") +
            "OK — this is a correction, replace what I recorded.\n" +
            "Cancel — leave both and I will sort it out.",
        );

        const retry = await fetch("/api/cases/events", {
          method: "POST",
          headers,
          body: JSON.stringify({
            caseId,
            eventType: draft.eventType,
            title: draft.title.trim(),
            narrativeBasis: candidate.narrativeBasis,
            source: "confirmed-from-narrative",
            occurredAtRaw: draft.occurredAtRaw || undefined,
            occurredAtNormalized: draft.occurredAtNormalized || undefined,
            dateCertainty: draft.dateCertainty,
            ...(same
              ? { supersedesEventId: body.existing?.[0]?.id }
              : { acknowledgedCollision: true }),
          }),
        });

        if (!retry.ok) setError("That event could not be recorded.");
      } else if (!response.ok) {
        setError("That event could not be recorded.");
      }

      await load();
      onRecorded?.();
    } catch {
      setError("That event could not be recorded.");
    } finally {
      setBusyId(null);
    }
  }

  async function dismiss(candidate: ResolvedCandidate) {
    setBusyId(candidate.fingerprint);
    setBusyAction("dismiss");
    setError("");

    try {
      const headers = await authHeaders();
      if (!headers) return;

      await fetch("/api/cases/event-candidates", {
        method: "POST",
        headers,
        body: JSON.stringify({
          caseId,
          action: "dismiss",
          narrativeBasis: candidate.narrativeBasis,
        }),
      });
      await load();
    } catch {
      setError("That could not be set aside.");
    } finally {
      setBusyId(null);
    }
  }

  async function restore(candidate: ResolvedCandidate) {
    if (!candidate.dismissalId) return;
    setBusyId(candidate.fingerprint);
    setBusyAction("restore");

    try {
      const headers = await authHeaders();
      if (!headers) return;

      await fetch("/api/cases/event-candidates", {
        method: "POST",
        headers,
        body: JSON.stringify({
          caseId,
          action: "restore",
          dismissalId: candidate.dismissalId,
        }),
      });
      await load();
    } catch {
      setError("That could not be brought back.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return null;
  const shownCandidates = currentText === undefined ? candidates : candidatesStillInText(candidates, currentText);
  if (shownCandidates.length === 0) return null;

  const unanswered = shownCandidates.filter((candidate) => candidate.state === "unanswered");
  const decided = shownCandidates.filter((candidate) => candidate.state !== "unanswered");

  return (
    <section
      data-testid="event-candidate-surface"
      data-unanswered-count={unanswered.length}
      data-decided-count={decided.length}
      className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[#10231f]">Things that may have happened in your case</h2>
      <p className="mt-2 text-sm text-[#4f685f]">
        These are sentences from what you wrote. They might describe steps in the court process.
        Nothing here is recorded on your case until you confirm it. Where a sentence describes the
        step you confirmed, we suggest that kind of step and say why; what each one means is yours
        to say.
      </p>

      {error ? (
        <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          {error}
        </p>
      ) : null}

      <ul className="mt-5 space-y-4">
        {unanswered.map((candidate) => {
          const draft = draftFor(candidate);
          const busy = busyId === candidate.fingerprint;

          return (
            <li
              key={candidate.fingerprint}
              data-testid="event-candidate"
              data-fingerprint={candidate.fingerprint}
              className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] p-5"
            >
              <p data-testid="event-candidate-sentence" className="text-sm italic text-[#24463d]">
                &ldquo;{candidate.narrativeBasis}&rdquo;
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-sm">
                  <span className="font-semibold text-[#10231f]">
                    What kind of step was this?
                  </span>
                  <select
                    data-testid="event-candidate-type"
                    value={draft.eventType}
                    onChange={(event) => chooseType(candidate, draft, event.target.value as CaseEventType)}
                    className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
                  >
                    <option value="">Choose…</option>
                    {CASE_EVENT_TYPES.map((definition) => (
                      <option key={definition.type} value={definition.type}>
                        {definition.label}
                      </option>
                    ))}
                  </select>
                  {draft.suggestedType && !draft.eventType ? (
                    <span data-testid="event-candidate-suggested" className="mt-2 block">
                      <UseSuggestion
                        // The kind of step is the Timeline's own answer, no case-file fact: a choice keeps the offer from coming back.
                        offer={{ key: `event-kind:${candidate.fingerprint}`, fact: null }}
                        testId="event-candidate-use-suggestion"
                        what={CASE_EVENT_TYPES.find((definition) => definition.type === draft.suggestedType)?.label ?? draft.suggestedType}
                        note={draft.suggestedBasis}
                        onUse={() => chooseType(candidate, draft, draft.suggestedType!)}
                        className="w-full rounded-xl border border-[#2f7d67] bg-white px-3 py-2 text-left text-sm font-semibold text-[#2f7d67]"
                      />
                    </span>
                  ) : null}
                </label>

                <label className="text-sm">
                  <span className="font-semibold text-[#10231f]">Short title</span>
                  <input
                    value={draft.title}
                    onChange={(event) => setDraft(candidate, { title: event.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
                  />
                </label>

                <label className="text-sm">
                  <span className="font-semibold text-[#10231f]">When, in your words</span>
                  <input
                    value={draft.occurredAtRaw}
                    onChange={(event) => setDraft(candidate, { occurredAtRaw: event.target.value })}
                    placeholder="e.g. early March, or the week after I got the letter"
                    className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
                  />
                </label>

                <label className="text-sm">
                  {/*
                    A picker, never a parse. The server refuses a prose date here
                    because "4 March" has no year in it and guessing one would
                    store a guess as a fact.
                  */}
                  <span className="font-semibold text-[#10231f]">
                    The exact date, if you know it
                  </span>
                  <input
                    type="date"
                    value={draft.occurredAtNormalized}
                    onChange={(event) =>
                      setDraft(candidate, {
                        occurredAtNormalized: event.target.value,
                        dateCertainty: event.target.value ? "exact" : "unknown",
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
                  />
                  <span className="mt-1 block text-xs text-[#4f685f]">
                    Leave this empty if you are not sure. An approximate date is fine in the box
                    beside it.
                  </span>
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <WorkingButton
                  disabled={busy}
                  working={busy && busyAction === "confirm"}
                  workingLabel="Recording…"
                  data-testid="event-candidate-confirm"
                  onClick={() => void confirm(candidate)}
                  className="rounded-full bg-[#2f7d67] px-5 py-2 text-sm font-bold text-white disabled:opacity-70"
                >
                  Record this
                </WorkingButton>
                <WorkingButton
                  disabled={busy}
                  working={busy && busyAction === "dismiss"}
                  workingLabel="Saving…"
                  data-testid="event-candidate-dismiss"
                  onClick={() => void dismiss(candidate)}
                  className="rounded-full border border-[#d8e6df] bg-white px-5 py-2 text-sm font-semibold text-[#24463d] disabled:opacity-70"
                >
                  Not a court step
                </WorkingButton>
              </div>
            </li>
          );
        })}
      </ul>

      {decided.length > 0 ? (
        <div className="mt-6 border-t border-[#e3efe9] pt-4">
          <h3 className="text-sm font-bold text-[#10231f]">Already decided</h3>
          <ul className="mt-2 space-y-2 text-sm text-[#4f685f]">
            {decided.map((candidate) => (
              <li
                key={candidate.fingerprint}
                data-testid="event-candidate-decided"
                data-state={candidate.state}
                className="flex flex-wrap items-center gap-2"
              >
                <span>
                  {candidate.state === "confirmed" ? "Recorded" : "Set aside"}:{" "}
                  &ldquo;{candidate.narrativeBasis.slice(0, 90)}
                  {candidate.narrativeBasis.length > 90 ? "…" : ""}&rdquo;
                </span>
                {candidate.state === "dismissed" ? (
                  <WorkingButton
                    disabled={busyId === candidate.fingerprint}
                    working={busyId === candidate.fingerprint && busyAction === "restore"}
                    workingLabel="Bringing it back…"
                    onClick={() => void restore(candidate)}
                    className="text-xs font-semibold text-[#2f7d67] underline"
                  >
                    Bring it back
                  </WorkingButton>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-5 text-xs text-[#4f685f]">
        Anything you leave alone stays here. Nothing expires, and not answering is not taken as a
        no.
      </p>
    </section>
  );
}
