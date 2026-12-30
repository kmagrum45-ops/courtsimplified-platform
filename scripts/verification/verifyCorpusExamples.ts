/**
 * THE GUIDES' WORKED EXAMPLES ARE NEVER OFFERED AS A SOURCE (the owner's live test of T5, 24 Dec 2026, item 10: "guide
 * worked-example blocks ('Example', 'Worksheet') are never offered as sources (strategy and everywhere), with a check").
 *
 * What it checks, on the vendored corpus and its index (no network, no model):
 *   1. every block docs/sources/corpus/examples.json names is still found in its guide, in file order (a guide re-saved with
 *      changed words would otherwise stop cutting its examples without anyone knowing);
 *   2. every passage of a guide with examples can be placed in the guide's own text, so the cut can apply to it;
 *   3. no passage readPassage hands out, from any guide, holds a line of a worked example: each block's longest line is
 *      looked for in every passage of its guide;
 *   4. the named case: the getting-ready guide's "Cost of replacing chair: $479" (the roofer example) is in no passage handed
 *      out from any guide, and a passage that was only an example is not handed out at all;
 *   5. negative control: the same passages before the cut do hold the chair, so check 4 can fail;
 *   6. the guidance around an example is kept: the passage holding the chair still hands out its guidance sentence
 *      ("A good way to organize your papers") when that sentence is in it.
 *
 * WHAT FAILURE THIS CATCHES: a hypothetical person's figures from an official guide (the roofer's $479 chair, Ravi's
 * overtime) reaching a person as if it were the law or their own case; a guide re-saved so its example list silently stops
 * matching.
 *
 * Run: npm run test:corpus-examples
 */
import { readFileSync } from "node:fs";
import examples from "../../docs/sources/corpus/examples.json";
import { exampleSpansOf, loadCorpusIndex, readPassage, sourcePassages, sourceTextPath } from "../../src/lib/case-system/retrieval/corpusIndex";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};
const squashed = (text: string) => text.replace(/\s+/g, " ").trim();

const index = loadCorpusIndex();
if (!index) {
  console.log("FAIL  setup: the corpus index is not in this checkout");
  process.exit(1);
}
type Block = { sourceId: string; first: string; last: string; lines: number };
const blocks = (examples as { blocks: Block[] }).blocks;
const sources = [...new Set(blocks.map((block) => block.sourceId))];
const textOf = (sourceId: string) => readFileSync(sourceTextPath(index.root, index.meta.sources[sourceId]), "utf8");

check(`setup: ${blocks.length} example blocks in ${sources.length} guides, each guide indexed`, blocks.length > 0 && sources.every((id) => Boolean(index.meta.sources[id])), sources.filter((id) => !index.meta.sources[id]).join(", "));

// 1. Every block is still found.
const missing = sources.flatMap((id) => exampleSpansOf(textOf(id), id).missing.map((block) => `${id}: "${block.first}" .. "${block.last.slice(0, 50)}"`));
check("1. every example block examples.json names is found in its guide, in file order", missing.length === 0, missing.join("; "));

// 2. Every passage of those guides is placed in the guide's own text.
const unplaced = sources.flatMap((id) => {
  const file = exampleSpansOf(textOf(id), id).file;
  return sourcePassages(index, id).filter((chunk) => !file.includes(squashed(chunk.text))).map((chunk) => chunk.id);
});
check("2. every passage of a guide with examples is found in the guide's text, so its examples can be cut", unplaced.length === 0, unplaced.slice(0, 8).join(", "));

// 3. No handed-out passage holds a block's longest line.
const leaks: string[] = [];
for (const id of sources) {
  const lines = textOf(id).split("\n").map((line) => line.trim());
  const handed = sourcePassages(index, id).map((chunk) => readPassage(index, chunk.id, 1)).filter((passage) => passage !== null).map((passage) => squashed(passage.text));
  let from = 0;
  for (const block of blocks.filter((each) => each.sourceId === id)) {
    const start = lines.indexOf(block.first, from);
    if (start < 0) continue;
    from = start + block.lines;
    const longest = lines.slice(start, start + block.lines).sort((a, b) => b.length - a.length)[0];
    if (handed.some((text) => text.includes(squashed(longest)))) leaks.push(`${id}: "${longest.slice(0, 60)}"`);
  }
}
check("3. no passage handed out from a guide holds a line of one of its worked examples", leaks.length === 0, leaks.slice(0, 6).join("; "));

// 4-6. The chair.
const guides = Object.keys(index.meta.sources).filter((id) => /^(guide-|esa-guide-)/.test(id));
const withChair = guides.flatMap((id) => sourcePassages(index, id).filter((chunk) => /Cost of replacing chair: \$479/.test(chunk.text)).map((chunk) => ({ id, chunk })));
const handedChair = withChair.map(({ chunk }) => readPassage(index, chunk.id, 1));
check("5. negative control: before the cut, a guide passage holds \"Cost of replacing chair: $479\"", withChair.length > 0);
check("4. after the cut, no passage handed out from any guide holds the chair", handedChair.every((passage) => !passage || !/replacing chair: \$479/.test(passage.text)), handedChair.filter(Boolean).map((passage) => passage!.id).join(", "));
const anyChair = guides.flatMap((id) => sourcePassages(index, id)).map((chunk) => readPassage(index, chunk.id, 1)).filter((passage) => passage && /\$ ?479/.test(passage.text));
check("4. no passage handed out from any guide holds $479 at all (the roofer example in each guide)", anyChair.length === 0, anyChair.map((passage) => passage!.id).join(", "));
const guidance = withChair.find(({ chunk }) => /A good way to organize your papers/.test(chunk.text));
check("6. the guidance beside the example is kept (\"A good way to organize your papers\")", !guidance || /A good way to organize your papers/.test(readPassage(index, guidance.chunk.id, 1)?.text ?? ""));

// 7. Nor is an example's heading a source title (R6, regression run of 30 Dec 2026: M-1 cited "Guide to Procedures in Small
// Claims Court: Making a claim -- Example 8"). Every passage of every guide, as handed out.
const handed = guides.flatMap((id) => sourcePassages(index, id).map((chunk) => ({ chunk, passage: readPassage(index, chunk.id, 1) })));
const titled = handed.filter(({ passage }) => passage && /^(?:example|worksheet)\b/i.test(passage.heading ?? ""));
check("7. no passage handed out from a guide is titled by an example or worksheet heading", titled.length === 0, titled.slice(0, 6).map(({ passage }) => `${passage!.id}: ${passage!.heading}`).join("; "));
const exampleHeaded = handed.filter(({ chunk }) => /^Example 8$/.test(chunk.heading ?? ""));
check("7. negative control: the index holds a guide passage headed \"Example 8\" (the heading is dropped when handed out)", exampleHeaded.length > 0 && exampleHeaded.every(({ passage }) => !passage || passage.heading === ""), String(exampleHeaded.length));
console.log(failed ? `\n${failed} check(s) failed.` : "\nNo guide's worked example is offered as a source.");
process.exit(failed ? 1 : 0);
