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
 * in, with a case only.
 *
 * NEVER SILENT WHILE A DOCUMENT IS READ (site owner, 18 Dec 2026; evidence live run 50429292941: T2's claim was saved, the
 * upload card's read never reached the server before she moved on, and page 1 showed nothing under the question). A
 * document the site has not read yet is asked for here, once a visit, as the Documents list does (readUpload.ts); while
 * one is being read the page asks again (READING_POLL), so the offer appears without a reload; under the box, the shared
 * note (DocumentReadingNote) says "Still reading ..." until then, and "We couldn't read this ..." when a document could not
 * be read, or a read that was waited on here gave nothing for this question. With no document at all, nothing shows.
 */
import { useEffect, useRef, useState } from "react";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { DocumentReadingNote } from "../../_components/DocumentReadingNote";
import { READING_POLL } from "../../../src/lib/case-workspace/readStatus";
import { readUpload, storedFileOf } from "../../../src/lib/case-workspace/readUpload";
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
  const [reading, setReading] = useState<string[]>([]);
  const [couldNotRead, setCouldNotRead] = useState(false);
  // A read this page waited on that then gave nothing for this question: said, never silent (owner, 18 Dec 2026).
  const [waitedOn, setWaitedOn] = useState(false);
  // Still being read when the page stops asking (READING_POLL.forMs): "could not read, please type it in", never "still
  // reading" for ever.
  const [gaveUp, setGaveUp] = useState(false);
  const askedToRead = useRef(new Set<string>());
  useEffect(() => {
    if (!caseId) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const startedAt = Date.now();
    const ask = async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers || !live) return;
      const response = await fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=${view}`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { suggestions?: Found[]; reading?: string[]; couldNotRead?: boolean } | null) : null;
      if (!live || !payload) return;
      if (Array.isArray(payload.suggestions)) setFound(payload.suggestions);
      const still = Array.isArray(payload.reading) ? payload.reading : [];
      setReading(still);
      setCouldNotRead(Boolean(payload.couldNotRead));
      if (!still.length) return;
      setWaitedOn(true);
      // A document nobody is reading (the upload card's read was cut off by moving on, or never started): asked for here,
      // once a visit; the server takes over a read that stopped (extract route, STALE_AFTER_MS).
      const fresh = still.filter((id) => !askedToRead.current.has(id));
      fresh.forEach((id) => askedToRead.current.add(id));
      for (const id of fresh) void readUpload(caseId, id, headers, storedFileOf(id, headers));
      if (Date.now() - startedAt < READING_POLL.forMs) timer = setTimeout(() => void ask(), READING_POLL.everyMs);
      else setGaveUp(true);
    };
    void ask();
    return () => { live = false; if (timer) clearTimeout(timer); };
  }, [caseId, view]);
  const offered = found.filter((each) => !ALREADY_SAID[view](value, each));
  if (!offered.length) {
    // Nothing to offer: while a document is read, and once one could not be read or gave nothing, the note says so, under an
    // empty box only (a box the person has answered needs neither).
    const note = value.trim() ? null : reading.length && !gaveUp ? "reading" : couldNotRead || waitedOn ? "could-not-read" : null;
    return <DocumentReadingNote state={note} testId={`flow-${view}-reading`} />;
  }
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
