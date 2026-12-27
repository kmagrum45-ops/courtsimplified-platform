/**
 * THE CASE'S EVIDENCE IS ONE RECORD, LIVE (site owner, round of 15 Dec 2026, A1; places list
 * docs/status/places/fix-evidence-one-record.md).
 *
 * Against a build signed in with a real staging account (realTestSession.ts refuses production), two cases like the owner's
 * Chrome tests are seeded, one per side: T1 (Alex, suing over a used car, Hamilton) and T2 (Dana, sued over patio work,
 * London). On each, PDFs are uploaded through the Documents tab's own upload card, as a person does; their details (what it
 * is, the date, a label) are saved through the documents route the Edit form saves through; the exhibits are numbered with the
 * Documents tab's own "Suggest numbering" and "Confirm"; the first document is linked to a checklist item. Then:
 *   - "Check my case file" (the Overview): never "No evidence is recorded in your case file yet"; never asks for proof of a
 *     thing a saved document covers (the bill of sale, the invoice); never asks the exact date of "in July" with a day in
 *     July held;
 *   - the drafts: the Form 7A draft (T1) or "Your story" (T2) lists each document as "Exhibit N: <label> ..., <date>", never a
 *     file name, never "Nothing listed yet";
 *   - the Case file page: each document by its label with the item it is linked to, never a file name;
 *   - (A4, T2, whose case holds a kind) page 2: a point she may raise, whose document picker names each document as
 *     "Exhibit N: <label>", never a file name; one is linked with the page's own control and still shown after a reload;
 *   - (B2, T2) her claim uploaded on its own: page 1's claim-number question offers its number from it, its "Yes" saves it,
 *     and Forms 9A and 13A (and 10A when offered) show it in every claim-number box.
 *
 * Stand-ins (feedback: real save path in tests): the details are saved by the documents route (PATCH /api/workspace/documents,
 * the one write the Edit form and Confirm make) with the person's own session, not by typing in the form; the link to a
 * checklist item is written into the case's element map with the service key (the link control is on page 2, which this spec
 * does not drive); the case is seeded, not built by the intake.
 *
 * <output>/evidence.md has one row per case (what each page showed, PASS or FAIL) and evidence-*.jpg the screens.
 * Run through the acceptance workflow with live_spec=evidence, or scripts/browser/liveRun.sh with LIVE_SPEC=evidence.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { pageOneHref } from "../../../src/lib/case-system/flow/pageAddress";
import { CLAIM_NUMBER_QUESTION } from "../../../src/lib/case-system/caseFile/claimNumber";
import { SETTLEMENT_CONFERENCE_QUESTION } from "../../../src/lib/case-system/caseFile/conferenceNotice";
import { OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../../src/lib/case-system/forms/maps/form10A";
import { OWN_CLAIM_ANSWER } from "../../../src/lib/case-system/results/scResults";

const OWN_CLAIM_AGAINST = "sc-own-claim-against";
import { deleteHarnessUser, refuseProduction } from "../harness/realTestSession";
import { EVIDENCE_CHECKS, evidenceStoryOf } from "./evidenceChecks";
import { CheckLedger, cannotRun, waitedFor } from "./rowLedger";
import { serverDocuments, serverRecordTable, whichOfThree, type ServerDocument, type ServerMoment } from "./serverRecord";
import { DOCUMENT_READING } from "../../../src/lib/case-system/copy/flowCopy";
import { READING_POLL } from "../../../src/lib/case-workspace/readStatus";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

/** A one-page PDF holding the text, set within the page as a printed paper is: whole sentences on each line, and a sentence
 *  wider than the page broken at its words. The site reads only the text on the page (extractText.ts, the PDF's text
 *  layer), and a single long line ran off it: the conference notice was read as "... TEST-SC-26-0822. A settlem" and its
 *  day was never there to offer (batch live runs 50327914430, 50327919742). */
async function pdfWith(text: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fits = (words: string) => font.widthOfTextAtSize(words, 12) <= 612 - 144;
  const lines: string[] = [];
  for (const sentence of text.split(/(?<=\.) (?=[A-Z][a-z]|[A-Z] )/)) {
    const last = lines.length ? `${lines[lines.length - 1]} ${sentence}` : "";
    if (last && fits(last)) { lines[lines.length - 1] = last; continue; }
    let line = "";
    for (const word of sentence.split(" ")) {
      if (line && !fits(`${line} ${word}`)) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  lines.forEach((line, index) => page.drawText(line, { x: 72, y: 700 - index * 16, size: 12, font }));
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

type Doc = { name: string; line: string; type: string; label: string; date: string; dateEnd?: string };
type Story = {
  id: "T1" | "T2";
  /** (B8) The step the person chose on the step page, as a case past page 2 has: its forms lead the Forms tab and its
   *  "Missing information" reads their blanks (branch runs 49735269256 and 49738831904: with no step the tab has no step forms). */
  step: string;
  side: "suing" | "sued";
  /** The city the case holds (story.location): page 2 draws nothing for a case with no city, as a real case always has one. */
  city: string;
  story: string;
  docs: Doc[];
  element: { id: string; name: string };
  /** Words of the story a saved document covers: "Check my case file" must never ask for proof of them. */
  covered: RegExp;
  draft: string;
  draftSection: string;
  /** (B2) A court paper with the claim number, uploaded on its own after the evidence checks: page 1 offers its number, and the
   *  forms fill it once used. */
  claimPaper?: { name: string; line: string; number: string };
  /** (G1b) A Notice of Settlement Conference she uploads: page 1's settlement conference question offers its day and time. */
  conferenceNotice?: { name: string; line: string; day: string; value: string };
  /** The kind of claim the case holds (A4: page 2's points to raise and their document picker), when the story has one. */
  kind?: string;
  /** (B1) The court office as the person typed it on page 1 (the owner's Chrome test: T2 gave London); every form names it. */
  courtOffice?: string;
  /** (B3) Her answer to page 1's "why you disagree" (the owner's Chrome test: T2 answered it and 9A's box stayed blank). */
  disagree?: string;
  /** (B5) Her business name, typed on the Parties step (the owner's Chrome test: "Ruiz Landscaping" had nowhere to go). */
  businessName?: string;
  /** (B6) Her own claim is against someone else (the owner's Chrome test: T2's against Stoneline), whose phone and email she types on page 1. */
  ownClaimAgainst?: { name: string; phone: string; email: string };
  /** (owner, 16 Dec 2026) The one suing her, as the story names them: the Parties step's other side, never the someone else. */
  suedBy?: string;
  /** (G1) The other party as page 1 holds it (sections.home.otherParty): the document suggestions name only the names a case
   *  holds (documentSuggestions.ts), so the demand letter's "TEST Jordan Pell" is suggested only once the case holds him. */
  otherParty?: string;
};

const STORIES: Story[] = [
  {
    id: "T1", side: "suing", city: "Ottawa", step: "plaintiff:claim-drafted-not-filed", otherParty: "TEST Jordan Pell",
    story: "I bought a used 2017 Honda Civic from a guy named TEST Jordan Pell on August 15 2026 for $9,800. His online ad and the bill of sale both said it was never in an accident and the transmission was fine. In early September the transmission died and I had it towed. The mechanic replaced the transmission for $4,350 on September 9. I want my $4,500.",
    docs: [
      { name: "TEST-A3-bill-of-sale.pdf", line: "TEST bill of sale, 2017 Honda Civic, $9,800, August 15, 2026, never in an accident.", type: "contract-agreement", label: "Bill of sale", date: "2026-08-15" },
      { name: "TEST-A4-mechanic-invoice.pdf", line: "TEST Bayview Auto invoice, transmission replaced, $4,350, September 9, 2026.", type: "invoice-receipt", label: "Mechanic's invoice", date: "2026-09-09" },
    ],
    element: { id: "sc-used-vehicle-described", name: "The vehicle did not match how it was described" },
    covered: /bill of sale|mechanic|\$?4,?350/i,
    draft: "Plaintiff",
    draftSection: "Evidence to review",
  },
  {
    id: "T2", side: "sued", city: "London", step: "defendant:served-defence-period-running",
    // Her own words disputing the work, from the owner's T2 story ("I told her in writing ..."): page 2 shows a point to raise only
    // when the story's words raise it (round of 18 Dec 2026, B). Without them the fit kept the point on desktop and dropped it on
    // phone (evidence runs 50395070175 and 50395096420), and the (A4) step had no point to open.
    story: "I'm being sued by TEST Grace Holt for $12,000 for a patio my company TEST Ruiz Landscaping built at her house in London. We finished the work in July and she paid the deposit by e-transfer. She says the patio cracked. I told her in writing not to skip the second gravel layer and she emailed me to confirm to skip it anyway. The concrete came from TEST Stoneline Concrete Ltd. and their warranty letter says the mix was guaranteed. What do I do now?",
    docs: [
      { name: "TEST-C2-contract.pdf", line: "TEST contract, Ruiz Landscaping and Grace Holt, patio, $12,000, signed June 2, 2026.", type: "contract-agreement", label: "Patio contract", date: "2026-06-02" },
      { name: "TEST-C4-warranty-letter.pdf", line: "TEST warranty letter, Stoneline Concrete Ltd., July 20, 2026.", type: "letter-demand-letter", label: "Stoneline warranty letter", date: "2026-07-20" },
    ],
    element: { id: "sc-defence-work-done", name: "What the papers are and what they say" },
    covered: /warranty letter|contract/i,
    draft: "Your story",
    draftSection: "What you have to show it",
    kind: "sc-claim-contractor-poor-or-incomplete-work",
    courtOffice: "London",
    businessName: "TEST Ruiz Landscaping",
    ownClaimAgainst: { name: "TEST Stoneline Concrete Ltd.", phone: "519-555-0177", email: "claims@stoneline.example" },
    suedBy: "Grace Holt",
    disagree: "The patio cracked because of the concrete mix from TEST Stoneline Concrete Ltd., not because of how we built it.",
    // A new notice moving her conference (a day and time her story does not give), so the offer is not already answered.
    conferenceNotice: { name: "TEST-C8-notice-of-settlement-conference.pdf", line: "Notice of Settlement Conference. London Small Claims Court. Claim No. TEST-SC-26-0822. A settlement conference will be held on Tuesday, March 2, 2027, at 10:00 a.m. Received by the defendant on December 15, 2026.", day: "2027-03-02", value: "March 2, 2027 at 10:00 a.m." },
    claimPaper: { name: "TEST-C1-plaintiffs-claim.pdf", line: "ONTARIO Superior Court of Justice. Plaintiff's Claim, Form 7A. Claim No. TEST-SC-26-0822. London Small Claims Court.", number: "TEST-SC-26-0822" },
  },
];

/** The person's own bearer token, read where the site keeps the session, for the route the Edit form saves through. */
async function saveDetails(page: Page, documentId: string, change: Record<string, unknown>): Promise<number> {
  return page.evaluate(async ({ documentId, change }) => {
    const key = Object.keys(localStorage).find((name) => /^sb-.*-auth-token$/.test(name));
    const token = key ? (JSON.parse(localStorage.getItem(key) ?? "{}") as { access_token?: string }).access_token : undefined;
    const response = await fetch("/api/workspace/documents", { method: "PATCH", headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ documentId, ...change }) });
    return response.status;
  }, { documentId, change });
}

/** (G4) Opens one document's own details on the Documents tab, as a person does: its row pressed, then its own panel
 *  ("Details for <label>") waited for, pressed again if the first press came before the page was ready (batch live run
 *  50321091758: the links row's press opened nothing, and the row read "no checklist items to link" off an empty side). */
async function openDetails(page: Page, doc: { name: string; label: string }) {
  const panel = page.locator(`aside[aria-label="Details for ${doc.label}"]`);
  for (let tries = 0; tries < 3; tries++) {
    await page.locator("tr", { hasText: doc.name }).first().click({ timeout: 30_000 }).catch(() => {});
    if (await panel.waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false)) break;
  }
  return panel;
}

/** (G4) The exhibit number the details show: the first text in its box, before the control under it. A Playwright
 *  locator cannot select a text node ("xpath=text()" read "" every time: batch live run 50321091758, while the screen
 *  said "EXHIBIT NUMBER 2"), so it is read in the page. "" when the document is not numbered. */
async function exhibitNumberShown(panel: Locator): Promise<string> {
  return panel.getByTestId("document-exhibit-number").evaluate((box) => {
    const first = box.childNodes[0];
    return first && first.nodeType === Node.TEXT_NODE ? (first.textContent ?? "").trim() : "";
  }, undefined, { timeout: 10_000 }).catch(() => "");
}

/** The stories this run chose (the workflow's `stories`, as STORIES; blank = all), as the journeys spec reads it. Without it a
 *  run asked for T2 ran T1 too and paid for both (runs 50332200289 and 50332205018, 18 Dec 2026). */
const ONLY = (process.env.STORIES ?? "").split(",").map((each) => each.trim()).filter(Boolean);

for (const story of STORIES.filter((each) => !ONLY.length || ONLY.includes(each.id))) {
  test(`evidence live: one record read by Check my case file, the drafts and the Case file (${story.id})`, async ({ page }, info) => {
    test.setTimeout(600_000);
    const outDir = info.outputPath("");
    fs.mkdirSync(outDir, { recursive: true });
    const userId = await authenticateRealTestUser(page, { realCases: true });
    const failed: string[] = [];
    const seen: Record<string, string> = {};
    // Every named check marks itself where it is read; one that applies and never ran fails at the end (evidenceChecks.ts).
    const checks = new CheckLedger(EVIDENCE_CHECKS, evidenceStoryOf(story as unknown as { id: string } & Record<string, unknown>));
    // The server's side of every document uploaded, at named moments (serverRecord.ts), written beside the story's row.
    const serverLog: ServerMoment[] = [];
    // A wait for what the run needs next: when it does not come, a failure saying in plain words what never came (owner,
    // 18 Dec 2026: "every wait that ends in a silent .catch or a timeout with no row becomes a row that FAILS with a plain reason").
    const waited = (wait: Promise<unknown>, why: string): Promise<boolean> => waitedFor(failed, wait, why);
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
      refuseProduction(url);
      const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
      const caseId = crypto.randomUUID();
      const sued = story.side === "sued";
      const sections = {
        situation: { record: sued ? { where: "served", court: "small-claims" } : { where: "starting", court: "small-claims", filed: "nothing" } },
        story: { text: story.story, location: { province: "Ontario", city: story.city } },
        // (B2) Page 1's questions open once the person has pressed Continue on their story (HomeLocationGate.tsx, the saved
        // `home.continuedWith`): without it the claim-number question was never drawn (runs 49699806118, 49699810366).
        // Stand-in: written here as Continue writes it; the journeys run presses the real Continue.
        // (G1) And the other party, as page 1's answer saves it (caseFile.ts reads home.otherParty). Stand-in: seeded, not typed;
        // the journeys run types it on page 1 (batch live run 50321091758: unseeded, the case held no other party, so none was named).
        ...(story.claimPaper || story.otherParty ? { home: { ...(story.claimPaper ? { continuedWith: story.story } : {}), ...(story.otherParty ? { otherParty: story.otherParty } : {}) } } : {}),
        // (B6) Her own claim was answered on page 1 on an earlier visit: page 1 keeps that list with the case (flow.pageOneAnswered below,
        // CaseQuestions.tsx), so the question shows again with its answer and Stoneline's boxes under it. Without it, an answered
        // question is not listed and the boxes never show (live runs 49726879182 and 49726882124). Stand-in: the earlier answer
        // is seeded; the phone and email are typed and saved through the page.
        ...(story.kind || story.courtOffice || story.disagree || story.ownClaimAgainst ? { builder: { initialAnswers: { ...(story.kind ? { "sc-orient-dispute-category": story.kind } : {}), ...(story.courtOffice ? { "sc-court-office": story.courtOffice } : {}), ...(story.disagree ? { "sc-defendant-response-facts": story.disagree } : {}), ...(story.ownClaimAgainst ? { [OWN_CLAIM_ANSWER]: "Yes", [OWN_CLAIM_AGAINST]: ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: story.ownClaimAgainst.name } : {}) } } } : {}),
        flow: { elementStates: { [story.element.id]: { elementId: story.element.id, elementName: story.element.name, state: "not-yet" } }, ...(story.ownClaimAgainst ? { pageOneAnswered: [OWN_CLAIM_AGAINST] } : {}) },
      };
      const recordServer = async (moment: string, onCase: string, expected: readonly string[] = []): Promise<ServerDocument[]> => {
        const documents = await serverDocuments(admin, onCase, expected).catch((problem: Error) => [{ name: `(could not read the server: ${problem.message})`, uploaded: false, uploadedAt: null, readState: "-", status: null, startedAt: null, attempts: null, notice: null, textChars: null, readAt: null, method: null, offered: { claimNumber: [], conferenceDay: [] } }]);
        serverLog.push({ moment, at: new Date().toISOString(), documents });
        return documents;
      };
      // The story's case, and the cases the reading-state checks seed, the same way (only the id and title differ).
      const seedCase = (id: string, title: string) => { const revision = crypto.randomUUID(); return admin.from("cases").insert({
        id, user_id: userId, court_path: "small-claims", title, status: "active", current_stage: sued ? "responding" : "starting-case",
        master_result: {
          courtPath: "small-claims", province: "Ontario",
          intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: id, revision, sections },
          workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
          // (B8) The step chosen on the step page (readCasePosition), as the owner's Chrome cases had one. Stand-in: seeded, not clicked.
          position: { stepId: story.step, dateAnswers: {}, service: {} },
          // No `guidanceInputRevision`: a Small Claims case never has one (its next step is built from the record; intakeReview.ts
          // caseGuidanceReady). Seeded, it made the case look like a Civil one with saved guidance, so an answer added on page 1
          // after Confirm locked the Forms tab ("Your next steps were made before your latest answer"; run 49701810748).
        },
      }); };
      const { error } = await seedCase(caseId, `Evidence live ${story.id}`);
      if (error) throw new Error(`could not seed the case: ${error.message}`);

      // Upload through the Documents tab's own card.
      await page.goto(`/cases/${caseId}/documents`);
      await passNotice(page);
      const card = page.getByTestId("evidence-upload");
      await card.waitFor({ state: "visible", timeout: 90_000 });
      await card.locator('input[type="file"]').first().setInputFiles(await Promise.all(story.docs.map(async (doc) => ({ name: doc.name, mimeType: "application/pdf", buffer: await pdfWith(doc.line) }))));
      for (const doc of story.docs) {
        const row = card.locator("li", { hasText: doc.name });
        await waited(row.waitFor({ state: "visible", timeout: 60_000 }), `${doc.name} never showed in the upload list`);
        await waited(expect(row).not.toContainText("uploading", { timeout: 120_000 }), `${doc.name} never finished uploading`);
      }
      await recordServer("after the Documents tab upload", caseId, story.docs.map((doc) => doc.name));
      // Each document's details, through the documents route the Edit form saves through.
      const { data: rows } = await admin.from("workspace_documents").select("id,original_name").eq("case_id", caseId).is("deleted_at", null);
      const idOf = (name: string) => rows?.find((row) => row.original_name === name)?.id ?? "";
      for (const doc of story.docs) {
        const status = await saveDetails(page, idOf(doc.name), { userType: doc.type, userLabel: doc.label, userDate: doc.date, userDatePrecision: "day", userDateEnd: doc.dateEnd ?? null });
        if (status !== 200) failed.push(`the details of ${doc.name} were not saved (status ${status})`);
      }
      // Number the exhibits with the tab's own buttons.
      await page.reload();
      await passNotice(page);
      // The numbering is in the tab's "Exhibit book" part (CaseWorkspace's sections; run 49613007408 never opened it).
      await page.getByRole("navigation", { name: "Parts of this section" }).getByRole("button", { name: "Exhibit book" }).click({ timeout: 60_000 }).catch(() => failed.push("no Exhibit book part on the Documents tab"));
      const suggest = page.getByTestId("exhibit-numbering-suggest");
      if (await suggest.waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false)) {
        await suggest.click();
        const acknowledge = page.getByTestId("exhibit-numbering-acknowledge");
        if (await acknowledge.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) await acknowledge.check().catch(() => acknowledge.click());
        await page.getByTestId("exhibit-numbering-confirm").click({ timeout: 30_000 }).catch(() => failed.push("could not confirm the exhibit numbering"));
        await waited(page.getByTestId("exhibit-numbering-saved").waitFor({ state: "visible", timeout: 30_000 }), `the exhibit numbering was never shown as saved`);
      } else failed.push("no exhibit numbering control on the Documents tab");
      // The first document linked to a checklist item (stand-in: the element map, as page 2's link control writes it).
      const first = idOf(story.docs[0].name);
      const { data: caseRow } = await admin.from("cases").select("master_result").eq("id", caseId).single();
      const master = caseRow!.master_result as { intakeCheckpoint: { sections: { flow: { elementStates: Record<string, Record<string, unknown>> } } } };
      master.intakeCheckpoint.sections.flow.elementStates[story.element.id] = { elementId: story.element.id, elementName: story.element.name, state: "provided", providedVia: "document-link", questionId: `attestation:${story.element.id}`, documentIds: [first] };
      await admin.from("cases").update({ master_result: master }).eq("id", caseId);
      const { data: numbered } = await admin.from("workspace_documents").select("original_name,exhibit_number,exhibit_suffix").eq("case_id", caseId).is("deleted_at", null);
      seen["Exhibits"] = (numbered ?? []).map((row) => `${row.original_name}: ${row.exhibit_number ?? "none"}${row.exhibit_suffix ?? ""}`).join(", ");
      checks.mark("(exhibits) every document is numbered");
      if ((numbered ?? []).some((row) => row.exhibit_number === null)) failed.push(`not every document was numbered: ${seen["Exhibits"]}`);

      // "Check my case file", on the Overview.
      await page.goto(`/cases/${caseId}`);
      await passNotice(page);
      const review = page.getByTestId("case-review");
      await waited(review.waitFor({ state: "visible", timeout: 90_000 }), `the Overview never showed "Check my case file"`);
      await review.getByRole("button", { name: /Check my case file/ }).click({ timeout: 30_000 }).catch(() => failed.push("no Check my case file button"));
      await expect(review.getByRole("button", { name: /Check again/ })).toBeVisible({ timeout: 180_000 }).catch(() => failed.push("the check did not finish"));
      const reviewText = flat(await review.innerText().catch(() => ""));
      seen["Check my case file"] = reviewText.slice(0, 900);
      await page.screenshot({ path: `${outDir}/evidence-${story.id}-review.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      checks.mark("(review) Check my case file reads the saved documents");
      if (/No evidence is recorded/i.test(reviewText)) failed.push("Check my case file says \"No evidence is recorded\" beside the saved documents");
      for (const finding of reviewText.split(/(?=You mentioned)/).filter((part) => /^You mentioned/.test(part))) {
        if (story.covered.test(/“([^”]+)”/.exec(finding)?.[1] ?? "")) failed.push(`Check my case file asks for proof a saved document covers: ${finding.slice(0, 160)}`);
      }
      if (/“[^”]*\bin July\b[^”]*” -- if you can find the exact date/i.test(reviewText)) failed.push("Check my case file asks the exact date of \"in July\" with July 20, 2026 held");
      // (E8, owner's round of 18 Dec 2026) It says what it read: "Checked: 5 documents, linked to 4 checklist items; 3 key dates."
      // The documents counted are the ones this run saved; the key dates are the Overview's Timeline card's own count.
      const coveredLine = flat(await review.getByTestId("case-review-covered").innerText({ timeout: 10_000 }).catch(() => ""));
      seen["(E8) What the check read"] = coveredLine || "(no line)";
      const coveredDocs = /^Checked: (\d+) documents?\b/.exec(coveredLine)?.[1];
      checks.mark("(E8) Check my case file says what it read");
      if (!coveredLine) failed.push("(E8) Check my case file does not say what it read");
      else if (Number(coveredDocs) !== story.docs.length) failed.push(`(E8) Check my case file says "${coveredLine}", not the ${story.docs.length} documents saved`);
      const cardDates = /(\d+) key dates?\b/.exec(flat(await page.locator("body").innerText().catch(() => "")).replace(coveredLine, ""))?.[1];
      const lineDates = /; (\d+) key dates?\.$/.exec(coveredLine)?.[1];
      // The card names no count when there is none (copy/caseWords.ts timelineCountWords), and the line then says "no key dates
      // yet": both read as 0, and a line that says neither cannot be compared, which is a failure, never a pass (owner, 18 Dec 2026).
      const lineCount = lineDates ?? (/; no key dates yet\.$/.test(coveredLine) ? "0" : null);
      if (coveredLine && lineCount === null) failed.push(`(E8) ${cannotRun(`the line "${coveredLine}" says nothing about key dates, so it cannot be compared with the Timeline card`)}`);
      else if (coveredLine && lineCount !== (cardDates ?? "0")) failed.push(`(E8) Check my case file counts ${lineCount} key dates; the Timeline card counts ${cardDates ?? "none"}`);
      if (/Nothing to check right now/.test(reviewText)) failed.push("(E8) Check my case file still says \"Nothing to check right now\"");

      // The drafts.
      await page.goto(`/cases/${caseId}/drafts`);
      await passNotice(page);
      const start = page.getByTestId("draft-start").filter({ hasText: story.draft }).first();
      await waited(start.waitFor({ state: "visible", timeout: 90_000 }), `the Drafts page never showed the "${story.draft}" draft`);
      await page.waitForTimeout(5_000);
      await start.click({ timeout: 30_000 }).catch(() => failed.push(`no "${story.draft}" draft to start`));
      const editor = page.getByTestId("draft-editor");
      await waited(editor.waitFor({ state: "visible", timeout: 60_000 }), `the "${story.draft}" draft never opened`);
      const draftText = await editor.evaluate((node) => [...node.querySelectorAll("textarea, input")].map((field) => (field as HTMLTextAreaElement).value).join("\n") + "\n" + (node as HTMLElement).innerText).catch(() => "");
      seen["Draft"] = flat(draftText).slice(0, 900);
      await page.screenshot({ path: `${outDir}/evidence-${story.id}-draft.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      for (const doc of story.docs) if (!new RegExp(`Exhibit \\d+[A-Z]?: ${doc.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(draftText)) failed.push(`the draft does not list "Exhibit N: ${doc.label}"`);
      checks.mark("(drafts) the draft is made from the record");
      if (/\.pdf/i.test(draftText)) failed.push("the draft names a file");
      if (/Nothing listed yet/.test(draftText)) failed.push("the draft says \"Nothing listed yet\"");

      // (A2) The Chronology and the Affidavit outline: each document by its exhibit number, label and date, never a file
      // name; the Chronology's count on its button is what it shows.
      for (const kind of ["Chronology", "Affidavit outline"]) {
        await page.goto(`/cases/${caseId}/drafts`);
        await passNotice(page);
        const button = page.getByTestId("draft-start").filter({ hasText: kind }).first();
        await waited(button.waitFor({ state: "visible", timeout: 90_000 }), `the Drafts page never showed the "${kind}" draft`);
        await waited(expect(button).toBeEnabled({ timeout: 60_000 }), `the "${kind}" draft's button stayed disabled`);
        const said = Number((await button.innerText().catch(() => "")).match(/(\d+) items?\b/)?.[1] ?? NaN);
        await button.click({ timeout: 30_000 }).catch(() => failed.push(`no "${kind}" draft to start`));
        const opened = page.getByTestId("draft-editor");
        await waited(opened.waitFor({ state: "visible", timeout: 60_000 }), `the "${kind}" draft never opened`);
        const parts = await opened.evaluate((node) => Array.from(node.querySelectorAll("ol > li")).map((item) => `${(item.querySelector('input[aria-label^="Heading for part"]') as HTMLInputElement | null)?.value ?? ""}\n${(item.querySelector("textarea") as HTMLTextAreaElement | null)?.value ?? ""}`)).catch(() => [] as string[]);
        const text = parts.join("\n");
        seen[kind] = flat(text).slice(0, 700);
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-${kind.toLowerCase().replace(/\s+/g, "-")}.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        for (const doc of story.docs) if (!new RegExp(`Exhibit \\d+[A-Z]?: ${doc.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(text)) failed.push(`the ${kind} does not list "Exhibit N: ${doc.label}"`);
        if (/\.pdf/i.test(text)) failed.push(`the ${kind} names a file`);
        checks.mark("(drafts) the Chronology and the affidavit outline are made from the record");
        if (kind === "Chronology" && !Number.isFinite(said)) failed.push(`the Chronology: ${cannotRun("its button shows no count of items, so the count cannot be compared with the draft")}`);
        else if (kind === "Chronology" && said !== parts.length) failed.push(`the Chronology's button said ${said}, the draft shows ${parts.length}`);
      }

      // The Case file page.
      await page.goto(`/cases/${caseId}/case-file`);
      await passNotice(page);
      const rowsShown = page.getByTestId("case-file-document");
      await waited(rowsShown.first().waitFor({ state: "visible", timeout: 90_000 }), `the Case file never listed a document`);
      const caseFileRows = await rowsShown.allInnerTexts().catch(() => [] as string[]);
      seen["Case file documents"] = caseFileRows.map(flat).join(" / ");
      await page.screenshot({ path: `${outDir}/evidence-${story.id}-case-file.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      checks.mark("(case file) the Case file lists every document by its label");
      if (caseFileRows.length !== story.docs.length) failed.push(`the Case file lists ${caseFileRows.length} of ${story.docs.length} documents`);
      if (caseFileRows.some((row) => /\.pdf/i.test(row))) failed.push("the Case file names a file");
      if (!caseFileRows.some((row) => row.includes(story.docs[0].label) && row.includes(story.element.name))) failed.push(`the Case file does not show "${story.docs[0].label}" linked to "${story.element.name}"`);

      // (A4) The case page (the checklist moved there from page 2, fix list of 22 Dec 2026, items 2 and 3), the person being sued: a point she may raise, its document picker naming each document by what it is
      // ("Exhibit N: <label>"), never a file name; one linked through the page's own control (the real save path) and shown.
      if (story.kind) {
        await page.goto(`/cases/${caseId}`);
        await passNotice(page);
        const point = page.getByTestId("results-raise").first();
        if (!(await point.waitFor({ state: "visible", timeout: 120_000 }).then(() => true, () => false))) {
          checks.cannot(failed, "(A4) a point to raise, its picker naming each document by exhibit and label", "the case page shows no point to raise");
          checks.cannot(failed, "(A4) the linked document is kept after a reload", "the case page shows no point to raise, so nothing was linked");
        } else {
          checks.mark("(A4) a point to raise, its picker naming each document by exhibit and label");
          seen["Point to raise"] = flat(await point.locator("span.font-semibold").first().innerText().catch(() => ""));
          await point.getByTestId("results-element-link").click({ timeout: 60_000 }).catch(() => failed.push("the point has no \"Which documents show this?\" control"));
          const options = point.getByTestId("results-element-link-option");
          await waited(options.first().waitFor({ state: "visible", timeout: 30_000 }), `the point's "Which documents show this?" list never opened`);
          const names = (await point.locator("label").allInnerTexts().catch((): string[] => [])).map(flat).filter(Boolean);
          seen["Document picker"] = names.join(" / ");
          await page.screenshot({ path: `${outDir}/evidence-${story.id}-picker.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
          for (const doc of story.docs) if (!names.some((name) => new RegExp(`Exhibit \\d+[A-Z]?: ${doc.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(name))) failed.push(`the picker does not name "Exhibit N: ${doc.label}" (shows: ${names.join(" / ")})`);
          if (names.some((name) => /\.pdf/i.test(name))) failed.push("the picker names a file");
          await options.first().check().catch(() => options.first().click());
          await point.getByTestId("results-element-link-save").click({ timeout: 30_000 }).catch(() => failed.push("could not save the link"));
          await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
          await page.reload();
          await passNotice(page);
          const linked = flat(await page.getByTestId("results-raise").first().getByTestId("results-element-linked").innerText({ timeout: 90_000 }).catch(() => ""));
          seen["Linked after a reload"] = linked;
          checks.mark("(A4) the linked document is kept after a reload");
          if (!story.docs.some((doc) => linked.includes(doc.label))) failed.push(`after a reload the point shows no linked document by its label ("${linked}")`);
        }
      }

      // (G1b) The settlement conference day and time from her own notice (owner, 17 Dec 2026): uploaded on the Documents tab as
      // a person does; page 1's settlement conference question offers "March 2, 2027 at 10:00 a.m.", naming the document, with
      // the one control; "Yes" puts it in the box and saves it through the page's own save; the received date is never offered.
      if (story.conferenceNotice) {
        const notice = story.conferenceNotice;
        // Its own case: a defendant whose Defence is filed, as a person holding a conference notice is. Page 1 asks the
        // conference question only then (questionBank.ts, appliesWhen defenceFiled), and T2's own step is "defence period
        // running", so on her case the question, and the offer under it, never show (batch live run 50321091758). On its own
        // case the notice is also kept out of her claim-number row: it gives the same claim number, and was named there in
        // place of her claim. Stand-in: the Defence answer and the step are seeded, not clicked; upload and Yes are the page's.
        const conferenceCaseId = crypto.randomUUID();
        const conferenceRevision = crypto.randomUUID();
        const { error: conferenceError } = await admin.from("cases").insert({
          id: conferenceCaseId, user_id: userId, court_path: "small-claims", title: `Evidence live ${story.id} conference`, status: "active", current_stage: "responding",
          master_result: {
            courtPath: "small-claims", province: "Ontario",
            intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: conferenceCaseId, revision: conferenceRevision, sections: {
              situation: { record: { where: "served", court: "small-claims" } },
              story: { text: story.story, location: { province: "Ontario", city: story.city } },
              home: { continuedWith: story.story },
              builder: { initialAnswers: { "sc-defendant-defence-filed": "Yes" } },
            } },
            workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: conferenceRevision, confirmedRevision: conferenceRevision } },
            position: { stepId: "defendant:awaiting-settlement-conference", dateAnswers: {}, service: {} },
          },
        });
        if (conferenceError) throw new Error(`could not seed the conference case: ${conferenceError.message}`);
        await page.goto(`/cases/${conferenceCaseId}/documents`);
        await passNotice(page);
        const upload = page.getByTestId("evidence-upload");
        await upload.waitFor({ state: "visible", timeout: 90_000 });
        await upload.locator('input[type="file"]').first().setInputFiles([{ name: notice.name, mimeType: "application/pdf", buffer: await pdfWith(notice.line) }]);
        const row = upload.locator("li", { hasText: notice.name });
        await waited(expect(row).toBeVisible({ timeout: 120_000 }), `the conference notice never showed in the upload list`);
        await waited(expect(row).not.toContainText("uploading", { timeout: 120_000 }), `the conference notice never finished uploading`);
        await recordServer("after the conference notice upload", conferenceCaseId, [notice.name]);
        await page.goto(pageOneHref({ caseId: conferenceCaseId, flowId: null }, SETTLEMENT_CONFERENCE_QUESTION));
        await passNotice(page);
        const offer = page.locator(`[data-testid="flow-conference-date-suggestion"][data-day="${notice.day}"]`).first();
        // While the document is read, page 1 says so under the question; the offer then appears without a reload (owner, 18 Dec
        // 2026). The note is caught when the page opens before the reading finishes; the seeded checks below see every state.
        const readingNote = page.getByTestId("flow-conference-date-reading");
        const noteAtStart = await readingNote.waitFor({ state: "visible", timeout: 5_000 }).then(async () => `${await readingNote.getAttribute("data-state").catch(() => "")}: "${flat(await readingNote.innerText().catch(() => ""))}"`, () => "no note (the reading had finished, or the page said nothing)");
        seen["Page 1 while the notice is read"] = noteAtStart;
        let offered = await offer.waitFor({ state: "visible", timeout: READING_POLL.forMs }).then(() => true, () => false);
        if (offered) await recordServer("page 1 offered the conference day", conferenceCaseId, [notice.name]);
        else {
          const record = await recordServer("page 1 had not offered the conference day", conferenceCaseId, [notice.name]);
          const said = await readingNote.isVisible().catch(() => false) ? `"${flat(await readingNote.innerText().catch(() => ""))}"` : "nothing";
          failed.push(`page 1 did not offer ${notice.value} without a reload, and said ${said} under the question: ${whichOfThree(record.find((doc) => doc.name === notice.name), false, "conferenceDay")}`);
          // Opened again only so the checks after it still run; the failure above stands.
          await page.reload(); await passNotice(page);
          offered = await offer.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
          seen["Offered after a reload (the notice)"] = offered ? "yes" : "no";
        }
        seen["Conference day offered on page 1"] = offered ? flat(await offer.innerText().catch(() => "")) : "none";
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-conference-date.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        if (!offered) failed.push(`page 1 does not offer the conference day ${notice.value} from the uploaded notice`);
        else {
          checks.mark("(G1b) page 1 offers the conference day from her notice");
          if (!seen["Conference day offered on page 1"].includes(notice.value)) failed.push(`the conference offer does not say "${notice.value}"`);
          if (!seen["Conference day offered on page 1"].includes(notice.name)) failed.push(`the conference offer does not name the unlabelled notice (${notice.name})`);
          if (await page.locator('[data-testid="flow-conference-date-suggestion"][data-day="2026-12-15"]').count()) failed.push("page 1 offers the day the notice was received as the conference");
          await offer.getByTestId("flow-conference-date-use").click();
          await expect(page.getByTestId(`flow-answer-${SETTLEMENT_CONFERENCE_QUESTION}`)).toHaveValue(notice.value, { timeout: 30_000 }).catch(() => failed.push("\"Yes\" did not put the conference day and time in the box"));
          await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
          let savedAnswers: Record<string, unknown> = {};
          for (let tries = 0; tries < 20 && savedAnswers[SETTLEMENT_CONFERENCE_QUESTION] !== notice.value; tries++) {
            const { data } = await admin.from("cases").select("master_result").eq("id", conferenceCaseId).single();
            savedAnswers = ((data?.master_result as { intakeCheckpoint?: { sections?: { builder?: { initialAnswers?: Record<string, unknown> } } } } | null)?.intakeCheckpoint?.sections?.builder?.initialAnswers) ?? {};
            if (savedAnswers[SETTLEMENT_CONFERENCE_QUESTION] !== notice.value) await page.waitForTimeout(1_000);
          }
          seen["Conference day saved"] = String(savedAnswers[SETTLEMENT_CONFERENCE_QUESTION] ?? "not saved");
          checks.mark("(G1b) Yes saves the conference day");
          if (savedAnswers[SETTLEMENT_CONFERENCE_QUESTION] !== notice.value) failed.push(`"Yes" did not save the conference day and time (${seen["Conference day saved"]})`);
          // Saved, it is not offered again.
          await page.reload();
          await passNotice(page);
          await waited(page.getByTestId(`flow-answer-${SETTLEMENT_CONFERENCE_QUESTION}`).waitFor({ state: "visible", timeout: 60_000 }), `page 1's conference question never came back after the reload`);
          if (await offer.isVisible().catch(() => false)) failed.push("the conference offer is made again after it was saved");
        }
      }

      // (reading) No page is silent while a document is read or after the reading fails (owner, 18 Dec 2026: "While reading,
      // under the question: 'Still reading your uploaded document. You can type the answer yourself if you have it.' If the
      // reading fails or finds nothing for that question: 'We couldn't read this from your document. Please type it in.' When
      // the read finishes, the offer appears without a reload."). Two cases of her own, seeded as hers is, each holding her claim
      // as a document being read ("running", started now: the extract route leaves such a reading alone for five minutes). On
      // the first the reading then finishes with her claim's text; on the second it fails. Stand-in: the reading's states are
      // written as the extract route writes them; the notes, the asking again and the offer are the pages' own, each page opened
      // once and never reloaded.
      if (story.claimPaper) {
        const paper = story.claimPaper;
        const note = page.getByTestId("flow-claim-number-reading");
        const panel = page.locator('aside[aria-label^="Details for"]');
        const details = panel.getByTestId("document-reading-note");
        const says = async (where: Locator) => `${await where.getAttribute("data-state").catch(() => "")}: "${flat(await where.innerText().catch(() => ""))}"`;
        const seedReading = async (title: string) => {
          const id = crypto.randomUUID();
          const documentId = crypto.randomUUID();
          const { error: caseError } = await seedCase(id, title);
          if (caseError) throw new Error(`could not seed the reading case: ${caseError.message}`);
          const { error: documentError } = await admin.from("workspace_documents").insert({
            id: documentId, case_id: id, user_id: userId, storage_path: `${userId}/${id}/${documentId}.pdf`, original_name: paper.name, mime: "application/pdf",
            size_bytes: paper.line.length, sha256: crypto.createHash("sha256").update(documentId).digest("hex"),
            extraction_status: "running", extraction_started_at: new Date().toISOString(), extraction_attempts: 1,
          });
          if (documentError) throw new Error(`could not seed the document being read: ${documentError.message}`);
          return { id, documentId };
        };
        const openDetails = async (onCase: string) => {
          await page.goto(`/cases/${onCase}/documents`);
          await passNotice(page);
          await waitedFor(failed, page.locator("tr", { hasText: paper.name }).first().click({ timeout: 60_000 }), `the Documents tab never listed ${paper.name}`);
        };

        // 1. Being read, then read: the Documents tab and page 1 say it is still being read, then page 1 offers the number.
        const reads = await seedReading(`Evidence live ${story.id} reading`);
        await recordServer("seeded: her claim being read (case 1)", reads.id, [paper.name]);
        await openDetails(reads.id);
        const tabReading = await waitedFor(failed, expect(details).toHaveText(DOCUMENT_READING.reading, { timeout: 60_000 }), `the Documents tab's details never said "${DOCUMENT_READING.reading}" while her claim was being read`);
        seen["(reading) Documents tab while being read"] = tabReading ? await says(details) : `nothing (${await says(details)})`;
        checks.mark("(reading) the Documents tab says it is still reading while a document is read");
        await page.goto(pageOneHref({ caseId: reads.id, flowId: null }, CLAIM_NUMBER_QUESTION));
        await passNotice(page);
        const pageOneReading = await waitedFor(failed, expect(note).toHaveText(DOCUMENT_READING.reading, { timeout: 90_000 }), `page 1 never said "${DOCUMENT_READING.reading}" under the claim-number question while her claim was being read`);
        seen["(reading) Page 1 while being read"] = pageOneReading ? await says(note) : "nothing";
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-still-reading.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        checks.mark("(reading) page 1 says it is still reading while a document is read");
        const { error: textError } = await admin.from("workspace_document_text").upsert({ document_id: reads.documentId, user_id: userId, extracted_text: paper.line, char_count: paper.line.length, extracted_at: new Date().toISOString(), extraction_method: "pdftotext" });
        const { error: doneError } = await admin.from("workspace_documents").update({ extraction_status: "done" }).eq("id", reads.documentId);
        if (textError || doneError) failed.push(cannotRun(`the seeded reading could not be finished: ${(textError ?? doneError)?.message}`));
        await recordServer("seeded: her claim read (case 1)", reads.id, [paper.name]);
        const offerAfter = page.locator(`[data-testid="flow-claim-number-suggestion"][data-number="${paper.number}"]`).first();
        const offeredAfter = await waitedFor(failed, offerAfter.waitFor({ state: "visible", timeout: 60_000 }), `page 1 did not offer ${paper.number} when the reading finished (no reload)`);
        seen["(reading) Offer when the reading finished, no reload"] = offeredAfter ? flat(await offerAfter.innerText().catch(() => "")) : "none";
        if (offeredAfter && (await note.isVisible().catch(() => false))) failed.push(`(reading) page 1 still shows ${await says(note)} beside the offer`);
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-read-offer.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        checks.mark("(reading) the offer appears when the reading finishes, without a reload");

        // 2. Being read, then failed: page 1 says it could not read and asks her to type it, then the Documents tab says so too.
        const fails = await seedReading(`Evidence live ${story.id} reading fails`);
        await page.goto(pageOneHref({ caseId: fails.id, flowId: null }, CLAIM_NUMBER_QUESTION));
        await passNotice(page);
        await waitedFor(failed, expect(note).toHaveText(DOCUMENT_READING.reading, { timeout: 90_000 }), `page 1 never said "${DOCUMENT_READING.reading}" on the second case, before the reading failed`);
        const { error: failError } = await admin.from("workspace_documents").update({ extraction_status: "failed", extraction_notice: "Seeded by the live run: the reading failed." }).eq("id", fails.documentId);
        if (failError) failed.push(cannotRun(`the seeded reading could not be failed: ${failError.message}`));
        await recordServer("seeded: her claim's reading failed (case 2)", fails.id, [paper.name]);
        const pageOneFailed = await waitedFor(failed, expect(note).toHaveText(DOCUMENT_READING.couldNotRead, { timeout: 60_000 }), `page 1 never said "${DOCUMENT_READING.couldNotRead}" after the reading failed (no reload)`);
        seen["(reading) Page 1 after the reading failed, no reload"] = pageOneFailed ? await says(note) : `nothing (${await says(note)})`;
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-could-not-read.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        checks.mark("(reading) page 1 says it could not read when the reading fails, without a reload");
        await openDetails(fails.id);
        const tabFailed = await waitedFor(failed, expect(details).toHaveText(DOCUMENT_READING.couldNotRead, { timeout: 60_000 }), `the Documents tab's details never said "${DOCUMENT_READING.couldNotRead}" for the failed reading`);
        seen["(reading) Documents tab after the reading failed"] = tabFailed ? await says(details) : `nothing (${await says(details)})`;
        checks.mark("(reading) the Documents tab says it could not read a failed document");
      }

      // (B2) The claim number (round of 15 Dec 2026: T2's papers showed TEST-SC-26-0822 and no form could fill it). Her claim
      // is uploaded on the Documents tab as a person does; page 1's claim-number question offers its number from it; "Use this"
      // saves it through the page's own save; then the forms she files show it in their claim-number boxes.
      if (story.claimPaper) {
        const paper = story.claimPaper;
        await page.goto(`/cases/${caseId}/documents`);
        await passNotice(page);
        const upload = page.getByTestId("evidence-upload");
        await upload.waitFor({ state: "visible", timeout: 90_000 });
        await upload.locator('input[type="file"]').first().setInputFiles([{ name: paper.name, mimeType: "application/pdf", buffer: await pdfWith(paper.line) }]);
        const row = upload.locator("li", { hasText: paper.name });
        await waited(expect(row).toBeVisible({ timeout: 120_000 }), `the uploaded claim never showed in the upload list`);
        await waited(expect(row).not.toContainText("uploading", { timeout: 120_000 }), `the uploaded claim never finished uploading`);
        await recordServer("after her claim's upload", caseId, [paper.name]);
        await page.goto(pageOneHref({ caseId, flowId: null }, CLAIM_NUMBER_QUESTION));
        await passNotice(page);
        const offer = page.locator(`[data-testid="flow-claim-number-suggestion"][data-number="${paper.number}"]`).first();
        // While the document is read, page 1 says so under the question; the offer then appears without a reload (owner, 18 Dec
        // 2026). The note is caught when the page opens before the reading finishes; the seeded checks below see every state.
        const readingNote = page.getByTestId("flow-claim-number-reading");
        const noteAtStart = await readingNote.waitFor({ state: "visible", timeout: 5_000 }).then(async () => `${await readingNote.getAttribute("data-state").catch(() => "")}: "${flat(await readingNote.innerText().catch(() => ""))}"`, () => "no note (the reading had finished, or the page said nothing)");
        seen["Page 1 while her claim is read"] = noteAtStart;
        let offered = await offer.waitFor({ state: "visible", timeout: READING_POLL.forMs }).then(() => true, () => false);
        if (offered) await recordServer("page 1 offered the claim number", caseId, [paper.name]);
        else {
          const record = await recordServer("page 1 had not offered the claim number", caseId, [paper.name]);
          const said = await readingNote.isVisible().catch(() => false) ? `"${flat(await readingNote.innerText().catch(() => ""))}"` : "nothing";
          failed.push(`page 1 did not offer ${paper.number} without a reload, and said ${said} under the question: ${whichOfThree(record.find((doc) => doc.name === paper.name), false, "claimNumber")}`);
          // Opened again only so the checks after it still run; the failure above stands.
          await page.reload(); await passNotice(page);
          offered = await offer.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
          seen["Offered after a reload (her claim)"] = offered ? "yes" : "no";
        }
        seen["Claim number offered on page 1"] = offered ? flat(await offer.innerText().catch(() => "")) : "none";
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-claim-number.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        if (!offered) failed.push(`page 1 does not offer the claim number ${paper.number} from the uploaded claim`);
        else {
          checks.mark("(B2) page 1 offers the claim number from her claim");
          // Her claim was uploaded with no label and no type: named in the owner's words with its file name, the one place a file
          // name is shown with a suggestion (owner, 16 Dec 2026; it said "A document (what it is not given yet)").
          if (!seen["Claim number offered on page 1"].includes(`an uploaded document not labelled yet (${paper.name})`)) failed.push(`the claim-number suggestion does not name her unlabelled claim "an uploaded document not labelled yet (${paper.name})"`);
          // Never the placeholder for a document with no name or type (now "Needs a name", BIG TEST 1 Part 2 item 2; before, "A document (what it is not given yet)").
          if (/what it is not given yet|Needs a name/i.test(seen["Claim number offered on page 1"])) failed.push("the claim-number suggestion names her claim by the no-name placeholder, not her file's name");
          await offer.getByTestId("flow-claim-number-use").click();
          await expect(page.getByTestId(`flow-answer-${CLAIM_NUMBER_QUESTION}`)).toHaveValue(paper.number, { timeout: 30_000 }).catch(() => failed.push("\"Yes\" did not put the number in the box"));
          await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
          // "Yes" saves it through the page's own save: the saved case holds it (run 49701810748: the Forms tab's list did not).
          let savedAnswers: Record<string, unknown> = {};
          for (let tries = 0; tries < 20 && savedAnswers[CLAIM_NUMBER_QUESTION] !== paper.number; tries++) {
            const { data } = await admin.from("cases").select("master_result").eq("id", caseId).single();
            savedAnswers = ((data?.master_result as { intakeCheckpoint?: { sections?: { builder?: { initialAnswers?: Record<string, unknown> } } } } | null)?.intakeCheckpoint?.sections?.builder?.initialAnswers) ?? {};
            if (savedAnswers[CLAIM_NUMBER_QUESTION] !== paper.number) await page.waitForTimeout(1_000);
          }
          seen["Claim number saved"] = savedAnswers[CLAIM_NUMBER_QUESTION] === paper.number ? paper.number : `not saved (saved answers: ${Object.keys(savedAnswers).join(", ") || "none"})`;
          checks.mark("(B2) Yes saves the claim number");
          if (savedAnswers[CLAIM_NUMBER_QUESTION] !== paper.number) failed.push(`"Yes" did not save the claim number (${seen["Claim number saved"]})`);
          // (B5) Her business name, typed on the Parties step (page 1) as a person does: "Ruiz Landscaping" had nowhere to go.
          if (story.businessName) {
            await page.goto(pageOneHref({ caseId, flowId: null }, "parties"));
            await passNotice(page);
            // (owner, 16 Dec 2026) The other side offered is the one suing her (Grace Holt), never the someone else of her own
            // claim: page 1 offered "TEST Stoneline Concrete Ltd." as Plaintiff 1.
            if (story.suedBy && story.ownClaimAgainst) {
              await waited(page.locator("[data-testid=parties-party]").first().waitFor({ state: "visible", timeout: 60_000 }), `page 1 never showed the parties`);
              const others = flat((await page.locator('[data-testid=parties-party]:not([data-party=you]), [data-testid=parties-story-others]').allInnerTexts().catch(() => [] as string[])).join(" | "));
              seen["Parties step, the other side"] = others || "nothing shown";
              const someoneElse = story.ownClaimAgainst.name.replace(/^TEST\s+/, "").split(/\s+/)[0];
              checks.mark("(parties) the other side is the one suing her");
              if (others.includes(someoneElse)) failed.push(`the Parties step offers ${someoneElse} as the other side (${others.slice(0, 300)})`);
              if (!others.includes(story.suedBy)) failed.push(`the Parties step does not show ${story.suedBy} as the other side (${others.slice(0, 300)})`);
            }
            const kind = page.locator("[data-testid=parties-party][data-party=you] [data-testid=parties-kind-person]").first();
            if (await kind.isVisible().catch(() => false)) { await kind.click(); await page.waitForTimeout(600); }
            const box = page.locator('input[data-testid="parties-input-alsoKnownAs"][aria-label*="(you):"]').first();
            checks.mark("(B5) her business name is saved");
            if (!(await box.waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false))) failed.push("the Parties step has no business name box for her");
            else {
              seen["Business name box"] = flat(await box.locator("xpath=ancestor::label[1]").innerText().catch(() => ""));
              await box.fill(story.businessName);
              await box.press("Tab");
              let held = "";
              for (let tries = 0; tries < 20 && held !== story.businessName; tries++) {
                const { data } = await admin.from("cases").select("master_result").eq("id", caseId).single();
                const list = ((data?.master_result as { intakeCheckpoint?: { sections?: { caseFile?: { parties?: { list?: { you?: boolean; details?: Record<string, string> }[] } } } } } | null)?.intakeCheckpoint?.sections?.caseFile?.parties?.list) ?? [];
                held = list.find((party) => party.you)?.details?.alsoKnownAs ?? "";
                if (held !== story.businessName) await page.waitForTimeout(1_000);
              }
              seen["Business name saved"] = held || "not saved";
              if (held !== story.businessName) failed.push(`her business name was not saved (${held || "nothing"})`);
            }
          }
          // (B6) Her own claim is against Stoneline: its phone and email, typed on page 1 under "Who is your claim against?", as a
          // person types them; the 10A boxes for the defendant by defendant's claim must show them.
          if (story.ownClaimAgainst) {
            const against = story.ownClaimAgainst;
            await page.goto(pageOneHref({ caseId, flowId: null }, OWN_CLAIM_AGAINST));
            await passNotice(page);
            checks.mark("(B6) her own claim's party's phone and email are saved");
            const phone = page.locator('[data-testid="own-claim-party-phone"]').first();
            if (!(await phone.waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false))) failed.push("her own claim's party (Stoneline) has no phone box");
            else {
              await phone.fill(against.phone);
              await phone.press("Tab");
              const email = page.locator('[data-testid="own-claim-party-email"]').first();
              await email.fill(against.email);
              await email.press("Tab");
              let held: Record<string, unknown> = {};
              for (let tries = 0; tries < 20 && (held[`${OWN_CLAIM_PARTY_ID}phone`] !== against.phone || held[`${OWN_CLAIM_PARTY_ID}email`] !== against.email); tries++) {
                if (tries) await page.waitForTimeout(1_000);
                const { data } = await admin.from("cases").select("master_result").eq("id", caseId).single();
                held = ((data?.master_result as { intakeCheckpoint?: { sections?: { builder?: { initialAnswers?: Record<string, unknown> } } } } | null)?.intakeCheckpoint?.sections?.builder?.initialAnswers) ?? {};
              }
              seen["Own claim party saved"] = `phone ${String(held[`${OWN_CLAIM_PARTY_ID}phone`] ?? "not saved")}, email ${String(held[`${OWN_CLAIM_PARTY_ID}email`] ?? "not saved")}`;
              if (held[`${OWN_CLAIM_PARTY_ID}phone`] !== against.phone || held[`${OWN_CLAIM_PARTY_ID}email`] !== against.email) failed.push(`Stoneline's phone and email were not saved (${seen["Own claim party saved"]})`);
            }
          }
          // The forms she files, opened on the Forms tab as a person opens them; 10A only when it is offered (her own claim).
          await page.goto(`/cases/${caseId}/forms`);
          await passNotice(page);
          const shown: string[] = [];
          // 9B, 14A and 20I (B4: forms whose PDF names its boxes by field paths), when the Forms tab offers them, as 10A.
          const whenOffered = ["10A", "9B", "14A", "20I"];
          for (const form of ["9A", "13A", ...whenOffered]) {
            const button = page.locator(`[data-testid="fill-from-case"][data-form="small-claims/${form}"] [data-testid="fill-from-case-button"]:visible`).first();
            if (!(await button.waitFor({ state: "visible", timeout: form === "9A" ? 90_000 : 10_000 }).then(() => true, () => false))) { if (!whenOffered.includes(form) || (form === "10A" && story.ownClaimAgainst)) failed.push(`no "Fill in Form ${form} from my case" on the Forms tab`); continue; }
            await button.click();
            const opened = page.locator(`[data-testid="forms-tab-filled"][data-form="small-claims/${form}"]:visible`).first();
            if (!(await opened.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false))) { failed.push(`Form ${form} did not open`); continue; }
            // (B4) Every box is named in the form's words: no label is the PDF's code ("form1[0].page1[0]…").
            const labels = (await opened.locator('[data-testid="form-box"] > span:first-child').allInnerTexts().catch((): string[] => [])).map(flat);
            const code = labels.filter((label) => /\[\d+\]|form1\b|#subform/.test(label));
            shown.push(`${form} labels: ${labels.length} boxes, ${code.length} by code`);
            checks.mark("(B4) every form she files names its boxes in the form's words");
            if (!labels.length) failed.push(`Form ${form} shows no box labels`);
            if (code.length) failed.push(`Form ${form} names ${code.length} box(es) by code: ${code.slice(0, 2).join(" / ")}`);
            // Each box by the label the person reads (B4), never the PDF's own field name, which 9B, 14A and 20I keep as a field
            // path (live run 49718782110: their court office read "nothing" by name). 9A and 13A must have both boxes; a form
            // offered when it applies is checked only where its PDF has the box (20I, the Financial Information Form, has neither).
            const rows = await opened.locator('[data-testid="form-box"]').evaluateAll((items) => items.map((item) => ({ label: (item.querySelector("span")?.textContent ?? "").replace(/\s+/g, " ").trim(), text: (item.textContent ?? "").replace(/\s+/g, " ").trim() })));
            const must = !whenOffered.includes(form);
            const boxes = rows.filter((row) => /^claim number/i.test(row.label)).map((row) => row.text);
            shown.push(`${form}: ${boxes.join(" / ") || "no claim-number box"}`);
            checks.mark("(B2) the claim number on every form she files");
            if ((must && !boxes.length) || !boxes.every((box) => box.includes(paper.number))) failed.push(`Form ${form}'s claim-number boxes do not all show ${paper.number} (${boxes.join(" / ") || "none"})`);
            // (B1) The court office she gave on page 1, on every form she files (Form 9A's box is "Small Claims Court").
            if (story.courtOffice) {
              const offices = rows.filter((row) => /^(name of )?small claims court:?$|name of small claims court location:?$/i.test(row.label)).map((row) => row.text);
              shown.push(`${form} court office: ${offices.join(" / ") || "no court-office box"}`);
              checks.mark("(B1) the court office she gave on every form she files");
              if ((must && !offices.length) || offices.some((office) => !office.includes(story.courtOffice as string) || /not held/i.test(office))) failed.push(`Form ${form}'s court office boxes show "${offices.join(" / ") || "nothing"}", not ${story.courtOffice}`);
            }
            // (B5) Her business name in Form 9A's "Defendant also known as".
            // (B6) Form 10A: Stoneline's phone and email in the defendant-by-defendant's-claim boxes.
            if (form === "10A" && story.ownClaimAgainst) {
              const box = async (name: string) => flat(await opened.locator(`[data-testid="form-box"][data-box="${name}"]`).first().innerText({ timeout: 5_000 }).catch(() => ""));
              const [phone, email] = [await box("Phone Number - Defendant"), await box("Email address - Defendant")];
              seen["10A Stoneline phone and email"] = `${phone || "nothing"} / ${email || "nothing"}`;
              checks.mark("(B6) Form 10A's phone and email for her own claim's party");
              if (!phone.includes(story.ownClaimAgainst.phone)) failed.push(`Form 10A's "Phone Number - Defendant" shows "${phone || "nothing"}", not ${story.ownClaimAgainst.phone}`);
              if (!email.includes(story.ownClaimAgainst.email)) failed.push(`Form 10A's "Email address - Defendant" shows "${email || "nothing"}", not ${story.ownClaimAgainst.email}`);
            }
            if (form === "9A" && story.businessName) {
              const aka = flat(await opened.locator('[data-testid="form-box"][data-box="Defendant also known as"]').first().innerText({ timeout: 5_000 }).catch(() => ""));
              seen["9A Defendant also known as"] = aka || "nothing";
              checks.mark("(B5) Form 9A's \"Defendant also known as\"");
              if (!aka.includes(story.businessName)) failed.push(`Form 9A's "Defendant also known as" shows "${aka || "nothing"}", not ${story.businessName}`);
            }
            // (B3) Form 9A: why she disagrees is her answer, and no box holds the question she asked in her story.
            if (form === "9A" && story.disagree) {
              const disagreeBox = opened.locator('[data-testid="form-box"][data-box="Reasons for disagreeing with all or part of the claim"]').first();
              const disagree = flat(await disagreeBox.innerText({ timeout: 5_000 }).catch(() => ""));
              seen["9A why she disagrees"] = disagree || "nothing";
              checks.mark("(9A) Form 9A's reasons for disagreeing");
              if (!disagree.includes(story.disagree) || (await disagreeBox.getAttribute("data-state").catch(() => null)) !== "filled") failed.push(`Form 9A's "Reasons for disagreeing" box does not show her answer (${disagree || "nothing"})`);
              if (/What do I do now\?/.test(await opened.innerText().catch(() => ""))) failed.push("Form 9A shows the question from her story, \"What do I do now?\"");
            }
          }
          seen["Claim number on the forms"] = shown.join(" | ");
          // (C1, round of 18 Dec 2026: "When Form 10A's labels are clean, remove its "Needs review" banner") Wherever 10A is
          // offered, here on the Forms tab and on the Overview's own claim card, it is offered with no "Needs review" note.
          if (story.ownClaimAgainst) {
            const noteOn = async (where: string) => {
              const offered = await page.locator('[data-testid="fill-from-case"][data-form="small-claims/10A"]:visible').first().waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false);
              const notes = await page.locator('[data-testid="form-needs-review"][data-form="10A"]:visible').count().catch(() => 0);
              seen[`10A needs review, ${where}`] = !offered ? "10A not offered" : notes ? "shown" : "none";
              if (!offered) failed.push(`Form 10A is not offered on the ${where}, so its note could not be checked`);
              else if (notes) failed.push(`Form 10A still shows a "Needs review" note on the ${where}`);
            };
            checks.mark("(C1) Form 10A shows no \"Needs review\" note");
            await noteOn("Forms tab");
            await page.goto(`/cases/${caseId}`);
            await passNotice(page);
            await noteOn("Overview");
          }
          await page.screenshot({ path: `${outDir}/evidence-${story.id}-claim-number-forms.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        }
      }
      // (B8) The Forms tab's "Missing information" is the forms' real blanks: for each form it covers (data-forms), exactly what
      // that form, opened from the same tab, says is missing; never the old "nothing flagged" line.
      {
        await page.goto(`/cases/${caseId}/forms`);
        await passNotice(page);
        const panel = page.locator('[data-testid="forms-missing"]').first();
        const drawn = await panel.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
        if (/No missing form information/i.test(await page.locator("body").innerText().catch(() => ""))) failed.push('the Forms tab still says "No missing form information is currently flagged"');
        const covered = drawn ? ((await panel.getAttribute("data-forms").catch(() => "")) ?? "").split(" ").filter(Boolean) : [];
        checks.mark("(B8) Missing information is the forms' real blanks");
        if (!covered.length) failed.push("the Forms tab draws no Missing information for the step's forms");
        const said: string[] = [];
        for (const form of covered) {
          const listed = await page.locator(`[data-testid="forms-missing-box"][data-form="${form}"]`).evaluateAll((rows) => rows.map((row) => row.getAttribute("data-what") ?? ""));
          const button = page.locator(`[data-testid="fill-from-case"][data-form="small-claims/${form}"] [data-testid="fill-from-case-button"]:visible`).first();
          if (!(await button.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false))) { failed.push(`Missing information covers Form ${form}, but the tab offers no filled Form ${form}`); continue; }
          await button.click();
          const opened = page.locator(`[data-testid="forms-tab-filled"][data-form="small-claims/${form}"]:visible`).first();
          if (!(await opened.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false))) { failed.push(`Form ${form} did not open`); continue; }
          const boxes = [...new Set(await opened.locator('[data-testid="form-box"][data-state="missing"]').evaluateAll((rows) => rows.map((row) => row.getAttribute("data-what") ?? "")))];
          said.push(`${form}: list [${listed.join("; ") || "none"}], form [${boxes.join("; ") || "none"}]`);
          if (JSON.stringify([...listed].sort()) !== JSON.stringify([...boxes].sort())) failed.push(`Missing information for Form ${form} (${listed.join("; ") || "none"}) is not what the filled form says is missing (${boxes.join("; ") || "none"})`);
          await button.click();
        }
        seen["Forms tab missing information"] = said.join(" | ") || (drawn ? "covers no form" : "not drawn");
        await page.screenshot({ path: `${outDir}/evidence-${story.id}-forms-missing.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      }

      // (G2, round of 15 Dec 2026: "Amounts show as '$9,800' everywhere (they showed '9800' after saving)") A read document's
      // suggested amount, confirmed with the panel's own Confirm as a person does, shows as dollars in its details and in its
      // Edit box. T1 only, and last, so the extra document changes nothing read above. The invoice says "$9800" (no comma):
      // "$9,800" on screen is the site's formatting, not the document's words.
      if (story.id === "T1") {
        const invoice = { name: "invoice-transmission.pdf", line: "Invoice No. 42 for the transmission repair. Amount due: $9800" };
        await page.goto(`/cases/${caseId}/documents`);
        await passNotice(page);
        const upload = page.getByTestId("evidence-upload");
        await upload.waitFor({ state: "visible", timeout: 90_000 });
        await upload.locator('input[type="file"]').first().setInputFiles([{ name: invoice.name, mimeType: "application/pdf", buffer: await pdfWith(invoice.line) }]);
        const uploaded = upload.locator("li", { hasText: invoice.name });
        await waited(expect(uploaded).toBeVisible({ timeout: 120_000 }), `the invoice never showed in the upload list`);
        await waited(expect(uploaded).not.toContainText("uploading", { timeout: 120_000 }), `the invoice never finished uploading`);
        await recordServer("after the invoice upload", caseId, [invoice.name]);
        // The suggestion is offered once the document is read: the tab is opened again until it is.
        const panel = page.locator('aside[aria-label^="Details for"]');
        let offered = false;
        for (let tries = 0; tries < 8 && !offered; tries++) {
          await page.goto(`/cases/${caseId}/documents`);
          await passNotice(page);
          await page.locator("tr", { hasText: invoice.name }).first().click({ timeout: 30_000 }).catch(() => {});
          offered = await panel.getByTestId("suggested-amount").waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false);
          if (!offered) await page.waitForTimeout(10_000);
        }
        if (!offered) {
          const record = await recordServer("the invoice's amount was never suggested", caseId, [invoice.name]);
          const doc = record.find((each) => each.name === invoice.name);
          failed.push(`(G2) the read invoice's amount was never suggested on the Documents tab (server: upload ${doc?.uploaded ? "finished" : "NOT finished"}, read state ${doc?.readState ?? "-"}${doc?.notice ? `, ${doc.notice}` : ""})`);
          checks.cannot(failed, "(G3) after Confirm, no Confirm left and the details stay on screen", "the invoice's amount was never suggested, so there was nothing to confirm");
        } else {
          checks.mark("(G2) the read invoice's amount, \"$9,800\" everywhere");
          checks.mark("(G3) after Confirm, no Confirm left and the details stay on screen");
          await panel.getByRole("button", { name: "Confirm", exact: true }).click();
          const amountShown = panel.locator("dt", { hasText: /^amount$/i }).locator("xpath=following-sibling::dd[1]");
          await waited(expect(amountShown).not.toHaveText(/None recorded/, { timeout: 30_000 }), `after Confirm, the invoice's amount still read "None recorded"`);
          // (G3, round of 15 Dec 2026: "After saving, 'Confirm' disappears and the page stays where it was (it jumped to
          // the footer)") Once the amount is confirmed and the list reloaded, no Confirm is left for it, and the details the
          // person acted in are still on screen.
          await page.waitForTimeout(1_500);
          const confirmsLeft = await panel.getByTestId("document-confirm").count();
          const where = await page.evaluate(() => {
            const aside = document.querySelector('aside[aria-label^="Details for"]')?.getBoundingClientRect();
            const footer = document.querySelector("footer")?.getBoundingClientRect();
            return {
              panelInView: Boolean(aside && aside.bottom > 0 && aside.top < window.innerHeight),
              footerInView: Boolean(footer && footer.top < window.innerHeight && footer.bottom > 0),
            };
          });
          seen["(G3) After Confirm"] = `Confirm buttons left ${confirmsLeft}; details on screen ${where.panelInView}; footer on screen ${where.footerInView}`;
          if (confirmsLeft) failed.push(`(G3) ${confirmsLeft} Confirm button(s) still shown after the amount was confirmed`);
          if (!where.panelInView) failed.push("(G3) after Confirm the document's details are not on screen");
          const shown = (await amountShown.innerText().catch(() => "")).trim();
          await panel.getByRole("button", { name: "Edit", exact: true }).click().catch(() => {});
          const inBox = await page.getByTestId("document-amount").inputValue({ timeout: 10_000 }).catch(() => "");
          seen["(G2) The invoice's amount after Confirm"] = `details "${shown}", Edit box "${inBox}"`;
          await page.screenshot({ path: `${outDir}/evidence-${story.id}-amount.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
          if (shown !== "$9,800") failed.push(`(G2) the invoice's details show the amount as "${shown}", not "$9,800"`);
          if (inBox !== "$9,800") failed.push(`(G2) the invoice's Edit box opens with "${inBox}", not "$9,800"`);
          await page.getByRole("button", { name: "Cancel", exact: true }).click().catch(() => {});
        }
      }

      // (G1, round of 15 Dec 2026, first half: "suggest the type from the document's own title ... for several amounts, offer
      // each to pick") A read demand letter is suggested as a Letter, names the other party, and offers its two amounts as
      // choices; the one picked is saved by Confirm and shows as dollars. T1 only, after G2, so nothing read above changes.
      if (story.id === "T1") {
        const letter = { name: "demand-letter-g1.pdf", line: "Demand letter. To: TEST Jordan Pell. I paid $4,350 for the transmission and $150 for towing." };
        await page.goto(`/cases/${caseId}/documents`);
        await passNotice(page);
        const upload = page.getByTestId("evidence-upload");
        await upload.waitFor({ state: "visible", timeout: 90_000 });
        await upload.locator('input[type="file"]').first().setInputFiles([{ name: letter.name, mimeType: "application/pdf", buffer: await pdfWith(letter.line) }]);
        const uploaded = upload.locator("li", { hasText: letter.name });
        await waited(expect(uploaded).not.toContainText("uploading", { timeout: 120_000 }), `the demand letter never finished uploading`);
        await recordServer("after the demand letter upload", caseId, [letter.name]);
        const panel = page.locator('aside[aria-label^="Details for"]');
        let offered = false;
        for (let tries = 0; tries < 8 && !offered; tries++) {
          await page.goto(`/cases/${caseId}/documents`);
          await passNotice(page);
          await page.locator("tr", { hasText: letter.name }).first().click({ timeout: 30_000 }).catch(() => {});
          offered = await panel.getByTestId("suggested-type").waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false);
          if (!offered) await page.waitForTimeout(10_000);
        }
        if (!offered) {
          const record = await recordServer("the demand letter's type was never suggested", caseId, [letter.name]);
          const doc = record.find((each) => each.name === letter.name);
          failed.push(`(G1) the read demand letter's type was never suggested on the Documents tab (server: upload ${doc?.uploaded ? "finished" : "NOT finished"}, read state ${doc?.readState ?? "-"}${doc?.notice ? `, ${doc.notice}` : ""})`);
          checks.cannot(failed, "(G1) the picked amount is saved", "the demand letter was never read, so there was no amount to pick");
          checks.cannot(failed, "(D6) Confirm is hidden once the picked amount is saved", "the demand letter was never read, so there was no amount to pick");
        } else {
          checks.mark("(G1) the read demand letter's type, people and amounts");
          const typeShown = (await panel.getByTestId("suggested-type").innerText().catch(() => "")).trim();
          const peopleShown = (await panel.getByTestId("suggested-people").innerText({ timeout: 5_000 }).catch(() => "")).trim();
          const options = panel.getByTestId("suggested-amount-option");
          const choices = (await options.allInnerTexts().catch(() => [] as string[])).map((text) => text.trim());
          seen["(G1) Demand letter suggested"] = `type "${typeShown}"; people "${peopleShown || "none"}"; amounts to pick [${choices.join(", ")}]`;
          if (!/Letter/.test(typeShown)) failed.push(`(G1) the demand letter is suggested as "${typeShown}", not a Letter`);
          if (!/Jordan Pell/.test(peopleShown)) failed.push(`(G1) the demand letter's people do not include the other party (shows "${peopleShown}")`);
          if (choices.length !== 2) {
            failed.push(`(G1) the demand letter offers ${choices.length} amounts to pick, not its two`);
            const why = "the demand letter did not offer its two amounts, so none was picked";
            checks.cannot(failed, "(G1) the picked amount is saved", why);
            checks.cannot(failed, "(D6) Confirm is hidden once the picked amount is saved", why);
          } else {
            checks.mark("(G1) the picked amount is saved");
            checks.mark("(D6) Confirm is hidden once the picked amount is saved");
            await options.filter({ hasText: "$4,350" }).first().click();
            await panel.getByTestId("document-confirm").click({ timeout: 10_000 }).catch(() => {});
            const amountShown = panel.locator("dt", { hasText: /^amount$/i }).locator("xpath=following-sibling::dd[1]");
            await waited(expect(amountShown).toHaveText("$4,350", { timeout: 30_000 }), `after Confirm, the amount never read "$4,350"`);
            const shown = (await amountShown.innerText().catch(() => "")).trim();
            seen["(G1) The picked amount after Confirm"] = `details "${shown}"`;
            if (shown !== "$4,350") failed.push(`(G1) after picking $4,350 and Confirm, the details show "${shown}"`);
            // (D6, owner's round of 18 Dec 2026) "Confirm" disappears after confirming, a picked amount too (T1's A4 and A5).
            await page.waitForTimeout(1_500);
            const confirmsAfterPick = await panel.getByTestId("document-confirm").count();
            seen["(D6) Confirm after a picked amount is saved"] = `${confirmsAfterPick} Confirm button(s) left`;
            if (confirmsAfterPick > 0) failed.push(`(D6) after the picked amount was saved, Confirm still shows (${confirmsAfterPick})`);
          }
          await page.screenshot({ path: `${outDir}/evidence-${story.id}-g1-letter.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
        }
      }

      // (G5, round of 15 Dec 2026: "the attached document shows on the saved entry") A contact with the other side added with
      // the one form on the Timeline (BIG TEST 1, item 4: the log's own form is deleted), one uploaded document picked from its
      // list as a person does; the Communication log's entry, and the Case file's log section, name that document. Last, so
      // the entry changes nothing read above.
      {
        await page.goto(`/cases/${caseId}/timeline`);
        await passNotice(page);
        await page.getByRole("button", { name: "Add something that happened", exact: true }).first().click({ timeout: 30_000 }).catch(() => {});
        const summary = `TEST: they wrote about ${story.docs[0].name}.`;
        await page.getByTestId("event-contact").check().catch(() => {});
        await page.getByTestId("event-contact-received").check().catch(() => {});
        await page.getByTestId("event-contact-method-email").check().catch(() => {});
        await page.getByTestId("event-date").fill("2026-09-21").catch(() => {});
        await page.getByTestId("event-description").fill(summary).catch(() => {});
        // The document list is read when the form opens.
        const offered = await page.getByTestId("event-document").locator("option").nth(1).waitFor({ state: "attached", timeout: 30_000 }).then(() => true, () => false);
        const choices = !offered ? [] : await page.getByTestId("event-document").locator("option").evaluateAll((options) => (options as HTMLOptionElement[]).filter((option) => option.value).map((option) => ({ value: option.value, name: (option.textContent ?? "").trim() }))).catch(() => [] as { value: string; name: string }[]);
        const attached = choices.find((choice) => choice.name.includes(story.docs[0].name)) ?? choices[0] ?? null;
        if (!attached) {
          failed.push("(G5) the Timeline's document list offers none of the uploaded documents");
          const why = "the Timeline offered no document to attach";
          checks.cannot(failed, "(G5) the saved log entry names its document", why);
          checks.cannot(failed, "(G5) the Case file's log entry names its document", why);
          checks.cannot(failed, "(D5) the log entry names its document by exhibit and label", why);
        } else {
          checks.mark("(G5) the saved log entry names its document");
          await page.getByTestId("event-document").selectOption(attached.value).catch(() => {});
          await page.getByTestId("event-save").first().click({ timeout: 30_000 }).catch(() => {});
          const listed = await page.locator('[data-testid="recorded-event"][data-contact="true"]').filter({ hasText: summary }).first().waitFor({ timeout: 30_000 }).then(() => true, () => false);
          if (!listed) failed.push("(G5) the contact saved on the Timeline's one form is not listed on the Timeline");
          await page.goto(`/cases/${caseId}/documents`);
          await page.getByRole("button", { name: "Communication log", exact: true }).click({ timeout: 30_000 }).catch(() => {});
          const entry = page.getByTestId("communication-entry").filter({ hasText: summary }).first();
          const saved = await entry.waitFor({ timeout: 30_000 }).then(() => true, () => false);
          const onEntry = saved ? (await entry.getByTestId("communication-entry-document").innerText({ timeout: 10_000 }).catch(() => "")).trim() : "";
          await page.screenshot({ path: `${outDir}/evidence-${story.id}-log-document.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
          await page.goto(`/cases/${caseId}/case-file`);
          const caseFileStep = page.getByTestId("case-file-communication").filter({ hasText: summary }).first();
          const onCaseFile = (await caseFileStep.getByTestId("communication-entry-document").innerText({ timeout: 30_000 }).catch(() => "")).trim();
          seen["(G5) Log entry's document"] = `picked "${attached.name}"; saved entry "${onEntry || (saved ? "none shown" : "entry not saved")}"; Case file "${onCaseFile || "none shown"}"`;
          if (!saved) failed.push("(G5) the log entry with a document was not saved");
          else if (!onEntry.includes(attached.name)) failed.push(`(G5) the saved log entry does not name its document "${attached.name}" (shows "${onEntry}")`);
          if (!saved) {
            checks.cannot(failed, "(G5) the Case file's log entry names its document", "the log entry was not saved");
            checks.cannot(failed, "(D5) the log entry names its document by exhibit and label", "the log entry was not saved");
          } else {
            checks.mark("(G5) the Case file's log entry names its document");
            checks.mark("(D5) the log entry names its document by exhibit and label");
          }
          if (saved && !onCaseFile.includes(attached.name)) failed.push(`(G5) the Case file's log entry does not name its document "${attached.name}" (shows "${onCaseFile}")`);
          // (D5, owner's round of 18 Dec 2026) By exhibit and label ("Exhibit 3: Emails with Grace"), never the file name.
          if (saved && (!/Exhibit \S+: \S/.test(onEntry) || /\.pdf\b/i.test(onEntry))) failed.push(`(D5) the log entry names its document "${onEntry}", not by exhibit and label`);
        }
      }

      // (G4, round of 15 Dec 2026: "Exhibit number ... can be set in each document's own details") The first document's
      // number is changed in its own details panel, as a person does (the control's number list, the tick, Confirm); its
      // details and the list's Exhibit column then show the new number. Last, so the move changes nothing read above.
      {
        const target = story.docs[0];
        await page.goto(`/cases/${caseId}/documents`);
        await passNotice(page);
        const panel = await openDetails(page, target);
        const before = await exhibitNumberShown(panel);
        await panel.getByTestId("exhibit-numbering-suggest").click({ timeout: 30_000 }).catch(() => {});
        const pick = panel.getByTestId("exhibit-numbering-number");
        if (!(await pick.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false))) {
          failed.push("(G4) the document's details offer no exhibit number to set");
          checks.cannot(failed, "(D4) the exhibit number offered is its place in date order", "the document's details offer no exhibit number");
          checks.mark("(G4) the exhibit number set in the document's own details");
        } else {
          checks.mark("(D4) the exhibit number offered is its place in date order");
          checks.mark("(G4) the exhibit number set in the document's own details");
          const numbers = await pick.locator("option").evaluateAll((options) => (options as HTMLOptionElement[]).map((option) => option.value));
          const current = await pick.inputValue();
          // (D4, owner's round of 18 Dec 2026) The number offered is the document's place in date order among the case's dated
          // documents (T2 got upload order), read from the database the page reads.
          const { data: dated } = await admin.from("workspace_documents").select("original_name,user_date,uploaded_at").eq("case_id", caseId).is("deleted_at", null).not("user_date", "is", null);
          const byDate = [...(dated ?? [])].sort((a, b) => String(a.user_date).localeCompare(String(b.user_date)) || String(a.uploaded_at).localeCompare(String(b.uploaded_at)));
          const datePlace = String(byDate.findIndex((row) => row.original_name === target.name) + 1);
          seen["(D4) Number offered in date order"] = `${target.name}: offered ${current}, its place by date ${datePlace} of ${byDate.length}`;
          if (current !== datePlace) failed.push(`(D4) ${target.name}'s details offer Exhibit ${current}, not ${datePlace} (its place in date order)`);
          const chosen = numbers.find((value) => value !== current) ?? current;
          await pick.selectOption(chosen);
          const others = (await panel.getByTestId("exhibit-numbering-others").innerText({ timeout: 5_000 }).catch(() => "")).replace(/\s+/g, " ").trim();
          const acknowledge = panel.getByTestId("exhibit-numbering-acknowledge");
          if (await acknowledge.isVisible().catch(() => false)) await acknowledge.check().catch(() => acknowledge.click());
          await panel.getByTestId("exhibit-numbering-confirm").click({ timeout: 30_000 }).catch(() => failed.push("(G4) could not confirm the number in the document's details"));
          await waited(panel.getByTestId("exhibit-numbering-saved").waitFor({ state: "visible", timeout: 30_000 }), `(G4) the number in the document's details was never shown as saved`);
          await waited(expect(panel.getByTestId("document-exhibit-number")).toContainText(chosen, { timeout: 30_000 }), `(G4) the document's details never showed the chosen number`);
          const after = await exhibitNumberShown(panel);
          const inList = (await page.locator("tr", { hasText: target.name }).first().locator("th").first().innerText().catch(() => "")).trim();
          seen["(G4) Exhibit number set in its details"] = `${target.name}: was "${before || "none"}", picked ${chosen} of ${numbers.length}; details "${after}", list "${inList}"; also changes: ${others || "none"}`;
          await page.screenshot({ path: `${outDir}/evidence-${story.id}-exhibit-in-details.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
          if (chosen === current) failed.push("(G4) the details offered only the number it already has");
          if (after !== chosen) failed.push(`(G4) after Confirm the details show "${after}", not ${chosen}`);
          if (inList !== chosen) failed.push(`(G4) the list's Exhibit column shows "${inList}", not ${chosen}`);
        }
      }

      // (G4, second half: "evidence links can be set in each document's own details") The last document, in its own details,
      // is linked to a checklist item it is not yet linked to, with the panel's own ticks and Save; the details then say it
      // shows that item. Last, so the link changes nothing read above. Only a case with a checklist offers items to link: the
      // checklist is the chosen kind's (DocumentLinks in CaseWorkspace.tsx shows nothing without one), and T1's case has no
      // kind chosen, so there it is recorded, not required (batch live run 50321091758).
      // A case with no kind is on evidenceChecks.ts's "does not apply" list for this check (T1).
      if (!story.kind) seen["(G4) Links set in its details"] = "no kind chosen on this case, so no checklist items to link (does not apply: evidenceChecks.ts)";
      else {
        checks.mark("(G4 links) a checklist item linked in the document's own details");
        const target = story.docs[story.docs.length - 1];
        await page.goto(`/cases/${caseId}/documents`);
        await passNotice(page);
        const panel = await openDetails(page, target);
        const open = panel.getByTestId("document-links-open");
        if (!(await open.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false))) failed.push(`(G4 links) the details of "${target.label}" offer no checklist items to link${(await panel.isVisible().catch(() => false)) ? "" : " (its details did not open)"}`);
        else {
          await open.click();
          const options = panel.getByTestId("document-links-option");
          const count = await options.count();
          let picked = "";
          for (let index = 0; index < count && !picked; index++) {
            const option = options.nth(index);
            if (await option.isChecked()) continue;
            await option.check();
            picked = ((await option.locator("xpath=following-sibling::span[1]").innerText().catch(() => "")) || "").trim();
          }
          if (!picked) failed.push("(G4 links) every checklist item was already linked to this document");
          else {
            await panel.getByTestId("document-links-save").click({ timeout: 30_000 }).catch(() => failed.push("(G4 links) could not press Save"));
            await waited(expect(panel.getByTestId("document-links-shown")).toContainText(picked, { timeout: 30_000 }), `(G4 links) the document's details never showed the linked item`);
            const shown = (await panel.getByTestId("document-links-shown").innerText().catch(() => "")).replace(/\s+/g, " ").trim();
            const said = (await panel.getByTestId("document-links-failed").innerText({ timeout: 1_000 }).catch(() => "")).trim();
            seen["(G4) Links set in its details"] = `${target.name}: picked "${picked}" of ${count}; details "${shown}"${said ? `; said "${said}"` : ""}`;
            await page.screenshot({ path: `${outDir}/evidence-${story.id}-links-in-details.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
            if (!shown.includes(picked)) failed.push(`(G4 links) after Save the details do not say the document shows "${picked}" (shows "${shown}")`);
          }
        }
      }
      // The end of the story: a check that applies and never ran is a failure, and those left out by design are listed.
      const where = Object.keys(seen).at(-1) ?? "none";
      const { doesNotApply } = checks.finish(failed, `the last thing recorded was "${where}"`);
      seen["Does not apply to this story"] = doesNotApply.map((row) => `${row.row.trim()} (${row.why})`).join(" / ") || "none";
    } finally {
      if (serverLog.length) {
        fs.writeFileSync(`${outDir}/server-documents-${story.id}.md`, `# The server's side of every document uploaded, story ${story.id}\n\n${serverRecordTable(serverLog)}`);
        fs.writeFileSync(`${outDir}/server-documents-${story.id}.json`, JSON.stringify(serverLog, null, 2));
        seen["Server record"] = `server-documents-${story.id}.md (${serverLog.length} moments)`;
      }
      const row = Object.entries(seen).map(([key, value]) => `${key}: ${value}`).join("; ").replace(/\|/g, "/");
      // Every value seen, whole: the row below keeps its first 3,500 characters only, and the later checks' values (the reading
      // states among them) were cut from it in branch run 50440689212.
      fs.writeFileSync(`${outDir}/evidence-${story.id}-seen.md`, `# Everything the evidence run saw, story ${story.id}\n\n${Object.entries(seen).map(([key, value]) => `- **${key}**: ${value}`).join("\n")}\n`);
      fs.writeFileSync(`${outDir}/evidence-${story.id}.md`, `| small-claims, ${story.id} (${story.side}), ${story.docs.length} PDFs uploaded on the Documents tab | Check my case file, ${story.draft} draft, Case file [review](evidence-${story.id}-review.jpg) [draft](evidence-${story.id}-draft.jpg) [case file](evidence-${story.id}-case-file.jpg) | ${row.slice(0, 3500)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
      await deleteHarnessUser(userId).catch(() => {});
    }
    expect(failed, "every feature reads the one evidence record").toEqual([]);
  });
}
