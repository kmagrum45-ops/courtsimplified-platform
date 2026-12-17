/**
 * OpenAI spending stays under control.
 *
 * WHAT IT CATCHES (2026-10-08: October's spend reached about $396 against a $100
 * budget, $205.76 of it prompt-cache WRITES that were almost never read back):
 *   - a call to a GPT-5.6+ model going out without prompt_cache_options, so the
 *     whole prompt is written to the cache at 1.25 times the input price;
 *   - a caller's own cache options being overwritten;
 *   - a model that rejects the option failing the call instead of dropping it;
 *   - token use (including cache writes) not being counted for the exam report;
 *   - a workflow that makes billed AI calls without first running the daily
 *     spend note (scripts/ai/spendGuard.mjs), or that note stopping a run
 *     (site owner, 2026-10-08: never stop work mid-way);
 *   - the billed CI suite running on code it already passed on, or without the
 *     spend check;
 *   - any billed step in CI (the safety regression, the ten-run "when it
 *     happened" check of 16 Dec 2026) not gated on the spend check, on not
 *     having passed on this code, and on credit; the ten-run check keyed on
 *     more than the files that decide that day (a fee change re-running it);
 *   - the walkthrough or nightly check (not tests of answer quality) running
 *     at full reasoning effort;
 *   - a test run's hard spending cap not stopping calls once reached, a call
 *     made after it, or the cap applying with none set (the live site);
 *   - the walkthrough running without its cap and token ledger, or the cost
 *     report mis-adding a run's tokens.
 *
 * COSTS NOTHING: no network; the OpenAI client is a fake.
 *
 * Run: npm run test:openai-cost
 */

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { rejectedDroppableParam } from "../../src/lib/case-system/aiModels";
import { SpendCapReached, assertUnderSpendCap, estimatedSpendUsd, forceNoStore, implicitCacheWriteModel, tokenUse, withoutCacheWrites } from "../../src/lib/case-system/openaiClient";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}

async function main() {
  console.log("\n1. No prompt-cache writes unless a caller asks for them");
  check("gpt-6.1-sol and gpt-5.6 write to the cache unless told not to", implicitCacheWriteModel("gpt-6.1-sol") && implicitCacheWriteModel("gpt-5.6") && implicitCacheWriteModel("gpt-7"));
  check("older models do not", !implicitCacheWriteModel("gpt-4o-mini") && !implicitCacheWriteModel("gpt-5.4") && !implicitCacheWriteModel(""));
  const sent = withoutCacheWrites({ model: "gpt-6.1-sol", messages: [] });
  check("a gpt-6.1-sol call asks for explicit caching with no breakpoint (nothing written)", JSON.stringify(sent.prompt_cache_options) === JSON.stringify({ mode: "explicit" }));
  check("an older model's call is left alone", !("prompt_cache_options" in withoutCacheWrites({ model: "gpt-4o-mini" })));
  const own = { mode: "explicit", ttl: "30m" };
  check("a caller's own cache options are kept", withoutCacheWrites({ model: "gpt-6.1-sol", prompt_cache_options: own }).prompt_cache_options === own);
  const rejected = Object.assign(new Error("Unrecognized request argument supplied: prompt_cache_options"), { status: 400 });
  check("a model that rejects the option has it dropped, not the call failed", rejectedDroppableParam(rejected, sent) === "prompt_cache_options");

  console.log("\n2. Every call through the client is sent that way, and counted");
  const seen: Record<string, unknown>[] = [];
  const fake = {
    chat: {
      completions: {
        create: async (body: Record<string, unknown>) => {
          seen.push(body);
          return { choices: [], usage: { prompt_tokens: 5000, completion_tokens: 800, prompt_tokens_details: { cached_tokens: 0, cache_write_tokens: 0 } } };
        },
      },
    },
  };
  const client = forceNoStore(fake);
  const before = { ...tokenUse };
  await client.chat.completions.create({ model: "gpt-6.1-sol", messages: [] });
  check("the request carries explicit caching and store: false", JSON.stringify(seen[0]?.prompt_cache_options) === '{"mode":"explicit"}' && seen[0]?.store === false);
  check("its tokens are counted", tokenUse.calls === before.calls + 1 && tokenUse.input === before.input + 5000 && tokenUse.output === before.output + 800);

  console.log("\n3. The daily spend check runs before every billed AI run");
  const workflows = readdirSync(path.join(ROOT, ".github/workflows")).filter((file) => file.endsWith(".yml"));
  const unguarded: string[] = [];
  for (const file of workflows) {
    const text = readFileSync(path.join(ROOT, ".github/workflows", file), "utf8");
    if (!text.includes("secrets.OPENAI_API_KEY") || file === "courtsimplified-ci.yml") continue;
    const guard = text.indexOf("spendGuard.mjs");
    const install = text.indexOf("npm ci");
    if (guard < 0 || (install >= 0 && guard > install)) unguarded.push(file);
  }
  check("every AI workflow checks today's spend before installing and running", unguarded.length === 0, unguarded.join(", "));
  const ci = readFileSync(path.join(ROOT, ".github/workflows/courtsimplified-ci.yml"), "utf8");
  const billed = ci.slice(ci.indexOf("- name: Safety pass regression (real"));
  check(
    "CI's billed suite runs only after the spend check and only on AI code it has not passed on",
    /steps\.spend\.outcome == 'success'/.test(billed.split("\n")[1] ?? "") && /safety-passed\.outputs\.cache-hit != 'true'/.test(billed.split("\n")[1] ?? ""),
  );
  // The billed suite is keyed on the code it runs (2026-10-08): a change to the
  // safety pass re-runs it; a change to a fee table does not.
  const closure = (await import("../../scripts/ai/importClosureHash.mjs")) as { importClosure: (entries: string[]) => string[] };
  // Forward slashes: on Windows path.relative gives backslashes, and this check failed there while passing in CI (16 Dec 2026).
  const files = closure.importClosure(["scripts/verification/verifySafetyPassRegression.ts"]).map((file) => path.relative(ROOT, file).split(path.sep).join("/"));
  check(
    "the billed suite's key covers the safety pass and the OpenAI client, and not unrelated content",
    files.includes("src/lib/case-system/intake/safetyPass.ts") && files.includes("src/lib/case-system/openaiClient.ts") && !files.includes("src/lib/content-library/nextStepPractical.ts"),
    files.join(", "),
  );
  check("CI keys the billed suite on that closure", /importClosureHash\.mjs/.test(ci) && /ai-passed-safety-regression-\$\{\{ steps\.safety-code\.outputs\.hash \}\}/.test(ci));
  // An empty balance postpones the suite, never waives it: no pass is recorded.
  const credit = (await import("../../scripts/ai/openaiCredit.mjs")) as { quotaExhausted: (status: number, body: unknown) => boolean };
  check("an empty balance is told apart from any other failure", credit.quotaExhausted(429, { error: { code: "insufficient_quota" } }) &&
      credit.quotaExhausted(429, { error: { message: "You have no credits remaining. Add credits to continue using the API." } }) &&
      !credit.quotaExhausted(429, { error: { code: "rate_limit_exceeded", message: "Rate limit reached" } }) &&
      !credit.quotaExhausted(500, {}));
  const recordStep = ci.slice(ci.indexOf("- name: Record that the safety regression passed"));
  check(
    "with no credit the suite is skipped with a warning and NO pass is recorded",
    /credit != 'no'/.test(billed.split("\n")[1] ?? "") && /credit != 'no'/.test(recordStep.split("\n")[1] ?? "") && /Safety regression postponed/.test(ci),
  );
  // Every billed step in CI, not only the safety regression (site owner, 16 Dec 2026: the ten-run "when it happened"
  // check joined it): a step whose command runs a billed suite or eval is gated on the spend check, on not having passed
  // on this code already, and on the account having credit. A new billed step without those gates fails here.
  const steps = ci.split(/\n(?=      - )/);
  // Billed: a command line (not a warning's echo) running the safety regression, or an eval run with --confirm (the
  // billed evals run nothing without it; eval:free-finish-line, free, takes none).
  const billedSteps = steps.filter((step) => step.split("\n").some((line) => !/\becho\b/.test(line) && /npm run (?:test:safety-regression\b|eval:[\w-]+ -- (?:.* )?--confirm\b)/.test(line)));
  const ungated = billedSteps.filter((step) => {
    const condition = step.match(/\n\s+if: (.*)/)?.[1] ?? "";
    return !/\.outcome == 'success'/.test(condition) || !/cache-hit != 'true'/.test(condition) || !/credit != 'no'/.test(condition);
  });
  check(
    "every billed step in CI runs only after the spend check, on code it has not passed on, and with credit",
    billedSteps.length >= 2 && ungated.length === 0,
    `${billedSteps.length} billed steps; ungated: ${ungated.map((step) => step.match(/- name: (.*)/)?.[1] ?? step.slice(0, 80)).join(" | ")}`,
  );
  // The ten-run "when it happened" check is keyed on the files that decide that day, not on its whole import closure
  // (about 370 files with the fee table): a change to the reading re-runs it; a fee change does not.
  const whenKey = (await import("../../scripts/ai/whenHappenedKey.mjs")) as { WHEN_HAPPENED_KEY_FILES: string[]; whenHappenedKey: () => string };
  const keyFiles = whenKey.WHEN_HAPPENED_KEY_FILES;
  check(
    "the when-it-happened key covers the reading's instructions, its checks, the setter and the cross-check, and not unrelated content",
    ["src/lib/case-system/understanding/understandCase.ts", "src/lib/case-system/caseFile/readingStated.ts", "src/lib/case-system/flow/storyStated.ts", "src/lib/case-system/caseFile/limitationStart.ts", "scripts/eval/whenHappenedStability.ts"].every((file) => keyFiles.includes(file)) &&
      !keyFiles.some((file) => /nextStepPractical|court-fees|stageMap/.test(file)),
    keyFiles.join(", "),
  );
  check("the when-it-happened key hashes every listed file (none missing)", /^[0-9a-f]{64}$/.test(whenKey.whenHappenedKey()));
  check("CI keys the ten-run check on that list", /whenHappenedKey\.mjs/.test(ci) && /ai-passed-when-happened-\$\{\{ steps\.when-code\.outputs\.hash \}\}/.test(ci) && /When it happened check postponed/.test(ci));
  // Cast: Next.js types require NODE_ENV on every env object; this run deliberately passes PATH only (no keys).
  const noKey = spawnSync(process.execPath, [path.join(ROOT, "scripts/ai/spendGuard.mjs")], { env: { PATH: process.env.PATH ?? "" } as unknown as NodeJS.ProcessEnv, encoding: "utf8" });
  check("with no admin key the note says so and the run continues (never stops work)", noKey.status === 0 && /OPENAI_ADMIN_KEY/.test(noKey.stdout));
  const guard = await import("../../scripts/ai/spendGuard.mjs");
  check("today's costs are summed", guard.sumCosts({ data: [{ results: [{ amount: { value: 3.5 } }, { amount: { value: 1.25 } }] }] }) === 4.75);
  check("today starts at midnight Toronto time", new Date(guard.torontoMidnight(new Date("2026-10-08T14:00:00Z")) * 1000).toISOString() === "2026-10-08T04:00:00.000Z");

  console.log("\n4. Checks that are not about answer quality think less, and are not re-run on code they passed");
  for (const name of ["courtsimplified-walkthrough.yml", "courtsimplified-nightly-ai.yml"]) {
    const text = readFileSync(path.join(ROOT, ".github/workflows", name), "utf8");
    check(`${name} runs at low effort unless asked for more`, /AI_EFFORT_DEEP: (?:low|\$\{\{ inputs\.effort == 'medium' && 'medium' \|\| 'low' \}\})/.test(text) && /AI_EFFORT_STANDARD: low/.test(text));
  }
  for (const name of ["courtsimplified-walkthrough.yml", "courtsimplified-nightly-ai.yml", "courtsimplified-story-review.yml", "courtsimplified-retrieval-eval.yml", "courtsimplified-coverage.yml"]) {
    const text = readFileSync(path.join(ROOT, ".github/workflows", name), "utf8");
    check(`${name} skips code it already passed on`, text.includes("needs.gate.outputs.run == 'true'") && text.includes("actions/cache/save@v4"));
  }

  console.log("\n5. A test run's hard spending cap (2026-10-09)");
  const saved = { ...tokenUse };
  const savedCap = process.env.AI_SPEND_CAP_USD;
  check("estimated at $2 / $10 per million by default", Math.abs(estimatedSpendUsd({ input: 1_000_000, output: 100_000 }) - 3) < 1e-9);
  delete process.env.AI_SPEND_CAP_USD;
  tokenUse.input = 50_000_000;
  let livesFree = true;
  try {
    assertUnderSpendCap();
  } catch {
    livesFree = false;
  }
  check("no cap set (the live site): never stops a call", livesFree);
  process.env.AI_SPEND_CAP_USD = "4";
  tokenUse.input = 1_000_000;
  tokenUse.output = 0;
  let under = true;
  try {
    assertUnderSpendCap();
  } catch {
    under = false;
  }
  check("under the cap: calls go ahead", under);
  tokenUse.input = 2_000_000;
  let calledAfterCap = false;
  const capped = forceNoStore({
    chat: { completions: { create: async (_body: Record<string, unknown>) => { calledAfterCap = true; return { choices: [] }; } } },
  });
  const outcome = await capped.chat.completions.create({ model: "gpt-6.1-sol", messages: [] }).then(() => "made", (error: unknown) => (error instanceof SpendCapReached ? "stopped" : "other"));
  check("at the cap: the call is refused before it is made", outcome === "stopped" && !calledAfterCap);
  Object.assign(tokenUse, saved);
  if (savedCap === undefined) delete process.env.AI_SPEND_CAP_USD;
  else process.env.AI_SPEND_CAP_USD = savedCap;
  const walk = readFileSync(path.join(ROOT, ".github/workflows/courtsimplified-walkthrough.yml"), "utf8");
  check("the walkthrough runs with a cap and a token ledger, and reports its cost", /AI_SPEND_CAP_USD: \$\{\{ inputs\.cap_per_share \}\}/.test(walk) && /AI_TOKEN_LEDGER:/.test(walk) && /costReport\.mjs/.test(walk));
  const report = (await import("../../scripts/ai/costReport.mjs")) as { summarize: (lines: { file: string; text: string }[], prices?: { input: number; output: number }) => { total: { calls: number; input: number; output: number }; dollars: (use: { input: number; output: number }) => number } };
  const summary = report.summarize([
    { file: "tokens-share-1.jsonl", text: '{"model":"m","input":1000000,"output":0}\n{"model":"m","input":0,"output":100000}\nnot json\n' },
    { file: "tokens-critic.jsonl", text: '{"model":"m","input":500000,"output":50000}\n' },
  ]);
  check("the cost report adds every ledger and skips broken lines", summary.total.calls === 3 && summary.total.input === 1_500_000 && Math.abs(summary.dollars(summary.total) - 4.5) < 1e-9);

  console.log(failures ? `\n${failures} check(s) FAILED.` : "\nAll checks passed.");
  process.exitCode = failures ? 1 : 0;
}

void main();
