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

import { formatForPerson, formatTimeForCourt } from "../case-system/dates";
import type { CaseEventRow } from "../case-system/events/caseEventAdapter";
import type { TimelineEntry } from "../case-system/drafts/caseDrafts";

/** The log's name, by id: its tab, its heading, and the mark on its entries where other lists show them (C4). */
export const COMMUNICATION_LOG_NAME = "Communication log";

export type CommunicationDirection = "sent" | "received";

export type CommunicationMethod =
  | "email"
  | "text-message"
  | "phone"
  | "letter"
  | "registered-mail"
  | "in-person"
  | "other";

/** Kept in step with the CHECK constraints in 20260927090000. */
export const COMMUNICATION_DIRECTIONS: readonly CommunicationDirection[] = ["sent", "received"];

export const COMMUNICATION_METHODS: readonly { id: CommunicationMethod; label: string }[] = [
  { id: "email", label: "Email" },
  { id: "text-message", label: "Text message" },
  { id: "phone", label: "Phone call" },
  { id: "letter", label: "Letter" },
  { id: "registered-mail", label: "Registered mail" },
  { id: "in-person", label: "In person" },
  { id: "other", label: "Something else" },
];

export type CommunicationRow = {
  id: string;
  /** The day it happened, or null when the person did not pick one ("Not knowing the date is a complete answer"). */
  occurredOn: string | null;
  occurredAtTime: string | null;
  direction: CommunicationDirection;
  otherParty: string | null;
  /** The first of its methods. */
  method: CommunicationMethod;
  /** Every method, in the order given (an event can be a letter AND registered mail); just [method] when absent. */
  methods?: readonly CommunicationMethod[];
  summary: string;
  documentId: string | null;
  /** The number or address used ("613-555-0188"), as the person wrote it. */
  details?: string | null;
  trackingNumber?: string | null;
  /** false only when the person said nobody answered. */
  answered?: boolean | null;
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

/** The words for an entry with no picked day, as the Timeline says it. */
export const NO_DATE_WORDS = "No date recorded";

/**
 * An unanswered call (site owner, BIG TEST 1, item 4): "Unanswered calls read "Phoned Derek Holloway (613-555-0188). No
 * answer.", not "Sent to … by phone call"." The person, then the number when given.
 */
export const NO_ANSWER_HEADLINE = (person: string | null, details: string | null): string =>
  `Phoned${person ? ` ${person}` : ""}${details ? ` (${details})` : ""}. No answer.`;

/** Whether an entry is a call nobody answered: the person said so (answered false), and a phone call was the way. */
export const unansweredCall = (row: Pick<CommunicationRow, "answered" | "method" | "methods">): boolean =>
  row.answered === false && (row.methods ?? [row.method]).includes("phone");

/** Every method of an entry in the log's words, lower case, joined ("letter and registered mail"). */
function methodsWords(row: Pick<CommunicationRow, "method" | "methods">): string {
  const words = (row.methods?.length ? row.methods : [row.method]).map((method) => methodLabel(method).toLowerCase());
  return words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}` : words[0];
}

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
  const how = methodsWords(row);
  const headline = unansweredCall(row)
    ? NO_ANSWER_HEADLINE(party ?? null, row.details?.trim() || null)
    : party
    ? `${verb} ${preposition} ${party} by ${how}`
    : `${verb} by ${how}`;

  return {
    ...row,
    headline,
    displayDate: row.occurredOn ? formatForPerson(row.occurredOn, "day") : NO_DATE_WORDS,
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
export function communicationTimeline(entries: readonly (Pick<CommunicationEntry, "occurredOn" | "occurredAtTime" | "headline" | "summary"> & Partial<Pick<CommunicationEntry, "direction" | "method" | "methods" | "otherParty" | "answered" | "details">> & { when?: string | null })[]): TimelineEntry[] {
  return entries.map((entry) => ({ date: entry.occurredOn, when: entry.when ?? null, time: communicationTime(entry.occurredAtTime), title: entry.headline, detail: entry.summary || null, source: "timeline" as const, said: entry.direction && entry.method ? firstPersonLine({ direction: entry.direction, method: entry.method, methods: entry.methods, answered: entry.answered, details: entry.details, otherParty: entry.otherParty ?? null, summary: entry.summary }) : null }));
}

/**
 * A log entry in the person's own voice, for the affidavit outline (A2, owner's round of 18 Dec 2026: "first person
 * throughout"; T2's "Received from TEST Grace Whitfield by email Grace emailed…" ran the headline into the summary): the
 * headline's facts restated ("I received this from TEST Grace Whitfield by email"), then the person's own words after a
 * colon. Assembled from the same fields as the headline (toEntry), so it says nothing the entry does not.
 */
export function firstPersonLine(entry: Pick<CommunicationRow, "direction" | "method" | "otherParty" | "summary"> & Partial<Pick<CommunicationRow, "methods" | "answered" | "details">>): string {
  const party = entry.otherParty?.trim();
  const sent = entry.direction === "sent";
  if (unansweredCall(entry)) {
    const words = entry.summary?.trim();
    const call = `I ${NO_ANSWER_HEADLINE(party ?? null, entry.details?.trim() || null).replace(/^Phoned/, "phoned")}`;
    return words ? `${call} ${words}` : call;
  }
  const who = party ? ` ${sent ? "to" : "from"} ${party}` : "";
  const line = `I ${sent ? "sent" : "received"} this${who} by ${methodsWords(entry)}`;
  const words = entry.summary?.trim();
  return words ? `${line}: ${words}` : `${line}.`;
}

/**
 * THE MATCHING OF TWO STORES IS GONE (BIG TEST 1, item 4). A contact with the other side is now an event
 * (supabase/migrations/20261221090000_one_events_record.sql), so the Timeline, the Case file and the drafts list one record
 * and nothing has to decide whether a story event and a log entry are "the same thing" (the old sameCommunication and
 * recordedSteps). The Communication log is the events where contact_direction is set (contactRowOf).
 */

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
    // Oldest first; an entry with no picked day goes last (it asserts nothing about when).
    if (a.occurredOn !== b.occurredOn) return !a.occurredOn ? 1 : !b.occurredOn ? -1 : a.occurredOn < b.occurredOn ? -1 : 1;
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
// A contact with the other side, as an event (BIG TEST 1, item 4: "One entry form ("Add something that happened") with an
// optional "This was a contact with the other side" section"). The log's own form and route are deleted.
// ---------------------------------------------------------------------------

/** The words of the contact section of "Add something that happened", by id: the screen keeps no copy of its own. */
export const CONTACT_WORDS = {
  section: "This was a contact with the other side",
  direction: "Sent or received",
  directionSent: "I sent it",
  directionReceived: "I received it",
  person: "Who it was with",
  methods: "How",
  details: "The number or address used (if any)",
  trackingNumber: "Tracking number (if any)",
  noAnswer: "Nobody answered",
  time: "Time (if you know it)",
  document: "A document that goes with it (if any)",
  noDocument: "None",
  /** The Communication log's line where its own form was: entries are added on the Timeline. */
  addOnTimeline: "To add to the log, add something that happened on your Timeline and tick \"This was a contact with the other side\".",
  failed: "That could not be saved. Please try again.",
} as const;

/**
 * A contact's tracking number as every Communication log shows it (the Case file's, the workspace's, the Timeline's), or
 * null: "Tracking number: RN 123 456 789 CA". The owner's line R81 (29 Dec 2026): "The Communication log's registered-mail
 * row shows 'RN 123 456 789 CA'"; Lane B's regression of 30 Dec 2026 found the Case file's row without it.
 */
export function trackingLineOf(number: string | null | undefined): string | null {
  const written = number?.trim();
  return written ? `${CONTACT_WORDS.trackingNumber.replace(/ \(if any\)$/, "")}: ${written}` : null;
}

export const MAX_COMMUNICATION_SUMMARY = 2000;
export const MAX_COMMUNICATION_PARTY = 200;
/** The number, address or tracking number as the person wrote it. */
export const MAX_CONTACT_DETAIL = 200;

/** A contact's fields, as the events route stores them (the events table's contact columns). */
export type ContactFields = {
  direction: CommunicationDirection;
  person: string | null;
  methods: CommunicationMethod[];
  details: string | null;
  trackingNumber: string | null;
  /** false only when the person ticked "Nobody answered" on a phone call; otherwise null. */
  answered: false | null;
};

/**
 * The one check of a contact section sent with an event (the events route). Absent or null: not a contact. Otherwise one
 * of the directions, one or more of the methods (no repeats), and the free words within their lengths. "Nobody answered"
 * counts only with a phone call among the methods.
 */
export function parseContact(input: unknown): { ok: true; contact: ContactFields | null } | { ok: false; error: string } {
  if (input === undefined || input === null) return { ok: true, contact: null };
  if (typeof input !== "object" || Array.isArray(input)) return { ok: false, error: "The contact could not be read." };
  const raw = input as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const direction = text(raw.direction);
  if (!COMMUNICATION_DIRECTIONS.includes(direction as CommunicationDirection)) return { ok: false, error: "Choose sent or received." };
  const methods = Array.isArray(raw.methods) ? raw.methods.map(text) : [];
  if (!methods.length || new Set(methods).size !== methods.length || !methods.every((method) => COMMUNICATION_METHODS.some((entry) => entry.id === method))) return { ok: false, error: "Choose how it happened." };
  const person = text(raw.person);
  const details = text(raw.details);
  const trackingNumber = text(raw.trackingNumber);
  if (person.length > MAX_COMMUNICATION_PARTY) return { ok: false, error: `Keep the name under ${MAX_COMMUNICATION_PARTY} characters.` };
  if (details.length > MAX_CONTACT_DETAIL || trackingNumber.length > MAX_CONTACT_DETAIL) return { ok: false, error: `Keep it under ${MAX_CONTACT_DETAIL} characters.` };
  if (raw.noAnswer !== undefined && typeof raw.noAnswer !== "boolean") return { ok: false, error: "The contact could not be read." };
  return {
    ok: true,
    contact: {
      direction: direction as CommunicationDirection,
      person: person || null,
      methods: methods as CommunicationMethod[],
      details: details || null,
      trackingNumber: trackingNumber || null,
      answered: raw.noAnswer === true && methods.includes("phone") ? false : null,
    },
  };
}

/** A contact's line, as the log and the Timeline show it (toEntry): what the events route stores as its title. */
export const contactHeadline = (contact: ContactFields): string =>
  toEntry({ id: "", occurredOn: null, occurredAtTime: null, direction: contact.direction, otherParty: contact.person, method: contact.methods[0], methods: contact.methods, summary: "", documentId: null, details: contact.details, answered: contact.answered }).headline;

/**
 * A contact event as one row of the Communication log: the log is a filter of the case's events (BIG TEST 1, item 4).
 * Null for an event that is not a contact.
 */
export function contactRowOf(event: CaseEventRow, documentName: string | null = null): CommunicationRow | null {
  if (event.contact_direction !== "sent" && event.contact_direction !== "received") return null;
  const methods = (event.contact_methods ?? []).filter((method): method is CommunicationMethod => COMMUNICATION_METHODS.some((entry) => entry.id === method));
  if (!methods.length) return null;
  return {
    id: event.id,
    occurredOn: event.occurred_at_normalized,
    occurredAtTime: event.occurred_at_time ?? null,
    direction: event.contact_direction,
    otherParty: event.contact_person ?? null,
    method: methods[0],
    methods,
    summary: event.description ?? "",
    documentId: event.related_document_id,
    documentName: event.related_document_id ? documentName : null,
    details: event.contact_details ?? null,
    trackingNumber: event.contact_tracking_number ?? null,
    answered: event.contact_answered === false ? false : null,
  };
}
