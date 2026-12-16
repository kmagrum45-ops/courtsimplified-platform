/**
 * The words a person sees for one box of a filled form (round of 15 Dec 2026, B4). The site owner's Chrome test found
 * Forms 20I and 9B showing the PDF's code as box names ("form1[0].page1[0].body[0]…monthlyInc[0].amt1[0]"): a map is
 * keyed by the PDF's own box name, and on many court PDFs that name is a field path. Each such box is shown by the form's
 * own words for it: the description the court's PDF gives the box (its tooltip), read once by `npm run forms:box-labels` (scripts/forms/buildBoxLabels.ts)
 * into boxLabels.generated.ts. test:box-labels fails on any label that looks like a field path, across every mapped form,
 * and when the table no longer matches the PDFs.
 *
 * Two boxes on one form never read the same (site owner, 16 Dec 2026): 129 labels were shared by two or more boxes on the
 * same form. A shared label gets " - " and what the map says tells the boxes apart: the heading printed above the box
 * (its `section`, filled by Lane B from each PDF), else the words for the fact the box holds (FACT_WORDS). test:box-labels
 * fails on a shared label, except those still waiting for their sections.
 */
import { BOX_LABELS } from "./boxLabels.generated";
import type { BoxEntry, FormMapDefinition } from "./formMap";

/** A name that is the PDF's code, not words: "form1[0]…", "#subform", "page1.body", "monthlyInc", "name_1", "Text12". */
export const LOOKS_LIKE_A_FIELD_PATH = /\[\d+\]|#subform|^[A-Za-z]\w+(\.[A-Za-z]\w+)+$|^[a-z]+[A-Z0-9]\w*$|_(\d+|\$)$|^(Text|Check ?Box|Field)\s*\d+$/;

/** A box description made readable: one space, no space before a full stop or comma, no "_1" left by the PDF's author. */
export const tidyBoxWords = (words: string): string => words.replace(/\s+/g, " ").replace(/\s+([.,:;])/g, "$1").replace(/_(\d+|\$)$/, "").trim();

/** The form's own words for one box: from the table for a box named by a field path, else the box's name as the form gives it. */
export function formWordsForBox(formId: string, box: string): string {
  return BOX_LABELS[formId]?.[box] ?? box.replace(/^Paintiff/, "Plaintiff").replace(/_continued$/, " (continued)");
}

/**
 * What a filled box holds, in a person's words, keyed by the map's own `fact` (formMap.ts FillBox). Used only to tell apart
 * boxes that share a label and hold different facts (owner, 16 Dec 2026: "add the party or role the map gives").
 * Draft words for the owner: they name what the box holds, never law.
 */
export const FACT_WORDS: Readonly<Record<string, string>> = {
  "the person's own name (parties: you)": "your name",
  "the person's own street address and phone (parties: you)": "your address and phone",
  "the court office's address (caseFile/courtCity.ts smallClaimsOfficeOf, the courts' own location page)": "the court office",
  "defendants[0] street address (the only defendant: the debtor)": "the debtor",
  'you: city, province ("I live in")': "where you live",
};

/** Two labels are the same to a person whatever their capitals ("Signature Date" and "Signature date" on Form 15A). */
export const sameLabelWords = (words: string): string => words.toLowerCase();

/** What tells this box apart from another with the same label: its printed heading, else its fact's words. */
function apartBy(entry: BoxEntry | undefined, factsDiffer: boolean): string | null {
  if (!entry) return null;
  if (entry.section?.trim()) return entry.section.trim();
  return factsDiffer && entry.kind === "fill" ? FACT_WORDS[entry.fact] ?? null : null;
}

const LABELS = new WeakMap<FormMapDefinition, ReadonlyMap<string, string>>();

/** Every box's label on one form, worked out once per map. */
function labelsOf(map: FormMapDefinition): ReadonlyMap<string, string> {
  const known = LABELS.get(map);
  if (known) return known;
  const boxes = Object.keys(map.boxes);
  const groups = new Map<string, string[]>();
  for (const box of boxes) {
    const words = sameLabelWords(formWordsForBox(map.id, box));
    groups.set(words, [...(groups.get(words) ?? []), box]);
  }
  const labels = new Map<string, string>();
  for (const box of boxes) {
    const words = formWordsForBox(map.id, box);
    const group = groups.get(sameLabelWords(words)) ?? [];
    if (group.length < 2) { labels.set(box, words); continue; }
    const facts = new Set(group.map((other) => { const entry = map.boxes[other]; return entry.kind === "fill" ? entry.fact : `blank:${other}`; }));
    const apart = apartBy(map.boxes[box], facts.size > 1);
    labels.set(box, apart ? `${words} - ${apart}` : words);
  }
  LABELS.set(map, labels);
  return labels;
}

/** The words a person sees for one box of a filled form: the form's words, told apart from any other box that shares them. */
export function boxLabel(map: FormMapDefinition, box: string): string {
  return labelsOf(map).get(box) ?? formWordsForBox(map.id, box);
}
