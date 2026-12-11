/**
 * THE READING FAILS OR IS SLOW, LIVE (site owner, 2 Dec 2026, "before the new flow goes live", item 2: "If the reading times
 * out or errors, the person never sees an error, a blank page or a lost story: the story is saved first, the rules reader
 * asks the questions, and page 1 says plainly that the reading is taking longer. Test it on the live preview with the AI
 * call forced to fail.").
 *
 * Against a Vercel preview, signed in with a real staging account (realTestSession.ts refuses production), the kitchen
 * deposit story (docs/acceptance/small-claims-journeys.md, story 1), with the browser's request to the AI reading
 * (/api/case/understand) forced to fail two ways:
 *   error   the request is answered 500 at once;
 *   slow    the request is never answered (page 1's own limit, READING_LIMIT_MS, ends it).
 * Each must show page 1's questions with the plain "taking longer" line (reading-fallback), no error (role=alert), and,
 * after a reload, the same story and the same questions (the story was saved). Each page is screenshotted;
 * <output>/reading-fails-<mode>.md has one row per page: what was seen, PASS or FAIL.
 *
 * STORY 15 (site owner, 11 Dec 2026: "not a flake to accept ... Add story 15's case to the live check"): the AI reading
 * missed "03/15/2026" once and the step page asked the date again. Here its story is read with the reading forced to fail
 * (error), with page 2's case picture (/api/case/read) failing too, so only the rules backup reads it: a date in numbers
 * with one reading (dates.ts oneReadingDay) is read, so page 1 asks no question for "when it happened", and page 2's step
 * card shows March 15, 2026 from the story (not "Not known yet"); after a reload, the same. <output>/reading-fails-story15.md.
 *
 * WHAT FAILURE THIS CATCHES: a person whose reading failed left on page 1 with "Your update did not finish ... try again",
 * or with nothing at all (the time-out path returned with no questions), and a story lost on reload.
 *
 * Run: LIVE_SPEC=reading-fails bash scripts/browser/liveRun.sh <preview> <out>
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page, type Route } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { READING_FALLBACK } from "../../../src/lib/case-system/copy/flowCopy";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";
import { DOC, journeysOf } from "./rules";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const STORY = journeysOf(fs.readFileSync(path.join(process.cwd(), DOC), "utf8")).find((journey) => journey.id === "1")!;
const STORY15 = journeysOf(fs.readFileSync(path.join(process.cwd(), DOC), "utf8")).find((journey) => journey.id === "15")!;
const ERROR = /did not finish|could not be processed|something went wrong|application error|please try again/i;

async function shot(page: Page, outDir: string, mode: string, n: number, name: string, problems: string[], rows: string[]) {
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  const file = `${mode}-${String(n).padStart(2, "0")}.jpg`;
  await page.screenshot({ path: path.join(outDir, file), fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
  const text = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
  rows.push(`| ${mode} | ${name} [image](${file}) | ${text.replace(/^[\s\S]*?Log out\s*/, "").slice(0, 200).replace(/\|/g, "/")} | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ").replace(/\|/g, "/")} |`);
}

for (const mode of ["error", "slow"] as const) {
  test(`the reading fails live: ${mode}`, async ({ page }, info) => {
    test.setTimeout(600_000);
    const outDir = info.outputPath("");
    fs.mkdirSync(outDir, { recursive: true });
    const rows: string[] = [];
    const failed: string[] = [];
    const userId = await authenticateRealTestUser(page, { realCases: true });
    // The AI call forced to fail, in the browser: answered 500 at once, or never answered.
    await page.route("**/api/case/understand", (route) => (mode === "error" ? route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "forced failure (test)" }) }) : new Promise(() => {})));
    try {
      await page.goto("/?path=small-claims");
      await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
      await page.getByLabel("City or municipality").fill(STORY.city);
      await page.getByLabel(STORY_LABEL, { exact: true }).fill(STORY.story);
      const started = Date.now();
      await page.getByTestId("read-story").click();
      const notice = page.getByTestId("home-notice");
      if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
        await notice.getByTestId("acknowledgement-checkbox").check();
        await notice.getByTestId("acknowledgement-continue").click();
      }
      const fallback = await page.getByTestId("reading-fallback").waitFor({ state: "visible", timeout: 150_000 }).then(() => true, () => false);
      const seconds = Math.round((Date.now() - started) / 1000);
      const questions = await page.getByTestId("flow-question").count().catch(() => 0);
      const alerts = (await page.getByRole("alert").allInnerTexts().catch(() => [] as string[])).filter((text) => ERROR.test(text));
      const first = [
        ...(fallback ? [] : ["the \"taking longer\" line never showed"]),
        ...(fallback && !(await page.getByTestId("reading-fallback").innerText()).includes(READING_FALLBACK[mode === "slow" ? "slow" : "failed"].slice(0, 40)) ? ["the line is not the plain words"] : []),
        ...(questions > 0 ? [] : ["no question showed (a blank page 1)"]),
        ...alerts.map((text) => `an error was shown: "${text.slice(0, 120)}"`),
      ];
      await shot(page, outDir, mode, 1, `Page 1 after the reading failed (${seconds} s)`, first, rows);
      failed.push(...first);
      // The story was saved first: a reload keeps the story, the questions and the line.
      await page.reload();
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      const story = await page.getByLabel(STORY_LABEL, { exact: true }).inputValue().catch(() => "");
      const again = await page.getByTestId("flow-question").count().catch(() => 0);
      const second = [
        ...(story.trim() === STORY.story.trim() ? [] : ["the story was not kept after a reload"]),
        ...(again > 0 ? [] : ["the questions were not kept after a reload"]),
      ];
      await shot(page, outDir, mode, 2, "Page 1 after a reload", second, rows);
      failed.push(...second);
    } finally {
      fs.writeFileSync(path.join(outDir, `reading-fails-${mode}.md`), rows.join("\n") + "\n");
      await deleteHarnessUser(userId).catch(() => {});
    }
    expect(failed, `the reading fails (${mode}): no error, no blank page, no lost story`).toEqual([]);
  });
}

// Story 15, read by the rules backup alone: its date in numbers ("03/15/2026", one reading) is never asked.
test("the reading fails live: story 15's date in numbers is read, never asked", async ({ page }, info) => {
  test.setTimeout(600_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const rows: string[] = [];
  const failed: string[] = [];
  const userId = await authenticateRealTestUser(page, { realCases: true });
  // Both AI readings forced to fail: the home page's reading and page 2's case picture (/api/case/read), so only the rules
  // backup can read the date.
  const fail = (route: Route) => route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "forced failure (test)" }) });
  await page.route("**/api/case/understand", fail);
  await page.route("**/api/case/read", fail);
  try {
    await page.goto("/?path=small-claims");
    await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
    await page.getByLabel("City or municipality").fill(STORY15.city);
    await page.getByLabel(STORY_LABEL, { exact: true }).fill(STORY15.story);
    await page.getByTestId("read-story").click();
    const notice = page.getByTestId("home-notice");
    if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
      await notice.getByTestId("acknowledgement-checkbox").check();
      await notice.getByTestId("acknowledgement-continue").click();
    }
    await page.getByTestId("reading-fallback").waitFor({ state: "visible", timeout: 150_000 }).catch(() => {});
    // Page 1: questions are shown, and none asks when it happened (page 1 holds the story's date without showing it).
    for (const [n, name] of [[1, "Page 1, story 15, the reading failed"], [2, "Page 1, story 15, after a reload"]] as const) {
      if (n === 2) { await page.reload(); await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {}); }
      const shown = await page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false);
      const asked = await page.locator('[data-testid="flow-question"][data-facts*="whenHappened"]').count().catch(() => 0);
      const problems = [
        ...(shown ? [] : ["no question showed on page 1"]),
        ...(asked ? ["page 1 asks when it happened, though the story writes 03/15/2026"] : []),
      ];
      await shot(page, outDir, "story15", n, name, problems, rows);
      failed.push(...problems);
    }
    // To page 2: "I'm not sure" on each open question until "Show me my case" can be pressed.
    for (let round = 0; round < 30; round += 1) {
      if (!(await page.getByTestId("show-my-case-confirm").isDisabled().catch(() => false))) break;
      const id = await page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").first().getAttribute("data-question-id").catch(() => null);
      if (!id) break;
      await page.getByTestId(id === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${id}`).click().catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.getByTestId("show-my-case-confirm").click({ timeout: 60_000 });
    await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 180_000 });
    // Page 2: the step card's "when it happened" date is the story's March 15, 2026, offered (not yet confirmed), never
    // "Not known yet"; the same after a reload.
    for (const [n, name] of [[3, "Page 2, story 15, the step card"], [4, "Page 2, story 15, after a reload"]] as const) {
      if (n === 4) { await page.reload(); await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {}); }
      await page.getByTestId("stage-answer-panel").waitFor({ state: "visible", timeout: 90_000 }).catch(() => {});
      await page.waitForTimeout(3_000);
      // Held either way: confirmed ("known") or, as here, offered and waiting (the story day is not yet confirmed, so it
      // shows on the "stage-answer-date-pending" line with its "If ... is right" deadline). The 11 Dec run 48847934680
      // looked only for "known" and failed while the screen showed the date waiting.
      const known = page.getByTestId("stage-answer-known-case-date-act-or-omission").or(page.getByTestId("stage-answer-date-pending"));
      const read = await known.filter({ hasText: "March 15, 2026" }).count().catch(() => 0);
      const later = await page.getByTestId("stage-answer-date-later").filter({ hasText: /happen/i }).count().catch(() => 0);
      const problems = [
        ...(read ? [] : ["the step card does not show March 15, 2026 from the story"]),
        ...(later ? ["the step card asks when it happened (\"Not known yet\")"] : []),
      ];
      await shot(page, outDir, "story15", n, name, problems, rows);
      failed.push(...problems);
    }
  } finally {
    fs.writeFileSync(path.join(outDir, "reading-fails-story15.md"), rows.join("\n") + "\n");
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "story 15 with the reading failed: its date in numbers is read, never asked").toEqual([]);
});
