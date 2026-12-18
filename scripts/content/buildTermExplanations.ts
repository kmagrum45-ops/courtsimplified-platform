/**
 * Writes src/lib/content-library/glossary/termExplanations.generated.json: for each term termExplanations.ts explains,
 * its glossary entry's first sentence (the shared `sentences` splitter) and its anchor on the glossary page. F7, site
 * owner 17 Dec 2026: "each glossary opening word for word". Run with `npm run content:term-explanations`; the
 * check `test:terms-explained` fails when the file is not what this writes.
 */
import { writeFileSync } from "node:fs";
import { GLOSSARY } from "../../src/lib/content-library/glossary/glossary";
import { EXPLAINED_TERMS } from "../../src/lib/content-library/glossary/termExplanations";
import { sentences } from "../../src/lib/case-system/sentences";

export const TERM_EXPLANATIONS_FILE = "src/lib/content-library/glossary/termExplanations.generated.json";

export function termExplanationsFromGlossary(): { explanations: Record<string, { text: string; anchor: string }> } {
  const explanations: Record<string, { text: string; anchor: string }> = {};
  for (const { term } of EXPLAINED_TERMS) {
    const entry = GLOSSARY.find((item) => item.term === term);
    if (!entry) throw new Error(`termExplanations: no glossary entry "${term}"`);
    const first = sentences(entry.meaning)[0]?.trim();
    if (!first) throw new Error(`termExplanations: the entry "${term}" has no first sentence`);
    explanations[term] = { text: first, anchor: entry.id.replace(/^glossary:/, "") };
  }
  return { explanations };
}

export const termExplanationsJson = () => `${JSON.stringify(termExplanationsFromGlossary(), null, 2)}\n`;

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/content/buildTermExplanations.ts")) {
  writeFileSync(TERM_EXPLANATIONS_FILE, termExplanationsJson());
  console.log(`wrote ${TERM_EXPLANATIONS_FILE}`);
}
