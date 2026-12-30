"use client";

import { useMemo, useState } from "react";

import EvidenceUploadCard from "../../../builder/_components/EvidenceUploadCard";
import CaseWorkspace from "../../_components/CaseWorkspace";
import { useCaseHome } from "../../_components/CaseHomeContext";
import EvidenceItems from "../../_components/EvidenceItems";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { confirmedEvidenceItems, uploadableEvidenceOf } from "@/src/lib/case-system/results/evidenceCovers";
import { scResults } from "@/src/lib/case-system/results/scResults";
import { servedPapersOf } from "@/src/lib/case-system/flow/reviewLines";
import { SERVED_PAPERS_HEADING, SERVED_PAPERS_NOTE } from "@/src/lib/case-system/copy/flowCopy";

/**
 * Documents: add files, check what was read from them and confirm their dates,
 * keep a log of communications, and build the exhibit book. First, the evidence the person said they have, each with its own
 * upload button (EvidenceItems.tsx; the owner's live test of T5, 24 Dec 2026, item 6), and, in Small Claims, the checklist
 * item it shows, which the person can move (scResults evidenceLinks; the owner's item 4 of 25 Dec 2026). Before them, for the
 * person responding, the court papers they were served, as a court paper with its claim number and dates, never as evidence
 * (reviewLines.ts servedPapersOf; site owner, decision 3 of 29 Dec 2026).
 */
export default function CaseDocumentsSection() {
  const { caseRecord, courtPath, stepId } = useCaseHome();
  const [refreshKey, setRefreshKey] = useState(0);
  const papers = useMemo(() => servedPapersOf(caseFileOfMaster(caseRecord.master_result, courtPath)), [caseRecord.master_result, courtPath]);
  const { items, targets } = useMemo(() => {
    const file = caseFileOfMaster(caseRecord.master_result, courtPath);
    // A witness the person listed is a person, not a file: their row offers a written statement (item 7 of 27 Dec 2026).
    const withWitness = <T extends { item: string }>(rows: T[]) => { const papers = new Set(uploadableEvidenceOf(rows.map((row) => row.item), file)); return rows.map((row) => ({ ...row, witness: !papers.has(row.item) })); };
    if (courtPath === "small-claims") {
      const results = scResults(file, undefined, undefined, stepId || undefined);
      if (results.evidenceLinks.length) return { items: withWitness(results.evidenceLinks), targets: results.linkTargets };
    }
    return { items: withWitness(confirmedEvidenceItems(file).map((item) => ({ item, elementId: null }))), targets: [] };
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
      />
    </div>
  );
}
