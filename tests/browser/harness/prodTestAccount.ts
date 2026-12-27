import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import type { Page } from "@playwright/test";

import { grantSiteAccess } from "./siteAccess";

/**
 * THE PRODUCTION TEST ACCOUNT (site owner, 27 Dec 2026, retest B item 0): "After every merge and production confirmation, run
 * the affected story on courtsimplified.com in a real browser with that account, save screenshots, look at them, and only then
 * report 'fixed (seen live)'."
 *
 * The owner creates the account himself on courtsimplified.com and types its email and password into a private file outside
 * every repository (default ~/.courtsimplified/.env.test.local; PROD_TEST_ENV overrides the path), as PROD_TEST_EMAIL and
 * PROD_TEST_PASSWORD. This file reads them and types them into the site's own sign-in page. Nothing here creates or deletes an
 * account, reads the database, or uses a service key; the values are never logged, printed, screenshotted or written anywhere
 * (the journeys spec runs with trace, video and failure screenshots off, and no screenshot is taken on the sign-in page).
 */
export const PROD_SITE = "https://courtsimplified.com";

export function prodTestAccountFile(): string {
  return process.env.PROD_TEST_ENV || path.join(os.homedir(), ".courtsimplified", ".env.test.local");
}

function readProdTestAccount(): { email: string; password: string } {
  const file = prodTestAccountFile();
  const values: Record<string, string> = {};
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = /^\s*(PROD_TEST_EMAIL|PROD_TEST_PASSWORD)\s*=\s*(.*)$/.exec(line);
      if (match) values[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  if (!values.PROD_TEST_EMAIL || !values.PROD_TEST_PASSWORD) {
    throw new Error(`The production test account is not set: type PROD_TEST_EMAIL and PROD_TEST_PASSWORD into ${file}.`);
  }
  return { email: values.PROD_TEST_EMAIL, password: values.PROD_TEST_PASSWORD };
}

/** Production only: refuses any other address, so the account is never sent to a preview or a local server. */
export function isProdRun(): boolean {
  return process.env.LIVE_PROD === "1";
}

export async function signInProdTestAccount(page: Page): Promise<void> {
  const base = (process.env.PLAYWRIGHT_BASE_URL || "").replace(/\/$/, "");
  if (base !== PROD_SITE) throw new Error(`LIVE_PROD runs only against ${PROD_SITE} (PLAYWRIGHT_BASE_URL is ${base || "unset"}).`);
  const { email, password } = readProdTestAccount();
  await grantSiteAccess(page);
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('input[type="password"]').press("Enter");
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 60_000 });
}
