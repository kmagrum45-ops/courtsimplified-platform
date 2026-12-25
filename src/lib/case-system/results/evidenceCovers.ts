/**
 * THE EVIDENCE THE PERSON SAID THEY HAVE, AND WHICH CHECKLIST ITEMS IT ALREADY ANSWERS (the owner's live test of T5, 24 Dec
 * 2026, item 6: "checklist items already covered by confirmed evidence are pre-answered 'I have this' and not asked; the
 * Documents page lists the evidence the person said they have, each with an upload button").
 *
 * confirmedEvidenceItems: the case file's evidence, once the person has confirmed it (never while it waits for "Yes, this is
 * right"), one item per entry, in their words. evidenceCovering: the first item that names one of a checklist item's examples
 * (claimTypes.ts evidenceCategories), by code: an example is split into its alternatives ("Final invoice or receipt / Payment
 * record" gives "final invoice", "receipt", "payment record"), and an alternative of two or more content words is covered
 * when every one of its words is in the item ("Credit card payment record for $2,140" covers "payment record"; a bill is an
 * invoice). A one-word alternative never covers by itself: too loose to say for the person. The result is shown as the
 * person's own "I have this", which one press of another button replaces (CLAUDE.md s. 4); nothing is saved by it, and it
 * says nothing about whether the evidence is enough (s. 3). Pure: no AI.
 */
import type { CaseFile } from "../caseFile/caseFile";

/** The evidence the person confirmed, one entry per item, in their words; none while it is only read from the story. */
export function confirmedEvidenceItems(file: Pick<CaseFile, "evidence"> | null | undefined): string[] {
  const slot = file?.evidence;
  if (!slot || slot.state !== "answered" || slot.removed || slot.storyPending) return [];
  const value = slot.value;
  const entries = Array.isArray(value) ? value.map(String) : typeof value === "string" ? value.split(/;|\n/) : [];
  return entries.map((entry) => entry.trim().replace(/[.]$/, "")).filter(Boolean).map((entry) => entry.charAt(0).toUpperCase() + entry.slice(1));
}

const NOT_CONTENT = new Set(["the", "and", "any", "for", "with", "from", "about", "that", "this", "your", "their", "other", "of", "to", "or", "a", "an", "in", "on"]);
const SAME_AS: Record<string, string> = { bill: "invoice", bills: "invoice", invoices: "invoice", receipts: "receipt", records: "record", estimates: "estimate", quotes: "quote", emails: "email", texts: "text", photos: "photo", photographs: "photo" };
const wordsOf = (text: string): string[] =>
  text.toLowerCase().replace(/[^a-z\s-]+/g, " ").split(/[\s-]+/).filter((word) => word.length > 1 && !NOT_CONTENT.has(word)).map((word) => SAME_AS[word] ?? word);

/** An example's alternatives, each as its content words. */
function alternativesOf(example: string): string[][] {
  return example.split(/\s*\/\s*|\s+or\s+/i).map(wordsOf).filter((words) => words.length >= 2);
}

/** The first confirmed item that names one of the examples, or null. */
export function evidenceCovering(items: readonly string[], examples: readonly string[]): string | null {
  const alternatives = examples.flatMap(alternativesOf);
  for (const item of items) {
    const have = new Set(wordsOf(item));
    if (alternatives.some((words) => words.every((word) => have.has(word)))) return item;
  }
  return null;
}
