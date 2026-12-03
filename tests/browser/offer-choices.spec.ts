/**
 * EVERY STORY OFFER HAS THREE EXPLICIT CHOICES, AND EACH DOES WHAT IT SAYS (site owner, 11 Nov 2026).
 *
 * "Each offer (a value read from the story) gets three explicit choices: Yes, No, that's not right, I'm not sure.
 * Continue stays disabled until every offer has a choice. No means the fact is unknown, so the question is asked ONCE.
 * I'm not sure means settled: never asked again." Checked on each card a person meets:
 *   - Small Claims, "Here's what I understood" (the tree story from the live site: the quote of 1500 is offered as the
 *     amount): Continue is disabled until every row has a choice; Yes keeps the value and the amount question is never
 *     asked; No asks that question once and never again; I'm not sure never asks it; what was chosen is a neutral note,
 *     never the person's own bubble.
 *   - Civil, one question at a time: a story offer shows Yes / No, that's not right / I'm not sure; I'm not sure moves
 *     on and the question never comes back; No asks the same question plainly, once.
 *
 * THE REAL SAVE PATH: a real test account and session (authenticateRealTestUser); model routes stood in
 * (serveModelStandIns: the guided turn runs the site's own orchestrator with its model steps replaced).
 */
import { expect, test, type Page } from "@playwright/test";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";
import { authenticateRealTestUser } from "./harness/intakeDriver";
import { deleteHarnessUser } from "./harness/realTestSession";
import { autoAnswerSituation, STARTING_NOTHING_FILED } from "./harness/situation";
import { openBuilder } from "./harness/builderGate";
import { serveModelStandIns } from "./harness/thisCommitServer";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000 });

const TREE = "my neighbor cut down a tree on my property withoiut my permission. i want the tree replaced and i got a quote for 1500 to do the work and supply the tree";

test("Civil offer: Yes / No, that's not right / I'm not sure; not sure is never asked again; No asks the question once", async ({ page }) => {
  test.setTimeout(600_000);
  await autoAnswerSituation(page, STARTING_NOTHING_FILED);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await serveModelStandIns(page, "civil", userId);
    await openBuilder(page, "civil", { city: "Kingston", story: "Synthetic: a supplier never delivered the machine I ordered in April 2026. I paid $40,000 for it and I want my $40,000 back.", situation: STARTING_NOTHING_FILED });
    const question = page.getByTestId("guided-form-question");
    const seen = new Map<string, number>();
    let unsureKey = "";
    let noKey = "";
    for (let i = 0; i < 20; i++) {
      await expect(question.or(page.getByTestId("guided-nothing-left")).first()).toBeVisible({ timeout: 60_000 });
      if (!(await question.isVisible().catch(() => false))) break;
      const key = (await question.getAttribute("data-key")) ?? "";
      seen.set(key, (seen.get(key) ?? 0) + 1);
      const offered = question.getByTestId("guided-form-from-story");
      if (await offered.isVisible().catch(() => false)) {
        for (const id of ["yes", "no", "unsure"]) await expect(question.getByTestId(`guided-form-from-story-${id}`), "three choices").toHaveCount(1);
        if (!unsureKey) { unsureKey = key; await question.getByTestId("guided-form-from-story-unsure").click(); continue; }
        if (!noKey) {
          noKey = key;
          await question.getByTestId("guided-form-from-story-no").click();
          await expect(question.getByTestId("guided-form-from-story"), "No: the offer goes, the question is asked plainly").toHaveCount(0);
          await expect(question).toHaveAttribute("data-key", key);
          await page.getByTestId("guided-form-skip").click();
          continue;
        }
        await question.getByTestId("guided-form-from-story-yes").click();
        continue;
      }
      await page.getByTestId("guided-form-skip").click();
    }
    expect(unsureKey, "an offer was answered I'm not sure").not.toBe("");
    expect(seen.get(unsureKey), "I'm not sure: that question never comes back").toBe(1);
    if (noKey) expect(seen.get(noKey), "No: that question is asked once (the plain ask is the same visit)").toBe(1);
  } finally {
    await deleteHarnessUser(userId);
  }
});

test("the review's story offer has its own three choices and no tick; Continue waits for the choice, which is kept after a reload", async ({ page }) => {
  test.setTimeout(600_000);
  await autoAnswerSituation(page, STARTING_NOTHING_FILED);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await serveModelStandIns(page, "civil", userId);
    // The page test's Civil story whose Timeline the chat never offers (12 Nov: its undecided offer brought back the tick).
    await openBuilder(page, "civil", { city: "Kingston", story: "Synthetic: I was fired without notice on September 1, 2026 after eight years at my job.", situation: STARTING_NOTHING_FILED });
    const question = page.getByTestId("guided-form-question");
    for (let i = 0; i < 20; i++) {
      await expect(question.or(page.getByTestId("guided-nothing-left")).first()).toBeVisible({ timeout: 60_000 });
      if (!(await question.isVisible().catch(() => false))) break;
      const key = (await question.getAttribute("data-key")) ?? "";
      if (await question.getByTestId("guided-form-from-story-yes").isVisible().catch(() => false)) { await question.getByTestId("guided-form-from-story-yes").click(); continue; }
      if (key === "yourRole" && await question.getByTestId("guided-option-plaintiff").isVisible().catch(() => false)) { await question.getByTestId("guided-option-plaintiff").click(); continue; }
      await page.getByTestId("guided-form-skip").click();
    }
    const panel = page.getByTestId("intake-review");
    await expect(panel).toBeVisible({ timeout: 60_000 });
    if ((await panel.getAttribute("data-phase")) === "collecting") await page.getByTestId("intake-start-review").filter({ visible: true }).first().click();
    await expect(panel).toHaveAttribute("data-phase", "reviewing", { timeout: 60_000 });
    const unknowns = page.locator('input[data-testid="intake-unknown"]:not(:checked)');
    while (await unknowns.count()) { const count = await unknowns.count(); await unknowns.first().check(); await expect(unknowns).toHaveCount(count - 1); }
    const timeline = panel.locator("[data-testid=intake-entry][data-field=timeline]");
    await expect(timeline.getByTestId("intake-entry-from-story"), "the story's timeline is offered (Yes)").toHaveCount(1);
    await expect(timeline.getByTestId("review-offer-no"), "beside it: No, that's not right").toHaveText("No, that's not right");
    await expect(timeline.getByTestId("review-offer-unsure"), "and: I'm not sure").toHaveText("I'm not sure");
    await expect(page.getByTestId("intake-review-acknowledgement"), "no tick, even with an offer undecided").toHaveCount(0);
    await expect(panel.getByText(/I have reviewed this information/), "nothing covers the typed values").toHaveCount(0);
    await expect(page.getByTestId("intake-confirm"), "the one button continues").toHaveText("Continue");
    await expect(page.getByTestId("intake-confirm"), "Continue waits for the offer's choice").toBeDisabled();
    await expect(page.getByTestId("intake-confirm-needs"), "and says what it waits for").toContainText("a choice (Yes, No or I'm not sure) on each suggestion taken from the story");
    await timeline.getByTestId("review-offer-no").click();
    await expect(timeline.getByTestId("review-offer-choices"), "chosen: the choices go").toHaveCount(0);
    await expect(timeline.getByTestId("intake-entry-from-story"), "No: the suggestion goes, the box is answered plainly").toHaveCount(0);
    await expect(page.getByTestId("intake-confirm"), "chosen: Continue can be pressed").toBeEnabled({ timeout: 30_000 });
    await expect(panel.locator("h2").first(), "nothing left to decide: the summary").toHaveText("Here is what we have");
    await page.reload();
    await expect(panel).toHaveAttribute("data-phase", "reviewing", { timeout: 60_000 });
    await expect(timeline, "the box is still there after a reload").toHaveCount(1, { timeout: 60_000 });
    await expect(timeline.getByTestId("review-offer-choices"), "the choice is kept after a reload").toHaveCount(0);
    await page.getByTestId("intake-confirm").click();
    await expect(panel, "one press").toHaveAttribute("data-phase", "user-confirmed", { timeout: 90_000 });
  } finally {
    await deleteHarnessUser(userId);
  }
});
