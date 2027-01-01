"use client";

import { useMemo, useState } from "react";

import EvidenceUploadCard from "../../../builder/_components/EvidenceUploadCard";
import CaseWorkspace from "../../_components/CaseWorkspace";
import { useCaseHome } from "../../_components/CaseHomeContext";
import EvidenceItems from "../../_components/EvidenceItems";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { confirmedEvidenceItems, storySaysHeld, uploadableEvidenceOf } from "@/src/lib/case-system/results/evidenceCovers";
import { scResults } from "@/src/lib/case-system/results/scResults";
import { servedPapersOf } from "@/src/lib/case-system/flow/reviewLines";
import { SERVED_PAPERS_HEADING, SERVED_PAPERS_NOTE, servedPaperUploadLabel } from "@/src/lib/case-system/copy/flowCopy";
import { FIRST_PAGES } from "@/src/lib/case-system/situation/situation";
import ServedPaperUpload from "../../_components/ServedPaperUpload";
import { evidenceItemKey, heldEvidenceItemLinks } from "@/src/lib/case-system/evidence/evidenceItemLinks";

/**
 * Documents: add files, check what was read from them and confirm their dates,
 * keep a log of communications, and build the exhibit book. First, the evidence the person said they have, each with its own
 * upload button (EvidenceItems.tsx; the owner's live test of T5, 24 Dec 2026, item 6), and, in Small Claims, the checklist
 * item it shows, which the person can move (scResults evidenceLinks; the owner's item 4 of 25 Dec 2026). Before them, for the
 * person responding, the court papers they were served, as a court paper with its claim number and dates, never as evidence
 * (reviewLines.ts servedPapersOf; site owner, decision 3 of 29 Dec 2026).
 */
export default function CaseDocumentsSection() {
  const { caseRecord, courtPath, stepId, reload } = useCaseHome();
  const [refreshKey, setRefreshKey] = useState(0);
  const papers = useMemo(() => servedPapersOf(caseFileOfMaster(caseRecord.master_result, courtPath)), [caseRecord.master_result, courtPath]);
  const { items, targets, uploadLinks } = useMemo(() => {
    const file = caseFileOfMaster(caseRecord.master_result, courtPath);
    // Which items already have a document and which documents are already linked: an upload through the general card is
    // offered for the item it may be, linked only on the person's press (site owner, decision 2 of 29 Dec 2026).
    const links = Object.entries(heldEvidenceItemLinks(file.evidenceItemLinks));
    const withDocuments = links.filter(([, link]) => link.documentIds?.length).map(([key]) => key);
    const linkedDocuments = links.flatMap(([, link]) => link.documentIds ?? []);
    const rowsOf = (rows: { item: string; elementId: string | null }[], linkTargets: { elementId: string; name: string }[]) => rows.filter((row) => uploadableEvidenceOf([row.item], file).length).map((row) => ({ ...row, elementName: linkTargets.find((each) => each.elementId === row.elementId)?.name }));
    // A witness the person listed is a person, not a file: their row offers a written statement (item 7 of 27 Dec 2026).
    // Whether the person has each piece: the story says so (evidenceCovers.ts storySaysHeld), or a file is uploaded for it
    // (site owner, 31 Dec 2026, story-proof rule 1). Every piece keeps its upload button; only these are "you said you have".
    const story = file.storyText || file.savedStory || "";
    const heldOf = (item: string) => storySaysHeld(item, story) || withDocuments.includes(evidenceItemKey(item));
    const withWitness = <T extends { item: string }>(rows: T[]) => { const papers = new Set(uploadableEvidenceOf(rows.map((row) => row.item), file)); return rows.map((row) => ({ ...row, witness: !papers.has(row.item), held: heldOf(row.item) })); };
    if (courtPath === "small-claims") {
      const results = scResults(file, undefined, undefined, stepId || undefined);
      if (results.evidenceLinks.length) return { items: withWitness(results.evidenceLinks), targets: results.linkTargets, uploadLinks: { items: rowsOf(results.evidenceLinks, results.linkTargets), withDocuments, linkedDocuments } };
    }
    const rows = confirmedEvidenceItems(file).map((item) => ({ item, elementId: null }));
    return { items: withWitness(rows), targets: [], uploadLinks: { items: rowsOf(rows, []), withDocuments, linkedDocuments } };
  }, [caseRecord.master_result, courtPath, stepId]);
  return (
    <div className="space-y-6">
      {papers ? (
        <section data-testid="served-papers" className="rounded-xl border border-[#e3ede8] bg-white p-4">
          <h2 className="text-lg font-semibold text-[#10231f]">{SERVED_PAPERS_HEADING}</h2>
          <p data-testid="served-papers-title" className="mt-1 font-semibold text-[#16302b]">{papers.title}</p>
          {papers.lines.length ? (
            <dl className="mt-2 space-y-1">
              {papers.lines.map((line) => (
                <div key={line.fact} data-testid="served-papers-line" data-fact={line.fact} className="text-sm">
                  <dt className="inline font-semibold text-[#4d675f]">{line.label}: </dt>
                  <dd className="inline text-[#16302b]">{line.words}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <p className="mt-2 text-sm text-[#4d675f]">{SERVED_PAPERS_NOTE}</p>
          {/* The paper's own upload (R53, the owner's words; servedPaperUploadLabel), typed a court form, never evidence. */}
          {servedPaperUploadLabel(papers.title, FIRST_PAGES.map((page) => page.title)) ? <ServedPaperUpload caseId={caseRecord.id} label={servedPaperUploadLabel(papers.title, FIRST_PAGES.map((page) => page.title))!} onUploaded={() => setRefreshKey((key) => key + 1)} /> : null}
        </section>
      ) : null}
      <EvidenceItems caseId={caseRecord.id} items={items} targets={targets} onUploaded={() => setRefreshKey((key) => key + 1)} />
      <EvidenceUploadCard
        caseId={caseRecord.id}
        showDocumentsLink={false}
        onUploaded={() => setRefreshKey((key) => key + 1)}
      />
      <CaseWorkspace
        caseId={caseRecord.id}
        sections={["documents", "communications", "exhibit-book"]}
        refreshKey={refreshKey}
        uploadLinks={{ ...uploadLinks, onLinked: () => { void reload(); setRefreshKey((key) => key + 1); } }}
      />
    </div>
  );
}
