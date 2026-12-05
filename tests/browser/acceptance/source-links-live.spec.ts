/**
 * THE SOURCE LINKS A PERSON CAN OPEN, LIVE (owner, round 4 and 5, 6 Dec 2026: no CanLII link is shown that nothing can check; every
 * other link must answer 200).
 *
 * Against a Vercel preview, behind the site gate (no sign-in needed: these pages are public library pages), it opens every page that
 * lists sources: /claims/<id> for each matter type, /guides/<id> for each guide, /legal-principles and the two indexes. On each it reads
 * every link's address from the page. A row per page in <output>/source-links.md: how many links, how many CanLII, PASS or FAIL.
 * FAIL when a page shows a CanLII address that is not in src/lib/content-library/canliiVerifiedUrls.json, or when the page itself
 * does not open. Every address seen is written to <output>/links-pages.json, which scripts/verification/checkSourceLinks.ts --from-run
 * fetches (200 required for every host but CanLII; a CanLII address is never fetched).
 *
 * Run: LIVE_SPEC=source-links bash scripts/browser/liveRun.sh <preview> <out dir> "" <env file>
 */
import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { grantSiteAccess } from "../harness/siteAccess";
import { LIBRARY_MATTER_TYPES } from "../../../src/lib/content-library/claimLibrary";
import { TOPIC_GUIDES } from "../../../src/lib/content-library/guides/topicGuides";
import verified from "../../../src/lib/content-library/canliiVerifiedUrls.json";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 90_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const PAGES = ["/claims", "/guides", "/legal-principles", ...LIBRARY_MATTER_TYPES.map((e) => `/claims/${e.id}`), ...TOPIC_GUIDES.map((g) => `/guides/${g.id}`)];
const CANLII = /^https?:\/\/(?:[a-z0-9-]+\.)*canlii\.(?:org|ca)\//i;
const ok = new Set((verified.verified as { url: string }[]).map((entry) => entry.url));

test("source links on the public library pages", async ({ page }, info) => {
  test.setTimeout(900_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  await grantSiteAccess(page);
  const rows: string[] = [];
  const seen: { url: string; where: string }[] = [];
  const failed: string[] = [];
  for (const route of PAGES) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" }).catch(() => null);
    const status = response?.status() ?? 0;
    const hrefs = status === 200 ? await page.$$eval("a[href]", (as) => as.map((a) => (a as HTMLAnchorElement).href).filter((h) => /^https?:/.test(h))) : [];
    const external = hrefs.filter((h) => !h.startsWith(new URL(page.url()).origin));
    const canlii = external.filter((h) => CANLII.test(h));
    const bad = canlii.filter((h) => !ok.has(h));
    for (const url of external) seen.push({ url, where: route });
    const problems = [...(status === 200 ? [] : [`the page answered ${status}`]), ...bad.map((h) => `shows an unverified CanLII address ${h}`)];
    rows.push(`| source links | ${route} | ${external.length} links, ${canlii.length} CanLII | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ")} |`);
    failed.push(...problems.map((p) => `${route}: ${p}`));
  }
  fs.writeFileSync(`${outDir}/links-pages.json`, JSON.stringify({ urls: seen }, null, 1));
  fs.writeFileSync(`${outDir}/source-links.md`, rows.join("\n") + "\n");
  expect(failed).toEqual([]);
});
