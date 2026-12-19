/**
 * THE ONE SIGN-IN GATE, LIVE (site owner, Round 16, 6 Dec 2026, rule R1 and Job 1).
 *
 * Against a Vercel preview, in a real browser that is NOT signed in (it holds only the site-password cookie, which is a
 * separate gate), this opens every app page and calls every /api route, and records what happened:
 *   - a page on the public list (src/lib/auth/publicRoutes.ts) must open and stay where it is;
 *   - every other page must send the browser to /login;
 *   - every /api route not on the public list must answer 401 (or 403/404 for the signed file link) and do no work.
 * Pages and routes are read from the file system (app/**), so a new page or route is tested without editing this file.
 * Output: <output>/signin-gate.md, one row per page and route: what was seen, PASS or FAIL.
 *
 * WHAT FAILURE THIS CATCHES: a page or route that a person who is not signed in can reach (/builder had no sign-in check at
 * all; /api/case/understand and /api/classify-court-path answered 200 to a guest).
 *
 * Run: LIVE_SPEC=signin-gate bash scripts/browser/liveRun.sh <preview> <out> "" .env.local
 * No account is created: this spec never signs in.
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { grantSiteAccess } from "../harness/siteAccess";
import { PUBLIC_API_ROUTES, isPublicPage } from "../../../src/lib/auth/publicRoutes";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const ID = "00000000-0000-0000-0000-000000000000";

function walk(dir: string, file: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, file, out);
    else if (entry.name === file) out.push(full);
  }
  return out;
}
function address(full: string, file: string): string {
  const rel = path.relative(path.resolve("app"), path.dirname(full)).split(path.sep).filter((part) => !/^\(.*\)$/.test(part)).join("/");
  return ("/" + rel).replace(/\[[^\]]+\]/g, ID).replace(/\/$/, "") || "/";
}

const PAGES = [...new Set([...walk("app", "page.tsx").filter((f) => !f.includes(`${path.sep}api${path.sep}`)).map((f) => address(f, "page.tsx")),
  "/?path=small-claims", "/?path=civil", "/?path=family"])].sort();
/**
 * The routes this spec does not check, by design, and the only ones (owner, 18 Dec 2026: a row is never skipped unless it does
 * not apply by design, listed in one place): each is written to the table as "does not apply", with why.
 */
const DOES_NOT_APPLY: Readonly<Record<string, string>> = { "/api/site-access": "the site-password gate's own route: it is answered before sign-in by design" };
const ROUTES = walk(path.join("app", "api"), "route.ts").map((f) => address(f, "route.ts")).sort();

const rows: string[] = [];
const failures: string[] = [];


test("every page: public ones open, every other one goes to sign-in", async ({ page }) => {
  test.setTimeout(900_000);
  await grantSiteAccess(page);
  for (const target of PAGES) {
    const expectPublic = isPublicPage(target);
    const response = await page.goto(target, { waitUntil: "domcontentloaded" }).catch(() => null);
    const status = response?.status() ?? 0;
    // A page that should go to sign-in and never does fails its row with that reason in plain words (owner, 18 Dec 2026).
    const reachedSignIn = expectPublic || (await page.waitForURL(/\/login/, { timeout: 20_000 }).then(() => true, () => false));
    if (expectPublic) await page.waitForTimeout(1500);
    const landed = new URL(page.url());
    const where = landed.pathname + landed.search;
    const ok = expectPublic ? landed.pathname === new URL(target, "http://x").pathname && (status < 400 || target.includes(ID)) : landed.pathname === "/login";
    rows.push(`| page | ${target} | ${where} (${status}) | ${ok ? "PASS" : "FAIL"} | ${reachedSignIn ? `should be ${expectPublic ? "public" : "sign-in"}` : "never went to the sign-in page within 20 seconds"} |`);
    if (!ok) failures.push(`page ${target}`);
  }
  fs.mkdirSync(test.info().outputDir, { recursive: true });
  fs.writeFileSync(test.info().outputPath("signin-gate-pages.md"), rows.join("\n") + "\n");
  expect(failures.filter((f) => f.startsWith("page ")), "pages reachable without signing in").toEqual([]);
});

test("every /api route: not signed in gets 401 and no work", async ({ page }) => {
  test.setTimeout(600_000);
  await grantSiteAccess(page);
  for (const route of ROUTES) {
    if (DOES_NOT_APPLY[route]) { rows.push(`| api | ${route} | does not apply | - | ${DOES_NOT_APPLY[route]} |`); continue; }
    const expectPublic = PUBLIC_API_ROUTES.includes(route);
    const methods = route.includes("workspace/documents/file") ? ["GET"] : ["POST", "GET"];
    for (const method of methods) {
      const response = await page.request.fetch(route.includes("workspace/documents/file") ? `${route}/x?exp=1&sig=x` : route, { method, data: method === "POST" ? {} : undefined, failOnStatusCode: false });
      const status = response.status();
      const body = (await response.text()).slice(0, 120).replace(/\s+/g, " ").replace(/\|/g, "/");
      if (status === 405) { rows.push(`| api | ${method} ${route} | 405 (method not offered) | PASS | - |`); continue; }
      // The CanLII lookup answers {"enabled":false} before anything else when the feature is off (verifyCanlii): no work, no data.
      const noWork = route === "/api/canlii/case" && status === 200 && /^\{"enabled":false\}$/.test(body);
      const ok = expectPublic ? status < 500 : noWork || [401, 403, 404].includes(status);
      rows.push(`| api | ${method} ${route} | ${status} ${body} | ${ok ? "PASS" : "FAIL"} | should be ${expectPublic ? "public" : "sign-in"} |`);
      if (!ok) failures.push(`api ${method} ${route}`);
    }
  }
  fs.mkdirSync(test.info().outputDir, { recursive: true });
  fs.writeFileSync(test.info().outputPath("signin-gate-api.md"), rows.join("\n") + "\n");
  expect(failures.filter((f) => f.startsWith("api ")), "routes answering a person who is not signed in").toEqual([]);
});
