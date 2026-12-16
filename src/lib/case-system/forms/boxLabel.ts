/**
 * The words a person sees for one box of a filled form (round of 15 Dec 2026, B4). The site owner's Chrome test found
 * Forms 20I and 9B showing the PDF's code as box names ("form1[0].page1[0].body[0]…monthlyInc[0].amt1[0]"): a map is
 * keyed by the PDF's own box name, and on many court PDFs that name is a field path. Each such box is shown by the form's
 * own words for it: the description the court's PDF gives the box (its tooltip), read once by `npm run forms:box-labels` (scripts/forms/buildBoxLabels.ts)
 * into boxLabels.generated.ts. test:box-labels fails on any label that looks like a field path, across every mapped form,
 * and when the table no longer matches the PDFs.
 */
import { BOX_LABELS } from "./boxLabels.generated";

/** A name that is the PDF's code, not words: "form1[0]…", "#subform", "page1.body", "monthlyInc", "name_1", "Text12". */
export const LOOKS_LIKE_A_FIELD_PATH = /\[\d+\]|#subform|^[A-Za-z]\w+(\.[A-Za-z]\w+)+$|^[a-z]+[A-Z0-9]\w*$|_(\d+|\$)$|^(Text|Check ?Box|Field)\s*\d+$/;

/** A box description made readable: one space, no space before a full stop or comma, no "_1" left by the PDF's author. */
export const tidyBoxWords = (words: string): string => words.replace(/\s+/g, " ").replace(/\s+([.,:;])/g, "$1").replace(/_(\d+|\$)$/, "").trim();

/** The form's own words for one box: from the table for a box named by a field path, else the box's name as the form gives it. */
export function boxLabel(formId: string, box: string): string {
  return BOX_LABELS[formId]?.[box] ?? box.replace(/^Paintiff/, "Plaintiff").replace(/_continued$/, " (continued)");
}
