/**
 * Maps stored `case_events` rows to the `ProceduralEvent[]` the engines consume.
 *
 * WHY AN ADAPTER RATHER THAN A SHARED TYPE. `ProceduralEventType` has 77
 * members and the sourced Small Claims vocabulary has 12. They do not line up,
 * and neither should be bent to fit the other:
 *
 *   - SEVEN members of the union are DEADLINES, not events: "defence-due",
 *     "undertaking-due", "motion-confirmation-due", "conference-materials-due",
 *     "certificate-of-readiness-due", "pre-trial-brief-due" and
 *     "trial-materials-due". An event happened; a deadline has not. Storing a
 *     deadline as an event would be a category error, and deadlines are a
 *     separate table with different semantics.
 *
 *   - Much of the union is Superior Court civil vocabulary that Small Claims
 *     does not have at all — "affidavit-of-documents-served",
 *     "discovery-scheduled", "discovery-completed", "undertaking-given",
 *     "notice-of-action-issued". Small Claims has no discovery.
 *
 * The union wants its own audit; see OUTSTANDING_ISSUES.md. Until then this
 * adapter carries the mismatch explicitly, in a table anyone can read, rather
 * than hiding it in a rename.
 *
 * `buildProceduralState` works unchanged when fed from here: it consumes
 * `ProceduralEvent[]` and does not care where they came from.
 */

import type {
  ProceduralArea,
  ProceduralEvent,
  ProceduralEventType,
} from "../procedure/proceduralStateArchitecture";

import { type CaseEventType } from "./caseEventTypes";
import { storySaysEachSentence } from "../caseFile/eventSentences";
import { formatForCourt, formatForPerson, isRealIsoDate } from "../dates";

/**
 * The columns `CaseEventRow` is made of, as a PostgREST select list.
 *
 * Lives with the type rather than in each route, so a column added to the type
 * cannot be silently absent from one caller's select and present in another's.
 */
export const CASE_EVENT_SELECT_COLUMNS =
  "id,case_id,event_type,court_path,title,description," +
  "occurred_at_raw,occurred_at_normalized,date_certainty," +
  "scheduled_for_raw,scheduled_for_normalized,scheduled_for_certainty," +
  "source,narrative_basis,related_document_id,supersedes_event_id," +
  "retracted_at,created_at," +
  // A contact with the other side (supabase/migrations/20261221090000_one_events_record.sql; BIG TEST 1, item 4).
  "occurred_at_time,contact_direction,contact_person,contact_methods," +
  "contact_details,contact_tracking_number,contact_answered";

/** The ways a contact happened, as the table's CHECK lists them (20261221090000_one_events_record.sql). */
export const CONTACT_METHODS = ["email", "text-message", "phone", "letter", "registered-mail", "in-person", "other"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

/** A stored row, as selected from `case_events`. */
export type CaseEventRow = {
  id: string;
  case_id: string;
  event_type: string;
  court_path: string;
  title: string;
  description: string | null;
  occurred_at_raw: string | null;
  occurred_at_normalized: string | null;
  date_certainty: "exact" | "approximate" | "unknown";
  scheduled_for_raw: string | null;
  scheduled_for_normalized: string | null;
  scheduled_for_certainty: "exact" | "approximate" | "unknown";
  source: "user-stated" | "confirmed-from-narrative" | "confirmed-from-document";
  narrative_basis: string | null;
  related_document_id: string | null;
  supersedes_event_id: string | null;
  retracted_at: string | null;
  created_at: string;
  /** The time of day the person gave ("14:30"), or null. */
  occurred_at_time?: string | null;
  /** Set only on a contact with the other side: the Communication log is the live events where this is set. */
  contact_direction?: "sent" | "received" | null;
  contact_person?: string | null;
  contact_methods?: ContactMethod[] | null;
  /** The number or address used ("613-555-0188"), as the person wrote it. */
  contact_details?: string | null;
  contact_tracking_number?: string | null;
  /** false only when the person said nobody answered; never inferred. */
  contact_answered?: boolean | null;
};

/**
 * "When, in your words", shown with an event when the person gave it (site owner, BIG TEST 1, item 4): the words they typed
 * in the Timeline's "When, in your words", unless those words only write the picked day again ("March 3, 2026" beside
 * March 3, 2026). Story events say their story's words on their own line ("From what you wrote"), so only the person's own
 * entries (user-stated) show it. Null when there is nothing to add.
 */
export function whenInYourWords(event: Pick<CaseEventRow, "occurred_at_raw" | "occurred_at_normalized"> & { source: string }): string | null {
  const words = event.occurred_at_raw?.trim();
  if (!words || event.source !== "user-stated") return null;
  // The day as the site writes it (the form fills these words in from the picked day when the person leaves them empty).
  const day = event.occurred_at_normalized;
  if (day && isRealIsoDate(day) && [day, formatForCourt(day, "day"), formatForPerson(day, "day")].includes(words)) return null;
  return words;
}

/** The label "When, in your words" is shown under (the Timeline form's own label, by id). */
export const WHEN_IN_YOUR_WORDS_LABEL = "When, in your words";

/** Whether an event is a contact with the other side (one line of the Communication log). */
export const isContact = (row: Pick<CaseEventRow, "contact_direction">): boolean => row.contact_direction === "sent" || row.contact_direction === "received";

/**
 * The one order of a case's events on every screen (site owner, BIG TEST 1, item 4: "Every list on every page is oldest
 * first"): by the day each happened, then its time, then when it was saved; an event with no picked day goes last. This is
 * the order of a list, not a fact about the case: reliableOccurredAt, not this, decides anything.
 */
export function eventsOldestFirst<E extends Pick<CaseEventRow, "occurred_at_normalized" | "created_at"> & { occurred_at_time?: string | null }>(events: readonly E[]): E[] {
  const key = (event: E) => event.occurred_at_normalized ?? "";
  return [...events].sort((a, b) => {
    if (key(a) !== key(b)) return !key(a) ? 1 : !key(b) ? -1 : key(a) < key(b) ? -1 : 1;
    const at = a.occurred_at_time ?? "~";
    const bt = b.occurred_at_time ?? "~";
    if (at !== bt) return at < bt ? -1 : 1;
    return a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0;
  });
}

/**
 * THE MAPPING TABLE.
 *
 * `union` is the nearest honest counterpart in `ProceduralEventType`.
 * `exact` records whether it is a genuine match or an approximation, so the
 * approximations stay visible instead of reading as clean mappings. Where it is
 * false, the real sourced type is preserved in the ProceduralEvent's
 * `description` prefix and nothing downstream has to guess.
 */
export const EVENT_TYPE_MAPPING: Record<
  CaseEventType,
  { union: ProceduralEventType; area: ProceduralArea; exact: boolean; note?: string }
> = {
  "claim-filed": { union: "claim-filed", area: "commencement", exact: true },
  "claim-served": { union: "claim-served", area: "service", exact: true },
  "defence-filed": { union: "response-filed", area: "response", exact: false,
    note: "The union splits serve/file into response-served and response-filed; r. 9.01 requires both in one step." },
  "defendants-claim-issued": { union: "pleading-delivered", area: "response", exact: false,
    note: "The union has no defendant's-claim member. r. 10.01 (1) is a distinct Small Claims concept." },
  "noted-in-default": { union: "default-noted", area: "default", exact: true },
  "settlement-conference-held": { union: "conference-completed", area: "settlement", exact: true },
  "motion-served": { union: "motion-served", area: "motion", exact: true },
  "trial-date-fixed": { union: "trial-scheduled", area: "trial", exact: true },
  "trial-held": { union: "trial-completed", area: "trial", exact: true },
  "order-or-judgment-received": { union: "order-issued", area: "trial", exact: false,
    note: "The union distinguishes order-issued from judgment-issued; the user records receiving one document." },
  "enforcement-step": { union: "enforcement-started", area: "enforcement", exact: false,
    note: "r. 20 offers parallel routes and any number of steps; the union has a single start marker." },
  "other-user-described": { union: "unknown", area: "unknown", exact: false,
    note: "Deliberately unmapped. The user's event carries no procedural characterisation and none is invented here." },
};

/**
 * Events that belong to the story as it now reads. An event confirmed from a
 * sentence of the story ("confirmed-from-narrative", the sentence kept in
 * narrative_basis) counts only while that sentence is still in the story; after
 * the story changes, it no longer decides the stage or feeds an analysis (Part 3,
 * stale-story audit item 1). Events the person stated or confirmed from a
 * document are not story-derived and always count. With no story to compare
 * (an older case), nothing is dropped. "Still in the story" is each sentence of
 * narrative_basis being in it, curly or straight quotes alike (eventSentences.ts
 * storySaysEachSentence, the one owner): the owner's retest of test B, 27 Dec
 * 2026, item 1, where a quote of two story sentences that are not next to each
 * other was saved and then dropped on every read, so "Yes, this is right" never
 * confirmed it.
 */
export function eventsForStory(rows: CaseEventRow[], story: string | null | undefined): CaseEventRow[] {
  if (typeof story !== "string" || !story.trim()) return rows;
  return rows.filter((row) => row.source !== "confirmed-from-narrative" || !row.narrative_basis || storySaysEachSentence(row.narrative_basis, story));
}

/**
 * Live events: not retracted, and not superseded by another live row.
 *
 * Superseded rows are kept (decision 3 — the user was shown things based on the
 * original) and excluded from derivation.
 */
export function liveCaseEvents(rows: CaseEventRow[]): CaseEventRow[] {
  const supersededIds = new Set(
    rows
      .filter((row) => row.retracted_at === null && row.supersedes_event_id)
      .map((row) => row.supersedes_event_id as string),
  );

  return rows.filter((row) => row.retracted_at === null && !supersededIds.has(row.id));
}

/**
 * A date that can be relied on for ordering.
 *
 * Only 'exact' qualifies. An approximate date is the user's best recollection,
 * and sorting or comparing on it silently converts a guess into a fact.
 */
export function reliableOccurredAt(row: CaseEventRow): string | null {
  return row.date_certainty === "exact" ? row.occurred_at_normalized : null;
}

function describe(row: CaseEventRow): string {
  const mapping = EVENT_TYPE_MAPPING[row.event_type as CaseEventType];
  const base = row.description || "";

  // Where the mapping is approximate, the real sourced type is preserved so
  // nothing downstream has to infer it back out of the union member.
  if (mapping && !mapping.exact) {
    return base
      ? `[${row.event_type}] ${base}`
      : `[${row.event_type}]`;
  }

  return base;
}

export function toProceduralEvent(row: CaseEventRow): ProceduralEvent {
  const mapping = EVENT_TYPE_MAPPING[row.event_type as CaseEventType] ?? {
    union: "unknown" as ProceduralEventType,
    area: "unknown" as ProceduralArea,
    exact: false,
  };

  return {
    id: row.id,
    type: mapping.union,
    area: mapping.area,
    title: row.title,
    description: describe(row),
    occurredAtRaw: row.occurred_at_raw ?? undefined,
    // Only an exact date crosses over. buildProceduralState treats a present
    // normalized date as certain, so passing an approximation would upgrade a
    // recollection into a fact.
    occurredAtNormalized: reliableOccurredAt(row) ?? undefined,
    // Every row here is user-confirmed by construction: the table's source
    // CHECK has no 'system-inference' value.
    source: "user",
    relatedAuthorityIds: [],
    relatedDocumentIds: row.related_document_id ? [row.related_document_id] : [],
    relatedEvidenceIds: [],
    relatedDeadlineIds: [],
    // ProceduralEvent requires a confidence and case_events deliberately does
    // not store one — an ordinal over a user-stated fact is the pattern removed
    // repeatedly from this codebase. Every row is a confirmed user statement,
    // so this is a constant, not a judgment about the event.
    confidence: "high",
  };
}

export function toProceduralEvents(rows: CaseEventRow[]): ProceduralEvent[] {
  return liveCaseEvents(rows).map(toProceduralEvent);
}
