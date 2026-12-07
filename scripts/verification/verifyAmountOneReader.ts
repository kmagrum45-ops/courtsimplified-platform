/**
 * DOLLAR FIGURES HAVE ONE READER, AND NO NEW COPY OF IT (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-amount-one-reader.md).
 *
 * What it checks:
 *  1. The reader (format/dollarFigures.ts): dollarFiguresIn reads every "$" figure once, in order ("$5,000 and $450" is two figures, never
 *     5,000,450); "bare" reads numbers with no "$" ("85000" is 85,000, never 850); "units" reads k, thousand and million; a date's "2026" is
 *     not money without "bare"; amountNumber reads a plain amount strictly, words around ONE figure as that figure, and two figures as unclear.
 *  2. Every function that read dollar figures its own way now answers as the reader does, on the same texts (extractDollarAmounts,
 *     statedDollarFigures, statedDollarAmounts, the analysis's money amounts).
 *  3. THE GUARD: a file in app/ or src/ that writes a dollar-figure pattern of its own (a regex with "$" then digits, or a strip of "$" and
 *     "," from a number) must be the reader or be DECLARED below with why. A new file fails as a new copy; a declared file that stopped
 *     fails as stale; the places table's OWN-WAY count may only shrink. Prints "OWN-WAY PLACES: N of M" counted from the places list.
 *
 * Failure it exists to catch: five readers of dollar figures that disagree (what counts as a figure; "k"; bare numbers), one joining the digits
 * of "$5,000 and $450" into 5,000,450, so one claim could be over the Small Claims limit on one page and under it on another.
 *
 * Run: npm run test:amount-one-reader
 */
import fs from "node:fs";
import path from "node:path";
import { amountNumber, dollarFiguresIn, figureValue } from "../../src/lib/case-system/format/dollarFigures";
import { extractDollarAmounts } from "../../src/lib/case-system/utils";
import { statedDollarFigures } from "../../src/lib/case-system/intelligence/amountConsistency";
import { statedDollarAmounts } from "../../src/lib/case-system/intelligence/courtPathClassifier";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(file, "utf8");
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// 1. The reader.
check("two figures in one sentence are two figures", same(dollarFiguresIn("Paid $5,000 and then $450.").map((figure) => figure.value), [5000, 450]));
check("cents are kept", same(dollarFiguresIn("$1,850.50 back").map((figure) => figure.value), [1850.5]));
check("a date's year is not money without a $", same(dollarFiguresIn("by June 15, 2026").map((figure) => figure.value), []));
check("bare numbers: 85000 is 85,000, never 850", same(dollarFiguresIn("about 85000 in all", { bare: true }).map((figure) => figure.value), [85000]));
check("k, thousand and million are read only when units are on", same(dollarFiguresIn("$12k and $2 million", { units: true }).map((figure) => figure.value), [12000, 2000000]) && same(dollarFiguresIn("$12k").map((figure) => figure.value), [12]));
check("figureValue: digits with commas and a unit", figureValue("1,200") === 1200 && figureValue("5", "k") === 5000 && figureValue("2", "Million") === 2000000);
check("amountNumber: a plain amount", amountNumber("$12,500") === 12500 && amountNumber("12500.00") === 12500 && amountNumber("$2,800.") === 2800);
check("amountNumber: words around one figure give that figure", amountNumber("about $10,000 plus costs") === 10000);
check("amountNumber: two figures, or none, are unclear (never 5,000,450)", amountNumber("$5,000 and $450") === null && amountNumber("a lot") === null && amountNumber("") === null);

// 2. Every old reader answers as the reader does.
const TEXTS = ["I paid $5,000 and $450, and want $85,000 back by June 15, 2026.", "They owe me $12k, about 3 thousand more.", "$1,200.50 plus $300", "no money here", "claim for 85000 dollars"];
check("extractDollarAmounts reads through the reader (bare)", TEXTS.every((text) => same(extractDollarAmounts(text), dollarFiguresIn(text, { bare: true }).map((figure) => figure.value))));
check("statedDollarFigures reads through the reader", TEXTS.every((text) => same(statedDollarFigures(text), dollarFiguresIn(text).map((figure) => figure.value))));
check("statedDollarAmounts reads through the reader (units)", TEXTS.every((text) => same(statedDollarAmounts(text), dollarFiguresIn(text, { units: true }).map((figure) => figure.value))));
check("\"$5,000 and $450\" is never one number", !extractDollarAmounts("$5,000 and $450").includes(5000450) && !statedDollarFigures("$5,000 and $450").includes(5000450));

// 3. THE GUARD: who still writes a dollar-figure pattern of their own.
const ROOT = ".";
const filesIn = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? filesIn(full) : /\.(ts|tsx)$/.test(entry.name) ? [full.replace(/\\/g, "/")] : [];
});
const siteFiles = ["app", "src"].flatMap(filesIn);
const OWNER = "src/lib/case-system/format/dollarFigures.ts";
// A regex literal that reads "$" then digits, or a strip of "$" and "," out of a number.
const OWN_FIGURE = /\\\$\\s\??\(?\\?d|\\\$\??\\s\?\(\\d|replace\(\/\[\$,|replace\(\/\[\^\\d\.\]|replace\(\/\[\^0-9\.\]/;
const DECLARED: Record<string, string> = {
  "src/lib/case-system/claimAmount.ts": "the one reader of figures WITH their role (own, against, owed, paid, fee): moneyMentions classifies each figure; it also reads bare numbers and k",
  "app/builder/_components/storyAnswers.ts": "QUOTED_AMOUNT and the quote search find the sentence of a quote or estimate (text work; the figure itself comes from the reader)",
  "src/lib/case-system/caseFile/readingStated.ts": "AMOUNT checks that the figure the reading gave is written in its quote (a check on the reading, not a parse of the claim)",
  "src/lib/case-system/caseFile/storyOffers.ts": "AMOUNT_IN reads a figure with its label from the reading's lines to offer it (offer reader)",
  "src/lib/case-system/flow/storyStated.ts": "sentenceOfAmounts and the figure-in-sentence match find the sentence holding a figure (text work)",
  "src/lib/case-system/intelligence/fixedRegimes.ts": "CLAIMED_AMOUNT reads a figure in its claim-words context for the court rule (the value is figureValue; the context is the rule's)",
  "src/lib/case-system/caseFile/caseFile.ts": "MONEY_IN_WORDS finds the figures in a sentence of the person's words to put the held amount in their place (text work; each figure is parsed by parseRecordedAmount)",
  "src/lib/case-system/caseFile/storyFacts.ts": "the story's labelled figures for OTHER facts (what was paid for something, lost wages, a rate): role readers, never the claim's amount",
  "src/lib/case-system/caseFile/storyReader.ts": "MONEY_WRITTEN and PAID find the sentence the person wrote their own claim or payment in (an offer with its quote)",
  "src/lib/case-system/forms/applicabilitySuggestions.ts": "a presence test that the story writes a $ figure (no figure is read)",
  "src/lib/case-system/forms/maps/form9A.ts": "NONE_ACCEPTED recognises a \"none / nothing / zero\" answer to what the person accepts they owe (words, not a figure)",
  "src/lib/case-system/intake/statedProposals.ts": "finds the sentence a stated figure sits in (text work)",
  "src/lib/case-system/understanding/understandCase.ts": "HOLDS_AMOUNT is a presence test that a text writes a $ figure (no figure is read)",
};
const own = siteFiles.filter((file) => file !== OWNER && OWN_FIGURE.test(read(file)));
const fresh = own.filter((file) => !(file in DECLARED));
check("no file outside the reader and the declared list writes a dollar-figure pattern of its own (a new copy fails)", fresh.length === 0, fresh.join(", "));
const stale = Object.keys(DECLARED).filter((file) => !fs.existsSync(file) || !OWN_FIGURE.test(read(file)));
check("every declared file still does (a declared file that stopped is removed, never left)", stale.length === 0, stale.join(", "));

// The places table, counted.
const placesPath = "docs/status/places/fix-amount-one-reader.md";
const rows = [...read(placesPath).matchAll(/^\| (\d+) \| ([^|]+?) \| /gm)].map((match) => match[2].trim());
const ownWay = rows.filter((state) => state === "OWN-WAY").length;
const OWN_WAY_CEILING = 0; // shrink-only
console.log(`OWN-WAY PLACES: ${ownWay} of ${rows.length} (R6 reasons for a reviewer to accept: ${rows.filter((state) => state.startsWith("R6")).length})`);
check(`the own-way count may only shrink (ceiling ${OWN_WAY_CEILING})`, ownWay <= OWN_WAY_CEILING, `the table holds ${ownWay}`);

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll one-reader checks passed.");
process.exit(failures ? 1 : 0);
