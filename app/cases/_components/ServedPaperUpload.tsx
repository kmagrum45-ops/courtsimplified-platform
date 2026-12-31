"use client";

/**
 * The upload of the court paper the person was served with, in the Documents page's "Court papers you were served" (the
 * owner's line R53, 27 Dec 2026: "Upload the Plaintiff's Claim you were served with"). Through the upload card's own path
 * (EvidenceUploadCard.tsx addCaseFile), so the file shows in the documents list below, then typed "court-form", a court paper,
 * never evidence (site owner, decision 3 of 29 Dec 2026; documentSuggestions.ts COURT_PAPERS). The person pressed the button
 * that names the paper, so its type is theirs (CLAUDE.md s. 4); they can change it in the list.
 */
import { useRef, useState } from "react";

import { ACCEPT, addCaseFile } from "../../builder/_components/EvidenceUploadCard";
import { authHeaders } from "./CaseHomeContext";
import { WorkingButton } from "../../_components/Working";
import { EVIDENCE_ITEMS_COPY } from "@/src/lib/case-system/copy/flowCopy";

/** The type a served paper is saved as: a court form (documentSuggestions.ts COURT_PAPERS). */
export const SERVED_PAPER_TYPE = "court-form";

export default function ServedPaperUpload({ caseId, label, onUploaded }: { caseId: string; label: string; onUploaded: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy: boolean; message: string; failed: boolean }>({ busy: false, message: "", failed: false });
  const add = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setState({ busy: true, message: "", failed: false });
    try {
      const documentId = await addCaseFile(caseId, file, (message) => setState({ busy: true, message, failed: false }));
      const headers = await authHeaders();
      const typed = headers ? await fetch("/api/workspace/documents", { method: "PATCH", headers, body: JSON.stringify({ documentId, userType: SERVED_PAPER_TYPE }) }).then((response) => response.ok).catch(() => false) : false;
      setState(typed ? { busy: false, message: `${file.name}: ${EVIDENCE_ITEMS_COPY.added}`, failed: false } : { busy: false, message: EVIDENCE_ITEMS_COPY.failed, failed: true });
    } catch (error) {
      setState({ busy: false, message: error instanceof Error ? error.message : "That file could not be uploaded.", failed: true });
    }
    if (input.current) input.current.value = "";
    onUploaded();
  };
  return (
    <div className="mt-2">
      <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(event) => void add(event.target.files)} />
      <WorkingButton working={state.busy} workingLabel={EVIDENCE_ITEMS_COPY.uploading} data-testid="served-paper-upload" onClick={() => input.current?.click()} className="rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">
        {label}
      </WorkingButton>
      {state.message ? <span data-testid="served-paper-message" className={`mt-1 block text-sm ${state.failed ? "text-[#a63b3b]" : "text-[#4d675f]"}`}>{state.message}</span> : null}
    </div>
  );
}
