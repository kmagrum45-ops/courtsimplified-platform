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
import { LABEL_CORRECTIONS } from "./maps/labelCorrections";

/** A name that is the PDF's code, not words: "form1[0]…", "#subform", "page1.body", "monthlyInc", "name_1", "Text12". */
export const LOOKS_LIKE_A_FIELD_PATH = /\[\d+\]|#subform|^[A-Za-z]\w+(\.[A-Za-z]\w+)+$|^[a-z]+[A-Z0-9]\w*$|_(\d+|\$)$|^(Text|Check ?Box|Field)\s*\d+$/;

/** A box description made readable: one space, no space before a full stop or comma, no "_1" left by the PDF's author. */
export const tidyBoxWords = (words: string): string => words.replace(/\s+/g, " ").replace(/\s+([.,:;])/g, "$1").replace(/_(\d+|\$)$/, "").trim();

/** The words the court's PDF gives one box: its description from the table for a box named by a field path, else its name. */
export function pdfWordsForBox(formId: string, box: string): string {
  return BOX_LABELS[formId]?.[box] ?? box.replace(/_continued$/, " (continued)");
}

/**
 * The form's own words for one box: the PDF's words, spelled right where the PDF misspells them, runs words together or
 * names a box by a code (maps/labelCorrections.ts, which keeps the PDF's words beside each; owner, 18 Dec 2026, C1).
 */
export function formWordsForBox(formId: string, box: string): string {
  return LABEL_CORRECTIONS[formId]?.[box]?.shown ?? pdfWordsForBox(formId, box);
}

/**
 * A bare number at the end of a label that only keeps the PDF's box names apart ("Amount 1", "week/month 2", "year (yy) 2"),
 * not a number the form prints with its word ("page 2", "Line 12", "Form 1A", "paragraph 11"). Such a label is vague (owner,
 * 18 Dec 2026, C1: "give vague ones their section") until its box's section is shown with it.
 */
// An index may end in one letter: Small Claims 8A names its fourth jurat line "City, town, etc 3a".
const INDEX_AT_END = /\s+\d+[a-z]?$/;
// "number" and "No" are not here: "Document Number 3" on Family 13A is a table's third row, not a number the form prints.
const NUMBER_THE_FORM_PRINTS = /\b(?:page|pages|line|lines|row|paragraph|schedule|part|form|item|tab|exhibit|section|question|clause|step|rule|of)\s+\d+[a-z]?$/i;
export const endsInIndex = (words: string): boolean => INDEX_AT_END.test(words) && !NUMBER_THE_FORM_PRINTS.test(words);
const withoutIndex = (words: string): string => (endsInIndex(words) ? words.replace(INDEX_AT_END, "") : words);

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

/**
 * Two labels are the same to a person whatever their capitals ("Signature Date" and "Signature date" on Form 15A), their
 * apostrophes ("Deponent's name 1" and "Deponent’s name 3" on Small Claims 8A) and their spaces.
 */
export const sameLabelWords = (words: string): string => words.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();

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
  // Boxes are grouped by their words with any index set aside, so "Amount 1" and "Amount 2" are one group, as are "claim 1"
  // and "claim 1" (owner, 18 Dec 2026, C1).
  const groups = new Map<string, string[]>();
  for (const box of boxes) {
    const key = sameLabelWords(withoutIndex(formWordsForBox(map.id, box)));
    groups.set(key, [...(groups.get(key) ?? []), box]);
  }
  const told = new Map<string, { full: string; short: string | null }>();
  for (const box of boxes) {
    const words = formWordsForBox(map.id, box);
    const group = groups.get(sameLabelWords(withoutIndex(words))) ?? [];
    const facts = new Set(group.map((other) => { const entry = map.boxes[other]; return entry.kind === "fill" ? entry.fact : `blank:${other}`; }));
    // A label ending in a bare index is vague even alone ("Representative's Address, (street number, apartment, unit) 1" on
    // Small Claims 1A, whose two other blocks spell it differently): its section is shown too.
    const apart = group.length < 2 && !endsInIndex(words) ? null : apartBy(map.boxes[box], facts.size > 1);
    told.set(box, apart ? { full: `${words} - ${apart}`, short: endsInIndex(words) ? `${withoutIndex(words)} - ${apart}` : null } : { full: words, short: null });
  }
  // The index is left out only where the section alone tells the box apart: no other box on the form reads the same.
  const readings = new Map<string, number>();
  for (const { full, short } of told.values()) for (const reading of short ? [full, short] : [full]) readings.set(sameLabelWords(reading), (readings.get(sameLabelWords(reading)) ?? 0) + 1);
  const labels = new Map<string, string>();
  for (const [box, { full, short }] of told) labels.set(box, short && readings.get(sameLabelWords(short)) === 1 ? short : full);
  LABELS.set(map, labels);
  return labels;
}

/** The words a person sees for one box of a filled form: the form's words, told apart from any other box that shares them. */
export function boxLabel(map: FormMapDefinition, box: string): string {
  return labelsOf(map).get(box) ?? formWordsForBox(map.id, box);
}
