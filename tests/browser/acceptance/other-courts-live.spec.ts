/**
 * THE OTHER COURTS STILL WORK, LIVE (site owner, 2 Dec 2026, "before the new flow goes live", item 6: "Small Claims changes
 * touch shared code (nextStepPractical.ts, the fee list, the form maps). After every merge, run one live story each for
 * Civil, Family and Landlord and Tenant on the preview and show they still pass.").
 *
 * Against a Vercel preview with the real AI, signed in with a real staging account (realTestSession.ts refuses
 * production), one made-up story each:
 *   civil    /?path=civil, a $120,000 unpaid loan: the reading runs, the person continues, and the next screen opens with
 *            no error, no blank page, and no Small Claims form or fee (Form 7A, 9A, $108, $77);
 *   family   /?path=family, a separation with two children: the same, and no Small Claims form or fee;
 *   tenancy  /?path=small-claims, a residential tenant's deposit: the Landlord and Tenant Board notice shows first
 *            (court-path-out-of-scope, the code rule that runs before the AI: CLAUDE.md s. 2a), and no question is asked.
 * Each page is screenshotted; <output>/other-courts.md has one row per court and page: what was seen, PASS or FAIL.
 *
 * WHAT FAILURE THIS CATCHES: a Small Claims change to a shared piece (the fee list, the form maps, the practical cards,
 * page 1) breaking the Civil or Family path, or the tribunal rule, on the real site.
 *
 * Run: PLAYWRIGHT_BASE_URL=<preview> npx playwright test tests/browser/acceptance/other-courts-live.spec.ts
 * (scripts/browser/liveRun.sh sets the gate password and the staging keys; SPEC=other-courts runs this file.)
 */
import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

type Story = { court: "civil" | "family" | "tenancy"; path: string; city: string; story: string };
const STORIES: Story[] = [
  { court: "civil", path: "civil", city: "Ottawa", story: "My former business partner Test Riley Okafor in Ottawa owes me $120,000 under a written loan agreement we signed on March 3, 2025. He promised to repay it by March 3, 2026 and has paid nothing. I want the money back." },
  { court: "family", path: "family", city: "Ottawa", story: "My spouse Test Casey Morin and I separated on June 1, 2026 in Ottawa after ten years of marriage. We have two children, ages 6 and 9. I want a parenting schedule and child support." },
  { court: "tenancy", path: "small-claims", city: "Toronto", story: "My landlord kept my $1,500 last month's rent deposit when I moved out of my apartment in Toronto on October 31, 2026. I rented the apartment for three years. I want the deposit back." },
];
/** Small Claims papers and fees, never on a Civil or Family page. */
const SMALL_CLAIMS_ONLY = /\bForm (?:7A|9A|10A)\b|\$108\b|\$77\b|Small Claims Court fee/;
const ERROR = /did not finish|could not be processed|something went wrong|application error/i;

async function screen(page: Page, name: string, rows: string[], court: string, problems: string[], outDir: string, n: number) {
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  const shot = `${court}-${String(n).padStart(2, "0")}.jpg`;
  await page.screenshot({ path: `${outDir}/${shot}`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
  const text = (await page.locator("main, body").first().innerText().catch(() => "")).replace(/\s+/g, " ");
  const seen = text.replace(/^[\s\S]*?Log out\s*/, "").slice(0, 200).replace(/\|/g, "/");
  rows.push(`| ${court} | ${name} [image](${shot}) | ${seen} | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ").replace(/\|/g, "/")} |`);
  return text;
}

// STORIES=family (or civil, tenancy; comma-separated) runs only those: the short preview check before merge runs one
// Family or Civil case (site owner, 11 Dec 2026). Blank runs all three.
const ONLY_COURTS = (process.env.STORIES ?? "").split(",").map((each) => each.trim()).filter(Boolean);
for (const story of STORIES.filter((each) => !ONLY_COURTS.length || ONLY_COURTS.includes(each.court))) {
  test(`other courts live: ${story.court}`, async ({ page }, info) => {
    test.setTimeout(600_000);
    const outDir = info.outputPath("");
    fs.mkdirSync(outDir, { recursive: true });
    const rows: string[] = [];
    const failed: string[] = [];
    const userId = await authenticateRealTestUser(page, { realCases: true });
    try {
      await page.goto(`/?path=${story.path}`);
      await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
      await page.getByLabel("City or municipality").fill(story.city);
      await page.getByLabel(STORY_LABEL, { exact: true }).fill(story.story);
      await page.getByTestId("read-story").click();
      const notice = page.getByTestId("home-notice");
      if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
        await notice.getByTestId("acknowledgement-checkbox").check();
        await notice.getByTestId("acknowledgement-continue").click();
      }
      if (story.court === "tenancy") {
        const out = page.getByTestId("court-path-out-of-scope").first();
        const shown = await out.waitFor({ state: "visible", timeout: 120_000 }).then(() => true, () => false);
        const text = shown ? await out.innerText() : "";
        const asked = await page.getByTestId("case-understanding-questions").isVisible().catch(() => false);
        const problems = [...(shown ? [] : ["the Landlord and Tenant Board notice did not show"]), ...(shown && !/Landlord and Tenant Board/i.test(text) ? ["the notice does not name the Landlord and Tenant Board"] : []), ...(asked ? ["a question was asked before the notice"] : [])];
        await screen(page, "Page 1: the tribunal notice", rows, story.court, problems, outDir, 1);
        failed.push(...problems);
      } else {
        // The reading's card (or a court suggestion), then continue in the court the person chose.
        const card = page.getByTestId("case-understanding").or(page.getByTestId("court-path-suggestion")).first();
        const read = await card.waitFor({ state: "visible", timeout: 180_000 }).then(() => true, () => false);
        const first = await screen(page, "Page 1: the reading", rows, story.court, read ? [] : ["the reading never showed"], outDir, 1);
        if (!read) failed.push("the reading never showed");
        if (ERROR.test(first)) failed.push(`an error on page 1: ${first.match(ERROR)?.[0]}`);
        const go = page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).or(page.getByTestId("court-path-suggestion-keep")).first();
        await go.click({ timeout: 30_000 }).catch(() => failed.push("no button to continue"));
        await page.waitForURL(/\/builder/, { timeout: 120_000 }).catch(() => failed.push("the next screen (the builder) never opened"));
        await page.waitForTimeout(3_000);
        const next = await page.locator("body").innerText().catch(() => "");
        const problems = [
          ...(next.trim().length < 200 ? ["the next screen is blank"] : []),
          ...(ERROR.test(next) ? [`an error: ${next.match(ERROR)?.[0]}`] : []),
          ...(SMALL_CLAIMS_ONLY.test(next) ? [`a Small Claims form or fee: ${next.match(SMALL_CLAIMS_ONLY)?.[0]}`] : []),
        ];
        await screen(page, "The next screen", rows, story.court, problems, outDir, 2);
        failed.push(...problems);
      }
    } finally {
      fs.writeFileSync(`${outDir}/other-courts-${story.court}.md`, rows.join("\n") + "\n");
      await deleteHarnessUser(userId).catch(() => {});
    }
    expect(failed, `${story.court}: the other court still works`).toEqual([]);
  });
}
