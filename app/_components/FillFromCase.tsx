"use client";

/**
 * "FILL IN FORM N FROM MY CASE": THE ONE BUTTON THAT OPENS A FORM FILLED FROM THE CASE (round of 10 Dec 2026, Part 4.2).
 *
 * Every place on a case page that offers a form filled from the case uses this button: the step card's form rows
 * (NextStepPractical, drawn on the Overview and on the Forms tab) and every card of the full catalogue below them
 * ("A different form", FormsWorkspace). It opens the one filler, FilledForm (FilledForm7A for the Plaintiff's Claim, with
 * its Form 1A copies).
 *
 * Which forms are offered filled is decided once, in src/lib/case-system/forms/fillable.ts (fillableMap): the side's own
 * form that has a map, and Form 10A only after the person said they have that claim.
 *
 * The case's form context is read once per case page (`useCaseFill`, the reader the filled-form route uses), provided
 * by the case layout. Builder pages provide none, so no button shows there: page 2's "Your forms" already offers the
 * step's own form, and the same thing is not offered twice.
 *
 * States no law. No model.
 */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import FilledForm from "./FilledForm";
import FilledForm7A from "./FilledForm7A";
import ReasonsDraft from "./ReasonsDraft";
import type { FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { FILL_FROM_CASE, FILL_FROM_CASE_CLOSE, REASONS_DRAFT } from "../../src/lib/case-system/copy/flowCopy";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { fillableMap } from "../../src/lib/case-system/forms/fillable";
import type { AddPlace, FormContext } from "../../src/lib/case-system/forms/formMap";
import { readCheckpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { FormNeedsReview } from "./FormNeedsReview";

/** `reload`: reads the case again after a save made here (the case pages; the drafted reasons, ReasonsDraft.tsx, need it). */
export type CaseFill = { ctx: FormContext; caseId: string; addHref: (place: AddPlace, fact: string) => string; reload?: () => Promise<void> };

/** The case a page fills forms from: provided by the case layout (and by the forms page when it has a case). */
export const FillFromCaseContext = createContext<CaseFill | null>(null);

/**
 * Whether a drafted reason waits to be chosen on this case page (the owner's decision 1 on #946, 25 Dec 2026: "when a drafted
 * reason is waiting to be chosen, 'Use these reasons' is the next thing to do, so it is the filled button and 'Go to your next
 * step' is outlined until the person chooses"). Set only by FilledFormFromCase, from ReasonsDraft's `onOffered`; cleared when
 * the form closes. Provided by the case layout; read by the Overview's "Go to your next step". Where no page provides it (the
 * forms page, which has no such link) nothing is set.
 */
export type DraftWaiting = { waiting: boolean; setWaiting: (waiting: boolean) => void };
export const DraftWaitingContext = createContext<DraftWaiting | null>(null);

/** The case's form context, read once: the same reader as the filled-form route (formContextOf). `review` is the builder's
 *  review for this case (CaseHomeContext builderHref with openReview), where a missing fact is added. */
/** Where a missing fact is added, in its one place on the builder: the parties, the amount or the story (`review`: the builder's review link). */
export function addPlaceHref(review: string, place: AddPlace): string {
  return place === "parties" ? `${review}#parties` : place === "amount" ? `${review}&change=amount` : `${review}#story`;
}

export function useCaseFill(caseId: string | null | undefined, master: unknown, path: string | null | undefined, review: string, reload?: () => Promise<void>): CaseFill | null {
  return useMemo(() => {
    if (!caseId || !master || (path !== "small-claims" && path !== "family" && path !== "civil")) return null;
    const held = master as Record<string, unknown>;
    const ctx = formContextOf(readCheckpoint(held.intakeCheckpoint, path, caseId), held);
    // A missing fact is added in its one place on the builder: the parties, the amount or the story.
    const addHref = (place: AddPlace) => addPlaceHref(review, place);
    return { ctx, caseId, addHref, ...(reload ? { reload } : {}) };
  }, [caseId, master, path, review, reload]);
}

/**
 * The filled form a case page opens, the one piece both openers draw (the button below and the Forms tab's lines,
 * CaseFormLines.tsx): FilledForm7A for the Plaintiff's Claim (with its Form 1A copies), FilledForm for every other form,
 * and above Form 7A or 9A the drafted reasons (ReasonsDraft.tsx; A1b).
 */
export function FilledFormFromCase({ map, fill }: { map: FormMapDefinition; fill: CaseFill }) {
  // A checked draft offered and not chosen: the download says so (ReasonsDraft.tsx; item 7 of 25 Dec 2026).
  const [offered, setOffered] = useState(false);
  const beforeDownload = offered ? REASONS_DRAFT.notChosenYet : undefined;
  // The page's one filled button follows the draft: "Use these reasons" while it waits (decision 1 on #946).
  const setWaiting = useContext(DraftWaitingContext)?.setWaiting;
  useEffect(() => { setWaiting?.(offered); }, [offered, setWaiting]);
  useEffect(() => () => setWaiting?.(false), [setWaiting]);
  return (
    <>
      <ReasonsDraft mapId={map.id} ctx={fill.ctx} caseId={fill.caseId} reload={fill.reload} onOffered={setOffered} />
      {map.id === "small-claims/7A"
        ? <FilledForm7A ctx={fill.ctx} caseId={fill.caseId} addHref={fill.addHref} beforeDownload={beforeDownload} />
        : <FilledForm map={map} ctx={fill.ctx} caseId={fill.caseId} addHref={fill.addHref} reviewNote={false} beforeDownload={beforeDownload} />}
    </>
  );
}

/** The button, and the filled form it opens. Nothing is drawn where the case has no map for this form and side. */
export function FillFromCaseButton({ court, number }: { court: string; number: string }) {
  const fill = useContext(FillFromCaseContext);
  const [open, setOpen] = useState(false);
  const map = fillableMap(fill?.ctx, court, number);
  if (!map || !fill) return null;
  return (
    <div data-testid="fill-from-case" data-form={map.id} className="mt-2">
      <FormNeedsReview map={map} />
      <button type="button" data-testid="fill-from-case-button" aria-expanded={open} onClick={() => setOpen((was) => !was)} className="rounded-full border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">
        {open ? FILL_FROM_CASE_CLOSE(map.number) : FILL_FROM_CASE(map.number)}
      </button>
      {/* Opened only on a click: an open filled form repeats the story (its reasons box) beside the case's own story line.
          The testid and data-form stay: the acceptance harness reads them to tell the own claim's form from the page. */}
      {open ? (
        <div data-testid="forms-tab-filled" data-form={map.id} className="mt-3">
          <FilledFormFromCase map={map} fill={fill} />
        </div>
      ) : null}
    </div>
  );
}
