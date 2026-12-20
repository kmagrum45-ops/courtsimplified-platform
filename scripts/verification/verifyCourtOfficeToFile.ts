/**
 * THE PERSON BRINGING A SMALL CLAIMS CASE CHOOSES THE COURT OFFICE THEY WILL FILE AT, FROM THE OFFICIAL LIST, AND IT FILLS
 * THE FORMS' COURT BOXES (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec 2026, option A with both bases of r. 6.01 (1);
 * places list docs/status/places/fix-court-office-to-file.md).
 *
 * What it checks (no build, no browser, no model):
 *   1. who is asked: the person bringing a Small Claims case before filing is asked "Which Small Claims court office will
 *      you file your claim at?" (the same answer id the office's one owner reads, courtCity.ts courtOfficeOf); the person
 *      responding and a case already filed keep the bank's wording (and, since C3, the same list); Civil is not asked;
 *   2. the official list: 59 Small Claims offices, each with a city, a name and an address, one per city; a city with no
 *      office of its own gets none (never a guessed one);
 *   3. the suggestions (courtOfficeSuggestions): T1 gives Hamilton for both bases, once; B1 (the neighbour's son) gives
 *      Ottawa for where the other side lives; a story where it happened in one city and the other side lives in another
 *      gives two; the person's own city alone gives nothing; a city with no office goes to noOffice; the address the person
 *      gave for the other side wins over the story's, and says so;
 *   4. the reading's whereHappened is kept only as a place the quote writes, never a court's city or a province;
 *   5. Form 7A's three court boxes (and every map's address and phone boxes) fill from the office chosen, and stay blank,
 *      with where to choose it, before then;
 *   6. reading the source: page 1 draws the choice with the approved plain line and r. 6.01 (1) word for word, and the
 *      quote is the corpus's own words.
 *   7. the official list folds behind "Choose a different office" when an office is suggested or chosen, and is open with
 *      neither (round of 15 Dec 2026, H2), read on the rendered choice.
 *  10. a claim exists and no office is held: the court boxes say where to choose it (only when page 1 asks it and papers
 *      exist; 7A before filing keeps "you will file at"; "not sure" keeps "Fill it in by hand"); Form 9A has no copy.
 *   8. the person sued, or a case already started, gets the same list in the bank's own words (round of 18 Dec 2026, C3),
 *      in filed mode: no suggestion of where to start a claim, no notes, no plain line, no r. 6.01 (1).
 *  11. the question's words follow the case's stage whether it is asked or already held (round "BIG TEST 1" of 19 Dec 2026,
 *      item 6): page 1 reads the stage from choosesOfficeToFile, so "Update your story" on a case not filed yet keeps the
 *      before-filing words; the after-filing words are the owner's, word for word.
 *
 * What failure it catches: the person's home city taken for the court office, a guessed office for a city without one, an
 * office suggested without its basis, a second store of the office, a form box filled before the person chose, or the
 * approved line or the rule's words changed.
 */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CourtOfficeChoice } from "../../app/builder/_flow/CourtOfficeChoice";
import path from "node:path";
import { COURT_OFFICE_QUESTION, SMALL_CLAIMS_OFFICES, courtOfficeOf, smallClaimsOfficeOf } from "../../src/lib/case-system/caseFile/courtCity";
import { courtOfficeSuggestions } from "../../src/lib/case-system/caseFile/courtOfficeSuggestions";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { choosesOfficeToFile, contextOfFile } from "../../src/lib/case-system/caseFile/factRegistry";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { COURT_OFFICE_TO_FILE } from "../../src/lib/case-system/copy/flowCopy";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { QUESTIONS_PAGE_HEADING } from "../../src/lib/case-system/copy/askCopy";
import { R_6_01_WHERE_TO_START } from "../../src/lib/case-system/stage-map/citations";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { filledFormFor } from "../../src/lib/case-system/forms/maps";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? ` -- ${detail}` : ""}`);
}

const answered = (value: unknown) => ({ state: "answered", value, confirmed: true });
const fileOf = (court: string, side: "bringing" | "responding", filed: boolean, extra: Record<string, unknown> = {}) =>
  ({ court: answered(court), side: answered(side), filed: answered(filed), answers: {}, otherParty: { state: "not-asked", confirmed: false }, parties: { list: [], recorded: false }, ...extra }) as unknown as CaseFile;
const quoteOf = (value: string) => `${value} is named here in the story.`;
const read$ = (facts: Record<string, string>) => ({ readStated: Object.fromEntries(Object.entries(facts).map(([fact, value]) => [fact, { value, quote: quoteOf(value) }])), storyText: Object.values(facts).map(quoteOf).join(" ") });

// 1. Who is asked, and in which words.
{
  const asked = (file: CaseFile) => missingFacts(file, "questions").find((item) => item.field === COURT_OFFICE_QUESTION);
  const toFile = asked(fileOf("small-claims", "bringing", false));
  check("the person bringing a Small Claims case before filing is asked where they will file, under the one answer id", Boolean(toFile?.toFile) && toFile?.words === COURT_OFFICE_TO_FILE.question);
  check("the question is the owner's, word for word", COURT_OFFICE_TO_FILE.question === "Which Small Claims court office will you file your claim at?");
  const filed = asked(fileOf("small-claims", "bringing", true));
  check("once a claim is filed, the person bringing it keeps the question about where it is filed", Boolean(filed) && !filed?.toFile && filed?.words !== COURT_OFFICE_TO_FILE.question);
  const sued = asked(fileOf("small-claims", "responding", false));
  check("the person being sued is unchanged: asked where the claim against them is filed, never the choice", Boolean(sued) && !sued?.toFile);
  check("a Civil case is not asked the Small Claims office before filing", !asked(fileOf("civil", "bringing", false)));
  check("an answer given is never asked again", !asked(fileOf("small-claims", "bringing", false, { answers: { [COURT_OFFICE_QUESTION]: "Hamilton" } })));
  check("the answer is read by the office's one owner as its city", courtOfficeOf({ answers: { [COURT_OFFICE_QUESTION]: "Hamilton" } } as never).city === "Hamilton");
}

// 2. The official list.
{
  const json = JSON.parse(read("src/lib/content-library/courts/courtLocations.json")) as { locations: { services: { court: string }[] }[] };
  const inData = json.locations.filter((location) => location.services.some((service) => service.court === "small-claims")).length;
  check(`the list is every Small Claims location in the courts' own saved pages (${SMALL_CLAIMS_OFFICES.length} of ${inData})`, SMALL_CLAIMS_OFFICES.length === inData && inData === 59);
  check("each office has a city, a name and an address", SMALL_CLAIMS_OFFICES.every((office) => office.city && office.name && office.address.length > 0));
  check("one office per city (a city's answer names one office)", new Set(SMALL_CLAIMS_OFFICES.map((office) => office.city.toLowerCase())).size === SMALL_CLAIMS_OFFICES.length);
  const hamilton = smallClaimsOfficeOf("Hamilton");
  check("Hamilton's office is the courts' own entry, with its General Inquiries phone", Boolean(hamilton && /Hamilton/.test(hamilton.name) && hamilton.phone === "905-645-5252" && hamilton.address.join(", ") === "45 Main St. E., Hamilton, Ontario L8N 2B7"), JSON.stringify(hamilton));
  check("a city with no office of its own gets none, never a guessed one (Stoney Creek, North York)", smallClaimsOfficeOf("Stoney Creek") === null && smallClaimsOfficeOf("North York") === null);
}

// 3. The suggestions.
{
  const sc = (extra: Record<string, unknown>) => fileOf("small-claims", "bringing", false, extra);
  const t1 = courtOfficeSuggestions(sc({ ...read$({ whereHappened: "Hamilton", otherPartyCity: "Hamilton" }), location: { city: "Hamilton", province: "Ontario" } }));
  check("T1: Hamilton, once, for both bases", t1.offices.length === 1 && t1.offices[0].office.city === "Hamilton" && t1.offices[0].reasons.map((reason) => reason.basis).sort().join() === "happened,otherParty", JSON.stringify(t1));
  check("T1: each basis is the story's, not yet confirmed", t1.offices[0]?.reasons.every((reason) => reason.from === "story"));
  const b1 = courtOfficeSuggestions(sc({ otherPartyDescribed: { value: "my neighbor son", quote: "my neighbor son was playing baseball in hi backyard" }, location: { city: "Ottawa", province: "Ontario" } }));
  check("B1: Ottawa, for where the person being sued lives (the neighbour's son)", b1.offices.length === 1 && b1.offices[0].office.city === "Ottawa" && b1.offices[0].reasons[0].basis === "otherParty", JSON.stringify(b1));
  const two = courtOfficeSuggestions(sc({ ...read$({ whereHappened: "Kingston", otherPartyCity: "Ottawa" }) }));
  check("happened in one city, the other side lives in another: two suggestions, each with its basis", two.offices.length === 2 && two.offices.find((item) => item.office.city === "Kingston")?.reasons[0].basis === "happened" && two.offices.find((item) => item.office.city === "Ottawa")?.reasons[0].basis === "otherParty", JSON.stringify(two));
  const home = courtOfficeSuggestions(sc({ location: { city: "Ottawa", province: "Ontario" } }));
  check("the person's own city is never suggested because they live there", home.offices.length === 0 && home.noOffice.length === 0);
  const notNeighbour = courtOfficeSuggestions(sc({ otherPartyDescribed: { value: "my landlord", quote: "my landlord kept the deposit" }, location: { city: "Ottawa", province: "Ontario" } }));
  check("an unnamed other side who is not a neighbour gives no city", notNeighbour.offices.length === 0);
  const stoney = courtOfficeSuggestions(sc({ ...read$({ whereHappened: "Stoney Creek" }) }));
  check("a city with no office of its own is never matched: it goes to noOffice, and the page points to (b)", stoney.offices.length === 0 && stoney.noOffice[0]?.city === "Stoney Creek" && /\(b\)/.test(COURT_OFFICE_TO_FILE.noOffice("Stoney Creek")));
  const given = courtOfficeSuggestions(sc({ ...read$({ otherPartyCity: "Ottawa" }), parties: { recorded: true, list: [{ id: "you", you: true, side: "yours", details: { city: "Ottawa" }, unsure: [] }, { id: "o1", side: "other", details: { lastName: "Pell", city: "Kingston" }, unsure: [] }] } }));
  check("the city the person gave for the other side wins over the story's, and says it is theirs", given.offices.length === 1 && given.offices[0].office.city === "Kingston" && given.offices[0].reasons[0].from === "parties", JSON.stringify(given));
}

// 4. The reading's where-it-happened.
{
  const story = "I bought the car in Hamilton from a man who lives there. The court in Toronto sent me a letter. I live in Ontario.";
  const keep = (value: string, quote: string) => checkedStated([{ fact: "whereHappened", value, quote }], story).kept.length === 1;
  check("whereHappened is kept as a place its quote writes", keep("Hamilton", "I bought the car in Hamilton from a man who lives there."));
  check("whereHappened is refused when the quote does not write it", !keep("Ottawa", "I bought the car in Hamilton from a man who lives there."));
  check("whereHappened is refused as a court's city or a province", !keep("Toronto", "The court in Toronto sent me a letter.") && !keep("Ontario", "I live in Ontario."));
}

// 5. The forms' court boxes.
{
  const box = (file: CaseFile, number: string, name: string) => {
    const map = filledFormFor("small-claims", number, number === "7A");
    return map ? fillForm(map, formContextOfFile(file, [])).find((result) => result.box === name) : undefined;
  };
  const ID = "00000000-0000-4000-8000-000000000046";
  const base = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, "small-claims": { input: { yourRole: "plaintiff" } } } } as unknown as Checkpoint }, "small-claims");
  const withOffice = (city: string) => ({ ...base, answers: { ...(base.answers ?? {}), [COURT_OFFICE_QUESTION]: city } }) as CaseFile;
  const chosen = withOffice("Hamilton");
  const none = base;
  // A long value is wrapped to fit the official box (textFit.ts): compared with its spaces and line breaks as one space.
  const value = (result: ReturnType<typeof box>) => (result?.state === "filled" ? String(result.value).replace(/\s+/g, " ") : null);
  check("Form 7A's court box is the office chosen", value(box(chosen, "7A", "Small Claims Court")) === "Hamilton", JSON.stringify(box(chosen, "7A", "Small Claims Court")));
  check("Form 7A's address box is the office's address from the courts' own page", value(box(chosen, "7A", "Small Claims Court Address")) === "45 Main St. E., Hamilton, Ontario L8N 2B7", JSON.stringify(box(chosen, "7A", "Small Claims Court Address")));
  check("Form 7A's phone box is the office's phone from the courts' own page", value(box(chosen, "7A", "Small Claims Court Phone number")) === "905-645-5252");
  const blank = box(none, "7A", "Small Claims Court");
  check("before the person chose, Form 7A's court box is blank and says where to choose it", blank?.state === "blank" && blank.why === FORM_BOX_WHY.courtOfficeNotChosen && !blank.needsWording, JSON.stringify(blank));
  check("every other form's address and phone boxes fill from the same office (Form 9A)", value(box(chosen, "9A", "Small Claims Court Address")) === "45 Main St. E., Hamilton, Ontario L8N 2B7" && value(box(chosen, "9A", "Small Claims Court Phone number")) === "905-645-5252");
  const sheppard = withOffice("Toronto");
  const noPhone = box(sheppard, "7A", "Small Claims Court Phone number");
  check("an office whose page lists no phone leaves the phone box blank, saying so (47 Sheppard)", noPhone?.state === "blank" && noPhone.why === FORM_BOX_WHY.courtPhoneNotListed, JSON.stringify(noPhone));
  // 10. A claim exists and no office is held (owner, 19 Dec 2026, after C3: the court-box line). The person sued's boxes say
  // where to choose it, as page 1 asks them; 7A before filing keeps "you will file at"; "not sure" and a person page 1 does
  // not ask where a claim is filed keep "Fill it in by hand".
  const sued = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, "small-claims": { input: { yourRole: "defendant" } } } } as unknown as Checkpoint }, "small-claims");
  const suedBlank = box(sued, "9A", "Small Claims Court Address");
  check("10. the person sued with no office: the court boxes say where to choose it, in the page's own heading", suedBlank?.state === "blank" && suedBlank.why === FORM_BOX_WHY.courtOfficeChooseFiled && FORM_BOX_WHY.courtOfficeChooseFiled.includes(QUESTIONS_PAGE_HEADING), JSON.stringify(suedBlank));
  const suedName = box(sued, "10A", "Name of Small Claims Court");
  check("10. the same on every map that gives the general reason (Form 10A's name box)", suedName?.state === "blank" && suedName.why === FORM_BOX_WHY.courtOfficeChooseFiled, JSON.stringify(suedName));
  const suedUnsure = box({ ...sued, unknownQuestions: [...(sued.unknownQuestions ?? []), COURT_OFFICE_QUESTION] } as CaseFile, "9A", "Small Claims Court Address");
  check("10. the person sued who said \"not sure\": \"Fill it in by hand\"", suedUnsure?.state === "blank" && suedUnsure.why === FORM_BOX_WHY.courtOfficeNotHeld, JSON.stringify(suedUnsure));
  const before7A = box(none, "7A", "Small Claims Court Address");
  check("10. before filing, Form 7A keeps \"you will file at\"", before7A?.state === "blank" && before7A.why === FORM_BOX_WHY.courtOfficeNotChosen, JSON.stringify(before7A));
  // Nothing filed yet (the record's "filed" answer is no), on a form the person bringing the case files (Form 11A).
  const notFiled = { ...none, filed: { state: "answered", value: false, confirmed: true } } as unknown as CaseFile;
  const map11A = filledFormFor("small-claims", "11A", true);
  const beforeFiling = map11A ? fillForm(map11A, formContextOfFile(notFiled, [])).find((result) => result.box === "Small Claims Court") : undefined;
  check("10. a claim not yet filed, on a form with the general reason: \"Fill it in by hand\"", beforeFiling?.state === "blank" && beforeFiling.why === FORM_BOX_WHY.courtOfficeNotHeld, JSON.stringify(beforeFiling));
  check("10. Form 9A has no copy of its own of the reason", !/COURT_NOT_HELD|copy it from the Plaintiff's Claim/.test(read("src/lib/case-system/forms/maps/form9A.ts")));
  const helpers = read("src/lib/case-system/forms/mapHelpers.ts");
  const maps = read("src/lib/case-system/forms/maps/index.ts");
  check("no map keeps the old copy-from-the-claim detail box", !/courtOfficeDetailBox\(/.test(helpers) && !/courtOfficeDetailBox\b/.test(maps));
}

// 6. Page 1, and the rule's words.
{
  const choice = read("app/builder/_flow/CourtOfficeChoice.tsx");
  const questions = read("app/builder/_flow/CaseQuestions.tsx");
  check("page 1 draws the choice for the person bringing the case before filing", /<CourtOfficeChoice\b/.test(questions) && /choosesOfficeToFile\(contextOfFile\(record\)\)/.test(questions));
  check("the choice shows the approved plain line and r. 6.01 (1) open, under the list", /COURT_OFFICE_TO_FILE\.plainLine/.test(choice) && /<Source cite=\{R_6_01_WHERE_TO_START\} open \/>/.test(choice));
  check("the choice saves through the page's own save, never a store of its own", /onChoose\(office\.city\)/.test(choice) && !/writeAnswer|fetch\(/.test(choice));
  check("the plain line is the owner's approved words, unchanged", COURT_OFFICE_TO_FILE.plainLine === "You can start your claim where the problem happened, where the person you are suing (or any one of them) lives or does business, or at the court location nearest to where they live or do business.");
  const corpus = read("docs/sources/corpus/oreg-258-98-small-claims-rules.txt").replace(/\s+/g, " ");
  check("the quote is r. 6.01 (1) word for word, (a) and (b), from the saved Rules", corpus.includes(`6.01 (1) ${R_6_01_WHERE_TO_START.quote}`) && R_6_01_WHERE_TO_START.pinpoint === "r. 6.01 (1)" && /\(b\) at the court's place of sitting/.test(R_6_01_WHERE_TO_START.quote));
}

// 7. The official list folds (round of 15 Dec 2026, H2: "The 59-office list folds behind "Choose a different office"
// when an office is suggested or chosen"). The choice itself, rendered: with an office suggested or chosen, the search box
// and the list are inside a closed fold under the owner's words; with neither, they are open.
{
  const render = (record: CaseFile, value: string) => renderToStaticMarkup(createElement(CourtOfficeChoice, { field: COURT_OFFICE_QUESTION, record, value, onChoose: () => {} }));
  const inFold = (html: string, testId: string) => {
    const open = html.indexOf('data-testid="court-office-different"');
    const at = html.indexOf(`data-testid="${testId}"`);
    return open >= 0 && at > open && at < html.indexOf("</details>", open);
  };
  const closed = (html: string) => /<details(?![^>]*\sopen)[^>]*data-testid="court-office-different"/.test(html);
  const sc = (extra: Record<string, unknown>) => fileOf("small-claims", "bringing", false, extra);
  const suggestedHtml = render(sc({ ...read$({ whereHappened: "Hamilton", otherPartyCity: "Hamilton" }) }), "");
  check("an office suggested: the suggestion is open and the list folds, closed, behind the owner's words", suggestedHtml.includes('data-testid="court-office-choose"') && !inFold(suggestedHtml, "court-office-choose") && inFold(suggestedHtml, "court-office-list") && inFold(suggestedHtml, "court-office-search") && closed(suggestedHtml) && suggestedHtml.includes(`>${COURT_OFFICE_TO_FILE.different}</summary>`));
  check("the fold's words are the owner's", COURT_OFFICE_TO_FILE.different === "Choose a different office");
  const noneHtml = render(sc({ location: { city: "Ottawa", province: "Ontario" } }), "");
  check("nothing suggested or chosen: the list is open, with no fold", !noneHtml.includes('data-testid="court-office-different"') && noneHtml.includes('data-testid="court-office-list"'));
  const chosenHtml = render(sc({ ...read$({ whereHappened: "Kingston", otherPartyCity: "Ottawa" }) }), "Kingston");
  check("an office chosen: it shows, the list and the other suggestion fold, closed, and the chosen one is not offered again", chosenHtml.includes('data-office="Kingston"') && inFold(chosenHtml, "court-office-list") && inFold(chosenHtml, "court-office-choose") && closed(chosenHtml) && !/data-testid="court-office-choose" data-office="Kingston"/.test(chosenHtml));
  // 8. The person sued, or a case already started (round of 18 Dec 2026, C3: "The person being sued gets the same court
  // office chooser"): the same list, never a suggestion of where to start a claim, its notes, plain line or r. 6.01 (1).
  const filedHtml = renderToStaticMarkup(createElement(CourtOfficeChoice, { field: COURT_OFFICE_QUESTION, record: fileOf("small-claims", "responding", true, { ...read$({ whereHappened: "Hamilton", otherPartyCity: "Hamilton" }) }), value: "", onChoose: () => {}, filed: true }));
  check("8. filed mode: the official list, open, marked filed", filedHtml.includes('data-mode="filed"') && filedHtml.includes('data-testid="court-office-list"') && !filedHtml.includes('data-testid="court-office-different"'));
  check("8. filed mode: no filing suggestion, note, plain line or r. 6.01 (1)", !/court-office-(choose|suggestions|no-office|plain-line|rule)"/.test(filedHtml), filedHtml.slice(0, 300));
  const filedChosen = renderToStaticMarkup(createElement(CourtOfficeChoice, { field: COURT_OFFICE_QUESTION, record: fileOf("small-claims", "responding", true, {}), value: "Kingston", onChoose: () => {}, filed: true }));
  check("8. filed mode: the office chosen shows as \"You chose\", the list folded", filedChosen.includes(COURT_OFFICE_TO_FILE.chosen) && filedChosen.includes('data-office="Kingston"') && inFold(filedChosen, "court-office-list"));
  const page1 = read("app/builder/_flow/CaseQuestions.tsx");
  check("8. page 1 draws the chooser for every court office question, filed mode unless the person is choosing where to file", /const officeChooser = field === COURT_OFFICE_QUESTION;/.test(page1) && /filed=\{!toFile\}/.test(page1));
  // 9. A chosen office (round of 18 Dec 2026, E1: "after choosing an office, no 'I'm not sure Saved'"): "You chose" is the
  // saved answer and carries the saved mark; page 1 draws no "I'm not sure" or "Saved" under it.
  check("9. \"You chose\" carries the saved mark, in both modes", chosenHtml.includes(`data-testid="answer-saved-${COURT_OFFICE_QUESTION}"`) && filedChosen.includes(`data-testid="answer-saved-${COURT_OFFICE_QUESTION}"`));
  check("9. page 1 draws no \"I'm not sure\" or \"Saved\" under a chosen office", /officeChooser && held !== undefined && smallClaimsOfficeOf\(String\(held\)\) \? null : <>\{unsureButton\} \{status\}<\/>/.test(page1));
}

// 11. The question's words follow the case's stage, asked or held (round "BIG TEST 1" of 19 Dec 2026, item 6: ""Update your
//     story": the court-office question uses the stage wording"). Page 1 reads the stage from the one owner, never from
//     whether the question is still being asked, so a case not filed yet whose office is already held (as "Update your
//     story" opens it) keeps the before-filing words and the filing chooser.
{
  const page1 = read("app/builder/_flow/CaseQuestions.tsx");
  check("11. page 1 takes the stage from choosesOfficeToFile(contextOfFile(record)), not from the asked item", /const toFile = field === COURT_OFFICE_QUESTION && choosesOfficeToFile\(contextOfFile\(record\)\);/.test(page1) && !/item\?\.toFile/.test(page1));
  const heldBefore = fileOf("small-claims", "bringing", false, { answers: { [COURT_OFFICE_QUESTION]: "Ottawa" } });
  check("11. a case not filed yet, its office held: still the person choosing where to file", choosesOfficeToFile(contextOfFile(heldBefore)));
  check("11. a case filed, or the person sued, office held: the after-filing words", !choosesOfficeToFile(contextOfFile(fileOf("small-claims", "bringing", true, { answers: { [COURT_OFFICE_QUESTION]: "Ottawa" } }))) && !choosesOfficeToFile(contextOfFile(fileOf("small-claims", "responding", false, { answers: { [COURT_OFFICE_QUESTION]: "Ottawa" } }))));
  const bank = QUESTION_BANK.find((question) => question.id === COURT_OFFICE_QUESTION);
  check("11. the after-filing words are the owner's, word for word", bank?.text === "Which court office is the claim filed at? It is named at the top of the claim.", bank?.text);
}

console.log(failed ? `\n${failed} check(s) failed` : "\nAll court-office-to-file checks passed");
process.exit(failed ? 1 : 0);
