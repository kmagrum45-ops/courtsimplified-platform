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
 */

export const EXTRACT_ROUTE = "/api/workspace/documents/extract";

/** Asks the extract route to read one document. Never throws: the document is saved whether or not it is read. */
export async function readUpload(caseId: string, documentId: string, headers: Record<string, string>): Promise<void> {
  await fetch(EXTRACT_ROUTE, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ caseId, documentId }),
  }).catch(() => null);
}

/** A document the site has not read yet, or whose read never finished (the route takes over a stale one itself). */
export function notReadYet(status: string | null | undefined): boolean {
  return !status || status === "pending" || status === "running";
}
