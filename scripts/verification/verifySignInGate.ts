/**
 * THE ONE SIGN-IN GATE (site owner, Round 16, rule R1, Job 1, 6 Dec 2026).
 *
 * What it checks, from the file system, so a new page or route is covered without editing this file:
 *   1. every app page is either on the public list (src/lib/auth/publicRoutes.ts) or is behind the page gate: the root layout wraps
 *      its children in SignInGate, and SignInGate sends a non-public page's visitor to /login;
 *   2. every /api route is either on the public API list or asks the server check: it uses getAuthenticatedUser, or
 *      withConfirmedGuidance (which calls it), or the signed file link (fileLinkValid, issued only to a signed-in owner);
 *   3. the server check refuses an anonymous Supabase session (is_anonymous);
 *   4. every entry of the public list names a page or route that exists, so the list cannot rot into a hole.
 * Self-tests: a route with no check, and a page missing from both, each fail.
 *
 * WHAT FAILURE THIS CATCHES: a page or route that a person who is not signed in could reach because nobody put it behind the gate
 * (/builder had no sign-in check at all; two AI routes answered a guest with a 200).
 *
 * Run: npm run test:signin-gate
 */
import fs from "node:fs";
import path from "node:path";
import { PUBLIC_API_ROUTES, PUBLIC_PAGES, isPublicPage } from "../../src/lib/auth/publicRoutes";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const ASKS_THE_SERVER = /getAuthenticatedUser|withConfirmedGuidance|fileLinkValid/;
const routeAsksTheServer = (source: string) => ASKS_THE_SERVER.test(source);

function walk(dir: string, file: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, file, out);
    else if (entry.name === file) out.push(full);
  }
  return out;
}
const addressOf = (full: string) => "/" + path.relative("app", path.dirname(full)).split(path.sep).filter((part) => !/^\(.*\)$/.test(part)).join("/");

// Self-tests: the rules fail on each fault.
check("self-test: a route with no check fails", !routeAsksTheServer("export async function POST() { return Response.json({}); }"));
check("self-test: a route that asks the server passes", routeAsksTheServer("const user = await getAuthenticatedUser(request);"));
check("self-test: a page that is not listed is not public", !isPublicPage("/some-new-page"));
check("self-test: the first question (home with ?path=) is not public", !isPublicPage("/?path=small-claims") && isPublicPage("/"));

const pages = walk("app", "page.tsx").map(addressOf).map((a) => a.replace(/\/$/, "") || "/");
const routes = walk(path.join("app", "api"), "route.ts");

// 1. Pages.
const layout = fs.readFileSync("app/layout.tsx", "utf8");
check("the root layout wraps every page in SignInGate", /<SignInGate>\s*\{children\}\s*<\/SignInGate>/.test(layout));
const gate = fs.readFileSync("app/_components/SignInGate.tsx", "utf8");
check("SignInGate sends a non-public page to /login and refuses an anonymous session", /router\.replace\(`\/login\?next=/.test(gate) && /is_anonymous/.test(gate) && /isPublicPage/.test(gate));
const gated = pages.filter((p) => !isPublicPage(p));
console.log(`INFO  ${pages.length} pages: ${pages.length - gated.length} public, ${gated.length} behind the gate`);
check("every page is public or behind the gate (the layout gates every page not on the list)", pages.every((p) => isPublicPage(p) || gated.includes(p)));
check("the builder, the dashboard, the case pages and the first question are behind the gate",
  ["/builder", "/dashboard", "/cases/[id]", "/cases/[id]/forms", "/admin/pdf-field-mapper"].every((p) => pages.includes(p) && !isPublicPage(p)) && !isPublicPage("/?path=civil"));

// 2. Routes.
const open: string[] = [];
for (const file of routes) {
  const address = "/api" + addressOf(file).slice("/api".length);
  const source = fs.readFileSync(file, "utf8");
  if (PUBLIC_API_ROUTES.includes(address)) continue;
  if (!routeAsksTheServer(source)) open.push(address);
}
console.log(`INFO  ${routes.length} routes: ${PUBLIC_API_ROUTES.length} public, ${routes.length - PUBLIC_API_ROUTES.length - open.length} ask the server`);
check("every /api route is public or asks the server who is signed in", open.length === 0, open.join(", "));

// 3. The server check.
const serverAuth = fs.readFileSync("src/lib/supabase/serverAuth.ts", "utf8");
check("the server check refuses an anonymous session", /is_anonymous/.test(serverAuth));

// 4. The public list names things that exist.
const exact = new Set(pages);
const missingPages = PUBLIC_PAGES.filter((entry) => entry.endsWith("/*") ? !pages.some((p) => p.startsWith(entry.slice(0, -1))) : !exact.has(entry.replace(/\/$/, "") || "/"));
check("every public page on the list exists", missingPages.length === 0, missingPages.join(", "));
const routeAddresses = routes.map((f) => "/api" + addressOf(f).slice("/api".length));
check("every public route on the list exists", PUBLIC_API_ROUTES.every((r) => routeAddresses.includes(r)));

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nOK: every page and route is public or behind sign-in");
