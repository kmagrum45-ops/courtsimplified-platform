/**
 * A PAGE THAT OFFERS VALUES FROM A DOCUMENT NEVER SITS SILENT WHILE IT IS READ, OR AFTER IT FAILS (site owner, 18 Dec 2026).
 *
 * What it checks:
 *   1. readStatus.ts readingStateOf, the one decision: every stored status is waiting, reading, read or could not read
 *      (pending and none: waiting; running: reading; done and needs-details: read; failed: could not read; skipped:
 *      waiting when the browser's reader has still to try it, could not read otherwise).
 *   2. The words are the owner's own, in one place (flowCopy.ts DOCUMENT_READING), and no other file under app/ or src/
 *      writes either sentence: every page draws them through app/_components/DocumentReadingNote.tsx.
 *   3. Page 1's court-paper offers (CourtPaperSuggestions.tsx) and the Documents tab's details panel (CaseWorkspace.tsx)
 *      draw DocumentReadingNote; page 1 asks for the read of a document still waiting (readUpload) and asks again while
 *      one is read (READING_POLL), so the offer appears without a reload; the Documents tab asks again too.
 *   4. The organisation route's court-paper answer says which documents are still being read and whether one could not be
 *      read, from readingStateOf.
 * What failure it exists to catch: page 1 showing nothing under the claim-number question while T2's uploaded claim was
 * unread (evidence live run 50429292941), or a page wording the reading states itself.
 */
import fs from "node:fs";
import path from "node:path";
import { DOCUMENT_READING } from "../../src/lib/case-system/copy/flowCopy";
import { NEEDS_OCR_REASON, READING_POLL, readingStateOf, stillReading } from "../../src/lib/case-workspace/readStatus";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? `\n     ${detail}` : ""}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(file, "utf8");

// 1. The one decision.
const cases: [string | null | undefined, string | null, string][] = [
  [undefined, null, "waiting"], [null, null, "waiting"], ["pending", null, "waiting"], ["running", null, "reading"],
  ["done", null, "read"], ["needs-details", null, "read"], ["failed", "The site could not read it.", "could-not-read"],
  ["skipped", NEEDS_OCR_REASON, "waiting"], ["skipped", "Some other reason.", "could-not-read"],
];
for (const [status, notice, want] of cases) check(`1. ${String(status)}${notice === NEEDS_OCR_REASON ? " (waiting for the browser's reader)" : ""} is ${want}`, readingStateOf(status, notice) === want, `got ${readingStateOf(status, notice)}`);
check("1. only waiting and reading are still being read", stillReading("waiting") && stillReading("reading") && !stillReading("read") && !stillReading("could-not-read"));
check("1. a page asks again every few seconds, for a few minutes", READING_POLL.everyMs > 0 && READING_POLL.everyMs <= 10_000 && READING_POLL.forMs >= 60_000);

// 2. The owner's words, in one place.
check("2. the reading note is the owner's sentence", DOCUMENT_READING.reading === "Still reading your uploaded document. You can type the answer yourself if you have it.");
check("2. the could-not-read note is the owner's sentence", DOCUMENT_READING.couldNotRead === "We couldn't read this from your document. Please type it in.");
const files: string[] = [];
const walk = (dir: string) => { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) { if (entry.name !== "node_modules") walk(full); } else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full); } };
walk("app");
walk("src");
const copies = files.filter((file) => !file.endsWith(path.join("copy", "flowCopy.ts"))).filter((file) => { const text = read(file); return text.includes("Still reading your uploaded document") || text.includes("couldn't read this from your document"); });
check("2. no other file writes either sentence", copies.length === 0, copies.join(", "));

// 3. The pages draw the one note, and page 1 asks for the read and asks again.
const pageOne = read("app/builder/_flow/CourtPaperSuggestions.tsx");
const documentsTab = read("app/cases/_components/CaseWorkspace.tsx");
check("3. page 1's court-paper offers draw DocumentReadingNote", /<DocumentReadingNote\b/.test(pageOne));
check("3. page 1 asks for the read of a document still waiting", /readUpload\(/.test(pageOne));
check("3. page 1 asks again while a document is read (no reload)", /setTimeout\(.*READING_POLL\.everyMs\)/.test(pageOne) && /READING_POLL\.forMs/.test(pageOne));
check("3. page 1 never says \"still reading\" for ever: when it stops asking, it says it could not read", /else setGaveUp\(true\)/.test(pageOne) && /reading\.length && !gaveUp \? "reading"/.test(pageOne));
check("3. the Documents tab's details panel draws DocumentReadingNote", /<DocumentReadingNote\b/.test(documentsTab));
check("3. the Documents tab asks again while a document is read", /setTimeout\(.*load\("documents"\).*READING_POLL\.everyMs\)/.test(documentsTab));

// 4. The route's answer.
const route = read("app/api/workspace/organisation/route.ts");
check("4. the court-paper answer names the documents still being read, from readingStateOf", /reading: states\.filter\(\(each\) => stillReading\(each\.state\)\)/.test(route) && /readingStateOf\(row\.extraction_status, row\.extraction_notice\)/.test(route));
check("4. and whether one could not be read", /couldNotRead: states\.some\(\(each\) => each\.state === "could-not-read"\)/.test(route));

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nA page that offers values from a document says it is still reading, or could not read, never nothing.");
