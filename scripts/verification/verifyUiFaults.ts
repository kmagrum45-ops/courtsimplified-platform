/**
 * THE MILESTONE TEST'S SCREEN FAULTS STAY FIXED (site owner, 16 Nov 2026; Chrome milestone test of #550, rows 4, 11, 12
 * and "anything else wrong": S8's period and its dashboard title).
 *
 * What it checks:
 *   (a) one continue rule: the review's Continue and its "Still needed" line read intakeReview.ts continueNeeds, and every
 *       route's "Continue to your next steps" (the Small Claims chat and form, Civil, Family, the guided form) says the
 *       same line beside itself when pressed (ReviewNeededNotice) and stays pressable (pressing it is what says why, L26);
 *       a new continue button with no notice beside it, or greyed out by the review's needs, fails; continueNeeds names
 *       what is still needed while the review is open, and nothing before it opens;
 *   (b) every save on blur in app/ goes through app/_components/afterPointer.ts, so the click that took the focus is never
 *       lost to the redraw (a new onBlur that does not, fails); the browser side is first-click-after-typing.spec.ts;
 *   (c) the "Before you start" notice says where the agreement is kept, for a guest and for a signed-in person;
 *   (d) a company's own period stays ("Testgoods Ltd."), through every reader that names the other party;
 *   (e) the placeholder a case row is created with ("Unfinished intake") is never shown as its title;
 *   (f) page 1 of Small Claims (the full review by eye of 3 Dec 2026, section I): one Continue beside "Before you start";
 *       "Still needed" never reads "?;" or "?."; the party card's links apart; a drop-down answered "I'm not sure" says so;
 *       "Show me my case" waits on the own-claim questions a yes opens; no fixed drop-down choice too long for a phone;
 *   (g) page 2 and the case page: no doubled word in the card's or the flow's sentences; one amount format (cents only
 *       when there are cents; a court form keeps two decimals); one date format (a deadline is the facts' date with its
 *       weekday); no empty notice box above "Your case, together"; no stray links line on the case page; "no entry for
 *       your situation" only when no law is shown below; the long reading sections fold on a phone, never the step's;
 *   (h) the tenancy strip never says "suing in Small Claims Court" above the notice that the matter goes to a tribunal.
 *   (i) the Parties step's optional boxes open in two groups, each from its own link (round of 15 Dec 2026, E9): a party's
 *       phone and email never open the representative's eight boxes, and the words come from flowCopy.ts.
 *   (j) one filled button per screen (site owner, 21 Dec 2026, decision 3): no pressed choice is filled; the Overview's one filled
 *       control is "Go to your next step"; the next-step card, the bar, the strategy section, the Forms cards and the shared
 *       suggestion draw none; page 2's results draw one (the live rule "(main) one filled button" counts each screen as drawn).
 *
 * What failure it catches: any of these coming back, or a new screen that does not follow them.
 */
import { formatForPerson, formatMomentForPerson } from "../../src/lib/case-system/dates";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { readMoreParts } from "../../app/_components/ReadMore";
import { continueNeeds, continueNeedsLine } from "../../src/lib/case-system/intakeReview";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import { otherPartyFromUnderstanding } from "../../src/lib/case-system/caseFile/understoodOtherParty";
import { otherSideIn } from "../../src/lib/case-system/caseFile/storyFacts";
import { civilGuidedFields } from "../../app/builder/_components/guidedFields";
import { storyNames } from "../../src/lib/security/requestNames";
import { showsNoLawEntry } from "../../src/lib/case-system/results/lawAdvice";
import { storyPartyOffers } from "../../src/lib/case-system/parties/parties";
import { isGeneratedTitle, caseTitleFromIntake } from "../../src/lib/case-system/caseTitle";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import * as flowCopy from "../../src/lib/case-system/copy/flowCopy";
import { ANSWER_UNSURE_SAVED_CHOICE, SHOW_MY_CASE_WAITS } from "../../src/lib/case-system/copy/flowCopy";
import { CARD_TEXT } from "../../src/lib/content-library/nextStepPractical";
import { asLine } from "../../src/lib/case-system/caseFile/asLine";
import { formatAmount, formatAmountForForm, formatRecordedAmount } from "../../src/lib/case-system/format/recordedAmount";
import { slotText } from "../../src/lib/case-system/caseFile/caseFile";
import { formatForCourt } from "../../src/lib/case-system/dates";
import { extraHeld, flowAnswerLines } from "../../src/lib/case-system/caseFile/flowAnswers";
import { FLOW_QUESTIONS } from "../../src/lib/case-system/caseFile/missingFacts";
import { PARTY_MORE_LINKS } from "../../src/lib/case-system/copy/flowCopy";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed++;
}
function files(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return ["node_modules", ".next"].includes(entry.name) ? [] : files(rel);
    return /\.tsx$/.test(entry.name) ? [rel] : [];
  });
}
const tsx = files("app");
/** Every .ts and .tsx file under a folder. */
function tsFiles(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return ["node_modules", ".next"].includes(entry.name) ? [] : tsFiles(rel);
    return /\.tsx?$/.test(entry.name) ? [rel] : [];
  });
}

// (a)
const checkpoint = (sections: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: "00000000-0000-4000-8000-000000000001", courtPath: "small-claims", revision: "00000000-0000-4000-8000-000000000002", sections } as unknown as Checkpoint);
const open = checkpoint({ story: { text: "Synthetic: I paid a contractor $5,000 in March 2026 to repair my roof and the work was never done." }, location: { province: "Ontario", city: "Ottawa" } });
const revision = (open as unknown as { revision: string }).revision;
const reviewing = { intakeCompleted: false, intakeReview: { version: 1, reviewedRevision: revision } };
check("(a) continueNeeds holds the buttons while the review is open and still needs something", continueNeeds(open, reviewing).length > 0, JSON.stringify(continueNeeds(open, reviewing)));
check("(a) and never before the review opens (the route's continue is what opens it)", continueNeeds(open, { intakeCompleted: false, intakeReview: { version: 1 } }).length === 0);
const panel = read("app/_components/IntakeReviewPanel.tsx");
check("(a) the review's Continue and its \"Still needed\" line read the one rule", /const needs = continueNeeds\(checkpoint, workflowStatus/.test(panel) && /disabled=\{busy \|\| needs\.length > 0\}/.test(panel) && /\{continueNeedsLine\(needs\)\}/.test(panel));
// A need that ends with its own full stop (a question such as sc-defendant-outcome's "...in your own words.") never
// reads "words.." in the line (story pack, CI of #550 on 20 Nov 2026: four review stories). Every fixed question is tried.
const doubled = QUESTION_BANK.map((question) => continueNeedsLine([`an answer, or "I do not know yet", for: ${question.text}`])).filter((line) => /[A-Za-z0-9)][.]{2}(?![.])/.test(line)); // the story pack's own pattern (story-pack.spec.ts DOUBLE_STOP)
check("(a) the \"Still needed\" line never doubles a full stop, for any fixed question", doubled.length === 0 && continueNeedsLine(["a", "b."]) === "Still needed before you can continue: a; b.", doubled.slice(0, 3).join(" | "));
const reviewNotice = read("app/_components/ReviewNeededNotice.tsx");
check("(a) the notice beside every route's continue says the one rule's line, inside the notice a press brings", /const needs = useContinueNeeds\(\);/.test(reviewNotice) && /data-testid="review-needed-beside-button"[\s\S]*\{continueNeedsLine\(needs\)\}[\s\S]*<\/p>/.test(reviewNotice));
// Every button whose words are "Continue to your next steps" has the notice beside it (its own file renders
// ReviewNeededNotice or, for the guided form, every route that shows the guided form does) and is never greyed out by the
// review's needs: the press is what says why (L26; the full local run of 3774a858 caught 7 tests broken by greying out).
const unheld: string[] = [];
const rendersNotice = (file: string) => /<ReviewNeededNotice from=/.test(read(file));
function noticeBeside(file: string): boolean {
  if (rendersNotice(file)) return true;
  const name = path.basename(file, ".tsx");
  const users = tsx.filter((other) => other !== file && new RegExp(`<${name}\\b`).test(read(other)));
  return users.length > 0 && users.every(rendersNotice);
}
let continueButtons = 0;
/** Each <button ...>words</button>: its attributes (read to the ">" outside braces, so "=>" is not the end) and its words. */
function buttons(text: string): { attributes: string; words: string }[] {
  const out: { attributes: string; words: string }[] = [];
  for (const start of text.matchAll(/<(button|WorkingButton)\b/g)) {
    let depth = 0;
    let at = (start.index ?? 0) + start[0].length;
    for (; at < text.length; at++) {
      const c = text[at];
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
    }
    const close = text.indexOf(`</${start[1]}>`, at);
    if (close > at) out.push({ attributes: text.slice((start.index ?? 0) + start[0].length, at), words: text.slice(at + 1, close) });
  }
  return out;
}
for (const file of tsx) {
  for (const button of buttons(read(file))) {
    if (!/Continue to your next steps|doneLabel\}/.test(button.words)) continue;
    continueButtons++;
    // A bare "disabled" is a placeholder button that never continues.
    if (/\sdisabled(?=\s|$)/.test(button.attributes)) continue;
    if (!noticeBeside(file)) unheld.push(`${file}: no notice beside it`);
    if (/disabled=\{[^\n]*(?:continueHeld|useContinueNeeds|continueNeeds)/.test(button.attributes)) unheld.push(`${file}: greyed out by the review's needs`);
  }
}
// At least one found, so the check is never empty: a count (it was 6) fails when a route is deleted, which is work we want
// (one path, 3 Dec 2026: the old Small Claims screens went, 5 left).
check(`(a) every route's "Continue to your next steps" says the one rule beside itself when pressed (${continueButtons} found)`, continueButtons > 0 && unheld.length === 0, unheld.join("\n      "));

// (b)
const blurs: string[] = [];
let blurCount = 0;
for (const file of tsx) {
  for (const match of read(file).matchAll(/onBlur=\{([^\n]{0,40})/g)) {
    blurCount++;
    if (!/^\(\) => afterPointer\(/.test(match[1])) blurs.push(`${file}: onBlur={${match[1]}`);
  }
}
check(`(b) every save on blur waits for the click that took the focus (afterPointer; ${blurCount} found)`, blurCount > 0 && blurs.length === 0, blurs.join("\n      "));
// The focus arriving redraws too: pressing a button moves the focus to it at the press, and a redraw then (the entry just
// left folding) moved the button from under the pointer before its release (phone live run of #644, story 8: Yes on the
// other side's name lost, traced from 721 px to 477 px). Every onFocus that changes what is shown waits for the press.
const focuses = tsx.flatMap((file) => [...read(file).matchAll(/onFocus=\{([^\n]{0,40})/g)].filter((match) => !/^\(\) => afterPointer\(/.test(match[1])).map((match) => `${file}: onFocus={${match[1]}`));
check("(b) every redraw on focus waits for the press that moved the focus (afterPointer)", focuses.length === 0, focuses.join("\n      "));
const helper = read("app/_components/afterPointer.ts");
check("(b) the helper runs the waiting saves at the click itself, before the clicked button's handler (capture)", /addEventListener\("click", onClick, true\)/.test(helper) && /addEventListener\("pointerdown", \(\) => \{ pressed = true; \}, true\)/.test(helper));
// The helper run for real, on a stand-in window. A tick box or radio button has already changed when its click is
// delivered; a save run then redraws the page from the record before the box's own change handler, puts the box back and
// the change is lost (full local run of 4d1ae680: 15 story-pack and 2 carry ticks "did not change its state", the
// Defendant's Claim and "Were you married?" answers lost and asked again). So for those the waiting save runs after the
// click; for a button it still runs first, so "Continue" right after typing confirms what was typed.
const standInChecks = (async () => {
  const listeners: Record<string, ((event: { target: unknown }) => void)[]> = {};
  const standIn = { addEventListener: (type: string, listener: (event: { target: unknown }) => void) => { (listeners[type] ??= []).push(listener); } };
  (globalThis as { window?: unknown }).window = standIn;
  const { afterPointer } = await import("../../app/_components/afterPointer");
  const fire = (type: string, target: unknown = null) => { for (const listener of listeners[type] ?? []) listener({ target }); };
  const pressThenClick = async (target: unknown) => {
    const ran: string[] = [];
    fire("pointerdown", target);
    afterPointer(() => ran.push("save"));
    fire("pointerup", target);
    fire("click", target);
    ran.push("clicked element's handler");
    await new Promise((resolve) => setTimeout(resolve, 10));
    return ran.join(" -> ");
  };
  for (const type of ["checkbox", "radio"]) {
    const order = await pressThenClick({ tagName: "INPUT", type });
    check(`(b) a ${type} pressed right after typing: the waiting save runs after the ${type}'s own change, never before it`, order === "clicked element's handler -> save", order);
  }
  const buttonOrder = await pressThenClick({ tagName: "BUTTON", type: "button" });
  check("(b) a button pressed right after typing: the waiting save runs first (Continue confirms what was typed)", buttonOrder === "save -> clicked element's handler", buttonOrder);
  // The save runs, and the page is redrawn, at the release itself, not a task later: Chrome delivered no click for a
  // Continue pressed straight from a box while the page waited unredrawn through the press (full local run of 4d1ae680,
  // story pack root cause 3; it confirmed once the save ran during the press).
  {
    const ran: string[] = [];
    const button = { tagName: "BUTTON", type: "button" };
    fire("pointerdown", button);
    afterPointer(() => ran.push("save"));
    fire("pointerup", button);
    check("(b) a button pressed right after typing: the waiting save has run by the release, before any click", ran.join() === "save", ran.join() || "not yet");
    fire("click", button);
  }
  // A finger: the click comes after the release, at the spot first touched, so a redraw at the release moved the button
  // from under the tap (phone live run of #644, story 8: Yes on the other party's name did nothing). With a touch, the
  // save waits for the tap's click and runs before the button's own handler; a touch with no click (a scroll) still saves.
  {
    const touch = (type: string, target: unknown) => { for (const listener of listeners[type] ?? []) (listener as (event: unknown) => void)({ target, type, pointerType: "touch" }); };
    const button = { tagName: "BUTTON", type: "button" };
    const ran: string[] = [];
    touch("pointerdown", button);
    afterPointer(() => ran.push("save"));
    touch("pointerup", button);
    const atRelease = ran.join();
    fire("click", button);
    ran.push("clicked element's handler");
    check("(b) a tap right after typing: nothing is redrawn at the release; the save runs at the tap's click, before the button's handler", atRelease === "" && ran.join(" -> ") === "save -> clicked element's handler", `${atRelease || "nothing"} at the release; ${ran.join(" -> ")}`);
    const scrolled: string[] = [];
    touch("pointerdown", button);
    afterPointer(() => scrolled.push("save"));
    touch("pointerup", button);
    await new Promise((resolve) => setTimeout(resolve, 600));
    check("(b) a touch that sends no click (a scroll) still saves", scrolled.join() === "save", scrolled.join() || "never saved");
  }
  delete (globalThis as { window?: unknown }).window;
})();
// A save that waits for the click and the clicked button's own change both write the parties record: each is made to the
// record as it is when it runs, never to the copy the screen was drawn with, or the second undoes the first (full local
// run of 3774a858: "A person" and "Add another" lost to the name typed just before). Every whole-record write in app/.
const wholeWrites = tsx.flatMap((file) => [...read(file).matchAll(/writeParties\(recovery, ([^;\n]{0,80})/g)].map((match) => ({ file, arg: match[1] })));
check(`(b) every parties write is made to the record as it is now (${wholeWrites.length} found)`, wholeWrites.length > 0 && wholeWrites.every((write) => /^change\(latest\(\)\)/.test(write.arg)), JSON.stringify(wholeWrites));
const partiesStep = read("app/_components/PartiesStep.tsx");
const fromDrawnCopy = [...partiesStep.matchAll(/save\(\{ \.\.\.record/g)].length;
check("(b) and no change in the Parties step is built from the drawn copy (save({ ...record ...))", fromDrawnCopy === 0 && /save\(\(current\) =>/.test(partiesStep), `${fromDrawnCopy} found`);
// The filled form is made from the saved case: what was just typed is saved before the download is asked for (full local
// run of 3774a858: the parties typed a moment before were missing from the PDF, every box empty).
const filledForm = read("app/_components/FilledForm.tsx");
check("(b) the filled-form download saves what was just typed first", /await recovery\?\.begin\(\);[\s\S]*?fetch\("\/api\/cases\/forms\/filled"/.test(filledForm));
// The empty other party shown before any is saved keeps one id while the step is on screen, in the drawn record and the
// latest one: a new id on every draw remade its entry each time (the browser diagnostic of 16 Nov saw it removed and added
// on every redraw) and a change to it could find no party.
check("(b) the Parties step's placeholder keeps one id while shown, in the drawn and the latest record", /const placeholder = useRef\(newId\(\)\);/.test(partiesStep) && /recordOf\(file\.parties\.list, savedDeclined, placeholderId[,)]/.test(partiesStep) && /parties\.list, Array\.isArray\(saved\?\.declined\) \? saved!\.declined : \[\], placeholderId[,)]/.test(partiesStep) && /id: placeholderId \?\? newId\(\)/.test(partiesStep));

// (c)
const notice = read("app/_components/FirstUseAcknowledgement.tsx");
check("(c) the notice says where the agreement is kept: this device for a guest, this device for the account when signed in", /ACKNOWLEDGEMENT_RECORDED_GUEST = "Your agreement is recorded on this device with the date and time\."/.test(notice) && /ACKNOWLEDGEMENT_RECORDED_SIGNED_IN = "Your agreement is recorded on this device for your account, with the date and time\."/.test(notice) && /\{userId \? ACKNOWLEDGEMENT_RECORDED_SIGNED_IN : ACKNOWLEDGEMENT_RECORDED_GUEST\}/.test(notice));
check("(c) it never says the agreement is kept with the account itself (it is kept in this browser: acknowledgement.ts)", !/recorded with your account/.test(notice) && /window\.localStorage/.test(read("src/lib/content-library/acknowledgement.ts")));

// (d)
const S8 = "Synthetic: I sold $85,000 of equipment to Testgoods Ltd. in Ottawa. Payment was due September 30, 2026 and nothing has been paid.";
check("(d) the story reading's other party keeps \"Ltd.\"", otherPartyFromUnderstanding([{ label: "Other party", value: "Testgoods Ltd., the buyer" }], S8) === "Testgoods Ltd.");
check("(d) the story's own reader keeps \"Ltd.\"", otherSideIn(S8)?.value === "Testgoods Ltd.", otherSideIn(S8)?.value);
check("(d) the Parties step's offer keeps \"Inc.\"", storyPartyOffers("Synthetic: I am suing Northern Testroofing Inc., 1 Main St, Ottawa ON K1A 0A1.", { version: 1, list: [], declined: [] }).some((offer) => offer.value === "Northern Testroofing Inc."));
// The Civil chat's "Who is the other side" and the names kept from the model read the business the story names too (full
// local run of 4d1ae680, ask-once civil-milestone-s8: the chat asked cold, its own reader found no one in "I sold ... to
// Testgoods Ltd."), and never a role word the stricter chat reader turns down ("can i sue my landlord?").
const civilOther = civilGuidedFields({ issues: [], documents: [] }).find((field) => field.key === "otherParty");
const civilOffer = (story: string) => civilOther?.fromStory?.({ facts: story })?.value ?? null;
check("(d) S8: the Civil chat offers \"Testgoods Ltd.\" from the story, never asks cold", civilOffer(S8) === "Testgoods Ltd.", String(civilOffer(S8)));
check("(d) and still offers nothing for a question or a bystander (\"can i sue my landlord?\", \"the city sued my neighbour\")", civilOffer("can i sue my landlord?") === null && civilOffer("the city sued my neighbour") === null, `${civilOffer("can i sue my landlord?")} / ${civilOffer("the city sued my neighbour")}`);
check("(d) S8: the company is among the names kept from the model (requestNames storyNames)", storyNames(S8).includes("Testgoods Ltd."), JSON.stringify(storyNames(S8)));
check("(d) no period is added where none was written", otherPartyFromUnderstanding([{ label: "Other party", value: "Testgoods Ltd" }], "Synthetic: I sold equipment to Testgoods Ltd and it never paid.") === "Testgoods Ltd");

// (e)
check("(e) \"Unfinished intake\" is a placeholder, never the title shown", isGeneratedTitle("Unfinished intake") && caseTitleFromIntake("Testgoods Ltd.", "civil") === "Your case with Testgoods Ltd.");

// (f) The full review of 3 Dec 2026, section I (the Small Claims pages read by eye on desktop and phone).
const home = read("app/_components/HomeLocationGate.tsx");
check("(f) one Continue: the home page's own Continue is not drawn while \"Before you start\" (with its Continue) is", /const noticeShown = noticeAsked && noticeWaits !== false;/.test(home) && /\{noticeShown \? <div className="mt-5" data-testid="home-notice">/.test(home) && /\{noticeShown \|\| \([^\n]*\) \? null : <button type="button" data-testid="read-story"/.test(home));
// Round of 18 Dec 2026, E1: "one Continue button (T1 saw 'Continue with Small Claims' and 'Continue' together)". The reading
// card's Continue is the way on while it shows on Small Claims page 1; the form's own is drawn again once the story changes
// (understood is the reading of the story in the box only, readIsCurrent).
check("(f) one Continue: the story form's Continue is not drawn beside the Small Claims reading card's", /const understood = readIsCurrent \? storedUnderstood : null;/.test(home) && /\{noticeShown \|\|[^\n]*\|\| \(twoPages && understood && !questionsOpen\)(?: \|\| \(twoPages && readingStopped && !checking\))? \? null : <button type="button" data-testid="read-story"/.test(home) && /\{understood && !questionsOpen && \(/.test(home));
// Every pair of fixed questions, and each alone: the line never reads "?;", "?." or "..", and asks for one answer or each.
const bankTexts = QUESTION_BANK.filter((question) => question.courtArea === "small-claims").map((question) => question.text);
const waitLines = [...bankTexts.map((text) => [text]), ...bankTexts.slice(0, 40).flatMap((a, i) => bankTexts.slice(i + 1, i + 6).map((b) => [a, b])), ["Where you are with this"]].map((items) => SHOW_MY_CASE_WAITS(items));
const badWait = waitLines.filter((line) => /[?!][;.,]|[A-Za-z0-9)]\.\.(?!\.)|; [A-Z]/.test(line.replace(/“I'm not sure”\.$/, "")));
check(`(f) "Still needed" on page 1 never reads "?;" or "?." (${waitLines.length} lines tried)`, badWait.length === 0 && /Answer each/.test(SHOW_MY_CASE_WAITS(["A?", "B?"])) && /Answer it/.test(SHOW_MY_CASE_WAITS(["A?"])), badWait.slice(0, 3).join(" | "));
// Page 1 names what it waits for by its short label, never its whole question again (live run of #646, 3 Dec 2026: every
// open question read twice, rule (o)): the page passes each wait's label (CaseQuestions.tsx shortLabel).
const questionsPage = read("app/builder/_flow/CaseQuestions.tsx");
check("(f) page 1 names each wait by its short label, not its question", /SHOW_MY_CASE_WAITS\(waits\.map\(\(item\) => item\.label\)\)/.test(questionsPage) && /label: shortLabel\(item\)/.test(questionsPage));
check("(f) the review's \"Still needed\" never ends \"?.\"", !/\?\.$/.test(continueNeedsLine(["an answer for: What is it?"])) && continueNeedsLine(["a", "b."]).endsWith("b."));
check("(f) the party card's links sit apart, in one wrapping row (never \"(if you have them)Remove this defendant\")", /data-testid="parties-links" className="flex flex-wrap gap-x-\d+/.test(partiesStep) && /data-testid="parties-links"[\s\S]{0,600}data-testid="parties-optional-open"[\s\S]{0,800}data-testid="parties-remove"[\s\S]{0,400}<\/div>/.test(partiesStep));
// (i) E9 (round of 15 Dec 2026): "Opening the extra boxes for a party's phone and email also opened eight representative boxes".
{
  const groupsAt = partiesStep.indexOf("const OPTIONAL_GROUPS = {");
  const groupsText = partiesStep.slice(groupsAt, partiesStep.indexOf("} as const", groupsAt));
  const contact = /contact: \[([^\]]*)\]/.exec(groupsText)?.[1] ?? "";
  const representative = /representative: \[([^\]]*)\]/.exec(groupsText)?.[1] ?? "";
  check("(i) the phone and email are in the contact group, with no representative box; the representative's eight boxes are a group of their own", /"phone"/.test(contact) && /"email"/.test(contact) && !/"rep/.test(contact) && (representative.match(/"rep\w+"/g) ?? []).length === 8 && !/"phone"|"email"/.test(representative), JSON.stringify({ contact, representative }));
  check("(i) each group opens only its own boxes, from its own link, remembered by party and group", /groupOpen\(group\) \? optionalOf\(party, group\)\.map\(\(detail\) => box\(party, detail, true\)\)/.test(partiesStep) && /data-testid="parties-optional-open" data-group=\{group\}/.test(partiesStep) && /\[`\$\{party\.id\}:\$\{group\}`\]: true/.test(partiesStep) && !/const OPTIONAL: PartyDetail/.test(partiesStep));
  check("(i) the links' words are the shared ones (flowCopy.ts PARTY_MORE_LINKS), never written on the screen", /PARTY_MORE_LINKS\.contact\(linkMissing\(group\)\)/.test(partiesStep) && /PARTY_MORE_LINKS\.representative\(/.test(partiesStep) && !/representative \(if/.test(partiesStep) && !/a phone number, email or/.test(partiesStep));
  check("(i) the words: phone and email for the other side, the second name for the person, and the representative apart (each as missing: fix list 22 Dec, item 10)", PARTY_MORE_LINKS.contact(["secondName", "phone", "email"]) === "Add a phone number, email or second name (if you have them)" && PARTY_MORE_LINKS.contact(["phone", "email"]) === "Add a phone number or email (if you have them)" && PARTY_MORE_LINKS.contact(["secondName"]) === "Add a second name (if you have one)" && !/representative/.test(PARTY_MORE_LINKS.contact(["secondName", "phone", "email"])) && /representative/.test(PARTY_MORE_LINKS.representative(false)) && !/phone|email/.test(PARTY_MORE_LINKS.representative(true)));
}
check("(f) a drop-down answered \"I'm not sure\" says so in its box, and its saved line never says to type", /<option value="">\{unsure \? OFFER_CHOICES\.unsure : ""\}<\/option>/.test(questionsPage) && /choiceQuestion\(field\) \? ANSWER_UNSURE_SAVED_CHOICE : ANSWER_UNSURE_SAVED/.test(questionsPage) && !/type/i.test(ANSWER_UNSURE_SAVED_CHOICE));
const OWN_CLAIM_FIELDS = FLOW_QUESTIONS.filter((item) => item.fact.startsWith("ownClaim"));
check("(f) \"Show me my case\" waits on the own-claim questions a yes opens, as on every other question there", OWN_CLAIM_FIELDS.length >= 3 && /const OWN_CLAIM_QUESTIONS = new Set\(FLOW_QUESTIONS\.filter\(\(item\) => item\.fact\.startsWith\("ownClaim"\)\)/.test(questionsPage) && /const waits = \[[^\n]*\.\.\.essentials, \.\.\.ownClaimOpen\]/.test(questionsPage) && /disabled=\{waits\.length > 0/.test(questionsPage));
// A choice's fixed words fit a phone's box: a native drop-down cannot wrap (the province box read "...are added late").
// The Small Claims pages' files (the older Civil and Family screens move onto these pages in Phase 4).
const smallClaimsScreens = ["app/_components/HomeLocationGate.tsx", "app/builder/page.tsx", "app/_components/PartiesStep.tsx", "app/_components/SituationQuestions.tsx", ...tsx.filter((file) => file.startsWith("app/builder/_flow/"))];
const longOptions = smallClaimsScreens.flatMap((file) => [...read(file).matchAll(/<option value="[^"]*">\s*([^<{]+?)\s*<\/option>/g)].filter((match) => match[1].length > 30).map((match) => `${file}: ${match[1]}`));
check("(f) no fixed drop-down choice on the Small Claims pages is longer than a phone's box shows (30 characters)", longOptions.length === 0, longOptions.join("\n      "));
// A chosen drop-down answer shows once, in full, with Change, never a cut-off box beside a copy of it (live run of #646 on a
// phone, rule (f): "Vehicle accident property damage -- direct claim ..." twice). The box comes back only on Change.
check("(f) a chosen drop-down answer shows once, in full, with Change (no box beside a copy of it)", /if \(chosen && !changing\.has\(field\)\)/.test(questionsPage) && /data-testid=\{`flow-answer-chosen-\$\{field\}`\}/.test(questionsPage) && /data-testid=\{`flow-answer-change-\$\{field\}`\}/.test(questionsPage) && !/flow-answer-chosen-\$\{field\}`\}[^\n]*sm:hidden/.test(questionsPage));

// (g) Page 2 and the case page.
const doubledWord = (text: string) => /\b(\w+) \1\b/i.exec(text)?.[0] ?? null;
const siteSentences: string[] = [...Object.values(CARD_TEXT as Record<string, string>), ...Object.values(flowCopy as Record<string, unknown>).filter((value): value is string => typeof value === "string")];
const doubled2 = siteSentences.map(doubledWord).filter(Boolean);
check(`(g) no sentence of the next-step card or the flow doubles a word ("is is"; ${siteSentences.length} read)`, doubled2.length === 0, doubled2.join(", "));
check("(g) one amount format: cents only when there are cents", formatAmount(12500) === "$12,500" && formatAmount(1850.5) === "$1,850.50" && formatAmount(0.05) === "$0.05" && formatRecordedAmount("12500.00") === "$12,500" && formatRecordedAmount("about $10,000") === "about $10,000", `${formatAmount(12500)} ${formatAmount(1850.5)} ${formatRecordedAmount("12500.00")}`);
check("(g) a held amount on every screen reads through it (caseFile.ts slotText)", slotText({ state: "answered", value: 4000 } as Parameters<typeof slotText>[0], (iso) => iso) === "$4,000");
check("(g) and a court form's box keeps its two decimals", formatAmountForForm("12500") === "$12,500.00");
const moneyFormatters = [...tsx, ...tsFiles("src/lib"), ...tsFiles("app")].filter((file) => !/format\/recordedAmount\.ts$/.test(file)).flatMap((file) => [...read(file).matchAll(/`\$\$\{[^`]*toLocaleString\("en-CA", \{ minimumFractionDigits/g)].map(() => file));
check("(g) no screen writes an amount with a formatter of its own", moneyFormatters.length === 0, moneyFormatters.join("\n      "));
const someDays = ["2026-01-01", "2026-02-28", "2026-10-10", "2026-12-10", "2028-03-03"];
check("(g) one date format: a deadline's date is the facts' date with its weekday in front", someDays.every((day) => formatForPerson(day) === `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(`${day}T12:00:00Z`).getUTCDay()]}, ${formatForCourt(day)}`), someDays.map((day) => formatForPerson(day)).join(" | "));
const runtimeDates = tsx.filter((file) => /weekday: "long"/.test(read(file)));
check("(g) no screen writes a date with the runtime's own weekday format", runtimeDates.length === 0, runtimeDates.join(", "));
const dated = { answers: { "sc-date-claim-issued": "2026-04-15", "sc-contractor-completion-date": "2026-04-15" } } as unknown as Parameters<typeof flowAnswerLines>[0];
const caseDates = [...flowAnswerLines(dated).map((line) => line.words), extraHeld(dated!, "completionDate")?.words];
check("(g) a date answered on page 1 shows in the one date format on page 2, never \"2026-04-15\"", caseDates.filter((words) => words === formatForPerson("2026-04-15")).length === 2 && !caseDates.includes("2026-04-15"), JSON.stringify(caseDates));
// C2 (round of 15 Dec 2026; owner, 16 Dec 2026): one date format a person reads on a screen, "Tuesday, December 22, 2026"; a
// court document keeps "December 22, 2026". The owner is dates.ts formatForPerson; the two copies it replaced are gone.
check("(g) C2: formatForPerson writes a day with its weekday, a month or a year as it is, and leaves anything else alone", formatForPerson("2026-12-22") === "Tuesday, December 22, 2026" && formatForPerson("2026-12-01", "month") === "December 2026" && formatForPerson("2026-01-01", "year") === "2026" && formatForPerson("not a date") === "not a date" && formatForPerson("2026-02-30") === "2026-02-30");
check("(g) C2: a saved moment is its Ontario day, and a day alone is that day (never the evening before)", formatMomentForPerson("2026-12-22") === "Tuesday, December 22, 2026" && formatMomentForPerson("2026-12-23T03:30:00Z") === "Tuesday, December 22, 2026" && formatMomentForPerson(null) === "" && formatMomentForPerson("garbage") === "");
check("(g) C2: the copies are deleted (holidays.ts formatLongDate, CaseHomeContext.tsx formatDate, StageAnswerPanel.tsx formatIso)", !/export function formatLongDate\b/.test(read("src/lib/case-system/deadlines/holidays.ts")) && !/export function formatDate\b/.test(read("app/cases/_components/CaseHomeContext.tsx")) && !/\bformatIso\b/.test(read("app/builder/_components/StageAnswerPanel.tsx")));
// A screen never writes a date the court's way or the runtime's way. Declared: a box the person types in keeps the words they
// type (its value and its example are read back by the date reader).
const TYPED_VALUES: Record<string, string> = {
  "app/_components/SituationQuestions.tsx": "the day they received or were served with the papers: the box's value and its example",
  "app/builder/_components/FamilyIntake.tsx": "the served date put in the Family form's box as its starting value",
  // E4 (round of 15 Dec 2026): "Change" opens with the held day in its box, in the box's own example format.
  "app/_components/ChangeAnswer.tsx": "the held day put in Change's text box as its starting value (read back by the date reader)",
};
const courtOnScreens = tsx.filter((file) => !TYPED_VALUES[file] && (/\bformatForCourt\(/.test(read(file)) || /toLocaleDateString\(/.test(read(file))));
check("(g) C2: no screen writes a date with formatForCourt or toLocaleDateString (each typed value declared)", courtOnScreens.length === 0, courtOnScreens.join(", "));
check("(g) C2: every declared typed value still writes one (delete a stale declaration)", Object.keys(TYPED_VALUES).every((file) => /\bformatForCourt\(/.test(read(file))));
// A court document never carries the weekday: the drafts and the exhibit book write formatForCourt.
const courtDocs = ["src/lib/case-system/drafts/recordDrafts.ts", "src/lib/case-system/drafts/caseDrafts.ts", "src/lib/case-workspace/exhibitBook.ts"];
check("(g) C2: the drafts and the exhibit book write the court's date, never the screen's", courtDocs.every((file) => !/formatForPerson|formatMomentForPerson|toLocaleDateString/.test(read(file))), courtDocs.filter((file) => /formatForPerson|formatMomentForPerson|toLocaleDateString/.test(read(file))).join(", "));
// (g) Site owner, 4 Dec 2026, item 2: a fact shown on a line of its own begins with a capital ("borrowed $4,000 …",
// "the money was a gift …"), through the one helper, on page 2 and the case page; the held words are never changed.
const asLineCases: [string, string][] = [["borrowed $4,000 from me", "Borrowed $4,000 from me"], ["the money was a gift", "The money was a gift"], ["iPhone screen", "iPhone screen"], ["k@example.ca", "k@example.ca"], ["$2,300", "$2,300"], ["Not known yet", "Not known yet"], ["", ""]];
const asLineWrong = asLineCases.filter(([given, want]) => asLine(given) !== want).map(([given, want]) => `"${given}" -> "${asLine(given)}", want "${want}"`);
check("(g) a fact on a line of its own begins with a capital; \"iPhone\", an email, an amount are left as they are", asLineWrong.length === 0, asLineWrong.join("; "));
const lineScreens = { "src/lib/case-system/flow/reviewLines.ts": /asLine\(slotText\(/, "src/lib/case-system/caseFile/flowAnswers.ts": /: asLine\(words\)/, "app/cases/_components/CaseFilePanel.tsx": /\{asLine\(shownValue\(fact, file(?:, [A-Za-z]+)*\)\)\}/ };
const notThroughAsLine = Object.entries(lineScreens).filter(([file, use]) => !use.test(read(file))).map(([file]) => file);
check("(g) page 2's lines, the Questions page answers and the case page's lines go through asLine", notThroughAsLine.length === 0, notThroughAsLine.join(", "));
// (g) Item 1: the plain saved notice is never drawn, and the band takes no room when it shows nothing. Browser tests wait
// for a save on the band's data-notice attribute, never on words the person cannot see.
const recoveryBand = read("app/_components/IntakeRecovery.tsx");
check("(g) the save band never draws \"Intake saved to your account.\" and takes no room when empty",
  /const words = failed \? failureWords\(.*\) : shownNotice\(notice\);/.test(recoveryBand) && /className=\{showsSomething \? "[^"]*" : "hidden"\}[^>]*data-testid="intake-save-status" data-notice=\{notice\}/.test(recoveryBand) && !/<SavedLine\b/.test(recoveryBand));
const savedTextWaits = readdirSync(path.join(ROOT, "tests/browser"), { recursive: true }).map(String).filter((file) => file.endsWith(".ts")).filter((file) => /intake-save-status"\)(?:, "[^"]*")?\)\.(?:toContainText|toHaveText)\((?:\/[^/]*saved to your account|\/saved\/i|"saved to your account)/.test(read(path.join("tests/browser", file))));
check("(g) no browser test waits for the saved words on the page (they are not drawn)", savedTextWaits.length === 0, savedTextWaits.join(", "));
const builderPage = read("app/builder/page.tsx");
check("(g) page 2 draws no empty notice box above \"Your case, together\"", /\{courtPath === "small-claims" \? null : \(\s*<div className="mb-8 space-y-4">/.test(builderPage) && !/<div className="mb-8 space-y-4">\s*\{[^\n]*courtPath === "small-claims" \? null/.test(builderPage));
const caseLayouts = tsx.filter((file) => file.startsWith("app/cases/") && /General official forms catalogue/.test(read(file)));
check("(g) the case page has no stray \"General legal information · General official forms catalogue\" line", caseLayouts.length === 0, caseLayouts.join(", "));
const results = read("app/builder/_flow/ResultsBlocks.tsx");
// The property, not the line's text: the block's "no entry" line is decided by the one rule (lawAdvice.ts showsNoLawEntry),
// given the law notes below it and the step card shown above it, and that rule says "no entry" only when no law at all is
// shown (the owner's live test of T5, 24 Dec 2026, item 3: it showed under a step card quoting the law).
const noEntryRuled = /showsNoLawEntry\(\{[^}]*lawBelow[^}]*stepShown:/.test(results) && /const lawBelow = results\.notes\.length > 0;/.test(results);
const anyLawShown = [true, false].flatMap((lawBelow) => [true, false].flatMap((stepShown) => [0, 2].map((kept) => ({ kept, lawBelow, stepShown }))));
check("(g) \"no entry for your situation\" only when no law is shown for the case (below it, or the step card's rules)",
  noEntryRuled && anyLawShown.every((shown) => showsNoLawEntry(shown) === (shown.kept === 0 && !shown.lawBelow && !shown.stepShown)));
// Folded on a phone: what is read, never what holds the step's form, fee or deadline, or a button the page needs pressed.
const folded = [...results.matchAll(/<NarrowFold testId="([^"]+)"/g)].map((match) => match[1]);
check(`(g) the Overview's long reading sections (moved from page 2, fix list of 22 Dec 2026) fold on a phone (${folded.join(", ")})`, folded.includes("results-law") && folded.includes("results-sources") && !/<NarrowFold[^>]*>[\s\S]{0,200}(?:NextStepPractical|results-element-have|results-checklist)/.test(results) && /open=\{!narrow\}/.test(read("app/_components/NarrowFold.tsx")));

// (h) The tenancy strip: never "suing in Small Claims Court" above the notice that the matter goes to a tribunal.
check("(h) the situation line is not drawn while the tribunal notice is", /<SituationInline court="small-claims" courtElsewhere=\{suggestion\?\.kind === "out-of-scope"\} \/>/.test(home) && /\{courtElsewhere \? null : <SituationLine /.test(read("app/_components/IntakeRecovery.tsx")));

// (i) Long law text: one plain sentence first, then "Read more" with the rest and the source (site owner, 19 Dec 2026, BIG
// TEST 1 item 9). One fold (ReadMore.tsx): nothing reworded or removed, the split at a sentence end the one splitter finds.
{
  const law = "Under s. 10(1) of the Consumer Protection Act, 2002, the supplier shall not charge more than 10 per cent above the estimate. See r. 8.02 (a). The court may award costs.";
  const folded = readMoreParts(law);
  check("(i) the fold leads with the first sentence only, an abbreviation never cutting it", folded.lead === "Under s. 10(1) of the Consumer Protection Act, 2002, the supplier shall not charge more than 10 per cent above the estimate.");
  check("(i) nothing is reworded or removed: the lead and the rest are the text", `${folded.lead} ${folded.rest}` === law);
  check("(i) one sentence: nothing to fold", readMoreParts("The claim must be served within six months.").rest === "");
  check("(i) a line with its own short name leads with it, its whole text under Read more", JSON.stringify(readMoreParts("Serve it within six months of issue.", "Deadline to serve the claim")) === JSON.stringify({ lead: "Deadline to serve the claim", rest: "Serve it within six months of issue." }));
  const fold = readFileSync("app/_components/ReadMore.tsx", "utf8");
  check("(i) the fold's words are by id, and its source is titled", /\{READ_MORE\}/.test(fold) && /sourceLinkLabel\(sourceUrl, text\)/.test(fold) && /<SourceLink /.test(fold));
  const pageTwo = readFileSync("app/builder/_flow/ResultsBlocks.tsx", "utf8");
  check("(i) page 2's checklist items, law notes and deadlines fold through it", (pageTwo.match(/<ReadMore /g) ?? []).length >= 3 && !/<TermsExplained text=\{line\.text\}/.test(pageTwo));
  const panel = readFileSync("app/builder/_components/IntelligenceOverviewPanel.tsx", "utf8");
  const card = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
  check("(i) the next-step card's step text folds through it, the rules for its sentences inside the fold, never shown whole", /<ReadMore text=\{shownLead\} court=\{court\}[^>]*>\s*\{leadRules\.length \? <SentenceRulesBox entries=\{leadRules\} \/> : null\}\s*<\/ReadMore>/.test(card) && !/<TermsExplained text=\{shownLead\}/.test(card));
  check("(i) the fold keeps a paragraph's line breaks and folds what it is given", /block whitespace-pre-line/.test(fold) && /\{children\}/.test(fold) && /parts\.rest \|\| source \|\| children/.test(fold));
  check("(i) the overview panel keeps no fold of its own",!/function LongText/.test(panel) && !/>Read more</.test(panel) && /<ReadMore /.test(panel));
}

// (j) One filled button per screen, the next thing to do (site owner, 21 Dec 2026, decision 3). The live run counts what each screen
// shows (rules.ts "(main) one filled button"); here, the code's side: a pressed choice is never filled anywhere; the Overview's one
// filled control is "Go to your next step"; the next-step card, the bar, the strategy section and the Forms cards draw none.
{
  const FILLED = /bg-\[#(?:2f7d67|10231f|16302b)\][^"`]*text-white|text-white[^"`]*bg-\[#(?:2f7d67|10231f|16302b)\]/g;
  const appFiles = (dir: string): string[] => readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? appFiles(`${dir}/${entry.name}`) : /\.tsx$/.test(entry.name) ? [`${dir}/${entry.name}`] : []);
  const pressedFilled = appFiles("app").filter((file) => /aria-pressed:bg-\[#(?:2f7d67|10231f|16302b)\]|aria-pressed:text-white/.test(read(file)));
  check("(j) a pressed choice is tinted, never filled, on every screen", pressedFilled.length === 0, pressedFilled.join(", "));
  const overview = read("app/cases/[id]/page.tsx");
  const overviewFilled = overview.split("\n").filter((line) => new RegExp(FILLED.source).test(line));
  check("(j) the Overview's one filled control is \"Go to your next step\"", overviewFilled.length === 1 && /data-testid="go-to-next-step"[^>]*>\{GO_TO_NEXT_STEP\}/.test(overviewFilled[0]), overviewFilled.join(" | "));
  check("(j) its words are the owner's", read("src/lib/case-system/copy/caseWords.ts").includes(`export const GO_TO_NEXT_STEP = "Go to your next step";`));
  for (const file of ["app/builder/_components/StageAnswerPanel.tsx", "app/_components/PreparationBar.tsx", "app/_components/StrategyPanel.tsx", "app/_components/CaseStrategySection.tsx", "app/forms/FormsWorkspace.tsx", "app/_components/UseSuggestion.tsx"]) {
    const found = read(file).match(FILLED) ?? [];
    check(`(j) ${file} draws no filled button (it shows on screens whose one filled button is another)`, found.length === 0, found.join(" | "));
  }
  // Every filled control a screen can draw, through what its page imports (app/ files only): the Overview's one is "Go to your
  // next step", page 2's one is "Yes, this is right". The batch run of 21 Dec 2026 (50881388642) found "Check my case file",
  // "Open your case page" and "Done" still filled, on components a file list here did not name, so the screens are followed
  // through their imports: a new component with a filled button fails here.
  const resolveImport = (from: string, spec: string): string | null => {
    const base = spec.startsWith("@/") ? spec.slice(2) : spec.startsWith(".") ? path.posix.join(path.posix.dirname(from), spec) : null;
    if (!base || !base.startsWith("app/")) return null;
    for (const candidate of [`${base}.tsx`, `${base}/index.tsx`, base]) if (/\.tsx$/.test(candidate) && existsSync(path.join(ROOT, candidate))) return candidate;
    return null;
  };
  // Only the components a file draws ("<Name"), never a file imported for a helper or a hook (IntakeRecovery, GuidedFormChat),
  // whose buttons show on other screens.
  const closure = (root: string): string[] => {
    const seen = new Set<string>([root]);
    const queue = [root];
    while (queue.length) {
      const file = queue.shift()!;
      const text = read(file);
      for (const match of text.matchAll(/import\s+(?:type\s+)?([\w$]+)?\s*,?\s*(?:\{([^}]*)\})?\s*from\s+["']([^"']+)["']/g)) {
        const names = [match[1], ...(match[2] ?? "").split(",").map((part) => part.trim().split(/\s+as\s+/).pop()?.trim())].filter((name): name is string => Boolean(name) && /^[A-Z]/.test(name!));
        if (!names.some((name) => new RegExp(`<${name}(?![\\w$])`).test(text))) continue;
        const next = resolveImport(file, match[3]);
        if (next && !seen.has(next)) { seen.add(next); queue.push(next); }
      }
    }
    return [...seen];
  };
  const filledIn = (files: readonly string[]) => files.flatMap((file) => read(file).split("\n").map((line, index) => ({ file, line, index })).filter(({ line }) => new RegExp(FILLED.source).test(line)));
  // Page 2 is the facts and one button since the fix list of 22 Dec 2026 (items 2 and 3): "Yes, this is right" while anything
  // waits, and, once folded, "Go to your next step" in its place (two views, one filled control each). The step card, the
  // checklist and the evidence are the Overview's, so they are read through its imports.
  // The owner's round of 25 Dec 2026, item 7, and decision 1 on #946: in a filled Form 7A or 9A opened on the step card, a
  // checked draft waiting to be chosen makes "Use these reasons" (reasons-draft-use) the next thing to do, so the filled
  // button; "Go to your next step" is outlined while it waits (checked just below: never both filled at once).
  for (const [screen, roots, mains] of [["the Overview", ["app/cases/[id]/page.tsx"], ["go-to-next-step", "reasons-draft-use"]], ["page 2 (\"Your case, together\": the facts, then folded)", ["app/builder/_flow/CaseTogether.tsx"], ["story-confirm-yes", "together-next-step"]]] as const) {
    const files = [...new Set(roots.flatMap(closure))];
    const filled = filledIn(files);
    const mainOf = ({ file, index }: { file: string; index: number }) => mains.find((main) => read(file).split("\n").slice(Math.max(0, index - 4), index + 1).join(" ").includes(`data-testid="${main}"`));
    const others = filled.filter((line) => !mainOf(line));
    const each = mains.map((main) => filled.filter((line) => mainOf(line) === main).length);
    check(`(j) ${screen}: every filled control drawn through its ${files.length} imported files is its one, [${mains.join("] or [")}], each once`, each.every((count) => count === 1) && others.length === 0, [...others.map(({ file, index }) => `${file}:${index + 1}`), ...mains.filter((_, i) => each[i] !== 1).map((main, i) => `[${main}] drawn ${each[i]} times`)].join(", "));
  }
  // Never two at once (decision 1 on #946): "Use these reasons" is drawn only while a draft is offered; FilledFormFromCase
  // tells the page so (DraftWaitingContext, from ReasonsDraft's onOffered, cleared when the form closes); the Overview's link
  // is filled only while nothing waits, outlined otherwise.
  {
    const goLine = overview.split("\n").find((line) => /data-testid="go-to-next-step"/.test(line)) ?? "";
    const draft = read("app/_components/ReasonsDraft.tsx");
    const fillFrom = read("app/_components/FillFromCase.tsx");
    const classes = /className=\{draftWaiting \? "([^"]*)" : "([^"]*)"\}/.exec(goLine);
    const isFilled = (words: string) => new RegExp(FILLED.source).test(words);
    check("(j) the Overview's \"Go to your next step\" is filled only while no drafted reason waits, outlined while one does (decision 1 on #946)",
      Boolean(classes) && !isFilled(classes?.[1] ?? "") && isFilled(classes?.[2] ?? "") && /useContext\(DraftWaitingContext\)\?\.waiting/.test(overview), goLine.trim().slice(0, 300));
    check("(j) \"Use these reasons\" is drawn only while a draft is offered, and the page is told while it is (FilledFormFromCase sets DraftWaitingContext from onOffered, cleared when the form closes)",
      /\{offered \? \([\s\S]*data-testid="reasons-draft-use"/.test(draft) && /onOffered\?\.\(Boolean\(offered\) && !chosen\)/.test(draft)
        && /useEffect\(\(\) => \{ setWaiting\?\.\(offered\); \}, \[offered, setWaiting\]\)/.test(fillFrom) && /useEffect\(\(\) => \(\) => setWaiting\?\.\(false\), \[setWaiting\]\)/.test(fillFrom));
  }
  const openCase = read("app/builder/page.tsx").split("\n").filter((line) => /data-testid="open-case-home"/.test(line));
  check("(j) page 2's \"Open your case page\" (the builder's own copy) is outlined, not filled", openCase.length === 1 && !new RegExp(FILLED.source).test(openCase[0]), openCase.join(" | "));
}

void standInChecks.then(() => {
  console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll screen-fault checks passed.");
  process.exit(failed ? 1 : 0);
});
