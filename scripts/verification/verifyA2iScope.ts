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
 *      (case-insensitive, and never in the browser), and every `needs` chain; the page helpers mayAskServer and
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
  mayAskServer,
  ownerAccounts,
  shownWithoutServer,
  type FeatureName,
  type FeatureSwitch,
  type SwitchState,
  type SwitchStates,
} from "../../src/lib/case-system/policy/switches";
import { checkUserContent } from "../../src/lib/content-library/outputGuard";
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
  { pattern: "OPENAI_*", why: "the OpenAI key and endpoint settings (secret, URL)" },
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
  { pattern: "AI_TOKEN_LEDGER", why: "AI cost accounting setting" },
  { pattern: "AI_PRICE_*", why: "AI price table override" },
  { pattern: "AI_CALL_LOG", why: "where the AI audit log is written (a destination setting)" },
  { pattern: "AI_LIMIT_SALT", why: "the salt for hashing a visitor's address (secret)" },
  { pattern: "OWNER_ACCOUNTS", why: "the owner account list, read only by switches.ts on the server" },
  { pattern: "COURTSIMPLIFIED_TEST_*", why: "test seams, each ignored on Vercel and in production" },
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

/** Every environment read in one file's source. */
export function envReads(rawSource: string): EnvRead[] {
  const source = withoutComments(rawSource);
  const reads: EnvRead[] = [];
  const add = (name: string, index: number, kind: EnvRead["kind"]) => reads.push({ name, line: lineAt(source, index), kind });

  for (const match of source.matchAll(/process\.env\??\.([A-Za-z_$][\w$]*)/g)) add(match[1], match.index ?? 0, "direct");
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
  for (const entry of readdirSync(ROOT)) if (entry === "middleware.ts" || /^next\.config\./.test(entry)) out.push(entry);
  return out;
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
  ];
  for (const [label, source] of synthetic) {
    const problems = forbiddenReads("app/synthetic.ts", source);
    check(`self-test: the scanner flags ${label}`, problems.length > 0, "not flagged");
  }
  const clean = `const key = process.env.OPENAI_API_KEY; const url = process.env.NEXT_PUBLIC_SUPABASE_URL; // process.env.STRATEGY in a comment\n/* process.env.CASE_READER */ const owners = process.env.OWNER_ACCOUNTS;`;
  check("self-test: the scanner passes secrets, keys and comments", forbiddenReads("app/synthetic.ts", clean).length === 0, forbiddenReads("app/synthetic.ts", clean).join("; "));

  const files = siteFiles();
  const problems = files.flatMap((file) => forbiddenReads(file, readFileSync(path.join(ROOT, file), "utf8")));
  check(`no file under app/, src/, middleware.ts or next.config.* reads a feature from the environment (${files.length} files)`, problems.length === 0, problems.join("\n      "));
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
        if (mayAskServer(name, with_(needName, "off"))) wrong.push(`${name}: a page may ask while ${need} is off`);
        if (shownWithoutServer(name, with_(needName, "owner"))) wrong.push(`${name}: shown without a server while ${need} is "owner"`);
      }
      if (mayAskServer(name, with_(name, "off"))) wrong.push(`${name}: a page may ask while it is off`);
      if (!mayAskServer(name, with_(name, "owner"))) wrong.push(`${name}: a page may not ask while it is "owner" (the route decides)`);
      if (!mayAskServer(name, ALL_EVERYONE)) wrong.push(`${name}: a page may not ask while it is "everyone"`);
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
// e. A2I: an unapproved capability that is on stays behind the password gate and carries the testing notice
// ---------------------------------------------------------------------------------------------------------------------

function checkA2i(): void {
  console.log("\ne. A2I capabilities");
  const approved = (key: ScopeKey) => {
    const approval = (A2I_SCOPE[key] as { approval?: { approvedOn?: string; reference?: string; conditions?: string } }).approval;
    return Boolean(approval?.approvedOn && approval.reference && approval.conditions);
  };
  const keys = Object.keys(A2I_SCOPE) as ScopeKey[];
  const unapprovedTier = keys.filter((key) => A2I_SCOPE[key].tier === "needs-a2i-approval" && !approved(key));
  // On for anyone: "everyone", or "owner" (mayAskServer: no switch in its chain is "off").
  const unapprovedOn = unapprovedTier.filter((key) => mayAskServer(key));
  console.log(`      on (for everyone or the owner) without an A2I approval today: ${unapprovedOn.join(", ") || "none"}`);
  if (unapprovedOn.length) {
    const middleware = readFileSync(path.join(ROOT, "middleware.ts"), "utf8");
    check(
      "while an unapproved capability is on, the whole site is behind the password gate, which fails closed",
      middleware.includes("cs_site_access") && /SITE_ACCESS_PASSWORD/.test(middleware) && /[Ff]ails closed/.test(middleware),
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
  checkResolution();
  checkNotSwitches();
  checkA2i();
  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
