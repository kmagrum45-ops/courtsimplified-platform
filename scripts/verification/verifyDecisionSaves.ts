/**
 * A DECISION'S DATE IN SOURCES IS THE DAY ITS TEXT WAS SAVED FROM THE COURT'S OWN SITE, OR NO DATE (site owner, 3 Dec
 * 2026, #645 item 3: "Never show a quoting-line date as if it were the download date").
 *
 * WHAT IT CATCHES:
 *   - decisionSaves.generated.json drifting from docs/sources/README.md (a decision saved and recorded, never shown, or
 *     a date shown that the README does not record): run npm run docs:decision-saves;
 *   - a date in the table for a text not retrieved from a court's own site (canlii.org);
 *   - Sources giving a decision the quoting line's checked date, or any date the table does not hold;
 *   - a decision with no recorded court-site date shown with a date;
 *   - a saved decision text holding U+FFFD where the court's quotes and dashes were (a page read in the wrong encoding).
 *
 * Run: npm run test:decision-saves
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { COURT_SITE, courtSiteSaves, decisionSavesIn, decisionSavedOn } from "../../src/lib/content-library/decisionSaves";
import SAVED from "../../src/lib/content-library/decisionSaves.generated.json";
import { sourcesOf } from "../../src/lib/case-system/results/scResults";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const readme = readFileSync(path.join(ROOT, "docs", "sources", "README.md"), "utf8");
const saves = decisionSavesIn(readme);
const table = courtSiteSaves(saves);

check("1. the table the pages read is the README's (npm run docs:decision-saves)", JSON.stringify(table) === JSON.stringify(SAVED));
check("1. the README records decisions saved from a court's own site", Object.keys(table).length >= 20, String(Object.keys(table).length));
const notCourt = saves.filter((save) => !COURT_SITE.test(save.from)).map((save) => save.citation).filter((citation) => !saves.some((other) => other.citation === citation && COURT_SITE.test(other.from)));
check("2. a text retrieved elsewhere (canlii.org) has no date in the table", notCourt.every((citation) => !(citation in table)), notCourt.filter((citation) => citation in table).join(", "));
check("2. the court-site pattern takes the courts' sites and not canlii", COURT_SITE.test("https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1/index.do") && COURT_SITE.test("https://coadecisions.ontariocourts.ca/coa/coa/en/1/1/document.do") && COURT_SITE.test("decisions.scc-csc.ca (id=12612)") && !COURT_SITE.test("canlii.org") && !COURT_SITE.test("https://www.canlii.org/en/"));

// 3. Sources: a decision takes the table's date or none, never the quoting line's own checked date.
const LINE_DATE = "2099-01-01";
const line = (citation: string) => ({ key: citation, name: "A line", text: `As the court said in Synthetic v. Example, ${citation}, para. 3.`, sourceUrl: null, verifiedAt: LINE_DATE });
const recorded = Object.keys(table)[0];
const [fromCourt] = sourcesOf([line(recorded)]);
check("3. a decision saved from the court's site shows that day", fromCourt?.savedOn === table[recorded] && fromCourt?.verifiedAt !== LINE_DATE, JSON.stringify(fromCourt));
const unrecorded = notCourt[0] ?? "2008 SCC 27";
const [elsewhere] = sourcesOf([line(unrecorded)]);
check("3. a decision with no court-site date shows no date at all", Boolean(elsewhere) && !elsewhere.savedOn && !elsewhere.verifiedAt, JSON.stringify(elsewhere));
check("3. decisionSavedOn reads the same table", decisionSavedOn(recorded) === table[recorded] && decisionSavedOn("1900 SCC 1") === null);

// 4. A saved decision's text holds the court's own characters. Pages read in the wrong encoding put U+FFFD where every
// quote, apostrophe and dash was (TMS Lighting, Merrifield, Pecore; re-saved 1 Jan 2027, owner's item 7), and a quote
// checked on such text, or shown from it, is not the court's words.
const DECISIONS = path.join(ROOT, "docs", "sources", "decisions");
const broken = readdirSync(DECISIONS)
  .filter((name) => name.endsWith(".txt"))
  .filter((name) => readFileSync(path.join(DECISIONS, name), "utf8").includes("�"));
check("4. no saved decision's text holds the replacement character (U+FFFD)", broken.length === 0, broken.join(", "));

console.log(failures ? `\n${failures} check(s) FAILED.` : "\nA decision's date is the day its text was saved from the court's own site: every check passed.");
process.exitCode = failures ? 1 : 0;
