/**
 * SIGN-IN LISTENERS RUN OUTSIDE SUPABASE'S AUTH LOCK; THE DASHBOARD NEVER STAYS ON "LOADING YOUR CASES…" (reg6 R68,
 * 31 Dec 2026).
 *
 * reg6: after L-1's last page the dashboard stayed on "Loading your cases…" for over a minute, while S3's had loaded minutes
 * earlier on the same account (so not the number of cases). supabase-js runs an onAuthStateChange callback inside its
 * exclusive auth lock and warns that calling other client APIs from it "might cause a deadlock"; the dashboard's listener
 * started a load that calls supabase.auth.getUser(), as the case layout's and the intake's did. And nothing limited the wait.
 *
 * Checked:
 *   1. every listener on the shared client goes through src/lib/supabase/authChange.ts onAuthChange (no file calls
 *      onAuthStateChange on the shared client itself; a page with a client of its own, the admin mapper, is its own lock);
 *   2. onAuthChange runs the listener after the library's callback returns (so outside the lock), and never after it stops;
 *   3. the dashboard's load has a time limit that ends "Loading your cases…" with its could-not-be-loaded line (flowCopy.ts
 *      DASHBOARD_LOAD_FAILED), and a late answer still shows the cards and takes the line away.
 *
 * WHAT FAILURE THIS CATCHES: a listener that calls the client inside the lock again (a page held on its loading line for
 * good), or a dashboard that can wait forever.
 *
 * Run: npm run test:auth-listener
 */
import { readdirSync, readFileSync } from "node:fs";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures += 1;
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : ` :: ${detail}`}`);
}

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = `${dir}/${entry.name}`;
  if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(file);
  return /\.(ts|tsx)$/.test(entry.name) ? [file] : [];
});
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const files = [...walk("app"), ...walk("src")].map((file) => ({ file, text: code(readFileSync(file, "utf8")) }));

// 1. One listener.
{
  const direct = files.filter(({ file, text }) => file !== "src/lib/supabase/authChange.ts" && /\.auth\.onAuthStateChange\(/.test(text) && !/\bcreateClient\(/.test(text)).map(({ file }) => file);
  check("1: no file listens on the shared client except through onAuthChange (authChange.ts)", direct.length === 0, direct.join(", "));
  const using = files.filter(({ text }) => /\bonAuthChange\(/.test(text)).length;
  check(`1: the pages' listeners use onAuthChange (${using} files)`, using >= 5, `${using}`);
}

async function main() {
  // 2. Outside the lock: the listener runs after the library's callback has returned, and not after stopping.
  const { supabase } = await import("../../src/lib/supabase/client");
  const { onAuthChange } = await import("../../src/lib/supabase/authChange");
  type Callback = Parameters<typeof supabase.auth.onAuthStateChange>[0];
  let registered: Callback | null = null;
  let unsubscribed = 0;
  const original = supabase.auth.onAuthStateChange.bind(supabase.auth);
  (supabase.auth as unknown as { onAuthStateChange: unknown }).onAuthStateChange = (callback: Callback) => {
    registered = callback;
    return { data: { subscription: { id: "t", callback, unsubscribe: () => { unsubscribed += 1; } } } };
  };
  try {
    const heard: string[] = [];
    const stop = onAuthChange((event) => heard.push(event));
    const fire = registered as Callback | null;
    void fire?.("SIGNED_IN", null);
    check("2: the listener has not run while the library's callback is still running (inside its lock)", heard.length === 0, heard.join(","));
    await new Promise((resolve) => setTimeout(resolve, 5));
    check("2: it runs just after", heard.join(",") === "SIGNED_IN", heard.join(","));
    void fire?.("SIGNED_OUT", null);
    stop();
    await new Promise((resolve) => setTimeout(resolve, 5));
    check("2: once stopped it never runs, and the library's subscription is ended", heard.join(",") === "SIGNED_IN" && unsubscribed === 1, `${heard.join(",")} / ${unsubscribed}`);
  } finally {
    (supabase.auth as unknown as { onAuthStateChange: unknown }).onAuthStateChange = original;
  }

  // 3. The dashboard's time limit.
  const dashboard = code(readFileSync("app/dashboard/page.tsx", "utf8"));
  const load = /async function loadDashboard\(\)[\s\S]*?\n  \}\n/.exec(dashboard)?.[0] ?? "";
  check("3: the dashboard's load has a time limit that ends the loading line with DASHBOARD_LOAD_FAILED", /setTimeout\(/.test(load) && /setError\(DASHBOARD_LOAD_FAILED\)/.test(load) && /setLoading\(false\)/.test(load) && /DASHBOARD_LOAD_LIMIT_MS/.test(load), load ? "" : "loadDashboard not found");
  check("3: the limit is cleared when the load ends, however it ends", /finally\s*\{\s*clearTimeout\(/.test(load));
  check("3: a late answer clears the line when it shows the cards", /\} else \{\s*setError\(""\);/.test(dashboard));
  const limit = Number(/DASHBOARD_LOAD_LIMIT_MS = ([\d_]+)/.exec(dashboard)?.[1]?.replace(/_/g, "") ?? NaN);
  check("3: the limit is under the minute reg6 waited, and long enough for a slow connection", limit >= 10_000 && limit < 60_000, String(limit));
  check("3: the words are typed only in flowCopy.ts", !files.some(({ file, text }) => file !== "src/lib/case-system/copy/flowCopy.ts" && text.includes("Your cases could not be loaded")));

  console.log(failures ? `\n${failures} check(s) failed.` : "\nEvery sign-in listener runs outside the auth lock, and the dashboard never waits forever.");
  process.exit(failures ? 1 : 0);
}

void main();
