import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { sideWordsOf } from "@/src/lib/case-system/parties/parties";
import { documentNamesOf, evidenceDocumentOfRow } from "@/src/lib/case-system/evidence/evidenceRecord";
import { courtCityOf } from "@/src/lib/case-system/caseFile/courtCity";
import { otherPartyOf } from "@/src/lib/case-system/caseFile/otherParty";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { claimNumberOf } from "@/src/lib/case-system/caseFile/claimNumber";
/**
 * Builds the exhibit book, and applies a numbering the user has confirmed.
 *
 * GET  — returns the book as a PDF, or just its index when `preview=1`.
 * POST — applies a numbering proposal the user accepted; with `preview: true`, returns the proposal and writes nothing
 *        (the exhibit-number control, round of 10 Dec 2026, Part 2.3). `mode: "your-order"` numbers the dated documents in
 *        the order the person chose (`order`), from 1 (exhibitNumbering.ts proposeInYourOrder).
 *
 * *** WHY THE PREVIEW DOES NOT DOWNLOAD THE DOCUMENTS ***
 *
 * A preview shows the cover and the index. Assembling the real book means downloading
 * every document from storage — potentially hundreds of megabytes for a case with forty
 * scans — and a user flicking to the exhibit book tab in the left nav must not trigger
 * that. `preview=1` builds from the rows alone, so the index shows labels, dates and
 * descriptions with no page numbers, which is exactly what a preview can honestly claim.
 *
 * Page numbers appear only in the real build, where they are recorded from the assembled
 * document. `test:workspace-organisation` verifies that by reading the finished PDF back.
 *
 * *** THE NUMBERING POST IS A CONFIRMATION, NOT A COMMAND ***
 *
 * CLAUDE.md §4. The client sends back the proposal it was shown; the server recomputes
 * the same proposal and refuses if they disagree, so a stale screen cannot apply a
 * numbering the user never saw. A renumber that moves an existing number additionally
 * requires `acknowledgeRenumber`, because that is the operation that invalidates
 * references already served on the other side.
 *
 * NO MODEL IS CALLED HERE.
 */

import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@supabase/supabase-js";

import { getAuthenticatedUser, getAuthenticatedOwnedCase } from "@/src/lib/supabase/serverAuth";
import { DOCUMENT_BUCKET, isUuid } from "@/src/lib/case-workspace/storagePaths";
import { COURT_DECISION_TYPE } from "@/src/lib/case-workspace/courtDecision";
import { readCaseRecord } from "@/src/lib/case-system/caseRecord";
import {
  EXHIBIT_NUMBERING_WORDS,
  exhibitLabel,
  numberedWithoutDate,
  proposeInYourOrder,
  proposeNumbering,
  proposeRenumberFromOne,
  type NumberableDocument,
} from "@/src/lib/case-workspace/exhibitNumbering";
import {
  buildExhibitBook,
  EXHIBIT_BOOK_INDEX_HEADER,
  EXHIBIT_BOOK_PAGES_HEADER,
  exhibitBookPagesHeader,
  type ExhibitBookCase,
  type ExhibitBookDocument,
} from "@/src/lib/case-workspace/exhibitBook";
import type { DatePrecision } from "@/src/lib/case-system/dates";
import { UnprintableText, exhibitBookUnprintableMessage } from "@/src/lib/case-system/forms/printableText";
import { safeError } from "@/src/lib/logging/safeLog";

export const runtime = "nodejs";

/** Enough for a real book; beyond this the user is told to split it. */
const MAX_BOOK_BYTES = 120 * 1024 * 1024;

type Row = {
  id: string;
  original_name: string;
  mime: string;
  size_bytes: number;
  storage_path: string;
  uploaded_at: string;
  user_type: string | null;
  user_date: string | null;
  user_date_precision: DatePrecision | null;
  user_date_end?: string | null;
  user_label: string | null;
  notes?: string | null;
  exhibit_number: number | null;
  exhibit_suffix: string | null;
};

const COLUMNS =
  "id,original_name,mime,size_bytes,storage_path,uploaded_at," +
  "user_type,user_date,user_date_precision,user_date_end,user_label,exhibit_number,exhibit_suffix,notes";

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

const toNumberable = (row: Row): NumberableDocument => ({
  id: row.id,
  userDate: row.user_date,
  userDatePrecision: row.user_date_precision ?? "day",
  exhibitNumber: row.exhibit_number,
  exhibitSuffix: row.exhibit_suffix,
  uploadedAt: row.uploaded_at,
  originalName: row.original_name,
});

async function getGuidance(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return refuse(401, "Authentication is required.");

    const { searchParams } = new URL(req.url);
    const caseId = String(searchParams.get("caseId") || "").trim();
    const preview = searchParams.get("preview") === "1";

    if (!isUuid(caseId)) return refuse(400, "A valid case id is required.");

    const ownedCase = await getAuthenticatedOwnedCase(req, user, caseId);
    if (!ownedCase) return refuse(404, "Case not found.");

    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("workspace_documents")
      .select(COLUMNS)
      .eq("user_id", user.id)
      .eq("case_id", caseId)
      .is("deleted_at", null);

    if (error) {
      console.error("exhibit book read error:", safeError(error));
      return refuse(500, "CourtSimplified could not load this case's exhibits.");
    }

    // A court decision from CanLII is kept with the case for the person's own
    // research; it is not their evidence and never goes in the book (2026-10-07).
    const evidence = ((data ?? []) as unknown as Row[]).filter((row) => row.user_type !== COURT_DECISION_TYPE);
    /*
     * Every document's one name among ALL the case's documents (evidenceRecord.ts documentNamesOf; site owner, BIG TEST 1,
     * Part 2, item 2: "Two exhibits never show the same name; if they would, add the date"), so the book's names are the
     * names every other screen shows. Only the numbered ones go in the book.
     */
    const names = documentNamesOf(evidence.map(evidenceDocumentOfRow));
    const rows = evidence.filter((row) => row.exhibit_number !== null);

    if (rows.length === 0) {
      return refuse(
        409,
        "No exhibits yet.",
        "Give your documents exhibit numbers first, and they will appear in the book.",
      );
    }

    /*
     * Names and file number from the one case record (2026-10-12). They used to
     * come from `caseContext`, which nothing writes, so the cover was always
     * blank. Who is plaintiff and who is defendant follows the person's recorded
     * side; with no recorded side, neither name is placed rather than guessed.
     */
    const record = readCaseRecord(ownedCase.master_result, ownedCase.court_path);
    const side = record.side?.value ?? null;
    const you = record.yourName || null;
    // Every other party, each its own name (caseFile/otherParty.ts; Chrome milestone test of #550, row 21).
    const held = caseFileOfMaster(ownedCase.master_result, ownedCase.court_path);
    const them = otherPartyOf(held, record.otherParty).words || null;

    /*
     * The cover (site owner, BIG TEST 1, Part 2, item 3): the court's heading from its court (exhibitBookHeading), the court
     * office the case holds (courtCity.ts; none is guessed), the file number once held, the parties by side, and whose book
     * it is. No case title is printed, so a placeholder title can never reach the book.
     */
    const caseDetails: ExhibitBookCase = {
      courtPath: ownedCase.court_path ?? null,
      courtOffice: courtCityOf(held) || null,
      // Small Claims: the claim number's one owner (caseFile/claimNumber.ts, B2); Civil: its own form field.
      courtFileNumber: (ownedCase.court_path === "small-claims" ? claimNumberOf(held).words : record.courtFileNumber) || null,
      plaintiff: side === "bringing" ? you : side === "responding" ? them : null,
      defendant: side === "bringing" ? them : side === "responding" ? you : null,
      sideWords: sideWordsOf(ownedCase.court_path),
      side,
      yourName: you,
    };

    const documents: ExhibitBookDocument[] = rows.map((row) => ({
      id: row.id,
      exhibitNumber: row.exhibit_number as number,
      exhibitSuffix: row.exhibit_suffix,
      userLabel: row.user_label,
      originalName: row.original_name,
      notes: row.notes ?? null,
      userType: row.user_type,
      userDate: row.user_date,
      userDatePrecision: row.user_date_precision ?? "day",
      userDateEnd: row.user_date_end ?? null,
      name: names.get(row.id),
      mime: row.mime,
    }));

    if (preview) {
      /*
       * No bytes fetched. The index comes back with `page: null` throughout, which is
       * honest: a preview cannot know a page number, and showing a plausible one would
       * be the index-disagrees-with-book failure in its most damaging form.
       */
      const book = await buildExhibitBook(caseDetails, documents);
      return NextResponse.json({
        success: true,
        preview: true,
        index: book.index,
        separateCount: book.separateCount,
        caseDetails,
      });
    }

    const totalBytes = rows.reduce((sum, row) => sum + Number(row.size_bytes ?? 0), 0);
    if (totalBytes > MAX_BOOK_BYTES) {
      return refuse(
        413,
        "This book is too large to build in one go.",
        `The documents come to ${(totalBytes / (1024 * 1024)).toFixed(0)} MB. Building a ` +
          `book this size would time out. Removing the largest scans from the book, or ` +
          `splitting it in two, will work.`,
      );
    }

    // Fetch the bytes for the documents that can be placed.
    for (const document of documents) {
      const row = rows.find((candidate) => candidate.id === document.id);
      if (!row) continue;
      const { data: blob } = await supabase.storage
        .from(DOCUMENT_BUCKET)
        .download(row.storage_path);
      if (blob) document.bytes = new Uint8Array(await blob.arrayBuffer());
    }

    const book = await buildExhibitBook(caseDetails, documents);

    return new NextResponse(Buffer.from(book.bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="exhibit-book.pdf"',
        /*
         * What the site says once it is built (site owner: "Your exhibit book is ready (N pages)" ... "After building, the
         * site's index shows the same page numbers as the PDF"): the page count, and each exhibit's label with its page
         * (exhibitBookPagesHeader). Labels and numbers only: nothing of the person's in a header.
         */
        [EXHIBIT_BOOK_PAGES_HEADER]: String(book.pageCount),
        [EXHIBIT_BOOK_INDEX_HEADER]: exhibitBookPagesHeader(book.index),
        /*
         * The book contains the user's evidence. No cache, anywhere, ever — a shared
         * computer is the exposure DATA_FLOW_INVENTORY §4.3 is about.
         */
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
      },
    });
  } catch (error) {
    // The error's name only: its message can carry the person's names, titles or file names (16 Nov 2026).
    console.error("exhibit book error:", safeError(error));
    if (error instanceof UnprintableText) return refuse(422, exhibitBookUnprintableMessage(error.characters));
    return refuse(500, "CourtSimplified could not build the exhibit book.");
  }
}

async function postGuidance(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return refuse(401, "Authentication is required.");

    const body = (await req.json()) as {
      caseId?: string;
      mode?: "add-new" | "renumber-from-one" | "your-order";
      acknowledgeRenumber?: boolean;
      /** "your-order": the dated documents' ids, in the order the person put them. */
      order?: unknown;
      /** Return the proposal, write nothing (what the control shows before the person confirms). */
      preview?: boolean;
      /** "your-order": each dated document's number as the screen showed it ("was"), so a change since is refused. */
      shown?: unknown;
      /** What the screen showed, echoed back. */
      expect?: { documentId: string; exhibitNumber: number; exhibitSuffix: string | null }[];
    };

    const caseId = String(body.caseId || "").trim();
    if (!isUuid(caseId)) return refuse(400, "A valid case id is required.");

    const ownedCase = await getAuthenticatedOwnedCase(req, user, caseId);
    if (!ownedCase) return refuse(404, "Case not found.");

    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("workspace_documents")
      .select(COLUMNS)
      .eq("user_id", user.id)
      .eq("case_id", caseId)
      .is("deleted_at", null);

    if (error) {
      console.error("exhibit numbering read error:", safeError(error));
      return refuse(500, "CourtSimplified could not load this case's documents.");
    }

    // Court decisions are not exhibits (see the GET above).
    const numberable = ((data ?? []) as unknown as Row[])
      .filter((row) => row.user_type !== COURT_DECISION_TYPE)
      .map(toNumberable);

    const mode = body.mode === "renumber-from-one" ? "renumber-from-one" : body.mode === "your-order" ? "your-order" : "add-new";
    const rowsById = new Map(((data ?? []) as unknown as Row[]).map((row) => [row.id, row]));
    // The one name of a document among the case's documents (evidenceRecord.ts documentNamesOf; A3): never its file name.
    const names = documentNamesOf(((data ?? []) as unknown as Row[]).filter((row) => row.user_type !== COURT_DECISION_TYPE).map(evidenceDocumentOfRow));
    const nameOf = (id: string) => (rowsById.has(id) ? names.get(id) ?? "" : "");

    // Numbering from 1 beside a document that keeps its number but lost its date would print two of one number.
    if (mode !== "add-new") {
      const stranded = numberedWithoutDate(numberable);
      if (stranded.length > 0) {
        return refuse(409, EXHIBIT_NUMBERING_WORDS.numberedWithoutDate(stranded.map((document) => nameOf(document.id)).join(", ")));
      }
    }

    // The person's order: every dated document once, ids only (a list from another case or a stale screen numbers nothing).
    const order = Array.isArray(body.order) && body.order.length <= 1000 && body.order.every((id) => typeof id === "string" && isUuid(id)) ? (body.order as string[]) : null;
    const ordered = mode === "your-order" ? (order ? proposeInYourOrder(numberable, order) : null) : null;
    if (mode === "your-order" && !ordered) {
      return refuse(409, "The numbering has changed since you saw it.", EXHIBIT_NUMBERING_WORDS.changedSinceShown);
    }
    // The numbers the person saw beside each document: a number given or moved since (another tab) is refused, so the
    // tick never covers a move they were not shown.
    if (mode === "your-order" && body.preview !== true) {
      const now = new Map(numberable.map((document) => [document.id, document.exhibitNumber === null ? null : exhibitLabel(document.exhibitNumber, document.exhibitSuffix || null)]));
      const shown = Array.isArray(body.shown) ? (body.shown as { documentId?: unknown; was?: unknown }[]) : null;
      const agrees =
        shown !== null &&
        shown.length === order!.length &&
        order!.every((id) => shown.some((entry) => entry.documentId === id && (entry.was ?? null) === now.get(id)));
      if (!agrees) return refuse(409, "The numbering has changed since you saw it.", EXHIBIT_NUMBERING_WORDS.changedSinceShown);
    }
    const proposal =
      ordered ??
      (mode === "renumber-from-one"
        ? proposeRenumberFromOne(numberable)
        : proposeNumbering(numberable));

    // What the control shows before the person confirms: the proposal, each document's name and date, nothing written.
    if (body.preview === true) {
      const describe = (id: string) => { const row = rowsById.get(id); return { documentId: id, name: nameOf(id), date: row?.user_date ?? null, datePrecision: row?.user_date_precision ?? "day" }; };
      const wasOf = (id: string) => { const row = rowsById.get(id); return row?.exhibit_number != null ? exhibitLabel(row.exhibit_number, row.exhibit_suffix || null) : null; };
      return NextResponse.json({
        success: true,
        preview: true,
        mode,
        proposed: proposal.proposed.map((entry) => ({ ...entry, ...describe(entry.documentId), was: wasOf(entry.documentId) })),
        needDates: proposal.needDates.map(describe),
        warning: proposal.warning,
      });
    }

    /*
     * *** THE SCREEN'S PROPOSAL AND THE SERVER'S MUST AGREE ***
     *
     * The user confirmed a specific set of numbers. If a document was added or dated
     * since that screen rendered, the server's proposal differs — and applying it would
     * assign numbers the user never saw, which is deciding for them (§4).
     */
    if (Array.isArray(body.expect)) {
      const actual = new Map(
        proposal.proposed.map((entry) => [
          entry.documentId,
          `${entry.exhibitNumber}${entry.exhibitSuffix ?? ""}`,
        ]),
      );
      const mismatched = body.expect.filter(
        (entry) =>
          actual.get(entry.documentId) !==
          `${entry.exhibitNumber}${entry.exhibitSuffix ?? ""}`,
      );

      if (mismatched.length > 0 || body.expect.length !== proposal.proposed.length) {
        return refuse(
          409,
          "The numbering has changed since you saw it.",
          "A document was added, dated or removed. Check the new numbering and confirm again.",
        );
      }
    }

    const moves = proposal.proposed.filter((entry) => entry.isChange).length;
    if (moves > 0 && body.acknowledgeRenumber !== true) {
      return refuse(
        409,
        "This would change numbers that are already in use.",
        proposal.warning ??
          `${moves} document(s) would get a different exhibit number. Confirm that you ` +
            `understand before this is applied.`,
      );
    }

    let applied = 0;
    for (const entry of proposal.proposed) {
      const { error: updateError } = await supabase
        .from("workspace_documents")
        .update({
          exhibit_number: entry.exhibitNumber,
          exhibit_suffix: entry.exhibitSuffix,
        })
        .eq("id", entry.documentId)
        .eq("user_id", user.id)
        .is("deleted_at", null);

      if (updateError) {
        console.error(`exhibit numbering write error for ${entry.documentId}:`, safeError(updateError));
        return refuse(
          500,
          "CourtSimplified could not finish numbering these documents.",
          `${applied} of ${proposal.proposed.length} were numbered. Try again to finish.`,
        );
      }
      applied += 1;
    }

    return NextResponse.json({
      success: true,
      applied,
      needDates: proposal.needDates,
      mode,
    });
  } catch (error) {
    console.error("exhibit numbering error:", safeError(error));
    return refuse(500, "CourtSimplified could not number these documents.");
  }
}

export const GET = withConfirmedGuidance(getGuidance, {"currentAnalysis":true});

export const POST = withConfirmedGuidance(postGuidance, {"currentAnalysis":true});
