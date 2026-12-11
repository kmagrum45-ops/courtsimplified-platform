/**
 * The plain-language explanation of each official form, WITHOUT the rule
 * quotes: the light half of the forms guide (see formGuide.ts), for code that
 * runs in the browser -- the content inventory behind the output guard, and
 * the case forms page. The rule index (310 KB) stays out of those bundles.
 *
 * Each form's entry has two fields (site owner, 11 Dec 2026): "summary", one
 * plain sentence of at most 50 words, and "details", the full "why and when"
 * text of at most 150 words, where one has been approved. Both are checked
 * by test:form-explanations the same way. One store: this file reads it, and
 * nothing else does.
 */
import entries from "./formSummaries.json";

export type SummaryCourt = "small-claims" | "civil" | "family";

type Entry = { summary: string; details?: string };
const STORE = entries as Record<SummaryCourt, Record<string, Entry>>;
const field = (pick: (entry: Entry) => string | undefined) =>
  Object.fromEntries(
    Object.entries(STORE).map(([court, byNumber]) => [
      court,
      Object.fromEntries(Object.entries(byNumber).flatMap(([number, entry]) => {
        const text = pick(entry);
        return text === undefined ? [] : [[number, text]];
      })),
    ]),
  ) as Record<SummaryCourt, Record<string, string>>;

/** Each form's one-sentence summary, by court and number. */
export const FORM_SUMMARIES = field((entry) => entry.summary);
/** Each form's "why and when" details, by court and number: only the forms that have them. */
export const FORM_DETAILS = field((entry) => entry.details);

export const FORM_REGULATION_URLS: Record<SummaryCourt, string> = {
  "small-claims": "https://www.ontario.ca/laws/regulation/980258",
  civil: "https://www.ontario.ca/laws/regulation/900194",
  family: "https://www.ontario.ca/laws/regulation/990114",
};

/** "7A", "Form 7A", "form 7a" all find the same entry. */
export function normalizeFormNumber(value: string): string {
  return String(value || "")
    .replace(/^\s*forms?\s+/i, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

/** The guide's number and explanation for a form, or null if the guide does not list it. */
export function formSummaryFor(court: string, number: string): { number: string; summary: string } | null {
  if (court !== "small-claims" && court !== "civil" && court !== "family") return null;
  const wanted = normalizeFormNumber(number);
  for (const [key, summary] of Object.entries(FORM_SUMMARIES[court])) {
    if (normalizeFormNumber(key) === wanted) return { number: key, summary };
  }
  return null;
}
