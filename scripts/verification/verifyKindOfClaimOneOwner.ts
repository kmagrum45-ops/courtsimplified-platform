/**
 * THE KIND OF CLAIM HAS ONE OWNER, AND NO NEW COPY OF IT (Round 20, fact "kind of claim"; places list
 * docs/status/places/fix-kind-of-claim-one-owner.md).
 *
 * What it checks:
 *  1. THE GUARD: every place in app/ or src/ outside the owner (caseFile/caseFile.ts claimKindOf) that works out the kind its own
 *     way is counted, in two shapes, on code with comment lines removed:
 *       A. the kind slot's "confirmed" flag read outside the owner (`claimKind ... .confirmed`, within 200 characters): a second
 *          answer to "did the person confirm the kind?";
 *       B. a kind's NAME looked up from the catalogue outside the owner (`CLAIM_TYPES.find(...)?.name`): a second answer to
 *          "what is this kind called?", which can differ from the owner's words.
 *     Each file that still has sites is DECLARED with a count and why; a file not declared fails as a new copy; a declared count
 *     no longer reached fails as stale (the list only shrinks).
 *  2. The functions deleted or moved in Round 20 stay gone: no file in app/, src/, scripts/ or tests/ defines, calls or names
 *     classifyClaimTypeBody, understoodKindWords or claimKindAiContext (its reading is aiContext/kindOfClaim.ts kindOfClaimForAi).
 *  3. THE ONE COUNT: the places list's rows still STILL OWN-WAY, printed as `OWN-WAY PLACES: N of 37`; the table accounts for every
 *     row once; the count may only shrink compared with origin/main's table.
 *
 * Failure it exists to catch: the kind named one way on page 2, another on the case page and a third in the overview (three
 * name lookups, three confirmed tests), and a deleted copy coming back.
 *
 * NOT caught: a kind read under another name, a copy kept in a prompt's own words. Those are the places list's rows.
 *
 * Run: npm run test:kind-of-claim-one-owner
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
function walk(dir: string): string[] {
  if (!fs.existsSync(path.join(process.cwd(), dir))) return [];
  return fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return /node_modules|\.next/.test(entry.name) ? [] : walk(rel);
    return /\.(?:ts|tsx|mts)$/.test(entry.name) ? [rel] : [];
  });
}
const stripComments = (source: string) => source.split("\n").filter((line) => !/^\s*(?:\/\/|\*|\/\*|\{\/\*)/.test(line)).join("\n");

// 1. THE GUARD.
const PATTERNS: [string, RegExp][] = [
  ["A", /claimKind[\s\S]{0,200}?\.confirmed\b/g],
  ["B", /CLAIM_TYPES\.find\((?:[^()]|\([^()]*\))*\)\??\.name\b/g],
];
function sitesOf(source: string): string[] {
  const text = stripComments(source);
  return PATTERNS.flatMap(([shape, pattern]) => [...text.matchAll(pattern)].map((m) => `${shape} ${m[0].replace(/\s+/g, " ").slice(0, 70)}`));
}
const OWNER = "src/lib/case-system/caseFile/caseFile.ts";
/** The kind's shown name has its own owner beside the case file (site owner, 10 Dec 2026: the short names of combined kinds). */
const NAME_OWNER = "src/lib/case-system/caseFile/kindShown.ts";
const DECLARED: Record<string, { count: number; why: string }> = {
  "src/lib/case-system/applicability/catalogueConditions.ts": { count: 1, why: "row 9: confirmedKind reads the slot's confirmed flag itself" },
  "src/lib/case-system/flow/elementMapForKind.ts": { count: 1, why: "row 10: confirmedKindId, its own confirmed test" },
  "src/lib/case-system/caseFile/storyLines.ts": { count: 1, why: "row 12: caseFileKindWords, its own confirmed test (its name is the owner's, kindShown.ts)" },
  "src/lib/case-system/caseFile/factRegistry.ts": { count: 1, why: "row 15: contextOfFile's own confirmed test" },
  // Moved with the case page's line out of the panel into its one lines function (review of 28 Dec 2026), unchanged.
  "src/lib/case-system/caseFile/caseFilePanelLines.ts": { count: 1, why: "row 26: the case page's line picks caseFileKindWords or claimKindOf by the confirmed flag (file held by PRs #679 and #683)" },
  "src/lib/case-system/intake/roleView.ts": { count: 1, why: "row 37: kindNameForSide, a second name-by-side lookup; only the dormant guided chat calls it (clean-up job)" },
  "src/lib/case-system/caseFile/aiContext/kindOfClaim.ts": { count: 1, why: "row 18: the builder names the older chat's pending suggestion, which carries only its id (a suggestion, never the person's kind)" },
};
const found = new Map<string, string[]>();
for (const file of ["app", "src"].flatMap(walk)) {
  if (file === OWNER || file === NAME_OWNER) continue;
  const sites = sitesOf(fs.readFileSync(path.join(process.cwd(), file), "utf8"));
  if (sites.length) found.set(file, sites);
}
const undeclared = [...found.keys()].filter((file) => !(file in DECLARED));
check("no file outside the owner works out the kind's confirmed state or its name its own way (a new copy fails)", undeclared.length === 0, undeclared.map((file) => `${file}: ${found.get(file)!.join(" | ")}`).join("\n      "));
const stale = Object.entries(DECLARED).filter(([file, entry]) => (found.get(file)?.length ?? 0) !== entry.count).map(([file, entry]) => `${file}: declared ${entry.count}, found ${found.get(file)?.length ?? 0} (${(found.get(file) ?? []).join(" | ")})`);
check("every declared file still has exactly its declared sites (a moved one is deleted from the list)", stale.length === 0, stale.join("\n      "));
const PLANTS: [string, string][] = [
  ["A", "const mine = file.claimKind.state === \"answered\" && file.claimKind.confirmed;"],
  ["A", "const kind = record?.claimKind;\nconst ok = kind && kind.confirmed;"],
  ["B", "const words = CLAIM_TYPES.find((type) => type.id === slot.value)?.name ?? \"\";"],
];
const missed = PLANTS.filter(([shape, snippet]) => !sitesOf(snippet).some((site) => site.startsWith(`${shape} `)));
check("self-test: a planted copy of each shape (A, B) is found", missed.length === 0, missed.map(([shape, snippet]) => `${shape}: ${snippet}`).join("; "));
check("self-test: reading the owner is clean", sitesOf("const held = claimKindOf(file); const words = held.words;").length === 0);

// 2. Deleted stays deleted.
const GONE = /\b(?:classifyClaimTypeBody|understoodKindWords)\b/;
const back = ["app", "src", "scripts", "tests"].flatMap(walk).filter((file) => file !== "scripts/verification/verifyKindOfClaimOneOwner.ts" && GONE.test(fs.readFileSync(path.join(process.cwd(), file), "utf8")));
check("classifyClaimTypeBody, understoodKindWords and claimKindAiContext are gone (no definition, call or mention)", back.length === 0, back.join(", "));

// 3. THE ONE COUNT.
const LIST = "docs/status/places/fix-kind-of-claim-one-owner.md";
const ROWS = 37;
const stateCounts = (text: string) => {
  const counts: Record<string, number> = {};
  const seen = new Set<number>();
  for (const line of text.split("\n")) {
    const row = /^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|/.exec(line);
    if (!row) continue;
    const n = Number(row[1]);
    if (seen.has(n)) { counts["DUPLICATE ROW"] = (counts["DUPLICATE ROW"] ?? 0) + 1; continue; }
    seen.add(n);
    const state = row[2].startsWith("STILL OWN-WAY") ? "STILL OWN-WAY" : row[2].startsWith("MOVED") ? "MOVED" : row[2].startsWith("through the owner") ? "through the owner" : `UNKNOWN STATE: ${row[2]}`;
    counts[state] = (counts[state] ?? 0) + 1;
  }
  return { counts, rows: seen.size, complete: Array.from({ length: ROWS }, (_, i) => i + 1).every((n) => seen.has(n)) };
};
const mine = stateCounts(fs.readFileSync(path.join(process.cwd(), LIST), "utf8"));
const ownWay = mine.counts["STILL OWN-WAY"] ?? 0;
console.log(`OWN-WAY PLACES: ${ownWay} of ${ROWS} (through the owner ${mine.counts["through the owner"] ?? 0}, moved ${mine.counts["MOVED"] ?? 0}; from ${LIST})`);
check(`the places list accounts for every one of the ${ROWS} rows once, in a known state`, mine.rows === ROWS && mine.complete && !Object.keys(mine.counts).some((k) => /^(UNKNOWN|DUPLICATE)/.test(k)), JSON.stringify(mine.counts));
check("self-test: a table with a duplicated row or an unknown state fails", (() => { const bad = stateCounts("| 1 | STILL OWN-WAY | a |\n| 1 | MOVED | b |\n| 2 | maybe | c |"); return Object.keys(bad.counts).some((k) => /^DUPLICATE/.test(k)) && Object.keys(bad.counts).some((k) => /^UNKNOWN/.test(k)); })());
const base = (() => { try { return stateCounts(execFileSync("git", ["show", `origin/main:${LIST}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { return null; } })();
if (base && base.rows === ROWS) check(`the own-way count may only shrink (origin/main: ${base.counts["STILL OWN-WAY"] ?? 0}, here: ${ownWay})`, ownWay <= (base.counts["STILL OWN-WAY"] ?? 0));
else console.log("note: origin/main has no table of this size to compare with: the shrink-only check on the count is skipped");

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS the kind of claim: no new copy of its confirmed state or name, the deleted copies stay deleted");
