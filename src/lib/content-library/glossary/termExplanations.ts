/**
 * A PLAIN EXPLANATION BESIDE A LEGAL TERM (site owner, 17 Dec 2026, F7, approved): wherever the site shows one of these
 * terms, the term can be opened to show the opening of its glossary entry, word for word, with a link to the glossary.
 *
 *   one place    the words are the glossary's (glossaryEntries.json): an entry's first sentence is its explanation.
 *                termExplanations.generated.json carries just those sentences (the glossary file is 450 KB and this runs
 *                in the browser); `npm run content:term-explanations` writes it from the glossary, and
 *                test:terms-explained fails when the two differ, so the glossary page and every explanation say the same.
 *   full phrase  only the whole phrase is explained ("leave of the court", never "leave"), in any letter case.
 *   courts       "under disability" is the Small Claims and Civil rules' word (O. Reg. 258/98 r. 1.02 (1); RCP r. 1.03 (1));
 *                Family's rules use "special party" (FLR r. 2 (1)), so each is explained only in its own courts. "child
 *                party" is not explained: no saved source defines it (owner).
 *
 * Pure. No AI. The look is app/_components/TermsExplained.tsx.
 */
import generated from "./termExplanations.generated.json";

export type TermCourt = "small-claims" | "civil" | "family";

/** The phrases explained, each with its glossary entry's term and, where it is one court's word, those courts. */
export const EXPLAINED_TERMS: readonly { phrase: string; term: string; courts?: readonly TermCourt[] }[] = [
  { phrase: "leave of the court", term: "leave of the court" },
  { phrase: "noted in default", term: "noted in default" },
  { phrase: "default judgment", term: "default judgment" },
  { phrase: "set aside", term: "set aside" },
  { phrase: "territorial division", term: "territorial division" },
  { phrase: "under disability", term: "disability", courts: ["small-claims", "civil"] },
  { phrase: "writ of seizure and sale", term: "writ of seizure and sale" },
  { phrase: "garnishment", term: "garnishment" },
  { phrase: "examination hearing", term: "examination hearing" },
  { phrase: "originating process", term: "originating process" },
  { phrase: "special party", term: "special party", courts: ["family"] },
];

export type TermExplanation = { phrase: string; text: string; anchor: string };

const EXPLANATIONS = generated.explanations as Record<string, { text: string; anchor: string }>;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The terms of a court that have an explanation, longest phrase first, so a longer phrase is never cut by a shorter one. */
function termsOf(court: string | null | undefined) {
  return EXPLAINED_TERMS.filter((item) => EXPLANATIONS[item.term] && (!item.courts || (court && item.courts.includes(court as TermCourt)))).sort(
    (a, b) => b.phrase.length - a.phrase.length,
  );
}

/**
 * A term as a button shows it (owner's round of 18 Dec 2026, E10): a term the text writes in capitals as a heading
 * ("SET-OFF:", "COUNTERCLAIM:") in normal case, capitalised only where a sentence starts; every other term exactly as
 * written. Only the case changes, never a letter.
 */
export function phraseShown(phrase: string, before: string): string {
  if (!/[A-Z]{2}/.test(phrase) || phrase !== phrase.toUpperCase()) return phrase;
  const lower = phrase.toLowerCase();
  return /(?:^|[.!?:]\s*)$/.test(before) ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
}

/** The text cut into plain pieces and explained terms, in order; each term keeps the letters the text writes it with. */
export function termsIn(text: string, court: string | null | undefined): (string | TermExplanation)[] {
  if (!text) return [];
  const terms = termsOf(court);
  if (terms.length === 0) return [text];
  const pattern = new RegExp(`(?<![A-Za-z])(${terms.map((item) => escape(item.phrase)).join("|")})(?![A-Za-z])`, "gi");
  const out: (string | TermExplanation)[] = [];
  let at = 0;
  for (const match of text.matchAll(pattern)) {
    const item = terms.find((candidate) => candidate.phrase === match[0].toLowerCase());
    if (!item) continue;
    if (match.index > at) out.push(text.slice(at, match.index));
    out.push({ phrase: match[0], ...EXPLANATIONS[item.term] });
    at = match.index + match[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/** The court whose rules a quoted source is, so a rule quote explains that court's words ("under disability" in the
 *  Small Claims and Civil rules, "special party" in the Family rules); any other source explains only the shared terms. */
export function courtOfSource(sourceId: string): TermCourt | null {
  if (sourceId === "oreg-258-98-small-claims-rules") return "small-claims";
  if (sourceId === "rules-of-civil-procedure") return "civil";
  if (sourceId === "family-law-rules") return "family";
  return null;
}
