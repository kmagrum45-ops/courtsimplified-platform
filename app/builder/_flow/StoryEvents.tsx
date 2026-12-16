"use client";

/**
 * PAGE 2'S "WHAT HAPPENED, IN ORDER" (round of 15 Dec 2026, C4; site owner's design, 15 Dec 2026).
 *
 * The story's dated events the checked reading kept (record.readEvents; caseFile/storyEvents.ts checkedEvents), offered
 * once: each is added to the case's events list on the person's click ("Add to my timeline", or "Add all to my timeline"),
 * or set aside ("Not right", kept on the case so it is never offered again). Nothing is added without a click (s. 4).
 *
 * An event the list already holds (the same label and story words: storyEvents.ts eventAlreadySaved) shows "On your
 * timeline" and is never added twice. The Timeline's "What you have recorded", the Chronology, the Affidavit outline and
 * the Case file read the saved list (GET /api/cases/events), so this is the one place a story event becomes the person's.
 *
 * Small Claims only: the case's events list is Small Claims' (POST /api/cases/events refuses another court).
 */
import { useCallback, useEffect, useState } from "react";
import { useFlowRecord } from "./useFlowRecord";
import { writeAnswer } from "../../_components/caseWrite";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { eventAlreadySaved, eventDateShown, savedEventRequest, type StoryEvent } from "../../../src/lib/case-system/caseFile/storyEvents";
import { STORY_EVENTS_COPY } from "../../../src/lib/case-system/copy/flowCopy";
import { WorkingNote } from "../../_components/Working";
import { FROM_YOUR_STORY } from "../../../src/lib/case-system/caseFile/storyOffers";

/** Where the events set aside are kept on the case: their keys, so a "Not right" is never asked again. */
const SET_ASIDE = "storyEventsSetAside";
const keyOf = (event: StoryEvent) => `${event.date}|${event.label}`;

/** `quotes`: each event's quote as page 2's notes give it (CaseTogether.tsx WhatWeHave): "" where the page already quotes it. */
export default function StoryEvents({ courtPath, quotes }: { courtPath: string; quotes: readonly string[] }) {
  const { record, recovery } = useFlowRecord();
  const caseId = recovery?.getCaseId() ?? null;
  const events = record?.readEvents ?? [];
  const [saved, setSaved] = useState<{ title?: unknown; narrative_basis?: unknown }[] | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const setAside = new Set((recovery?.read("builder", SET_ASIDE) as string[] | undefined) ?? []);

  const load = useCallback(async () => {
    if (!caseId) return;
    const headers = await authHeaders();
    if (!headers) return;
    const response = await fetch(`/api/cases/events?caseId=${encodeURIComponent(caseId)}`, { headers }).catch(() => null);
    const body = response?.ok ? await response.json().catch(() => null) : null;
    setSaved(Array.isArray(body?.events) ? body.events : []);
  }, [caseId]);
  useEffect(() => { void load(); }, [load]);

  if (courtPath !== "small-claims" || !caseId || !events.length || saved === null) return null;
  const shown = events.filter((event) => !setAside.has(keyOf(event)));
  if (!shown.length) return null;
  const open = shown.filter((event) => !eventAlreadySaved(event, saved));

  const add = async (list: StoryEvent[], id: string) => {
    setBusy(id);
    setError("");
    const headers = await authHeaders();
    let failed = false;
    for (const event of list) {
      const response = headers ? await fetch("/api/cases/events", { method: "POST", headers, body: JSON.stringify(savedEventRequest(caseId, event)) }).catch(() => null) : null;
      if (!response?.ok) failed = true;
    }
    if (failed) setError(STORY_EVENTS_COPY.failed);
    await load();
    setBusy("");
  };
  const notRight = (event: StoryEvent) => {
    if (recovery) writeAnswer(recovery, "builder", SET_ASIDE, [...setAside, keyOf(event)]);
  };

  return (
    <section data-testid="story-events" className="rounded-2xl border border-[#d8e6df] bg-white p-4">
      <h3 className="font-bold text-[#10231f]">{STORY_EVENTS_COPY.heading}</h3>
      <p className="mt-1 text-sm text-[#4d675f]">{STORY_EVENTS_COPY.intro}</p>
      <ol className="mt-3 space-y-3">
        {shown.map((event) => {
          const done = eventAlreadySaved(event, saved);
          return (
            <li key={keyOf(event)} data-testid="story-event" data-date={event.date} className="rounded-xl border border-[#e3ece8] p-3">
              <p className="font-semibold text-[#10231f]">
                <span data-testid="story-event-date">{eventDateShown(event)}</span>: <span data-testid="story-event-label">{event.label}</span>
              </p>
              {quotes[events.indexOf(event)] ? <p className="mt-1 text-sm text-[#4d675f]">{FROM_YOUR_STORY} &ldquo;{quotes[events.indexOf(event)]}&rdquo;</p> : null}
              {done ? (
                <p data-testid="story-event-added" className="mt-2 text-sm font-semibold text-[#2f7d67]">{STORY_EVENTS_COPY.added}</p>
              ) : (
                <p className="mt-2 flex flex-wrap gap-3 text-sm">
                  <button type="button" data-testid="story-event-add" disabled={Boolean(busy)} onClick={() => void add([event], keyOf(event))} className="font-semibold text-[#2f7d67] underline disabled:opacity-60">
                    {STORY_EVENTS_COPY.add}
                  </button>
                  <button type="button" data-testid="story-event-not-right" disabled={Boolean(busy)} onClick={() => notRight(event)} className="text-[#4d675f] underline disabled:opacity-60">
                    {STORY_EVENTS_COPY.notRight}
                  </button>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {open.length > 1 ? (
        <button type="button" data-testid="story-events-add-all" disabled={Boolean(busy)} onClick={() => void add(open, "all")} className="mt-3 rounded-full bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {STORY_EVENTS_COPY.addAll}
        </button>
      ) : null}
      <WorkingNote working={Boolean(busy)}>{STORY_EVENTS_COPY.adding}</WorkingNote>
      {error ? <p role="alert" className="mt-2 text-sm text-[#8a4b12]">{error}</p> : null}
    </section>
  );
}
