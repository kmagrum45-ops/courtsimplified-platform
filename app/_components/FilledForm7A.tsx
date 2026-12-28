"use client";

/**
 * FORM 7A AS THE SITE FILLS IT (site owner, 14 Nov 2026, rules 4 and 5). The panel, the download, the box list and the
 * Form 1A copies for each three parties after the first on a side are the one shared piece, FilledForm.tsx (form1A.ts
 * form1AFor; the owner's batch of 28 Dec 2026, item 7, moved them there so every form that ticks "listed on attached
 * Form 1A" offers them).
 *
 * States no law. No model.
 */
import FilledForm from "./FilledForm";
import { FORM_7A } from "../../src/lib/case-system/forms/maps/form7A";
import type { AddPlace, FormContext } from "../../src/lib/case-system/forms/formMap";

export default function FilledForm7A({ ctx, caseId, flowId = null, addHref, beforeDownload }: { ctx: FormContext; caseId: string | null; flowId?: string | null; addHref: (place: AddPlace, fact: string) => string; beforeDownload?: string }) {
  return <FilledForm map={FORM_7A} ctx={ctx} caseId={caseId} flowId={flowId} addHref={addHref} testId="filled-form-7a" beforeDownload={beforeDownload} />;
}
