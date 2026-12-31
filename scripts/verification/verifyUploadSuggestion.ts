/**
 * AN UPLOAD IS OFFERED FOR THE EVIDENCE ITEM IT MAY BE; ONLY THE PERSON'S PRESS LINKS IT (site owner, decision 2 of 29 Dec 2026:
 * "Suggest a checklist item per upload from its type and words; the person confirms with one press; nothing is marked 'I have
 * this' automatically"; places list docs/status/places/fix-upload-link-suggestion.md; owner module
 * src/lib/case-system/evidence/uploadSuggestion.ts, shown by app/cases/_components/CaseWorkspace.tsx on the Documents page).
 *
 * What it checks (no build, no browser, no model):
 *   1. the saved stories' own evidence items (M-1, S2, T4, S1): a photo goes to the photos item, an invoice named by its
 *      number to that invoice (S2's "Invoice 1041" is not "Invoice 1052"), an estimate to the estimate, a bank draft to the
 *      draft, an email with words of its own to the email they name;
 *   2. never a guess: two items that fit as well (two emails, a file with no words and no type) offer nothing;
 *   3. a document already linked, a court paper or a decision the person uploaded is offered nothing;
 *   4. an item that already has a document is not offered again, unless it names more than one ("Photos ...");
 *   5. the page: CaseWorkspace calls the save only from the "Use it" press (never on load), through POST /api/cases/facts
 *      `evidenceItems`; the Documents page passes the evidence items and the links it holds; the words are flowCopy's;
 *   6. a document is matched by its own label and file name, never the shown placeholder "Needs a name" (R79, 30 Dec 2026).
 *
 * What failure it catches: an upload linked to an evidence item without the person's press (CLAUDE.md s. 4), a suggestion
 * that guesses between two items, a court paper offered as evidence (#841), or a suggestion for a document already linked.
 */
import fs from "node:fs";
import { evidenceItemForUpload, uploadForMatchOf, type EvidenceItemForMatch } from "../../src/lib/case-system/evidence/uploadSuggestion";
import { NEEDS_A_NAME } from "../../src/lib/case-system/evidence/evidenceRecord";
import { evidenceItemKey } from "../../src/lib/case-system/evidence/evidenceItemLinks";
import { scResults } from "../../src/lib/case-system/results/scResults";
import { UPLOAD_SUGGESTION } from "../../src/lib/case-system/copy/flowCopy";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";

let failures = 0;
const check = (ok: boolean, what: string) => { console.log(`${ok ? "PASS" : "FAIL"}  ${what}`); if (!ok) failures += 1; };

const itemsOf = (id: string): EvidenceItemForMatch[] => {
  const story = savedStories().find((each) => each.id === id);
  if (!story) throw new Error(`no saved story ${id}`);
  return scResults(buildSavedCase(story, story.readings[0] ?? null).own).evidenceLinks;
};
const none = () => false;
const upload = (name: string, type: string | null, notes: string | null = null) => ({ id: "00000000-0000-4000-8000-000000000001", name, type, notes });
const offered = (items: EvidenceItemForMatch[], doc: ReturnType<typeof upload>, has: (item: string) => boolean = none, linked = false) => evidenceItemForUpload(doc, items, has, linked)?.item ?? null;
const startsWith = (got: string | null, start: string) => Boolean(got && got.startsWith(start));

// 1. The saved stories' own items.
const m1 = itemsOf("M-1");
const s2 = itemsOf("S2");
const t4 = itemsOf("T4");
const s1 = itemsOf("S1");
check(m1.length > 5 && s2.length > 3 && t4.length > 5 && s1.length > 3, "1. the saved stories M-1, S2, T4 and S1 have their evidence items");
check(startsWith(offered(m1, upload("IMG_0042.jpg", "photo-or-video")), "Photos of the damaged TV"), `1a. M-1: a photo goes to "Photos of the damaged TV and dresser" (got ${offered(m1, upload("IMG_0042.jpg", "photo-or-video"))})`);
check(startsWith(offered(m1, upload("Invoice 9182.pdf", "invoice-receipt")), "Invoice 9182"), `1b. M-1: "Invoice 9182.pdf" goes to the invoice, not the TV receipt (got ${offered(m1, upload("Invoice 9182.pdf", "invoice-receipt"))})`);
check(startsWith(offered(m1, upload("estimate E-4471.pdf", "estimate-quote")), "Written estimate E-4471"), `1c. M-1: the estimate goes to the written estimate, not the repair quote (got ${offered(m1, upload("estimate E-4471.pdf", "estimate-quote"))})`);
check(startsWith(offered(s2, upload("Invoice 1052.pdf", "invoice-receipt")), "Invoice 1052"), `1d. S2: "Invoice 1052.pdf" goes to invoice 1052, not 1041 (got ${offered(s2, upload("Invoice 1052.pdf", "invoice-receipt"))})`);
check(startsWith(offered(s1, upload("draft.pdf", "bank-or-transfer-record")), "Bank draft"), `1e. S1: a bank record goes to "Bank draft for the $9,000 deposit" (got ${offered(s1, upload("draft.pdf", "bank-or-transfer-record"))})`);
check(startsWith(offered(m1, upload("email.pdf", "email-or-text-message", "rejecting their settlement offer")), "September 22 email"), `1f. M-1: an email whose notes say "rejecting" goes to the September 22 email (got ${offered(m1, upload("email.pdf", "email-or-text-message", "rejecting their settlement offer"))})`);

// 2. Never a guess.
check(offered(m1, upload("email.pdf", "email-or-text-message")) === null, "2a. M-1: an email with no words of its own fits three emails as well: nothing offered");
check(offered(m1, upload("scan_001.pdf", null)) === null, "2b. a file with no type and no words of use: nothing offered");
check(offered(s2, upload("invoice.pdf", "invoice-receipt")) === null, "2c. S2: an invoice with no number fits both invoices as well: nothing offered");

// 3. Linked, a court paper, a decision.
check(offered(m1, upload("IMG_0042.jpg", "photo-or-video"), none, true) === null, "3a. a document already linked to an item: nothing offered");
for (const type of ["court-form", "court-notice", "court-order-endorsement", "proof-of-service", "court-decision"]) {
  check(offered(m1, upload("Invoice 9182 claim.pdf", type)) === null, `3b. a ${type} (even naming an invoice) is never offered as evidence`);
}

// 4. An item that already has a document.
const has = (item: string) => (taken: string) => evidenceItemKey(taken) === evidenceItemKey(item);
const invoice = m1.find((each) => each.item.startsWith("Invoice 9182"))!.item;
const photos = m1.find((each) => each.item.startsWith("Photos of"))!.item;
check(offered(m1, upload("Invoice 9182.pdf", "invoice-receipt"), has(invoice)) !== invoice, "4a. M-1: the invoice item that already has its document is not offered again");
check(offered(m1, upload("IMG_0043.jpg", "photo-or-video"), has(photos)) === photos, "4b. M-1: \"Photos of ...\" names more than one: a second photo is still offered for it");
// The registered mail or courier record (decision 2, part (b)): T4's delivery confirmation, not its demand letter.
const t4Delivery = offered(t4, upload("Canada Post delivery confirmation.pdf", "mail-or-courier-record"));
check(startsWith(t4Delivery, "Canada Post delivery confirmation"), `4c. T4: a delivery record goes to "Canada Post delivery confirmation ...", not the registered demand letter (got ${t4Delivery})`);

// 5. The page.
const workspace = fs.readFileSync("app/cases/_components/CaseWorkspace.tsx", "utf8");
const page = fs.readFileSync("app/cases/[id]/documents/page.tsx", "utf8");
const useCalls = workspace.match(/onUse\(document\.id/g) ?? [];
check(useCalls.length === 1 && /onClick=\{\(event\) => \{ event\.stopPropagation\(\); void onUse\(document\.id, suggestion\)/.test(workspace), "5a. CaseWorkspace links only from the \"Use it\" press (one call, in its onClick)");
check((workspace.match(/useSuggestion/g) ?? []).length === 2 && workspace.includes("onUse={useSuggestion}"), "5b. the save is only defined and handed to the rows as onUse: nothing calls it on load");
check(/fetch\("\/api\/cases\/facts"[^]*?evidenceItems: \[change\]/.test(workspace), "5c. the press saves through POST /api/cases/facts evidenceItems (the item's own upload button's change)");
check(/uploadLinks=\{\{ \.\.\.uploadLinks, onLinked:/.test(page) && /heldEvidenceItemLinks\(file\.evidenceItemLinks\)/.test(page), "5d. the Documents page passes the evidence items and the links the case file holds");
check(workspace.includes("UPLOAD_SUGGESTION.lead") && workspace.includes("UPLOAD_SUGGESTION.use") && UPLOAD_SUGGESTION.use.length > 0, "5e. the words are flowCopy's UPLOAD_SUGGESTION");

// 6. A document as the Documents page holds it (Lane B's regression of 30 Dec 2026, R79, production 53f99672c): no label
// of the person's own, so its shown name is the placeholder "Needs a name", no type yet, and the run's own M-1 file names.
// The suggestion reads the file name, never the placeholder: none of M-1's 8 uploads was offered an item on the live site.
{
  const asHeld = (originalName: string) => ({ id: "00000000-0000-4000-8000-000000000006", name: NEEDS_A_NAME, label: null, originalName, type: null, notes: null });
  const m1Offered = (originalName: string) => evidenceItemForUpload(uploadForMatchOf(asHeld(originalName)), m1, none, false)?.item ?? null;
  const files = ["01 Written estimate Aug 20 2026.pdf", "02 Final invoice Sep 12 2026.pdf", "03 Emails Sep 14 to Sep 22 2026.pdf", "04 Repair quote Sep 25 2026.pdf", "05 TV replacement receipt Oct 2 2026.pdf", "06 Demand letter and registered mail receipt Nov 2 2026.pdf", "07 Photo TV screen cracked Sep 13 2026.jpg", "08 Photo dresser leg and top Sep 13 2026.jpg"];
  check(files.every((file) => !(uploadForMatchOf(asHeld(file)).name ?? "").includes(NEEDS_A_NAME)), "6a. what a document is matched by never holds the shown placeholder \"Needs a name\"");
  check(startsWith(m1Offered(files[5]), "November 2 demand letter"), `6b. M-1: "06 Demand letter and registered mail receipt" with no name of its own goes to the demand letter (got ${m1Offered(files[5])})`);
  check(startsWith(m1Offered(files[0]), "Written estimate E-4471") && startsWith(m1Offered(files[3]), "September 25 dresser repair quote") && startsWith(m1Offered(files[4]), "Receipt for the same-model replacement TV") && startsWith(m1Offered(files[7]), "Photos of the damaged TV"), `6c. M-1: the estimate, the repair quote, the TV receipt and the dresser photos are offered by their file names (got ${[0, 3, 4, 7].map((at) => m1Offered(files[at])).join(" | ")})`);
  const labelled = evidenceItemForUpload(uploadForMatchOf({ ...asHeld("scan_0042.pdf"), label: "Demand letter, registered mail" }), m1, none, false)?.item ?? null;
  check(startsWith(labelled, "November 2 demand letter"), `6d. the person's own name for a document is read too ("scan_0042.pdf" named "Demand letter, registered mail"; got ${labelled})`);
  const calls = workspace.match(/evidenceItemForUpload\(/g) ?? [];
  check(calls.length === 1 && workspace.includes("evidenceItemForUpload(uploadForMatchOf(document), "), "6e. the Documents list matches each row through uploadForMatchOf, its one call");
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll upload-suggestion checks passed.");
process.exit(failures ? 1 : 0);
