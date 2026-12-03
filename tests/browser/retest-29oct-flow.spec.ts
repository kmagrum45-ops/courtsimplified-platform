/**
 * Chrome re-test, 29 Oct, item D1: "Continue to your next steps" showed a red line and
 * sent the person back to "Review your initial case information", after PR #499 (the
 * jsonb key-order bounce) was already live.
 *
 * WHAT FAILURE THIS CATCHES: a confirmation silently cancelled by an answer that adds a
 * fact and changes none. The person stopped the questions early ("Stop initial
 * questions and review"), confirmed, then answered one more question. The server's
 * rule (intakeReview.ts existingFactChanged, used by intakeCheckpoint.ts) does not
 * count a first value as a change; the browser (IntakeRecovery.tsx put) counted any
 * difference, so the tick disappeared and the next Continue bounced.
 *
 * Run on civil ("civil", CivilIntake.tsx) and Family ("family", FamilyIntake.tsx), whose
 * Continue leads to the next step after Confirm (IntakeRecovery.tsx ContinueKey).
 *
 * The old Small Claims screens were removed 2 Dec 2026 (Small Claims is one flow of two
 * pages): the two Small Claims routes ("guided" and "form") and the Small Claims tests that
 * drove them (a changed answer on the form, next steps offered for updating, OWNER-5,
 * OWNER-7, a date added on the next-step page, typing into the form's timeline) went with
 * them.
 *
 * Wanted property: an answer that only ADDS a fact keeps the confirmation, and the
 * next step loads. The other half of the rule (a CHANGED answer still cancels the
 * confirmation) is asserted for free by scripts/verification/verifyConfirmationRule.ts.
 *
 * Fixed by the one rule (intakeReview.ts renewsInputRevision, applied by the browser
 * store through applyFactRevisions).
 *
 * Served by this commit's own code (harness/thisCommitServer.ts): no AI, no database.
 * Run: npx playwright test tests/browser/retest-29oct-flow.spec.ts (against a build
 * served on PLAYWRIGHT_BASE_URL, with SITE_ACCESS_PASSWORD in the environment).
 */
import { expect, test, type Page } from "@playwright/test";
import { fakeAccount } from "./harness/syntheticIntakeAccount";
import { grantSiteAccess } from "./harness/siteAccess";
import { autoAnswerSituation, STARTING_NOTHING_FILED } from "./harness/situation";
import { serveFromThisCommit } from "./harness/thisCommitServer";
import { isKnownProblem } from "./harness/knownProblems29oct-flow";
import { openBuilder } from "./harness/builderGate";
import { recordInitialUnknowns, tickIfAsked } from "./harness/intakeReview";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 60_000 });

const CIVIL_STORY = "Synthetic: I hired Test Builder Ltd. in March 2026 to build an addition for $180,000. They took $90,000 and abandoned the job in June 2026.";
const FAMILY_STORY = "Synthetic: my former partner and I separated in March 2026 and we disagree about parenting time for our daughter.";

/** Each route's name, as listed in harness/knownProblems29oct-flow.ts while it fails. */
const NAMES = {
  civil: "retest-29oct D1: confirmed early, one more answer, Continue goes to the next step -- civil (civil-addition)",
  family: "retest-29oct D1: confirmed early, one more answer, Continue goes to the next step -- family (family-parenting)",
} as const;
type Route = keyof typeof NAMES;

async function confirmHere(page: Page) {
  const panel = page.getByTestId("intake-review");
  if (await panel.getAttribute("data-phase") === "collecting") await page.getByTestId("intake-start-review").click();
  await expect(panel).toHaveAttribute("data-phase", "reviewing");
  const q = (id: string) => page.locator(`[data-question="${id}"]`);
  const kind = q("sc-orient-dispute-category").getByRole("button").first();
  if (await kind.count()) await kind.click();
  if (await q("sc-claim-filed").count()) await q("sc-claim-filed").getByRole("button", { name: "No", exact: true }).click();
  const use = q("sc-amount-claimed").getByRole("button", { name: /^Yes: .*$/ });
  if (await use.count()) await use.first().click();
  await recordInitialUnknowns(page);
  await tickIfAsked(page);
  await page.getByTestId("intake-confirm").click();
  await expect(panel).toHaveAttribute("data-phase", "user-confirmed", { timeout: 90_000 });
}

/**
 * Civil or Family questions one at a time: stop early, confirm, then add one fact the case does not hold.
 *
 * Before #515 the added answer was the next question of the chat. That question was always one the
 * review had just recorded "I do not know yet" for, offered again from the story -- which the owner's
 * rule now forbids (site owner, 31 Oct: an unsure fact is never offered again, not in the review and
 * not as the story's suggestion), so after Confirm the chat rightly has nothing left to
 * ask. A fact neither the story, the start answers nor the review gives is "Evidence still missing":
 * no question of the chat or the review asks it, and its box on this area's own form is empty. It is
 * answered there, on the same area's intake (CivilIntake.tsx / FamilyIntake.tsx), so Continue is still
 * that area's Continue: the D1 property is unchanged -- a first value added after Confirm keeps the
 * confirmation, and Continue goes to the next step.
 */
async function guidedForm(page: Page, court: "civil" | "family", rows: Map<string, Record<string, unknown>>) {
  await openBuilder(page, court, { city: "Kingston", story: court === "civil" ? CIVIL_STORY : FAMILY_STORY });
  const question = page.getByTestId("guided-form-question");
  await expect(question).toBeVisible({ timeout: 60_000 });
  await confirmHere(page);

  // One more answer, after Confirm: a fact nothing has given yet, in a box that was empty.
  await page.getByTestId("guided-form-show-form").click();
  const box = page.locator("label").filter({ has: page.locator("span.font-semibold", { hasText: /^Evidence still missing$/ }) }).locator("textarea");
  await expect(box, "the box answered after Confirm was empty: this adds a fact, it changes none").toHaveValue("");
  const added = court === "civil" ? "Synthetic: the signed change order from April 2026." : "Synthetic: our daughter's school attendance record.";
  await box.fill(added);
  await box.blur();
  // The answer was taken: saved with the case.
  await expect.poll(() => JSON.stringify([...rows.values()].map((row) => (row.master_result as Record<string, unknown> | undefined)?.intakeCheckpoint ?? null)), { timeout: 30_000 }).toContain(added.slice(11, 40));
}

const ROUTES: Record<Route, { court: "civil" | "family"; run: (page: Page, rows: Map<string, Record<string, unknown>>) => Promise<void> }> = {
  civil: { court: "civil", run: (page, rows) => guidedForm(page, "civil", rows) },
  family: { court: "family", run: (page, rows) => guidedForm(page, "family", rows) },
};

for (const route of Object.keys(NAMES) as Route[]) {
  const name = NAMES[route];
  test(name, async ({ page }) => {
    // SHOW_KNOWN=1 runs it as a plain test, to see the failing line.
    test.fail(isKnownProblem(name) && !process.env.SHOW_KNOWN, "known problem D1 (harness/knownProblems29oct-flow.ts)");
    test.setTimeout(480_000);
    await grantSiteAccess(page);
    await autoAnswerSituation(page, STARTING_NOTHING_FILED);
    const account = await fakeAccount(page);
    await serveFromThisCommit(page, ROUTES[route].court, account.rows as unknown as Map<string, Record<string, unknown>>);

    await ROUTES[route].run(page, account.rows as unknown as Map<string, Record<string, unknown>>);
    await page.waitForTimeout(3_000);

    // The wanted property: still confirmed, and the next step loads with no "needs confirming" line.
    const panel = page.getByTestId("intake-review");
    await expect(panel, "an added answer keeps the confirmation").toHaveAttribute("data-phase", "user-confirmed", { timeout: 10_000 });
    await page.getByRole("button", { name: /^(Continue to your next steps|Show my next step)$/ }).first().click();
    await expect(page.getByText(/needs confirming before your next steps|is not confirmed yet/), "no red line sending the person back").toHaveCount(0);
    await expect(page.getByTestId("completed-case-overview"), "the next step loads").toBeVisible({ timeout: 120_000 });
  });
}