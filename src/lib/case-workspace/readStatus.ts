/**
 * WHAT THE SITE HAS DONE WITH AN UPLOADED FILE, IN WORDS (Charter re-test 2026-10-26).
 *
 * Every document card said "Read from the document itself on this device" whatever had happened,
 * and nothing read an upload then (the extract route had no caller until Part 2.2 of the round of 10 Dec 2026), so every field stayed empty
 * under that line. The one place a card's read status is worded: it says the file was read only
 * when it was.
 */
export type ReadStatus = "pending" | "done" | "needs-details" | "skipped" | "failed" | string | null | undefined;

/**
 * The server's reason for a photo or a scan: no text layer to read (extractText.ts). Kept here, where the browser can
 * read it too, so the Documents list can tell a file waiting for the in-browser reader (clientOcr.ts) from any other
 * skip (owner, 12 Dec 2026: "call the text reader for images and scanned PDFs").
 */
export const NEEDS_OCR_REASON =
  "This looks like a scan or a photo rather than a file with text in it, so there " +
  "is no text to read out of it. You can still give it a label, a date and an " +
  "exhibit number yourself, and it will appear in your document list and your " +
  "chronology like any other document.";

/**
 * The notice once the in-browser reader ran and found no text: said plainly, and the file is not tried again. A reader
 * that could not run at all (its files did not load, the connection dropped, the device ran out of memory) reports
 * nothing, so the next visit tries again (readUpload.ts; G8 review of #768).
 */
export const OCR_FAILED_NOTICE =
  "CourtSimplified tried to read the text of this photo or scan on your device and could not. " +
  "You can give it a type, a date and a description yourself.";

/** A photo or scan the in-browser reader has not tried yet. */
export function waitsForBrowserReading(status: ReadStatus, notice: string | null | undefined): boolean {
  return status === "skipped" && notice === NEEDS_OCR_REASON;
}

/**
 * What the extract route does with one request (app/api/workspace/documents/extract): the one decision, so it is tested
 * as behaviour (verifyWorkspaceOcr.ts), not as the route's source.
 * - "finished": the row is done, or skipped for any reason but waiting for the browser, or needs details with no new
 *   browser text: answered as it stands, nothing redone.
 * - "browser-found-nothing": a row waiting for the browser, whose reader ran and found no text: OCR_FAILED_NOTICE.
 * - "browser-text": a row waiting for the browser, bringing the browser's text: stored without reading the file on the
 *   server again and without counting an attempt (the server already found no text in it).
 * - "read": read the file on the server (a new, pending or stale row; or a needs-details row given a second reading).
 */
export type ExtractStep = "finished" | "browser-found-nothing" | "browser-text" | "read";

export function extractStep(
  status: ReadStatus,
  notice: string | null | undefined,
  request: { clientOcr: boolean; clientOcrFailed: boolean },
): ExtractStep {
  const waiting = waitsForBrowserReading(status, notice);
  const foundNothing = request.clientOcrFailed && !request.clientOcr;
  if (status === "done") return "finished";
  if (status === "skipped") {
    if (!waiting) return "finished";
    return request.clientOcr ? "browser-text" : foundNothing ? "browser-found-nothing" : "finished";
  }
  if (status === "needs-details" && !request.clientOcr) return "finished";
  return "read";
}

/** True only when the site has read the file's text. */
export const fileWasRead = (status: ReadStatus) => status === "done" || status === "needs-details";

/**
 * WHERE THE SITE IS WITH READING ONE DOCUMENT (site owner, 18 Dec 2026: "page 1 must never sit silent while a document is
 * being read or after it fails"). The one place this is decided, from the stored status; every page that offers values
 * from documents reads it (the organisation route's court-paper offers, the Documents tab), and the live runs record it.
 * - "waiting": saved, and no read has started (pending, or a photo or scan waiting for the reader in the browser);
 * - "reading": a read has started and not finished (running);
 * - "read": the text was read (done, needs-details);
 * - "could-not-read": the read failed, or the file has no text the site or the browser could read (failed, skipped).
 */
export type ReadingState = "waiting" | "reading" | "read" | "could-not-read";
export function readingStateOf(status: ReadStatus, notice: string | null | undefined): ReadingState {
  if (fileWasRead(status)) return "read";
  if (status === "running") return "reading";
  if (status === "failed") return "could-not-read";
  if (status === "skipped") return waitsForBrowserReading(status, notice) ? "waiting" : "could-not-read";
  return "waiting";
}
/** A document the page is still waiting on: not read yet, and not given up on. */
export const stillReading = (state: ReadingState): boolean => state === "waiting" || state === "reading";
/**
 * How often a page asks again while a document is being read, and for how long: the offer appears without a reload. The
 * server takes over a read that stopped after five minutes (extract route STALE_AFTER_MS); a page asks for three.
 */
export const READING_POLL = { everyMs: 3_000, forMs: 180_000 } as const;

/**
 * The details panel's line about a file the site has read; null for any other file. A file still waited on or read, or one
 * that could not be read, is said by the one shared note instead (app/_components/DocumentReadingNote.tsx, the owner's
 * words of 18 Dec 2026), so no page words those states twice.
 */
export function readNote(status: ReadStatus): string | null {
  return fileWasRead(status) ? "The site read the text of this file. It stays with your case. No AI analysis has run on it." : null;
}

/** The short status chip. */
export function readChip(status: ReadStatus): string {
  return status === "done" ? "Text read" : status === "needs-details" ? "Needs your details" : status === "skipped" ? "No text to read" : status === "failed" ? "Could not read" : "Not read yet";
}
