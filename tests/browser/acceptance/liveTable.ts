/**
 * THE LIVE RUN'S TABLE (site owner, 2 Dec 2026: "the only test that counts is the live run ... save the screenshots and a
 * table to docs/status/live-run/ with one row per story and page: the exact words seen, the answer-key words, and pass or
 * fail"). Reads one live run's saved pages (screens-<story>.json and the page screenshots, written by
 * small-claims-journeys.spec.ts against a Vercel preview with the real AI), applies every rule to each page again
 * (rules.ts screenRows, with the answer key on page 2), and writes:
 *   <out>/table.md    one row per story and page: the page, the answer-key words, the words seen, PASS or FAIL, and why;
 *   <out>/<story>/    each page's screenshot, named by its step;
 *   <out>/summary.md  the run's address, commit, time, story count and failures;
 *   <out>/yes-no.md   each yes/no fact each story's reading returned, its quote, and whether the checks kept it.
 * A story missing from the run is a FAIL row of its own. Nothing here calls the AI or the site.
 *
 * Run: npx tsx tests/browser/acceptance/liveTable.ts <run folder> <out folder> --preview <url> --commit <sha>
 */
import fs from "node:fs";
import path from "node:path";
import { answerKey, DOC, expectedRuns, journeysOf, keyFor, missingRuns, PAGE_ONE_ALL_ASKED, screenRows, storyLabel, type SavedScreen } from "./rules";
import { checkedStated, READ_FACTS } from "../../../src/lib/case-system/caseFile/readingStated";

const args = process.argv.slice(2);
const flag = (name: string) => { const at = args.indexOf(name); return at >= 0 ? args[at + 1] : ""; };
const [runDir, outDir] = args.filter((arg, index) => !arg.startsWith("--") && !(index > 0 && args[index - 1].startsWith("--")));
if (!runDir || !outDir) { console.error("usage: liveTable.ts <run folder> <out folder> --preview <url> --commit <sha>"); process.exit(2); }
const journeys = journeysOf(fs.readFileSync(DOC, "utf8"));
const files = fs.readdirSync(runDir, { recursive: true, encoding: "utf8" }).map((file) => path.join(runDir, file));
const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const lines = ["| Story | Page | Screen | Answer-key words | Words seen | PASS/FAIL | Why |", "|---|---|---|---|---|---|---|"];
let pages = 0;
let failed = 0;
const saved: { journey: string; route?: string }[] = [];
for (const file of files.filter((each) => /screens-.+\.json$/.test(path.basename(each))).sort((a, b) => path.basename(a).localeCompare(path.basename(b), "en", { numeric: true }))) {
  const run = JSON.parse(fs.readFileSync(file, "utf8")) as { journey: string; route?: string; repeat?: number; screens: SavedScreen[] };
  saved.push({ journey: run.journey, route: run.route });
  const journey = journeys.find((each) => each.id === run.journey);
  if (!journey) continue;
  const tag = `${storyLabel(journey.id)}${run.route && run.route !== "chat" ? ` (${run.route})` : ""}${run.repeat ? ` run ${run.repeat}` : ""}`;
  const shotDir = path.join(outDir, tag.replace(/[^\w-]+/g, "-"));
  fs.mkdirSync(shotDir, { recursive: true });
  for (const screen of run.screens) {
    pages += 1;
    const rows = screenRows(journey, screen);
    const fails = rows.filter((row) => !row.pass);
    if (fails.length) failed += 1;
    const isTogether = screen.screen === "Next step: Your case, together";
    const expected = isTogether ? keyFor(journey.id) : null;
    const asks = screen.screen === PAGE_ONE_ALL_ASKED ? answerKey().stories[journey.id]?.asks ?? [] : [];
    const keyWords = expected ? [...expected.show.map((item) => `shows ${item.label}`), ...expected.never.map((item) => `never ${item.label}`)].join("; ") : asks.length ? asks.map((item) => `page 1 asks ${item.label}`).join("; ") : "(rules (a) to (x) only)";
    const seen = asks.length ? rows.filter((row) => row.rule.startsWith("(key) page 1 asks")).map((row) => `${row.rule.replace(/^\(key\) /, "")}: ${row.seen}`).join(" / ") : isTogether ? rows.filter((row) => row.rule.startsWith("(key)")).map((row) => `${row.rule.replace(/^\(key\) /, "")}: ${row.seen}`).join(" / ") : screen.text.replace(/^[\s\S]*?Log out\s*/, "").slice(0, 220);
    const shot = files.find((each) => path.basename(each) === `${screen.step}.jpg` && path.dirname(each) === path.dirname(file));
    if (shot) fs.copyFileSync(shot, path.join(shotDir, `${screen.step}.jpg`));
    lines.push(`| ${tag} | ${screen.step}${shot ? ` [image](${encodeURI(`${path.basename(shotDir)}/${screen.step}.jpg`)})` : ""} | ${cell(screen.screen)} | ${cell(keyWords)} | ${cell(seen).slice(0, 700)} | ${fails.length ? "FAIL" : "PASS"} | ${cell(fails.map((row) => `${row.rule}: ${row.seen}`).join("; ")).slice(0, 500)} |`);
  }
  // What the run itself recorded about a click, which no page's text can show (reached, stopped, asked again after an
  // answer, how long the next step took): every failing row is a FAIL row of its own (2 Dec 2026: two stories stopped on a
  // refused reading, and the page rows alone read as clean).
  const recordedFile = path.join(path.dirname(file), path.basename(file).replace(/^screens-/, "run-"));
  const recorded = fs.existsSync(recordedFile) ? (JSON.parse(fs.readFileSync(recordedFile, "utf8")) as { rows: { step: string; screen: string; rule: string; pass: boolean; seen: string }[] }).rows : [];
  // Only what the pages cannot show: a rule screenRows applies to a page is already in that page's row.
  const pageRule = /^\((?:a|b|c|e|f|g|j|n|o|p|q|u|x|key)\)/;
  for (const row of recorded.filter((each) => !each.pass && !pageRule.test(each.rule))) {
    failed += 1;
    lines.push(`| ${tag} | ${row.step} | ${cell(row.screen)} (recorded by the run) | - | - | FAIL | ${cell(`${row.rule}: ${row.seen}`).slice(0, 500)} |`);
  }
}
// Every story of the journeys document, or a FAIL row naming it.
for (const missing of missingRuns(expectedRuns(journeys, "v2"), saved)) {
  failed += 1;
  lines.push(`| ${storyLabel(missing.journey)}${missing.route === "chat" ? "" : ` (${missing.route})`} | - | (no pages) | - | - | FAIL | this story did not run |`);
}
fs.writeFileSync(path.join(outDir, "table.md"), lines.join("\n") + "\n");
// LIBRARY GAPS (owner, 2 Dec 2026): each legal point a reading needed that no checked entry covers, with the story, the kind
// and the side; one row per gap, de-duplicated (case and spacing aside), ranked by how many stories hit it.
const gapRows = new Map<string, { point: string; stories: Set<string>; kinds: Set<string>; sides: Set<string> }>();
for (const file of files.filter((each) => /run-.+\.json$/.test(path.basename(each)))) {
  const run = JSON.parse(fs.readFileSync(file, "utf8")) as { journey: string; seen?: { gaps?: { point: string; kinds: string[]; side: string }[] } };
  for (const gap of run.seen?.gaps ?? []) {
    const key = gap.point.toLowerCase().replace(/\s+/g, " ").trim();
    const row = gapRows.get(key) ?? { point: gap.point.trim(), stories: new Set<string>(), kinds: new Set<string>(), sides: new Set<string>() };
    row.stories.add(storyLabel(run.journey));
    gap.kinds.slice(0, 1).forEach((kind) => row.kinds.add(kind));
    if (gap.side) row.sides.add(gap.side);
    gapRows.set(key, row);
  }
}
const ranked = [...gapRows.values()].sort((a, b) => b.stories.size - a.stories.size || a.point.localeCompare(b.point));
fs.writeFileSync(path.join(outDir, "gaps.md"), [
  "# Library gaps", "",
  "Each legal point a story's AI reading needed that no entry of the checked law list covers (never shown to the person; the owner drafts entries from official sources). One row per gap, ranked by how many stories hit it.", "",
  "| Stories | Point needed | Kind | Side |", "|---|---|---|---|",
  ...ranked.map((row) => `| ${row.stories.size}: ${cell([...row.stories].join(", "))} | ${cell(row.point)} | ${cell([...row.kinds].join(", ") || "-")} | ${cell([...row.sides].join(", ") || "-")} |`),
  ...(ranked.length ? [] : ["| 0 | (no gap named by any reading) | - | - |"]),
].join("\n") + "\n");
// SAME STORY, SAME QUESTIONS (owner, 2 Dec 2026, item 1; rule (r)): a story run more than once (LIVE_REPEAT) asks the same
// questions on page 1 and holds the same facts on page 2's "What we have" every time. Each difference is a FAIL row.
const byStory = new Map<string, { repeat: number; asked: string[]; held: string[] }[]>();
for (const file of files.filter((each) => /screens-.+\.json$/.test(path.basename(each)))) {
  const run = JSON.parse(fs.readFileSync(file, "utf8")) as { journey: string; route?: string; repeat?: number; screens: SavedScreen[] };
  if (!run.repeat) continue;
  const asked = [...new Set(run.screens.filter((screen) => screen.screen.startsWith("Page 1: questions")).flatMap((screen) => screen.questions.map((q) => q.split("\n")[0].trim())))].sort();
  const together = run.screens.find((screen) => screen.screen === "Next step: Your case, together");
  const held = (together?.lines ?? []).map((line) => `${line.fact}: ${line.text.replace(/\s+/g, " ").replace(/\s*Change$/, "").trim()}`).sort();
  const key = `${run.journey}${run.route && run.route !== "chat" ? ` (${run.route})` : ""}`;
  byStory.set(key, [...(byStory.get(key) ?? []), { repeat: run.repeat, asked, held }]);
}
const repeatLines: string[] = [];
for (const [key, runs] of byStory) {
  const [first, ...rest] = runs.sort((a, b) => a.repeat - b.repeat);
  const differs = (a: string[], b: string[]) => [...a.filter((x) => !b.includes(x)).map((x) => `only in run ${first.repeat}: ${x}`), ...b.filter((x) => !a.includes(x)).map((x) => `only in the other run: ${x}`)];
  const problems = rest.flatMap((other) => [...differs(first.asked, other.asked).map((p) => `page 1, run ${other.repeat}: ${p}`), ...differs(first.held, other.held).map((p) => `page 2, run ${other.repeat}: ${p}`)]);
  repeatLines.push(`| ${cell(storyLabel(key.split(" ")[0]))}${key.includes("(") ? " " + key.slice(key.indexOf("(")) : ""} | ${runs.length} | ${first.asked.length} | ${first.held.length} | ${problems.length ? "FAIL" : "PASS"} | ${cell(problems.join("; ")).slice(0, 600)} |`);
  if (problems.length) {
    failed += 1;
    lines.push(`| ${storyLabel(key.split(" ")[0])} | - | (rule (r): ${runs.length} runs of the same story) | the same questions and facts every run | - | FAIL | ${cell(problems.join("; ")).slice(0, 500)} |`);
  }
}
if (byStory.size) {
  fs.writeFileSync(path.join(outDir, "table.md"), lines.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "same-story.md"), [
    "# Same story, same questions (rule (r))", "",
    "Each story run more than once: page 1's questions and page 2's \"What we have\" lines, compared across the runs.", "",
    "| Story | Runs | Questions | Facts held | Same every run | Differences |", "|---|---|---|---|---|---|",
    ...repeatLines,
  ].join("\n") + "\n");
}

// YES/NO FACTS FROM THE READING (owner, 2 Dec 2026: "kept only when its quote itself shows the answer ... show it
// rejected"): every yes/no fact each story's reading returned, its value and quote, and whether the checks kept it
// (readingStated.ts checkedStated, the page's own check, run again here on the same words).
const yesNoFacts = Object.entries(READ_FACTS).filter(([, { type }]) => type === "yes-no").map(([fact]) => fact);
const yesNoLines: string[] = [];
for (const file of files.filter((each) => /run-.+\.json$/.test(path.basename(each))).sort()) {
  const run = JSON.parse(fs.readFileSync(file, "utf8")) as { journey: string; route?: string; seen?: { reading?: { stated: { fact: string; value: string; quote: string }[]; missing: string[] } } };
  const journey = journeys.find((each) => each.id === run.journey);
  const reading = run.seen?.reading;
  if (!journey || !reading) continue;
  const tag = `${storyLabel(journey.id)}${run.route && run.route !== "chat" ? ` (${run.route})` : ""}`;
  const verdicts = checkedStated(reading.stated, journey.story);
  for (const entry of reading.stated.filter((each) => yesNoFacts.includes(each.fact))) {
    const kept = verdicts.kept.some((each) => each.fact === entry.fact && each.value === entry.value && each.quote === entry.quote.trim());
    const why = kept ? "" : verdicts.rejected.find((each) => each.fact === entry.fact)?.why ?? "rejected";
    yesNoLines.push(`| ${cell(tag)} | ${entry.fact} | ${cell(entry.value)} | ${cell(entry.quote)} | ${kept ? "kept" : `REJECTED: ${why} (asked on page 1)`} |`);
  }
  for (const fact of reading.missing.filter((each) => yesNoFacts.includes(each))) yesNoLines.push(`| ${cell(tag)} | ${fact} | (missing) | - | not read: asked on page 1 when it applies |`);
}
fs.writeFileSync(path.join(outDir, "yes-no.md"), [
  "# Yes/no facts from the reading", "",
  "Each yes/no fact a story's AI reading returned, with its quote, and whether the checks kept it: kept only when the quote's own words show the answer (readingStated.ts YES_NO_SHOWN). A rejected one is asked on page 1.", "",
  "| Story | Fact | Value | Quote | Kept? |", "|---|---|---|---|---|",
  ...(yesNoLines.length ? yesNoLines : ["| - | - | - | - | (no reading returned a yes/no fact) |"]),
].join("\n") + "\n");
// THE ASKED-TWICE COUNTER (site owner, Round 18, Job 4c): each story's asked-twice-<story>.json (small-claims-journeys.spec.ts, the
// recorder of harness/askOnce.ts over every page the story visits) holds the facts asked again after the person gave them. One number
// per story and a total; the total is the fourth counter, and every PR lowers it or leaves it the same.
type AskedTwiceRow = { story: string; count: number; seen: number; repeats: { fact: string; given: { screen: string; text: string }; asks: { screen: string; text: string }[] }[] };
const askedTwice: AskedTwiceRow[] = [];
for (const file of files.filter((each) => /asked-twice-.+\.json$/.test(path.basename(each)))) {
  const each = JSON.parse(fs.readFileSync(file, "utf8")) as { journey: string; route?: string; count: number; questionsSeen: number; repeats: AskedTwiceRow["repeats"] };
  askedTwice.push({ story: `${each.journey}${each.route && each.route !== "chat" ? `-${each.route}` : ""}`, count: each.count, seen: each.questionsSeen, repeats: each.repeats });
}
askedTwice.sort((a, b) => a.story.localeCompare(b.story, "en", { numeric: true }));
const askedTwiceTotal = askedTwice.reduce((sum, each) => sum + each.count, 0);
const askedTwiceLine = `ASKED TWICE: total ${askedTwiceTotal} in ${askedTwice.length} stories (${askedTwice.map((each) => `${each.story}:${each.count}`).join(" ")})`;
fs.writeFileSync(path.join(outDir, "asked-twice.md"), [
  "# Questions asked twice (the fourth counter)", "", askedTwiceLine, "",
  "| Story | Questions seen | Asked twice | Fact | Given at | Asked again at |", "|---|---|---|---|---|---|",
  ...askedTwice.flatMap((each) => each.repeats.length
    ? each.repeats.map((repeat) => `| ${cell(each.story)} | ${each.seen} | ${each.count} | ${cell(repeat.fact)} | ${cell(`${repeat.given.screen}: ${repeat.given.text}`).slice(0, 120)} | ${cell(repeat.asks.map((ask) => `${ask.screen}: ${ask.text}`).join(" ; ")).slice(0, 240)} |`)
    : [`| ${cell(each.story)} | ${each.seen} | 0 | - | - | - |`]),
].join("\n") + "\n");
// THE SAME WORDS ON EVERY PAGE (Q1, the memory job): each run-<story>.json's seen.factsSeen holds, per page, every element that says which
// fact it shows (data-fact) with its words. facts-across-pages.md lists, per story and fact, the distinct words and the pages they are on; a
// fact worded two ways in one story is a DISAGREEMENT. Only the facts named in FACTS_COMPARED are counted (side first; dates and step as their
// owners wire data-fact).
const FACTS_COMPARED = (process.env.FACTS_COMPARED || "side").split(",");
type FactsSeen = { step: string; screen: string; facts: { fact: string; text: string }[] }[];
const factRows: string[] = [];
let disagreements = 0;
for (const file of files.filter((each) => /run-.+.json$/.test(path.basename(each))).sort()) {
  const run = JSON.parse(fs.readFileSync(file, "utf8")) as { journey: string; seen?: { factsSeen?: FactsSeen } };
  for (const fact of FACTS_COMPARED) {
    const words = new Map<string, string[]>();
    for (const page of run.seen?.factsSeen ?? []) for (const item of page.facts) if (item.fact.trim() === fact) {
      // A line that holds several facts ("side step") is not compared: only elements that show this one fact.
      // The side's words as the one function writes them ("Bringing the case (plaintiff)") when the element holds them, else the element's own words.
      const same = fact === "side" ? /(?:Bringing|Responding to) the case \(\w+\)/.exec(item.text)?.[0] : undefined;
      const text = same ?? item.text.replace(/^(?:your side|your role|side)[ :]*/i, "").trim();
      words.set(text, [...(words.get(text) ?? []), page.step]);
    }
    if (!words.size) continue;
    const disagree = words.size > 1;
    if (disagree) disagreements += 1;
    factRows.push(`| ${cell(run.journey)} | ${fact} | ${disagree ? "DISAGREE" : "same"} | ${[...words].map(([text, steps]) => `"${cell(text).slice(0, 80)}" on ${steps.join(" ")}`).join("; ")} |`);
  }
}
fs.writeFileSync(path.join(outDir, "facts-across-pages.md"), ["# One fact, the same words on every page", "", `FACT DISAGREEMENTS: ${disagreements} (facts compared: ${FACTS_COMPARED.join(", ")})`, "", "| Story | Fact | Result | Words (and the pages they are on) |", "|---|---|---|---|", ...(factRows.length ? factRows : ["| - | - | - | (no page carried data-fact for the compared facts) |"])].join(String.fromCharCode(10)) + String.fromCharCode(10));
console.log(`FACT DISAGREEMENTS: ${disagreements} (${FACTS_COMPARED.join(", ")})`);
const summary = [`# Live run`, "", `- Preview: ${flag("--preview") || "(not given)"}`, `- Commit: ${flag("--commit") || "(not given)"}`, `- Written: ${new Date().toISOString()}`, `- Stories: ${new Set(saved.map((each) => each.journey)).size} of ${journeys.length}; runs saved: ${saved.length} of ${expectedRuns(journeys, "v2").length}`, `- Pages: ${pages}; pages failing: ${failed}`, `- ${askedTwiceLine}`, "", "One row per story and page: [table.md](table.md). Screenshots beside it, one folder per story."].join("\n");
fs.writeFileSync(path.join(outDir, "summary.md"), summary + "\n");
console.log(`${pages} pages, ${failed} failing (stories ${new Set(saved.map((each) => each.journey)).size} of ${journeys.length})`);
console.log(askedTwiceLine);
