/**
 * THE READING DOES NOT COME BACK, LIVE (site owner, 21 Dec 2026, replacing the 2 Dec 2026 design in which the rules reader
 * opened page 1's questions from the story: the owner's live test of production case c0fcf711 saw "Reading your story is
 * taking longer than expected, so these questions come from what you wrote" and an empty form, while the reading finished on
 * the server 20 s later). Page 1 never shows the questions without the reading: it says "We couldn't finish reading your
 * story. Your story is saved." (or, when the AI service is unavailable, "Our reading service isn't available right now. Your
 * story is saved; please try again later.") with "Try again".
 *
 * Against a Vercel preview, signed in with a real staging account (realTestSession.ts refuses production), the kitchen
 * deposit story (docs/acceptance/small-claims-journeys.md, story 1), with the browser's POST to the AI reading
 * (/api/case/understand) forced three ways (the page's GET for a kept reading goes to the real route, which has none):
 *   error    the request is answered 500 at once: the "couldn't finish" message, then "Try again" with the reading back on
 *            (a real reading) shows the reading's card;
 *   slow     the request is never answered: at 150 s "This is taking longer than usual. We're still working on it."
 *            (READING_STILL_WORKING), and at 240 s the "couldn't finish" message (app/_components/usualWait.ts);
 *   service  the route answers that the AI service is unavailable: the "isn't available right now" message.
 *   safety   the page's safety check (/api/intake/safety-check) is answered 500, both tries (site owner, 28 Dec 2026, item 2:
 *            "if the safety check fails, the page must say so plainly and offer 'Try again', not hang"): the safety-stop
 *            message (READING_STOPPED.safety) at once, well before page 1's wait, and the reading is never sent.
 * Each: the message and "Try again" (READING_TRY_AGAIN), no question (no form without the reading), no error (role=alert),
 * and after a reload the same story and the same message. <output>/reading-fails-<mode>.md has one row per page.
 *
 * STORY 15 (site owner, 11 Dec 2026: "not a flake to accept ... Add story 15's case to the live check"): the AI reading
 * missed "03/15/2026" once and the step page asked the date again. Read by the real reading (the rules backup no longer
 * answers for page 1, 21 Dec 2026), with page 2's case picture (/api/case/read) failing: page 1 asks no question for "when it
 * happened", and page 2's step card shows March 15, 2026 from the story (not "Not known yet"); after a reload, the same.
 * <output>/reading-fails-story15.md.
 *
 * TWO READINGS (site owner, 11 Dec 2026: "A date with two possible readings (03/04/2026) is shown 'from your story, not yet
 * confirmed' with both readings offered"): story 15 with "03/04/2026", read by the real AI reading. On page 2, March 4 is
 * never shown without April 3 (or the other way), and neither says "If <day> is right". When the reading held the date,
 * page 2 offers exactly the two days, "Yes, this is right" leaves them offered, and choosing April 3 makes it the answer
 * (March 4 gone, after a reload too). When the reading did not hold it, the property alone is checked.
 * <output>/reading-two-readings.md.
 *
 * WHAT FAILURE THIS CATCHES: an empty form shown as if it were the reading; a reading that did not come back left with no
 * message, an error, or no way to try again; and a story lost on reload.
 *
 * Run: LIVE_SPEC=reading-fails bash scripts/browser/liveRun.sh <preview> <out>
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page, type Route } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { READING_STILL_WORKING, READING_STOPPED, READING_TRY_AGAIN } from "../../../src/lib/case-system/copy/flowCopy";
import { READING_LAST_WAIT_MS, READING_SLOW_AFTER_MS } from "../../../app/_components/usualWait";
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

/** Only page 1's POST to the reading (the page's GET for a kept reading goes to the real route). */
const readingPost = (url: URL) => url.pathname === "/api/case/understand";

/** After "Read my story": the reading's card (pressed on with its Continue) and then page 1's questions; false when they never showed. */
async function readThroughCard(page: Page, failed: string[]): Promise<boolean> {
  const card = page.getByTestId("case-understanding");
  await waitedFor(failed, card.or(page.getByTestId("case-questions")).first().waitFor({ state: "visible", timeout: READING_LAST_WAIT_MS + 20_000 }), `neither the reading's card nor page 1's questions showed after the story was read`);
  if (await card.isVisible().catch(() => false)) await card.getByTestId("case-understanding-continue-chosen").or(card.getByTestId("case-understanding-continue-suggested")).first().click().catch(() => {});
  return page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false);
}

for (const mode of ["error", "slow", "service", "safety"] as const) {
  test(`the reading does not come back, live: ${mode}`, async ({ page }, info) => {
    test.setTimeout(900_000);
    const outDir = info.outputPath("");
    fs.mkdirSync(outDir, { recursive: true });
    const rows: string[] = [];
    const failed: string[] = [];
    const userId = await authenticateRealTestUser(page, { realCases: true });
    const expected = READING_STOPPED[mode === "service" ? "service" : mode === "safety" ? "safety" : "unfinished"];
    // Page 1's POST to the reading forced: answered 500 at once, never answered, or "the AI service is unavailable".
    const forced = (route: Route) => route.request().method() !== "POST" ? route.continue()
      : mode === "error" ? route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "forced failure (test)" }) })
      : mode === "service" ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, skipped: "unavailable", cause: "service" }) })
      : new Promise<void>(() => {});
    // Safety: the page's safety check fails both tries; the reading is left alone and only counted (it must never be sent).
    let readingsSent = 0;
    const safetyFails = (route: Route) => route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "forced failure (test)" }) });
    if (mode === "safety") {
      await page.route("**/api/intake/safety-check", safetyFails);
      page.on("request", (request) => { if (request.method() === "POST" && new URL(request.url()).pathname === "/api/case/understand") readingsSent += 1; });
    } else await page.route(readingPost, forced);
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
      // Slow: the 150 s line shows while the page still waits (site owner, 20 Dec 2026).
      const stillWorking = mode === "slow" ? await page.getByTestId("read-progress-slow").waitFor({ state: "visible", timeout: READING_SLOW_AFTER_MS + 15_000 }).then(() => true, () => false) : true;
      const stillWorkingWords = mode === "slow" && stillWorking ? (await page.getByTestId("read-progress-slow").innerText().catch(() => "")).trim() : READING_STILL_WORKING;
      const stopped = await page.getByTestId("reading-stopped").waitFor({ state: "visible", timeout: READING_LAST_WAIT_MS + 30_000 }).then(() => true, () => false);
      const seconds = Math.round((Date.now() - started) / 1000);
      const said = stopped ? (await page.getByTestId("reading-stopped").innerText().catch(() => "")).replace(/\s+/g, " ") : "";
      const tryAgain = stopped ? (await page.getByTestId("reading-try-again").innerText().catch(() => "")).trim() : "";
      const questions = await page.getByTestId("flow-question").count().catch(() => 0);
      const alerts = (await page.getByRole("alert").allInnerTexts().catch(() => [] as string[])).filter((text) => ERROR.test(text));
      const first = [
        ...(stillWorking ? [] : ["at 150 s page 1 did not say it is taking longer than usual"]),
        ...(stillWorkingWords === READING_STILL_WORKING ? [] : [`the 150 s line says "${stillWorkingWords}"`]),
        ...(stopped ? [] : ["page 1 never said the reading did not come back"]),
        ...(stopped && !said.includes(expected) ? [`the message says "${said.slice(0, 160)}", not "${expected}"`] : []),
        ...(stopped && tryAgain !== READING_TRY_AGAIN ? ["the message has no \"Try again\" button"] : []),
        ...(mode === "slow" && stopped && seconds * 1000 < READING_LAST_WAIT_MS - 5_000 ? [`the message came after ${seconds} s, before page 1's wait ended`] : []),
        ...(mode === "safety" && stopped && seconds > 60 ? [`the message came after ${seconds} s: page 1 waited after the safety check failed`] : []),
        ...(mode === "safety" && readingsSent ? [`the reading was sent ${readingsSent} time(s) after the safety check failed`] : []),
        ...(mode === "safety" && !(await page.getByTestId("safety-check-unavailable").isVisible().catch(() => false)) ? ["\"Our safety check could not run just now\" is not shown"] : []),
        ...(questions > 0 ? [`${questions} question(s) shown without the reading (the form without the reading)`] : []),
        ...alerts.map((text) => `an error was shown: "${text.slice(0, 120)}"`),
      ];
      await shot(page, outDir, mode, 1, `Page 1, the reading did not come back (${seconds} s)`, first, rows);
      failed.push(...first);
      // The story was saved first: a reload keeps the story and the message, and still no form.
      await page.reload();
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      const story = await page.getByLabel(STORY_LABEL, { exact: true }).inputValue().catch(() => "");
      const kept = await page.getByTestId("reading-stopped").isVisible().catch(() => false);
      const again = await page.getByTestId("flow-question").count().catch(() => 0);
      const second = [
        ...(story.trim() === STORY.story.trim() ? [] : ["the story was not kept after a reload"]),
        ...(kept ? [] : ["the message was not kept after a reload"]),
        ...(again > 0 ? [`${again} question(s) shown without the reading after a reload`] : []),
      ];
      await shot(page, outDir, mode, 2, "Page 1 after a reload", second, rows);
      failed.push(...second);
      // Error: "Try again" with the reading back on reads the story (a real reading) and its card shows.
      if (mode === "error") {
        await page.unroute(readingPost, forced);
        await page.getByTestId("reading-try-again").click();
        const card = await page.getByTestId("case-understanding").waitFor({ state: "visible", timeout: READING_LAST_WAIT_MS + 20_000 }).then(() => true, () => false);
        const third = card ? [] : ["\"Try again\" did not bring the reading's card"];
        await shot(page, outDir, mode, 3, "Page 1 after \"Try again\"", third, rows);
        failed.push(...third);
      }
    } finally {
      fs.writeFileSync(path.join(outDir, `reading-fails-${mode}.md`), rows.join("\n") + "\n");
      await deleteHarnessUser(userId).catch(() => {});
    }
    expect(failed, `the reading does not come back (${mode}): the message and "Try again", never the form without the reading, no lost story`).toEqual([]);
  });
}

// Story 15, read by the real reading with page 2's case picture failing: its date in numbers ("03/15/2026", one reading) is never asked.
test("the reading live: story 15's date in numbers is read, never asked", async ({ page }, info) => {
  test.setTimeout(600_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const rows: string[] = [];
  const failed: string[] = [];
  const userId = await authenticateRealTestUser(page, { realCases: true });
  // Page 2's case picture (/api/case/read) forced to fail, so the date page 2 shows comes from page 1's reading.
  const fail = (route: Route) => route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "forced failure (test)" }) });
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
    await readThroughCard(page, failed);
    // Page 1: questions are shown, and none asks when it happened (page 1 holds the story's date without showing it).
    for (const [n, name] of [[1, "Page 1, story 15, read"], [2, "Page 1, story 15, after a reload"]] as const) {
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
  expect(failed, "story 15: its date in numbers is read, never asked").toEqual([]);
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
    await readThroughCard(page, failed);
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
