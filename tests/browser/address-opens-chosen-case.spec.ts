/**
 * THE BUILDER OPENS THE CASE JUST STARTED OR CHOSEN, NEVER AN EARLIER ONE.
 *
 * The site owner's Chrome check (30 Oct), signed in: a guest Small Claims case,
 * signed in from the builder (the case carried into the account), then from My
 * cases a new Family case; on "Here is what we understood", "Continue with Family"
 * opened the EARLIER Small Claims case: address path=small-claims&intake=<earlier>.
 *
 * Cause (scripts/verification/verifyAddressWins.ts): Next's client router reused
 * the first client-side visit's address for a later visit to the same prerendered
 * page. It happens only on a production build (next start, as CI's browser job
 * runs), never under next dev, and only on client-side navigation, so each step
 * here is the click a person makes, not page.goto, and every save has finished
 * before a link is clicked (an unsaved intake turns a click into a full load).
 *
 *   (a) Small Claims, sign in from the builder, then Family -> the Family case.
 *   (b) the same, Family then Small Claims.
 *   (c) civil after Small Claims.
 *   (d) "Open" on each of two saved cases from My cases opens that case.
 *   (e) No id in the address: signed in, My cases (the case chooser), never the
 *       last case opened, even with an older build's remembered case planted in
 *       the tab; a guest on the builder with no court, the start page.
 *   (f) "Start a new case" on My cases: a new id and an empty story box, never
 *       the earlier case's story.
 *
 * Stand-ins (synthetic, nothing reaches a database or the AI): Supabase auth
 * (sign-in returns a synthetic session) and the cases table are answered in the
 * browser; /api/case/understand returns a fixed reading for the second case (and
 * "off" for the first, so the court-path check runs, answered "no suggestion");
 * every other /api/** call answers 503. In (e) the test plants the remembered last
 * case an older build kept (sessionStorage courtSimplifiedBuilderLastCase). The
 * site's own pages, router, intake store and save path run as they are.
 */
import { expect, test, type Page } from "@playwright/test";
import { grantSiteAccess } from "./harness/siteAccess";
import { STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";
import { passSituationGate } from "./harness/situation";
import { situationSection, withKnownCourt } from "../../src/lib/case-system/situation/situation";
import { fakeAccount } from "./harness/syntheticIntakeAccount";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 30_000 });

type Court = "small-claims" | "family" | "civil";
const OWNER = "11111111-1111-4111-8111-111111111111";
const LINE: Record<Court, string> = { "small-claims": "You're suing in Small Claims Court", family: "You're bringing a family case", civil: "You're bringing a civil case" };
const START: Record<Court, string> = { "small-claims": "Small Claims Court", family: "Family court", civil: "Superior Court" };
const STORY: Record<Court, string> = {
  "small-claims": "I'm scared he will hurt me. He also owes me $3,000 for a car repair I paid for in Ottawa.",
  family: "Synthetic family story: we separated in March and I want child support for our daughter.",
  civil: "Synthetic civil story: a contractor's defective work caused $120,000 of water damage to my house.",
};

type Row = Record<string, unknown> & { id: string; user_id: string; court_path: string; updated_at: string; master_result: Record<string, unknown> & { intakeCheckpoint?: Record<string, unknown> } };

/** Signed out until the login form is submitted; then a synthetic account holding `seed`. */
async function syntheticAccount(page: Page, seed: Row[] = []) {
  const user = { id: OWNER, aud: "authenticated", role: "authenticated", email: "synthetic@example.invalid", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  const token = () => [btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })), btoa(JSON.stringify({ sub: OWNER, exp: Math.floor(Date.now() / 1000) + 3600 })), "synthetic-signature"].join(".");
  const session = () => ({ access_token: token(), refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: "bearer", user });
  const rows = new Map<string, Row>(seed.map((row) => [row.id, structuredClone(row)]));
  let writeCount = 0;
  await page.route("**/api/**", (route) => route.fulfill({ status: 503, json: { ok: false, error: "Synthetic: no AI in this test" } }));
  await page.route("**/api/classify-court-path", (route) => route.fulfill({ json: { primaryPath: null, confidence: 0 } }));
  await page.route("**/api/case/understand", async (route) => {
    const body = route.request().postDataJSON() as { chosenCourt?: Court };
    const court = body.chosenCourt ?? "family";
    return route.fulfill({ json: {
      ok: true,
      understanding: { summary: "Synthetic reading of your story.", facts: [], matters: [], mainCourt: court, side: "starting", stage: "", questions: [], asksForPrediction: false, step: null, regime: null },
      answer: { status: "answered", statements: [], notConfirmed: [], declinedToJudge: false },
    } });
  });
  await page.route("**/auth/v1/**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/token") || url.pathname.endsWith("/signup")) return route.fulfill({ json: session() });
    if (url.pathname.endsWith("/logout")) return route.fulfill({ status: 204, body: "" });
    return route.fulfill({ json: user });
  });
  await page.route("**/rest/v1/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (!url.pathname.endsWith("/cases")) return route.fulfill({ json: [] });
    const id = url.searchParams.get("id")?.replace(/^eq\./, "");
    if (req.method() === "POST") {
      const row = req.postDataJSON() as Row;
      if (rows.has(row.id)) return route.fulfill({ status: 409, json: { message: "duplicate key" } });
      row.updated_at = new Date(++writeCount + Date.now()).toISOString();
      rows.set(row.id, row);
      return route.fulfill({ json: { id: row.id } });
    }
    const row = id ? rows.get(id) : undefined;
    if (req.method() === "PATCH") {
      if (!row || url.searchParams.get("updated_at") !== `eq.${row.updated_at}`) return route.fulfill({ json: [] });
      Object.assign(row, req.postDataJSON(), { updated_at: new Date(++writeCount + Date.now()).toISOString() });
      return route.fulfill({ json: [{ id }] });
    }
    const project = (value: Row) => {
      const master = value.master_result;
      const checkpoint = master?.intakeCheckpoint;
      return { ...value, position: master?.position, drafts: master?.drafts, otherParty: (master?.intakeData as { otherParty?: unknown } | undefined)?.otherParty, lifecycleStage: master?.lifecycleStage, workflowStatus: master?.workflowStatus, guidanceInputRevision: master?.guidanceInputRevision, flowId: checkpoint?.flowId, cpCourt: checkpoint?.courtPath, cpVersion: String(checkpoint?.version ?? ""), revision: checkpoint?.revision, inputRevision: checkpoint?.inputRevision };
    };
    return route.fulfill({ json: id ? row ? project(row) : null : [...rows.values()].map(project) });
  });
  return { rows };
}

async function submitLogin(page: Page) {
  await page.waitForURL(/\/login/, { timeout: 60_000 });
  await page.getByPlaceholder("you@example.com").fill("synthetic@example.invalid");
  await page.getByPlaceholder("Enter password").fill("Synthetic-password-1234");
  await page.getByRole("button", { name: "Login", exact: true }).last().click();
}

/** Waits until nothing typed is waiting to save, so a link click is a client-side visit (not the save-then-leave full load). */
async function settled(page: Page) {
  await expect(page.getByTestId("intake-save-status")).toHaveAttribute("data-notice", /saved to your account/i, { timeout: 60_000 });
}

/** The same click a person makes: the header's My Workspace link (a client-side visit). */
async function myCases(page: Page) {
  await page.getByRole("link", { name: "My Workspace" }).first().click();
  await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 60_000 });
  await expect(page.getByTestId("dashboard-start")).toBeVisible({ timeout: 60_000 });
}

/** The builder shows this case and no other: its address, its court's line, its story. */
async function expectBuilderOn(page: Page, court: Court, id: string, notStory: string) {
  await page.waitForURL((url) => url.pathname === "/builder", { timeout: 60_000 });
  const address = new URL(page.url());
  expect(address.searchParams.get("path"), "the address names the court chosen").toBe(court);
  expect(address.searchParams.get("intake") ?? address.searchParams.get("caseId"), "the address names the case chosen").toBe(id);
  await passSituationGate(page);
  await expect(page.getByTestId("situation-line").first()).toContainText(LINE[court], { timeout: 60_000 });
  await expect(page.getByText(notStory, { exact: false }), "no other case's story").toHaveCount(0);
}

// Civil and Family: Small Claims opens on the two pages since one path (3 Dec 2026), with no home card, no situation
// questions and no situation line; a saved Small Claims case opening by its address is two-pages-one-tab's.

function savedCase(id: string, court: Court, story: string): Row {
  const situation = withKnownCourt({ where: "starting", filed: "nothing" }, court);
  return {
    id, user_id: OWNER, court_path: court, title: `Synthetic ${court} case`, status: "active", current_stage: "not-sure", updated_at: "2026-10-01T00:00:00.000Z",
    master_result: { source: "builder-created-shell", workflowStatus: { intakeCompleted: false, intakeReview: { version: 1 } }, intakeCheckpoint: { version: 1, flowId: id, courtPath: court, revision: id.replace(/^.{8}/, "99999999"), sections: { story: { text: story, location: { province: "Ontario", city: "Ottawa" } }, ...situationSection(situation) } } },
  };
}

test("Open on each of two saved cases from My cases opens that case", async ({ page }) => {
  test.setTimeout(300_000);
  const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  await syntheticAccount(page, [savedCase(A, "civil", STORY.civil), savedCase(B, "family", STORY.family)]);
  await grantSiteAccess(page);
  await page.goto("/login");
  await submitLogin(page);
  await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 60_000 });
  for (const [id, court, other] of [[A, "civil", STORY.family], [B, "family", STORY.civil], [A, "civil", STORY.family]] as [string, Court, string][]) {
    await expect(page.getByTestId("dashboard-case").first()).toBeVisible({ timeout: 60_000 });
    // My cases shows the latest case on top and folds the rest under "Other cases"; open the fold as a person would.
    const card = page.locator(`[data-testid="dashboard-case"][href*="${id}"]`).first();
    if (!(await card.isVisible())) await page.getByTestId("dashboard-other-cases").locator("summary").click();
    await card.click();
    await expectBuilderOn(page, court, id, other.slice(0, 40));
    await settled(page);
    await myCases(page);
  }
});

/*
 * (e) No id in the address: the case chooser, never the last case (site owner's
 * rule 1, 30 Oct; src/lib/case-system/openCase.ts, npm run test:open-case).
 * Signed in, a case is opened first, so a "last case" exists to be remembered;
 * the key an older build kept it under is also planted in the tab, standing for
 * that build's memory. Then the addresses that used to reopen it: the results
 * step and the guided step with no id, and the builder with no court and no id.
 * Each lands on My cases. Each is a full load (page.goto), as a reload or a
 * typed address is.
 */
test("no id in the address: signed in, the case chooser, never the last case opened", async ({ page }) => {
  test.setTimeout(300_000);
  const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  await syntheticAccount(page, [savedCase(A, "civil", STORY.civil)]);
  await grantSiteAccess(page);
  await page.goto("/login");
  await submitLogin(page);
  await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 60_000 });
  await page.locator(`[data-testid="dashboard-case"][href*="${A}"]`).first().click();
  await expectBuilderOn(page, "civil", A, STORY.family.slice(0, 40));
  await settled(page);
  await page.evaluate((id) => sessionStorage.setItem("courtSimplifiedBuilderLastCase", JSON.stringify({ caseId: id, courtPath: "civil" })), A);
  for (const address of ["/builder?path=civil&step=results", "/builder?path=civil&step=guided", "/builder"]) {
    await page.goto(address);
    await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 60_000 });
    await expect(page.getByTestId("dashboard-start"), `${address}: the case chooser`).toBeVisible({ timeout: 60_000 });
    expect(page.url(), `${address}: never the last case`).not.toContain(A);
  }
});

/*
 * (f) Starting a new case clears the story (moved here from verifyNoStaleIntake, 11 Dec 2026: the builder's startNewCase
 * it read was deleted in #622; a new case now starts from "Start a new case" on My cases, /?path=<court>). A saved civil
 * case is opened first, so its story is in the tab; then "Start a new case" in the same court. The new case has its own
 * id and an empty story box, and the earlier story is nowhere on the page. The box is read once the page has gone
 * quiet (no retry), so a story put back later by a restore is caught, not passed over the first moment the box is empty.
 */
test("Start a new case from My cases: a new id and an empty story, never the earlier case's", async ({ page }) => {
  test.setTimeout(300_000);
  const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  await syntheticAccount(page, [savedCase(A, "civil", STORY.civil)]);
  await grantSiteAccess(page);
  await page.goto("/login");
  await submitLogin(page);
  await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 60_000 });
  await page.locator(`[data-testid="dashboard-case"][href*="${A}"]`).first().click();
  await expectBuilderOn(page, "civil", A, STORY.family.slice(0, 40));
  await settled(page);
  await myCases(page);
  await page.getByTestId("dashboard-start").getByRole("link", { name: new RegExp(START.civil) }).click();
  await page.waitForURL((url) => url.pathname === "/" && url.searchParams.get("path") === "civil" && Boolean(url.searchParams.get("intake")), { timeout: 60_000 });
  const id = new URL(page.url()).searchParams.get("intake");
  expect(id, "a new case has its own id").not.toBe(A);
  await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
  await page.waitForLoadState("networkidle");
  expect(await page.getByLabel(STORY_LABEL, { exact: true }).inputValue(), "a new case starts with no story").toBe("");
  await expect(page.getByText(STORY.civil.slice(0, 40), { exact: false }), "the earlier case's story is nowhere on the page").toHaveCount(0);
});

