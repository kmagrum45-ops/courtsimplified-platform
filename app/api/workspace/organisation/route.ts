/**
 * Everything the workspace screens read: the document table, the chronology, the
 * communication log, the deadline tracker and the exhibit index.
 *
 * *** WHY ONE ROUTE AND NOT SIX ***
 *
 * Every one of these views is a different arrangement of the same three tables plus
 * the stage map. Six routes would each re-authenticate, re-check case ownership and
 * re-read `workspace_documents`, and the left nav switches between them constantly —
 * so six routes means six round trips to render one screen, and six places where a
 * `.eq("user_id", user.id)` could be forgotten.
 *
 * `view` selects the arrangement. Ownership is checked once, in one place.
 *
 * *** THE DEADLINES ARE NOT COMPUTED HERE ***
 *
 * They come from stepDeadlines.ts `caseTimelineDeadlines` (the one owner every page
 * reads, round of 10 Dec 2026, 1.1), through `computedDeadlinesFor`, which calls the
 * deadline engine, guards each
 * sentence against the content library and fills it. ACCURACY_ENGINE decision 5: the
 * engine no longer writes its own prose, because `outputGuard` is an allowlist and
 * interpolated prose assembled inside an engine is not a content-library item. This
 * route passes the engine's output through untouched and writes no law.
 *
 * *** WHAT THIS ROUTE MAY NOT RETURN ***
 *
 * CLAUDE.md §3. It returns counts, gaps and dates. It does not rank documents by
 * importance, score completeness, or say anything about how the case will go. A
 * missing document is reported as "no document recorded", which is the factual form
 * §3 permits.
 *
 * NO MODEL IS CALLED HERE.
 */

import { stepOfCase } from "@/src/lib/case-system/caseStep";
import { courtPathAsPathway } from "@/src/lib/case-system/casePosition";
import { caseTimelineDeadlines } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { decisionAttribution } from "@/src/lib/case-workspace/courtDecision";
import { COURT_DECISION_TYPE, DECISION_COLUMNS, decisionDetailsFor } from "@/src/lib/case-workspace/courtDecisionStore";
import { NextRequest, NextResponse } from "next/server";
import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";

import { createClient } from "@supabase/supabase-js";

import { getAuthenticatedUser, getAuthenticatedOwnedCase, getAuthenticatedOwnedCaseEvents } from "@/src/lib/supabase/serverAuth";
import { liveCaseEvents } from "@/src/lib/case-system/events/caseEventAdapter";
import { isUuid } from "@/src/lib/case-workspace/storagePaths";
import {
  documentOrder,
  proposeNumbering,
  proposeRenumberFromOne,
  type NumberableDocument,
} from "@/src/lib/case-workspace/exhibitNumbering";
import { buildTimeline, type TimelineDocumentInput } from "@/src/lib/case-workspace/timeline";
import {
  buildCommunicationLog,
  contactRowOf,
  type CommunicationRow,
} from "@/src/lib/case-workspace/communicationLog";
import { findDates, type DatePrecision, formatForPerson } from "@/src/lib/case-system/dates";
import { documentDateWords } from "@/src/lib/case-workspace/documentDate";
import { SUGGESTION_SCAN_CHARS, suggestFromText, suggestionsWanted, pictureWithNoWriting, suggestFromPicture, withPictureType } from "@/src/lib/case-workspace/documentSuggestions";
import { documentTypeById } from "@/src/lib/case-workspace/documentTypes";
import { fileWasRead, readingStateOf, stillReading } from "@/src/lib/case-workspace/readStatus";
import { claimNumberIn } from "@/src/lib/case-system/caseFile/claimNumber";
import { conferenceDayIn } from "@/src/lib/case-system/caseFile/conferenceNotice";
import { documentLine, documentName, documentNamesOf, evidenceDocumentOfRow, evidenceRecordOf } from "@/src/lib/case-system/evidence/evidenceRecord";
import { otherPartyOf } from "@/src/lib/case-system/caseFile/otherParty";
import { ownPartyLines } from "@/src/lib/case-system/caseFile/storyLines";
import { heldOwnClaimPartyName } from "@/src/lib/case-system/parties/ownClaimParty";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { DOCUMENT_TYPES } from "@/src/lib/case-workspace/documentTypes";
import { timelineStandingFor, todayInOntario } from "@/src/lib/content-library/nextStepPractical";
import { officialUrl, sourceName } from "@/src/lib/case-system/stage-map/citations";
import { safeError } from "@/src/lib/logging/safeLog";
import { UNLABELLED_UPLOAD_NAME } from "@/src/lib/case-system/copy/flowCopy";

export const runtime = "nodejs";

const DOCUMENT_COLUMNS =
  "id,case_id,storage_path,original_name,mime,size_bytes,uploaded_at," +
  "user_type,user_date,user_date_precision,user_date_end,user_label,exhibit_number,exhibit_suffix," +
  "parties,amount,notes,extraction_status,extraction_notice";

type DocumentRow = {
  id: string;
  original_name: string;
  mime: string;
  size_bytes: number;
  uploaded_at: string;
  user_type: string | null;
  user_date: string | null;
  user_date_precision: DatePrecision | null;
  user_date_end?: string | null;
  user_label: string | null;
  exhibit_number: number | null;
  exhibit_suffix: string | null;
  parties: string[] | null;
  /** numeric(12, 2): the database returns it as a JSON number (G2). */
  amount: number | string | null;
  notes: string | null;
  extraction_status: string;
  extraction_notice: string | null;
};

function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase server environment variables. Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function refuse(status: number, error: string, detail?: string) {
  return NextResponse.json({ success: false, error, detail }, { status });
}

/**
 * A document whose date the user has confirmed.
 *
 * *** WHY extraction_status DECIDES THIS ***
 *
 * `user_date` is written both when the user types a date and when a suggestion is
 * accepted, so the column alone cannot say which happened. What can: a document whose
 * text was read by OCR at low confidence is in `needs-details` precisely because it is
 * asking the user for the date. So a date on such a row has not been confirmed by
 * anybody, and the chronology must label it.
 *
 * A document with no date at all is neither confirmed nor unconfirmed — it is in the
 * "Date needed" group, and `dateConfirmedByUser` is not consulted for it.
 */
function dateIsConfirmed(row: DocumentRow): boolean {
  return row.user_date !== null && row.extraction_status !== "needs-details";
}

/** A read document the person has saved no detail of yet (documentSuggestions.ts suggestionsWanted; Part 2.2). */
function wantsSuggestions(row: DocumentRow): boolean {
  // Or a picture the reader found no writing in, offered as a photo (pictureWithNoWriting; item G, 28 Dec 2026).
  return suggestionsWanted(row, fileWasRead(row.extraction_status) || pictureWithNoWriting(row));
}

/** The suggestions for the details this document does not have yet; null when the text suggests none of them. */
function suggestionFor(row: DocumentRow, text: string | null, names: readonly string[]) {
  // Only the text's opening is read, dates included (findDates grows fast on a long scan: review of 13 Dec 2026).
  const scanned = text ? text.slice(0, SUGGESTION_SCAN_CHARS) : null;
  // A picture is a photo unless its words name another type (withPictureType; R74, 30 Dec 2026).
  const found = withPictureType(suggestFromText(scanned, { names, dates: scanned ? findDates(scanned) : [] }) ?? (pictureWithNoWriting(row) ? suggestFromPicture() : null), row.mime);
  if (!found) return null;
  const suggestion = {
    type: row.user_type ? null : found.type ? { id: found.type.id, label: documentTypeById(found.type.id)?.label ?? found.type.id, words: found.type.words } : null,
    // A date with two readings is asked (ambiguityPrompt), never suggested beside it.
    date: row.user_date || ambiguityPrompt(row, text) ? null : found.date ? { ...found.date, display: documentDateWords(found.date.start, "day", found.date.end, formatForPerson) } : null,
    people: (row.parties ?? []).length ? [] : found.people,
    amount: row.amount !== null ? null : found.amount,
    amountsSeen: row.amount !== null ? [] : found.amountsSeen,
    description: row.notes ? null : found.description,
    // Kept in the description on Confirm (documentSuggestions.ts suggestedNotes), so offered only while there is none (D2).
    time: row.notes ? null : found.time,
    proofOfService: row.notes ? null : found.proofOfService,
  };
  const any = suggestion.type || suggestion.date || suggestion.people.length || suggestion.amount || suggestion.amountsSeen.length > 1 || suggestion.description || suggestion.time || suggestion.proofOfService;
  return any ? suggestion : null;
}

/**
 * Both parties' names the case holds, for matching in a document's text: the other party's (otherParty.ts, the one reader)
 * and the person's own (storyLines.ts ownPartyLines, the one builder of their lines). G1, round of 15 Dec 2026: "suggest
 * BOTH parties named in it (the person's own name was never suggested)".
 */
async function caseNamesFor(req: NextRequest, user: Awaited<ReturnType<typeof getAuthenticatedUser>>, caseId: string): Promise<string[]> {
  if (!user) return [];
  try {
    // Only the parts of the record the parties are read from, never the whole record (the 57014 timeouts, below).
    const full = await getAuthenticatedOwnedCase(req, user, caseId, { masterKeys: ["intakeCheckpoint", "intakeData"] });
    if (!full) return [];
    const file = caseFileOfMaster(full.master_result, full.court_path);
    // The person's name and business name (C4 "TEST Ruiz Landscaping"), the other side's, and the party of the person's
    // own claim (C4 and C6 "TEST Stoneline Concrete Ltd."): D2, round of 18 Dec 2026.
    const lines = ownPartyLines(file);
    const own = ["you:name", "you:alsoKnownAs"].map((fact) => lines.find((line) => line.fact === fact)?.value.trim() ?? "");
    return [...own, ...otherPartyOf(file).names, heldOwnClaimPartyName(file) ?? ""].filter(Boolean);
  } catch {
    return [];
  }
}

function toNumberable(row: DocumentRow): NumberableDocument {
  return {
    id: row.id,
    userDate: row.user_date,
    userDatePrecision: row.user_date_precision ?? "day",
    exhibitNumber: row.exhibit_number,
    exhibitSuffix: row.exhibit_suffix,
    uploadedAt: row.uploaded_at,
    originalName: row.original_name,
  };
}

/**
 * Dates found in a document's own text that disagree about day and month.
 *
 * *** WHY THIS IS SURFACED RATHER THAN RESOLVED ***
 *
 * "03/04/2026" is 3 April to most of the world and 4 March to some of it, and nothing
 * in the document says which. The deadline engine's `parseUserDate` refuses an
 * ambiguous date outright, which is right for a date a deadline is counted from.
 *
 * Here the document is already stored and the user is labelling it, so the better
 * answer is to ask: the inline prompt offers both readings and the user picks. Guessing
 * would put a date in a chronology that the document does not support, and a chronology
 * is read as a record of what happened.
 */
function ambiguityPrompt(row: DocumentRow, text: string | null): {
  raw: string;
  dayFirst: string;
  monthFirst: string;
} | null {
  if (row.user_date !== null || !text) return null;

  for (const found of findDates(text)) {
    if (!found.ambiguous) continue;
    return {
      raw: found.source,
      dayFirst: formatForPerson(found.ambiguous.dayFirst, "day"),
      monthFirst: formatForPerson(found.ambiguous.monthFirst, "day"),
    };
  }
  return null;
}

async function getOrganisation(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return refuse(401, "Authentication is required.");

    const { searchParams } = new URL(req.url);
    const caseId = String(searchParams.get("caseId") || "").trim();
    const view = String(searchParams.get("view") || "documents").trim();

    if (!isUuid(caseId)) return refuse(400, "A valid case id is required.");

    // Only the timeline view reads master_result; the others (the documents
    // count every case page asks for on opening) check ownership only, and
    // do not read the whole record (2026-10-14, GET 57014 in run 38525903567).
    const ownedCase = await getAuthenticatedOwnedCase(req, user, caseId, view === "timeline" ? {} : { masterKeys: [] });
    if (!ownedCase) return refuse(404, "Case not found.");

    const supabase = getSupabaseAdmin();

    /*
     * Both clauses are deliberate. A service-role client bypasses RLS entirely, so on
     * this path the only thing scoping the query to the caller is written here.
     */
    const { data: documentRows, error: documentError } = await supabase
      .from("workspace_documents")
      .select(DOCUMENT_COLUMNS)
      .eq("user_id", user.id)
      .eq("case_id", caseId)
      .is("deleted_at", null)
      .order("uploaded_at", { ascending: true });

    if (documentError) {
      console.error("workspace organisation read error:", safeError(documentError));
      return refuse(500, "CourtSimplified could not load this case.");
    }

    const allDocuments = (documentRows ?? []) as unknown as DocumentRow[];

    /*
     * Court decisions the person downloaded from CanLII (2026-10-07) are kept
     * with the case but are not part of its story: a decision's date is not an
     * event in the person's chronology, and a decision is not their evidence to
     * number as an exhibit. So they are listed on their own, with "Source:
     * CanLII" (courtDecision.ts), and left out of every other view.
     */
    const decisionRows = allDocuments.filter((row) => row.user_type === COURT_DECISION_TYPE);
    const documents = allDocuments.filter((row) => row.user_type !== COURT_DECISION_TYPE);
    /*
     * Every document's one name among ALL the case's documents (evidenceRecord.ts documentNamesOf; site owner, BIG TEST 1,
     * Part 2, item 2: unique, the date added where two would match, "Needs a name" for none), for every view below, so a
     * document is never named among only some of its case's documents.
     */
    const uniqueNames = documentNamesOf(documents.map(evidenceDocumentOfRow));
    const shownDocuments = new Map(evidenceRecordOf(null, documents.map(evidenceDocumentOfRow), formatForPerson).documents.map((doc) => [doc.id, doc]));

    // ---- claim-number: what the case's court papers give as the claim number (round of 15 Dec 2026, B2) ----
    /*
     * Page 1's claim-number question offers these under its box, as suggestions the person uses or not (CLAUDE.md s. 4);
     * nothing is saved here. Read by code (caseFile/claimNumber.ts claimNumberIn) from read documents that are court
     * papers, by type or by their own words, never from an insurance "claim number". Each is named as the person named it
     * (evidenceRecord.ts documentLine: "Exhibit 2: Plaintiff's Claim"); one with no label and no type by the owner's words
     * with its file name, the one place a file name is shown with a suggestion (owner, 16 Dec 2026). At most three.
     *
     * conference-date (G1b, owner 17 Dec 2026): the same reading, for page 1's settlement conference question: each day
     * and time a court paper gives for a settlement conference (caseFile/conferenceNotice.ts conferenceDayIn), named the
     * same way.
     */
    if (view === "claim-number" || view === "conference-date") {
      const read = documents.filter((row) => fileWasRead(row.extraction_status));
      const texts = new Map<string, string>();
      if (read.length > 0) {
        const { data: textRows } = await supabase
          .from("workspace_document_text")
          .select("document_id,extracted_text")
          .eq("user_id", user.id)
          .in("document_id", read.map((row) => row.id));
        for (const row of textRows ?? []) if (row.extracted_text) texts.set(row.document_id, row.extracted_text);
      }
      const unlabelled = new Set(read.filter((row) => !(row.user_label ?? "").trim() && !row.user_type).map((row) => row.id));
      const named = new Map(read.map((row) => [row.id, unlabelled.has(row.id) ? UNLABELLED_UPLOAD_NAME(row.original_name ?? "") : shownDocuments.has(row.id) ? documentLine(shownDocuments.get(row.id)!) : ""]));
      const seen = new Set<string>();
      const suggestions: { value: string; words: string; document: string; day?: string; time?: string | null }[] = [];
      const readFrom = view === "conference-date" ? conferenceDayIn : claimNumberIn;
      for (const row of read) {
        for (const found of readFrom(texts.get(row.id)?.slice(0, SUGGESTION_SCAN_CHARS), row.user_type)) {
          if (seen.has(found.value.toUpperCase()) || suggestions.length >= 3) continue;
          seen.add(found.value.toUpperCase());
          suggestions.push({ ...found, document: named.get(row.id) ?? "" });
        }
      }
      // Where the site is with reading the case's documents (owner, 18 Dec 2026: page 1 never sits silent while a document is
      // read or after it fails): the ids still waiting or being read, so the page asks for their read (readUpload.ts) and asks
      // again until they finish; and whether one could not be read. One decision, readStatus.ts readingStateOf.
      const states = documents.map((row) => ({ id: row.id, state: readingStateOf(row.extraction_status, row.extraction_notice) }));
      return NextResponse.json({
        suggestions,
        reading: states.filter((each) => stillReading(each.state)).map((each) => each.id),
        couldNotRead: states.some((each) => each.state === "could-not-read"),
      });
    }

    // ---- documents: the table, with its "Date needed" group ----

    if (view === "documents") {
      const { dated, undated } = documentOrder(documents.map(toNumberable));

      /*
       * Extracted text is read ONLY for the documents that have no date (to offer an ambiguity prompt) and for read
       * documents whose details are not all set (to offer suggestions, documentSuggestions.ts; Part 2.2). Loading it for
       * the whole table would pull every document's full text into a list request that never displays it.
       */
      const undatedIds = undated.map((entry) => entry.id);
      const suggestIds = documents.filter(wantsSuggestions).map((row) => row.id);
      const textIds = [...new Set([...undatedIds, ...suggestIds])];
      const textById = new Map<string, string>();
      // The names the case holds (the other party), matched in a document's text; read only when a document wants them.
      const names = suggestIds.length > 0 ? await caseNamesFor(req, user, caseId) : [];

      if (textIds.length > 0) {
        const { data: textRows } = await supabase
          .from("workspace_document_text")
          .select("document_id,extracted_text")
          .eq("user_id", user.id)
          .in("document_id", textIds);

        for (const row of textRows ?? []) {
          if (row.extracted_text) textById.set(row.document_id, row.extracted_text);
        }
      }

      const byId = new Map(documents.map((row) => [row.id, row]));

      const shape = (id: string) => {
        const row = byId.get(id);
        if (!row) return null;
        return {
          id: row.id,
          exhibitNumber: row.exhibit_number,
          exhibitSuffix: row.exhibit_suffix,
          originalName: row.original_name,
          label: row.user_label,
          name: uniqueNames.get(row.id) ?? "",
          type: row.user_type,
          date: row.user_date,
          datePrecision: row.user_date_precision ?? "day",
          dateRangeEnd: row.user_date_end ?? null,
          // A day, a month, a year or a range of days, worded once (documentDate.ts).
          displayDate: documentDateWords(row.user_date, row.user_date_precision ?? "day", row.user_date_end, formatForPerson),
          dateConfirmedByUser: dateIsConfirmed(row),
          extractionStatus: row.extraction_status,
          extractionNotice: row.extraction_notice,
          parties: row.parties ?? [],
          amount: row.amount,
          notes: row.notes,
          ambiguity: ambiguityPrompt(row, textById.get(row.id) ?? null),
          // What the read text suggests for the details not set yet: shown to confirm, never saved on its own (s. 4).
          suggestion: wantsSuggestions(row) ? suggestionFor(row, textById.get(row.id) ?? null, names) : null,
        };
      };

      // Read apart from the main select; empty until migration 20261007090000
      // is applied, and the decisions still list with "Source: CanLII".
      const details = await decisionDetailsFor(
        (ids) => supabase.from("workspace_documents").select(DECISION_COLUMNS).eq("user_id", user.id).in("id", ids),
        decisionRows,
      );
      const decisions = decisionRows.map((row) => {
        const decision = details.get(row.id) ?? {};
        return {
          id: row.id,
          exhibitNumber: null,
          exhibitSuffix: null,
          originalName: row.original_name,
          label: row.user_label,
          type: row.user_type,
          date: null,
          datePrecision: "day" as const,
          displayDate: null,
          dateConfirmedByUser: false,
          extractionStatus: row.extraction_status,
          extractionNotice: row.extraction_notice,
          parties: [],
          amount: null,
          notes: row.notes,
          ambiguity: null,
          decision,
          attribution: decisionAttribution(decision),
        };
      });

      return NextResponse.json({
        success: true,
        view,
        documentTypes: DOCUMENT_TYPES,
        decisions,
        dated: dated.map((entry) => shape(entry.id)).filter(Boolean),
        /*
         * A named group rather than a null date sorted to the bottom. A document with
         * no date is not late in the chronology, it is absent from it, and the user has
         * something to do about that.
         */
        dateNeeded: undated.map((entry) => shape(entry.id)).filter(Boolean),
        counts: {
          total: allDocuments.length,
          decisions: decisions.length,
          dated: dated.length,
          dateNeeded: undated.length,
        },
      });
    }

    // ---- the chronology ----

    if (view === "timeline") {
      /*
       * No read of workspace_timeline_events (BIG TEST 1, item 4: one record of events). It selected title and
       * event_date_precision, columns that table never had, and dropped the error, so this view always received no rows;
       * nothing writes the table, and 20261221090000_one_events_record.sql copied its confirmed rows into the events table,
       * which the Timeline lists.
       */

      /*
       * THE DEADLINES, FROM THE ONE OWNER (round of 10 Dec 2026, item 1.1;
       * site owner: "stepDeadlines.ts is the one owner, the organisation
       * route's copy is deleted"). T1's header said "If August 15, 2026 is
       * right, your deadline is August 15, 2028" while this view said "No
       * deadlines can be worked out yet": this route counted with a step of
       * its own, dates of its own (a story date not yet
       * confirmed counted outright, against check 21) and no "If ... is
       * right" deadline. Now: the step the header and dashboard read
       * (stepOfCase), and the deadlines caseDeadlines gives the case page,
       * Case file and Forms tab (same dates, same notice filter), with the
       * header's "If ... is right" deadline.
       */
      // The court column, as the case layout and the dashboard read it (review of #727: the record also falls back to the
      // intake's court, which could give the Timeline a step the header has none for).
      const stepId = stepOfCase(ownedCase.master_result, courtPathAsPathway(ownedCase.court_path)) || null;
      const { computed, limits: stepLimits, ifRight, countedFrom } = caseTimelineDeadlines(ownedCase.master_result, ownedCase.court_path, stepId);

      /*
       * Where each counted date stands today, in the Overview card's words
       * (deadlineStandingFor -> deadlineLineFor, Ontario's today): the Timeline
       * and the Case file showed "2026-10-10" for a Toronto notice the card
       * called passed, with the engine's "the last day for this is Saturday"
       * and no passed warning (walkthrough run 2026-10-14, SW).
       */
      const today = todayInOntario();
      const standingFor = (deadlineId: string) => {
        const limit = stepLimits.find((deadline) => deadline.id === deadlineId);
        const entry = computed.find((item) => item.deadlineId === deadlineId);
        return limit && entry ? timelineStandingFor(limit, entry, today, sourceName) : undefined;
      };
      const deadlineRules = Object.fromEntries(
        stepLimits.map((deadline) => [
          deadline.id,
          {
            standing: standingFor(deadline.id),
            // The law's name with the section: "Limitations Act, 2002, s. 4",
            // never a bare "s. 4" (held-back walkthrough, 2026-10-09).
            rule: deadline.rule ? `${sourceName(deadline.rule)}, ${deadline.rule.pinpoint}` : null,
            url: deadline.rule ? officialUrl(deadline.rule) : null,
            what: deadline.what,
            // The story event a count from the day it happened starts from ("Counted from", 16 Dec 2026).
            ...(countedFrom?.deadlineId === deadline.id ? { countedFrom: countedFrom.found } : {}),
          },
        ]),
      );

      const timelineDocuments: TimelineDocumentInput[] = documents.map((row) => ({
        id: row.id,
        userDate: row.user_date,
        userDatePrecision: row.user_date_precision ?? "day",
        userDateEnd: row.user_date_end ?? null,
        name: uniqueNames.get(row.id) ?? "",
        userType: null,
        exhibitNumber: row.exhibit_number,
        exhibitSuffix: row.exhibit_suffix,
        dateConfirmedByUser: dateIsConfirmed(row),
      }));

      const timeline = buildTimeline({
        documents: timelineDocuments,
        events: [],
        deadlines: computed,
        deadlineRules,
      });

      return NextResponse.json({ success: true, view, ...timeline, ifRight });
    }

    // ---- the communication log ----

    if (view === "communications") {
      /*
       * THE LOG IS A FILTER OF THE EVENTS (site owner, BIG TEST 1, item 4: "Communication log = a filtered view of those
       * events"): the case's live events where contact_direction is set (supabase/migrations/20261221090000_one_events_record.sql),
       * read through the one allowed read of the events (getAuthenticatedOwnedCaseEvents), the person's own token. The old workspace_communications rows were
       * copied into the events by that migration; nothing reads that table any more.
       */
      const contacts = liveCaseEvents(await getAuthenticatedOwnedCaseEvents(req, user, caseId)).filter((event) => event.contact_direction);

      // The attached documents' names, the person's own rows only, so each entry can name its document (G5).
      const attachedIds = [...new Set(contacts.map((event) => event.related_document_id).filter((id): id is string => typeof id === "string"))];
      const names = new Map<string, string>();
      if (attachedIds.length) {
        const { data: attached } = await supabase
          .from("workspace_documents")
          .select("id,user_label,user_type,notes,exhibit_number,exhibit_suffix")
          .eq("user_id", user.id)
          .eq("case_id", caseId)
          .in("id", attachedIds);
        // By exhibit and name (round of 18 Dec 2026, D5: "Exhibit 3: Emails with Grace"), never the file name.
        // Named among all the case's documents (uniqueNames); a document deleted since is named among those attached.
        for (const document of evidenceRecordOf(null, (attached ?? []).map(evidenceDocumentOfRow)).documents) names.set(document.id, documentName(shownDocuments.get(document.id) ?? document));
      }

      const log = buildCommunicationLog(
        contacts
          .map((event) => contactRowOf(event, event.related_document_id ? names.get(event.related_document_id) ?? null : null))
          .filter((row): row is CommunicationRow => row !== null),
      );

      return NextResponse.json({ success: true, view, ...log });
    }

    // ---- the exhibit index, and what numbering would do ----

    if (view === "exhibits") {
      const numberable = documents.map(toNumberable);
      const describe = (id: string) => uniqueNames.get(id) ?? "";

      const proposal = proposeNumbering(numberable);
      const renumber = proposeRenumberFromOne(numberable);

      return NextResponse.json({
        success: true,
        view,
        /*
         * Both are PROPOSALS (§4). Nothing is applied by reading this view, and the
         * renumber carries the warning that says what it would break.
         */
        addNew: {
          proposed: proposal.proposed.map((entry) => ({
            ...entry,
            description: describe(entry.documentId),
          })),
          needDates: proposal.needDates.map((id) => ({ id, description: describe(id) })),
          warning: proposal.warning,
        },
        renumberFromOne: {
          proposed: renumber.proposed.map((entry) => ({
            ...entry,
            description: describe(entry.documentId),
          })),
          needDates: renumber.needDates.map((id) => ({ id, description: describe(id) })),
          warning: renumber.warning,
          changeCount: renumber.proposed.filter((entry) => entry.isChange).length,
        },
      });
    }

    return refuse(
      400,
      "Unknown view.",
      "Use documents, timeline, communications or exhibits.",
    );
  } catch (error) {
    console.error("workspace organisation error:", safeError(error));
    return refuse(500, "CourtSimplified could not load this case.");
  }
}

// Document tables and counts remain factual and available during intake.
// The timeline view can include computed procedural information.
export const GET = (request: NextRequest) => new URL(request.url).searchParams.get("view") === "timeline"
  ? withConfirmedGuidance(getOrganisation, { currentAnalysis: true })(request)
  : getOrganisation(request);
