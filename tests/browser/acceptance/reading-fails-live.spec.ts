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
 * TWO READINGS (site owner, 11 Dec 2026: "A date with two possible readings (03/04/2026) is shown 'from your story, not yet
 * confirmed' with both readings offered"): story 15 with "03/04/2026", read by the real AI reading. On page 2, March 4 is
 * never shown without April 3 (or the other way), and neither says "If <day> is right". When the reading held the date,
 * page 2 offers exactly the two days, "Yes, this is right" leaves them offered, and choosing April 3 makes it the answer
 * (March 4 gone, after a reload too). When the reading did not hold it, the property alone is checked.
 * <output>/reading-two-readings.md.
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
import { cannotRun, waitedFor } from "./rowLedger";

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
    await waitedFor(failed, page.getByTestId("reading-fallback").waitFor({ state: "visible", timeout: 150_000 }), `the reading never showed the rules backup's note ("reading-fallback")`);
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
      await waitedFor(failed, page.getByTestId("stage-answer-panel").waitFor({ state: "visible", timeout: 90_000 }), `page 2's step card never showed`);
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

// Story 15 with a date of two readings ("03/04/2026": March 4 or April 3), read by the real AI reading. Held or not, no page
// shows one reading without the other, and neither says "If <day> is right"; held, page 2 offers both and the choice holds.
test("the reading live: a story date with two readings is offered both ways, never chosen", async ({ page }, info) => {
  test.setTimeout(600_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const rows: string[] = [];
  const failed: string[] = [];
  const story = STORY15.story.replace("03/15/2026", "03/04/2026");
  const userId = await authenticateRealTestUser(page, { realCases: true });
  // One reading shown alone, or a conditional deadline from either: the property on every page.
  const oneReadingAlone = async (): Promise<string[]> => {
    const text = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
    const march = text.includes("March 4, 2026");
    const april = text.includes("April 3, 2026");
    return [
      ...(march !== april ? [`one reading shown without the other (${march ? "March 4" : "April 3"}, 2026)`] : []),
      ...(/If (?:March 4|April 3), 2026 is right/.test(text) ? ["a conditional deadline from one of the two readings"] : []),
    ];
  };
  try {
    expect(story).toContain("03/04/2026");
    await page.goto("/?path=small-claims");
    await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
    await page.getByLabel("City or municipality").fill(STORY15.city);
    await page.getByLabel(STORY_LABEL, { exact: true }).fill(story);
    await page.getByTestId("read-story").click();
    const notice = page.getByTestId("home-notice");
    if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
      await notice.getByTestId("acknowledgement-checkbox").check();
      await notice.getByTestId("acknowledgement-continue").click();
    }
    await waitedFor(failed, page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 180_000 }), `page 1's questions never showed after the story was read`);
    for (let round = 0; round < 30; round += 1) {
      if (!(await page.getByTestId("show-my-case-confirm").isDisabled().catch(() => false))) break;
      const id = await page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").first().getAttribute("data-question-id").catch(() => null);
      if (!id) break;
      await page.getByTestId(id === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${id}`).click().catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.getByTestId("show-my-case-confirm").click({ timeout: 60_000 });
    await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 180_000 });
    await waitedFor(failed, page.getByTestId("stage-answer-panel").waitFor({ state: "visible", timeout: 90_000 }), `page 2's step card never showed`);
    await page.waitForTimeout(3_000);
    const offered = page.getByTestId("flow-review-two-readings");
    const held = (await offered.count().catch(() => 0)) > 0;
    const first = [...(await oneReadingAlone())];
    if (held && (await offered.getByTestId("flow-review-two-readings-choice").count()) !== 2) first.push("page 2 does not offer exactly two days");
    await shot(page, outDir, "two-readings", 1, `Page 2 (${held ? "the reading held the date: both offered" : "the reading did not hold the date"})`, first, rows);
    failed.push(...first);
    if (held) {
      // "Yes, this is right" never chooses: the two days are still offered after it.
      const yes = page.getByTestId("story-confirm-yes");
      if (await yes.isVisible().catch(() => false)) {
        await yes.click();
        await page.waitForTimeout(2_000);
        const afterYes = (await offered.count().catch(() => 0)) > 0 ? [] : ["\"Yes, this is right\" chose a reading"];
        await shot(page, outDir, "two-readings", 2, "Page 2 after \"Yes, this is right\"", afterYes, rows);
        failed.push(...afterYes);
      } else failed.push(cannotRun("page 2 shows no \"Yes, this is right\", so whether it chooses a reading cannot be checked"));
      // The person chooses April 3, 2026: it is theirs, the other reading is gone, after a reload too.
      await offered.locator('[data-day="2026-04-03"]').click();
      await page.waitForTimeout(3_000);
      await page.reload();
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 180_000 });
      await page.waitForTimeout(3_000);
      const text = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
      const chosen = [
        ...((await offered.count().catch(() => 0)) ? ["the two days are still offered after the choice"] : []),
        ...(text.includes("April 3, 2026") ? [] : ["the chosen day, April 3, 2026, is not shown"]),
        ...(text.includes("March 4, 2026") ? ["the reading not chosen, March 4, 2026, is still shown"] : []),
      ];
      await shot(page, outDir, "two-readings", 3, "Page 2 after choosing April 3, 2026, and a reload", chosen, rows);
      failed.push(...chosen);
    } else {
      // The reading not holding the date leaves nothing to choose between: a FAIL saying so, never a pass (owner, 18 Dec 2026).
      failed.push(cannotRun("the reading did not hold the story's date with its two readings, so offering both and choosing one cannot be checked"));
    }
  } finally {
    fs.writeFileSync(path.join(outDir, "reading-two-readings.md"), rows.join("\n") + "\n");
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "a story date with two readings: both offered, never chosen for the person").toEqual([]);
});
