/**
 * ASKING THE SITE TO READ AN UPLOADED DOCUMENT (round of 10 Dec 2026, Part 2.2).
 *
 * Every upload stayed "Not read yet" after ten minutes and a reload: app/api/workspace/documents/extract had no caller.
 * This is its one caller from the browser. The route parses the file on the server and calls no model; the text stays
 * with this case (workspace_document_text). A read that fails leaves the document saved and "Not read yet".
 *
 * Two places ask: the upload card, once each ordinary file is saved, and the Documents list, for a document still not
 * read when the list opens (a read that never finished: the tab closed, or the function stopped), once per visit. A
 * court decision is never asked here: its text is read only on the person's click (decision help; CLAUDE.md, CanLII).
 *
 * PHOTOS AND SCANS (owner, 12 Dec 2026: "call the text reader for images and scanned PDFs, so a phone picture of a
 * claim is read too"). The server cannot read a picture; when it says so (`needsOcr`), the reader in this browser
 * (clientOcr.ts, tesseract, no model, the image never leaves the device to be read) reads it, and the text goes to the
 * same route, which stores it as `client-ocr` with its confidence. When the reader runs and finds no text, the route is
 * told, and the file says so (OCR_FAILED_NOTICE); its details stay "Not set" for the person to fill. When the reader
 * cannot run (its files, the connection, the device), nothing is stored and the next visit tries again.
 */

import { browserCanRunOcr, runClientOcr, type OcrProgress } from "./clientOcr";
import { fetchFileWithRetry } from "./fileFetch";

export const EXTRACT_ROUTE = "/api/workspace/documents/extract";

/** Gets the person's own file for the browser's reader: the File just chosen, or the stored copy (storedFileOf). */
export type FileGetter = () => Promise<Blob | null>;

async function ask(caseId: string, documentId: string, headers: Record<string, string>, extra: Record<string, unknown> = {}) {
  const response = await fetch(EXTRACT_ROUTE, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ caseId, documentId, ...extra }),
  }).catch(() => null);
  return (response ? await response.json().catch(() => null) : null) as { needsOcr?: boolean; mime?: string } | null;
}

/**
 * Asks the extract route to read one document, then, for a photo or scan, reads it in this browser. Never throws: the
 * document is saved whether or not it is read.
 */
export async function readUpload(
  caseId: string,
  documentId: string,
  headers: Record<string, string>,
  getFile?: FileGetter,
  onProgress?: (progress: OcrProgress) => void,
): Promise<void> {
  // One reading of a document at a time in this tab: the upload card and the Documents list (shown together) both ask
  // for a file just uploaded, and two readers would hold two workers' memory on a phone (G8 review of #768).
  if (reading.has(documentId)) return;
  reading.add(documentId);
  try {
    const answer = await ask(caseId, documentId, headers);
    // Only a photo or scan the server could not read, in a browser that can run the reader. Otherwise the file stays as
    // the server left it, and a later visit on a device that can read it tries again.
    if (!answer?.needsOcr || !answer.mime || !getFile || !browserCanRunOcr()) return;
    const file = await getFile().catch(() => null);
    if (!file) return;
    const outcome = await runClientOcr(file, answer.mime, onProgress).catch(() => null);
    if (!outcome) return;
    if ("failed" in outcome) {
      // Only an answer about the file is stored: the reader ran and found no text. A reader that could not run tells the
      // server nothing, so the file still waits and a later visit tries again.
      if (outcome.kind === "no-text") await ask(caseId, documentId, headers, { clientOcrFailed: true });
      return;
    }
    await ask(caseId, documentId, headers, {
      clientOcr: { text: outcome.text, confidence: outcome.confidence, language: outcome.language, pagesRead: outcome.pagesRead, truncated: outcome.truncated },
    });
  } finally {
    reading.delete(documentId);
  }
}

/** Documents being read in this tab now (readUpload). */
const reading = new Set<string>();

/** The person's own stored file, through its one-minute signed link (the same link "Open" uses), for the reader. */
export function storedFileOf(documentId: string, headers: Record<string, string>): FileGetter {
  return async () => {
    const fetched = await fetchFileWithRetry(async () => {
      const response = await fetch(`/api/workspace/documents/link?documentId=${documentId}`, { headers }).catch(() => null);
      const payload = response?.ok ? await response.json().catch(() => null) : null;
      return payload?.url ? String(payload.url) : null;
    });
    return fetched.ok ? fetched.blob : null;
  };
}

/** A document the site has not read yet, or whose read never finished (the route takes over a stale one itself). */
export function notReadYet(status: string | null | undefined): boolean {
  return !status || status === "pending" || status === "running";
}
