/**
 * THE SERVER'S SIDE OF EVERY DOCUMENT A LIVE RUN UPLOADS (owner, 18 Dec 2026: "Record the server's side on every document the
 * runs upload, saved in the run's output: upload finished (yes/no and time); read state (waiting / reading / read / failed,
 * with the error if failed); the values the reading offered (e.g. the claim number). Then a failure tells us which of three
 * things happened: upload stalled, reading failed, or reading worked but page 1 did not show the offer.").
 *
 * Read with the service key from the staging database the run writes to (the spec refuses production first), at named
 * moments: after each upload, and where a check reads what the reading offered. The read state is the site's own
 * (readingStateOf, readStatus.ts), and the offered values are found by the site's own readers (claimNumberIn,
 * conferenceDayIn), so the record says what page 1 should have offered, beside what it did.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { readingStateOf } from "../../../src/lib/case-workspace/readStatus";
import { claimNumberIn } from "../../../src/lib/case-system/caseFile/claimNumber";
import { conferenceDayIn } from "../../../src/lib/case-system/caseFile/conferenceNotice";

export type ServerDocument = {
  name: string;
  /** The upload finished: the document's row is saved. */
  uploaded: boolean;
  uploadedAt: string | null;
  /** waiting / reading / read / could-not-read, as the site works it out. */
  readState: string;
  status: string | null;
  startedAt: string | null;
  attempts: number | null;
  /** The reading's own note: why it failed or found no text. */
  notice: string | null;
  textChars: number | null;
  readAt: string | null;
  method: string | null;
  offered: { claimNumber: string[]; conferenceDay: string[] };
};
export type ServerMoment = { moment: string; at: string; documents: ServerDocument[] };

/** Every document of the case, and each expected name that has no row (an upload that never finished). */
export async function serverDocuments(admin: SupabaseClient, caseId: string, expected: readonly string[] = []): Promise<ServerDocument[]> {
  const { data: rows, error } = await admin.from("workspace_documents")
    .select("id,original_name,uploaded_at,user_type,extraction_status,extraction_started_at,extraction_attempts,extraction_notice")
    .eq("case_id", caseId).is("deleted_at", null);
  if (error) throw new Error(`could not read the case's documents: ${error.message}`);
  const ids = (rows ?? []).map((row) => row.id as string);
  const { data: texts } = ids.length
    ? await admin.from("workspace_document_text").select("document_id,extracted_text,char_count,extracted_at,extraction_method").in("document_id", ids)
    : { data: [] as Record<string, unknown>[] };
  const textOf = new Map((texts ?? []).map((text) => [text.document_id as string, text]));
  const found: ServerDocument[] = (rows ?? []).map((row) => {
    const text = textOf.get(row.id as string);
    const body = (text?.extracted_text as string | undefined) ?? null;
    const type = (row.user_type as string | null) ?? null;
    return {
      name: row.original_name as string,
      uploaded: true,
      uploadedAt: (row.uploaded_at as string | null) ?? null,
      readState: readingStateOf(row.extraction_status as string | null, row.extraction_notice as string | null),
      status: (row.extraction_status as string | null) ?? null,
      startedAt: (row.extraction_started_at as string | null) ?? null,
      attempts: (row.extraction_attempts as number | null) ?? null,
      notice: (row.extraction_notice as string | null) ?? null,
      textChars: (text?.char_count as number | undefined) ?? null,
      readAt: (text?.extracted_at as string | undefined) ?? null,
      method: (text?.extraction_method as string | undefined) ?? null,
      offered: { claimNumber: claimNumberIn(body, type).map((each) => each.value), conferenceDay: conferenceDayIn(body, type).map((each) => each.value) },
    };
  });
  const missing = expected.filter((name) => !found.some((each) => each.name === name)).map((name): ServerDocument => ({
    name, uploaded: false, uploadedAt: null, readState: "-", status: null, startedAt: null, attempts: null, notice: null, textChars: null, readAt: null, method: null,
    offered: { claimNumber: [], conferenceDay: [] },
  }));
  return [...found, ...missing];
}

/** The record as a table a person reads: one line per document per moment. */
export function serverRecordTable(moments: readonly ServerMoment[]): string {
  const cell = (value: unknown) => String(value ?? "-").replace(/\|/g, "/").replace(/\s+/g, " ").slice(0, 200);
  const lines = [
    "| Moment | Recorded at | Document | Upload finished | Read state (status) | Reading started / attempts | Read at / characters / how | Error or note | Offered: claim number | Offered: conference day |",
    "|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const { moment, at, documents } of moments) {
    if (!documents.length) lines.push(`| ${cell(moment)} | ${at} | (no documents) | - | - | - | - | - | - | - |`);
    for (const doc of documents) {
      lines.push(`| ${cell(moment)} | ${at} | ${cell(doc.name)} | ${doc.uploaded ? `yes, ${cell(doc.uploadedAt)}` : "NO"} | ${cell(doc.readState)} (${cell(doc.status)}) | ${cell(doc.startedAt)} / ${cell(doc.attempts)} | ${cell(doc.readAt)} / ${cell(doc.textChars)} / ${cell(doc.method)} | ${cell(doc.notice)} | ${cell(doc.offered.claimNumber.join(", ") || "none")} | ${cell(doc.offered.conferenceDay.join(", ") || "none")} |`);
    }
  }
  return lines.join("\n") + "\n";
}

/**
 * Which of the three it was, for one document a page should have offered a value from (owner, 18 Dec 2026): the upload
 * stalled, the reading failed (or never finished), or the reading worked and offered the value but the page did not show it.
 */
export function whichOfThree(doc: ServerDocument | undefined, offeredOnPage: boolean, value: "claimNumber" | "conferenceDay"): string {
  if (!doc || !doc.uploaded) return "the upload stalled: the server has no saved document";
  if (doc.readState === "waiting" || doc.readState === "reading") return `the reading never finished: the server still says ${doc.readState} (${doc.status ?? "no status"}${doc.startedAt ? `, started ${doc.startedAt}` : ", never started"})`;
  if (doc.readState === "could-not-read") return `the reading failed: ${doc.notice ?? doc.status ?? "no reason recorded"}`;
  if (!doc.offered[value].length) return "the reading worked but found nothing to offer in the text";
  return offeredOnPage ? "the reading worked and the page showed the offer" : `the reading worked and offered ${doc.offered[value].join(", ")}, but the page did not show it`;
}
