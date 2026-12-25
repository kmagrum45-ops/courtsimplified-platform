"use client";

import { useMemo, useState } from "react";

import EvidenceUploadCard from "../../../builder/_components/EvidenceUploadCard";
import CaseWorkspace from "../../_components/CaseWorkspace";
import { useCaseHome } from "../../_components/CaseHomeContext";
import EvidenceItems from "../../_components/EvidenceItems";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { confirmedEvidenceItems } from "@/src/lib/case-system/results/evidenceCovers";

/**
 * Documents: add files, check what was read from them and confirm their dates,
 * keep a log of communications, and build the exhibit book. First, the evidence the person said they have, each with its own
 * upload button (EvidenceItems.tsx; the owner's live test of T5, 24 Dec 2026, item 6).
 */
export default function CaseDocumentsSection() {
  const { caseRecord, courtPath } = useCaseHome();
  const [refreshKey, setRefreshKey] = useState(0);
  const evidence = useMemo(() => confirmedEvidenceItems(caseFileOfMaster(caseRecord.master_result, courtPath)), [caseRecord.master_result, courtPath]);
  return (
    <div className="space-y-6">
      <EvidenceItems caseId={caseRecord.id} items={evidence} onUploaded={() => setRefreshKey((key) => key + 1)} />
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
