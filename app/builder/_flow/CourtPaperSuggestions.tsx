"use client";

/**
 * PAGE 1: WHAT THE PERSON'S OWN COURT PAPERS GIVE, OFFERED UNDER THE QUESTION THAT ASKS IT. One component for each such
 * offer:
 *   - claim-number (round of 15 Dec 2026, B2; places list docs/status/places/fix-claim-number-one-owner.md): under the
 *     claim-number question, each number the case's read court papers give (caseFile/claimNumber.ts claimNumberIn);
 *   - conference-date (G1b, owner 17 Dec 2026; places list docs/status/places/feat-conference-date-offer-g1b.md): under
 *     the settlement conference question, each day and time a Notice of Settlement Conference gives
 *     (caseFile/conferenceNotice.ts conferenceDayIn), not offered when the answer already says that day and time.
 *
 * Each is offered with the one control (UseSuggestion: "Yes: <value>", "No, that's not right", "I'm not sure"), with the
 * document it came from, named as the person named it, and the words it was read from. Yes puts it in the box and saves it
 * through the page's own save (CaseQuestions `type`), so the case file reads it as if the person typed it. No and Not sure
 * are kept by the one handler, so the offer is not made again. Nothing is chosen for the person (CLAUDE.md s. 4). Signed
 * in, with a case only; with no court paper read, nothing shows.
 */
import { useEffect, useState } from "react";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { FROM_COURT_PAPERS } from "../../../src/lib/case-system/copy/flowCopy";
import { answerHolds } from "../../../src/lib/case-system/caseFile/conferenceNotice";

export type CourtPaperView = "claim-number" | "conference-date";

type Found = { value: string; words: string; document: string; day?: string; time?: string | null };

/** Whether the box already says what is offered: then it is not offered. */
const ALREADY_SAID: Record<CourtPaperView, (box: string, found: Found) => boolean> = {
  "claim-number": (box, found) => found.value.toUpperCase() === box.trim().toUpperCase(),
  "conference-date": (box, found) => (found.day ? answerHolds(box, { day: found.day, time: found.time ?? null }) : found.value === box.trim()),
};

export function CourtPaperSuggestions({ view, caseId, field, value, onUse }: { view: CourtPaperView; caseId: string | null; field: string; value: string; onUse: (words: string) => void }) {
  const [found, setFound] = useState<Found[]>([]);
  useEffect(() => {
    if (!caseId) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers) return;
      const response = await fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=${view}`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { suggestions?: Found[] } | null) : null;
      if (live && Array.isArray(payload?.suggestions)) setFound(payload.suggestions);
    })();
    return () => { live = false; };
  }, [caseId, view]);
  const offered = found.filter((each) => !ALREADY_SAID[view](value, each));
  if (!offered.length) return null;
  return (
    <div className="mt-2 space-y-2">
      {offered.map((each) => (
        <UseSuggestion
          key={each.value}
          offer={{ key: `${field}:${each.value}`, fact: null }}
          what={each.value}
          onUse={() => onUse(each.value)}
          testId={`flow-${view}-use`}
          note={`${FROM_COURT_PAPERS.from}${each.document ? ` ${each.document}: ${FROM_COURT_PAPERS.says} "${each.words}"` : ""}`}
          frame={{ testId: `flow-${view}-suggestion`, attrs: view === "claim-number" ? { "data-number": each.value } : { "data-day": each.day ?? "", "data-time": each.time ?? "" } }}
        />
      ))}
    </div>
  );
}
