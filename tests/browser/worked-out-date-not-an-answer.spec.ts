/**
 * A DATE THE SITE WORKED OUT FROM THE STORY NEVER REPLACES AN ANSWER THE PERSON GAVE, AND IS NEVER SHOWN AS ONE
 * (Chrome check of production c38e69fd, 8 Nov 2026, B2).
 *
 * Chrome, Small Claims: "When it happened: March 2026" was the person's answer; the next step's "Work out your dates"
 * kept "June 1, 2026" from the story (the repayment date) for "On what day did the thing your claim is about happen", and
 * "When it happened" then said June 1, 2026, the review "2026-06-01 (as you changed it)", though nothing was changed.
 * Civil: "When it happened: March 1, 2026" for a loan made in June 2025. Cause found here: the step page keeps a date the
 * story reading found by itself, so its deadline is counted at once (StageAnswerPanel), and that save was recorded as the
 * person's newest answer to "When it happened" (factSave.ts positionFactWrites, force) and read as one (caseFile.ts).
 *
 * What it checks, in all three courts, with the real save path (a real local or staging account; realTestSession.ts
 * refuses production) and the model stand-ins: a confirmed case and its next step; the story reading's date for the step
 * (master_result.casePicture, as the case reader saves it in production) set on the case; then the case page and review:
 *   1. "When it happened" is the person's own answer (Small Claims: "March 2026"), never the date kept from the story;
 *   2. no line of the review says "(as you changed it)": the person changed nothing;
 *   3. CHECK 21 (site owner, 11 Dec 2026, "Check 21 wins"; this check said the opposite before): the story's day counts no
 *      deadline until the person confirms it: it is offered with its Yes and no counted deadline is shown for it (June 1,
 *      2028; Civil March 1, 2028); an "If <day> is right" line for it is on the card exactly when the Case file page says
 *      it too (one deadline on every page, story 21 of the live runs of #733).
 *   4. Yes on the story's day counts it at once as the person's date for the step (and after a reload), and "When it
 *      happened" is still their own answer.
 * Family's starting step asks no date to count from; the review check (2) runs there too.
 *
 * WHAT FAILURE THIS CATCHES: a date the site worked out shown as, or replacing, the person's answer.
 */
import { expect, test, type Page } from "@playwright/test";
import { authenticateRealTestUser } from "./harness/intakeDriver";
import { deleteHarnessUser, harnessAdmin } from "./harness/realTestSession";
import { autoAnswerSituation, STARTING_NOTHING_FILED } from "./harness/situation";
import { openBuilder } from "./harness/builderGate";
import { serveModelStandIns } from "./harness/thisCommitServer";
import { recordInitialUnknowns, tickIfAsked } from "./harness/intakeReview";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000 });

const CASES = {
  "small-claims": { story: "Synthetic: In March 2026 I lent my friend Alex Testwood $4,500 for a car repair. He promised in a text message to pay me back by June 1, 2026. He has not paid anything back.", read: { month: 6, day: 1, date: "2026-06-01", quote: "He promised in a text message to pay me back by June 1, 2026." }, kept: /June 1, 2026/, deadline: "June 1, 2028" },
  civil: { story: "Synthetic: In June 2025 I lent my former business partner, Dana Testwood, $85,000 by e-transfer to buy equipment. She signed a one-page note promising to repay it by March 1, 2026. She has paid nothing.", read: { month: 3, day: 1, date: "2026-03-01", quote: "promising to repay it by March 1, 2026" }, kept: /March 1, 2026/, deadline: "March 1, 2028" },
  family: { story: "Synthetic: Jordan Testfield and I lived together from 2018 to August 2025 but never married. Our daughter is 6 and lives with me. I want a regular parenting-time schedule.", read: null, kept: null, deadline: null },
} as const;

async function readyToConfirm(page: Page, court: string) {
  const panel = page.getByTestId("intake-review");
  if (await panel.getAttribute("data-phase") === "collecting") await page.getByTestId("intake-start-review").filter({ visible: true }).first().click();
  await expect(panel).toHaveAttribute("data-phase", "reviewing");
  if (court === "small-claims") {
    // The person's own answer to "When it happened", in the review's question.
    const question = page.locator('[data-question="sc-orient-when-happened"]');
    await expect(question, "the review asks when it happened").toBeVisible({ timeout: 30_000 });
    const box = question.locator('input[type="text"], input:not([type]), textarea').first();
    await box.fill("March 2026");
    await box.blur();
    const save = question.getByTestId("intake-field-save");
    if (await save.isVisible().catch(() => false)) await save.click();
    const kind = page.locator('[data-question="sc-orient-dispute-category"]').getByRole("button").first();
    if (await kind.count()) await kind.click();
  }
  await recordInitialUnknowns(page);
  await tickIfAsked(page);
}

for (const court of ["civil", "family"] as const) {
  test(`a date worked out from the story never replaces the person's answer or shows as changed -- ${court}`, async ({ page }) => {
    test.setTimeout(600_000);
    const { story, read, kept, deadline } = CASES[court];
    const userId = await authenticateRealTestUser(page, { realCases: true });
    try {
      await autoAnswerSituation(page, STARTING_NOTHING_FILED);
      await serveModelStandIns(page, court, userId);
      await openBuilder(page, court, { city: "Ottawa", story });
      await page.getByTestId("guided-form-show-form").click();
      await expect(page.getByTestId("intake-save-status")).toHaveAttribute("data-notice", /saved/i, { timeout: 60_000 });
      const id = new URL(page.url()).searchParams.get("intake") ?? "";
      await readyToConfirm(page, court);
      await page.getByTestId("intake-confirm").click();
      await expect(page.getByTestId("intake-review")).toHaveAttribute("data-phase", "user-confirmed", { timeout: 90_000 });
      await page.getByTestId("intake-continue-guidance").click();
      await expect(page.getByTestId("completed-case-overview")).toBeVisible({ timeout: 240_000 });
      await expect(page.getByTestId("intake-save-status")).toHaveAttribute("data-notice", /saved/i, { timeout: 60_000 });
      await page.waitForTimeout(3_000);
      // The story reading's date for the step, as the case reader saves it in production (the stand-ins read none).
      if (read) {
        const admin = harnessAdmin();
        const row = await admin.from("cases").select("master_result").eq("id", id).single();
        const master = (row.data?.master_result ?? {}) as Record<string, unknown>;
        await admin.from("cases").update({ master_result: { ...master, casePicture: { side: null, events: [], dates: [{ questionId: "case-date-act-or-omission", ...read }] } } }).eq("id", id);
      }
      await page.goto(`/cases/${id}`);
      await expect(page.getByTestId("stage-answer-panel")).toBeVisible({ timeout: 90_000 });
      await page.waitForTimeout(6_000);
      await page.reload();
      await expect(page.getByTestId("stage-answer-panel")).toBeVisible({ timeout: 90_000 });
      await page.waitForTimeout(3_000);

      // 3. Check 21: the story's day, not yet confirmed, counts no deadline: it is offered with its Yes. Whatever the card
      // says as "If <day> is right" for it, the Case file page says the same (story 21 of the live runs of #733, rule (D)
      // one deadline on every page): a property, so it holds both now (the case picture's day is not in the case file, so
      // neither says one) and once the case file holds story days by their moment (Part 2: both say it).
      if (deadline && kept) {
        await expect(page.getByTestId("stage-answer-date-suggestion-case-date-act-or-omission"), "3. the story's day is offered with its Yes").toBeVisible({ timeout: 30_000 });
        await expect(page.getByTestId("next-step-deadline").filter({ hasText: deadline }), "3. no counted deadline from the unconfirmed story day").toHaveCount(0);
        const cardSays = await page.getByTestId("if-right-deadline").filter({ hasText: deadline }).count();
        await page.goto(`/cases/${id}/case-file`);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(3_000);
        const caseFileSays = await page.getByTestId("if-right-deadline").filter({ hasText: deadline }).count();
        expect(cardSays > 0, "3. the card's conditional for the story day is the Case file page's").toBe(caseFileSays > 0);
        await page.goto(`/cases/${id}`);
        await expect(page.getByTestId("stage-answer-panel")).toBeVisible({ timeout: 90_000 });
        await page.waitForTimeout(3_000);
      }
      // 1. "When it happened" is the person's answer, never the date kept from the story.
      const when = page.locator('[data-testid="case-file-line"][data-fact="whenHappened"]');
      if (kept && await when.count()) await expect(when, "1. \"When it happened\" shows the date kept from the story").not.toContainText(kept);

      // 4. Check 21's other half: the person's Yes on the story's day counts it, at once, as their date for this step; and
      // an answer they already gave to "When it happened" is never replaced by it. With no answer of their own there (civil:
      // the review does not ask it), that Yes IS their answer, so the line may then show the day (dispatched CI run
      // 48815767537: "When it happenedMarch 1, 2026" after Yes, where nothing had been answered).
      if (deadline && kept) {
        const before = (await when.count()) ? (await when.innerText().catch(() => "")) : "";
        const ownAnswer = Boolean(before.trim()) && !kept.test(before) && !/not known yet|not answered|still to add/i.test(before);
        await page.getByTestId("stage-answer-date-suggestion-case-date-act-or-omission").click({ timeout: 30_000 });
        await expect(page.getByTestId("next-step-deadline").filter({ hasText: deadline }).first(), "4. after Yes, the deadline is counted from the story's day").toBeVisible({ timeout: 60_000 });
        await expect(page.getByTestId("if-right-deadline").filter({ hasText: kept }), "4. and the conditional is gone").toHaveCount(0);
        await page.reload();
        await expect(page.getByTestId("stage-answer-panel")).toBeVisible({ timeout: 90_000 });
        await expect(page.getByTestId("next-step-deadline").filter({ hasText: deadline }).first(), "4. after a reload, the confirmed day still counts").toBeVisible({ timeout: 60_000 });
        if (ownAnswer && await when.count()) await expect(when, "4. \"When it happened\" is still the person's own answer after Yes").not.toContainText(kept);
      }

      // 2. Nothing in the review says "(as you changed it)".
      await page.goto(`/builder?path=${court}&intake=${id}&step=${"form"}`);
      await page.getByTestId("intake-view-review").click({ timeout: 60_000 });
      await expect(page.getByTestId("intake-review"), "2. the review says an answer was changed").not.toContainText("as you changed it", { timeout: 15_000 });
    } finally {
      await deleteHarnessUser(userId);
    }
  });
}
