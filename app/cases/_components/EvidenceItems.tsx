"use client";

import { useRef, useState } from "react";

import { ACCEPT, addCaseFile } from "../../builder/_components/EvidenceUploadCard";
import { WorkingButton } from "../../_components/Working";
import { EVIDENCE_ITEMS_COPY } from "@/src/lib/case-system/copy/flowCopy";

/**
 * The Documents page's list of the evidence the person said they have (the owner's live test of T5, 24 Dec 2026, item 6:
 * "the Documents page lists the evidence the person said they have, each with an upload button"). The items come from the
 * case file, once the person confirmed them (results/evidenceCovers.ts confirmedEvidenceItems), in their words. Each button
 * uploads through the upload card's own path (EvidenceUploadCard.tsx addCaseFile), so a file added here is the same as one
 * added there and shows in the documents list below. Nothing about whether the evidence is enough (CLAUDE.md s. 3).
 */
export default function EvidenceItems({ caseId, items, onUploaded }: { caseId: string; items: string[]; onUploaded: () => void }) {
  if (!items.length) return null;
  return (
    <section data-testid="evidence-items" className="rounded-3xl border border-[#d8e6df] bg-white p-6">
      <h2 className="text-xl font-bold text-[#10231f]">{EVIDENCE_ITEMS_COPY.heading}</h2>
      <p className="mt-2 text-sm text-[#4d675f]">{EVIDENCE_ITEMS_COPY.intro}</p>
      <ul className="mt-4 space-y-3">
        {items.map((item) => <EvidenceItem key={item} caseId={caseId} item={item} onUploaded={onUploaded} />)}
      </ul>
    </section>
  );
}

function EvidenceItem({ caseId, item, onUploaded }: { caseId: string; item: string; onUploaded: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy: boolean; message: string; failed: boolean }>({ busy: false, message: "", failed: false });
  const add = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setState({ busy: true, message: "", failed: false });
    try {
      await addCaseFile(caseId, file, (message) => setState({ busy: true, message, failed: false }));
      setState({ busy: false, message: `${file.name}: ${EVIDENCE_ITEMS_COPY.added}`, failed: false });
    } catch (error) {
      setState({ busy: false, message: error instanceof Error ? error.message : "That file could not be uploaded.", failed: true });
    }
    if (input.current) input.current.value = "";
    onUploaded();
  };
  return (
    <li data-testid="evidence-item" className="rounded-xl border border-[#e3ede8] p-3 text-sm">
      <span className="block text-[#16302b]">{item}</span>
      <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(event) => void add(event.target.files)} />
      <WorkingButton working={state.busy} workingLabel={EVIDENCE_ITEMS_COPY.uploading} data-testid="evidence-item-upload" onClick={() => input.current?.click()} className="mt-2 rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67] disabled:opacity-50">
        {EVIDENCE_ITEMS_COPY.upload}
      </WorkingButton>
      {state.message ? <span data-testid="evidence-item-message" className={`mt-1 block ${state.failed ? "text-[#a63b3b]" : "text-[#4d675f]"}`}>{state.message}</span> : null}
    </li>
  );
}
