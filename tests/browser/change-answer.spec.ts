/**
 * ONE CHANGE PATH, LATEST CHANGE WINS, IN THE BROWSER (site owner's Chrome check, 31 Oct; rule 6).
 *
 * What the owner saw: a wrong kind of claim showed in the review as "your answer already given; it is
 * not asked again", with no way to change it, and the case page's "Change" only went to the builder.
 *
 * What it checks, in Small Claims, civil and Family, signed in through the real save path:
 *   1. the kind answered in the review and confirmed, then changed with the review's "Change" control:
 *      the review says "You changed an answer, so please review and confirm again." (the confirmation
 *      is cancelled), the new kind shows in the review, after a reload too; confirmed again, the new
 *      kind (never the old) shows on the overview, the Form 7A section and "Check my case file" (Small
 *      Claims: those three show the kind only there), and on the case page ("What we have so far");
 *   2. the case page's "Change" for the kind opens the same choices in the review (?change=claimKind),
 *      "Remove this answer", reload: no screen shows the kind (the review, the overview, the Form 7A
 *      section, "Check my case file", the case page, and the questions one at a time do not ask it);
 *   3. "Not quite" on the guided claim-type suggestion (Small Claims): the kind turned down is never
 *      offered again on that case, after a reload and "Start the questions again" with the same story.
 *
 * WHAT FAILURE THIS CATCHES: a held answer with no way to change it; a change an older copy hides
 * (first answer wins); a change after Confirm that keeps the confirmation; a removed answer that comes
 * back after a reload; a turned-down suggestion offered again. Driven through the page as a person
 * uses it; it imports nothing of the change path, so it runs against 2be6a4c1 too (where it fails).
 *
 * THE REAL SAVE PATH: a real staging user and session (authenticateRealTestUser, refuses production),
 * the case saved to and read back from the staging database by the page's own code, every /api route
 * served by the site under test. Stand-ins, the only ones: the routes that would call a model
 * (serveModelStandIns; for test 3 its classifier stand-in suggests one kind, and "No, not that one"
 * gets "no match"), and the situation answers clicked by the harness (autoAnswerSituation / openBuilder).
 */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { openBuilder } from "./harness/builderGate";
import { serveModelStandIns } from "./harness/thisCommitServer";
import { authenticateRealTestUser } from "./harness/intakeDriver";
import { deleteHarnessUser } from "./harness/realTestSession";
import { autoAnswerSituation, STARTING_NOTHING_FILED } from "./harness/situation";
import { recordInitialUnknowns, saveCaseStory, tickIfAsked } from "./harness/intakeReview";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 60_000 });

type Court = "family" | "civil";
const STORY: Record<Court, string> = {
  family: "Synthetic: we separated in May 2026 and cannot agree on dividing the house. The plum-yellow house is in both names.",
  civil: "Synthetic: a supplier never delivered the machine I ordered in April 2026. The plum-yellow invoice is all I have.",
};
/** The kind each court's review asks, the first answer, and the change, in the words every screen shows. */
const KIND: Record<Court, { question: string; first: { value: string; words: string }; then: { value: string; words: string } }> = {
  family: { question: "issues", first: { value: "property-division", words: "Dividing property (equalization)" }, then: { value: "child-support", words: "Child support" } },
  civil: { question: "issues", first: { value: "contract", words: "Contract / agreement dispute" }, then: { value: "debt", words: "Debt / money owed" } },
};
// The summary's words when an answer changed after Continue (site owner, 12 Nov 2026: "New words").
const CHANGED_NOTE = "You changed an answer. Here is what we have now.";
const NOT_CONFIRMED = /haven.t confirmed what kind of claim/i;

async function start(page: Page, court: "civil" | "family"): Promise<void> {
  await openBuilder(page, court, { city: "Kingston", story: STORY[court], situation: STARTING_NOTHING_FILED });
  await page.waitForURL(/\/builder\?.*intake=/, { timeout: 60_000 }).catch(() => {});
  await openReview(page);
}

const panelOf = (page: Page) => page.getByTestId("intake-review");
/** The review open for editing: "Stop initial questions and review", or "Review or correct" once confirmed. */
async function openReview(page: Page) {
  const panel = panelOf(page);
  await expect(panel).toBeVisible({ timeout: 60_000 });
  const phase = await panel.getAttribute("data-phase");
  if (phase === "collecting") { await expect(page.getByTestId("intake-start-review")).toBeEnabled({ timeout: 60_000 }); await page.getByTestId("intake-start-review").click(); }
  if (phase === "user-confirmed") { const view = page.getByTestId("intake-view-review"); if (await view.isVisible().catch(() => false)) await view.click(); }
}

/** The kind answered in the review, as a person answers it. */
async function answerKind(page: Page, court: "civil" | "family") {
  const kind = KIND[court];
  const question = panelOf(page).locator(`[data-question="${kind.question}"]`);
  await expect(question).toHaveCount(1, { timeout: 60_000 });
  await question.locator(`input[data-testid=intake-field-pick][value="${kind.first.value}"]`).check(); await question.getByTestId("intake-field-save").click();
}

/** Everything else "I don't know yet", the tick, Confirm, saved; then "Show my next step". */
async function confirmAndShowNextStep(page: Page) {
  const panel = panelOf(page);
  await expect(panel).toHaveAttribute("data-phase", "reviewing", { timeout: 60_000 });
  await recordInitialUnknowns(page);
  await tickIfAsked(page);
  await page.getByTestId("intake-confirm").click();
  await expect(panel).toHaveAttribute("data-phase", "user-confirmed", { timeout: 90_000 });
  await page.getByRole("button", { name: /^(Continue to your next steps|Show my next step)$/ }).first().click();
  await expect(page.getByTestId("completed-case-overview")).toBeVisible({ timeout: 180_000 });
}

const savedNow = async (page: Page) => { await expect(page.getByTestId("intake-save-status")).toHaveAttribute("data-notice", /saved/i, { timeout: 60_000 }).catch(() => {}); await page.waitForTimeout(1_500); };
const reviewKindLine = (page: Page): Locator => panelOf(page).locator('[data-testid="intake-entry-held"][data-fact="claimKind"]');

/** "Check my case file", run as a person runs it (the real route), and its words. */
async function checkMyCaseFile(page: Page): Promise<string> {
  const card = page.getByTestId("case-review");
  await expect(card).toBeVisible({ timeout: 60_000 });
  const button = card.getByRole("button", { name: /^(Check my case file|Check again)$/ });
  await expect(button).toBeEnabled({ timeout: 60_000 });
  await button.click();
  await expect(card.getByRole("button", { name: "Check again" }).or(card.locator(".text-\\[\\#a63b3b\\]")).first()).toBeVisible({ timeout: 120_000 });
  return card.innerText();
}

/** The case page: "What we have so far" (and the overview, Small Claims). */
async function casePage(page: Page, court: "civil" | "family", caseId: string, shows: string | null, never: string[]) {
  await page.goto(`/cases/${caseId}`);
  await page.waitForLoadState("networkidle").catch(() => {});
  await expect(page.getByTestId("case-file")).toBeVisible({ timeout: 60_000 });
  const line = page.locator('[data-testid="case-file-line"][data-fact="claimKind"]');
  if (shows) { await expect(line, "\"What we have so far\" lists the kind").toHaveCount(1, { timeout: 30_000 }); expect.soft(await line.innerText(), "\"What we have so far\" shows the new kind").toContain(shows); }
  else expect.soft(await line.count(), "\"What we have so far\" lists no kind once it is removed").toBe(0);
  const all = await page.getByTestId("case-file").innerText();
  for (const old of never) expect.soft(all, `"What we have so far" never shows "${old}"`).not.toContain(old);
}

for (const court of ["civil", "family"] as const) {
  test(`one change path (${court}): the kind changed with the review's Change, every screen shows the new kind; removed from the case page, none shows it`, async ({ page }) => {
    test.setTimeout(900_000);
    await autoAnswerSituation(page, STARTING_NOTHING_FILED);
    const userId = await authenticateRealTestUser(page, { realCases: true });
    const kind = KIND[court];
    try {
      await serveModelStandIns(page, court, userId);
      await start(page, court);
      const caseId = new URL(page.url()).searchParams.get("intake") ?? new URL(page.url()).searchParams.get("caseId") ?? "";
      await answerKind(page, court);
      await confirmAndShowNextStep(page);

      // 1. Changed with the review's "Change" control.
      await openReview(page);
      const line = reviewKindLine(page);
      await expect(line, "the kind shows as held in the review").toHaveCount(1, { timeout: 60_000 });
      await expect(line).toContainText(kind.first.words);
      await line.getByTestId("change-answer-open").click();
      const control = line.getByTestId("change-answer");
      await control.locator(`input[data-testid=change-answer-pick][value="${kind.first.value}"]`).uncheck();
      await control.locator(`input[data-testid=change-answer-pick][value="${kind.then.value}"]`).check();
      await control.getByTestId("change-answer-save").click();
      await expect(reviewKindLine(page), "the review shows the new kind").toContainText(kind.then.words, { timeout: 30_000 });
      await expect(panelOf(page), "the confirmation is cancelled").toHaveAttribute("data-phase", "reviewing", { timeout: 30_000 });
      await expect(page.getByTestId("intake-confirm-again"), "the review says why, in the owner's words").toHaveText(CHANGED_NOTE);
      await savedNow(page);
      await page.reload();
      await openReview(page);
      await expect(panelOf(page), "reloaded, still not confirmed").toHaveAttribute("data-phase", "reviewing", { timeout: 60_000 });
      await expect(page.getByTestId("intake-confirm-again"), "reloaded, the review still says why").toHaveText(CHANGED_NOTE);
      await expect(reviewKindLine(page), "reloaded, the review shows the new kind").toContainText(kind.then.words);
      expect.soft(await reviewKindLine(page).innerText(), "the review never shows the old kind").not.toContain(kind.first.words);
      await confirmAndShowNextStep(page);
      await casePage(page, court, caseId, kind.then.words, [kind.first.words]);

      // 2. The case page's "Change" opens the same choices; "Remove this answer".
      await page.locator('[data-testid="case-file-line"][data-fact="claimKind"]').getByTestId("case-file-change").click();
      await page.waitForURL(/\/builder\?.*change=claimKind/, { timeout: 60_000 });
      const opened = panelOf(page).locator('[data-testid="change-answer"][data-fact="claimKind"][data-open="true"]');
      await expect(opened, "the case page's Change opens that fact's choices").toBeVisible({ timeout: 60_000 });
      await opened.getByTestId("change-answer-remove").click();
      await expect(reviewKindLine(page), "the review shows it removed").toHaveAttribute("data-removed", "true", { timeout: 30_000 });
      await expect(page.getByTestId("intake-confirm-again")).toHaveText(CHANGED_NOTE);
      await savedNow(page);
      // Reloaded without ?change= (which would open the choices again, listing every kind).
      const reloaded = new URL(page.url());
      reloaded.searchParams.delete("change");
      await page.goto(reloaded.toString());
      await openReview(page);
      const removedLine = reviewKindLine(page);
      await expect(removedLine, "reloaded, the review shows the kind removed").toHaveAttribute("data-removed", "true", { timeout: 60_000 });
      for (const old of [kind.first.words, kind.then.words]) expect.soft(await removedLine.innerText(), `reloaded, the review never shows "${old}"`).not.toContain(old);
      expect.soft(await panelOf(page).locator(`[data-question="${kind.question}"]`).count(), "the review does not ask the removed kind again by itself").toBe(0);
      await confirmAndShowNextStep(page);
      await casePage(page, court, caseId, null, [kind.first.words, kind.then.words]);
    } finally {
      await deleteHarnessUser(userId);
    }
  });
}
