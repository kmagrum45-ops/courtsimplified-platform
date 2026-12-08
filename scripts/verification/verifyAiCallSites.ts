/**
 * THE AI COUNTERS (owner's memory job, 5 Dec 2026, M1.3): how many AI call sites still take their case facts from somewhere other
 * than the one builder, and how many are not inside `withNameLabelsFor`. Both may only shrink, and both read the real count on
 * today's main (the known-bad build).
 *
 * What it counts (a GUARD of structure, not a pass of the site):
 *   notOnBuilder   AI call sites (`chat.completions.create|parse`, `responses.create|parse`, `embeddings.create` in app/ and src/,
 *                  outside openaiClient.ts) in a file that does not import a VALUE from caseFile/aiCaseContext and is not on the
 *                  explicit exemption list (aiCallSitesExempt.json, each with its reason). Never silently left out.
 *   notLabelled    AI call sites reachable from an app/api route whose export is not wrapped by withConfirmedGuidance,
 *                  withRequestNames or withNameLabelsFor (the one model client labels names for every call made inside
 *                  withNameLabelsFor). Exemptions do NOT apply here: it counts all call sites.
 *   unreachable    AI call sites no route reaches (dead or script-only code: nothing can have put it inside withNameLabelsFor).
 *   bypass         any use of OpenAI outside the one client (`new OpenAI(`, `from "openai"`, api.openai.com): must be 0.
 *
 * Failure it exists to catch: 5 Dec 2026, the memory map found 20 of 21 call sites build their own context, 10 of 17 routes take
 * the facts the browser sends, and one route (`law/explain`) outside the name wrapper; nothing stopped a 22nd site being added the
 * same way. The ceiling (aiCallSitesCeiling.json) may not rise, is compared with origin/main's copy, and a count below it fails until
 * the ceiling is lowered, so the file only says true things. Every run plants a new site, an unwrapped route and a bypass in memory and
 * shows each is caught.
 *
 * Patterns can miss a dynamic call or a helper that hides the client: the separate reviewer agent (M1.4) is given only the call-site
 * list, this counter and the code, and reports what it misses; its report is kept in docs/status/.
 *
 * Run: npm run test:ai-call-sites
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const CEILING_PATH = "scripts/verification/aiCallSitesCeiling.json";
const EXEMPT_PATH = "scripts/verification/aiCallSitesExempt.json";
const CLIENT = "src/lib/case-system/openaiClient.ts";

export type Counts = { notOnBuilder: number; notLabelled: number; unreachable: number; bypass: number };
export type Site = { file: string; kind: string; line: number };
type Exempt = { file: string; kind: string; reason: string };

/** Comments blanked, newlines kept, so line numbers stay true. */
export function blankComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`])\/\/[^\n]*/g, (match, lead: string) => lead + " ".repeat(match.length - lead.length));
}

const CALL = /\.(chat\.completions\.(?:create|parse)|responses\.(?:create|parse|stream)|embeddings\.create)\s*\(/g;
const BYPASS = /new\s+OpenAI\s*\(|from\s+["']openai["']|api\.openai\.com/;
// The one builder (caseFile/aiContext/: caseContextForAi, and savedCaseContextForAi for a saved row; rule R5, 7 Dec 2026), or the older
// kind-of-claim builder it reads (caseFile/aiCaseContext). Importing one fact module alone is not the builder.
const BUILDER_VALUE_IMPORT = /import\s+(?!type\b)\{[^}]*\}\s+from\s+["'][^"']*caseFile\/(?:aiCaseContext|aiContext(?:\/(?:index|savedCase))?)["']/;
const IMPORT = /(?:from\s+|import\s*\(\s*)["']([^"']+)["']/g;
const WRAPPED = /export\s+const\s+(?:POST|GET|PUT|PATCH|DELETE)\s*=\s*(?:withConfirmedGuidance|withRequestNames)\s*\(|withNameLabelsFor\s*\(/;

function resolveImport(from: string, spec: string, known: Set<string>): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = spec.slice(2);
  else if (spec.startsWith(".")) base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
  else return null;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`]) if (known.has(candidate)) return candidate;
  return null;
}

/** Counts over a set of files (path -> text); the real run feeds it app/ and src/, the self-tests plant files in it. */
export function count(files: Record<string, string>, exempt: Exempt[]): { counts: Counts; sites: Site[]; notOnBuilder: Site[]; notLabelled: string[]; unreachable: string[]; bypass: string[] } {
  const code = Object.fromEntries(Object.entries(files).map(([file, text]) => [file, blankComments(text)]));
  const known = new Set(Object.keys(code));
  const sites: Site[] = [];
  const bypass: string[] = [];
  for (const [file, text] of Object.entries(code)) {
    if (file === CLIENT) continue;
    if (BYPASS.test(text)) bypass.push(file);
    for (const match of text.matchAll(CALL)) sites.push({ file, kind: match[1], line: text.slice(0, match.index).split("\n").length });
  }
  const isExempt = (site: Site) => exempt.some((entry) => entry.file === site.file && entry.kind === site.kind);
  const notOnBuilder = sites.filter((site) => !isExempt(site) && !BUILDER_VALUE_IMPORT.test(code[site.file]));

  const edges: Record<string, string[]> = {};
  for (const [file, text] of Object.entries(code)) edges[file] = [...text.matchAll(IMPORT)].map((m) => resolveImport(file, m[1], known)).filter((x): x is string => Boolean(x));
  const routes = Object.keys(code).filter((file) => /^app\/api\/.*\/route\.ts$/.test(file));
  const reachedBy = new Map<string, string[]>(); // call-site file -> routes reaching it
  const siteFiles = new Set(sites.map((site) => site.file));
  for (const route of routes) {
    const seen = new Set([route]);
    const stack = [route];
    while (stack.length) for (const next of edges[stack.pop() as string] ?? []) if (!seen.has(next)) { seen.add(next); stack.push(next); }
    for (const file of seen) if (siteFiles.has(file)) reachedBy.set(file, [...(reachedBy.get(file) ?? []), route]);
  }
  const notLabelled: string[] = [];
  const unreachable: string[] = [];
  for (const site of sites) {
    const reaching = reachedBy.get(site.file) ?? [];
    if (!reaching.length) unreachable.push(`${site.file}:${site.line}`);
    else if (reaching.some((route) => !WRAPPED.test(code[route]))) notLabelled.push(`${site.file}:${site.line} via ${reaching.filter((route) => !WRAPPED.test(code[route])).join(", ")}`);
  }
  return { counts: { notOnBuilder: notOnBuilder.length, notLabelled: notLabelled.length, unreachable: unreachable.length, bypass: bypass.length }, sites, notOnBuilder, notLabelled, unreachable, bypass };
}

function walk(dir: string, out: string[] = []): string[] {
  const abs = path.join(ROOT, dir);
  if (!existsSync(abs)) return out;
  for (const name of readdirSync(abs)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const rel = path.posix.join(dir, name);
    if (statSync(path.join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(rel);
  }
  return out;
}

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

// Self-tests: each plants a fault in memory and shows the counter sees it.
{
  const route = (wrapped: boolean) => `import { x } from "../../../src/lib/a";\nexport const POST = ${wrapped ? "withRequestNames(" : "("}async () => x());\n`;
  const site = `import { createOpenAIClient } from "../openaiClient";\nexport async function x() { const client = createOpenAIClient(); return client.chat.completions.create({}); }\n`;
  const base = { "app/api/t/route.ts": route(true), "src/lib/a.ts": site };
  const a = count(base, []);
  check("self-test: a planted call site with no builder import counts as not on the builder", a.counts.notOnBuilder === 1);
  const b = count({ ...base, "src/lib/a.ts": `import { researchContextLines } from "./caseFile/aiCaseContext";\n${site}` }, []);
  check("self-test: a value import from aiCaseContext puts the site on the builder", b.counts.notOnBuilder === 0);
  const c = count({ ...base, "src/lib/a.ts": `import type { ResearchCaseContext } from "./caseFile/aiCaseContext";\n${site}` }, []);
  check("self-test: a type-only import does not put the site on the builder", c.counts.notOnBuilder === 1);
  const d = count({ ...base, "app/api/t/route.ts": route(false) }, []);
  check("self-test: a route that reaches a call site and is not wrapped is counted as not labelled", d.counts.notLabelled === 1 && count(base, []).counts.notLabelled === 0);
  const e = count({ "src/lib/a.ts": site }, []);
  check("self-test: a call site no route reaches is counted as unreachable", e.counts.unreachable === 1);
  const f = count({ ...base, "src/lib/b.ts": `import OpenAI from "openai";\nexport const o = new OpenAI({});\n` }, []);
  check("self-test: a use of OpenAI outside the one client is a bypass", f.counts.bypass === 1);
  const g = count(base, [{ file: "src/lib/a.ts", kind: "chat.completions.create", reason: "x" }]);
  check("self-test: an exempt site leaves the builder counter and never the names counter", g.counts.notOnBuilder === 0 && g.sites.length === 1);
  check("self-test: a call written only in a comment is not a site", count({ "src/lib/a.ts": `// client.chat.completions.create(\n/* client.embeddings.create( */\nexport {};\n` }, []).sites.length === 0);
  const h = count({ ...base, "src/lib/a.ts": `import { savedCaseContextForAi } from "./caseFile/aiContext/savedCase";\n${site}` }, []);
  const i = count({ ...base, "src/lib/a.ts": `import { caseContextForAi } from "./caseFile/aiContext";\n${site}` }, []);
  check("self-test: a value import from the one builder (caseFile/aiContext) puts the site on the builder", h.counts.notOnBuilder === 0 && i.counts.notOnBuilder === 0);
  const j = count({ ...base, "src/lib/a.ts": `import { sideForAi } from "./caseFile/aiContext/side";\n${site}` }, []);
  check("self-test: importing one fact module alone does not put the site on the builder", j.counts.notOnBuilder === 1);
}

// The real counts.
const files: Record<string, string> = {};
for (const file of [...walk("app"), ...walk("src")]) files[file] = readFileSync(path.join(ROOT, file), "utf8");
const exempt = (JSON.parse(readFileSync(path.join(ROOT, EXEMPT_PATH), "utf8")) as { exempt: Exempt[] }).exempt;
const result = count(files, exempt);
console.log(`note  ${result.sites.length} AI call sites in ${new Set(result.sites.map((s) => s.file)).size} files; ${exempt.length} exempt from the builder counter`);
console.log(`note  counts now: ${JSON.stringify(result.counts)}`);

check("no use of OpenAI outside the one client", result.counts.bypass === 0, result.bypass.join(", "));
check("every exemption has a reason and names a call site that still exists", exempt.every((entry) => entry.reason.length > 20 && result.sites.some((s) => s.file === entry.file && s.kind === entry.kind)), "an exemption that names no call site is stale: delete it");

const ceiling = JSON.parse(readFileSync(path.join(ROOT, CEILING_PATH), "utf8")) as Counts;
for (const key of ["notOnBuilder", "notLabelled", "unreachable"] as const) {
  check(`${key}: ${result.counts[key]} is not above the ceiling ${ceiling[key]}`, result.counts[key] <= ceiling[key], key === "notOnBuilder" ? result.notOnBuilder.map((s) => `${s.file}:${s.line}`).join("\n      ") : (key === "notLabelled" ? result.notLabelled : result.unreachable).join("\n      "));
  check(`${key}: the ceiling ${ceiling[key]} is not above the count (lower it: the file only says true things)`, ceiling[key] <= result.counts[key]);
}
let mainCeiling: Counts | null = null;
try { mainCeiling = JSON.parse(execFileSync("git", ["show", `origin/main:${CEILING_PATH}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })) as Counts; } catch { /* the file is not on main yet: this is the PR that adds it */ }
check(mainCeiling ? "the ceilings are not above origin/main's" : "no ceiling on origin/main yet (this PR adds it)", !mainCeiling || (["notOnBuilder", "notLabelled", "unreachable"] as const).every((key) => ceiling[key] <= mainCeiling![key]));

if (failures > 0) { console.log(`\n${failures} check(s) FAILED.`); process.exit(1); }
console.log("\nAll checks passed.");
