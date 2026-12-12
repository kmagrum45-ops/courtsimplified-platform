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

/** The notice once the in-browser reader found no text, or could not run: said plainly, and the file is not tried again. */
export const OCR_FAILED_NOTICE =
  "CourtSimplified tried to read the text of this photo or scan on your device and could not. " +
  "You can give it a type, a date and a description yourself.";

/** A photo or scan the in-browser reader has not tried yet. */
export function waitsForBrowserReading(status: ReadStatus, notice: string | null | undefined): boolean {
  return status === "skipped" && notice === NEEDS_OCR_REASON;
}

/** True only when the site has read the file's text. */
export const fileWasRead = (status: ReadStatus) => status === "done" || status === "needs-details";

/** The card's line about the file. */
export function readNote(status: ReadStatus): string {
  if (fileWasRead(status)) return "The site read the text of this file. It stays with your case. No AI analysis has run on it.";
  if (status === "skipped") return "Saved. This file has no text the site can read.";
  if (status === "failed") return "Saved. The site could not read this file.";
  return "Saved. The site has not read this file yet.";
}

/** The short status chip. */
export function readChip(status: ReadStatus): string {
  return status === "done" ? "Text read" : status === "needs-details" ? "Needs your details" : status === "skipped" ? "No text to read" : status === "failed" ? "Could not read" : "Not read yet";
}
