/**
 * THE SITE'S DAILY SPENDING LIMIT FOR AI HELP REFUSES CALLS BEFORE THEY ARE MADE (site owner, 10 Nov 2026).
 *
 * A fake OpenAI client (counts its calls, answers 1,000 input and 1,000 output tokens, $0.012 at the default prices) is
 * wrapped by the site's own client wrapper (openaiClient.ts forceNoStore), exactly as createOpenAIClient wraps the real
 * one, and asked as different people:
 *   1. a signed-in person over their day's limit: their next calls make 0 calls, and say the owner's words;
 *   2. a person's hourly burst limit inside the day;
 *   3. one address with several accounts shares one address limit (several accounts do not get several budgets);
 *   4. the site-wide day: guests and signed-in people together;
 *   5. the next Toronto day starts again (and the next hour, for the burst limit);
 *   6. the harness test accounts and terminal scripts are exempt only outside production; AI_RATE_LIMITS=off likewise;
 *   7. a second server instance's spend (the shared count) refuses here too;
 *   8. the owner's limits when no variable is set ($50 the site's day since 29 Dec 2026);
 *  10. a server logs, once, the limits it read and how many accounts are exempt (never an id), so production can be seen
 *      to read them;
 *   9. an account named in AI_LIMIT_EXEMPT_USER_IDS (the test account and the owner's, 29 Dec 2026) is never limited,
 *      on production too, and counts toward no total (person, address or site): its spend goes to its own record and
 *      each call logs its cost without the id; the site's day says the site is busy, not the per-person words; a
 *      refusal logs its kind.
 * Costs nothing: no network, no database, no AI.
 *
 * WHAT FAILURE THIS CATCHES: a signed-in person, or one person with several accounts, running up the OpenAI bill
 * without limit; or a test flag that lifts the limit on the live site.
 *
 * Run: npm run test:ai-spend-limit
 */
import { forceNoStore } from "../../src/lib/case-system/openaiClient";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const WORDS = "You've reached today's limit for AI help. Your case is saved. The rest of the site still works, and AI help is back tomorrow.";
const quietError = console.error;
console.error = (...args: unknown[]) => { if (!String(args[0] ?? "").includes("[aiCallLog]")) quietError(...args); };

type Limit = typeof import("../../src/lib/security/aiSpendLimit");
// Loaded only if it exists, so this suite runs (and fails) on code that has no limit at all.
let limit: Limit | null = null;

function fakeClient() {
  const counter = { calls: 0 };
  const client = forceNoStore({
    chat: { completions: { create: async () => { counter.calls += 1; return { model: "gpt-6.1-sol", choices: [{ message: { content: "ok" } }], usage: { prompt_tokens: 1000, completion_tokens: 1000 } }; } } },
  });
  return { counter, client: client as unknown as { chat: { completions: { create: (body: unknown) => Promise<unknown> } } } };
}

type Asker = { userId?: string | null; visitor?: string | null; harness?: boolean; inRequest?: boolean };
async function ask(client: ReturnType<typeof fakeClient>["client"], asker: Asker, times: number): Promise<{ refused: number; words: Set<string> }> {
  let refused = 0;
  const words = new Set<string>();
  for (let i = 0; i < times; i++) {
    const call = () => client.chat.completions.create({ model: "gpt-6.1-sol", messages: [{ role: "user", content: "hello" }] });
    try {
      if (limit) await limit.withAiAskerForTests(asker, call);
      else await call();
    } catch (error) {
      refused += 1;
      words.add(error instanceof Error ? error.message : String(error));
    }
  }
  return { refused, words };
}

const LIMIT_VARIABLES = ["AI_USER_DAILY_USD", "AI_USER_HOURLY_USD", "AI_IP_DAILY_USD", "AI_SITE_DAILY_USD", "AI_RATE_LIMITS", "VERCEL_ENV", "NEXT_PUBLIC_VERCEL_ENV", "AI_PRICE_INPUT_PER_M", "AI_PRICE_OUTPUT_PER_M", "AI_SPEND_CAP_USD", "AI_LIMIT_EXEMPT_USER_IDS"];
function scenario(env: Record<string, string>) {
  for (const name of LIMIT_VARIABLES) delete process.env[name];
  Object.assign(process.env, env);
  limit?.resetSpendMemory();
  limit?.setSpendStoreForTests(null);
}

async function main() {
limit = await import("../../src/lib/security/aiSpendLimit").catch(() => null);
check("the shared limiter exists (src/lib/security/aiSpendLimit.ts)", Boolean(limit));

// 1. A person's day: $0.03 allows three $0.012 calls (0, 0.012, 0.024 spent before each), then none.
scenario({ AI_USER_DAILY_USD: "0.03" });
{
  const { counter, client } = fakeClient();
  const result = await ask(client, { userId: "user-1", visitor: "visitor-1" }, 6);
  check("1. a person over their day's limit: their further calls make 0 calls (3 of 6 made)", counter.calls === 3, `calls made: ${counter.calls}`);
  check("1. a refused call says the owner's words", result.refused === 3 && result.words.size === 1 && result.words.has(WORDS), JSON.stringify([...result.words]));
  const other = await ask(client, { userId: "user-2", visitor: "visitor-2" }, 1);
  check("1. another person is not refused for the first person's spend", other.refused === 0 && counter.calls === 4, `calls: ${counter.calls}`);
}

// 2. A person's hourly burst: $0.02 an hour allows two calls in the hour.
scenario({ AI_USER_HOURLY_USD: "0.02" });
{
  const { counter, client } = fakeClient();
  await ask(client, { userId: "user-3", visitor: "visitor-3" }, 5);
  check("2. a person's hourly burst limit (2 of 5 made)", counter.calls === 2, `calls made: ${counter.calls}`);
}

// 3. One address, several accounts: $0.03 for the address across every account.
scenario({ AI_IP_DAILY_USD: "0.03" });
{
  const { counter, client } = fakeClient();
  for (const user of ["user-4", "user-5", "user-6", "user-7", "user-8"]) await ask(client, { userId: user, visitor: "shared-visitor" }, 1);
  check("3. one address with five accounts gets one address budget (3 of 5 made)", counter.calls === 3, `calls made: ${counter.calls}`);
  await ask(client, { userId: null, visitor: "shared-visitor" }, 1);
  check("3. a guest at that address is refused too", counter.calls === 3, `calls made: ${counter.calls}`);
}

// 4. The site's day: $0.03 for guests and signed-in people together.
scenario({ AI_SITE_DAILY_USD: "0.03" });
{
  const { counter, client } = fakeClient();
  await ask(client, { userId: null, visitor: "guest-a" }, 1);
  await ask(client, { userId: "user-9", visitor: "visitor-9" }, 1);
  await ask(client, { userId: null, visitor: "guest-b" }, 1);
  await ask(client, { userId: "user-10", visitor: "visitor-10" }, 2);
  check("4. the site-wide day covers guests and signed-in people together (3 of 5 made)", counter.calls === 3, `calls made: ${counter.calls}`);
  // The whole site's day says the site is busy, never the per-person words (site owner, 29 Dec 2026).
  const busy = await ask(client, { userId: "user-16", visitor: "visitor-16" }, 1);
  const busyWords = limit ? (await import("../../src/lib/security/limitWords")).SITE_BUSY_WORDS : "";
  check("4. a refusal by the site's day says the site is busy today, not the per-person words", busy.refused === 1 && busy.words.has(busyWords) && !busy.words.has(WORDS) && /busy today/.test(busyWords), JSON.stringify([...busy.words]));
}

// 5. The next Toronto day starts again; so does the next hour for the burst limit.
scenario({ AI_USER_DAILY_USD: "0.03" });
if (limit) {
  const asker = { inRequest: true, userId: "user-11", visitor: "visitor-11", harness: false };
  // 11:30 p.m. in Toronto on 9 Nov (04:30 UTC on 10 Nov), and 12:30 a.m. on 10 Nov in Toronto.
  const lateNight = Date.parse("2026-11-10T04:30:00Z");
  const afterMidnight = Date.parse("2026-11-10T05:30:00Z");
  const decision = await limit.checkAiSpend({ asker, now: lateNight });
  if (decision.allowed) await limit.recordAiSpend(decision.buckets, 0.05);
  const same = await limit.checkAiSpend({ asker, now: lateNight + 20 * 60_000 });
  const next = await limit.checkAiSpend({ asker, now: afterMidnight });
  check("5. spent at 11:30 p.m. Toronto: refused at 11:50 p.m.", !same.allowed);
  check("5. allowed again after midnight in Toronto (the next day)", next.allowed);
  scenario({ AI_USER_HOURLY_USD: "0.03" });
  const hourDecision = await limit.checkAiSpend({ asker, now: lateNight });
  if (hourDecision.allowed) await limit.recordAiSpend(hourDecision.buckets, 0.05);
  check("5. the burst limit: refused in the same hour, allowed in the next", !(await limit.checkAiSpend({ asker, now: lateNight + 10 * 60_000 })).allowed && (await limit.checkAiSpend({ asker, now: lateNight + 40 * 60_000 })).allowed);
} else check("5. the next day starts again", false, "no limiter");

// 6. Exemptions: only outside production.
scenario({ AI_SITE_DAILY_USD: "0.03" });
{
  const { counter, client } = fakeClient();
  await ask(client, { userId: "harness-1", visitor: "visitor-h", harness: true }, 5);
  check("6. a harness test account is exempt outside production (5 of 5 made)", counter.calls === 5, `calls made: ${counter.calls}`);
  await ask(client, { inRequest: false }, 5);
  check("6. a terminal script (no web request) is exempt outside production", counter.calls === 10, `calls made: ${counter.calls}`);
}
scenario({ AI_SITE_DAILY_USD: "0.03", VERCEL_ENV: "production" });
{
  const { counter, client } = fakeClient();
  await ask(client, { userId: "harness-2", visitor: "visitor-h2", harness: true }, 5);
  check("6. production never honours the harness flag (3 of 5 made)", counter.calls === 3, `calls made: ${counter.calls}`);
  scenario({ AI_SITE_DAILY_USD: "0.03", NEXT_PUBLIC_VERCEL_ENV: "production" });
  const second = fakeClient();
  await ask(second.client, { inRequest: false }, 5);
  check("6. on production a call outside a web request still counts against the site's day (3 of 5 made)", second.counter.calls === 3, `calls made: ${second.counter.calls}`);
}
scenario({ AI_USER_DAILY_USD: "0.03", AI_RATE_LIMITS: "off" });
{
  const { counter, client } = fakeClient();
  await ask(client, { userId: "user-12", visitor: "visitor-12" }, 5);
  check("6. AI_RATE_LIMITS=off lifts the limit outside production", counter.calls === 5, `calls made: ${counter.calls}`);
}
scenario({ AI_USER_DAILY_USD: "0.03", AI_RATE_LIMITS: "off", VERCEL_ENV: "production" });
{
  const { counter, client } = fakeClient();
  await ask(client, { userId: "user-13", visitor: "visitor-13" }, 5);
  check("6. AI_RATE_LIMITS=off is ignored on production", counter.calls === 3, `calls made: ${counter.calls}`);
}

// 7. The shared count: another instance has spent the person's day; this instance's memory is empty.
scenario({ AI_USER_DAILY_USD: "0.03" });
if (limit) {
  const spent: Record<string, number> = {};
  limit.setSpendStoreForTests({
    read: async (keys) => Object.fromEntries(keys.map((key) => [key, spent[key] ?? 0])),
    add: async (key, _hourly, micros) => { spent[key] = (spent[key] ?? 0) + micros; },
  });
  const { counter, client } = fakeClient();
  await ask(client, { userId: "user-14", visitor: "visitor-14" }, 3);
  limit.resetSpendMemory();
  await ask(client, { userId: "user-14", visitor: "visitor-14" }, 2);
  check("7. another instance's spend, in the shared count, refuses here (3 of 5 made)", counter.calls === 3, `calls made: ${counter.calls}`);
  limit.setSpendStoreForTests({ read: async () => null, add: async () => { throw new Error("down"); } });
  limit.resetSpendMemory();
  const down = fakeClient();
  await ask(down.client, { userId: "user-15", visitor: "visitor-15" }, 5);
  check("7. the shared count unreachable: the memory count still limits (never \"no limit\")", down.counter.calls === 3, `calls made: ${down.counter.calls}`);
} else check("7. the shared count", false, "no limiter");

// 8. The owner's limits (10 Nov 2026) when no variable is set, and each variable still overrides its own limit.
if (limit) {
  const defaults = limit.spendLimits({});
  const owner = { "user-daily": 4, "user-hourly": 1.5, "ip-daily": 6, "site-daily": 50 };
  check("8. with no variable set: $4 a day and $1.50 an hour a person, $6 a day an address, $50 a day the site (owner, 29 Dec 2026)", JSON.stringify(defaults) === JSON.stringify(owner), JSON.stringify(defaults));
  const set = limit.spendLimits({ AI_USER_DAILY_USD: "3", AI_USER_HOURLY_USD: "1", AI_IP_DAILY_USD: "5", AI_SITE_DAILY_USD: "12" });
  check("8. each variable sets its own limit", JSON.stringify(set) === JSON.stringify({ "user-daily": 3, "user-hourly": 1, "ip-daily": 5, "site-daily": 12 }), JSON.stringify(set));
  // The site's day is one row of the project's own ai_rate_limits table (each project has its own database).
  const buckets = limit.bucketsFor({ inRequest: true, userId: null, visitor: null, harness: false }, Date.UTC(2026, 10, 10, 17));
  check("8. the site's day is one bucket in the project's own count, never a per-server or per-instance one", buckets.length === 1 && buckets[0].kind === "site-daily" && /^\$s:\d{4}-\d{2}-\d{2}$/.test(buckets[0].key), JSON.stringify(buckets));
} else check("8. the owner's limits", false, "no limiter");

// 9. The exempt accounts (AI_LIMIT_EXEMPT_USER_IDS), on production: no per-person or per-address limit, the site's day still.
scenario({ AI_USER_DAILY_USD: "0.03", AI_USER_HOURLY_USD: "0.03", AI_IP_DAILY_USD: "0.03", AI_LIMIT_EXEMPT_USER_IDS: " test-account , other ", VERCEL_ENV: "production" });
{
  const { counter, client } = fakeClient();
  const warned: string[] = [];
  const quietWarn = console.warn;
  console.warn = (...args: unknown[]) => { warned.push(args.map(String).join(" ")); };
  await ask(client, { userId: "test-account", visitor: "visitor-t" }, 6);
  check("9. on production an exempt account is not stopped by the person's day, hour or address (6 of 6 made)", counter.calls === 6, `calls made: ${counter.calls}`);
  await ask(client, { userId: "someone", visitor: "visitor-t" }, 2);
  check("9. the exempt account spent nothing of the address's day: someone else there makes their calls (2 of 2 made)", counter.calls === 8, `calls made: ${counter.calls}`);
  await ask(client, { userId: "someone", visitor: "visitor-t" }, 3);
  check("9. ... and is stopped at their own limits (1 of 3 more made)", counter.calls === 9, `calls made: ${counter.calls}`);
  console.warn = quietWarn;
  check("9. a refusal logs its kind and nothing else", warned.some((line) => /AI limit reached: (user-daily|user-hourly|ip-daily)$/.test(line)) && !warned.some((line) => /someone|visitor-t/.test(line)), JSON.stringify(warned));
}
// The owner, 29 Dec 2026: "Calls by exempt accounts don't count toward the per-address or whole-site totals (their
// spend is still logged and reported by account)".
scenario({ AI_SITE_DAILY_USD: "0.03", AI_IP_DAILY_USD: "0.03", AI_LIMIT_EXEMPT_USER_IDS: "test-account,owner-account", VERCEL_ENV: "production" });
{
  const { counter, client } = fakeClient();
  const infos: string[] = [];
  const realInfo = console.info;
  console.info = (...parts: unknown[]) => { infos.push(parts.map(String).join(" ")); };
  await ask(client, { userId: "test-account", visitor: "visitor-t2" }, 4);
  await ask(client, { userId: "owner-account", visitor: "visitor-t2" }, 4);
  console.info = realInfo;
  check("9. two exempt accounts are never stopped by the site's day (8 of 8 made, over the $0.03 site limit)", counter.calls === 8, `calls made: ${counter.calls}`);
  await ask(client, { userId: "someone", visitor: "visitor-t2" }, 2);
  check("9. their spend counted toward neither the site's day nor the address's: someone else at that address makes their calls (2 of 2 more made)", counter.calls === 10, `calls made: ${counter.calls}`);
  const costLines = infos.filter((line) => /^\[aiSpendLimit\] exempt account call: \$\d+\.\d{4}, counted toward no limit$/.test(line));
  check("9. each exempt call logs its cost (8 lines), never the account id", costLines.length === 8 && !infos.some((line) => /test-account|owner-account/.test(line)), JSON.stringify(infos));
}
if (limit) {
  const day = Date.UTC(2026, 11, 29, 17);
  const exempt = limit.bucketsFor({ inRequest: true, userId: "owner-account", visitor: "visitor-x", harness: false }, day, { AI_LIMIT_EXEMPT_USER_IDS: "owner-account" });
  check("9. an exempt account's spend is recorded by account and day (its own $x row) and in no limit's bucket", exempt.length === 1 && exempt[0].kind === "exempt-account" && exempt[0].key === "$x:owner-account:2026-12-29", JSON.stringify(exempt));
  const plain = limit.bucketsFor({ inRequest: true, userId: "someone", visitor: "visitor-x", harness: false }, day, { AI_LIMIT_EXEMPT_USER_IDS: "owner-account" });
  check("9. anyone else still counts toward the site's day, the address's day and their own day and hour", plain.map((bucket) => bucket.kind).join(",") === "site-daily,ip-daily,user-daily,user-hourly", JSON.stringify(plain));
}
if (limit) {
  const ids = limit.exemptUserIds({ AI_LIMIT_EXEMPT_USER_IDS: "" });
  check("9. no setting: nobody is exempt", ids.size === 0);
  const source = (await import("node:fs")).readFileSync("src/lib/security/aiSpendLimit.ts", "utf8");
  check("9. no account id is typed in the code (a UUID)", !/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(source));
}

// 10. Production can be seen to read the settings (site owner, 29 Dec 2026): one line per server instance, with the dollar
// limits and how many accounts are exempt, never an account id.
if (limit) {
  const id = "0c2f5d1e-7a4b-4c3d-9e8f-123456789abc";
  const line = limit.limitSettingsLine({ AI_SITE_DAILY_USD: "50", AI_LIMIT_EXEMPT_USER_IDS: `${id}, other-id` });
  check("10. the settings line names the whole site's $50 and 2 exempt accounts", /whole site \$50 a day/.test(line) && /exempt accounts: 2$/.test(line), line);
  check("10. the settings line never names an account id", !line.includes(id) && !line.includes("other-id"), line);
  const infos: string[] = [];
  const realInfo = console.info;
  console.info = (...parts: unknown[]) => { infos.push(parts.join(" ")); };
  try {
    limit.resetLimitSettingsLogForTests();
    const env = { AI_SITE_DAILY_USD: "50", AI_LIMIT_EXEMPT_USER_IDS: id };
    const asker = { inRequest: true, userId: "someone", visitor: "visitor-log", harness: false };
    await limit.checkAiSpend({ env, asker });
    await limit.checkAiSpend({ env, asker });
  } finally {
    console.info = realInfo;
  }
  const settings = infos.filter((text) => text.startsWith("[aiSpendLimit] limits read:"));
  check("10. a server logs the settings once, on its first check", settings.length === 1 && /exempt accounts: 1$/.test(settings[0]), JSON.stringify(infos));
}

scenario({});
console.log(failures ? `\n${failures} check(s) failed.` : "\nThe daily limit for AI help refuses calls before they are made.");
process.exit(failures ? 1 : 0);
}
void main();
