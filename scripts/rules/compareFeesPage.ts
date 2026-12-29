/**
 * THE SMALL CLAIMS FEES PAGE AGAINST THE ONE FEE LIST (site owner, 2 Dec 2026, monthly change watch: "Fees can change
 * without the regulation's text changing (O. Reg. 332/16 s. 4 adjusts them by the Consumer Price Index from January 1,
 * 2027 ...). Add the Ontario Small Claims fees page to the sources the change watch reads, compare every dollar amount on it
 * with the one fee list, and report any difference as a change.").
 *
 * The page (ontario.ca "Small claims court fees", corpus id ontario-fees-small-claims) is a table: a label, a tab, an
 * amount. Each Small Claims fee of the one fee owner (courtFees.ts), as of a day, is matched to the page row whose label's words
 * are all in the fee's own regulation quote ("On the filing of a claim by an infrequent claimant, $108." matches the row
 * "Filing of a claim by an infrequent claimant  $108"); the two amounts are compared.
 *
 *   changed     the page's amount differs from the fee list's: a CHANGE, reported (the fee list is then checked against the
 *               regulation and updated through a PR, with the owner's approval);
 *   not found   no page row matches the fee: reported, so the match is looked at by a person;
 *   page only   a page amount no fee of the list uses (sheriff and copy fees the site does not show): listed, not a change.
 *
 * States no law and changes nothing: it writes fees-compare.md and prints "FEES CHANGED" when any amount differs.
 *
 * Run: node --import tsx scripts/rules/compareFeesPage.ts [--fetch]   (default: the saved copy in docs/sources/corpus/)
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { FEE_ITEMS, feesOn, type Fee } from "../../src/lib/content-library/courtFees";
import { extract } from "./extractText";
import { refuseCanliiContent } from "../../src/lib/canlii/canliiCore";

export const FEES_PAGE_URL = "https://www.ontario.ca/page/fees-small-claims-court";
export const FEES_PAGE_SAVED = "docs/sources/corpus/ontario-fees-small-claims.txt";

export type PageRow = { label: string; amount: number };
export type FeeComparison = { fee: string; listAmount: number; pageAmount: number | null; pageLabel: string | null; status: "same" | "changed" | "not found" };

/** A word's stem, so the page's "Issuing ... renewing" matches the regulation's "issue ... renewal". */
const stem = (word: string) => word.replace(/(?:ing|al|e|s)$/, "");
const words = (text: string) => text.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter((word) => word.length > 2 && !["the", "and", "for", "of"].includes(word)).map(stem);

/** The page's table rows: a label, a tab, then "$<amount>" (the first dollar amount after the tab). */
export function pageRows(text: string): PageRow[] {
  return text.split(/\r?\n/).flatMap((line) => {
    const match = /^\s*(.+?)\t\s*\$\s?(\d[\d,]*(?:\.\d{1,2})?)/.exec(line);
    return match ? [{ label: match[1].trim(), amount: Number(match[2].replace(/,/g, "")) }] : [];
  });
}

/** The fees as of a day (YYYY-MM-DD; default today in Ontario): the page is compared with the fees of the day it was read. */
export function feesAsOfDay(day?: string): Fee[] {
  return feesOn(FEE_ITEMS.map((item) => item.id), day);
}

/**
 * The page rows whose words are not all in the regulation's quote: the page adds "whether or not successful" (s. 2 (2)) to
 * each bailiff attempt and "unless the item below applies" to the witness's day. Named here, the whole row, so the match
 * stays exact.
 */
const PAGE_ROW_FOR: Readonly<Record<string, string>> = {
  "sc-bailiff-delivery": "For each attempt, whether or not successful, to enforce a writ of delivery",
  "sc-bailiff-seizure-no-sale": "For each attempt, whether or not successful, to enforce a writ of seizure and sale of personal property, where no sale is necessary",
  "sc-bailiff-seizure-sale": "For each attempt, whether or not successful, to enforce a writ of seizure and sale of personal property, where a sale is necessary",
  "sc-witness": "For attendance in court, unless the item below applies",
};

/** Each Small Claims fee of the list against the page's row for it. */
export function compareFees(text: string, fees: readonly Fee[] = feesAsOfDay()): { compared: FeeComparison[]; pageOnly: PageRow[] } {
  const rows = pageRows(text);
  const used = new Set<PageRow>();
  const compared = fees.filter((fee) => fee.court === "small-claims" && /^oreg-(332-16|409-26)-/.test(fee.cite.sourceId)).map((fee): FeeComparison => {
    const quote = new Set(words(fee.cite.quote));
    // The row whose every word is in the quote, the longest such row (the most specific label).
    const named = PAGE_ROW_FOR[fee.id];
    const row = named ? rows.find((each) => each.label === named) : rows.filter((each) => words(each.label).length > 0 && words(each.label).every((word) => quote.has(word))).sort((a, b) => words(b.label).length - words(a.label).length)[0];
    if (!row) return { fee: fee.id, listAmount: fee.amount, pageAmount: null, pageLabel: null, status: "not found" };
    used.add(row);
    return { fee: fee.id, listAmount: fee.amount, pageAmount: row.amount, pageLabel: row.label, status: row.amount === fee.amount ? "same" : "changed" };
  });
  return { compared, pageOnly: rows.filter((row) => !used.has(row)) };
}

export function reportOf(result: ReturnType<typeof compareFees>, from: string): string {
  const changed = result.compared.filter((row) => row.status === "changed");
  return [
    "# Small Claims fees page against the fee list", "",
    `Page: ${FEES_PAGE_URL} (${from}). ${changed.length ? `**FEES CHANGED: ${changed.length}.**` : "No fee in the list differs from the page."}`, "",
    "| Fee (FEE_LIST id) | Fee list | Page | Page row | Status |", "|---|---|---|---|---|",
    ...result.compared.map((row) => `| ${row.fee} | $${row.listAmount} | ${row.pageAmount === null ? "-" : `$${row.pageAmount}`} | ${row.pageLabel ?? "-"} | ${row.status === "changed" ? "**CHANGED**" : row.status} |`),
    "", `Page amounts no fee of the list uses (not shown on the site; not a change): ${result.pageOnly.length}.`,
  ].join("\n") + "\n";
}

async function main() {
  const fetchIt = process.argv.includes("--fetch");
  let text: string;
  let from: string;
  if (fetchIt) {
    // CanLII content is never fetched (CanLII Terms s. 5.1; test:canlii).
    refuseCanliiContent(FEES_PAGE_URL);
    const response = await fetch(FEES_PAGE_URL, { headers: { "User-Agent": "CourtSimplified-rules-corpus (change watch)" } });
    if (!response.ok) { console.log(`UNREACHABLE: HTTP ${response.status}`); process.exitCode = 2; return; }
    text = extract("html", Buffer.from(await response.arrayBuffer()));
    from = `fetched ${new Date().toISOString().slice(0, 10)}`;
  } else {
    text = fs.readFileSync(FEES_PAGE_SAVED, "utf8");
    from = `saved copy ${FEES_PAGE_SAVED}`;
  }
  const result = compareFees(text);
  const report = reportOf(result, from);
  fs.writeFileSync(path.join(process.cwd(), "fees-compare.md"), report);
  console.log(report);
  const changed = result.compared.filter((row) => row.status === "changed").length;
  console.log(changed ? `FEES CHANGED: ${changed}` : "No fee changed.");
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) void main();
