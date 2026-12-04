/**
 * PR #463 re-test, remaining review items (2026-10-18):
 *  - opening "Review or correct initial information" does not cancel the
 *    confirmation; an actual edit there returns it to review (not the start);
 *  - Confirm says what is still needed, and Small Claims' date, side and kind of
 *    dispute are offered from the story as suggestions the person chooses —
 *    no forced "I do not know yet";
 *  - stored choices read "Not sure", not "not-sure"; Family's boxes carry the
 *    form's labels, not code names; empty optional details are hidden;
 *  - starting a new case warns before it discards an unsaved one;
 *  - "Start the questions again" keeps every answer the person gave, even after the story is rewritten from start
 *    to finish (site owner, 6 Nov). NOT BUILT YET: a "your story now says X, you answered Y: keep or use" prompt.
 */
import { expect, test, type Page } from "@playwright/test";
import { openBuilder } from "./harness/builderGate";
import { grantSiteAccess } from "./harness/siteAccess";
import { confirmInitialInformation, saveCaseStory, tickIfAsked } from "./harness/intakeReview";
import { fakeAccount } from "./harness/syntheticIntakeAccount";
import { passSituationGate } from "./harness/situation";
import { serveFromThisCommit } from "./harness/thisCommitServer";
import { confirmAndShowNextStep, expectServedNotAskedInReview, expectServedNotAskedOnNextStep, openServedAdd } from "./harness/servedOnce";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 30_000 });

const SC_STORY = "Synthetic story: I paid a contractor $9,000 on May 12, 2026 to fix my roof and he never came back.";
const FAMILY_STORY = "Synthetic story: my former partner and I separated in March 2026 and we have not agreed on parenting time.";

test("Family: boxes carry the form's labels, stored choices read in words, empty optional details are hidden", async ({ page }) => {
  test.setTimeout(180_000);
  await openBuilder(page, "family", { story: FAMILY_STORY });
  await page.getByTestId("guided-form-show-form").click();
  const panel = page.getByTestId("intake-review");
  await page.getByTestId("intake-start-review").click();
  await expect(panel).toHaveAttribute("data-phase", "reviewing");
  const text = await panel.innerText();
  for (const codeName of ["Past Living History", "Property Home Details", "Current Living Situation", "Safety Concerns", "Adoption Details", "Missing Evidence", "Case Stage", "Your Name"]) {
    expect(text, `no box is labelled from its code name: ${codeName}`).not.toContain(codeName);
  }
  expect(text, "a stored choice reads in words").not.toMatch(/\bnot-sure\b/);
  expect(text, "empty optional details are hidden").not.toContain("Evidence still missing (optional later detail)");
  const unlabeled = await panel.locator("textarea:not([aria-label]), input[type=checkbox]:not([aria-label]):not([data-testid])").count();
  expect(unlabeled, "every review box has a label").toBe(0);
});

test("starting a new case warns before discarding an unsaved one", async ({ page }) => {
  test.setTimeout(180_000);
  await openBuilder(page, "family", { story: FAMILY_STORY });
  const firstUrl = page.url();
  await page.goto("/builder?path=small-claims");
  const warning = page.getByTestId("unsaved-case-warning");
  await expect(warning).toContainText("You have an unsaved case in this tab");
  await expect(warning).toContainText("Family case");
  await warning.getByTestId("unsaved-case-keep").click();
  await expect(page).toHaveURL(new RegExp(new URL(firstUrl).searchParams.get("intake")!));
  await expect(page.getByTestId("intake-review")).toBeVisible();
  const kept = await page.evaluate(() => sessionStorage.getItem("courtSimplifiedGuestIntakeSession") ?? "");
  expect(kept).toContain("parenting time");

  await page.goto("/builder?path=small-claims");
  await page.getByTestId("unsaved-case-discard").click();
  await expect(page.getByTestId("unsaved-case-warning")).toHaveCount(0);
  // Small Claims opens the two pages since one path (3 Dec 2026), not the old review: what is checked is that the
  // discarded case is gone. Discard navigates to the new case: a read made while the page is still navigating proves nothing
  // and is read again (CI, #644: "Execution context was destroyed" failed the run on the read, not on the case).
  const discardedGone = () => page.evaluate(() => !(sessionStorage.getItem("courtSimplifiedGuestIntakeSession") ?? "").includes("parenting time")).catch(() => false);
  await expect.poll(discardedGone, { message: "the discarded case is gone", timeout: 60_000 }).toBe(true);
});

// Step 2: the side is the situation answer, so the served sentence no longer answers it; what
// it still answers -- what was filed (asked on its own by design) and the day -- is each
// confirmed once, and the sentence is never offered again after its questions are answered.
test("Family: one sentence that answers several questions is confirmed once per question, never again", async ({ page }) => {
  test.setTimeout(180_000);
  await openBuilder(page, "family", { story: "Synthetic story: we were never married and there has never been a court order. I was served with her Application on October 9, 2026.", situation: { where: "going", started: "them", papers: "not-sure", receivedOn: "unknown" } });
  const quote = "I was served with her Application on October 9, 2026";
  const offer = page.getByTestId("guided-form-from-story");
  const confirmed: string[] = [];
  for (let step = 0; step < 12; step++) {
    const skip = page.getByTestId("guided-form-skip");
    await expect(skip.or(offer).or(page.getByTestId("guided-form-done")).first()).toBeVisible({ timeout: 60_000 });
    if (await offer.isVisible()) {
      const group = (await offer.getAttribute("data-group")) ?? "";
      if ((await offer.innerText()).includes(quote)) {
        for (const key of group.split(" ")) {
          expect(confirmed, `"${key}" is offered from the same sentence a second time`).not.toContain(key);
          confirmed.push(key);
        }
      }
      await page.getByTestId("guided-form-from-story-yes").click();
    } else if (await skip.isVisible()) await skip.click();
    else break;
  }
  // The day was answered "I don't know the date" at the start (receivedOn: unknown), so it is never offered again, not even
  // from the story (site owner, 31 Oct; until then the story could offer it once): the sentence answers what was filed, once.
  expect(confirmed.sort(), "the sentence answers what was filed, once; the day said not known is never offered again").toEqual(["filedDocuments"]);
  await expect(page.getByTestId("guided-form-from-story").filter({ hasText: quote })).toHaveCount(0);
  await expect(page.getByText("You told us there is already a court order")).toHaveCount(0);
});

test("Family: being served is not recorded as an application filed without its own question; the served date is in the review", async ({ page }) => {
  test.setTimeout(240_000);
  // Signed in, with this commit's own server, so the next step can be opened at the end.
  const account = await fakeAccount(page);
  await serveFromThisCommit(page, "family", account.rows as unknown as Map<string, Record<string, unknown>>);
  await openBuilder(page, "family", { story: "Synthetic story: I got served the papers last week. This is not a court order, just a separation.", situation: { where: "going", started: "them", papers: "not-sure", receivedOn: "unknown" } });
  const offer = page.getByTestId("guided-form-from-story");
  for (let step = 0; step < 4 && !(await offer.isVisible()); step++) {
    const skip = page.getByTestId("guided-form-skip");
    await expect(skip.or(offer).first()).toBeVisible({ timeout: 60_000 });
    if (await skip.isVisible()) await skip.click();
  }
  await expect(offer).toBeVisible({ timeout: 60_000 });
  // With the side from the start (step 2), the first reading offered is what was filed: on its own.
  const filed = page.locator('[data-testid="guided-form-from-story"][data-group="filedDocuments"]');
  await expect(filed, "'What has been filed' is asked on its own").toBeVisible();
  await expect(filed).toContainText("Is that right?");

  const panel = page.getByTestId("intake-review");
  await page.getByTestId("intake-start-review").click();
  await expect(panel).toHaveAttribute("data-phase", "reviewing");
  await expect(panel).toContainText("Day you were served");
  await expect(panel).toContainText("Your story says: “Synthetic story: I got served the papers last week.”");
  // Not known at the start, so never asked again (site owner, 31 Oct; it replaced option 1's one
  // more offer here): the quiet line in the box's place, and its "Add it" takes the day.
  await expectServedNotAskedInReview(page);
  // Typed key by key (re-test round 4: spaces vanished while typing; pasting kept them).
  const served = await openServedAdd(page);
  await served.click();
  await served.pressSequentially("October 12, 2026", { delay: 30 });
  await expect(served, "spaces survive typing").toHaveValue("October 12, 2026");
  await served.press("Enter");
  // Saved through the one change path: the review then shows it as the person's answer.
  await expect(panel.locator('[data-testid=intake-entry-held][data-fact="servedDate"]').first(), "the day added is held as the person's answer, as typed").toContainText("October 12, 2026");
  expect(await panel.innerText()).not.toMatch(/Property \/ equalization|Matrimonial home \/ exclusive possession/);
  // Offered exactly once: the next step does not ask it again.
  await confirmAndShowNextStep(page);
  await expectServedNotAskedOnNextStep(page);
});

// #469 re-test: civil's remaining questions had only "I do not know yet" boxes.
test("civil: every remaining question in the review can be answered there, and an answer clears it", async ({ page }) => {
  test.setTimeout(180_000);
  await openBuilder(page, "civil", { story: "Synthetic story: a supplier kept my $62,000 deposit and never delivered the equipment." });
  await page.getByTestId("guided-form-show-form").click();
  const panel = page.getByTestId("intake-review");
  await page.getByTestId("intake-start-review").click();
  await expect(panel).toHaveAttribute("data-phase", "reviewing");
  const questions = panel.getByTestId("intake-initial-question");
  const count = await questions.count();
  test.skip(count === 0, "the story answered every initial question");
  for (let index = 0; index < count; index++) {
    const question = questions.nth(index);
    const answerable = question.locator("button:not([data-testid=intake-unknown]), input[type=text], input[data-testid=intake-field-pick]");
    expect(await answerable.count(), `"${await question.locator("p").first().innerText()}" has a way to answer it`).toBeGreaterThan(0);
  }
  const first = questions.first();
  const id = await first.getAttribute("data-question");
  const choice = first.getByTestId("intake-field-choice").first();
  const pick = first.getByTestId("intake-field-pick").first();
  if (await choice.count()) await choice.click();
  else if (await pick.count()) { await pick.check(); await first.getByTestId("intake-field-save").click(); }
  else {
    const box = first.locator("input[type=text]");
    await box.fill("Synthetic answer");
    await box.press("Enter");
  }
  await expect(panel.locator(`[data-testid=intake-initial-question][data-question="${id}"]`)).toHaveAttribute("data-answered", "true");
});
