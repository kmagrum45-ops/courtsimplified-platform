/**
 * Every feature switch lives in one code file, the site reads only that file, and the platform does only what A2I has
 * approved or what the owner turned on for testing behind the password gate.
 *
 * COSTS NOTHING. Source reads and pure functions.
 *
 * WHAT FAILURE THIS CATCHES (site owner, 11 Dec 2026: "ONE PLACE ... A check fails if any code reads a feature env var
 * directly"):
 *   a. Any file under app/, src/, middleware.ts or next.config.* reading process.env.X (a direct read, a quoted index,
 *      a dynamic process.env[...] read, destructuring, or a member read on an env object in a file that passes
 *      process.env around) where X is not a secret, key, platform or AI setting on ALLOWED below. The RETIRED feature
 *      variables must have zero reads, in any form. The scanner is proven able to fail: a synthetic file reading
 *      process.env.STRATEGY (and the other forms) is fed to the same function and must be flagged.
 *   b. A switch in src/lib/case-system/policy/switches.ts whose state is not "everyone", "owner" or "off", or with no
 *      reason or no turnsOn sentence, or needing a switch that does not exist.
 *   c. featureOn not honouring a state: "off" off, "everyone" on, "owner" on only for an account in OWNER_ACCOUNTS
 *      (case-insensitive, and never in the browser), and every `needs` chain; the page helpers notSwitchedOff and
 *      shownWithoutServer likewise.
 *   d. Something the owner said is NOT a switch put into the file (the safety check and halt, the grounding checks, the
 *      ban on grading a case, the "[NEEDS LICENSEE REVIEW" placeholders), and the output guard ever letting a
 *      placeholder through, whatever the switches say.
 *   e. A "needs-a2i-approval" capability on without a recorded A2I approval while the site's password gate is gone (or
 *      can open on Production), or such a capability not reported as preview-only (so a screen could show it without
 *      the testing notice), or court-document drafting following anything but the formCompletion switch.
 *
 * It does NOT assert which switches are on: setting one is exactly the work the file exists to make easy (CLAUDE.md
 * section 5, "a check must assert a property, not a current value").
 *
 * Run: npm run test:a2i-scope
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import * as gateModule from "../../middleware";
import { A2I_SCOPE, isInScope, listScope, scopeIsPreviewOnly, type ScopeKey } from "../../src/lib/case-system/policy/a2iScope";
import { COURT_DOCUMENT_DRAFTING_ENABLED } from "../../src/lib/case-system/policy/courtDocumentDrafting";
import {
  FEATURE_NAMES,
  FEATURE_SWITCHES,
  SWITCH_STATES,
  featureOn,
  notSwitchedOff,
  ownerAccounts,
  shownWithoutServer,
  type FeatureName,
  type FeatureSwitch,
  type RealUsersNeed,
  type SwitchState,
  type SwitchStates,
} from "../../src/lib/case-system/policy/switches";
import { ZDR_CONFIRMED_AT } from "../../src/lib/case-workspace/aiAnalysis";
import { checkUserContent } from "../../src/lib/content-library/outputGuard";
import { allOffSource } from "../ci/switchesAllOff.mjs";
import { ALL_EVERYONE, ALL_OFF, withSwitchStatesSync } from "./switchStatesForTests";

const ROOT = path.resolve(import.meta.dirname, "..", "..");

let failures = 0;
function check(name: string, ok: boolean, detail?: string): void {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// a. The environment scanner
// ---------------------------------------------------------------------------------------------------------------------

/**
 * The environment variables site code may read: secrets, keys, URLs, platform facts and AI settings. Never a feature.
 * Each entry is an exact name or a prefix ending in "*", with why it is not a feature switch.
 */
const ALLOWED: { pattern: string; why: string }[] = [
  { pattern: "OPENAI_API_KEY", why: "the OpenAI key (secret)" },
  { pattern: "NEXT_PUBLIC_SUPABASE_*", why: "the Supabase URL and public keys" },
  { pattern: "SUPABASE_*", why: "the Supabase service role key (secret)" },
  { pattern: "SITE_ACCESS_PASSWORD", why: "the site password (secret)" },
  { pattern: "CANLII_API_KEY", why: "the CanLII API key (secret; lookups need it, which makes it a key, not a feature switch)" },
  { pattern: "GITHUB_SOURCE_REQUEST_TOKEN", why: "the token for source-request issues (secret)" },
  { pattern: "GITHUB_SOURCE_REQUEST_REPO", why: "which repository source-request issues go to (a setting: a repository name)" },
  { pattern: "VERCEL_*", why: "the platform: which Vercel environment this is" },
  { pattern: "NEXT_PUBLIC_VERCEL_*", why: "the platform, in the browser" },
  { pattern: "NODE_ENV", why: "the platform" },
  { pattern: "NEXT_RUNTIME", why: "the platform: Next.js sets it on the server (aiCallLog.ts)" },
  { pattern: "AI_MODEL_*", why: "AI setting: which model" },
  { pattern: "AI_EFFORT_*", why: "AI setting: reasoning effort" },
  { pattern: "AI_RATE_LIMITS", why: "AI cost limit setting" },
  { pattern: "AI_DAILY_CEILING", why: "AI cost limit setting" },
  { pattern: "AI_SPEND_CAP_USD", why: "AI cost limit setting" },
  { pattern: "AI_USER_DAILY_USD", why: "AI cost limit setting (an AI_*_USD limit)" },
  { pattern: "AI_USER_HOURLY_USD", why: "AI cost limit setting (an AI_*_USD limit)" },
  { pattern: "AI_IP_DAILY_USD", why: "AI cost limit setting (an AI_*_USD limit)" },
  { pattern: "AI_SITE_DAILY_USD", why: "AI cost limit setting (an AI_*_USD limit)" },
  { pattern: "AI_LIMIT_EXEMPT_USER_IDS", why: "AI cost limit setting: the accounts the per-person and per-address limits skip (the production test account, site owner 29 Dec 2026)" },
  { pattern: "AI_TOKEN_LEDGER", why: "AI cost accounting setting" },
  { pattern: "AI_PRICE_*", why: "AI price table override" },
  { pattern: "AI_CALL_LOG", why: "where the AI audit log is written (a destination setting)" },
  { pattern: "AI_LIMIT_SALT", why: "the salt for hashing a visitor's address (secret)" },
  { pattern: "OWNER_ACCOUNTS", why: "the owner account list, read only by switches.ts on the server" },
  {
    pattern: "COURTSIMPLIFIED_TEST_PLANTED_COGNITION",
    why: "a test seam (courtSimplifiedBrain.ts), ignored on Vercel and under NODE_ENV=production",
  },
];

/** The feature variables retired on 11 Dec 2026: every name in the switches report. Zero reads, in any form. */
const RETIRED = [
  "AI_ANALYSIS_TEXT_TO_USERS",
  "APPLIED_LAW",
  "PLAIN_EXPLANATIONS",
  "ANALYSIS_DEPTH",
  "RESEARCH_STEP",
  "SOURCED_QUESTIONS",
  "ASSISTANT_LAW",
  "CHECKED_ANSWERS",
  "STRATEGY",
  "NEXT_PUBLIC_STRATEGY",
  "CASE_UNDERSTANDING",
  "NEXT_PUBLIC_CASE_UNDERSTANDING",
  "CASE_READER",
  "NEXT_PUBLIC_CASE_READER",
  "NEXT_PUBLIC_CS_SCOPE_PREVIEW",
  "AI_DOCUMENT_ANALYSIS_ENABLED",
  "CONTENT_REQUIRE_APPROVED",
] as const;

/**
 * Files allowed a DYNAMIC read (process.env[name]), each with why, and each still checked: every UPPER_SNAKE string
 * literal in the file (the names it can look up) must be on ALLOWED.
 */
const DYNAMIC_ALLOWED: Record<string, string> = {
  "src/lib/case-system/aiModels.ts": "readEnv(name) looks up the model and effort names in ENV_NAMES (AI_MODEL_*, AI_EFFORT_*)",
  "src/lib/security/aiSpendLimit.ts": "spendLimits reads the four AI_*_USD limits named in VARIABLES",
  "src/lib/case-system/openaiClient.ts": "env(name) reads AI_SPEND_CAP_USD and AI_TOKEN_LEDGER (the run's cost cap and token ledger)",
};

export function isAllowedName(name: string): boolean {
  return ALLOWED.some(({ pattern }) => (pattern.endsWith("*") ? name.startsWith(pattern.slice(0, -1)) : name === pattern));
}

/** Blank out comments, keeping every line break so line numbers hold. */
function withoutComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .replace(/(^|[\s;{}(),])\/\/[^\n]*/g, (_match, before: string) => before);
}

export type EnvRead = { name: string; line: number; kind: "direct" | "dynamic" | "destructure" | "member" };

const lineAt = (source: string, index: number) => source.slice(0, index).split("\n").length;

/** The local names one destructuring or import list gives `env` ("env", "env: e", "env as e"). */
function envNamesIn(list: string): string[] {
  return list
    .split(",")
    .map((part) => part.trim().match(/^env\s*(?:(?::|\bas\b)\s*([A-Za-z_$][\w$]*))?\s*(?:=.*)?$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => match[1] ?? "env");
}

/**
 * Every other way of reaching the environment rewritten as `process.env`, so the one scanner below reads them all:
 * process["env"]; a module alias of process (import * as p / import p from "process" or "node:process", require);
 * an alias of the env object (const e = process.env; const { env } = process; import { env } from "node:process").
 * Never adds a line break, so line numbers hold.
 */
function asProcessEnv(source: string): string {
  let out = source.replace(/\bprocess\s*\[\s*(["'`])env\1\s*\]/g, "process.env");
  const moduleAliases = new Set<string>();
  for (const match of out.matchAll(/import\s+(?:\*\s+as\s+)?([A-Za-z_$][\w$]*)\s+from\s+["'](?:node:)?process["']/g)) moduleAliases.add(match[1]);
  for (const match of out.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*require\(\s*["'](?:node:)?process["']\s*\)/g)) moduleAliases.add(match[1]);
  moduleAliases.delete("process");
  for (const alias of moduleAliases) {
    out = out.replace(new RegExp(`(?<![\\w$.])${alias.replace(/\$/g, "\\$")}\\s*\\.\\s*env\\b`, "g"), "process.env");
    out = out.replace(new RegExp(`(?<![\\w$.])${alias.replace(/\$/g, "\\$")}\\s*\\[\\s*(["'\`])env\\1\\s*\\]`, "g"), "process.env");
  }
  const envAliases = new Set<string>();
  for (const match of out.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*process\.env\b(?!\s*\??\.|\s*\[)/g)) envAliases.add(match[1]);
  for (const match of out.matchAll(/(?:const|let|var)\s*\{([^{}]*)\}\s*=\s*process\b(?!\s*\??\.|\s*\[)/g)) envNamesIn(match[1]).forEach((name) => envAliases.add(name));
  for (const match of out.matchAll(/import\s*\{([^{}]*)\}\s*from\s*["'](?:node:)?process["']/g)) envNamesIn(match[1]).forEach((name) => envAliases.add(name));
  for (const alias of envAliases) {
    out = out.replace(new RegExp(`(?<![\\w$.])${alias.replace(/\$/g, "\\$")}(?=\\s*\\??\\.\\s*[A-Za-z_$]|\\s*\\??\\.?\\[)`, "g"), "process.env");
  }
  return out;
}

/** Every environment read in one file's source. */
export function envReads(rawSource: string): EnvRead[] {
  const source = asProcessEnv(withoutComments(rawSource));
  const reads: EnvRead[] = [];
  const add = (name: string, index: number, kind: EnvRead["kind"]) => reads.push({ name, line: lineAt(source, index), kind });

  for (const match of source.matchAll(/process\.env\??\.([A-Za-z_$][\w$]*)/g)) add(match[1], match.index ?? 0, "direct");
  for (const match of source.matchAll(/Reflect\.get\(\s*process\.env\s*,\s*(["'`])([\w$]+)\1\s*\)/g)) add(match[2], match.index ?? 0, "direct");
  for (const match of source.matchAll(/Reflect\.get\(\s*process\.env\s*,(?!\s*(["'`])[\w$]+\1\s*\))/g)) add("[dynamic]", match.index ?? 0, "dynamic");
  for (const match of source.matchAll(/process\.env\??\.?\[\s*(["'`])([\w$]+)\1\s*\]/g)) add(match[2], match.index ?? 0, "direct");
  for (const match of source.matchAll(/process\.env\??\.?\[(?!\s*(["'`])[\w$]+\1\s*\])/g)) add("[dynamic]", match.index ?? 0, "dynamic");
  for (const match of source.matchAll(/\{([^{}]*)\}\s*=\s*process\.env\b/g)) {
    for (const part of match[1].split(",")) {
      const name = part.trim().replace(/^\.\.\./, "").split(/[:=\s]/)[0];
      if (name) add(name, match.index ?? 0, "destructure");
    }
  }
  // A file that passes process.env around as an object: its member reads on an env object are reads too.
  const passesEnv = /process\.env(?!\s*\??\.|\s*\[|\w)/.test(source);
  if (passesEnv) {
    for (const match of source.matchAll(/\b\w*[eE]nv\b\??\.([A-Z][A-Z0-9_]+)\b/g)) add(match[1], match.index ?? 0, "member");
    for (const match of source.matchAll(/\b\w*[eE]nv\b\??\.?\[\s*(["'`])([A-Z][A-Z0-9_]+)\1\s*\]/g)) add(match[2], match.index ?? 0, "member");
    for (const match of source.matchAll(/\b(?!process\b)\w*[eE]nv\b\??\.?\[(?!\s*(["'`])[\w$]+\1\s*\])/g)) add("[dynamic]", match.index ?? 0, "dynamic");
  }
  return reads;
}

/** A retired name read in any form: env.NAME, x.env.NAME, ["NAME"] on anything, destructured, in any file. */
export function retiredReads(rawSource: string): { name: string; line: number }[] {
  const source = withoutComments(rawSource);
  const found: { name: string; line: number }[] = [];
  for (const name of RETIRED) {
    const forms = [
      new RegExp(`\\b\\w*[eE]nv\\b\\??\\.${name}\\b`, "g"),
      new RegExp(`\\[\\s*["'\`]${name}["'\`]\\s*\\]`, "g"),
      new RegExp(`\\{[^{}]*\\b${name}\\b[^{}]*\\}\\s*=\\s*[\\w.]*[eE]nv\\b`, "g"),
    ];
    for (const form of forms) for (const match of source.matchAll(form)) found.push({ name, line: lineAt(source, match.index ?? 0) });
  }
  for (const read of envReads(rawSource)) if ((RETIRED as readonly string[]).includes(read.name)) found.push({ name: read.name, line: read.line });
  const seen = new Set<string>();
  return found.filter((read) => !seen.has(`${read.name}:${read.line}`) && Boolean(seen.add(`${read.name}:${read.line}`)));
}

/** What is wrong with one file's reads: [] when every read is allowed. */
export function forbiddenReads(file: string, source: string): string[] {
  const problems: string[] = [];
  for (const read of envReads(source)) {
    if (read.kind === "dynamic") {
      if (!DYNAMIC_ALLOWED[file]) problems.push(`${file}:${read.line} reads process.env dynamically (process.env[...]); only ${Object.keys(DYNAMIC_ALLOWED).join(", ")} may, each with a reason`);
      continue;
    }
    if (!isAllowedName(read.name)) problems.push(`${file}:${read.line} reads ${read.name} from the environment (${read.kind}); a feature belongs in policy/switches.ts`);
  }
  if (DYNAMIC_ALLOWED[file]) {
    for (const match of withoutComments(source).matchAll(/["'`]([A-Z][A-Z0-9]*_[A-Z0-9_]+)["'`]/g)) {
      if (!isAllowedName(match[1])) problems.push(`${file}: the dynamic read can look up ${match[1]}, which is not on ALLOWED`);
    }
  }
  for (const read of retiredReads(source)) problems.push(`${file}:${read.line} reads the retired feature variable ${read.name}`);
  return [...new Set(problems)];
}

function siteFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(path.join(ROOT, dir))) {
      if (entry === "node_modules" || entry === ".next") continue;
      const rel = `${dir}/${entry}`;
      if (statSync(path.join(ROOT, rel)).isDirectory()) walk(rel);
      else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry)) out.push(rel);
    }
  };
  walk("app");
  walk("src");
  for (const entry of readdirSync(ROOT)) if (isRootAppFile(entry)) out.push(entry);
  return out;
}

/**
 * The files at the repository root that Next.js loads into the app: middleware (or its newer name, proxy),
 * instrumentation (server and client) and next.config. playwright.config.ts and eslint.config.mjs are tooling, not the app.
 */
export function isRootAppFile(entry: string): boolean {
  return /^(?:middleware|proxy|instrumentation|instrumentation-client)\.(?:ts|tsx|js|mjs|cjs)$/.test(entry) || /^next\.config\./.test(entry);
}

function checkEnvironmentReads(): void {
  console.log("\na. No feature is read from the environment");
  // The scanner can fail (G3): a synthetic file reading a retired or new feature in every form.
  const synthetic: [string, string][] = [
    ["process.env.STRATEGY", `export const on = process.env.STRATEGY !== "off";`],
    ["process.env?.STRATEGY", `export const on = process.env?.STRATEGY === "on";`],
    ['process.env["STRATEGY"]', `export const on = process.env["STRATEGY"] === "on";`],
    ["destructured from process.env", `const { STRATEGY, OPENAI_API_KEY } = process.env;`],
    ["a dynamic process.env[name]", `export const read = (name: string) => process.env[name];`],
    ["env.CASE_READER on a passed process.env", `export function on(env = process.env) { return env.CASE_READER !== "off"; }`],
    ["a new feature variable", `export const on = process.env.NEXT_PUBLIC_SHINY_NEW_FEATURE === "on";`],
    ["deps.env.RESEARCH_STEP with no process.env in the file", `export const on = (deps: { env: Record<string, string> }) => deps.env.RESEARCH_STEP !== "off";`],
    // Other ways of reaching the environment (review, 11 Dec 2026), each with a name that is NOT retired, so only the
    // general scanner can catch it.
    ["an alias: const e = process.env; e.X", `const e = process.env; export const on = e.SHINY_FEATURE === "on";`],
    ["const { env } = process; env.X", `const { env } = process; export const on = env.SHINY_FEATURE === "on";`],
    ["const { env: vars } = process; vars.X", `const { env: vars } = process; export const on = vars.SHINY_FEATURE === "on";`],
    ['process["env"].X', `export const on = process["env"].SHINY_FEATURE === "on";`],
    ['Reflect.get(process.env, "X")', `export const on = Reflect.get(process.env, "SHINY_FEATURE") === "on";`],
    ['import { env } from "node:process"', `import { env } from "node:process"; export const on = env.SHINY_FEATURE === "on";`],
    ['import { env } from "process"', `import { env } from "process"; export const on = env.SHINY_FEATURE === "on";`],
    ['import { env as vars } from "node:process"', `import { env as vars } from "node:process"; export const on = vars.SHINY_FEATURE === "on";`],
    ['import * as proc from "node:process"; proc.env.X', `import * as proc from "node:process"; export const on = proc.env.SHINY_FEATURE === "on";`],
    ["an OPENAI_ name that is not the key", `export const on = process.env.OPENAI_SHINY_FEATURE === "on";`],
    ["a COURTSIMPLIFIED_TEST_ name that is not the one seam", `export const on = process.env.COURTSIMPLIFIED_TEST_SHINY === "on";`],
  ];
  for (const [label, source] of synthetic) {
    const problems = forbiddenReads("app/synthetic.ts", source);
    check(`self-test: the scanner flags ${label}`, problems.length > 0, "not flagged");
  }
  const clean = `const key = process.env.OPENAI_API_KEY; const url = process.env.NEXT_PUBLIC_SUPABASE_URL; // process.env.STRATEGY in a comment\n/* process.env.CASE_READER */ const owners = process.env.OWNER_ACCOUNTS;\nconst { env } = process; const model = env.AI_MODEL_DEEP; const node = Reflect.get(process.env, "NODE_ENV");`;
  check("self-test: the scanner passes secrets, keys, AI settings and comments, in any form", forbiddenReads("app/synthetic.ts", clean).length === 0, forbiddenReads("app/synthetic.ts", clean).join("; "));
  check(
    "self-test: the root files Next.js loads are scanned (instrumentation, middleware, next.config), tooling is not",
    ["instrumentation.ts", "instrumentation-client.ts", "middleware.ts", "proxy.ts", "next.config.ts"].every(isRootAppFile) &&
      !["playwright.config.ts", "eslint.config.mjs", "postcss.config.mjs"].some(isRootAppFile),
  );

  const files = siteFiles();
  const problems = files.flatMap((file) => forbiddenReads(file, readFileSync(path.join(ROOT, file), "utf8")));
  check(
    `no file under app/, src/ or the root files Next.js loads (${files.filter((file) => !file.includes("/")).join(", ")}) reads a feature from the environment (${files.length} files)`,
    problems.length === 0,
    problems.join("\n      "),
  );
  const retired = files.flatMap((file) => retiredReads(readFileSync(path.join(ROOT, file), "utf8")).map((read) => `${file}:${read.line} ${read.name}`));
  check(`the ${RETIRED.length} retired feature variables have zero reads`, retired.length === 0, retired.join("\n      "));
  const names = new Set(files.flatMap((file) => envReads(readFileSync(path.join(ROOT, file), "utf8")).map((read) => read.name)));
  console.log(`      names read today: ${[...names].sort().join(", ")}`);
}

// ---------------------------------------------------------------------------------------------------------------------
// b. The switch file's own shape
// ---------------------------------------------------------------------------------------------------------------------

function checkShape(): void {
  console.log("\nb. Every switch has a state, a reason and what it turns on");
  const entries = Object.entries(FEATURE_SWITCHES) as [FeatureName, FeatureSwitch][];
  const badState = entries.filter(([, entry]) => !(SWITCH_STATES as readonly string[]).includes(entry.state)).map(([name]) => name);
  check('every state is "everyone", "owner" or "off"', badState.length === 0, badState.join(", "));
  const noReason = entries.filter(([, entry]) => !entry.reason?.trim()).map(([name]) => name);
  check("every switch has a reason", noReason.length === 0, noReason.join(", "));
  const noTurnsOn = entries.filter(([, entry]) => !entry.turnsOn?.trim()).map(([name]) => name);
  check("every switch says what it turns on", noTurnsOn.length === 0, noTurnsOn.join(", "));
  const badNeeds = entries.flatMap(([name, entry]) => (entry.needs ?? []).filter((need) => !(need in FEATURE_SWITCHES) || need === name).map((need) => `${name} -> ${need}`));
  check("every switch a switch needs exists (and is not itself)", badNeeds.length === 0, badNeeds.join(", "));
  // A cycle would make two switches need each other; the resolver ends it, but it is a mistake in the file.
  const needsOf = (name: string) => (FEATURE_SWITCHES as Record<string, FeatureSwitch>)[name]?.needs ?? [];
  const cycles = entries.filter(([name]) => {
    const seen = new Set<string>();
    const visit = (current: string): boolean =>
      needsOf(current).some((need) => need === name || (!seen.has(need) && (seen.add(need), visit(need))));
    return visit(name);
  });
  check("no switch needs itself through a chain", cycles.length === 0, cycles.map(([name]) => name).join(", "));
  const capabilitiesWithoutSwitch = (Object.keys(A2I_SCOPE) as ScopeKey[]).filter((key) => !(key in FEATURE_SWITCHES));
  check("every A2I capability has its switch, under the same name", capabilitiesWithoutSwitch.length === 0, capabilitiesWithoutSwitch.join(", "));

  // Every state is a quoted literal on its own `state:` line, so the all-off run's rewrite (scripts/ci/switchesAllOff.mjs)
  // reaches every switch. Proven on synthetic files that hide a state, then on the real file.
  const synthetic = (body: string) => `export const FEATURE_SWITCHES = {\n${body}\n} as const;\n`;
  const twoNames = ["first", "second"];
  const good = synthetic(`  first: {\n    state: "everyone",\n    reason: R,\n  },\n  second: {\n    state: "off",\n  },`);
  check("self-test: two literal state lines pass", stateLineProblems(good, twoNames).length === 0, stateLineProblems(good, twoNames).join("; "));
  check(
    "self-test: a state from a constant is caught",
    stateLineProblems(synthetic(`  first: {\n    state: ON,\n  },\n  second: {\n    state: "off",\n  },`), twoNames).length > 0,
  );
  check(
    "self-test: a state on the same line as other fields is caught",
    stateLineProblems(synthetic(`  first: { state: "everyone", reason: R },\n  second: {\n    state: "off",\n  },`), twoNames).length > 0,
  );
  check(
    "self-test: a switch with no state line is caught",
    stateLineProblems(synthetic(`  first: {\n    ...BASE,\n  },\n  second: {\n    state: "off",\n  },`), twoNames).length > 0,
  );
  const real = readFileSync(path.join(ROOT, SWITCH_FILE), "utf8");
  const realProblems = stateLineProblems(real, FEATURE_NAMES);
  check(
    `every switch's state is a quoted literal on its own state: line, and the all-off rewrite turns all ${FEATURE_NAMES.length} off`,
    realProblems.length === 0,
    realProblems.join("\n      "),
  );
}

const SWITCH_FILE = "src/lib/case-system/policy/switches.ts";

/** What stops scripts/ci/switchesAllOff.mjs from reaching every switch in this source: [] when nothing does. */
export function stateLineProblems(source: string, names: readonly string[]): string[] {
  const problems: string[] = [];
  const block = source.slice(Math.max(0, source.indexOf("export const FEATURE_SWITCHES")));
  const stateMentions = block.split("\n").filter((line) => /\bstate\s*:/.test(line));
  const literal = stateMentions.filter((line) => /^\s*state:\s*"(?:everyone|owner|off)",?\s*$/.test(line));
  const other = stateMentions.filter((line) => !literal.includes(line));
  if (other.length) problems.push(`a state not written as a quoted literal on its own line: ${other.map((line) => line.trim()).join(" | ")}`);
  if (literal.length !== names.length) problems.push(`${literal.length} state line(s) for ${names.length} switch(es)`);
  const { after, left } = allOffSource(source) as { after: string; changed: number; left: string[] };
  const off = after.split("\n").filter((line) => /^\s*state:\s*"off",?\s*$/.test(line)).length;
  if (left.length) problems.push(`the all-off rewrite leaves: ${left.map((line) => line.trim()).join(" | ")}`);
  if (off !== names.length) problems.push(`the all-off rewrite gives ${off} "off" line(s) for ${names.length} switch(es)`);
  return problems;
}

// ---------------------------------------------------------------------------------------------------------------------
// b2. "owner" only where every reader has the signed-in viewer
// ---------------------------------------------------------------------------------------------------------------------

/**
 * Why a switch may not be "owner": it, or an on switch that needs it, is read somewhere with no viewer (no
 * viewerAtEveryRead in switches.ts). There "owner" reads as off for everyone, the owner included. [] when none.
 */
export function ownerWithoutViewerProblems(switches: Record<string, FeatureSwitch>): string[] {
  const problems: string[] = [];
  const chain = (name: string, seen = new Set<string>()): Set<string> => {
    if (seen.has(name) || !switches[name]) return seen;
    seen.add(name);
    for (const need of switches[name].needs ?? []) chain(need, seen);
    return seen;
  };
  for (const [name, entry] of Object.entries(switches)) {
    if (entry.state !== "owner") continue;
    if (!entry.viewerAtEveryRead) problems.push(`${name} is "owner", but it is read where no signed-in viewer exists (no viewerAtEveryRead)`);
    for (const [other, otherEntry] of Object.entries(switches)) {
      if (other === name || otherEntry.state === "off" || otherEntry.viewerAtEveryRead) continue;
      if (chain(other).has(name)) problems.push(`${name} is "owner", and ${other}, which needs it, is read where no signed-in viewer exists`);
    }
  }
  return problems;
}

type CallSite = { file: string; line: number; call: string };

/** The text of each top-level argument of the call whose "(" is at `open`. */
function callArguments(source: string, open: number): string[] {
  const args: string[] = [];
  let depth = 0;
  let current = "";
  for (let index = open; index < source.length; index += 1) {
    const char = source[index];
    if (char === "(" || char === "{" || char === "[") {
      depth += 1;
      if (depth === 1) continue;
    } else if (char === ")" || char === "}" || char === "]") {
      depth -= 1;
      if (depth === 0) {
        if (current.trim()) args.push(current.trim());
        return args;
      }
    } else if (char === "," && depth === 1) {
      args.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  return args;
}

/** The helpers that wrap one switch: `function name(...) { return featureOn("switch", ...` anywhere in the sources. */
export function switchWrappers(sources: Record<string, string>): Map<string, string> {
  const wrappers = new Map<string, string>();
  for (const source of Object.values(sources)) {
    for (const match of withoutComments(source).matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)[^{]*\{\s*return\s+featureOn\(\s*"(\w+)"/g)) {
      wrappers.set(match[1], match[2]);
    }
  }
  return wrappers;
}

/**
 * Every read of a viewerAtEveryRead switch that passes no viewer: featureOn / isInScope / scopeIsPreviewOnly with the
 * switch's name and no `viewer` in the options, or a wrapper (strategyEnabled and the like) called with fewer than two
 * arguments (states, viewer). The page helpers (notSwitchedOff, shownWithoutServer, useFeatureOn) and
 * featureOnForRequest are fine: they never decide "owner" without the server.
 */
export function readsWithoutViewer(sources: Record<string, string>, viewerSwitches: ReadonlySet<string>): CallSite[] {
  const wrappers = switchWrappers(sources);
  const found: CallSite[] = [];
  for (const [file, raw] of Object.entries(sources)) {
    const source = withoutComments(raw);
    for (const match of source.matchAll(/(?<![\w$.])(featureOn|isInScope|scopeIsPreviewOnly)\s*\(\s*"(\w+)"/g)) {
      if (!viewerSwitches.has(match[2])) continue;
      const open = (match.index ?? 0) + match[0].indexOf("(");
      const args = callArguments(source, open);
      if (!/\bviewer\b/.test(args.slice(1).join(","))) found.push({ file, line: lineAt(source, match.index ?? 0), call: `${match[1]}("${match[2]}")` });
    }
    for (const [wrapper, name] of wrappers) {
      if (!viewerSwitches.has(name)) continue;
      for (const match of source.matchAll(new RegExp(`(?<![\\w$.])${wrapper}\\s*\\(`, "g"))) {
        const before = source.slice(Math.max(0, (match.index ?? 0) - 10), match.index);
        if (/function\s+$/.test(before)) continue;
        const args = callArguments(source, (match.index ?? 0) + match[0].length - 1);
        if (args.length < 2) found.push({ file, line: lineAt(source, match.index ?? 0), call: `${wrapper}(${args.join(", ")})` });
      }
    }
  }
  return found;
}

function checkOwnerNeedsViewer(): void {
  console.log('\nb2. "owner" only for a switch whose every reader has the signed-in viewer');
  const synthetic: Record<string, FeatureSwitch> = {
    deepRead: { state: "owner", reason: "r", turnsOn: "t" },
    routeRead: { state: "owner", reason: "r", turnsOn: "t", viewerAtEveryRead: true },
  };
  check(
    'self-test: a synthetic switch read with no viewer, set to "owner", fails; one read only by routes passes',
    ownerWithoutViewerProblems(synthetic).length === 1 && /deepRead/.test(ownerWithoutViewerProblems(synthetic)[0]),
    ownerWithoutViewerProblems(synthetic).join("; "),
  );
  check(
    'self-test: an "owner" switch needed by an on switch that is read with no viewer fails',
    ownerWithoutViewerProblems({
      routeRead: { state: "owner", reason: "r", turnsOn: "t", viewerAtEveryRead: true },
      moduleConstant: { state: "everyone", reason: "r", turnsOn: "t", needs: ["routeRead"] },
    }).length === 1,
  );
  const problems = ownerWithoutViewerProblems(FEATURE_SWITCHES as Record<string, FeatureSwitch>);
  check('no switch is "owner" unless every place that reads it has the signed-in viewer', problems.length === 0, problems.join("\n      "));

  // viewerAtEveryRead is true: every read of such a switch in app/ and src/ passes a viewer.
  const viewerSwitches = new Set(FEATURE_NAMES.filter((name) => (FEATURE_SWITCHES[name] as FeatureSwitch).viewerAtEveryRead));
  const fakeSources = {
    "src/lib/content-library/phaseScope.ts": `export function strategyEnabled(states?: S, viewer?: V): boolean {\n  return featureOn("strategy", { states, viewer });\n}`,
    "app/api/synthetic/route.ts": `const a = strategyEnabled();\nconst b = featureOn("strategy");\nconst c = isInScope("strategy", { states });\nconst d = strategyEnabled(undefined, user);\nconst e = featureOn("strategy", { viewer: user });`,
  };
  const fakeFound = readsWithoutViewer(fakeSources, new Set(["strategy"]));
  check(
    "self-test: a read with no viewer is found (wrapper with no arguments, featureOn and isInScope with no viewer); reads with one are not",
    fakeFound.length === 3 && fakeFound.every((site) => site.file === "app/api/synthetic/route.ts" && site.line <= 3),
    JSON.stringify(fakeFound),
  );
  const sources = Object.fromEntries(siteFiles().filter((file) => file !== SWITCH_FILE).map((file) => [file, readFileSync(path.join(ROOT, file), "utf8")]));
  const unviewed = readsWithoutViewer(sources, viewerSwitches);
  check(
    `every read of a viewerAtEveryRead switch (${[...viewerSwitches].join(", ")}) passes the signed-in viewer`,
    unviewed.length === 0,
    unviewed.map((site) => `${site.file}:${site.line} ${site.call}`).join("\n      "),
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// c. featureOn honours each state and every needs chain
// ---------------------------------------------------------------------------------------------------------------------

/** OWNER_ACCOUNTS set for `work` only, then put back as it was. */
function withOwners<T>(list: string | undefined, work: () => T): T {
  const before = process.env.OWNER_ACCOUNTS;
  if (list === undefined) delete process.env.OWNER_ACCOUNTS;
  else process.env.OWNER_ACCOUNTS = list;
  try {
    return work();
  } finally {
    if (before === undefined) delete process.env.OWNER_ACCOUNTS;
    else process.env.OWNER_ACCOUNTS = before;
  }
}

function checkResolution(): void {
  console.log("\nc. featureOn honours each state and every needs chain");
  const OWNER = "owner.test@example.invalid";
  const OTHER = "visitor.test@example.invalid";
  const with_ = (name: FeatureName, state: SwitchState): SwitchStates => ({ ...ALL_EVERYONE, [name]: state });
  const wrong: string[] = [];
  withOwners(` ${OWNER.toUpperCase()} , someone@example.invalid`, () => {
    for (const name of FEATURE_NAMES) {
      if (!featureOn(name, { states: ALL_EVERYONE })) wrong.push(`${name}: "everyone" is off`);
      if (featureOn(name, { states: with_(name, "off") })) wrong.push(`${name}: "off" is on`);
      if (featureOn(name, { states: with_(name, "owner") })) wrong.push(`${name}: "owner" is on with no viewer`);
      if (featureOn(name, { states: with_(name, "owner"), viewer: { email: OTHER } })) wrong.push(`${name}: "owner" is on for an account not listed`);
      if (!featureOn(name, { states: with_(name, "owner"), viewer: { email: OWNER } })) wrong.push(`${name}: "owner" is off for a listed account (listed in other case, with spaces)`);
      if (featureOn(name, { states: { ...ALL_EVERYONE, [name]: "on" as SwitchState } })) wrong.push(`${name}: an unknown state turns it on`);
      for (const need of (FEATURE_SWITCHES[name] as FeatureSwitch).needs ?? []) {
        const needName = need as FeatureName;
        if (featureOn(name, { states: with_(needName, "off") })) wrong.push(`${name}: on while ${need} is off`);
        if (featureOn(name, { states: with_(needName, "owner") })) wrong.push(`${name}: on while ${need} is "owner" and there is no viewer`);
        if (!featureOn(name, { states: with_(needName, "owner"), viewer: { email: OWNER } })) wrong.push(`${name}: off for the owner while ${need} is "owner"`);
        if (notSwitchedOff(name, with_(needName, "off"))) wrong.push(`${name}: a page may ask while ${need} is off`);
        if (shownWithoutServer(name, with_(needName, "owner"))) wrong.push(`${name}: shown without a server while ${need} is "owner"`);
      }
      if (notSwitchedOff(name, with_(name, "off"))) wrong.push(`${name}: a page may ask while it is off`);
      if (!notSwitchedOff(name, with_(name, "owner"))) wrong.push(`${name}: a page may not ask while it is "owner" (the route decides)`);
      if (!notSwitchedOff(name, ALL_EVERYONE)) wrong.push(`${name}: a page may not ask while it is "everyone"`);
      if (shownWithoutServer(name, with_(name, "owner"))) wrong.push(`${name}: shown without a server while "owner"`);
      if (!shownWithoutServer(name, ALL_EVERYONE)) wrong.push(`${name}: not shown without a server while "everyone"`);
    }
  });
  check('each switch: "off" off, "everyone" on, "owner" only for a listed account, every needs chain, and the two page helpers', wrong.length === 0, wrong.slice(0, 12).join("\n      "));
  check("self-test: a needs chain exists to test (some switch needs another)", FEATURE_NAMES.some((name) => ((FEATURE_SWITCHES[name] as FeatureSwitch).needs ?? []).length > 0));
  check("featureOn follows the file when no states are given", FEATURE_NAMES.every((name) => featureOn(name) === featureOn(name, { states: {} })));
  check(
    'with no owner list set, "owner" is off even for a signed-in viewer',
    withOwners(undefined, () => !featureOn(FEATURE_NAMES[0], { states: with_(FEATURE_NAMES[0], "owner"), viewer: { email: OWNER } })),
  );
  const browser = globalThis as { window?: unknown };
  const hadWindow = "window" in browser;
  const savedWindow = browser.window;
  const inBrowser = withOwners(OWNER, () => {
    browser.window = {};
    try {
      return ownerAccounts();
    } finally {
      if (hadWindow) browser.window = savedWindow;
      else delete browser.window;
    }
  });
  check("the owner list is never read in the browser", inBrowser.length === 0, JSON.stringify(inBrowser));
  check(
    "isInScope is featureOn, under the same names",
    (Object.keys(A2I_SCOPE) as ScopeKey[]).every((key) => isInScope(key, { states: ALL_OFF }) === false && isInScope(key, { states: ALL_EVERYONE }) === true),
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// d. What is not a switch stays out of the file, and the placeholders stay hidden
// ---------------------------------------------------------------------------------------------------------------------

function checkNotSwitches(): void {
  console.log("\nd. The safety check, the grounding checks, the ban on grading and the placeholders are not switches");
  const NOT_A_SWITCH = /safety|halt|grounding|grade|grading|strength|placeholder/i;
  const offending = FEATURE_NAMES.filter((name) => NOT_A_SWITCH.test(name));
  check("no switch is named for something the owner said is not a switch", offending.length === 0, offending.join(", "));
  check("self-test: the name test catches a safety switch and a placeholder switch", NOT_A_SWITCH.test("safetyCheck") && NOT_A_SWITCH.test("hidePlaceholders"));
  const PLACEHOLDER = "[NEEDS LICENSEE REVIEW: the next step for this stage]";
  const blockedUnder = (states: SwitchStates) =>
    withSwitchStatesSync(states, () => {
      const result = checkUserContent(PLACEHOLDER);
      return !result.allowed && result.reason === "placeholder";
    });
  check(
    'the output guard blocks a "[NEEDS LICENSEE REVIEW" placeholder with every switch off, every switch "everyone", and as the file stands',
    blockedUnder(ALL_OFF) && blockedUnder(ALL_EVERYONE) && blockedUnder({}),
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// e. A2I: a switch real users may not have yet stays behind the password gate; unapproved capabilities carry the notice
// ---------------------------------------------------------------------------------------------------------------------

/** The site's password gate is there and fails closed (middleware.ts). */
export function passwordGateFailsClosed(middlewareSource: string): boolean {
  return middlewareSource.includes("cs_site_access") && /SITE_ACCESS_PASSWORD/.test(middlewareSource) && /[Ff]ails closed/.test(middlewareSource);
}

/**
 * The switches that are on (for anyone) while something they need before real users may have them is not met
 * (realUsersNeed in switches.ts), each with what is unmet. Any entry means the password gate must stay.
 */
export function gateNeededBy(
  switches: Record<string, FeatureSwitch>,
  isOn: (name: string) => boolean,
  met: (need: RealUsersNeed, name: string) => boolean,
): string[] {
  return Object.entries(switches).flatMap(([name, entry]) => {
    if (!isOn(name)) return [];
    const unmet = (entry.realUsersNeed ?? []).filter((need) => !met(need, name));
    return unmet.length ? [`${name} (${unmet.join(", ")})`] : [];
  });
}

function checkA2i(): void {
  console.log("\ne. A2I capabilities");
  const approved = (key: ScopeKey) => {
    const approval = (A2I_SCOPE[key] as { approval?: { approvedOn?: string; reference?: string; conditions?: string } }).approval;
    return Boolean(approval?.approvedOn && approval.reference && approval.conditions);
  };
  const keys = Object.keys(A2I_SCOPE) as ScopeKey[];
  const unapprovedTier = keys.filter((key) => A2I_SCOPE[key].tier === "needs-a2i-approval" && !approved(key));
  const met = (need: RealUsersNeed, name: string) =>
    need === "zdr" ? ZDR_CONFIRMED_AT !== null : name in A2I_SCOPE && approved(name as ScopeKey);

  // The marks the gate rule reads come from the file, and the file must carry them where the rules put them.
  const marks = (name: string) => (FEATURE_SWITCHES as Record<string, FeatureSwitch>)[name]?.realUsersNeed ?? [];
  const unmarked = keys.filter((key) => A2I_SCOPE[key].tier === "needs-a2i-approval" && !marks(key).includes("a2i-approval"));
  check('every needs-a2i-approval capability\'s switch is marked realUsersNeed "a2i-approval"', unmarked.length === 0, unmarked.join(", "));
  check('strategy is marked realUsersNeed "a2i-approval" (CLAUDE.md s. 3: off for real users until A2I covers it)', marks("strategy").includes("a2i-approval"));
  check('documentAnalysis is marked realUsersNeed "zdr" (OpenAI\'s written zero-data-retention confirmation)', marks("documentAnalysis").includes("zdr"));

  // The rule, proven able to fail on synthetic switches before it is applied to the real file.
  const fake: Record<string, FeatureSwitch> = {
    needsApproval: { state: "everyone", reason: "r", turnsOn: "t", realUsersNeed: ["a2i-approval"] },
    needsZdr: { state: "owner", reason: "r", turnsOn: "t", realUsersNeed: ["zdr"] },
    plain: { state: "everyone", reason: "r", turnsOn: "t" },
  };
  const fakeOn = (name: string) => fake[name].state !== "off";
  check(
    "self-test: an unmet need on a switch that is on (for everyone or the owner) asks for the gate; met needs and off switches do not",
    gateNeededBy(fake, fakeOn, () => false).length === 2 &&
      gateNeededBy(fake, fakeOn, () => true).length === 0 &&
      gateNeededBy(fake, () => false, () => false).length === 0,
  );
  check("self-test: a middleware with no password gate is caught", !passwordGateFailsClosed("export function middleware() { return; }"));

  const needingGate = gateNeededBy(FEATURE_SWITCHES as Record<string, FeatureSwitch>, (name) => notSwitchedOff(name as FeatureName), met);
  console.log(`      on (for everyone or the owner) before real users may have it: ${needingGate.join(", ") || "none"}`);
  check(
    "self-test: with every switch off, nothing asks for the gate",
    withSwitchStatesSync(ALL_OFF, () => gateNeededBy(FEATURE_SWITCHES as Record<string, FeatureSwitch>, (name) => notSwitchedOff(name as FeatureName), met).length === 0),
  );
  if (needingGate.length) {
    const middleware = readFileSync(path.join(ROOT, "middleware.ts"), "utf8");
    check(
      "while any switch real users may not have yet is on (A2I approval, ZDR, strategy), the whole site is behind the password gate, which fails closed",
      passwordGateFailsClosed(middleware),
    );
    // The temporary Preview opening (2026-10-09) never opens Production. A property, not today's code: with the opening
    // removed, this still passes.
    const gate = gateModule as { previewIsOpen?: (env: Record<string, string | undefined>) => boolean };
    check(
      "the password gate is never opened on Production (or with no environment set)",
      !gate.previewIsOpen ||
        (!gate.previewIsOpen({ VERCEL_ENV: "production" }) && !gate.previewIsOpen({}) && !gate.previewIsOpen({ VERCEL_ENV: "development" })),
    );
  }
  check("every unapproved capability that is on is reported as preview-only (the testing notice shows)", unapprovedTier.filter((key) => isInScope(key)).every((key) => scopeIsPreviewOnly(key)));
  check(
    "with its switch on, an unapproved capability is preview-only; with it off, it is not in scope",
    unapprovedTier.every((key) => scopeIsPreviewOnly(key, { states: ALL_EVERYONE }) && !isInScope(key, { states: ALL_OFF })),
  );
  check(
    "information-tier capabilities are never reported as preview-only",
    keys.filter((key) => A2I_SCOPE[key].tier === "information").every((key) => !scopeIsPreviewOnly(key, { states: ALL_EVERYONE })),
  );
  check("no capability claims an A2I approval it does not have", listScope().every((c) => !c.approval || Boolean(c.approval.approvedOn && c.approval.reference)));
  check("court-document drafting follows the formCompletion switch", COURT_DOCUMENT_DRAFTING_ENABLED === featureOn("formCompletion"));
  const ids = listScope().map((c) => c.id);
  check("capability ids are unique", new Set(ids).size === ids.length);
}

function main(): void {
  checkEnvironmentReads();
  checkShape();
  checkOwnerNeedsViewer();
  checkResolution();
  checkNotSwitches();
  checkA2i();
  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
