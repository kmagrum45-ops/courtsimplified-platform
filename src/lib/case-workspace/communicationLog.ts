/**
 * The communication log: who said what to whom, when, and whether a document
 * backs it up.
 *
 * WHAT THIS CATCHES: a log that reads as though it proves things it does not.
 *
 * *** WHY A LOG ENTRY WITH NO DOCUMENT IS MARKED, AND WHAT THE MARK MAY SAY ***
 *
 * A litigant typing "12 March — phoned them, they agreed to pay by the end of the
 * month" has made a note of something they remember. That note is genuinely useful:
 * it fixes the date while it is fresh, and it tells them what to look for later. It
 * is not the same kind of thing as an email they can produce.
 *
 * So each entry says whether a document is attached. The wording is the whole
 * difficulty. CLAUDE.md §3 forbids grading a case, and "this is weak because you
 * have no proof" is grading it. The permitted form is the factual one the rule
 * itself gives: **"no document recorded for this"**. That states what the file
 * contains. Anything about what it means for the outcome is out of bounds, whatever
 * words it is dressed in.
 *
 * `noDocumentNote` exists as the single place that sentence is written, so it cannot
 * drift into an assessment in one screen and not another.
 *
 * *** THE LOG ON THE TIMELINE, IN THE DRAFTS AND THE CASE FILE ***
 *
 * Every entry is also one of "What you have recorded" on the Timeline, a line of the
 * Chronology and the Affidavit outline, and a line of the Case file (site owner,
 * 15 Dec 2026, C4: those read the events list "+ Communication log entries").
 * `communicationTimeline` is the one place an entry becomes a timeline entry. The
 * earlier `timelineWorthy` (only entries with a document, letters and in person) was
 * read by no screen and is deleted.
 *
 * NO MODEL IS CALLED HERE. Pure functions.
 */

import { isRealIsoDate, todayInOntario, formatForPerson, formatTimeForCourt } from "../case-system/dates";
import type { TimelineEntry } from "../case-system/drafts/caseDrafts";

/** The log's name, by id: its tab, its heading, and the mark on its entries where other lists show them (C4). */
export const COMMUNICATION_LOG_NAME = "Communication log";

export type CommunicationDirection = "sent" | "received";

export type CommunicationMethod =
  | "email"
  | "text-message"
  | "phone"
  | "letter"
  | "in-person"
  | "other";

/** Kept in step with the CHECK constraints in 20260927090000. */
export const COMMUNICATION_DIRECTIONS: readonly CommunicationDirection[] = ["sent", "received"];

export const COMMUNICATION_METHODS: readonly { id: CommunicationMethod; label: string }[] = [
  { id: "email", label: "Email" },
  { id: "text-message", label: "Text message" },
  { id: "phone", label: "Phone call" },
  { id: "letter", label: "Letter" },
  { id: "in-person", label: "In person" },
  { id: "other", label: "Something else" },
];

export type CommunicationRow = {
  id: string;
  occurredOn: string;
  occurredAtTime: string | null;
  direction: CommunicationDirection;
  otherParty: string | null;
  method: CommunicationMethod;
  summary: string;
  documentId: string | null;
  /** The attached document's name (the person's label, or the file's name), read by the route; null with none. */
  documentName?: string | null;
};

export type CommunicationEntry = CommunicationRow & {
  /** "Sent to Ms Tremblay by email" — assembled from fields, never free prose. */
  headline: string;
  displayDate: string;
  /** Null where a document is attached. The only sentence about its absence. */
  noDocumentNote: string | null;
  /** "Document: <its name>" where one is attached, else null (round of 15 Dec 2026, G5: the attached document shows). */
  documentLine: string | null;
};

export function methodLabel(method: CommunicationMethod): string {
  return COMMUNICATION_METHODS.find((entry) => entry.id === method)?.label ?? "Something else";
}

/**
 * The one sentence this product says about a log entry with nothing attached.
 *
 * It states what the file contains and stops. CLAUDE.md §3: "no evidence recorded
 * for this issue" is explicitly allowed; anything implying the entry is weak, risky
 * or unlikely to be believed is not — including softened versions, because §3 says
 * wording is not the shield.
 */
export const NO_DOCUMENT_NOTE = "No document recorded for this.";

/** The one line naming an entry's attached document (round of 15 Dec 2026, G5). */
export const ATTACHED_DOCUMENT_LINE = (name: string): string => `Document: ${name}`;

export function toEntry(row: CommunicationRow): CommunicationEntry {
  const verb = row.direction === "sent" ? "Sent" : "Received";
  const preposition = row.direction === "sent" ? "to" : "from";

  const party = row.otherParty?.trim();

  /*
   * Assembled from fields in a fixed shape rather than composed. Two reasons: a
   * sentence built from a template cannot accidentally say something about the
   * merits, and an exhibit book's index has to read identically every time it is
   * generated.
   */
  const headline = party
    ? `${verb} ${preposition} ${party} by ${methodLabel(row.method).toLowerCase()}`
    : `${verb} by ${methodLabel(row.method).toLowerCase()}`;

  return {
    ...row,
    headline,
    displayDate: formatForPerson(row.occurredOn, "day"),
    noDocumentNote: row.documentId === null ? NO_DOCUMENT_NOTE : null,
    documentLine: row.documentId !== null && row.documentName?.trim() ? ATTACHED_DOCUMENT_LINE(row.documentName.trim()) : null,
  };
}

/** An entry's time ("14:30" or "14:30:00", as the table keeps it) in the court's words ("2:30 p.m."), or null. */
export function communicationTime(time: string | null | undefined): string | null {
  const clock = /^(\d{2}):(\d{2})/.exec(time ?? "");
  return clock ? formatTimeForCourt({ hour: Number(clock[1]), minute: Number(clock[2]), timezone: null }) : null;
}

/** When an entry happened, as a screen says it: its day with the weekday (displayDate), and its time when it has one. */
export function communicationWhen(entry: Pick<CommunicationEntry, "displayDate" | "occurredAtTime">): string {
  const time = communicationTime(entry.occurredAtTime);
  return time ? `${entry.displayDate} at ${time}` : entry.displayDate;
}

/**
 * Every log entry as a timeline entry (site owner, 15 Dec 2026, C4), the one way the Timeline, the drafts and the Case
 * file list it: its day, its time in the court's words, its headline ("Sent to Ms Tremblay by email") and the person's own
 * words, in the log's order (date, then time).
 */
export function communicationTimeline(entries: readonly (Pick<CommunicationEntry, "occurredOn" | "occurredAtTime" | "headline" | "summary"> & Partial<Pick<CommunicationEntry, "direction" | "method" | "otherParty">>)[]): TimelineEntry[] {
  return entries.map((entry) => ({ date: entry.occurredOn, when: null, time: communicationTime(entry.occurredAtTime), title: entry.headline, detail: entry.summary, source: "timeline" as const, said: entry.direction && entry.method ? firstPersonLine({ direction: entry.direction, method: entry.method, otherParty: entry.otherParty ?? null, summary: entry.summary }) : null }));
}

/**
 * A log entry in the person's own voice, for the affidavit outline (A2, owner's round of 18 Dec 2026: "first person
 * throughout"; T2's "Received from TEST Grace Whitfield by email Grace emailed…" ran the headline into the summary): the
 * headline's facts restated ("I received this from TEST Grace Whitfield by email"), then the person's own words after a
 * colon. Assembled from the same fields as the headline (toEntry), so it says nothing the entry does not.
 */
export function firstPersonLine(entry: Pick<CommunicationRow, "direction" | "method" | "otherParty" | "summary">): string {
  const party = entry.otherParty?.trim();
  const sent = entry.direction === "sent";
  const who = party ? ` ${sent ? "to" : "from"} ${party}` : "";
  const line = `I ${sent ? "sent" : "received"} this${who} by ${methodLabel(entry.method).toLowerCase()}`;
  const words = entry.summary?.trim();
  return words ? `${line}: ${words}` : `${line}.`;
}

/** One row of a list of what the person recorded: a case event, a Communication log entry, or both when they are the same
 *  thing on the same day (sameCommunication). */
export type RecordedStep<E> = { kind: "event"; event: E } | { kind: "communication"; entry: CommunicationEntry } | { kind: "both"; event: E; entry: CommunicationEntry };

/** The words a story event's label uses for each way of communicating; "something else" is never matched. */
const METHOD_WORDS: Record<CommunicationMethod, RegExp | null> = {
  email: /\be-?mail(?:ed|s)?\b/i,
  "text-message": /\b(?:text(?:ed|s)?|message[sd]?)\b/i,
  phone: /\b(?:call(?:ed|s)?|phon(?:e|ed))\b/i,
  letter: /\bletters?\b/i,
  "in-person": /\b(?:in person|met)\b/i,
  other: null,
};
/** The words a label uses for each direction. */
const DIRECTION_WORDS: Record<CommunicationDirection, RegExp> = {
  sent: /\b(?:sent|sends?|mailed|e-?mailed|texted|called|delivered|gave|given)\b/i,
  received: /\b(?:received|got|replied|answered|came)\b/i,
};

/**
 * Whether a story event and a Communication log entry are the same thing (site owner, round of 18 Dec 2026, E5: "one entry
 * when a story event and a log entry are the same thing on the same day (T1 Sep 20), naming both sources"): the same day,
 * the event read from the story, and its label naming the entry's way and direction ("Demand letter sent for $4,500" and
 * "Sent to Jordan Pell by letter", both September 20). Nothing else is the same thing. Pure.
 */
export function sameCommunication(event: { day: string | null; label: string; fromStory: boolean }, entry: Pick<CommunicationEntry, "occurredOn" | "method" | "direction">): boolean {
  const way = METHOD_WORDS[entry.method];
  return Boolean(event.fromStory && event.day && way && event.day === entry.occurredOn && way.test(event.label) && DIRECTION_WORDS[entry.direction].test(event.label));
}

/**
 * The one order of a list of the case's events and the Communication log's entries (the Case file's "Steps you recorded",
 * the Timeline's "What you have recorded"): by the day each happened, OLDEST first (site owner's fix list of 22 Dec 2026,
 * item 12: "every list oldest first, everywhere"; T5's Timeline was newest first while page 2's "What happened, in order"
 * was oldest first), undated last. Two on one day: the events in the order they were saved (the events route gives them
 * newest saved first, so read backwards), then the log's entries in the log's own order. #829 put the log after every
 * event, so T1's September 21 entry was listed out of its place (live run 49920334445). `dayOf` gives an event's day
 * ("2026-09-05", or "2026-09" for a month), or null. npm run test:oldest-first.
 */
/** A case event's day for recordedSteps: its normalized date ("2026-09-05", or "2026-09"), else null. */
export const eventDayOf = (event: { occurred_at_normalized: string | null }): string | null => event.occurred_at_normalized?.match(/^\d{4}-\d{2}(?:-\d{2})?/)?.[0] ?? null;

export function recordedSteps<E>(events: readonly E[], dayOf: (event: E) => string | null, entries: readonly CommunicationEntry[], about?: (event: E) => { label: string; fromStory: boolean }): RecordedStep<E>[] {
  // With the events' labels given, a log entry that is the same thing as an event is listed once, with it (E5).
  const joined = new Map<E, CommunicationEntry>();
  const used = new Set<CommunicationEntry>();
  if (about) for (const event of events) {
    const match = entries.find((entry) => !used.has(entry) && sameCommunication({ day: dayOf(event), ...about(event) }, entry));
    if (match) { joined.set(event, match); used.add(match); }
  }
  const rows: { step: RecordedStep<E>; day: string }[] = [
    // The events backwards: the route gives them newest saved first, and two on one day keep the order they were saved in.
    ...[...events].reverse().map((event) => {
      const entry = joined.get(event);
      return { step: entry ? { kind: "both" as const, event, entry } : { kind: "event" as const, event }, day: dayOf(event) ?? "" };
    }),
    ...entries.filter((entry) => !used.has(entry)).map((entry) => ({ step: { kind: "communication" as const, entry }, day: `${entry.occurredOn}${entry.occurredAtTime ? `T${entry.occurredAtTime}` : ""}` })),
  ];
  return rows
    .map((row, index) => ({ ...row, index }))
    .sort((a, b) => (a.day === b.day ? a.index - b.index : !a.day ? 1 : !b.day ? -1 : a.day < b.day ? -1 : 1))
    .map((row) => row.step);
}

export type CommunicationLog = {
  entries: CommunicationEntry[];
  counts: {
    total: number;
    sent: number;
    received: number;
    /** How many entries have no document. A count, not a verdict. */
    withoutDocument: number;
  };
  /** Distinct other parties, for a filter. Sorted, empty strings dropped. */
  parties: string[];
};

export function buildCommunicationLog(rows: readonly CommunicationRow[]): CommunicationLog {
  const entries = rows.map(toEntry).sort((a, b) => {
    if (a.occurredOn !== b.occurredOn) return a.occurredOn < b.occurredOn ? -1 : 1;
    /*
     * Within a day, timed entries come before untimed ones and in time order. An
     * untimed entry has no position within the day, so putting it last is the only
     * placement that does not assert something about when it happened.
     */
    const aTime = a.occurredAtTime ?? "~";
    const bTime = b.occurredAtTime ?? "~";
    if (aTime !== bTime) return aTime < bTime ? -1 : 1;
    return a.summary.localeCompare(b.summary);
  });

  return {
    entries,
    counts: {
      total: entries.length,
      sent: entries.filter((entry) => entry.direction === "sent").length,
      received: entries.filter((entry) => entry.direction === "received").length,
      withoutDocument: entries.filter((entry) => entry.documentId === null).length,
    },
    parties: [
      ...new Set(
        rows
          .map((row) => row.otherParty?.trim())
          .filter((party): party is string => typeof party === "string" && party.length > 0),
      ),
    ].sort((a, b) => a.localeCompare(b)),
  };
}

// ---------------------------------------------------------------------------
// Adding an entry (round of 10 Dec 2026, Part 2.5: the log had no "Add").
// ---------------------------------------------------------------------------

/** The words of the Add form, by id: the screen shows these and keeps no copy of its own. */
export const COMMUNICATION_ADD_WORDS = {
  add: "Add",
  heading: "Add to the log",
  date: "Date",
  time: "Time (if you know it)",
  direction: "Sent or received",
  directionSent: "I sent it",
  directionReceived: "I received it",
  otherParty: "Who it was with",
  method: "How",
  summary: "What was said, in your words",
  document: "A document that goes with it (if any)",
  noDocument: "None",
  save: "Save",
  saving: "Saving...",
  cancel: "Cancel",
  failed: "That could not be saved. Please try again.",
} as const;

export const MAX_COMMUNICATION_SUMMARY = 2000;
export const MAX_COMMUNICATION_PARTY = 200;

/** No log entry is dated before this (a year like 0000 passes the calendar check but the database refuses it). */
export const EARLIEST_COMMUNICATION_DATE = "1900-01-01";

export type NewCommunication = Omit<CommunicationRow, "id">;

/**
 * The one check of a new entry, used by the save route. A real date not after today (Ontario's day); a time only
 * as HH:MM; one of the directions and methods above; the summary required. The backing document is checked against
 * the case by the route, which can read it.
 */
export function parseNewCommunication(
  input: Record<string, unknown>,
  today: string = todayInOntario(),
): { ok: true; entry: NewCommunication } | { ok: false; error: string } {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const occurredOn = text(input.occurredOn);
  if (!isRealIsoDate(occurredOn) || occurredOn < EARLIEST_COMMUNICATION_DATE) return { ok: false, error: "A real date is required." };
  if (occurredOn > today) return { ok: false, error: "The date cannot be after today." };
  const time = text(input.occurredAtTime);
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return { ok: false, error: "The time must be like 14:30." };
  const direction = text(input.direction);
  if (!COMMUNICATION_DIRECTIONS.includes(direction as CommunicationDirection)) return { ok: false, error: "Choose sent or received." };
  const method = text(input.method);
  if (!COMMUNICATION_METHODS.some((entry) => entry.id === method)) return { ok: false, error: "Choose how it happened." };
  const summary = text(input.summary);
  if (!summary) return { ok: false, error: "Say what was said." };
  if (summary.length > MAX_COMMUNICATION_SUMMARY) return { ok: false, error: `Keep it under ${MAX_COMMUNICATION_SUMMARY} characters.` };
  const otherParty = text(input.otherParty);
  if (otherParty.length > MAX_COMMUNICATION_PARTY) return { ok: false, error: `Keep the name under ${MAX_COMMUNICATION_PARTY} characters.` };
  const documentId = text(input.documentId);
  return {
    ok: true,
    entry: {
      occurredOn,
      occurredAtTime: time || null,
      direction: direction as CommunicationDirection,
      otherParty: otherParty || null,
      method: method as CommunicationMethod,
      summary,
      documentId: documentId || null,
    },
  };
}
