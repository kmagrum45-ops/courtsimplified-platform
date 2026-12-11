/**
 * LIVE SMOKE OF /api/law/explain AFTER IT WAS WRAPPED IN withRequestNames (owner, 6 Dec 2026: "run a live smoke on the law/explain
 * route after the wrap").
 *
 * A SMOKE, not a pass of the site: it shows the wrapped route still answers on a Vercel preview, in the four ways it can be asked:
 *   - no session, a valid passage id: 401 (the sign-in check, which runs after the id check);
 *   - a session, a body with no id: 400;
 *   - a session, a malformed id: 400;
 *   - a session, a valid passage id: 200 (an explanation, or { ok: false, reason }) or 503 when plain explanations are switched
 *     off on that preview (the plainExplanations switch or the A2I switch); anything else, including a 500, fails.
 * One row per case in <output>/law-explain.md (the liveRun.sh LIVE_SPEC table). It uses a real staging account (a bearer token),
 * deleted at the end, and never prints a token.
 *
 * Run: LIVE_SPEC=law-explain bash scripts/browser/liveRun.sh <preview> <out dir> "" <env file>
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { grantSiteAccess } from "../harness/siteAccess";
import { deleteHarnessUser, mintRealTestSession } from "../harness/realTestSession";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 60_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const VALID_ID = "corpus:wsib-injured-or-ill-people:5";

test("law/explain answers after the wrap", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const rows: string[] = [];
  const problems: string[] = [];
  let userId: string | null = null;
  try {
    await grantSiteAccess(page);
    const minted = await mintRealTestSession();
    userId = minted.userId;
    const authed = { Authorization: `Bearer ${minted.session.access_token}`, "Content-Type": "application/json" };
    const unauthed = { "Content-Type": "application/json" };
    const cases: { name: string; headers: Record<string, string>; data: unknown; ok: (status: number) => boolean; want: string }[] = [
      { name: "no session, a valid id", headers: unauthed, data: { id: VALID_ID }, ok: (s) => s === 401, want: "401" },
      { name: "a session, no id", headers: authed, data: {}, ok: (s) => s === 400, want: "400" },
      { name: "a session, a malformed id", headers: authed, data: { id: "not-a-passage" }, ok: (s) => s === 400, want: "400" },
      { name: "a session, a valid id", headers: authed, data: { id: VALID_ID }, ok: (s) => s === 200 || s === 503, want: "200 or 503 (explanations off)" },
    ];
    for (const item of cases) {
      const response = await page.request.post("/api/law/explain", { headers: item.headers, data: item.data, timeout: 120_000 });
      const status = response.status();
      let body = "";
      try { body = JSON.stringify(await response.json()).slice(0, 160); } catch { body = "(not JSON)"; }
      const pass = item.ok(status);
      if (!pass) problems.push(`${item.name}: got ${status}, wanted ${item.want}`);
      rows.push(`| law/explain | ${item.name} | HTTP ${status} ${body.replace(/\|/g, "/")} | ${pass ? "PASS" : "FAIL"} | ${pass ? "" : `wanted ${item.want}`} |`);
    }
  } finally {
    fs.mkdirSync(testInfo.outputDir, { recursive: true });
    fs.writeFileSync(path.join(testInfo.outputDir, "law-explain.md"), rows.join("\n") + "\n");
    if (userId) await deleteHarnessUser(userId).catch(() => {});
  }
  expect(problems, problems.join("; ")).toEqual([]);
});
