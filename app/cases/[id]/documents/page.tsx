"use client";

import { useMemo, useState } from "react";

import EvidenceUploadCard from "../../../builder/_components/EvidenceUploadCard";
import CaseWorkspace from "../../_components/CaseWorkspace";
import { useCaseHome } from "../../_components/CaseHomeContext";
import EvidenceItems from "../../_components/EvidenceItems";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { confirmedEvidenceItems, uploadableEvidenceOf } from "@/src/lib/case-system/results/evidenceCovers";
import { scResults } from "@/src/lib/case-system/results/scResults";

/**
 * Documents: add files, check what was read from them and confirm their dates,
 * keep a log of communications, and build the exhibit book. First, the evidence the person said they have, each with its own
 * upload button (EvidenceItems.tsx; the owner's live test of T5, 24 Dec 2026, item 6), and, in Small Claims, the checklist
 * item it shows, which the person can move (scResults evidenceLinks; the owner's item 4 of 25 Dec 2026).
 */
export default function CaseDocumentsSection() {
  const { caseRecord, courtPath, stepId } = useCaseHome();
  const [refreshKey, setRefreshKey] = useState(0);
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
