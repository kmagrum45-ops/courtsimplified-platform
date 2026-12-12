/**
 * THE OVERVIEW'S COUNTS AGAINST THE TABS, LIVE (round of 10 Dec 2026, Part 1.3: "the Timeline card says '0 steps recorded'
 * and Documents '0 documents' while the tabs show entries. One owner.").
 *
 * Against a build signed in with a real staging account (realTestSession.ts refuses production), one T2-like case is seeded
 * (a defendant served 13 Nov 2026 with the claim issued 6 Nov, the defence filed 2 Dec and the settlement conference on
 * 9 Feb 2027), and two small PDFs are uploaded through the Documents tab's own upload card, as a person does. Then the
 * Overview's Timeline and Documents cards are read, and each tab's entries: the card must give the number of entries its tab
 * lists (the uploaded documents on the Documents tab; on the Timeline, its key dates: the seeded documents have no
 * confirmed date and no step is recorded, so the key dates are every entry it lists here). Part 2.2 also: each upload is
 * read ("Text read" on the Documents tab), never left "Not read yet".
 *
 * <output>/counts.md has the row (what each card and tab showed, PASS or FAIL) and counts-*.jpg the screens.
 * Run through scripts/browser/liveRun.sh with LIVE_SPEC=counts.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser, refuseProduction } from "../harness/realTestSession";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

/** A one-page PDF holding a line of text, so the upload is a real document. */
async function pdfWith(line: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  page.drawText(line, { x: 72, y: 700, size: 12, font: await doc.embedFont(StandardFonts.Helvetica) });
  return Buffer.from(await doc.save());
}

async function passNotice(page: Page) {
  const tick = page.getByTestId("acknowledgement-checkbox");
  if (await tick.waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false)) {
    await tick.check();
    await page.getByTestId("acknowledgement-continue").click();
  }
}

const flat = (text: string) => text.replace(/\s+/g, " ").trim();

test("counts live: the Overview's Timeline and Documents cards count what their tabs list (T2)", async ({ page }, info) => {
  test.setTimeout(420_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const userId = await authenticateRealTestUser(page, { realCases: true });
  const failed: string[] = [];
  const seen: Record<string, string> = {};
  const FILES = [
    { name: "TEST-invoice-ruiz-landscaping.pdf", line: "TEST invoice, Ruiz Landscaping, dated July 20, 2026, patio work $12,000." },
    { name: "TEST-warranty-stoneline.pdf", line: "TEST warranty letter, Stoneline Concrete Ltd., dated July 28, 2026, two years." },
  ];
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    refuseProduction(url);
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
    const caseId = crypto.randomUUID();
    const revision = crypto.randomUUID();
    const { error } = await admin.from("cases").insert({
      id: caseId, user_id: userId, court_path: "small-claims", title: "Counts live case", status: "active", current_stage: "responding",
      master_result: {
        courtPath: "small-claims", province: "Ontario",
        intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: caseId, revision, sections: {
          situation: { record: { where: "served", court: "small-claims" } },
          builder: { initialAnswers: { "sc-date-claim-issued": "November 6, 2026", "sc-date-defence-filed": "December 2, 2026", "sc-date-settlement-conference": "February 9, 2027 at 1:30 p.m." } },
        } },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
        guidanceInputRevision: revision,
        position: { dateAnswers: { "sc-date-claim-served": "2026-11-13" } },
      },
    });
    if (error) throw new Error(`could not seed the case: ${error.message}`);

    // Upload on the Documents tab, through its own card.
    await page.goto(`/cases/${caseId}/documents`);
    await passNotice(page);
    const card = page.getByTestId("evidence-upload");
    await card.waitFor({ state: "visible", timeout: 90_000 });
    const files = await Promise.all(FILES.map(async (file) => ({ name: file.name, mimeType: "application/pdf", buffer: await pdfWith(file.line) })));
    await card.locator('input[type="file"]').first().setInputFiles(files);
    for (const file of FILES) {
      const row = card.locator("li", { hasText: file.name });
      await row.waitFor({ state: "visible", timeout: 60_000 }).catch(() => {});
      await expect(row).not.toContainText("uploading", { timeout: 120_000 }).catch(() => {});
      seen[`upload ${file.name}`] = flat(await row.innerText().catch(() => "not shown"));
    }
    // The tab after a reload: the documents it lists.
    await page.reload();
    await passNotice(page);
    await page.waitForTimeout(8_000);
    const documentsTab = flat(await page.locator("body").innerText().catch(() => ""));
    const listed = FILES.filter((file) => documentsTab.includes(file.name)).length;
    seen["Documents tab lists"] = `${listed} of ${FILES.length} uploaded`;
    // Part 2.2 (round of 10 Dec 2026): "uploads stayed 'Not read yet' after 10 minutes and a reload". Each upload is read:
    // its row reads "Text read" (readStatus.ts), and none is left "Not read yet". Up to two minutes, reloading as a person does.
    let readText = documentsTab;
    for (let tries = 0; tries < 8 && (/Not read yet/.test(readText) || (readText.match(/Text read/g) ?? []).length < FILES.length); tries += 1) {
      await page.waitForTimeout(15_000);
      await page.reload();
      await passNotice(page);
      await page.waitForTimeout(5_000);
      readText = flat(await page.locator("body").innerText().catch(() => ""));
    }
    const readCount = (readText.match(/Text read/g) ?? []).length;
    seen["Documents read"] = `${readCount} "Text read"; "Not read yet" ${/Not read yet/.test(readText) ? "still shown" : "not shown"}`;
    if (readCount < FILES.length || /Not read yet/.test(readText)) failed.push(`uploads not read: ${seen["Documents read"]}`);
    await page.screenshot({ path: `${outDir}/counts-documents.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});

    // The Timeline tab: every entry it lists.
    await page.goto(`/cases/${caseId}/timeline`);
    await passNotice(page);
    const keyDates = page.getByTestId("timeline-key-dates");
    await keyDates.waitFor({ state: "visible", timeout: 90_000 }).catch(() => {});
    await page.waitForTimeout(8_000);
    seen["Timeline key dates"] = String(await keyDates.locator("li").count().catch(() => 0));
    seen["Timeline tab"] = flat(await page.locator("body").innerText().catch(() => "")).slice(0, 600);
    await page.screenshot({ path: `${outDir}/counts-timeline.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});

    // The Overview's cards.
    await page.goto(`/cases/${caseId}`);
    await passNotice(page);
    const timelineCard = page.locator(`a[href="/cases/${caseId}/timeline"]`).filter({ hasText: "Timeline" }).last();
    const documentsCard = page.locator(`a[href="/cases/${caseId}/documents"]`).filter({ hasText: "Documents" }).last();
    await documentsCard.waitFor({ state: "visible", timeout: 90_000 }).catch(() => {});
    await page.waitForTimeout(8_000);
    seen["Overview Timeline card"] = flat(await timelineCard.innerText().catch(() => "not shown"));
    seen["Overview Documents card"] = flat(await documentsCard.innerText().catch(() => "not shown"));
    await page.screenshot({ path: `${outDir}/counts-overview.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});

    const cardNumber = Number(/(\d+) documents?/.exec(seen["Overview Documents card"])?.[1] ?? NaN);
    if (cardNumber !== listed) failed.push(`the Documents card says "${seen["Overview Documents card"]}" while the tab lists ${listed}`);
    if (listed !== FILES.length) failed.push(`the Documents tab lists ${listed} of the ${FILES.length} uploaded`);
    // The Timeline card counts what the Timeline tab lists: it said "0 steps recorded" beside four key dates (Part 1.3).
    const keyDateCount = Number(seen["Timeline key dates"]);
    const cardKeyDates = Number(/(\d+) key dates?/.exec(seen["Overview Timeline card"])?.[1] ?? 0);
    if (!keyDateCount) failed.push("the Timeline tab lists no key date: the seeded dates did not reach it");
    if (cardKeyDates !== keyDateCount) failed.push(`the Timeline card says "${seen["Overview Timeline card"]}" while the tab lists ${keyDateCount} key dates`);
  } finally {
    const row = Object.entries(seen).map(([key, value]) => `${key}: ${value}`).join("; ").replace(/\|/g, "/");
    fs.writeFileSync(`${outDir}/counts.md`, `| small-claims, defendant (T2), two PDFs uploaded on the Documents tab | Overview cards and tabs [overview](counts-overview.jpg) [documents](counts-documents.jpg) [timeline](counts-timeline.jpg) | ${row.slice(0, 3000)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "each Overview card counts what its tab lists").toEqual([]);
});
