/**
 * RULE 0: ONE PLACE DECIDES, READS, LABELS AND WRITES EACH FACT; NOTHING OLD SITS BESIDE THE NEW (site owner, 19 Nov 2026).
 *
 * "When the new way of deciding a question, reading a fact, labelling a source or writing an answer is in, the old one is
 * deleted in the same change. No fallback, no second copy." The sweep of 19 Nov 2026 (the PR's report, part 1) found the
 * places below. This suite finds them again on every run, in app/ and src/, and compares them with oneDeciderAllowed.json:
 *
 *   decider        an exported function that decides whether a question is asked (named like mayAsk, askOf, toAsk,
 *                  pendingFields, alreadyAsked, detailsToAsk ...);
 *   story-reader   an exported function whose first parameter is the story (export function name(story ...));
 *   source-label   a label that says where a value came from ("From your story", "(from your story)", "from your
 *                  answer", "From what you told us", "Suggested from your story"), counted per file;
 *   question-text  a fixed question's words (the Small Claims question bank, the Civil and Family fields) written in a
 *                  file other than the one that owns them;
 *   source-read    a direct read of a story source, counted per file: a call of the rules' reader (statedInStory) or the
 *                  reading's gate (checkedStated), or a read of the reading's kept facts (.readStated). The site owner,
 *                  8 Dec 2026 (B0 answer 1): one owner per fact decides which source applies (flow/storyStated.ts
 *                  storyReadOf: the reading first, the rules second); no page reads either source directly. A kind the
 *                  base list never had is seeded by the change that starts finding it, then may only shrink.
 *   (writers: test:one-writer, the same rule for save points, with its own list that only shrinks.)
 *
 * Each entry says what it is: "one" (the one place for its facts), "part" (a piece of the one place, called only by it),
 * "rule" (not a fact reader: a code rule fixed by law, run before the AI, CLAUDE.md s. 2a), "text" (works on text, reads
 * no fact), or "second" (a second copy: it names the one place it must move to, and why it has not moved yet).
 *
 * It FAILS when: something is found that is not on the list (a NEW decider, reader, label or copied question: put it in
 * the one place instead); an entry is not found as often as it says (it moved or was deleted: lower or delete the entry);
 * the list allows anything origin/main's list does not (it may only shrink); an entry is malformed (a "second" with no
 * one place or no reason); a second copy names a place that does not exist ("<file>" or "<file> <export>", checked on
 * disk); a "part" that names its only callers (calledBy) is called anywhere else (10 Dec 2026). Every run prints the second
 * copies left against the sweep's 59. Planted self-tests show each failure is caught.
 *
 * What it misses (say so): a decider or reader not named or shaped as above (e.g. narrativePrefill.ts reads several
 * facts from an object, not a `story` parameter); a label built from pieces. Each miss found becomes a pattern here.
 *
 * WHAT FAILURE THIS CATCHES: a second place that decides, reads, labels or words a fact, added beside the one place.
 *
 * Run: npm run test:one-decider
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import { civilGuidedFields, familyGuidedFields } from "../../app/builder/_components/guidedFields";

export type Kind = "decider" | "story-reader" | "source-label" | "question-text" | "source-read";
const KINDS: Kind[] = ["decider", "story-reader", "source-label", "question-text", "source-read"];
export type Status = "one" | "part" | "rule" | "text" | "second";
export type Entry = { kind: Kind; file: string; name: string; count: number; status: Status; facts?: string; moveTo?: string; why?: string; /** A part's only callers (strayCallers). */ calledBy?: string[] };
type Found = { kind: Kind; file: string; name: string; count: number };

const ROOT = path.resolve(__dirname, "../..");
export const LIST_PATH = "scripts/verification/oneDeciderAllowed.json";

/** A file's code without its comments (a name in a comment is not a decider). */
const codeOf = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const DECIDER = /export (?:function|const) (may\w*Ask\w*|mayShow\w*|\w*ToAsk|askable|askOf|mayAsk|heldState|alreadyAsked|notAsked|nextQuestion|pendingFields|isQuestionAlreadyAnswered|without\w*(?:Answered|Asked)|detailStatus|detailsToAsk|homeAsks|selectNextTriageQuestion|questionStatus|factStatus|chatMayAsk)\b/g;
const READER = /export function (\w+)\(\s*story\b/g;
const LABEL = /From your story|\(from your story\)|from your story:|from your answer|From what you told us|[Ss]uggested from your story/g;
/**
 * A direct read of a story source (site owner, 8 Dec 2026, B0 answer 1: "one owner per fact decides which source applies,
 * reading first, rules second; no page reads either source directly"): a call of the rules' reader (statedInStory), of the
 * reading's gate (checkedStated), or a read of the reading's kept facts (.readStated). Their definitions are not reads.
 */
const SOURCE_READ = /(?<!function )\b(?:statedInStory|checkedStated)\(|\.readStated\b/g;

function sourceFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(path.join(ROOT, dir))) {
      const rel = `${dir}/${name}`;
      if (statSync(path.join(ROOT, rel)).isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(name)) out.push(rel);
    }
  };
  walk("app");
  walk("src");
  return out.sort();
}

/** The fixed question words and the file that owns each (the question bank; the Civil and Family fields). */
function fixedWords(): { text: string; id: string; owner: string }[] {
  const bank = QUESTION_BANK.map((item) => ({ text: item.text, id: item.id, owner: "src/lib/case-system/intake/questionBank.ts" }));
  const fields = [...civilGuidedFields({ issues: [], documents: [] }).map((field) => ({ text: field.question, id: `civil:${field.key}` })), ...familyGuidedFields({ issues: [], filed: [] }).map((field) => ({ text: field.question, id: `family:${field.key}` }))]
    .map((item) => ({ ...item, owner: "app/builder/_components/guidedFields.ts" }));
  return [...bank, ...fields].filter((item) => item.text.length >= 20);
}

export function scan(files: Record<string, string>): Found[] {
  const found: Found[] = [];
  const words = fixedWords();
  for (const [file, text] of Object.entries(files)) {
    const code = codeOf(text);
    for (const match of code.matchAll(DECIDER)) found.push({ kind: "decider", file, name: match[1], count: 1 });
    for (const match of code.matchAll(READER)) found.push({ kind: "story-reader", file, name: match[1], count: 1 });
    const labels = (code.match(LABEL) ?? []).length;
    if (labels) found.push({ kind: "source-label", file, name: "label", count: labels });
    const reads = (code.match(SOURCE_READ) ?? []).length;
    if (reads) found.push({ kind: "source-read", file, name: "source", count: reads });
    for (const word of words) if (file !== word.owner && text.includes(word.text)) found.push({ kind: "question-text", file, name: word.id, count: 1 });
  }
  // One entry per (kind, file, name), counted.
  const merged = new Map<string, Found>();
  for (const item of found) {
    const key = keyOf(item);
    const held = merged.get(key);
    merged.set(key, held ? { ...held, count: held.count + item.count } : item);
  }
  return [...merged.values()];
}

export const keyOf = (item: { kind: string; file: string; name: string }) => `${item.kind} ${item.file} ${item.name}`;

/**
 * A second copy names the one place it moves to as "<file>" or "<file> <exported name>", and that place exists: the file
 * is in app/ or src/, and the name is exported from it (site owner, 20 Nov 2026: CI fails when an entry names a target that
 * does not exist). A target "not built yet" is not a place; name the file and export that will hold it.
 */
/**
 * The files that call a "part" by name other than its own file and the one place it says calls it (`calledBy`). A part is
 * "a piece of the one place, called only by it": a page calling it directly is a second reader again (site owner, 10 Dec
 * 2026: storyHintsForDates, called only by storyStated.ts storyDatesOf). Comments are not calls.
 */
export function strayCallers(entry: Entry, files: Record<string, string>): string[] {
  if (entry.status !== "part" || !entry.calledBy?.length) return [];
  const call = new RegExp(`\\b${entry.name}\\s*\\(`);
  return Object.entries(files).filter(([file, text]) => file !== entry.file && !entry.calledBy!.includes(file) && call.test(codeOf(text))).map(([file]) => file);
}

export function targetMissing(entry: Entry, files: Record<string, string>): string | null {
  if (entry.status !== "second") return null;
  const parts = /^(\S+\.tsx?)(?: (\w+))?$/.exec(entry.moveTo ?? "");
  if (!parts) return `"${entry.moveTo}" is not "<file>" or "<file> <exported name>"`;
  const code = files[parts[1]];
  if (code === undefined) return `${parts[1]} does not exist`;
  if (parts[2] && !new RegExp(`export (?:async )?(?:function|const|type|interface|class) ${parts[2]}\\b`).test(code)) return `${parts[1]} exports no ${parts[2]}`;
  return null;
}

/** The second copies the sweep of 19 Nov 2026 found; every report prints "59 -> N" against it (site owner, 20 Nov 2026). */
export const SWEEP_SECONDS = 59;

/**
 * THE ONE HOME of a kind of second copy, made once (site owner, 23 Nov 2026: "Make the one home now"). The one entry the
 * list may gain: of a kind with no one place yet, its single "one" entry, count 1, in the very file the kind's second
 * copies already name as where they move to (their moveTo). A second home, a home in any other file, or a "second" entry
 * is still growth.
 */
export function isTheOneHome(entry: Entry, list: Entry[], base: Entry[]): boolean {
  // The labels moved into the home leave their second copies (whose counts drop); the kind's whole count may rise by the
  // one new label the owner authorized, never more (23 Nov 2026: "the list may only shrink from here").
  const total = (entries: Entry[]) => entries.filter((item) => item.kind === entry.kind).reduce((sum, item) => sum + item.count, 0);
  if (entry.status !== "one" || entry.count < 1 || total(list) > total(base) + 1 || base.some((item) => keyOf(item) === keyOf(entry))) return false;
  if (base.some((item) => item.kind === entry.kind && item.status === "one")) return false;
  if (list.filter((item) => item.kind === entry.kind && item.status === "one").length !== 1) return false;
  return base.some((item) => item.kind === entry.kind && item.status === "second" && (item.moveTo ?? "").split(" ")[0] === entry.file);
}

export function judge(found: Found[], list: Entry[], base: Entry[]) {
  const listed = new Map(list.map((entry) => [keyOf(entry), entry]));
  const baseOf = new Map(base.map((entry) => [keyOf(entry), entry]));
  const unlisted = found.filter((item) => (listed.get(keyOf(item))?.count ?? 0) < item.count);
  const stale = list.filter((entry) => (found.find((item) => keyOf(item) === keyOf(entry))?.count ?? 0) < entry.count);
  // An entry whose key is new is growth unless its file has no more of that kind than before: two readers merged into one (or one
  // renamed) in the same file is a shrink, not an addition (6 Dec 2026, the three readers of side became one).
  const fileKindTotal = (entries: Entry[], entry: Entry) => entries.filter((item) => item.kind === entry.kind && item.file === entry.file).reduce((sum, item) => sum + item.count, 0);
  const mergedWithinFile = (entry: Entry) => !baseOf.has(keyOf(entry)) && fileKindTotal(list, entry) <= fileKindTotal(base, entry);
  // A kind the base never listed is seeded by the change that starts finding it (8 Dec 2026, "source-read"): its entries
  // record what the code already holds (the "nothing new" check above holds them to the scan), so they are not growth. Once
  // the base lists the kind, it may only shrink like every other.
  const seededKind = (entry: Entry) => !base.some((item) => item.kind === entry.kind);
  const grown = list.filter((entry) => !seededKind(entry) && !isTheOneHome(entry, list, base) && !mergedWithinFile(entry) && (entry.count > (baseOf.get(keyOf(entry))?.count ?? 0) || (entry.status === "second" && baseOf.get(keyOf(entry))?.status !== "second" && baseOf.has(keyOf(entry)))));
  const malformed = list.filter((entry) => entry.status === "second" ? !entry.moveTo || !entry.why || entry.why.trim().length < 40 : false);
  const seen = new Set<string>();
  const duplicates = list.filter((entry) => { const key = keyOf(entry); if (seen.has(key)) return true; seen.add(key); return false; });
  return { unlisted, stale, grown, malformed, duplicates };
}

function baseList(list: Entry[]): { base: Entry[]; from: string } {
  try {
    const text = execFileSync("git", ["show", `origin/main:${LIST_PATH}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return { base: JSON.parse(text) as Entry[], from: `origin/main:${LIST_PATH}` };
  } catch {
    // Not on main yet: this change seeds it, so the list is its own base until it merges.
    return { base: list, from: `${LIST_PATH} (seeded in this change; not on origin/main yet)` };
  }
}

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

function main() {
  const files = Object.fromEntries(sourceFiles().map((file) => [file, readFileSync(path.join(ROOT, file), "utf8")]));
  const list = JSON.parse(readFileSync(path.join(ROOT, LIST_PATH), "utf8")) as Entry[];
  const found = scan(files);
  const { base, from } = baseList(list);
  const verdict = judge(found, list, base);
  const seconds = list.filter((entry) => entry.status === "second");
  console.log(`One decider: ${found.length} found (${KINDS.map((kind) => `${kind} ${found.filter((item) => item.kind === kind).length}`).join(", ")}); ${list.length} listed, ${seconds.length} of them second copies still to move; compared with ${from}.`);
  check("nothing new decides, reads, labels or words a fact beside the one place", verdict.unlisted.length === 0, verdict.unlisted.map((item) => `${keyOf(item)} (x${item.count}): move it into the one place instead`).join("\n      "));
  check("every entry is still found as often as it says (delete or lower a moved one)", verdict.stale.length === 0, verdict.stale.map((entry) => `${keyOf(entry)} lists ${entry.count}`).join("\n      "));
  check(`the list allows nothing ${from} does not: it may only shrink`, verdict.grown.length === 0, verdict.grown.map(keyOf).join("\n      "));
  const missing = list.flatMap((entry) => { const why = targetMissing(entry, files); return why ? [`${keyOf(entry)}: ${why}`] : []; });
  check("every second copy moves to a place that exists (its file, and the export it names)", missing.length === 0, missing.join("\n      "));
  const split = KINDS.map((kind) => `${kind} ${seconds.filter((entry) => entry.kind === kind).length}`).join(", ");
  console.log(`Second copies: ${SWEEP_SECONDS} -> ${seconds.length} (${split}).`);
  check("every second copy names the one place it moves to and why it has not moved yet; no entry twice", verdict.malformed.length === 0 && verdict.duplicates.length === 0, [...verdict.malformed, ...verdict.duplicates].map(keyOf).join("\n      "));
  const strays = list.flatMap((entry) => strayCallers(entry, files).map((file) => `${keyOf(entry)} is called in ${file}, not only by ${entry.calledBy!.join(", ")}`));
  check("a part is called only by the one place it names (no page reads it directly)", strays.length === 0, strays.join("\n      "));
  {
    const part: Entry = { kind: "story-reader", file: "src/__planted__/part.ts", name: "plantedDates", count: 1, status: "part", calledBy: ["src/__planted__/owner.ts"] };
    const planted = { "src/__planted__/part.ts": "export function plantedDates(story: string) { return {}; }", "src/__planted__/owner.ts": "plantedDates(story);", "app/__planted__/Page.tsx": "// plantedDates(story) in a comment\nconst x = 1;" };
    check("self-test: a part called only by its owner passes; a page calling it directly fails (a comment is not a call)",
      strayCallers(part, planted).length === 0 && strayCallers(part, { ...planted, "app/__planted__/Page.tsx": "const hints = plantedDates(story);" }).join() === "app/__planted__/Page.tsx");
  }

  // Planted: each kind of new second place is caught, and a grown list fails.
  const planted = scan({ "app/__planted__/Second.tsx": [
    "export function mayAskAgain(file: unknown) { return true; }",
    "export function amountAgainFromStory(story: string) { return story; }",
    "const note = `From your story: ${quote}`;",
    `const q = ${JSON.stringify(QUESTION_BANK.find((item) => item.text.length >= 20)!.text)};`,
    "// export function mayAskInAComment(file) is a comment",
    "const read = quotesOf(statedInStory(story)).amount; const kept = file.readStated?.amount;",
    "// statedInStory(story) in a comment is not a read",
  ].join("\n") });
  check("self-test: a planted decider, story reader, label, copied question and direct source read are each found (the comment is not)", KINDS.every((kind) => planted.some((item) => item.kind === kind)) && planted.length === 5 && planted.find((item) => item.kind === "source-read")?.count === 2, JSON.stringify(planted));
  check("self-test: the planted ones fail as new", judge([...found, ...planted], list, base).unlisted.length === 5);
  // A kind the base never listed is seeded, not growth; once listed, a new entry of it is growth (8 Dec 2026).
  {
    const seeded: Entry = { kind: "source-read", file: "app/__planted__/Read.tsx", name: "source", count: 1, status: "second", moveTo: "src/lib/case-system/flow/storyStated.ts storyReadOf", why: "a planted direct read, seeded with its kind's first list" };
    const more: Entry = { ...seeded, file: "app/__planted__/More.tsx" };
    check("self-test: a kind the base never listed is seeded by its first entries, not growth", judge([], [seeded], []).grown.length === 0);
    check("self-test: once the base lists the kind, a new entry of it is growth", judge([], [seeded, more], [seeded]).grown.length === 1);
  }
  const added: Entry = { kind: "decider", file: "app/__planted__/Second.tsx", name: "mayAskAgain", count: 1, status: "second", moveTo: "factStatus.ts", why: "a planted entry, added to the list to allow a new second decider" };
  check("self-test: adding an entry to the list fails as growth", judge([...found, ...planted], [...list, added], list).grown.length === 1);
  // The one home, made once (23 Nov 2026): only the single "one" entry, in the file the kind's second copies move to.
  {
    const second: Entry = { kind: "source-label", file: "app/__planted__/A.tsx", name: "label", count: 1, status: "second", moveTo: "src/__planted__/home.ts Label", why: "a planted second copy of a label, waiting to move to its one home" };
    const home: Entry = { kind: "source-label", file: "src/__planted__/home.ts", name: "label", count: 1, status: "one" };
    const elsewhere: Entry = { ...home, file: "src/__planted__/other.ts" };
    check("self-test: the one home of a kind with none yet, in the file its second copies move to, is not growth", judge([], [second, home], [second]).grown.length === 0);
    check("self-test: a home in any other file is growth", judge([], [second, elsewhere], [second]).grown.length === 1);
    check("self-test: a second home of the same kind is growth", judge([], [second, home, elsewhere], [second]).grown.length === 2);
    check("self-test: a new home once one exists is growth", judge([], [second, home, elsewhere], [second, home]).grown.length === 1);
    check("self-test: a home that adds more than the one new label is growth", judge([], [second, { ...home, count: 2 }], [second]).grown.length === 1);
    check("self-test: labels moved into the home (their second copy gone) with the one new label are not growth", judge([], [{ ...home, count: 2 }], [second]).grown.length === 0);
  }
  check("self-test: a second copy whose target does not exist fails (no file, no such export, not a place); a real one passes",
    targetMissing({ ...added, moveTo: "src/lib/case-system/caseFile/notThere.ts" }, files) !== null
      && targetMissing({ ...added, moveTo: "src/lib/case-system/caseFile/factStatus.ts noSuchExport" }, files) !== null
      && targetMissing({ ...added, moveTo: "one place (not built yet)" }, files) !== null
      && targetMissing({ ...added, moveTo: "src/lib/case-system/caseFile/factStatus.ts factStatus" }, files) === null);
  check("self-test: a second copy with no reason fails as malformed", judge(found, [...list, { ...added, why: "" }], [...list, { ...added, why: "" }]).malformed.length === 1);

  if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
  console.log("\nAll one-decider checks passed.");
}

if (process.argv[1] && /verifyOneDecider/.test(process.argv[1])) main();
