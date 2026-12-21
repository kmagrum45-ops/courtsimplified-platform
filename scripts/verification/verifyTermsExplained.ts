/**
 * Legal terms explained beside the term, from the glossary's one place (F7; site owner 17 Dec 2026, approved).
 *
 * COSTS NOTHING. No model call; reads the glossary, the stage map's quotes and the published answers.
 *
 * WHAT FAILURE THIS CATCHES:
 *   - termExplanations.generated.json drifting from the glossary (an entry's opening edited, the file not rebuilt), so the
 *     glossary page and the explanation beside a term would say different things;
 *   - the owner's approved openings ("set aside", "disability", "special party") reworded or lost;
 *   - a part of a phrase explained ("leave", "default", "aside" alone), or a term explained in a court whose rules do not
 *     use it ("under disability" in Family, "special party" outside Family), or "child party" explained at all;
 *   - the text changed by being explained: the pieces of every quote and answer must join back to the text, letter for
 *     letter (a rule quote stays the whole provision, word for word; Lane B, 17 Dec);
 *   - an explanation drawn inside a quote's marks, or a render point that shows a rule quote, a card line, an answer's
 *     text or a form description without TermsExplained.
 *
 * Run: node --import tsx scripts/verification/verifyTermsExplained.ts
 * Rebuild after a glossary edit: npm run content:term-explanations
 */
import { readFileSync, readdirSync } from "node:fs";
import { termExplanationsJson, TERM_EXPLANATIONS_FILE } from "../content/buildTermExplanations";
import { EXPLAINED_TERMS, phraseShown, termsIn, courtOfSource, type TermExplanation } from "../../src/lib/content-library/glossary/termExplanations";
import { GLOSSARY } from "../../src/lib/content-library/glossary/glossary";
import { ALL_STAGES, pathwayOf } from "../../src/lib/case-system/stage-map/stageMap";
import { LIBRARY_MATTER_TYPES, defencesFor, remediesFor } from "../../src/lib/content-library/claimLibrary";
import { courtFitClaimType, defenceFitsCourt } from "../../src/lib/case-system/intake/courtFitSources";

let failures = 0;
function check(name: string, ok: boolean, detail?: string): void {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

const explained = (text: string, court: string | null) =>
  termsIn(text, court).filter((piece): piece is TermExplanation => typeof piece !== "string");
const joined = (text: string, court: string | null) => termsIn(text, court).map((piece) => (typeof piece === "string" ? piece : piece.phrase)).join("");

// 1. One place: the generated file is exactly what the glossary gives.
check("termExplanations.generated.json is the glossary's openings (npm run content:term-explanations)", readFileSync(TERM_EXPLANATIONS_FILE, "utf8").replace(/\r\n/g, "\n") === termExplanationsJson());
for (const { term } of EXPLAINED_TERMS) check(`"${term}" has a glossary entry`, GLOSSARY.some((entry) => entry.term === term));

// 2. The owner's approved openings, word for word.
const OWNER: Record<string, string> = {
  "set aside": "Cancelled by the court, as if it had not been made.",
  disability:
    "A person under disability is a minor; someone who is mentally incapable (under section 6 or 45 of the Substitute Decisions Act, 1992) about an issue in the case, whether or not they have a guardian; or an absentee (under the Absentees Act).",
  "special party":
    "A special party is a party, other than a child party, who is or appears to be mentally incapable (under the Substitute Decisions Act, 1992) about an issue in the case and who, as a result, requires legal representation.",
};
for (const [term, text] of Object.entries(OWNER)) {
  const phrase = EXPLAINED_TERMS.find((item) => item.term === term)!.phrase;
  const court = term === "special party" ? "family" : "small-claims";
  check(`"${phrase}" explains with the owner's approved words`, explained(`x ${phrase} x`, court)[0]?.text === text, explained(`x ${phrase} x`, court)[0]?.text);
}
check('"A legal status, not a medical label." is gone (owner: no source says it)', !GLOSSARY.some((entry) => entry.meaning.includes("not a medical label")));

// 3. Full phrase only, letter case kept, courts.
check('"leave" alone is not explained', explained("You need leave to file.", "civil").length === 0);
check('"aside" or "default" alone is not explained', explained("Put it aside; the default is fine.", "civil").length === 0);
check("a phrase inside a longer word is not explained", explained("unset asidex", "civil").length === 0);
check('"Leave of the Court" keeps its letters', explained("With Leave of the Court, you may.", "civil")[0]?.phrase === "Leave of the Court");
check('"under disability" in Small Claims and Civil', explained("a party under disability", "small-claims").length === 1 && explained("a party under disability", "civil").length === 1);
check('"under disability" not in Family or with no court', explained("a party under disability", "family").length === 0 && explained("a party under disability", null).length === 0);
check('"special party" only in Family', explained("a special party", "family").length === 1 && explained("a special party", "civil").length === 0 && explained("a special party", "small-claims").length === 0);
check('"child party" is never explained', explained("a special party or a child party", "family").every((term) => term.phrase.toLowerCase() !== "child party"));
check("the court of a rule quote comes from its source", courtOfSource("family-law-rules") === "family" && courtOfSource("oreg-258-98-small-claims-rules") === "small-claims" && courtOfSource("rules-of-civil-procedure") === "civil" && courtOfSource("limitations-act-2002") === null);
check("each explanation links to its glossary entry", EXPLAINED_TERMS.every(({ phrase, term }) => {
  const piece = explained(phrase, "family")[0] ?? explained(phrase, "civil")[0];
  return piece && GLOSSARY.some((entry) => entry.term === term && entry.id === `glossary:${piece.anchor}`);
}));

// 4. Explaining never changes the text: every rule quote of the map and every published answer joins back letter for letter.
const quotes = new Set<{ text: string; court: string | null }>();
const seen = new Set<unknown>();
function citationsIn(value: unknown): void {
  if (!value || typeof value !== "object" || seen.has(value)) return;
  seen.add(value);
  const cite = value as { sourceId?: unknown; quote?: unknown };
  if (typeof cite.sourceId === "string" && typeof cite.quote === "string") quotes.add({ text: cite.quote, court: courtOfSource(cite.sourceId) });
  for (const inner of Object.values(value)) citationsIn(inner);
}
citationsIn(ALL_STAGES);
const ruleQuotes = quotes.size;
const published = JSON.parse(readFileSync("src/lib/content-library/published/stageAnswers.published.json", "utf8")) as { blocks: Record<string, unknown>[] };
for (const block of published.blocks) {
  for (const field of ["whatsHappening", "whatToDoNext", "yourDeadline", "whatHappensAfter"]) {
    const text = block[field];
    if (typeof text === "string") for (const court of ["small-claims", "civil", "family"]) quotes.add({ text, court });
  }
}
check(`the stage map's rule quotes are read (${ruleQuotes})`, ruleQuotes > 100);
let changed = 0;
let withTerms = 0;
for (const { text, court } of quotes) {
  if (joined(text, court) !== text) changed += 1;
  if (explained(text, court).length) withTerms += 1;
}
// (E10, owner's round of 18 Dec 2026) A term written in capitals as a heading shows in normal case; nothing else changes.
check("E10: a capitals heading term shows in normal case, capitalised at a sentence start only", phraseShown("SET-OFF", "") === "Set-off" && phraseShown("COUNTERCLAIM", "the balance. ") === "Counterclaim" && phraseShown("COUNTERCLAIM", "a ") === "counterclaim" && phraseShown("set-off", "a ") === "set-off" && phraseShown("Form 9A", "") === "Form 9A");
check("E10: the term button draws phraseShown", /\{phraseShown\(piece\.phrase, /.test(readFileSync("app/_components/TermsExplained.tsx", "utf8")));
check(`${quotes.size} rule quotes and answer texts keep every letter when explained`, quotes.size > 100 && changed === 0, `${changed} changed`);
check(`terms are found in the real texts (${withTerms})`, withTerms > 0);

// 5. Every phase-1 render point draws its text through TermsExplained, and an explanation never sits inside quote marks.
const read = (file: string) => readFileSync(file, "utf8");
const component = read("app/_components/TermsExplained.tsx");
check("the explanations come after the closing quote mark", component.indexOf('quoted ? "”" : null') > 0 && component.indexOf('quoted ? "”" : null') < component.indexOf("shown.map("));
/** The kind library page's line texts (app/claims/[id]/page.tsx); its bold names stay plain, as on page 2. */
const KIND_PAGE_TEXTS = ["entry.broughtBy", "element.plainExplanation", "category.why", "item.plainExplanation", "item.whenThisComesUp", "concept.plainExplanation", "remedy.plainExplanation", "note.note"];
const POINTS: [string, RegExp][] = [
  ["app/_components/NextStepPractical.tsx", /<TermsExplained text=\{cite\.quote\} court=\{courtOfSource\(cite\.sourceId\)\} quoted \/>/],
  ["app/_components/NextStepPractical.tsx", /<TermsExplained text=\{line\.say\} court=\{court\} \/>/],
  ["app/builder/_components/StageAnswerPanel.tsx", /<TermsExplained text=\{rule\.quote\} court=\{courtOfSource\(rule\.sourceId\)\} quoted \/>/],
  ["app/builder/_components/StageAnswerPanel.tsx", /<TermsExplained text=\{text\} court=\{court\} \/>/],
  // The card's step text folds through the one fold, which draws it through TermsExplained (BIG TEST 1 item 9).
  ["app/builder/_components/StageAnswerPanel.tsx", /<ReadMore text=\{shownLead\} court=\{court\}/],
  ["app/builder/_components/StageAnswerPanel.tsx", /<TermsExplained text=\{courtWords\(line\.statement, court\)\} court=\{court\} \/>/],
  ["app/builder/_components/StageAnswerPanel.tsx", /<TermsExplained text=\{courtWords\(deadline\.qualifier, court\)\} court=\{court\} \/>/],
  ["app/forms/guide/FormGuideList.tsx", /<TermsExplained text=\{item\.summary\} court=\{court\} \/>/],
  ["app/forms/guide/FormGuideList.tsx", /<TermsExplained text=\{rule\.quote\} court=\{court\} quoted \/>/],
  ["app/forms/FormsWorkspace.tsx", /<TermsExplained text=\{explained\} court=\{form\.court_type\} \/>/],
  // Phase 3: the guides, then the kind library pages (after F2, #870, which changed the same list), in the entry's court.
  ["app/guides/[id]/page.tsx", /<TermsExplained text=\{approved\(paragraph, "paragraph"\)\} court=\{termCourt\(section\.court\)\} \/>/],
  ["app/guides/[id]/page.tsx", /<TermsExplained text=\{approved\(guide\.intro, "intro"\)\}/],
  ["app/claims/[id]/page.tsx", /const court = entry\.courtArea;/],
  ...KIND_PAGE_TEXTS.map((text): [string, RegExp] => ["app/claims/[id]/page.tsx", new RegExp(`<TermsExplained text=\\{ok\\(${text.replace(/\./g, "\\.")}, "[a-zA-Z]+"\\)\\} court=\\{court\\} />`)]),
  // Phase 2: page 2's lines and the step titles.
  ["app/builder/_flow/ResultsBlocks.tsx", /<TermsExplained text=\{line\.says\} court=\{RESULTS_COURT\} \/>/],
  // Page 2's checklist items, law notes and deadlines fold through the one fold (ReadMore.tsx; site owner, 19 Dec 2026, BIG
  // TEST 1 item 9), which draws its first sentence and its rest through TermsExplained.
  ["app/builder/_flow/ResultsBlocks.tsx", /<ReadMore text=\{line\.text \|\| line\.name\} lead=\{line\.name\} sourceUrl=\{line\.sourceUrl\} court=\{RESULTS_COURT\}/],
  ["app/builder/_flow/ResultsBlocks.tsx", /<ReadMore text=\{line\.text\} sourceUrl=\{line\.sourceUrl\} court=\{RESULTS_COURT\}/],
  ["app/_components/ReadMore.tsx", /<TermsExplained text=\{parts\.lead\} court=\{court\} \/>/],
  ["app/_components/ReadMore.tsx", /<TermsExplained text=\{parts\.rest\} court=\{court\} \/>/],
  ["app/builder/_components/StageAnswerPanel.tsx", /<TermsExplained\s+text=\{\(result\?\.outcome === "rendered" && result\.nextStep \? stepTitleFor/],
  ["app/cases/[id]/forms/page.tsx", /<TermsExplained text=\{stepTitleOf\(id\)\} court=\{courtPath\} \/>/],
  ["app/cases/[id]/forms/page.tsx", /<TermsExplained text=\{currentTitle\} court=\{courtPath\} \/>/],
  ["app/cases/_components/CaseTimeline.tsx", /<TermsExplained text=\{stepTitle\} court=\{court\} \/>/],
  ["app/cases/[id]/timeline/page.tsx", /court=\{courtPath\}/],
  ["app/builder/_components/IntelligenceOverviewPanel.tsx", /label === "Current stage" \? <TermsExplained text=\{value\} court=\{analysis\.courtPath\} \/>/],
  ["app/cases/_components/CaseFilePanel.tsx", /fact === "stage" && !printed \? <TermsExplained text=\{asLine\(shownValue\(fact, file, stageLine\)\)\} court=\{court\} \/>/],
];
// Page 2 draws no line's text outside TermsExplained (phase 2).
check("page 2 draws every line's text through TermsExplained", !/>\{line\.(?:text|says)\}</.test(read("app/builder/_flow/ResultsBlocks.tsx")) && !/\{line\.name \|\| line\.text\}</.test(read("app/builder/_flow/ResultsBlocks.tsx")));
// The kind library page draws none of its line texts plainly (a new one would show its terms unexplained).
check("the kind library page draws every line's text through TermsExplained", !new RegExp(`(?<!text=)\\{ok\\((?:${KIND_PAGE_TEXTS.map((text) => text.replace(/\./g, "\\.")).join("|")}),`).test(read("app/claims/[id]/page.tsx")));
// Every guide paragraph keeps every letter, in its section's court.
{
  const dir = "src/lib/content-library/guides";
  const guides = readdirSync(dir).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(readFileSync(`${dir}/${file}`, "utf8")) as { sections: { court: string; paragraphs: string[] }[] });
  const paragraphs = guides.flatMap((guide) => guide.sections.flatMap((section) => section.paragraphs.map((text) => ({ text, court: section.court === "all" ? null : section.court }))));
  check(`${paragraphs.length} guide paragraphs keep every letter when explained`, paragraphs.length > 50 && paragraphs.every(({ text, court }) => joined(text, court) === text));
  check(`guide paragraphs with a term (${paragraphs.filter(({ text, court }) => explained(text, court).length).length})`, paragraphs.some(({ text, court }) => explained(text, court).length));
}
// Every kind library page's line texts keep every letter when explained, in the entry's court, and terms are found there.
{
  const texts = LIBRARY_MATTER_TYPES.flatMap((found) => {
    const entry = courtFitClaimType(found);
    const court = entry.courtArea;
    return [
      entry.broughtBy,
      ...entry.plaintiffElements.flatMap((element) => [element.plainExplanation ?? "", ...element.evidenceCategories.map((category) => category.why)]),
      ...entry.defendantConsiderations.flatMap((item) => [item.plainExplanation, item.whenThisComesUp]),
      ...defencesFor(entry).filter((concept) => defenceFitsCourt(concept, court)).map((concept) => concept.plainExplanation),
      ...remediesFor(entry).map((remedy) => remedy.plainExplanation),
      ...entry.proceduralNotes.map((note) => note.note),
    ].filter(Boolean).map((text) => ({ text, court }));
  });
  check(`${texts.length} kind library page texts keep every letter when explained`, texts.length > 1000 && texts.every(({ text, court }) => joined(text, court) === text));
  check(`kind library page texts with a term (${texts.filter(({ text, court }) => explained(text, court).length).length})`, texts.some(({ text, court }) => explained(text, court).length));
}
// Every step title holding a term is found (the titles change; the property: the check sees them).
{
  const titled = ALL_STAGES.filter((stage) => explained(stage.title, pathwayOf(stage)).length > 0);
  check(`step titles holding a term are explained in their own court (${titled.length})`, titled.length > 0 && titled.every((stage) => joined(stage.title, pathwayOf(stage)) === stage.title));
}
for (const [file, pattern] of POINTS) check(`${file} draws ${pattern.source.match(/text=\\\{([^\\]+)/)?.[1] ?? "its text"} through TermsExplained`, pattern.test(read(file)));
for (const file of ["app/_components/NextStepPractical.tsx", "app/builder/_components/StageAnswerPanel.tsx", "app/forms/guide/FormGuideList.tsx"]) {
  check(`${file} shows no rule quote outside TermsExplained`, !/(?<!You wrote: )(?:“|&ldquo;)\{[\w.]+\.quote\}/.test(read(file)));
}

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
