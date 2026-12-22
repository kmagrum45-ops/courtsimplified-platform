/**
 * ONE TAB NEVER READS "ANOTHER TAB CHANGED THIS INTAKE" (site owner, 1 Dec 2026, finding 2).
 *
 * The Chrome canary on main 9331ffd8: after one Back (My cases to Forms), with ONE tab open, the site showed "Another tab
 * changed this intake..."; "See your next step" then did nothing, even after a reload, until "Retry saving intake". In the
 * two pages (SC_FLOW_V2) the same moves are: page 1 -> "Show me my case" -> page 2 -> Back -> page 1 -> Forward -> page 2
 * -> reload. With one tab the banner must never show, and "Show me my case" must still open page 2 after the Back.
 *
 * Signed in through the real save path (realTestSession.ts refuses production), against a preview (PLAYWRIGHT_BASE_URL) or
 * this commit's server, with the real reading or the model stand-ins. Story: made up, nothing filed.
 *
 * WHAT FAILURE THIS CATCHES: a tab that takes its own earlier save (or a stale revision of itself) for another tab's, and then
 * refuses the next save, so the person's button does nothing.
 */
import { expect, test, type Page } from "@playwright/test";
import { authenticateRealTestUser } from "./harness/intakeDriver";
import { deleteHarnessUser } from "./harness/realTestSession";
import { autoAnswerSituation, STARTING_NOTHING_FILED } from "./harness/situation";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const STORY = "Synthetic: In March 2026 I lent my friend Alex Testwood $4,500 for a car repair. He has not paid any of it back. I want my $4,500 back.";
const BANNER = /Another tab changed this intake/i;

async function noBanner(page: Page, where: string) {
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(1_500);
  expect(await page.locator("body").innerText(), `${where}: one tab never reads "Another tab changed this intake"`).not.toMatch(BANNER);
}

/**
 * Page 2 is the facts and one button (fix list of 22 Dec 2026, items 2 and 3): "Yes, this is right" while anything waits,
 * then, folded, "Go to your next step", which opens the case page. Pressed at once after Yes, as a person in a hurry does.
 */
async function goToNextStep(page: Page) {
  const yes = page.getByTestId("story-confirm-yes").first();
  if (await yes.isVisible().catch(() => false)) await yes.click();
  await page.getByTestId("together-next-step").click({ timeout: 120_000 });
}

async function answerAllUnsure(page: Page) {
  for (let round = 0; round < 30; round += 1) {
    const open = page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").first();
    if (!(await open.isVisible().catch(() => false))) break;
    const id = (await open.getAttribute("data-question-id")) ?? "";
    await page.getByTestId(id === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${id}`).click();
    await expect(page.locator(`[data-testid=flow-question][data-question-id="${id}"] [data-testid^=answer-unsure-], [data-testid=flow-question][data-question-id="${id}"] [aria-pressed=true]`).first()).toBeVisible({ timeout: 30_000 });
  }
}

test("one tab: Back, Forward and reload between the two pages never show 'Another tab changed this intake'", async ({ page }) => {
  test.setTimeout(600_000);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await autoAnswerSituation(page, STARTING_NOTHING_FILED);
    await page.goto("/?path=small-claims");
    await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
    await page.getByLabel("City or municipality").fill("Ottawa");
    await page.getByLabel(STORY_LABEL, { exact: true }).fill(STORY);
    await page.getByTestId("read-story").click();
    const accept = page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first();
    await expect(accept.or(page.getByTestId("case-questions")).first()).toBeVisible({ timeout: 180_000 });
    if (await accept.isVisible().catch(() => false)) await accept.click();
    await expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 60_000 });
    await answerAllUnsure(page);
    await noBanner(page, "page 1");

    await page.getByTestId("show-my-case-confirm").click();
    await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 2");

    await page.goBack();
    await expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 1 after Back");
    // The button still works after the Back (the canary: it did nothing until "Retry saving intake").
    await page.getByTestId("show-my-case-confirm").click();
    await expect(page.getByTestId("together-heading"), "\"Show me my case\" opens page 2 after a Back").toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 2 again");

    await page.goBack();
    await expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 });
    await page.goForward();
    await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 2 after Forward");

    await page.reload();
    await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 2 after a reload");

    // An edit on page 2, then "Yes, this is right" and "Go to your next step" at once (the saves and the next page racing):
    // the edit is kept. Before the Yes, as page 2 folds its list once confirmed (fix list of 22 Dec 2026, item 3).
    const wants = page.locator("[data-testid=flow-review-line][data-fact~=wants] [data-testid=change-answer-open]").first();
    await expect(wants, "page 2 lists what the person wants, with Change (the story says it)").toBeVisible({ timeout: 30_000 });
    await wants.click();
    await page.locator("[data-testid=flow-review-line][data-fact~=wants] [data-testid=change-answer-text]").fill("My $4,500 back, and my court costs");
    await page.locator("[data-testid=flow-review-line][data-fact~=wants] [data-testid=change-answer-save]").click();
    // The canary's own moves: on to the case page and My cases, then Back to the pages (one tab throughout).
    await goToNextStep(page);
    await page.waitForURL(/\/cases\//, { timeout: 120_000 });
    await noBanner(page, "the case page");
    await expect(page.locator("[data-testid=case-file-line][data-fact~=wants]").first(), "the edit made just before leaving is kept").toContainText(/court costs/, { timeout: 60_000 });
    // My cases by the header's link, the click a person makes (as address-opens-chosen-case does). A typed address here (a full
    // load), then Back twice, reached page 2's address and then showed the case page on CI's own server, twice; on Vercel it
    // reached page 2 four times out of four (3 Dec 2026; cause NOT PROVEN, noted in docs/status/lane-a.md).
    await page.getByRole("link", { name: "My Workspace" }).first().click();
    await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 60_000 });
    await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {});
    await noBanner(page, "My cases");
    // Where each Back lands, and what the page shows if page 2 does not come: CI keeps no screenshot of this spec (it passed
    // 3 of 3 on #622's preview and failed twice on CI's own server, 3 Dec 2026).
    const backs: string[] = [];
    await page.goBack();
    backs.push(page.url());
    await page.goBack();
    backs.push(page.url());
    await expect(page.getByTestId("together-heading"), `Back twice from My cases reaches page 2 (Back went to ${backs.join(" then ")})`).toBeVisible({ timeout: 120_000 })
      .catch(async (error: Error) => { throw new Error(`${error.message}\n      page now: ${page.url()}\n      shows: ${(await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 600)}`); });
    await noBanner(page, "page 2 after Back from My cases");
    await page.goBack();
    await expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 1 after Back from My cases");
    await page.getByTestId("show-my-case-confirm").click();
    await expect(page.getByTestId("together-heading"), "\"Show me my case\" works after the case page and My cases").toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 2 at the end");

    // My cases' own link to this case (the builder with the case id): it opens page 1 of the same case, with no banner, and
    // the button still works.
    const caseId = new URL(page.url()).searchParams.get("caseId") ?? new URL(page.url()).searchParams.get("intake");
    await page.goto(`/builder?path=small-claims&caseId=${caseId}`);
    await expect(page.getByTestId("case-questions"), "My cases' link opens page 1 of the case").toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 1 from My cases' link");
    await page.getByTestId("show-my-case-confirm").click();
    await expect(page.getByTestId("together-heading"), "\"Show me my case\" works from My cases' link").toBeVisible({ timeout: 120_000 });
    await noBanner(page, "page 2 from My cases' link");
  } finally {
    await deleteHarnessUser(userId).catch(() => {});
  }
});
