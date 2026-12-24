/**
 * THE DOCUMENTS PARAGRAPH OF THE DRAFTED REASONS (A1b; frame 8, approved by the site owner on 20 Dec 2026: "The documents
 * I rely on are attached: Exhibit 1: {label} ({date}); Exhibit 2: ..."; owner, 23 Dec 2026: "the documents relied on
 * (exhibits, when confirmed)"). Built by code from the case's documents the person numbered as exhibits (an exhibit
 * number is the person's confirmed choice: exhibitNumbering.ts), in exhibit order, each by its one name
 * (evidence/evidenceRecord.ts evidenceRecordOf, the names every screen shows) and its date as a court writes it. No
 * numbered exhibit, no paragraph.
 *
 * Pure. States no law and says nothing about whether a document helps (CLAUDE.md s. 3).
 */
import type { CaseFile } from "../caseFile/caseFile";
import { evidenceRecordOf, type EvidenceDocumentIn } from "../evidence/evidenceRecord";

export function documentsParagraphOf(file: CaseFile, documents: readonly EvidenceDocumentIn[], we: boolean): string {
  const numbered = evidenceRecordOf(file, documents).documents.filter((doc) => doc.exhibit);
  if (!numbered.length) return "";
  const entries = numbered.map((doc) => `Exhibit ${doc.exhibit}: ${doc.label}${doc.dateWords ? ` (${doc.dateWords})` : ""}`);
  return `The documents ${we ? "we" : "I"} rely on are attached: ${entries.join("; ")}.`;
}
