"use client";

/**
 * A FORM AS THE SITE FILLS IT, FROM THE CASE RECORD: THE ONE PLACE A FILLED OFFICIAL FORM IS OFFERED (site owner, 14 and
 * 16 Nov 2026).
 *
 * Every form the site fills (forms/maps, FORM_MAPS) is offered here and only here: on page 2's "Your forms" (CaseTogether.tsx,
 * FilledForm7A.tsx for Form 7A) and, on a case page, behind the one "Fill in Form N from my case" button (FillFromCase.tsx: the
 * step card on the Overview and the Forms tab, and every card of the catalogue). "Download filled Form N (PDF)" is the court's own PDF with
 * its boxes filled, made on the server from the saved record (POST /api/cases/forms/filled), attached pages included
 * when the person's words overflow a box. Under it, each box: what it holds, or what is missing with a link to the one
 * place to add it, or why it is blank. Nothing here says "not entered" for something the person gave.
 *
 * The download never waits on a checklist or a kind of claim: Chrome, 16 Nov (row 24), found no filled Form 7A for an
 * injury, a contractor or a loan claim because the 7A section returned before it whenever the kind had no checklist.
 *
 * States no law. No model.
 */
import { useState } from "react";
import { ADD_ON_PAGE_ONE } from "../../src/lib/case-system/copy/flowCopy";
import { WorkingButton } from "./Working";
import SideNeeded, { startQuestionHref } from "./SideNeeded";
import { withTogetherLink } from "./TogetherLink";
import { togetherHref } from "../../src/lib/case-system/flow/pageAddress";
import { useIntakeRecovery } from "./IntakeRecovery";
import { type AddPlace, type BoxResult, type FormContext, type FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { FormNeedsReview } from "./FormNeedsReview";
import { boxLabel } from "../../src/lib/case-system/forms/boxLabel";
import { FORMS_STEPS, OPTIONAL_BOXES_EMPTY, OPTIONAL_BOXES_INTRO } from "../../src/lib/case-system/copy/flowCopy";
import { boxCounts, listedBoxes } from "../../src/lib/case-system/forms/boxCounts";
import { FILE_DOWNLOAD_FAILED, saveFile } from "../../src/lib/case-workspace/fileFetch";
import { FORM_1A, form1AFor } from "../../src/lib/case-system/forms/maps/form1A";
import { partyName } from "../../src/lib/case-system/parties/parties";

const ADD_WORDS: Record<AddPlace, string> = { parties: "Add it in The parties", amount: "Add the amount", story: "Add it to your story" };
/** A box that reads an answer's own question says "Add it" (it opens that question), never another fact's words: the reasons
 *  for the person's own claim said "Add the amount" (site owner, 1 Dec 2026). */
export const addWords = (place: AddPlace, fact: string) => (/answers\["/.test(fact) ? ADD_ON_PAGE_ONE : ADD_WORDS[place]);

/** The box's own label, from the official PDF's name, made readable. */

/** The download's file name: the form's number and title, as the court names them. */
export const filledFileName = (map: Pick<FormMapDefinition, "number" | "title">, copy?: number) =>
  `Form-${map.number}-${map.title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "")}${copy ? `-${copy}` : ""}.pdf`;

/** The button's words: always says the form comes filled, so it is never mistaken for the blank official form. */
export const filledButtonLabel = (map: Pick<FormMapDefinition, "number">) => `Download filled Form ${map.number} (PDF)`;

/** Download one filled form. Shared by every place that offers one. */
export function useFilledFormDownload(caseId: string | null) {
  const recovery = useIntakeRecovery();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  async function download(form: string, copy: number, fileName: string) {
    if (!caseId || busy) return;
    setBusy(`${form}:${copy}`); setError("");
    try {
      const { supabase } = await import("../../src/lib/supabase/client");
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) { setError("Sign in to download the filled form."); return; }
      // What was just typed is saved first: the form is filled from the saved case, and a save waits a moment after the
      // last change (IntakeRecovery begin -> flush). A detail typed and Download pressed straight away is in the form
      // (full local run of 3774a858: the parties typed a moment before were missing from the PDF, every box empty).
      await recovery?.begin();
      const response = await fetch("/api/cases/forms/filled", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ caseId, form, copy }) });
      if (!response.ok) { setError(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? FILE_DOWNLOAD_FAILED); return; }
      saveFile(await response.blob(), fileName);
    } catch {
      setError(FILE_DOWNLOAD_FAILED);
    } finally {
      setBusy(null);
    }
  }
  return { busy, error, download };
}

type Extra = { form: string; copy: number; label: string; fileName: string; testId: string };

/**
 * The Form 1A copies that come with this form (form1A.ts form1AFor: exactly when the form ticks "listed on attached
 * Form 1A"), one download each (the owner's batch of 28 Dec 2026, item 7: offered with Form 7A only before).
 */
function form1ADownloads(map: FormMapDefinition, ctx: FormContext): Extra[] {
  const copies = form1AFor(map, ctx);
  return copies.map((copy, index) => ({
    form: FORM_1A.id,
    copy: index + 1,
    fileName: filledFileName({ number: FORM_1A.number, title: FORM_1A.title }, index + 1),
    testId: "filled-form-1a-download",
    label: `Download filled Form 1A${copies.length > 1 ? ` (${index + 1} of ${copies.length})` : ""}: ${copy.map((entry) => partyName(entry.party) || `${entry.side} ${entry.number}`).join(", ")}`,
  }));
}

export default function FilledForm({ map, ctx, caseId, flowId = null, addHref, testId, reviewNote = true, beforeDownload }: {
  map: FormMapDefinition;
  ctx: FormContext;
  caseId: string | null;
  /** The flow's id, for a link to "Your case, together" before the case is saved (pageAddress.ts: never a link without the case). */
  flowId?: string | null;
  /** Where an "Add" link goes: the place, and the fact the box reads (its own question, on the two pages). */
  addHref: (place: AddPlace, fact: string) => string;
  testId?: string;
  /** The "Needs review" note at the top (FormNeedsReview); off only where the control above it already shows it. */
  reviewNote?: boolean;
  /** A line above the download (ReasonsDraft.tsx: "You haven't chosen the drafted reasons yet."; item 7 of 25 Dec 2026). */
  beforeDownload?: string;
}) {
  const { busy, error, download } = useFilledFormDownload(caseId);
  // The side is not known: no form is filled, and nobody is put in the plaintiff's box (round 11, row 111). The person
  // is asked the start question first.
  if (!ctx.sideKnown) return <SideNeeded href={startQuestionHref(caseId, ctx.file.area)} />;
  // The boxes listed and their counts, one owner for this form and the Forms list line (forms/boxCounts.ts; R16, found 3).
  const results = listedBoxes(map, ctx);
  const counts = boxCounts(map, ctx);
  const extra = form1ADownloads(map, ctx);
  const optional = results.filter((result) => result.state === "not-given");

  const row = (result: BoxResult) => (
    <li key={result.box} data-testid="form-box" data-box={result.box} data-state={result.state} data-what={result.state === "missing" ? result.what : undefined} className="text-sm">
      <span className="font-semibold">{boxLabel(map, result.box)}: </span>
      {result.state === "filled" ? <span data-testid="form-box-value">{typeof result.value === "boolean" ? (result.value ? "Ticked" : "Not ticked") : result.value}</span>
        : result.state === "missing" ? <span className="text-[#8a4b12]">Missing: {result.what}. <a data-testid="form-box-add" href={addHref(result.addAt, result.fact)} className="font-semibold underline">{addWords(result.addAt, result.fact)}</a></span>
        : result.state === "not-given" ? <a data-testid="form-box-add" href={addHref(result.addAt, result.fact)} className="underline">{addWords(result.addAt, result.fact)}</a>
        : <span className="text-[#4d675f]">Left blank: {withTogetherLink(result.why, togetherHref({ caseId, flowId }, map.court), "form-box-together-link")}</span>}
      {/* The box's note (formMap.ts noteWhen): the defendant's other name to write by hand, on the defendant's line (item 7). */}
      {result.note ? <span data-testid="form-box-note" className="block text-[#4d675f]">{result.note}</span> : null}
    </li>
  );

  return (
    <section data-testid={testId ?? "filled-form"} data-form={map.id} className="space-y-3 rounded-xl border border-[#d8e6df] bg-white p-4">
      {reviewNote ? <FormNeedsReview map={map} /> : null}
      <h2 className="text-lg font-semibold text-[#16302b]">Form {map.number}, {map.title}, filled from your case</h2>
      <p data-testid="filled-form-counts" className="text-sm">{FORMS_STEPS.counts(counts)}.{" "}Check every box before you file it.</p>
      {beforeDownload ? <p data-testid="filled-form-before-download" className="text-sm font-semibold text-[#8a4b12]">{beforeDownload}</p> : null}
      <div className="flex flex-wrap gap-2">
        {/* The site's own held button (Working.tsx): while the PDF is made it says so and is held (test:working-states). */}
        <WorkingButton type="button" data-testid="filled-form-download" data-form={map.id} disabled={!caseId || busy !== null} working={busy === `${map.id}:1`} workingLabel="Making the PDF…" onClick={() => void download(map.id, 1, filledFileName(map))} className="rounded-full border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67] disabled:opacity-60">
          {filledButtonLabel(map)}
        </WorkingButton>
        {extra.map((item) => (
          <WorkingButton key={`${item.form}:${item.copy}`} type="button" data-testid={item.testId} data-form={item.form} disabled={!caseId || busy !== null} working={busy === `${item.form}:${item.copy}`} workingLabel="Making the PDF…" onClick={() => void download(item.form, item.copy, item.fileName)} className="rounded-full border border-[#2f7d67] px-4 py-2 text-sm font-semibold text-[#2f7d67] disabled:opacity-60">
            {item.label}
          </WorkingButton>
        ))}
      </div>
      {!caseId ? <p className="text-sm text-[#4d675f]">Save your case (sign in) to download the filled form.</p> : null}
      {error ? <p role="alert" className="text-sm text-[#8a4b12]">{error}</p> : null}
      <ul className="space-y-1">{results.filter((result) => result.state !== "not-given").map(row)}</ul>
      {/* The boxes only some people fill (a second name, a representative), empty: one folded line, never a row each. */}
      {optional.length ? (
        <details data-testid="form-optional-boxes" className="text-sm text-[#4d675f]">
          <summary className="cursor-pointer">{OPTIONAL_BOXES_EMPTY(optional.length)}</summary>
          <p className="mt-1">{OPTIONAL_BOXES_INTRO}</p>
          <ul className="mt-1 space-y-1">{optional.map(row)}</ul>
        </details>
      ) : null}
    </section>
  );
}
