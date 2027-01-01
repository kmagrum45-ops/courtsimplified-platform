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
 *  8. A saved amount shows as dollars ("$9,800", not "9800"; round of 15 Dec 2026, G2) in the details and the Edit box.
 *  9. (G3, round of 15 Dec 2026) Confirm is drawn only while a suggestion is offered, so it is gone once confirmed; every
 *     save that reloads a list names the block the person acted in, each block name is on an element, and the reload
 *     brings that element back into view (the page jumped to the footer after a save).
 * 10. (G1, round of 15 Dec 2026, first half) The type from the document's own title (an online classified ad, a demand letter,
 *     a court paper giving a claim number, emails named as such), the range a titled thread runs, both parties' names (the
 *     route passes the person's own with the other party's), and several amounts each offered to pick, Confirm saving the one
 *     picked.
 * 11. (R74, Lane B's regression of 30 Dec 2026) A picture is offered as a photo unless its own words name another type, even
 *     when a date was read from it; the Documents list shows each document's type, confirmed, or suggested and marked so.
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
import { SUGGESTION_SCAN_CHARS, SUGGESTION_WORDS, pictureWithNoWriting, shownTypeOf, suggestFromPicture, suggestFromText as suggestWith, withPictureType, suggestedNotes, suggestionsWanted } from "../../src/lib/case-workspace/documentSuggestions";
import { NEEDS_OCR_REASON, OCR_FAILED_NOTICE } from "../../src/lib/case-workspace/readStatus";
import { findDates } from "../../src/lib/case-system/dates";
import { amountNumber } from "../../src/lib/case-system/format/dollarFigures";
import { formatRecordedAmount } from "../../src/lib/case-system/format/recordedAmount";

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
// A delivery record (decision 2 of 29 Dec 2026, part (b)), and a demand letter that only says how it was sent.
const delivered = suggestFromText("Canada Post\nDelivery confirmation\nTracking number RN 123 456 789 CA\nDelivered September 4, 2026");
check(delivered?.type?.id === "mail-or-courier-record", "a Canada Post delivery confirmation is a registered mail or courier record", JSON.stringify(delivered?.type));
const sentRegistered = suggestFromText("DEMAND LETTER\nSent by registered mail, tracking number RN 123 456 789 CA.\nYou owe $7,150.");
check(sentRegistered?.type?.id === "letter-demand-letter", "a demand letter that names its tracking number is still a letter", JSON.stringify(sentRegistered?.type));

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
// Review of 13 Dec 2026: the same amount written two ways is one amount (the one reader of dollar figures).
const twice = suggestFromText("Invoice\nTotal: $4,500.00\nAmount due $4500.00");
check(twice?.amount?.value === 4500 && twice.amountsSeen.length === 1, "the same amount written two ways is one amount, and it is suggested", JSON.stringify(twice));

// 3b. A name as whole words only: a held "Lee" is not in "Fleet".
check(suggestFromText("Fleet invoice for the truck", { names: ["Lee"] })?.people.length === 0, "a held name inside another word is not suggested");
check(JSON.stringify(suggestFromText("Paid to Lee on the day.", { names: ["Lee"] })?.people) === JSON.stringify(["Lee"]), "a held name as its own word is suggested");

// 1b. "Defence" names the document only as its own title line.
check(suggestFromText("I wrote my defence to the judge about the fence.")?.type === null, "\"defence\" in a sentence is not a court form");
check(suggestFromText("ONTARIO\nSuperior Court of Justice\nDefence\nForm 9A")?.type?.id === "court-form", "\"Defence\" as a title line is a court form");

// 4b. Only the opening of a long text is read (a list request stays fast).
const long = `BILL OF SALE\n${"x ".repeat(SUGGESTION_SCAN_CHARS)}\nPaid $9,999.00 on March 3, 2026`;
const longRead = suggestFromText(long);
check(longRead?.type?.id === "bill-of-sale" && longRead.amountsSeen.length === 0, "words past the first SUGGESTION_SCAN_CHARS characters are not read", JSON.stringify(longRead?.amountsSeen));

// 8. Which documents get suggestions: read, and the person has saved no detail yet.
const untouched = { user_type: null, user_date: null, user_label: null, parties: [], amount: null, notes: null };
check(suggestionsWanted(untouched, true), "a read document the person has not saved any detail of gets suggestions");
check(!suggestionsWanted(untouched, false), "a document not read gets none");
for (const [detail, saved] of [["type", { user_type: "invoice-receipt" }], ["people", { parties: ["Jordan Pell"] }], ["amount", { amount: "4500" }], ["description", { notes: "Bill of sale" }]] as const) {
  check(!suggestionsWanted({ ...untouched, ...saved }, true), `once the person saved its ${detail}, a document offers nothing more (a cleared suggestion never comes back)`);
}
// Second review: the two-readings date question and a rename each save one detail on their own; the type, people,
// amount and description suggestions stay until the person confirms or edits them.
for (const [detail, saved] of [["date (the two-readings question)", { user_date: "2026-03-04" }], ["label (a rename)", { user_label: "Bill" }]] as const) {
  check(suggestionsWanted({ ...untouched, ...saved }, true), `a ${detail} saved on its own keeps the other suggestions`);
}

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
// No effect saves a suggestion: every onSave( call sits in a click or a form's submit, never in a useEffect body. Each
// useEffect body is read to its closing "}, [" (the earlier one-line pattern stopped at "() =>" and could never fail).
const effectBodies = [...panel.matchAll(/useEffect\(\s*\(\)\s*=>\s*\{([\s\S]*?)\n\s*\},\s*\[/g)].map((match) => match[1]);
check(effectBodies.length >= 3 && effectBodies.every((body) => !/onSave\(/.test(body)), "no effect saves a suggestion: only Confirm and Edit call onSave", `${effectBodies.length} effects read`);
// The edit form reads an amount with the one reader and refuses one it cannot read (never sends NaN as nothing).
check(/amountNumber\(draftAmount\)/.test(panel) && /setDraftError\(DETAIL_EDIT_WORDS\.amountNotRead\)/.test(panel) && !/(?<!amount)Number\(draftAmount/.test(panel), "an amount the edit form cannot read is said, not saved as nothing");
// A saved amount is written as every amount is ("$9,800", not "9800"; round of 15 Dec 2026, G2): the details and the Edit
// box go through formatRecordedAmount, and what the Edit box shows reads back to the same number.
check(/<dd>\{document\.amount \? formatRecordedAmount\(document\.amount\)/.test(panel) && /setDraftAmount\(document\?\.amount \? formatRecordedAmount\(document\.amount\)/.test(panel) && !/\{document\.amount \?\?/.test(panel), "a saved amount shows as dollars in the details and the Edit box (formatRecordedAmount)");
check(["9800", "9800.50", "$12,345"].every((raw) => amountNumber(formatRecordedAmount(raw)) === amountNumber(raw)), "an amount the Edit box shows reads back to the same number");
// The saved amount reaches the panel as the database returns workspace_documents.amount (numeric): a JSON number. Live
// run 50093718536 showed "" in the details and the Edit box when only text was formatted.
check(formatRecordedAmount(9800) === "$9,800" && formatRecordedAmount(9800.5) === "$9,800.50" && amountNumber(formatRecordedAmount(9800)) === 9800 && formatRecordedAmount(Number.NaN) === "", "a saved amount as the database returns it (a number) shows as dollars and reads back to the same number");
// An open Edit is not refilled by a list reload (the form kept closing and losing what was typed).
check(/if \(editingRef\.current && !another\) return;/.test(panel), "an open Edit keeps what the person typed when the list reloads");
// An Edit closes only when it saved: a refused save keeps what was typed and shows why (second review, 13 Dec 2026).
check(/\.then\(\(failed\) => \(failed \? setDraftError\(failed\) : setEditing\(false\)\)\)/.test(panel), "a refused Edit save keeps the form open with its words and says why");

// 9. After a save (G3, round of 15 Dec 2026: "After saving, 'Confirm' disappears and the page stays where it was (it jumped
// to the footer, also after a log save)").
// (D6, round of 18 Dec 2026) A picked amount keeps Confirm only until the document holds an amount (T1's A4 and A5).
check(/\{hasSuggestion\(document\.suggestion\) \|\| \(chosenAmount && document\.amount === null\) \? \(\s*<button\s+type="button"\s+data-testid="document-confirm"/.test(panel), "Confirm is drawn only while a suggestion is offered or a picked amount is not saved yet (gone once confirmed)");
const reloads = [...panel.matchAll(/\bload\("(documents|communications|exhibit-book)"(, [A-Za-z_]+)?\)/g)].map((match) => ({ view: match[1], block: match[2]?.slice(2) ?? null }));
const afterSave = reloads.filter((reload) => reload.view !== "documents" || reload.block);
// The Communication log has no save of its own since BIG TEST 1, item 4 (a contact is added on the Timeline): no reload.
check(/await load\("documents", keep\)/.test(panel) && !/onAdded=/.test(panel) && /onNumbered=\{\(\) => void load\("exhibit-book", EXHIBIT_BOOK_BLOCK\)\}/.test(panel) && /onConfirmDate=\{\(id, iso\) => void save\(id, \{[^}]*\}, documentRowBlock\(id\)\)\}/.test(panel), `every save that reloads a list names its block (${afterSave.length} reloads after a save)`);
const blocks = ["DOCUMENT_PANEL", "COMMUNICATION_LOG_BLOCK", "EXHIBIT_BOOK_BLOCK"].filter((name) => !new RegExp(`data-keep-in-view=\\{${name}\\}`).test(panel));
check(blocks.length === 0 && /data-keep-in-view=\{documentRowBlock\(document\.id\)\}/.test(panel), `every block a save names is on an element (missing: ${blocks.join(", ") || "none"})`);
check(/if \(keep\) setKeep\(\{ block: keep, at: Date\.now\(\) \}\)/.test(panel) && /querySelector<HTMLElement>\(`\[data-keep-in-view="\$\{keep\.block\}"\]`\)\?\.scrollIntoView\(/.test(panel), "the reload brings the saved block back into view once the lists are drawn");

// 10. G1, round of 15 Dec 2026 (first half), on the shapes of the owner's own test documents.
// The type from the document's own title.
const ad = suggestFromText("Online classified ad (copy saved August 9, 2026)\n2017 Honda Civic LX - $10,500 or best offer.");
check(ad?.type?.id === "advertisement", "an online classified ad is an advertisement (A2)", JSON.stringify(ad?.type));
const demand = suggestFromText("Demand letter (sent by email and registered mail,\nSeptember 20, 2026)\nTo: Jordan Pell. From: Alex Moreau.\nPlease pay me $4,500 by September 30, 2026, or I will start a claim in the Small Claims Court.");
check(demand?.type?.id === "letter-demand-letter", "a demand letter is a letter (A5), though it names the Small Claims Court", JSON.stringify(demand?.type));
const inSentence = suggestFromText("I sent him a letter about it and he never answered.");
check(inSentence?.type === null, "\"letter\" inside a sentence does not make the text a letter", JSON.stringify(inSentence?.type));

// The owner's Chrome test of 28 Dec 2026, item G: an email thread is messages, a repair quote is a quote.
const emailThread = suggestFromText("From: Priya\nTo: Rideau\nSubject: Damage and overcharge, invoice 9182\nSent: September 14, 2026\n\nFrom: Dana\nTo: Priya\nSubject: Re: Damage\nSent: September 21, 2026\nWe can offer $150.");
check(emailThread?.type?.id === "email-or-text-message", "a thread of emails is messages, though a message names an invoice", JSON.stringify(emailThread?.type));
const oneEmail = suggestFromText("From: Laura\nTo: Mike\nSubject: Demand letter\n\nDear Mike, I demand the return of my deposit.");
check(oneEmail?.type?.id === "letter-demand-letter", "one printed email that is a demand letter stays a letter", JSON.stringify(oneEmail?.type));
const quote = suggestFromText("TEST Glebe Furniture Repair\nRepair Quote\nSeptember 25, 2026\nDresser leg and top: $420.00");
check(quote?.type?.id === "estimate-quote", "a repair quote naming itself is an estimate or quote", JSON.stringify(quote?.type));
const contractSaysQuote = suggestFromText("SERVICE AGREEMENT\nThe price is as set out in the quote we discussed.");
check(contractSaysQuote?.type?.id === "contract-agreement", "\"the quote\" inside a contract's sentence does not make it a quote", JSON.stringify(contractSaysQuote?.type));
const courtInThread = suggestFromText("From: Court\nTo: Priya\nSubject: Notice of Settlement Conference\n\nFrom: Priya\nTo: Court\nSubject: Re");
check(courtInThread?.type?.id === "court-notice", "a court notice is a court notice even inside messages", JSON.stringify(courtInThread?.type));
const served = suggestFromText("Plaintiff's claim served on Dana Ruiz\nLondon Small Claims Court. Claim No. SC-26-0822. Issued November 6, 2026.\nAmount claimed: $12,000 plus interest and costs.");
check(served?.type?.id === "court-form" && served.type.words === "Claim No. SC-26-0822", "a court paper giving a claim number is a court form, read from its claim number, never a side's word (C1)", JSON.stringify(served?.type));
const defence = suggestFromText("Defence filed by Dana Ruiz\nLondon Small Claims Court. Claim No. SC-26-0822. Filed December 2, 2026, with proof of service.");
check(defence?.type?.id === "court-form", "a filed defence giving a claim number is a court form (C6)", JSON.stringify(defence?.type));
const conference = suggestFromText("Notice of Settlement Conference\nLondon Small Claims Court. Claim No. SC-26-0822.\nA settlement conference will be held on Tuesday, February 9, 2027, at 1:30 p.m.");
check(conference?.type?.id === "court-notice", "a court notice with a claim number is still a notice from the court (C7)", JSON.stringify(conference?.type));
const insurer = suggestFromText("Policy holder letter\nYour claim number is 88812-4. We will call you.");
check(insurer?.type?.id !== "court-form", "an insurer's claim number does not make a court form", JSON.stringify(insurer?.type));
// The date range across the days a titled message thread runs (C3).
const emails = suggestFromText("Emails between Grace Whitfield and Dana Ruiz\nJune 20, 2026 - Grace: Please skip the second gravel layer.\nJune 21, 2026 - Dana: I advise against it.\nJune 21, 2026 - Grace: Confirmed, skip it.");
check(emails?.type?.id === "email-or-text-message" && emails.date?.start === "2026-06-20" && emails.date.end === "2026-06-21", "emails named as such in the title suggest the range from their first day to their last (C3)", JSON.stringify({ type: emails?.type, date: emails?.date }));
// Both parties: the route passes the person's own name with the other party's.
const both = suggestFromText("Demand letter\nTo: Jordan Pell. From: Alex Moreau.", { names: ["Alex Moreau", "Jordan Pell"] });
check(both?.people.join("|") === "Alex Moreau|Jordan Pell", "both parties named in a document are suggested, the person's own name too", JSON.stringify(both?.people));
check(/const lines = ownPartyLines\(file\);/.test(route) && /\["you:name", "you:alsoKnownAs"\]\.map\(\(fact\) => lines\.find\(\(line\) => line\.fact === fact\)/.test(route) && /return \[\.\.\.own, \.\.\.otherPartyOf\(file\)\.names, /.test(route),"the Documents route matches the person's own name (ownPartyLines) and the other party's (otherPartyOf)");
// Several amounts: each a choice the person picks; Confirm saves the picked one through the one reader of amounts.
const fourAmounts = suggestFromText("Invoice 2026-0911\nReplace transmission: $3,849.56. HST: $500.44. Total: $4,350.00.\nTow: $150.00, paid.");
check(fourAmounts?.amount === null && fourAmounts.amountsSeen.length === 4, "several amounts: none chosen by the reader, all four offered (A4)", JSON.stringify(fourAmounts?.amountsSeen));
check(/suggestion\.amountsSeen\.map\(\(words\) => \(\s*<button[\s\S]*?data-testid="suggested-amount-option"[\s\S]*?aria-pressed=\{chosenAmount === words\}/.test(panel), "the panel offers each amount as a choice, showing which is picked");
check(/!suggested\?\.amount && chosenAmount && amountNumber\(chosenAmount\) !== null \? \{ amount: amountNumber\(chosenAmount\) \}/.test(panel), "Confirm saves the picked amount, read by the one reader of amounts, only where none is set");

// 11. D2, owner's round of 18 Dec 2026: "both parties' names whenever the text names them (C3, C4, C6 missed them); a type
// from the text (C3 → Email, C5 → Photo); the time in a notice (C7 1:30 p.m.); "proof of service" when the text says so
// (C6)". The texts are the owner's files as the site's PDF reader gives them (extractText.ts: a page's lines joined with
// spaces, the test banner first), shortened. The names are those a T2 case holds (route caseNamesFor).
const BANNER = "TEST DOCUMENT - FICTIONAL PEOPLE AND EVENTS - FOR TESTING COURTSIMPLIFIED ONLY - NOT A REAL COURT FILING ";
const T2_NAMES = ["TEST Dana Ruiz", "TEST Ruiz Landscaping", "TEST Grace Whitfield", "TEST Stoneline Concrete Ltd."];
const c3 = suggestFromText(`${BANNER}Emails between Grace Whitfield and Dana Ruiz June 20, 2026 - Grace: Please skip the second gravel layer. June 21, 2026 - Grace: Confirmed, skip it.`, { names: T2_NAMES });
check(c3?.type?.id === "email-or-text-message", "C3: emails named in a title after the banner, on one joined line, are emails", JSON.stringify(c3?.type));
check(c3?.people.join("|") === "TEST Dana Ruiz|TEST Grace Whitfield", "C3: a held person's name is found by its given and family name (\"Grace Whitfield\" for \"TEST Grace Whitfield\")", JSON.stringify(c3?.people));
const c4 = suggestFromText(`${BANNER}TEST Stoneline Concrete Ltd. - Invoice 7731 July 8, 2026. Customer: TEST Ruiz Landscaping. Site: 17 Oakridge Crescent, London.`, { names: T2_NAMES });
check(c4?.people.join("|") === "TEST Ruiz Landscaping|TEST Stoneline Concrete Ltd.", "C4: the business name and the party of the person's own claim are suggested", JSON.stringify(c4?.people));
const c5 = suggestFromText(`${BANNER}Photos taken by Dana Ruiz on October 2, 2026 (described) Photo 1: a crack running across the patio.`, { names: T2_NAMES });
check(c5?.type?.id === "photo-or-video" && c5.people.join("|") === "TEST Dana Ruiz", "C5: photos named as such are photos, and the person's name is found", JSON.stringify({ type: c5?.type, people: c5?.people }));
check(suggestFromText("Invoice 88. Repairs to the fence; photos of the damage attached.")?.type?.id === "invoice-receipt", "an invoice that mentions photos of the damage is still an invoice");
const c6 = suggestFromText(`${BANNER}Defence filed by Dana Ruiz London Small Claims Court. Claim No. TEST-SC-26-0822. Filed December 2, 2026, with proof of service. The base and pour were done by TEST Stoneline Concrete Ltd.`, { names: T2_NAMES });
check(c6?.people.join("|") === "TEST Dana Ruiz|TEST Stoneline Concrete Ltd." && c6.proofOfService === "with proof of service", "C6: the person's name, Stoneline and \"with proof of service\" are suggested", JSON.stringify({ people: c6?.people, proof: c6?.proofOfService }));
const c7 = suggestFromText(`${BANNER}Notice of Settlement Conference London Small Claims Court. Claim No. TEST-SC-26-0822. A settlement conference will be held on Tuesday, February 9, 2027, at 1:30 p.m. Received by the defendant on December 8, 2026.`, { names: T2_NAMES });
check(c7?.date?.start === "2027-02-09" && c7.time === "1:30 p.m." && c7.proofOfService === null, "C7: the notice's time beside its day is suggested (the one time reader)", JSON.stringify({ date: c7?.date, time: c7?.time }));
check(suggestFromText("Emails between Ana Bell and Bo Chan\nJune 20, 2026 at 9:15 a.m. Hi.\nJune 21, 2026 at 4:00 p.m. Hello.")?.time === null, "a range of days suggests no one time");
// A company's name is matched whole only: "Concrete Ltd." alone is not Stoneline.
check(suggestFromText("Quote from Acme Concrete Ltd.", { names: ["TEST Stoneline Concrete Ltd."] })?.people.length === 0, "a company's last two words never stand for the company");
// The description Confirm saves carries the time and proof of service, in the panel's own words (one composer).
check(suggestedNotes({ description: null, time: "1:30 p.m.", proofOfService: null }) === `${SUGGESTION_WORDS.time}: 1:30 p.m.` && suggestedNotes({ description: "Defence filed by Dana Ruiz", time: null, proofOfService: "with proof of service" }) === `Defence filed by Dana Ruiz; ${SUGGESTION_WORDS.proofOfService}: ${SUGGESTION_WORDS.proofOfServiceSaid}` && suggestedNotes({ description: null, time: null, proofOfService: null }) === null, "suggestedNotes joins the description, the time and proof of service");
check(/setDraftNotes\(document\?\.notes \?\? suggestedNotes\(suggested\)/.test(panel) && /!document\.notes && suggestedNotes\(suggested\) \? \{ notes: suggestedNotes\(suggested\) \}/.test(panel) && !/suggested\?\.description/.test(panel), "the Edit form and Confirm both take the description from suggestedNotes (no second composer)");
check(/data-testid="suggested-time"/.test(panel) && /data-testid="suggested-proof-of-service"/.test(panel), "the panel shows the time and proof of service as suggestions");
check(/"you:alsoKnownAs"/.test(route) && /heldOwnClaimPartyName\(file\)/.test(route) && /time: row\.notes \? null : found\.time/.test(route), "the route passes the business name and the own claim's party, and the time only while there is no description");

// A picture with no writing in it is a photo (the owner's Chrome test of M-1, 28 Dec 2026, item G: "photos are 'Photo'"):
// an image the server found no text in is offered as a photo, quoting nothing, whatever the in-browser reader's state; never a
// PDF, and never a picture whose words were read (their own type wins: withPictureType, below).
{
  const picture = { mime: "image/jpeg", extraction_status: "skipped", extraction_notice: OCR_FAILED_NOTICE };
  check(pictureWithNoWriting(picture) && suggestFromPicture().type?.id === "photo-or-video" && suggestFromPicture().type?.words === "", "a picture the reader found no writing in is offered as a photo, quoting nothing");
  check(!pictureWithNoWriting({ ...picture, mime: "application/pdf" }), "a scanned PDF with no text is not called a photo");
  check(!pictureWithNoWriting({ ...picture, extraction_status: "done" }) && !pictureWithNoWriting({ ...picture, extraction_status: "needs-details" }), "a picture whose text was read is not offered as a photo this way");
  // reg6 R74 (31 Dec 2026, M-1): Documents opened while photo 07 was still "getting ready to read this document…"; the row
  // kept the server's NEEDS_OCR_REASON (the browser had not reported), and both photos showed "Not set".
  check(pictureWithNoWriting({ ...picture, extraction_notice: NEEDS_OCR_REASON }) && pictureWithNoWriting({ ...picture, extraction_notice: null }), "a picture still waiting for the browser's reader, or whose reader never reported, is offered as a photo");
  const nothingSaved = { user_type: null, user_date: null, user_label: null, parties: [], amount: null, notes: null };
  check(/suggestionsWanted\(row, fileWasRead\(row\.extraction_status\) \|\| pictureWithNoWriting\(row\)\)/.test(route) && /\?\? \(pictureWithNoWriting\(row\) \? suggestFromPicture\(\) : null\)/.test(route) && suggestionsWanted(nothingSaved, true) && !suggestionsWanted({ ...nothingSaved, user_type: "photo-or-video" }, true), "the route offers it until the person saves a type");
  check(/const said = \(words: string\) => \(words \?/.test(panel), "the panel quotes nothing when the suggestion has no words");
}

// A picture with words read from it is still a photo unless they name another type, and the list shows each document's type,
// confirmed or suggested and marked so (Lane B's regression of 30 Dec 2026, R74, production 53f99672c, M-1: every row "Not
// set" although the panel suggested a type; "07 Photo TV screen cracked Sep 13 2026.jpg", whose read text gave only its date,
// suggested no type at all).
{
  const dateOnly = "September 13, 2026";
  const read = suggestWith(dateOnly, { names: [], dates: findDates(dateOnly) });
  const photo = withPictureType(read, "image/jpeg");
  check(photo?.type?.id === "photo-or-video" && photo.date?.start === "2026-09-13", "a picture whose words name no type is offered as a photo, keeping the date read from it", JSON.stringify(photo));
  check(withPictureType(null, "image/png")?.type?.id === "photo-or-video", "a picture with nothing read from it is offered as a photo");
  const receiptText = "RECEIPT\nTEST Best Store\nOctober 2, 2026\nTotal $899.99";
  const receipt = withPictureType(suggestWith(receiptText, { names: [], dates: findDates(receiptText) }), "image/jpeg");
  check(Boolean(receipt?.type) && receipt?.type?.id !== "photo-or-video", "control: a photographed receipt whose words name what it is keeps that type", JSON.stringify(receipt?.type));
  check(withPictureType(read, "application/pdf")?.type == null && withPictureType(null, "application/pdf") === null, "control: a PDF is never called a photo");
  const labelOf = (id: string) => `label of ${id}`;
  check(JSON.stringify(shownTypeOf("estimate-quote", { label: "Letter" }, labelOf)) === JSON.stringify({ label: "label of estimate-quote", suggested: false }), "the list shows the confirmed type, unmarked, over any suggestion");
  check(JSON.stringify(shownTypeOf(null, { label: "Photo or video" }, labelOf)) === JSON.stringify({ label: "Photo or video", suggested: true }), "with none confirmed, the list shows the suggested type, marked as a suggestion");
  check(shownTypeOf(null, null, labelOf) === null, "with neither, the list shows \"Not set\"");
  const workspace = readFileSync(path.join(process.cwd(), "app/cases/_components/CaseWorkspace.tsx"), "utf8");
  check(/const found = withPictureType\(suggestFromText\(/.test(route), "the route builds each suggestion through withPictureType");
  check(/const shown = shownTypeOf\(document\.type, document\.suggestion\?\.type,/.test(workspace) && /shown\?\.suggested \? <span[^>]*>\{SUGGESTION_WORDS\.listSuggested\}/.test(workspace) && /\{shown \? \(\s*<span[^>]*>\s*\{shown\.label\}\s*<\/span>\s*\) : \(\s*<span[^>]*>Not set<\/span>/.test(workspace) && !/\{document\.type \? \(\s*<span[^>]*>\s*\{typeLabel\(document\.type\)\}/.test(workspace), "the list's TYPE cell shows shownTypeOf, marks a suggestion with SUGGESTION_WORDS.listSuggested, and says \"Not set\" only when neither");
}

console.log(failures ? `\n${failures} failed` : "\nAll passed");
if (failures) process.exitCode = 1;
