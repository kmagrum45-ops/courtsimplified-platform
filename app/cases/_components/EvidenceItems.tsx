"use client";

import { useContext, useRef, useState } from "react";

import { ACCEPT, addCaseFile } from "../../builder/_components/EvidenceUploadCard";
import { WorkingButton } from "../../_components/Working";
import { EVIDENCE_ITEMS_COPY, RESULTS_ELEMENT_COVERED_BY, RESULTS_ELEMENT_LINK_CANCEL, RESULTS_ELEMENT_LINK_SAVE } from "@/src/lib/case-system/copy/flowCopy";
import type { EvidenceItemChange } from "@/src/lib/case-system/evidence/evidenceItemLinks";
import { CaseHomeContext, authHeaders } from "./CaseHomeContext";

export type EvidenceItemRow = { item: string; elementId: string | null; witness?: boolean; held?: boolean };
export type EvidenceLinkTarget = { elementId: string; name: string };

/**
 * The Documents page's list of the evidence the person said they have (the owner's live test of T5, 24 Dec 2026, item 6:
 * "the Documents page lists the evidence the person said they have, each with an upload button"). The items come from the
 * case file, once the person confirmed them (results/evidenceCovers.ts confirmedEvidenceItems), in their words.
 *
 * Each shows the checklist item it is linked to ("Shows: ..."), matched by what it is (evidenceCovers.ts evidenceLinksOf,
 * through scResults evidenceLinks), and the person can move it to another item or to none (the owner's item 4 of 25 Dec
 * 2026: a suggestion they change, CLAUDE.md s. 4). Each button uploads through the upload card's own path
 * (EvidenceUploadCard.tsx addCaseFile), so the file shows in the documents list below, and then saves it to this piece of
 * evidence and to the checklist item it shows (POST /api/cases/facts `evidenceItems`, evidence/evidenceItemLinks.ts), so the
 * checklist and the preparation bar count it as uploaded and linked (item 5). Nothing about whether the evidence is enough
 * (CLAUDE.md s. 3).
 */
export default function EvidenceItems({ caseId, items, targets, onUploaded }: { caseId: string; items: EvidenceItemRow[]; targets: EvidenceLinkTarget[]; onUploaded: () => void }) {
  if (!items.length) return null;
  // The pieces the person has under "The evidence you said you have"; the pieces the story only names under "From the evidence
  // you listed:" (site owner, 31 Dec 2026, story-proof rule 1: never "you said you have" for those). Each keeps its upload.
  const groups = [{ key: "held", heading: EVIDENCE_ITEMS_COPY.heading, rows: items.filter((row) => row.held) }, { key: "listed", heading: RESULTS_ELEMENT_COVERED_BY, rows: items.filter((row) => !row.held) }].filter((group) => group.rows.length);
  return (
    <section data-testid="evidence-items" className="rounded-3xl border border-[#d8e6df] bg-white p-6">
      {groups.map((group, at) => (
        <div key={group.key} data-testid={`evidence-items-${group.key}`} className={at ? "mt-6" : undefined}>
          <h2 className="text-xl font-bold text-[#10231f]">{group.heading}</h2>
          <p className="mt-2 text-sm text-[#4d675f]">{EVIDENCE_ITEMS_COPY.intro}</p>
          <ul className="mt-4 space-y-3">
            {group.rows.map((row) => <EvidenceItem key={row.item} caseId={caseId} row={row} targets={targets} onUploaded={onUploaded} />)}
          </ul>
        </div>
      ))}
    </section>
  );
}

async function saveChange(caseId: string, change: EvidenceItemChange): Promise<boolean> {
  const headers = await authHeaders();
  if (!headers) return false;
  const response = await fetch("/api/cases/facts", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ caseId, facts: [], evidenceItems: [change] }) }).catch(() => null);
  return Boolean(response?.ok);
}

function EvidenceItem({ caseId, row, targets, onUploaded }: { caseId: string; row: EvidenceItemRow; targets: EvidenceLinkTarget[]; onUploaded: () => void }) {
  const home = useContext(CaseHomeContext);
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy: boolean; message: string; failed: boolean }>({ busy: false, message: "", failed: false });
  const [moving, setMoving] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const target = targets.find((each) => each.elementId === row.elementId) ?? null;
  const add = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setState({ busy: true, message: "", failed: false });
    try {
      const documentId = await addCaseFile(caseId, file, (message) => setState({ busy: true, message, failed: false }));
      const saved = await saveChange(caseId, { item: row.item, documentId, ...(target ? { linkTo: { elementId: target.elementId, elementName: target.name } } : {}) });
      setState(saved ? { busy: false, message: `${file.name}: ${EVIDENCE_ITEMS_COPY.added}`, failed: false } : { busy: false, message: EVIDENCE_ITEMS_COPY.failed, failed: true });
      if (saved) await home?.reload();
    } catch (error) {
      setState({ busy: false, message: error instanceof Error ? error.message : "That file could not be uploaded.", failed: true });
    }
    if (input.current) input.current.value = "";
    onUploaded();
  };
  const move = async () => {
    if (moving === null) return;
    setSaving(true);
    // Where the link was and where it goes, so the files already uploaded for this piece move with it (the owner's decision 3
    // on #946, 25 Dec 2026; evidenceItemLinks.ts elementLinksOf).
    const next = targets.find((each) => each.elementId === moving) ?? null;
    const saved = await saveChange(caseId, {
      item: row.item,
      element: moving,
      ...(target ? { from: { elementId: target.elementId, elementName: target.name } } : {}),
      ...(next ? { linkTo: { elementId: next.elementId, elementName: next.name } } : {}),
    });
    setSaving(false);
    if (!saved) { setState({ busy: false, message: EVIDENCE_ITEMS_COPY.failed, failed: true }); return; }
    setMoving(null);
    await home?.reload();
  };
  return (
    <li data-testid="evidence-item" className="rounded-xl border border-[#e3ede8] p-3 text-sm">
      <span className="block text-[#16302b]">{row.item}</span>
      {targets.length ? (
        moving === null ? (
          <span data-testid="evidence-item-shows" className="mt-1 block text-[#4d675f]">
            {target ? <>{EVIDENCE_ITEMS_COPY.shows} {target.name}</> : EVIDENCE_ITEMS_COPY.notLinked}{" "}
            <button type="button" data-testid="evidence-item-move" onClick={() => setMoving(row.elementId ?? "")} className="font-semibold text-[#2f7d67] underline">{EVIDENCE_ITEMS_COPY.change}</button>
          </span>
        ) : (
          <span className="mt-2 block">
            <label className="block font-semibold text-[#16302b]" htmlFor={`move-${row.item}`}>{EVIDENCE_ITEMS_COPY.question}</label>
            <select id={`move-${row.item}`} data-testid="evidence-item-move-select" value={moving} onChange={(event) => setMoving(event.target.value)} className="mt-1 w-full rounded-lg border border-[#c9d9d2] p-2">
              {targets.map((each) => <option key={each.elementId} value={each.elementId}>{each.name}</option>)}
              <option value="">{EVIDENCE_ITEMS_COPY.noneOption}</option>
            </select>
            <span className="mt-2 flex gap-2">
              <WorkingButton working={saving} workingLabel={RESULTS_ELEMENT_LINK_SAVE} data-testid="evidence-item-move-save" onClick={() => void move()} className="rounded-xl bg-[#2f7d67] px-4 py-2 font-semibold text-white disabled:opacity-50">{RESULTS_ELEMENT_LINK_SAVE}</WorkingButton>
              <button type="button" data-testid="evidence-item-move-cancel" onClick={() => setMoving(null)} className="rounded-xl border border-[#c9d9d2] px-4 py-2 font-semibold text-[#24463d]">{RESULTS_ELEMENT_LINK_CANCEL}</button>
            </span>
          </span>
        )
      ) : null}
      <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(event) => void add(event.target.files)} />
      <WorkingButton working={state.busy} workingLabel={EVIDENCE_ITEMS_COPY.uploading} data-testid="evidence-item-upload" onClick={() => input.current?.click()} className="mt-2 rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67] disabled:opacity-50">
        {row.witness ? EVIDENCE_ITEMS_COPY.statement : EVIDENCE_ITEMS_COPY.upload}
      </WorkingButton>
      {state.message ? <span data-testid="evidence-item-message" className={`mt-1 block ${state.failed ? "text-[#a63b3b]" : "text-[#4d675f]"}`}>{state.message}</span> : null}
    </li>
  );
}
