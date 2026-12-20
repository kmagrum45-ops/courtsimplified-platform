"use client";

/**
 * A DOCUMENT'S MORE PRECISE VALUE, OFFERED WHERE THE FACT IS SHOWN (owner's round of 18 Dec 2026, D3: "When a document gives
 * a more precise value for a fact the case already holds (C7 "1:30 p.m." vs the story's "1:30"), offer it where that fact
 * is shown (Your case, together and the case page) with Yes / No, saved once."; places list
 * docs/status/places/feat-document-more-precise-d3.md).
 *
 * Under the settlement conference's line on page 2 and on the case page: the notice's day and time for the day the case
 * holds, when it adds the time (caseFile/conferenceNotice.ts morePreciseOffer), read from the person's documents as page 1
 * reads them (GET /api/workspace/organisation?view=conference-date). The one control (UseSuggestion) with the document it
 * came from and the words it was read from. Yes saves it as the person's answer through the one write path: in the intake
 * caseWrite.ts writeChange, on a case page POST /api/cases/facts (as offerChoiceSave.ts does). No and Not sure go through
 * the one offer handler under page 1's own key, so a choice made on any of the three pages is not asked again. Nothing is
 * saved until Yes (CLAUDE.md s. 4). States no law.
 */
import { useContext, useEffect, useState } from "react";
import { useIntakeRecovery } from "./IntakeRecovery";
import { writeChange } from "./caseWrite";
import { UseSuggestion } from "./UseSuggestion";
import { authHeaders, CaseHomeContext } from "../cases/_components/CaseHomeContext";
import { morePreciseOffer, SETTLEMENT_CONFERENCE_QUESTION } from "../../src/lib/case-system/caseFile/conferenceNotice";
import { FROM_COURT_PAPERS, SAVE_FAILED } from "../../src/lib/case-system/copy/flowCopy";

type Found = { value: string; words: string; document: string; day?: string; time?: string | null };

export default function DocumentGivesMore({ held }: { held: string }) {
  const recovery = useIntakeRecovery();
  const home = useContext(CaseHomeContext);
  const caseId = recovery ? recovery.getCaseId() : home && home.courtPath ? home.caseRecord.id : null;
  const [found, setFound] = useState<Found[]>([]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!caseId || !held.trim()) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers || !live) return;
      const response = await fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=conference-date`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { suggestions?: Found[] } | null) : null;
      if (live && Array.isArray(payload?.suggestions)) setFound(payload.suggestions);
    })();
    return () => { live = false; };
  }, [caseId, held]);
  const offer = morePreciseOffer(held, found.filter((each): each is Found & { day: string } => Boolean(each.day)).map((each) => ({ ...each, time: each.time ?? null })));
  if (!offer) return null;
  const use = async () => {
    setError("");
    if (recovery) {
      writeChange(recovery, "conferenceDate", { state: "answered", value: offer.value });
      return;
    }
    if (!home || !caseId) return;
    setWorking(true);
    try {
      const headers = await authHeaders();
      if (!headers) { setError(SAVE_FAILED); return; }
      const response = await fetch("/api/cases/facts", { method: "POST", headers, body: JSON.stringify({ caseId, facts: [{ fact: "conferenceDate", state: "answered", value: offer.value, source: "suggestion-accepted", question: SETTLEMENT_CONFERENCE_QUESTION }] }) });
      if (!response.ok) { setError(SAVE_FAILED); return; }
      await home.reload();
    } catch {
      setError(SAVE_FAILED);
    } finally {
      setWorking(false);
    }
  };
  return (
    <span className="mt-2 block" data-testid="document-gives-more" data-day={offer.day} data-time={offer.time ?? ""}>
      <UseSuggestion
        // Page 1's own key (CourtPaperSuggestions.tsx `${field}:${value}`): one choice, on any page, is never asked again.
        offer={{ key: `${SETTLEMENT_CONFERENCE_QUESTION}:${offer.value}`, fact: null }}
        what={offer.value}
        working={working}
        onUse={() => void use()}
        testId="document-gives-more-yes"
        noTestId="document-gives-more-no"
        note={`${FROM_COURT_PAPERS.from}${offer.document ? ` ${offer.document}: ${FROM_COURT_PAPERS.says} "${offer.words}"` : ""}`}
      />
      {error ? <span role="alert" data-testid="document-gives-more-error" className="block text-sm text-red-800">{error}</span> : null}
    </span>
  );
}
