"use client";

/**
 * THE DRAFTED REASONS ON A FILLED FORM 7A OR 9A (A1b; site owner, 23 Dec 2026). A button asks POST /api/case/reasons-draft
 * for a draft of the form's reasons as numbered paragraphs, checked by code against the case (forms/reasonsDraft.ts). The
 * draft is shown exactly as the form would print it (forms/claimReasons.ts claimReasonsOf), as a suggestion (CLAUDE.md
 * s. 4): "Use these reasons" saves it through POST /api/cases/facts (reasonsDraft) and the case is read again; "Keep my own
 * words" saves nothing. A chosen draft can be undone ("Go back to my own words").
 *
 * Offered first (the owner's round of 25 Dec 2026, item 7): while no draft is chosen, the draft is asked for as soon as the
 * form opens, and a draft that passes its checks is shown as the suggestion, "Use these reasons" the main button; the
 * person decides (CLAUDE.md s. 4). `onOffered` tells the form a draft is offered and not chosen, so the download says
 * "You haven't chosen the drafted reasons yet." The button stays, to ask again after a failure; after the check refused a
 * draft it goes, since the same record is refused the same way (the site owner, 29 Dec 2026, item E).
 *
 * Once per confirmed record (the owner's decision 2 on #946, 25 Dec 2026): the route returns the draft saved with the case
 * when the record is the same (`reused`, no AI call); a newly made draft is saved with the case as offered (POST
 * /api/cases/facts `reasonsDraftOffered`), not chosen, so the next opening reuses it. Its save failing changes nothing on
 * screen: the draft is still offered, and the next opening drafts again.
 *
 * Shown only where the case can be read again after a save (the case pages: FillFromCase.tsx `reload`), for the side
 * that files the form, behind the reasonsDraft switch. States no law. No model here.
 */
import { useEffect, useRef, useState } from "react";
import { WorkingNote } from "./Working";
import { authHeaders } from "../cases/_components/CaseHomeContext";
import { REASONS_DRAFT } from "../../src/lib/case-system/copy/flowCopy";
import { chosenDraftOf, claimReasonsOf } from "../../src/lib/case-system/forms/claimReasons";
import { readReasonsDraft, type ReasonsDraft as Draft, type ReasonsForm } from "../../src/lib/case-system/forms/reasonsDraft";
import { knownSideOf } from "../../src/lib/case-system/caseFile/caseFile";
import { notSwitchedOff } from "../../src/lib/case-system/policy/switches";
import type { FormContext } from "../../src/lib/case-system/forms/formMap";

/** The form's draft, when this map is one the drafted reasons cover, for the side that files it. */
function draftFormOf(mapId: string, ctx: FormContext): ReasonsForm | null {
  const side = knownSideOf(ctx.file);
  if (mapId === "small-claims/7A" && side === "bringing") return "7A";
  if (mapId === "small-claims/9A" && side === "responding") return "9A";
  return null;
}

export default function ReasonsDraft({ mapId, ctx, caseId, reload, onOffered }: { mapId: string; ctx: FormContext; caseId: string; reload?: () => Promise<void>; onOffered?: (offered: boolean) => void }) {
  const form = draftFormOf(mapId, ctx);
  const [busy, setBusy] = useState<"drafting" | "saving" | null>(null);
  const [offered, setOffered] = useState<Draft | null>(null);
  const [note, setNote] = useState("");
  // The check refused the draft: asking again drafts the same record and is refused the same way (item E, 29 Dec 2026), so
  // the button goes; a failure (the call, the time) keeps it.
  const [refused, setRefused] = useState(false);
  const shown = Boolean(form && reload && notSwitchedOff("reasonsDraft"));
  const chosen = form ? chosenDraftOf(ctx, form) : null;

  async function ask() {
    if (busy) return;
    setBusy("drafting"); setNote(""); setOffered(null);
    try {
      const headers = await authHeaders();
      if (!headers) { setNote(REASONS_DRAFT.failed); return; }
      const response = await fetch("/api/case/reasons-draft", { method: "POST", headers, body: JSON.stringify({ caseId, form }) });
      const result = (await response.json().catch(() => ({}))) as { draft?: unknown; skipped?: string; reused?: boolean };
      const draft = readReasonsDraft(result.draft);
      if (draft) {
        setOffered(draft);
        // A new draft is saved with the case as offered, so the same record is not drafted again (decision 2 on #946).
        if (!result.reused && draft.inputKey) void fetch("/api/cases/facts", { method: "POST", headers, body: JSON.stringify({ caseId, facts: [], reasonsDraftOffered: draft }) }).catch(() => null);
      }
      else if (result.skipped === "check-refused") { setRefused(true); setNote(REASONS_DRAFT.refused); }
      else setNote(REASONS_DRAFT.failed);
    } catch {
      setNote(REASONS_DRAFT.failed);
    } finally {
      setBusy(null);
    }
  }

  async function save(draft: Draft | null) {
    if (busy) return;
    setBusy("saving"); setNote("");
    try {
      const headers = await authHeaders();
      const response = headers ? await fetch("/api/cases/facts", { method: "POST", headers, body: JSON.stringify({ caseId, facts: [], reasonsDraft: draft }) }) : null;
      if (!response?.ok) { setNote(REASONS_DRAFT.notSaved); return; }
      setOffered(null);
      await reload?.();
    } catch {
      setNote(REASONS_DRAFT.notSaved);
    } finally {
      setBusy(null);
    }
  }

  // Offered first (item 7): asked once when the form opens, while no draft is chosen.
  const asked = useRef(false);
  useEffect(() => {
    if (!shown || chosen || asked.current) return;
    asked.current = true;
    void ask();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, chosen]);
  useEffect(() => { onOffered?.(Boolean(offered) && !chosen); }, [offered, chosen, onOffered]);
  if (!form || !shown) return null;
  // The offered draft as the form would print it: the same reader the form's boxes use, over the case with this draft chosen.
  const printed = offered ? claimReasonsOf({ ...ctx, file: { ...ctx.file, reasonsDraft: offered } }).split("\n").filter(Boolean) : [];
  const number = form;
  return (
    <div data-testid="reasons-draft" data-form={form} className="mt-3 space-y-2 rounded-xl border border-[#e3ede8] p-3 text-sm text-[#16302b]">
      {chosen ? (
        <p className="flex flex-wrap items-center gap-2">
          <span data-testid="reasons-draft-chosen">{REASONS_DRAFT.chosen(number)}</span>
          <button type="button" data-testid="reasons-draft-undo" disabled={busy !== null} onClick={() => void save(null)} className="font-semibold text-[#2f7d67] underline">{REASONS_DRAFT.undo}</button>
        </p>
      ) : refused ? null : (
        <button type="button" data-testid="reasons-draft-button" disabled={busy !== null} onClick={() => void ask()} className="rounded-full border border-[#2f7d67] bg-white px-4 py-2 font-semibold text-[#2f7d67]">
          {REASONS_DRAFT.button(number)}
        </button>
      )}
      <WorkingNote working={busy === "drafting"}>{REASONS_DRAFT.drafting}</WorkingNote>
      <WorkingNote working={busy === "saving"}>{REASONS_DRAFT.saving}</WorkingNote>
      {note ? <p data-testid="reasons-draft-note" className="text-[#4d675f]">{note}</p> : null}
      {offered ? (
        <div data-testid="reasons-draft-offered" className="space-y-2">
          <p className="text-[#4d675f]">{REASONS_DRAFT.intro}</p>
          <ol className="space-y-1">
            {printed.map((line, index) => <li key={index} data-testid="reasons-draft-paragraph">{line}</li>)}
          </ol>
          <p className="flex flex-wrap gap-3">
            <button type="button" data-testid="reasons-draft-use" disabled={busy !== null} onClick={() => void save(offered)} className="rounded-full border border-[#2f7d67] bg-[#2f7d67] px-4 py-2 font-semibold text-white">{REASONS_DRAFT.use}</button>
            <button type="button" data-testid="reasons-draft-keep" disabled={busy !== null} onClick={() => setOffered(null)} className="rounded-full border border-[#2f7d67] bg-white px-4 py-2 font-semibold text-[#2f7d67]">{REASONS_DRAFT.keep}</button>
          </p>
        </div>
      ) : null}
    </div>
  );
}
