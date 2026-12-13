/**
 * A READ DOCUMENT'S SUGGESTIONS ARE ITS OWN WORDS, OFFERED TO CONFIRM (round of 10 Dec 2026, Part 2.2: "On reading: type,
 * date or date range, people, amounts and description become suggestions to confirm").
 *
 * What it checks, as properties of documentSuggestions.ts suggestFromText and its one caller:
 *  1. Type only where the document names itself; a court notice is a court notice, not a court form; a message thread
 *     with no title is a message thread.
 *  2. A date that could be read two ways is never suggested (the list asks it); a thread suggests the range from its
 *     first day to its last; any other document one day.
 *  3. People: only names the case already holds; a name in the text the case does not hold is never suggested.
 *  4. Amount: one dollar amount is suggested; several are listed and none is chosen.
 *  5. No text, no suggestion.
 *  6. The reader runs no model and calls nothing (no AI client, no fetch): a document's names never reach OpenAI (#558).
 *  7. The Documents route offers a suggestion only for a detail not set yet (wantsSuggestions / suggestionFor), and the
 *     panel saves one only through the person's Confirm or Edit (onSave, the documents PATCH); nothing writes a
 *     suggestion on its own (CLAUDE.md s. 4).
 *
 * Failure it exists to catch: a suggestion saved without the person's Confirm, a name or a date the document does not
 * support, or a document's text sent to a model to make suggestions.
 *
 * COSTS NOTHING: pure functions and file reads.
 *
 * Run: npm run test:document-suggestions
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { suggestFromText as suggestWith } from "../../src/lib/case-workspace/documentSuggestions";
import { findDates } from "../../src/lib/case-system/dates";

// As the Documents route calls it: with the dates findDates reads from the same text.
const suggestFromText = (text: string | null, known: { names: string[] } = { names: [] }) => suggestWith(text, { ...known, dates: text ? findDates(text) : [] });

const ROOT = path.resolve(import.meta.dirname, "..", "..");
let failures = 0;
const check = (ok: boolean, what: string, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${what}${!ok && detail ? `\n      ${detail}` : ""}`);
};

// 1. Type, by the document's own name.
const bill = suggestFromText("BILL OF SALE\nSold by Jordan Pell on August 15, 2026 for $4,500.00.", { names: ["Jordan Pell"] });
check(bill?.type?.id === "bill-of-sale" && bill.type.words === "BILL OF SALE", "a bill of sale is suggested as one, with the words it says", JSON.stringify(bill?.type));
const notice = suggestFromText("Small Claims Court\nNOTICE OF SETTLEMENT CONFERENCE\nForm 13A\nJanuary 14, 2027 at 1:30 p.m.");
check(notice?.type?.id === "court-notice", "a notice of settlement conference is a notice from the court, not a court form", JSON.stringify(notice?.type));
const plain = suggestFromText("We talked about the fence again today and nothing changed.");
check(plain?.type === null, "a text that names no type suggests none", JSON.stringify(plain?.type));
const thread = suggestFromText("Jordan 10:15 a.m. August 10, 2026\nIs it still available?\nMe 10:20 a.m. Yes\nJordan 3:02 p.m. September 10, 2026\nThe light is on");
check(thread?.type?.id === "email-or-text-message", "a message thread with no title is a message thread", JSON.stringify(thread?.type));

// 2. Dates.
check(thread?.date?.start === "2026-08-10" && thread.date.end === "2026-09-10", "a thread suggests the range from its first day to its last", JSON.stringify(thread?.date));
check(bill?.date?.start === "2026-08-15" && bill.date.end === null, "any other document suggests one day", JSON.stringify(bill?.date));
const twoWays = suggestFromText("Invoice dated 03/04/2026");
check(twoWays?.date === null, "a date that could be read two ways is never suggested", JSON.stringify(twoWays?.date));

// 3. People: only names the case holds.
check(JSON.stringify(bill?.people) === JSON.stringify(["Jordan Pell"]), "a name the case holds, found in the text, is suggested", JSON.stringify(bill?.people));
const stranger = suggestFromText("BILL OF SALE\nSold by Avery Quinn to Sam Ortiz.", { names: ["Jordan Pell"] });
check(stranger?.people.length === 0, "a name the case does not hold is never suggested", JSON.stringify(stranger?.people));

// 4. Amounts.
check(bill?.amount?.value === 4500, "one dollar amount is suggested", JSON.stringify(bill?.amount));
const several = suggestFromText("Invoice\nLabour $120.00\nParts $35.50");
check(several?.amount === null && several.amountsSeen.length === 2, "several amounts are listed and none is chosen", JSON.stringify(several));

// 5. Nothing to read.
check(suggestFromText("") === null && suggestFromText(null) === null, "no text, no suggestion");

// 6. No model, no network.
const reader = readFileSync(path.join(ROOT, "src/lib/case-workspace/documentSuggestions.ts"), "utf8");
check(!/openai|aiClient|fetch\(|callModel|responses\.create/i.test(reader.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "the suggestion reader runs no model and calls nothing");

// 7. The route offers, the person saves.
const route = readFileSync(path.join(ROOT, "app/api/workspace/organisation/route.ts"), "utf8");
check(/suggestFromText\(/.test(route) && /wantsSuggestions\(/.test(route) && /suggestionFor\(/.test(route), "the Documents route offers suggestions through suggestFromText, for documents with a detail not set");
check(!/\.update\(/.test(route), "the Documents route writes nothing (a suggestion is never saved on its own)");
const panel = readFileSync(path.join(ROOT, "app/cases/_components/CaseWorkspace.tsx"), "utf8");
const writesSuggestion = [...panel.matchAll(/suggest(?:ed|ion)\??\.(?:type|date|people|amount|description)/g)].length > 0;
check(writesSuggestion && /<SuggestionBox suggestion=\{document\.suggestion\}/.test(panel), "the panel shows the suggestions in their own box");
check(!/useEffect\([^)]*onSave/.test(panel), "no effect saves a suggestion: only Confirm and Edit call onSave");

console.log(failures ? `\n${failures} failed` : "\nAll passed");
if (failures) process.exitCode = 1;
