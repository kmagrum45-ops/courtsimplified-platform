/**
 * THE ONE NOTE UNDER A QUESTION A DOCUMENT CAN ANSWER, WHILE THE DOCUMENT IS READ AND ONCE IT COULD NOT BE (site owner,
 * 18 Dec 2026: "page 1 must never sit silent while a document is being read or after it fails ... one shared component,
 * not per page"). Drawn by every page that offers values from documents: page 1's court-paper offers
 * (app/builder/_flow/CourtPaperSuggestions.tsx) and the Documents tab's details panel (app/cases/_components/CaseWorkspace.tsx).
 * Its words are the owner's own, in one place (copy/flowCopy.ts DOCUMENT_READING); which applies is decided by
 * readStatus.ts readingStateOf. `data-state` says which, for the live runs.
 */
import { DOCUMENT_READING } from "../../src/lib/case-system/copy/flowCopy";

export type DocumentReadingNoteState = "reading" | "could-not-read";

export function DocumentReadingNote({ state, testId = "document-reading-note" }: { state: DocumentReadingNoteState | null; testId?: string }) {
  if (!state) return null;
  return (
    <p data-testid={testId} data-state={state} role="status" className="mt-2 text-xs text-[#4d675f]">
      {state === "reading" ? DOCUMENT_READING.reading : DOCUMENT_READING.couldNotRead}
    </p>
  );
}
