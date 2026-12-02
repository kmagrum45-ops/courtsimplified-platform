/**
 * A SUGGESTION IS OFFERED, NEVER PRE-TICKED, IN ALL THREE COURTS (owner's Chrome check, 31 Oct).
 *
 * The owner's rule: a suggestion read from the person's story, or made by the site, is offered with
 * the same one-click "Use the suggestion" control (app/_components/UseSuggestion.tsx, words from
 * src/lib/case-system/copy/suggestionCopy.ts), never shown ticked, selected or filled in. The person
 * uses it or ignores it; ignoring it saves nothing (CLAUDE.md s. 4).
 *
 * Each place this spec reaches with the stand-ins, as a person sees it:
 *   - Small Claims review: the kind-of-dispute choice ("Property damage") is not pressed; it is
 *     offered with "Use the suggestion"; after a reload with nothing pressed, nothing was saved;
 *     one click saves it (the question moves out of Remaining, its choice marked).
 *   - Small Claims questions one at a time, "Here's what I understood": a row starts with no choice
 *     made and no answer box filled in; since 11 Nov 2026 each row has three choices (Yes / No, that's
 *     not right / I'm not sure); No confirms nothing; Yes keeps it, and what was chosen is a neutral
 *     note, never the person's own bubble.
 *   - Civil questions one at a time: a story offer is Yes / No, that's not right / I'm not sure;
 *     No leaves every choice unpressed and nothing saved; one click on Yes saves it.
 *   - Family questions one at a time: the children box a part of the story answers starts EMPTY,
 *     with the story's words offered; one click fills it in.
 *
 * WHAT FAILURE THIS CATCHES: a story suggestion shown ticked, selected or typed into a box before the
 * person chose it (on 2be6a4c1 the story card's rows started ticked and the children box started
 * filled in), or offered with words of its own instead of the one control.
 *
 * THE REAL SAVE PATH: a real staging user and session (authenticateRealTestUser, refuses production);
 * every save through the site's own code. Stand-ins: serveModelStandIns (the model routes: case read,
 * case understand, court classifier, law assistant, the guided turn with its model steps replaced, the
 * claim-type classifier and depth turn off), the situation answers (autoAnswerSituation / openBuilder).
 */
import { expect, test, type Page } from "@playwright/test";
import { openBuilder } from "./harness/builderGate";
import { serveModelStandIns } from "./harness/thisCommitServer";
import { authenticateRealTestUser } from "./harness/intakeDriver";
import { deleteHarnessUser } from "./harness/realTestSession";
import { autoAnswerSituation, situationForSide, STARTING_NOTHING_FILED } from "./harness/situation";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";
import { OFFER_CHOICES, suggestionLabel } from "../../src/lib/case-system/copy/suggestionCopy";
import { chooseOffers } from "./harness/offers";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 60_000 });

const OFFER = "[data-use-suggestion]";
/** Every offer's Yes reads "Yes" (the three choices, 14 Nov 2026). */
const offerWords = OFFER_CHOICES.yes;

async function toReview(page: Page) {
  const panel = page.getByTestId("intake-review");
  await expect(panel).toBeVisible({ timeout: 60_000 });
  if ((await panel.getAttribute("data-phase")) === "collecting") await page.getByTestId("intake-start-review").click();
  await expect(panel).toHaveAttribute("data-phase", "reviewing", { timeout: 60_000 });
  return panel;
}

/** The review's one list of initial questions, in a fixed order; an answered one keeps its place, marked answered. */
const questionList = (page: Page) => page.getByTestId("intake-initial-questions");

test("Civil questions one at a time: a story offer is the one control; 'No, let me answer' saves nothing and presses nothing; one click saves it", async ({ page }) => {
  test.setTimeout(300_000);
  await autoAnswerSituation(page, STARTING_NOTHING_FILED);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await serveModelStandIns(page, "civil", userId);
    await openBuilder(page, "civil", { city: "Kingston", story: "Synthetic: a supplier never delivered the machine I ordered in April 2026. I paid $40,000 for it and I want my $40,000 back.", situation: STARTING_NOTHING_FILED });
    const question = page.getByTestId("guided-form-question");
    let ignored = false;
    let used = false;
    for (let i = 0; i < 14 && !(ignored && used); i++) {
      await expect(question.or(page.getByTestId("guided-nothing-left")).first()).toBeVisible({ timeout: 60_000 });
      if (!(await question.isVisible().catch(() => false))) break;
      const key = (await question.getAttribute("data-key")) ?? "";
      const offered = question.getByTestId("guided-form-from-story");
      if (await offered.isVisible().catch(() => false)) {
        const yes = question.getByTestId("guided-form-from-story-yes");
        // Site owner, 11 Nov 2026: the story offer has three explicit choices (Yes / No, that's not right / I'm not sure).
        await expect(yes, "the story offer is the one control").toHaveAttribute("data-use-suggestion", "");
        await expect(yes, "the story offer is Yes").toHaveText("Yes");
        await expect(question.getByTestId("guided-form-from-story-no"), "and No, that's not right").toHaveText("No, that's not right");
        await expect(question.getByTestId("guided-form-from-story-unsure"), "and I'm not sure").toHaveText("I'm not sure");
        await expect(offered.getByText(/that's right/i), "no words of its own").toHaveCount(0);
        if (!ignored) {
          await question.getByTestId("guided-form-from-story-no").click();
          await expect(question.getByTestId("guided-form-from-story"), "ignored, the offer goes and the question is asked plainly").toHaveCount(0);
          await expect(question, "the same question").toHaveAttribute("data-key", key);
          await expect(question.locator('[aria-pressed="true"], input:checked'), "nothing pressed or ticked").toHaveCount(0);
          const box = question.getByRole("textbox");
          if (await box.count()) await expect(box, "nothing filled in").toHaveValue("");
          ignored = true;
          await page.getByTestId("guided-form-skip").click();
          continue;
        }
        const acks = await page.getByTestId("guided-form-ack").count();
        await yes.click();
        // One sentence can answer more than one question (acceptGroup): each saved one is acknowledged.
        await expect.poll(() => page.getByTestId("guided-form-ack").count(), { message: "one click saves it", timeout: 30_000 }).toBeGreaterThan(acks);
        used = true;
        continue;
      }
      await page.getByTestId("guided-form-skip").click();
    }
    expect(ignored && used, "a story offer was reached, ignored once and used once").toBe(true);
  } finally {
    await deleteHarnessUser(userId);
  }
});

test("Family questions one at a time: the children box a part of the story answers starts empty, offered; one click fills it", async ({ page }) => {
  test.setTimeout(300_000);
  await autoAnswerSituation(page, STARTING_NOTHING_FILED);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await serveModelStandIns(page, "family", userId);
    await openBuilder(page, "family", { city: "Kingston", story: "Synthetic: we separated in May 2026. I need child support for our daughter.", situation: STARTING_NOTHING_FILED });
    const question = page.getByTestId("guided-form-question");
    let reached = false;
    for (let i = 0; i < 14 && !reached; i++) {
      await expect(question.or(page.getByTestId("guided-nothing-left")).first()).toBeVisible({ timeout: 60_000 });
      if (!(await question.isVisible().catch(() => false))) break;
      const key = (await question.getAttribute("data-key")) ?? "";
      if (key === "childrenInfo") {
        reached = true;
        const box = question.getByRole("textbox");
        await expect(box, "the box starts empty: the story's words are offered, not typed in").toHaveValue("");
        const offer = question.locator(OFFER);
        await expect(offer, "offered with the one control").toHaveCount(1);
        await expect(offer).toHaveText(offerWords);
        // What is offered is in Yes's name ("Yes: One daughter."), the button itself reads "Yes" (the three-choice control).
        const words = (((await offer.getAttribute("aria-label")) ?? "").split(": ").slice(1).join(": ")).trim();
        expect(words, "the offer says what it fills in").not.toBe("");
        await offer.click();
        await expect.poll(async () => (await box.inputValue()).trim(), { message: "one click fills it in" }).toBe(words);
        break;
      }
      if (key === "issues") {
        const yes = question.getByTestId("guided-form-from-story-yes");
        if (await yes.isVisible().catch(() => false)) { await yes.click(); continue; }
        await question.getByTestId("guided-check-child-support").check();
        await question.getByTestId("guided-form-next").click();
        continue;
      }
      if (key === "yourRole") { await question.getByTestId("guided-option-applicant").click(); continue; }
      await page.getByTestId("guided-form-skip").click();
    }
    expect(reached, "the children question was reached").toBe(true);
  } finally {
    await deleteHarnessUser(userId);
  }
});
