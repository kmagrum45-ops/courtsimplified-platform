/**
 * EACH OF THE TWO SMALL CLAIMS PAGES STARTS WHERE THE NEXT THING BEGINS, ITS HEADING FOCUSED (site owner, 26 Nov 2026,
 * change 6; the two pages, 1 Dec 2026).
 *
 * Jason's live test: the Small Claims chat opened at the bottom of the page, under the start's questions and the review
 * panel, so the person had to find where the new step began. In the two pages (SC_FLOW_V2): when page 1's questions open
 * under the story, the page opens at the top and their heading has the focus (the owner's live test of T5, 24 Dec 2026,
 * item 9: "the intake opens at the top", replacing the scroll to the heading); page 2 ("Your case, together") opens at the
 * top with its heading focused. (It checked the four steps' frame, StepFrame.tsx, until the
 * steps were removed.)
 *
 * What it checks, signed in with the real save path (realTestSession.ts refuses production) and the model stand-ins:
 * the home page story -> Continue -> page 1's own top at the top of the screen (item 2 of 25 Dec 2026), the questions' heading focused; every question "I'm not sure" ->
 * "Show me my case" -> page 2 at the top, heading focused. With the old Small Claims screens (the switch off) there is no
 * such heading, so the check fails: it passes only on the two pages.
 *
 * WHAT FAILURE THIS CATCHES: a page that opens in the middle or at the bottom, or leaves the focus behind.
 */
import { expect, test, type Page } from "@playwright/test";
import { authenticateRealTestUser } from "./harness/intakeDriver";
import { deleteHarnessUser } from "./harness/realTestSession";
import { autoAnswerSituation, STARTING_NOTHING_FILED } from "./harness/situation";
import { serveModelStandIns } from "./harness/thisCommitServer";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000 });

const STORY = "Synthetic: In March 2026 I lent my friend Alex Testwood $4,500 for a car repair. He has not paid any of it back. I want my $4,500 back.";

const focusedTestId = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? "");

test("each of the two Small Claims pages starts where the next thing begins, with its heading focused", async ({ page }) => {
  test.setTimeout(600_000);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await autoAnswerSituation(page, STARTING_NOTHING_FILED);
    await serveModelStandIns(page, "small-claims", userId);
    await page.goto("/?path=small-claims");
    await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
    await page.getByLabel("City or municipality").fill("Ottawa");
    await page.getByLabel(STORY_LABEL, { exact: true }).fill(STORY);
    await page.getByTestId("read-story").click();
    const accept = page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first();
    const questions = page.getByTestId("case-questions");
    await expect(accept.or(questions).first()).toBeVisible({ timeout: 120_000 });
    if (await accept.isVisible().catch(() => false)) await accept.click();

    // Page 1: its own top at the top of the screen, the questions' heading focused (item 2 of 25 Dec 2026: page 1 is drawn
    // under the story box, so the window's top showed the story, not page 1).
    await expect(page.getByTestId("case-questions-heading"), "page 1's questions show").toBeVisible({ timeout: 60_000 });
    await expect.poll(() => focusedTestId(page), { message: "page 1's questions heading has the focus", timeout: 10_000 }).toBe("case-questions-heading");
    await expect.poll(() => page.evaluate(() => Math.round(document.querySelector("[data-testid=case-questions]")?.getBoundingClientRect().top ?? -1)), { message: "page 1's top is at the top of the screen", timeout: 10_000 }).toBeLessThanOrEqual(48);
    await expect.poll(() => page.evaluate(() => Math.round(document.querySelector("[data-testid=case-questions]")?.getBoundingClientRect().top ?? -1)), { message: "page 1's top is on the screen", timeout: 10_000 }).toBeGreaterThanOrEqual(0);

    // Every question "I'm not sure", then "Show me my case".
    for (let round = 0; round < 30; round += 1) {
      const open = page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").first();
      if (!(await open.isVisible().catch(() => false))) break;
      const id = (await open.getAttribute("data-question-id")) ?? "";
      await page.getByTestId(id === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${id}`).click();
      await expect(page.locator(`[data-testid=flow-question][data-question-id="${id}"] [data-testid^=answer-unsure-], [data-testid=flow-question][data-question-id="${id}"] [aria-pressed=true]`).first()).toBeVisible({ timeout: 30_000 });
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.getByTestId("show-my-case-confirm").click();

    // Page 2: at the top, its heading focused.
    await expect(page.getByTestId("together-heading"), "page 2 shows").toBeVisible({ timeout: 120_000 });
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { message: "page 2 starts at the top", timeout: 10_000 }).toBe(0);
    await expect.poll(() => focusedTestId(page), { message: "page 2's heading has the focus", timeout: 10_000 }).toBe("together-heading");
  } finally {
    await deleteHarnessUser(userId).catch(() => {});
  }
});
