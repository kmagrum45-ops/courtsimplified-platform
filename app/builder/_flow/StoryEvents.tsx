"use client";

/**
 * PAGE 2'S "WHAT HAPPENED, IN ORDER" (round of 15 Dec 2026, C4; site owner's design, 15 Dec 2026, and review of #826,
 * 16 Dec 2026).
 *
 * The story's dated events the checked reading kept (record.readEvents; caseFile/storyEvents.ts checkedEvents), shown in
 * "What we have" above the one "Yes, this is right". Each row has Change (its date and words) and Remove; the person's
 * changes and removals are kept on the case (builder.storyEventsChanged, builder.storyEventsSetAside) and the list as they
 * left it is storyEvents.ts eventsAsLeft. Nothing is saved on its own: "Yes, this is right" (CaseTogether.tsx confirmStory)
 * saves every event not yet in the case's events list, with everything else (one confirmation; #826's per-event "Add to my
 * timeline" broke that and is deleted). A saved event reads as confirmed, like every other line; it is corrected on the
 * Timeline (CaseTimeline's correction), the table having no delete.
 *
 * The Timeline's "What you have recorded", the Chronology, the Affidavit outline and the Case file read the saved list
 * (GET /api/cases/events). Small Claims only: the events list is Small Claims' (POST /api/cases/events refuses another court).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useFlowRecord } from "./useFlowRecord";
import { writeAnswer } from "../../_components/caseWrite";
import { holdOpenEdit } from "../../_components/openEdits";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { eventAlreadySaved, eventDateShown, eventsAsLeft, isEventDay, savedEventRequest, type EventAsLeft } from "../../../src/lib/case-system/caseFile/storyEvents";
import { REVIEW_CHANGE_SAVE, STORY_EVENTS_COPY } from "../../../src/lib/case-system/copy/flowCopy";
import { contactRequestOf, storyContactOf } from "../../../src/lib/case-system/caseFile/storyContacts";
import { COMMUNICATION_LOG_NAME, contactHeadline, type ContactFields } from "../../../src/lib/case-workspace/communicationLog";

/** Where the person's removals, changes and unticked contacts are kept on the case (fieldFacts.ts). */
const REMOVED = "storyEventsSetAside";
const CHANGED = "storyEventsChanged";
const NOT_CONTACT = "storyEventsNotContact";

/**
 * The contact an event's own words state (caseFile/storyContacts.ts, the one owner), read from the event AS READ (its key's
 * date and label), so a day the person changed still finds its sentence. Story contacts, option A (site owner, 27 Dec 2026).
 */
const asRead = (event: EventAsLeft) => {
  const [date, ...label] = event.key.split("|");
  return { date, label: label.join("|"), quote: event.quote };
};
/** `all`: every event as left, read for the message a reply answers (storyContacts.ts replyContactOf; site owner, 28 Dec 2026, (b)). */
const contactInStory = (event: EventAsLeft, all: readonly EventAsLeft[]): ContactFields | null =>
  storyContactOf(asRead(event), all.filter((each) => each.key !== event.key).map(asRead));

type SavedRow = { title?: unknown; narrative_basis?: unknown };

export type StoryEventsState = {
  /** The events as the person left them, in date order. */
  events: EventAsLeft[];
  /** Whether an event is in the case's events list already (confirmed). */
  isSaved: (event: EventAsLeft) => boolean;
  /** The events "Yes, this is right" still has to save (known once the saved list has loaded). */
  unsaved: EventAsLeft[];
  /** Whether the saved list has loaded, so `unsaved` is known (page 2 folds only then). */
  known: boolean;
  /** Saves every event not yet saved, as the person left it (their latest change included); false when one failed. */
  save: () => Promise<boolean>;
  saving: boolean;
  error: string;
  change: (event: EventAsLeft, date: string, label: string) => void;
  remove: (event: EventAsLeft) => void;
  /** The contact the event's words state, or null (no tick shown). */
  contactOf: (event: EventAsLeft) => ContactFields | null;
  /** Whether the event's contact tick is on: pre-ticked by code, off once the person unticks it. */
  contactTicked: (event: EventAsLeft) => boolean;
  setContactTicked: (event: EventAsLeft, on: boolean) => void;
};

/** Page 2's story events and their one save. Null when the case has none to show (another court, or no case yet). */
export function useStoryEvents(courtPath: string | undefined): StoryEventsState | null {
  const { record, recovery } = useFlowRecord();
  const caseId = recovery?.getCaseId() ?? null;
  const [saved, setSaved] = useState<SavedRow[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const active = courtPath === "small-claims" && Boolean(caseId) && Boolean(record?.readEvents?.length);

  const fetchSaved = useCallback(async (): Promise<SavedRow[] | null> => {
    if (!caseId) return null;
    const headers = await authHeaders();
    if (!headers) return null;
    const response = await fetch(`/api/cases/events?caseId=${encodeURIComponent(caseId)}`, { headers }).catch(() => null);
    const body = response?.ok ? await response.json().catch(() => null) : null;
    return Array.isArray(body?.events) ? body.events : null;
  }, [caseId]);
  useEffect(() => {
    if (active) void fetchSaved().then((rows) => setSaved(rows ?? []));
  }, [active, fetchSaved]);

  if (!active || !recovery || !caseId) return null;
  // Read from the case at the moment it is needed: an edit still open is written by "Yes, this is right" just before it saves.
  const asLeftNow = () => eventsAsLeft(record?.readEvents, recovery.read("builder", CHANGED), recovery.read("builder", REMOVED));
  const events = asLeftNow();
  const isSaved = (event: EventAsLeft) => Boolean(saved && eventAlreadySaved(event, saved));
  const unticked = () => ((recovery.read("builder", NOT_CONTACT) as string[] | undefined) ?? []);
  const contactAsRead = (event: EventAsLeft) => contactInStory(event, asLeftNow());
  const contactTicked = (event: EventAsLeft) => Boolean(contactAsRead(event)) && !unticked().includes(event.key);
  // A ticked contact goes with the event as saved, so the Communication log lists it (a filter of the events).
  const contactPartOf = (event: EventAsLeft) => {
    const contact = contactTicked(event) ? contactAsRead(event) : null;
    return contact ? { contact: contactRequestOf(contact) } : {};
  };
  const save = async (): Promise<boolean> => {
    setSaving(true);
    setError("");
    const headers = await authHeaders();
    const rows = (await fetchSaved()) ?? saved ?? [];
    let failed = !headers;
    for (const event of asLeftNow().filter((each) => !eventAlreadySaved(each, rows))) {
      const response = headers ? await fetch("/api/cases/events", { method: "POST", headers, body: JSON.stringify({ ...savedEventRequest(caseId, event), ...contactPartOf(event) }) }).catch(() => null) : null;
      if (!response?.ok) failed = true;
    }
    const after = await fetchSaved();
    setSaved(after ?? rows);
    setSaving(false);
    // Saved, yet not read back as saved (the owner's retest of test B, 27 Dec 2026, item 1: the line stayed "not yet
    // confirmed" after three presses with no message): name them, never stay silent.
    const notKept = !failed && after ? asLeftNow().filter((each) => !eventAlreadySaved(each, after)).map((each) => each.label) : [];
    if (failed) setError(STORY_EVENTS_COPY.failed);
    else if (notKept.length) setError(STORY_EVENTS_COPY.notKept(notKept));
    return !failed && !notKept.length;
  };
  return {
    events,
    isSaved,
    unsaved: saved ? events.filter((event) => !isSaved(event)) : [],
    known: saved !== null,
    save,
    saving,
    error,
    change: (event, date, label) => {
      const changes = (recovery.read("builder", CHANGED) as Record<string, unknown> | undefined) ?? {};
      writeAnswer(recovery, "builder", CHANGED, { ...changes, [event.key]: { date, label } });
    },
    remove: (event) => {
      const removed = (recovery.read("builder", REMOVED) as string[] | undefined) ?? [];
      writeAnswer(recovery, "builder", REMOVED, [...removed, event.key]);
    },
    contactOf: contactAsRead,
    contactTicked,
    setContactTicked: (event, on) => {
      const off = unticked().filter((key) => key !== event.key);
      writeAnswer(recovery, "builder", NOT_CONTACT, on ? off : [...off, event.key]);
    },
  };
}

/** One event's Change: its date (a day or a month, as it is) and its words, kept on the case when Save is pressed or "Yes" is. */
function EventChange({ event, state }: { event: EventAsLeft; state: StoryEventsState }) {
  const [draft, setDraft] = useState<{ date: string; label: string } | null>(null);
  const keep = (): "saved" | "empty" => {
    const kept = draft && draft.date && draft.label.trim() ? draft : null;
    if (kept) state.change(event, kept.date, kept.label.trim());
    setDraft(null);
    return kept ? "saved" : "empty";
  };
  const flush = useRef(keep);
  useEffect(() => { flush.current = keep; });
  const isOpen = draft !== null;
  useEffect(() => (isOpen ? holdOpenEdit(`together:event:${event.key}`, { label: event.label, flush: () => flush.current() }) : undefined), [isOpen, event.key, event.label]);
  if (draft === null) {
    return (
      <>
        <button type="button" data-testid="story-event-change" onClick={() => setDraft({ date: event.date, label: event.label })} className="font-semibold text-[#2f7d67] underline">{STORY_EVENTS_COPY.change}</button>
        <button type="button" data-testid="story-event-remove" onClick={() => state.remove(event)} className="text-[#4d675f] underline">{STORY_EVENTS_COPY.remove}</button>
      </>
    );
  }
  return (
    <span className="mt-1 block w-full space-y-2">
      <input type={isEventDay(event) ? "date" : "month"} aria-label={eventDateShown(event)} data-testid="story-event-date-box" value={draft.date} onChange={(change) => setDraft({ ...draft, date: change.target.value })} className="rounded-xl border border-[#d8e6df] px-3 py-2" />
      <input type="text" aria-label={event.label} data-testid="story-event-label-box" value={draft.label} onChange={(change) => setDraft({ ...draft, label: change.target.value })} className="w-full rounded-xl border border-[#d8e6df] px-3 py-2" />
      <button type="button" data-testid="story-event-save" onClick={keep} className="rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">{REVIEW_CHANGE_SAVE}</button>
    </span>
  );
}

/**
 * The rows, inside "What we have". `notes`: each event's note from the page's story notes (CaseTogether.tsx WhatWeHave),
 * in the order of `state.events`: "from your story, not yet confirmed" before it is saved, the story's words after, or ""
 * where the page already quotes the sentence.
 */
export default function StoryEvents({ state, notes }: { state: StoryEventsState; notes: readonly string[] }) {
  if (!state.events.length) return null;
  return (
    <div data-testid="story-events" className="mt-4">
      <h4 className="font-bold text-[#10231f]">{STORY_EVENTS_COPY.heading}</h4>
      <p className="mt-1 text-sm text-[#4d675f]">{STORY_EVENTS_COPY.intro}</p>
      <ol className="mt-3 space-y-3">
        {state.events.map((event, index) => {
          const confirmed = state.isSaved(event);
          return (
            <li key={event.key} data-testid="story-event" data-date={event.date} data-confirmed={confirmed ? "yes" : "no"} className="rounded-xl border border-[#e3ede8] p-3">
              <p className="text-[#16302b]">
                <span data-testid="story-event-date" className="font-semibold">{eventDateShown(event)}</span>: <span data-testid="story-event-label">{event.label}</span>
                {/* A confirmed event says nothing about the story (D1); one not yet confirmed says so. */}
                {!confirmed && notes[index] ? <span data-testid="story-event-pending" className="text-[#8a4b12]"> {notes[index]}</span> : null}
              </p>
              {(() => {
                // A contact with the other side, pre-ticked from the story's own words; the person may untick it (option A).
                const contact = confirmed ? null : state.contactOf(event);
                return contact ? (
                  <label data-testid="story-event-contact" className="mt-1 flex items-start gap-2 text-sm text-[#16302b]">
                    <input type="checkbox" data-testid="story-event-contact-tick" checked={state.contactTicked(event)} onChange={(change) => state.setContactTicked(event, change.target.checked)} className="mt-1" />
                    <span>{STORY_EVENTS_COPY.contact(contactHeadline(contact), COMMUNICATION_LOG_NAME)}</span>
                  </label>
                ) : null;
              })()}
              {confirmed ? null : <p className="mt-1 flex flex-wrap gap-3 text-sm"><EventChange event={event} state={state} /></p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
