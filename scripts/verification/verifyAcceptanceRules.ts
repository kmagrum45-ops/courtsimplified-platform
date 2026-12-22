/**
 * THE ACCEPTANCE SCRIPT'S RULES CATCH WHAT THE PERSON SAW (site owner, 27 Nov 2026, item J), without a browser.
 *
 * What it checks: the pure rules the browser script applies to each screen's visible text
 * (tests/browser/acceptance/rules.ts) flag the real findings of the 27 Nov browser test, word for word, and stay quiet on
 * text that has none of them:
 *   1. the doc's `json` blocks parse, each story has an id, a story text and stated facts, and story 7 forbids the five
 *      strings the owner named (newspaper, broadcast, s. 111, set-off, Landlord and Tenant Board);
 *   2. rule (g): "Confirmed from the story: What you're asking the court to order: I want my $4,000 paid back." on story 8
 *      is flagged (the story never says it), a value the story does say is not, and a "From your story" quote not in the
 *      story is flagged;
 *   3. rule (f): a sentence of 60+ characters twice on one screen, and one source twice in the source list, are flagged;
 *      one section cited by different statements is not (site owner, 28 Nov 2026);
 *   4. rule (b): "When it happened: February 10, 2026" asks a date the contractor story states;
 *   5. rule (c): the raw timeout the #567 run showed ("signal timed out") and the other raw errors are flagged, and
 *      "null" as a whole word is, while "annulled" is not;
 *   6. the four script defects the 27 Nov baseline showed stay fixed (T6-08, T5-01, story 3 amount and month), and the
 *      invented goal is still caught;
 *   7. the owner's rules of 27 Nov: (c) per court start, (i) kept, (j) one notice, (k) account details once, (l) checklist
 *      prefilled (an item missing from the checklist fails, never passes), and story 9's contract price;
 *   8. the six Chrome findings no rule caught, on the words Chrome saw: cards read (I1a), (o) a question twice and "not
 *      asked again" above its question (I1c), (n) (I2c), (p) the story in a box (I1f), (q) (I1j), (r), (c) first screen
 *      (I2i) and new flow (I2k), (k) the "(you):" boxes, and story 8's typed outcome and own details;
 *   9. rule (g) as set on 27 Nov: a paraphrase of a stated fact passes; a goal, a kind, a question shown as a fact fail;
 *  10. (11 in the file) the Chrome findings on #580 (29 Nov 2026), on Chrome's own words: (i) every answer on its fact's
 *      line and "I don't know yet" as not known (A, B), (b) the exact words and the contractor told (C), (k) own details
 *      asked zero times in a second case (D), (r) the same labels on every run (E), (g) a kind's title is not from the
 *      story (F), (c) ignores capitals (H), and (u) the person's role (I).
 *  11. (i) a chosen combined kind is kept when its approved part name is shown (round 3.5), and a name not its own fails.
 * What failure it exists to catch: a rule that quietly stops catching the thing it was written for, so the acceptance
 * script passes while the person's screen still shows the problem.
 *
 * Costs nothing. Run: npm run test:acceptance-rules
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { RESULTS_NO_KIND } from "../../src/lib/case-system/copy/flowCopy";
import { STEP_PRACTICAL } from "../../src/lib/content-library/nextStepPractical";
import { oneFilledButton, deadlineProblems, stageLineProblems, isoOfWords, loadingAboveContent, feeAlone, lowercaseLines, suedSpokenToAsSuing, answerKeyRows, askedPart, ASKS, keyFor, cardsOn, checklistOrKindLine, DOC, doubleControls, duplicatesOn, forbiddenOn, journeysOf, keptProblems, kindShownAs, NEVER_SHOWN_ANYWHERE, neverShownFor, notAnsweredButAnswered, noticeProblems, offeredValue, OWN_DETAILS, carriedFromCaseProblems, prefilledProblems, questionTwice, screenRows, storyLabelProblems, storyLabelSplit, storyTwice, understoodLabels, answersShownProblems, labelsStableProblems, type SavedScreen } from "../../tests/browser/acceptance/rules";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : ` -- ${detail}`}`);
};

// 1. The doc.
const journeys = journeysOf(readFileSync(DOC, "utf8"));
check("the doc's stories parse (six existing, 7, 8, 8b, 9)", ["1", "2", "3", "4", "5", "6", "7", "8", "8b", "9"].every((id) => journeys.some((j) => j.id === id)), journeys.map((j) => j.id).join(","));
check("every story has its text and the facts it states", journeys.every((j) => j.story.length > 40 && Object.keys(j.stated).length > 0));
// A stated fact with no question words would never be checked by rule (b): it would look covered and catch nothing.
const inert = journeys.flatMap((j) => Object.keys(j.stated).filter((fact) => !ASKS[fact]).map((fact) => `${j.id}:${fact}`));
check("every stated fact has its question words (rule (b) can check it)", inert.length === 0, inert.join(", "));
check("story 9 states \"$6,000 paid up front\" (site owner, 27 Nov 2026)", Boolean(journeys.find((j) => j.id === "9")?.stated.paidUpFront));
check("each stated fact's words are in its story", journeys.every((j) => Object.values(j.stated).every((value) => new RegExp(value, "i").test(j.story))), journeys.flatMap((j) => Object.entries(j.stated).filter(([, v]) => !new RegExp(v, "i").test(j.story)).map(([k]) => `${j.id}:${k}`)).join(", "));
const seven = journeys.find((j) => j.id === "7");
check("story 7 forbids the five strings the owner named", ["newspaper", "broadcast", "s. 111", "set-off", "Landlord and Tenant Board"].every((s) => seven?.neverShown.includes(s)));

// 2. Rule (g): the invented goal (browser test of 27 Nov 2026, Test 1).
const eight = journeys.find((j) => j.id === "8")!;
const invented = "Confirmed from the story:\n• What you're asking the court to order: I want my $4,000 paid back.\n";
check("the invented goal is flagged", storyLabelProblems(invented, eight.story).length > 0, JSON.stringify(storyLabelProblems(invented, eight.story)));
check("a value the story says is not flagged", storyLabelProblems("Confirmed from the story:\n• Amount: $4,000\n• Date: March 3, 2026\n", eight.story).length === 0, JSON.stringify(storyLabelProblems("Confirmed from the story:\n• Amount: $4,000\n• Date: March 3, 2026\n", eight.story)));
check("a quote not in the story is flagged", storyLabelProblems("From your story: “I want my $4,000 paid back”", eight.story).length > 0);
check("a quote in the story is not flagged", storyLabelProblems("From your story: “I texted him twice asking for the money”", eight.story).length === 0);

// 3. Rule (f): duplicates on one screen.
const paragraph = "Initial questions establish your situation, side, what has happened and what you want to do next.";
check("a 60+ character sentence twice on one screen is flagged", duplicatesOn(`${paragraph}\nHere is what we have\n${paragraph}`).length > 0);
check("the same sentence once is not", duplicatesOn(`${paragraph}\nHere is what we have`).length === 0);
check("(f) two clauses or paragraphs of one rule are two citations, not a duplicate", duplicatesOn("O. Reg. 258/98, r. 8.02 (a). O. Reg. 258/98, r. 8.02 (b). O. Reg. 332/16 (Small Claims Court fees), s. 1 (2), para. 1. O. Reg. 332/16 (Small Claims Court fees), s. 1 (2), para. 2.").length === 0, JSON.stringify(duplicatesOn("O. Reg. 258/98, r. 8.02 (a). O. Reg. 258/98, r. 8.02 (b). O. Reg. 332/16 (Small Claims Court fees), s. 1 (2), para. 1. O. Reg. 332/16 (Small Claims Court fees), s. 1 (2), para. 2.")));
// Site owner, 28 Nov 2026: each statement keeps its own source. One section cited by different statements is allowed; the
// same sentence twice, or the same source twice in the one source list, still fails.
check("(f) one section cited by two different statements is allowed", duplicatesOn("An occupier owes a duty of care (s. 3(1)).\nThe duty in s. 3(1) covers the condition of the premises.\nGrant v. Torstar Corp., 2009 SCC 61, lists three things.\nIn Grant v. Torstar Corp., 2009 SCC 61, the court recognized a defence.").length === 0);
check("(f) the same sentence twice still fails, its citation with it", duplicatesOn("Under s. 3(1) of the Occupiers' Liability Act, an occupier owes a duty to take care.\nOther words.\nUnder s. 3(1) of the Occupiers' Liability Act, an occupier owes a duty to take care.").length > 0);
check("(f) the same source twice in the source list fails", duplicatesOn("Some text.\nSources\nhttps://www.ontario.ca/laws/statute/90o02 (verified 2026-10-07)\nhttps://www.ontario.ca/laws/statute/90o02\nCourtSimplified").length > 0);
check("(f) two different sources in the list pass", duplicatesOn("Sources\nhttps://www.ontario.ca/laws/statute/90o02\nhttps://www.ontario.ca/laws/statute/02l24\nCourtSimplified").length === 0);
check("(f) a citation line twice in the source list fails", duplicatesOn("Sources\nOccupiers' Liability Act, s. 3(1)\nOccupiers' Liability Act, s. 3(1)\nCourtSimplified").length > 0);
check("a citation once is not", duplicatesOn("Rules of the Small Claims Court, O. Reg. 258/98, r. 7.01 (1).").length === 0);

// 4. Rule (b): the contractor story's date asked as a card (browser test of 27 Nov 2026, Test 3).
const nine = journeys.find((j) => j.id === "9")!;
check("\"When it happened: February 10, 2026\" asks a date the story states", Boolean(nine.stated.whenHappened) && ASKS.whenHappened.test("When it happened: February 10, 2026"));

// 5. Rule (c): raw errors (site owner, 27 Nov 2026, item D).
check("the raw timeout message is flagged", forbiddenOn("That could not be saved: signal timed out", NEVER_SHOWN_ANYWHERE).includes("signal timed out"));
check("every raw error string is flagged", ["AbortError", "Error: x", "undefined", "[object Object]", "null", "elementStateMap"].every((t) => forbiddenOn(t, NEVER_SHOWN_ANYWHERE).length > 0));
check("\"annulled\" is not \"null\"", forbiddenOn("The order was annulled.", NEVER_SHOWN_ANYWHERE).length === 0, JSON.stringify(forbiddenOn("The order was annulled.", NEVER_SHOWN_ANYWHERE)));

// 6. Script defects the 27 Nov baseline showed (rows that failed on the script, not the site).
check("(b) \"Has the other party been formally served…\" does not ask who the other party is (T6-08)", !ASKS.otherParty.test("Has the other party been formally served with the claim, and do you have a completed Affidavit of Service (Form 8A)?"));
check("(b) \"Who is the other party?\" still does", ASKS.otherParty.test("Who is the other party?") && ASKS.otherParty.test("What is the other party's name?"));
check("(b) the court office question asks where the claim was filed (finding 5: story 6 states it)", ASKS.filedWhere.test("Which court office is the claim filed at? It is named at the top of the claim."));
check("(b) a \"Why we ask\" explanation is not a question (T5-01)", askedPart("Are you also making a claim? Why we ask: A defendant can bring their own claim against the plaintiff") === "Are you also making a claim?");
check("(b) \"When were you served?\" asks the served date", ASKS.servedDate.test("When were you served with the claim?"));
const three = journeys.find((j) => j.id === "3")!;
check("(g) \"$10,000.00\" and \"September 14, 2025\" are the story's \"10000 dollars\" and \"sept 14 2025\" (story 3)", storyLabelProblems("Confirmed from the story:\n• The amount: $10,000.00\n• When it happened: September 14, 2025\n", three.story).length === 0, JSON.stringify(storyLabelProblems("Confirmed from the story:\n• The amount: $10,000.00\n• When it happened: September 14, 2025\n", three.story)));
check("(g) the invented goal is still flagged after the amount and month reading", storyLabelProblems(invented, eight.story).length > 0);

// 7. The new rules (site owner, 27 Nov 2026).
check("(c) every nothing-filed story forbids \"Claim filed\"; a served story does not", neverShownFor(eight).includes("Claim filed") && !neverShownFor(journeys.find((j) => j.id === "5")!).includes("Claim filed"));
check("(j) a notice twice on the body is flagged; once is not", noticeProblems("CourtSimplified is not a law firm.\nText\nCourtSimplified is not a law firm.").length === 1 && noticeProblems("CourtSimplified is not a law firm.").length === 0);
const nineJ = journeys.find((j) => j.id === "9")!;
check("(l) story 9's covered item listed as still to add is flagged", prefilledProblems(nineJ, ["The work was not of a reasonably acceptable quality, or was not finished"], "Preparing… The work was not of a reasonably acceptable quality, or was not finished").length === 1);
check("(l) the same item off the list passes", prefilledProblems(nineJ, ["An agreement for the work"], "Already in your case: The work was not of a reasonably acceptable quality, or was not finished").length === 0);
check("(l) an item missing from the checklist altogether is flagged, never passed", prefilledProblems(nineJ, [], "Preparing your Plaintiff's Claim").length === 1);
check("story 9 states the contract price, not an amount claimed", Boolean(nineJ.stated.contractPrice) && !nineJ.stated.amount);
const screenOf = (questions: string[], emptyFields: string[] = []): SavedScreen => ({ step: "T", screen: "s", text: "", bodyWithoutFooter: "", questions, emptyFields, console: [] });
// (k) A new case never takes anything from another case (site owner, 10 Dec 2026, round 0.2): story 8's own details on a
// story 8b screen, in its text or a box, fail; the second case asking them is expected now; a shared city is not a carry.
{
  const first = { firstName: "Testplaintiff", lastName: "Acceptance", street: "100 Test Street", city: "Ottawa", postalCode: "K1A 0A1" };
  const onScreen = (text: string, fieldValues: string[] = []): SavedScreen => ({ ...screenOf([]), text, fieldValues });
  check("(k) the first case's street on the second case's screen fails", carriedFromCaseProblems(first, [onScreen("You: 100 Test Street")]).length === 1);
  check("(k) the first case's postal code held in a box fails", carriedFromCaseProblems(first, [onScreen("", ["K1A 0A1"])]).length === 1);
  check("(k) the second case asking the person's own name passes", carriedFromCaseProblems(first, [{ ...screenOf(["What is your full name?"], ["First name"]) }]).length === 0);
  check("(k) the same city named in the second case's own story is not a carry", carriedFromCaseProblems(first, [onScreen("I live in Ottawa.")]).length === 0);
  // Phone run of #723: Form 14B's title on the Forms page is not the last name "Acceptance" carried over.
  check("(k) a form title holding the last name as a word is not a carry", carriedFromCaseProblems(first, [onScreen("FORM 14B\nAcceptance of Offer to Settle")]).length === 0);
  check("(k) the last name held in a box fails", carriedFromCaseProblems(first, [onScreen("", ["Acceptance"])]).length === 1);
  check("(k) the whole name in the text fails", carriedFromCaseProblems(first, [onScreen("You: Testplaintiff Acceptance")]).length === 1);
}
// (D) One deadline on every page (round of 10 Dec 2026, 1.1): T1's header gave "If … is right" August 15, 2028 while the
// Timeline said none could be worked out.
{
  const conditional = (screen: string, day: string) => ({ screen, shown: [{ day, id: null, ifRight: true }], saysNone: false });
  check("(D) the Timeline saying none while the header shows a deadline fails", deadlineProblems([conditional("Forms page", "2028-08-15"), { screen: "Timeline deadlines", shown: [], saysNone: true }]).length === 1);
  check("(D) the same \"If … is right\" day on every page passes", deadlineProblems([conditional("Forms page", "2028-08-15"), conditional("Timeline deadlines", "2028-08-15"), conditional("Dashboard", "2028-08-15")]).length === 0);
  check("(D) two \"If … is right\" days fail", deadlineProblems([conditional("Forms page", "2028-08-15"), conditional("Dashboard", "2026-08-15")]).length === 1);
  const counted = (screen: string, day: string) => ({ screen, shown: [{ day, id: "deadline:basic-limitation-claim-drafted", ifRight: false }], saysNone: false });
  check("(D) one deadline on two days fails; the same day passes", deadlineProblems([counted("Case page", "2028-03-03"), counted("Case file page", "2028-03-04")]).length === 1 && deadlineProblems([counted("Case page", "2028-03-03"), counted("Case file page", "2028-03-03")]).length === 0);
  check("(D) a page showing fewer deadlines than another passes (the header shows only the conditional one)", deadlineProblems([{ screen: "Case file page", shown: [{ day: "2028-03-03", id: "a", ifRight: false }, { day: "2026-12-11", id: "b", ifRight: false }], saysNone: false }, { screen: "Dashboard", shown: [], saysNone: false }]).length === 0);
  check("(D) every page saying none passes", deadlineProblems([{ screen: "Timeline deadlines", shown: [], saysNone: true }, { screen: "Case file page", shown: [], saysNone: true }]).length === 0);
}
check("(i) an answer missing from a screen is flagged; one shown is not", keptProblems([{ what: "Amount", value: "$4,000", where: "chat-yes" }], "Amount: $4,000.00").length === 0 && keptProblems([{ what: "I have this: x", value: "The screenshots and the emails I kept", where: "checklist-have" }], "nothing here").length === 1);
check("(i) a \"from your story\" row's value is read without its buttons", offeredValue("Amount: $4,000\nYes\nNo\nI'm not sure").value === "$4,000");

// 8. The six Chrome findings no rule caught (site owner, 27 Nov 2026), each on the words Chrome saw.
check("cards: \"When it happened / January 2026 / Yes / No, that's not right / I'm not sure\" is read as a card (I1a)", cardsOn("Here's what I understood\nWhen it happened\n\nJanuary 2026\n\nYes\nNo, that's not right\nI'm not sure\n\nFrom your story: “x”").includes("When it happened: January 2026"));
check("(o) the same short question twice on one screen fails", questionTwice("When did it happen?\nsome text\nWhen did it happen?").length === 1 && questionTwice("When did it happen?").length === 0);
check("(o) \"not asked again\" above its own question fails (I1c kind)", questionTwice("Kind of claim: A loan or debt (your answer already given; it is not asked again)\nWhat kind of dispute is this?").length === 1);
check("(n) \"Not answered yet\" next to \"Answered: January 2026\" fails (I2c)", notAnsweredButAnswered("When it happened: Not answered yet: add it when you know. Add it\nAnswered: January 2026. You can change it here.").length === 1);
check("(n) \"Not answered yet\" beside \"I do not know yet\" passes", notAnsweredButAnswered("When it happened: Not answered yet\nWhen it happened: I do not know yet").length === 0);
// The site's words for a fact not known are "Not known yet" since 30 Nov 2026 (rule (i)): rule (n) reads them too.
check("(n) \"Not known yet\" while the same screen shows the fact answered fails", notAnsweredButAnswered("Amount: Not known yet\nAmount: $4,000").length === 1);
check("(n) \"Not known yet\" beside \"Not known yet\" again is not an answer", notAnsweredButAnswered("Amount: Not known yet\nAmount: Not known yet").length === 0);
check("(p) the story's first sentence in the text and again in a box fails (I1f)", storyTwice(eight.story, `Your story\n${eight.story}`, [eight.story]).length === 1 && storyTwice(eight.story, `Your story\n${eight.story}`).length === 0);
check("(q) \"Not right\" and \"Yes, that's right\" on one card fails (I1j)", doubleControls("From your story we found:\nWhat the contractor agreed to do\nNot right\nIs this right?\nYes, that's right").length === 1 && doubleControls("From your story we found:\nWhat the contractor agreed to do\nIs this right?\nYes, that's right").length === 0);
check("(r) the Understood labels are read in order", JSON.stringify(understoodLabels("Here is what we understood\n\nsummary\n\nLOAN AMOUNT\n$3,000\nRECORD OF PAYMENT\nNone\nThis is our reading")) === JSON.stringify(["LOAN AMOUNT", "RECORD OF PAYMENT"]));
check("(c) \"Intake saved to your account\" on a first screen fails (I2i)", screenRows(eight, { step: "T8-01", screen: "Home", text: "Intake saved to your account.", bodyWithoutFooter: "", questions: [], emptyFields: [], console: [] }).some((r) => r.rule === "(c) never shown" && !r.pass));
// Item 3 (site owner, 4 Dec 2026): the time-ran-out line is the fact and its date, or "more than N days" with no date.
check("(stage line) \"Defence period missed\" fails; the counted line with its date and the no-date line pass; a running step's title passes",
  stageLineProblems("Where you are: Defence period missed, not yet noted in default Open this step").length === 1
  && stageLineProblems("Where you are: the 20 days to serve and file a defence have passed").length === 1
  && stageLineProblems("Where you are: the 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served)\nWhere you are: more than 20 days have passed since you were served\nWhere you are: Served, time to defend still running").length === 0);
// Decision 2 (4 Dec 2026): the stage line never disagrees with the dates on the same page, and is never left out.
const servedCard = (where: string, deadline: string) => `YOUR NEXT STEP\n${where}\nServe a defence on every other party and file it. ${deadline}`;
check("(stage line) the two dates pass beside a last day still to come; fail beside the same day marked passed",
  stageLineProblems(servedCard("Where you are: you were served on November 2, 2026. The 20 days end on November 23, 2026.", "Based on the date you gave us, the last day for this is Monday, November 23, 2026.")).length === 0
  && stageLineProblems(servedCard("Where you are: you were served on November 2, 2026. The 20 days end on November 23, 2026.", "Based on the date you gave us, the last day for this is Monday, November 23, 2026. That date has already passed.")).length === 1);
check("(stage line) \"time to defend still running\" beside a passed date fails (the line was left out: the #465 fault); beside a date to come it passes",
  stageLineProblems(servedCard("Where you are: Served with a claim, time to defend still running", "the last day for this is Monday, November 23, 2026. That date has already passed.")).length === 1
  && stageLineProblems(servedCard("Where you are: Served with a claim, time to defend still running", "the last day for this is Monday, November 23, 2026.")).length === 0);
check("(stage line) \"have passed\" and \"end on\" on one page fail; a card with no \"Where you are\" line fails; the section heading \"Your next step\" is not a card",
  stageLineProblems("Where you are: the 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served)\nWhere you are: you were served on November 2, 2026. The 20 days end on November 23, 2026.").length === 1
  && stageLineProblems("YOUR NEXT STEP\nServe a defence on every other party.").length === 1
  && stageLineProblems("Your next step\nWhat happens next at your exact step\nYOUR NEXT STEP\nWhere you are: Served with a claim, time to defend still running").length === 0);
// Decision 2, every page (4 Dec 2026): the case page's "Where the case is" against the day served the page shows and the
// day it was captured. Story 17's case page on main (captured December 4) said "time to defend still running" beside
// "served November 2, 2026".
const casePage = "You're being sued in Small Claims Court · Plaintiff’s Claim (Form 7A) · served November 2, 2026 · Change\nWhere the case is\nServed with a claim, time to defend still running Change";
check("(stage line) a case page saying \"still running\" 32 days after the day served fails; 8 days after, it passes; with no capture day, nothing is judged",
  stageLineProblems(casePage, "2026-12-04").length === 1 && stageLineProblems(casePage, "2026-11-10").length === 0 && stageLineProblems(casePage).length === 0);
check("(stage line) \"have passed (counted from November 2, 2026)\" fails on November 10 and passes on December 4; \"end on December 10\" passes on December 4 and fails on December 20",
  stageLineProblems("Where the case is\nThe 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served)", "2026-11-10").length === 1
  && stageLineProblems("Where the case is\nThe 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served)", "2026-12-04").length === 0
  && stageLineProblems("Where you are: you were served on November 20, 2026. The 20 days end on December 10, 2026.", "2026-12-04").length === 0
  && stageLineProblems("Where you are: you were served on November 20, 2026. The 20 days end on December 10, 2026.", "2026-12-20").length === 1);
// C2 (site owner, 16 Dec 2026): screens write each day with its weekday. The same lines with the weekday are judged the
// same way: a weekday is never read as a line out of its shapes, and the day after it is still counted from.
const casePageWeekday = casePage.replace("served November 2, 2026", "served Monday, November 2, 2026");
check("(stage line) with the weekday: the counted and two-date lines pass their shapes; \"still running\" 32 days after \"served Monday, November 2, 2026\" fails; the counted and end days are still read",
  stageLineProblems("Where you are: the 20 days to serve and file a defence have passed (counted from Monday, November 2, 2026, the day you were served)").length === 0
  && stageLineProblems(servedCard("Where you are: you were served on Monday, November 2, 2026. The 20 days end on Monday, November 23, 2026.", "the last day for this is Monday, November 23, 2026.")).length === 0
  && stageLineProblems(casePageWeekday, "2026-12-04").length === 1 && stageLineProblems(casePageWeekday, "2026-11-10").length === 0
  && stageLineProblems("Where the case is\nThe 20 days to serve and file a defence have passed (counted from Monday, November 2, 2026, the day you were served)", "2026-11-10").length === 1
  && stageLineProblems("Where you are: you were served on Friday, November 20, 2026. The 20 days end on Thursday, December 10, 2026.", "2026-12-20").length === 1);
check("(stage line) dates in words read as the day they name", isoOfWords("November 2, 2026") === "2026-11-02" && isoOfWords("December 10, 2026") === "2026-12-10" && isoOfWords("Nov 2") === null);
// Decision 4 (4 Dec 2026): the #648 phone capture of story 17 fails; a page that is only loading, or has none, passes.
check("(loading) \"Loading…\" above a drawn card fails; a page only loading, or with no loading line, passes",
  loadingAboveContent("Your step: I have been sued — what do I have to do, and by when?\nLoading…\nYOUR NEXT STEP\nWhere you are: the 20 days").length === 1
  && loadingAboveContent("Your step: I have been sued\nLoading…").length === 0
  && loadingAboveContent("YOUR NEXT STEP\nWhere you are: the 20 days").length === 0
  && screenRows(eight, { step: "T8-07", screen: "s", text: "Loading…\nYOUR NEXT STEP", bodyWithoutFooter: "Loading…\nYOUR NEXT STEP", questions: [], emptyFields: [], console: [] }).some((r) => r.rule.startsWith("(loading)") && !r.pass));
// Site owner, 4 Dec 2026, items 1, 2, 4, 5: each new screen rule fails on the fault it was written for and passes the
// words that are right.
check("(c) \"Intake saved to your account\" fails on any page, not only the first (item 1)", screenRows(eight, { step: "T8-07", screen: "Next step: Your case, together", text: "Intake saved to your account.", bodyWithoutFooter: "", questions: [], emptyFields: [], console: [] }).some((r) => r.rule === "(c) never shown" && !r.pass));
check("(band) a save band with no words that still takes room fails; none, or one with words, passes (item 1)", screenRows(eight, { step: "T8-07", screen: "s", text: "", bodyWithoutFooter: "", questions: [], emptyFields: [], console: [], emptyBandPx: 44 }).some((r) => r.rule === "(band) no empty strip" && !r.pass) && screenRows(eight, { step: "T8-07", screen: "s", text: "", bodyWithoutFooter: "", questions: [], emptyFields: [], console: [], emptyBandPx: 0 }).every((r) => r.rule !== "(band) no empty strip" || r.pass));
// Site owner, 21 Dec 2026, decision 3: two filled buttons at once fail, with their words; one or none passes; not measured fails.
check("(main) two filled buttons fail with their words; one or none passes; a screen not measured fails (decision 3)", oneFilledButton(["Go to your next step", "Count my deadline"]).length === 1 && oneFilledButton(["Go to your next step", "Count my deadline"])[0].includes("\"Count my deadline\"") && oneFilledButton(["Yes, this is right"]).length === 0 && oneFilledButton([]).length === 0 && oneFilledButton(undefined).length === 1 && screenRows(eight, { step: "T8-07", screen: "s", text: "x", bodyWithoutFooter: "x", questions: [], emptyFields: [], console: [], filledButtons: ["A", "B"] }).some((r) => r.rule === "(main) one filled button" && !r.pass));
check("(capital) \"borrowed $4,000 …\" on a line fails; a capital, an amount, \"iPhone\" or an email pass (item 2)", lowercaseLines([{ fact: "agreementTerms", text: "WHAT WAS AGREED\nborrowed $4,000 from me\nChange" }]).length === 1 && lowercaseLines([{ fact: "x", text: "WHAT WAS AGREED\nBorrowed $4,000\n$2,300\niPhone 12 screen\nk@example.ca\nChange" }]).length === 0);
check("(fee) a fee sentence alone on a line fails; one inside its step's sentence passes (item 4)", feeAlone("Where you are: Filed in the wrong court\nThe fee to file a notice of motion served on another party is $127.\nThe form").length === 1 && feeAlone("You can bring a motion. The fee to file a notice of motion is $127.").length === 0);
const servedStory = journeys.find((j) => j.start.startsWith("served"))!;
check("(sued) \"where your claim arose\" fails for a person being sued; \"your own claim\" and \"your claim or defence\" pass; a person suing is never checked (item 5)",
  suedSpokenToAsSuing(servedStory, "The right Small Claims court location is the one where your claim arose.").length === 1
  && suedSpokenToAsSuing(servedStory, "Do you have your own claim against the person who sued you? Documents not attached to your claim or defence.").length === 0
  && suedSpokenToAsSuing(eight, "The right Small Claims court location is the one where your claim arose.").length === 0);
check("(c) \"Send my story\" fails in the new flow only (I2k)", screenRows(eight, { step: "T8-03", screen: "s", text: "Send my story", bodyWithoutFooter: "", questions: [], emptyFields: [], console: [], flow: "v2" }).some((r) => r.rule === "(c) never shown" && !r.pass) && screenRows(eight, { step: "T8-03", screen: "s", text: "Send my story", bodyWithoutFooter: "", questions: [], emptyFields: [], console: [], flow: "old" }).every((r) => r.rule !== "(c) never shown" || r.pass));
check("(k) a \"(you): Phone number\" box is one of the person's own details", OWN_DETAILS.test("Plaintiff (you): Phone number"));
check("story 8 types an outcome in its own words and fills its own details", eight.answers?.outcome === "I want my $4,000 back" && eight.answers?.ownDetails === true);
// 9. Rule (g) as set on 27 Nov: a paraphrase of a stated fact passes; a goal, a kind and a question shown as a fact fail.
const split = (line: string, story: string) => storyLabelSplit(`Confirmed from the story:\n• ${line}\n`, story);
check("(g) \"The amount: $1,850.00\" is a paraphrase (story 4)", split("The amount: $1,850.00", journeys.find((j) => j.id === "4")!.story).paraphrase.length + (split("The amount: $1,850.00", journeys.find((j) => j.id === "4")!.story).invented.length === 0 ? 1 : 0) > 0);
check("(g) a goal in the site's words fails even when the story states one (story 1)", split("What you're asking the court to order: Return of my $12,500 deposit", journeys.find((j) => j.id === "1")!.story).invented.length === 1);
check("(g) \"What it's about: A deposit that wasn't returned\" fails as a kind", split("What it's about: A deposit that wasn't returned", journeys.find((j) => j.id === "1")!.story).invented.length === 1);
check("(g) a question shown as a fact fails (story 5)", split("In your own words, which facts in the Plaintiff's Claim do you agree with?", journeys.find((j) => j.id === "5")!.story).invented.length === 1);

// Two questions that are other facts (site owner, 28 Nov 2026): what the person accepts they owe is not the amount; the
// date on the issued claim is not when it happened. The real questions for both still fail.
check("(b) \"any part of this claim you accept you owe\" is not the amount question", !ASKS.amount.test("Is there any part of this claim you accept you owe? (If so, say whether the difficulty is the amount itself or paying it all at once.)"));
check("(b) \"How much are you claiming?\" still asks the amount", ASKS.amount.test("How much are you claiming?") && ASKS.amount.test("What amount do you owe?"));
check("(a) the claim's issue date is not when it happened", !ASKS.whenHappened.test("If a claim has been issued by the court, what date is on it?"));
// A date agreed for the work to be finished is the completion date, a fact of its own (missingFacts completionDate), not
// when it happened (30 Nov 2026, sizing cause 8, story 1 with the kind picked).
check("(a) the date agreed for the work to be finished is not when it happened", !ASKS.whenHappened.test("Was a date agreed for the work to be finished? If so, what was it?"));
// The story's gist of what was said is not its exact words (site owner, 30 Nov 2026, decision 3): a question asking for the
// exact words is not asking what the story states; asking what was said, when the story says it, still fails.
check("(b) asking for the exact words is not asking what the story's gist states", !ASKS.whatSaid.test("What exact words were said or written, and who received or saw them?") && !ASKS.whatSaid.test("What exact words were said or written?"));
check("(b) \"What did she say?\" still asks what was said", ASKS.whatSaid.test("What did she say?") && ASKS.whatSaid.test("What was said?"));
check("(a) \"Roughly when did the situation happen\" still asks when", ASKS.whenHappened.test("Roughly when did the situation that led to this claim happen?") && ASKS.whenHappened.test("What date did it happen?"));

// The kinds the stories confirm are real Small Claims kinds by name, most stories confirm one, and one or two do not.
{
  const names = new Set(CLAIM_TYPES.filter((type) => type.courtArea === "small-claims").map((type) => type.name));
  const all = journeysOf(readFileSync(path.join(process.cwd(), DOC), "utf8"));
  const unknown = all.filter((journey) => journey.answers?.kind && !names.has(journey.answers.kind)).map((journey) => `${journey.id}: ${journey.answers!.kind}`);
  check("every kind a story confirms is a Small Claims kind by its name", unknown.length === 0, unknown.join("; "));
  check("more stories confirm a kind by answer than leave it to the Understood step or \"I'm not sure\"", all.filter((journey) => journey.answers?.kind).length >= all.length / 2, String(all.filter((journey) => journey.answers?.kind).length));
}

// Owner, 28 Nov 2026: ordinary legal words are not raw values, and a section number does not end a sentence. Real ones
// still fail.
check("(c) \"null and void\" and \"an undefined time\" are words, not raw values", forbiddenOn("a clause giving less is null and void. A partnership for an undefined time ends on notice.", NEVER_SHOWN_ANYWHERE).length === 0);
check("(c) a raw null or undefined still fails", forbiddenOn("The amount is null.", NEVER_SHOWN_ANYWHERE).length > 0 && forbiddenOn("Your court: undefined", NEVER_SHOWN_ANYWHERE).length > 0);
check("(f) \"s. 18(15)\" does not end a sentence: two sentences that share a clause are not one sentence twice", duplicatesOn("The consumer must give notice within one year, although under s. 18(15) a court may disregard the notice requirement if it is in the interest of justice to do so.\nNotice must be given within a year after entering into the agreement, although under s. 18(15) a court may disregard the notice requirement if it is in the interest of justice to do so.").length === 0);
check("(f) the same sentence with a section in it, twice, still fails", duplicatesOn("Under s. 18(15) a court may disregard the notice requirement if it is in the interest of justice to do so.\nUnder s. 18(15) a court may disregard the notice requirement if it is in the interest of justice to do so.").length > 0);

// Owner, 30 Nov 2026, rule (h): with a kind chosen, the checklist and its buttons; with the kind unknown, one plain line
// asking for the kind (the shared copy RESULTS_NO_KIND), never a blank checklist.
{
  const noKind = `Deadlines\n${RESULTS_NO_KIND}\nWhat you can do next`;
  check("(h) kind unknown, the one plain line asking for the kind: passes", checklistOrKindLine({ kindChosen: false, checklistShown: false, text: noKind }).length === 0);
  check("(h) kind unknown, no line and no checklist: fails", checklistOrKindLine({ kindChosen: false, checklistShown: false, text: "Deadlines\nWhat you can do next" }).length > 0);
  check("(h) kind unknown, a blank checklist heading with no items: fails", checklistOrKindLine({ kindChosen: false, checklistShown: false, text: `${noKind}\nWhat you will need to show\nWhat you can do next` }).length > 0);
  check("(h) kind unknown, the line twice: fails", checklistOrKindLine({ kindChosen: false, checklistShown: false, text: `${noKind}\n${RESULTS_NO_KIND}` }).length > 0);
  check("(h) kind chosen, the checklist with its buttons: passes", checklistOrKindLine({ kindChosen: true, checklistShown: true, text: "What you will need to show\nI have this" }).length === 0);
  check("(h) kind chosen, no checklist: fails (the line is no excuse once a kind is chosen)", checklistOrKindLine({ kindChosen: true, checklistShown: false, text: noKind }).length > 0);
}

// Owner, 28 Nov 2026: an official form's own box names are not questions; only prompts the site writes count, and a
// repeated site question on a form screen still fails.
{
  const formScreen = "Form 9A, Defence, filled from your case\nReasons for disputing the claim and details. What happened? Where? When?: Missing: the reasons\nForm 10A, Defendant's Claim, filled from your case\nReasons for claims and details. What happened? Where? When?: Left blank: the reasons";
  check("(o) the official box names of two forms are not a question asked twice", questionTwice(formScreen).length === 0, questionTwice(formScreen).join("; "));
  check("(o) a site question twice on the same form screen still fails", questionTwice(`${formScreen}\nDo you have your own claim against the person who sued you?\nDo you have your own claim against the person who sued you?`).length > 0);
}

// Owner, 30 Nov 2026: the same question for two different parties is two questions. "a person or a company?" counts once
// per party label ("Plaintiff 1", "Defendant 1"); the same party asked it twice still fails (acceptance story 2).
{
  const parties = "Plaintiff 1 (you)\nPlaintiff 1: a person or a company?\nA person\nDefendant 1\nDefendant 1: a person or a company?\nA company or business";
  check("(o) the same question for Plaintiff 1 and Defendant 1 is not one question asked twice", questionTwice(parties).length === 0, questionTwice(parties).join("; "));
  check("(o) the same party asked \"a person or a company?\" twice still fails", questionTwice(`${parties}\nDefendant 1: a person or a company?`).length > 0);
  check("(o) Plaintiff 1 and Plaintiff 2 are different parties", questionTwice("Plaintiff 1: a person or a company?\nPlaintiff 2: a person or a company?").length === 0);
}

// 10. Rule (b) in the new flow (site owner, 27 Nov 2026, item 4): the Understood step's once-offer of a stated fact and a
// review line are not questions; a Questions-page question asking a stated fact still fails, and so does the old flow's card.
const kitchen = journeys.find((j) => j.id === "1")!;
const bRow = (saved: SavedScreen) => screenRows(kitchen, saved).find((row) => row.rule === "(b) never asked");
const understoodText = "Here is what we understood\nAMOUNT\n$12,500\nFrom your story: “x”\nYes\nNo, that's not right\nI'm not sure\nWHEN IT HAPPENED\nMarch 2026\nYes\nNo, that's not right\nI'm not sure\n";
const v2 = (screen: string, text: string, questions: string[]): SavedScreen => ({ step: "T1-03", screen, text, bodyWithoutFooter: text, questions, emptyFields: [], console: [], flow: "v2" });
check("(b) new flow: the Understood step's lines are not questions", bRow(v2("New flow: Understood", understoodText, ["AMOUNT\n$12,500\nFrom your story: “x”\nYes\nNo, that's not right\nI'm not sure"]))?.pass !== false, JSON.stringify(bRow(v2("New flow: Understood", understoodText, []))));
check("(b) new flow: a review line is not a question", bRow(v2("Review", "WHEN IT HAPPENED\nMarch 2026 (day not given yet)\nChange\n", ["WHEN IT HAPPENED\nMarch 2026 (day not given yet)\nChange", "AMOUNT\n$12,500.00\nChange"]))?.pass !== false);
check("(b) new flow: a Questions-page question asking a stated date still fails", bRow(v2("New flow: Questions", "", ["Roughly when did the situation that led to this claim happen?\nI'm not sure"]))?.pass === false);
// A yes / no question is a list whose choices read "Yes" and "No" on their own lines: it is still a question (story 11 on the
// preview, 1 Dec 2026: rule (b) took it for a card and never looked at it; finding 4).
const rebecca = journeys.find((j) => j.stated.defenceFiled);
if (rebecca) {
  const yesNo = ["Has the other party filed a Defence with the court?\nYes\nNo\nI'm not sure"];
  check("(b) new flow: a yes / no question asking a stated fact still fails (its Yes / No choices are not a card)", screenRows(rebecca, v2("Page 1: questions", "", yesNo)).find((row) => row.rule === "(b) never asked")?.pass === false);
} else check("(b) new flow: a story states whether a defence was filed (story 11), for the yes / no check", false);
check("(b) new flow: the kind question is not read as asking the date through its options", bRow(v2("New flow: Questions", "", ["What kind of dispute is this?\nThe kind of dispute decides which follow-up questions we show you.\nA loan the other party did not pay back when promised\nI'm not sure"]))?.pass !== false);
check("(b) new flow: the defamation question asking when it happened still fails", bRow(v2("New flow: Questions", "", ["What exact words were said or written, who received or saw them, and when did that happen?\nI'm not sure"]))?.pass === false);
check("(b) old flow: a card offering a stated amount still fails", bRow({ ...v2("Chat: from your story", understoodText, []), flow: undefined })?.pass === false);

// 11. The Chrome findings on #580 (site owner, 29 Nov 2026: "the script said 3 failing rows; Chrome found these"), on the
// words Chrome saw. Each failed to be caught; each must be caught now, and the same rule stays quiet on a correct screen.
{
  const story = (id: string) => journeys.find((j) => j.id === id)!;
  const q = (step: string, screen: string, questions: string[], text = ""): SavedScreen => ({ step, screen, text, bodyWithoutFooter: text, questions, emptyFields: [], console: [], flow: "v2" });
  const rule = (rows: ReturnType<typeof screenRows>, name: string) => rows.find((r) => r.rule.startsWith(name));
  // (A) An answer typed on the Questions page shows on the review and the case page, by its fact; "I don't know yet" shows
  // as not known, never as "Not answered yet" and never blank.
  const typed = { what: "What exact words were said or written", value: "She has been telling people I stole from her.", where: "typed" as const, facts: ["element:words-said"] };
  check("(i) A: a typed answer with no line on the review fails", answersShownProblems([typed], [{ fact: "amount", text: "AMOUNT\n$10,000\nChange" }]).length > 0);
  check("(i) A: a typed answer on its line passes", answersShownProblems([typed], [{ fact: "element:words-said", text: "WORDS SAID\nShe has been telling people I stole from her.\nChange" }]).length === 0);
  const unsure = { what: "Kind of claim", value: "I do not know yet", where: "unsure" as const, facts: ["claimKind"] };
  check("(i) A: \"I'm not sure\" to the kind left blank on the review fails", answersShownProblems([unsure], [{ fact: "claimKind", text: "KIND OF CLAIM\n\nChange" }]).length > 0);
  check("(i) B: \"I do not know yet\" shown as \"Not answered yet: add it when you know\" fails", answersShownProblems([{ ...unsure, what: "Evidence", facts: ["evidence"] }], [{ fact: "evidence", text: "EVIDENCE YOU HAVE\nNot answered yet: add it when you know\nAdd it" }]).length > 0);
  check("(i) B: shown as not known with a Change link passes", answersShownProblems([unsure], [{ fact: "claimKind", text: "KIND OF CLAIM\nNot known yet\nChange" }]).length === 0);
  // (C) Rule (b): the questions Chrome saw ask what the story states.
  const asksStated = (id: string, words: string) => rule(screenRows(story(id), q("T-04", "New flow: Questions", [words])), "(b)")?.pass === false;
  // Replaced by the site owner's decision 3 (30 Nov 2026): a story's gist ("I stole from her") is never its exact words,
  // so asking for the exact words is not asking what the story states (until 30 Nov these two were expected to fail).
  check("(b) C: story 3 \"What exact words were said or written, and who received or saw them?\" passes (decision 3)", !asksStated("3", "What exact words were said or written, and who received or saw them?"));
  check("(b) C: story 7 \"What exact words were said or written?\" passes (decision 3)", !asksStated("7", "What exact words were said or written?"));
  check("(b) C: story 7 \"What did she say?\" still fails (the story says it)", asksStated("7", "What did she say?"));
  check("(b) C: story 9 \"did you tell the original contractor about the problem and give them a chance to respond?\" fails", asksStated("9", "Before hiring anyone else to fix or finish the work, did you tell the original contractor about the problem and give them a chance to respond?"));
  check("(b) C: a question the story does not answer still passes", !asksStated("9", "What outcome are you asking the court to order?"));
  // (E) Rule (r): the labels of "Here is what we understood" are the same on every run of the same story.
  const run1 = "Here is what we understood\nKIND OF CLAIM\nPersonal loan\nAMOUNT\n$3,000\nWHEN IT HAPPENED\nJanuary 2026\nWhat we still need to know";
  const run2 = "Here is what we understood\nAMOUNT\n$3,000\nWHEN IT HAPPENED\nJanuary 2026\nWhat we still need to know";
  check("(r) E: story 8b with KIND OF CLAIM on one run and not the other fails", labelsStableProblems([understoodLabels(run1), understoodLabels(run2)]).length > 0);
  check("(r) E: the same labels on both runs pass", labelsStableProblems([understoodLabels(run1), understoodLabels(run1)]).length === 0);
  // (F) Rule (g): a kind's title shown above "From your story" is not the person's words.
  check("(g) F: story 1 \"KIND OF CLAIM / A deposit nobody gave back / From your story: \"deposit back\"\" fails", storyLabelProblems("KIND OF CLAIM\nA deposit nobody gave back\nFrom your story: \"deposit back\"", story("1").story).length > 0);
  check("(g) F: story 3 \"Defamation (libel or slander)\" above its quote fails", storyLabelProblems("KIND OF CLAIM\nDefamation (libel or slander)\nFrom your story: \"My uncles ex girlfriend Rebecca Testsurname has been telling people I stole from her.\"", story("3").story).length > 0);
  check("(g) F: a stated amount above its quote passes", storyLabelProblems("AMOUNT\n$12,500\nFrom your story: \"$12,500\"", story("1").story).length === 0);
  // (H) Rule (c) ignores capitals: story 2 forbids "defamation"; the kind list shows "Defamation (libel or slander)".
  check("(c) H: \"Defamation (libel or slander)\" in story 2's kind list fails", rule(screenRows(story("2"), q("T2-03", "New flow: Questions", [], "What kind of dispute is this?\nDefamation (libel or slander)")), "(c)")?.pass === false);
  check("(c) H: a raw word still counts only whole (\"annulled\" is not \"null\")", forbiddenOn("The order was annulled.", ["null"]).length === 0);
  // Site owner, 29 Nov 2026: "March 2026 (day not given yet)" is acceptable wording; the raw "Not given" placeholder (on
  // Form 7A or anywhere) still fails.
  check("(c) \"March 2026 (day not given yet)\" is acceptable wording", forbiddenOn("WHEN IT HAPPENED\nMarch 2026 (day not given yet)\nChange", NEVER_SHOWN_ANYWHERE).length === 0);
  check("(c) the raw \"Not given\" placeholder on Form 7A still fails", forbiddenOn("Form 7A, Plaintiff's Claim\nDate of the event: Not given", NEVER_SHOWN_ANYWHERE).length > 0);
  // A raw value is matched as written; ordinary words holding it pass (CI on #581, 29 Nov 2026: ignoring capitals on the
  // raw list failed 10 kinds' own wording, "Termination notice or termination pay was not given as required").
  check("(c) ordinary words \"was not given as required\" are not the raw \"Not given\"", forbiddenOn("Termination notice or termination pay was not given as required", NEVER_SHOWN_ANYWHERE).length === 0);
  check("(c) ordinary words \"bank error:\" are not the raw \"Error:\"", forbiddenOn("A bank error: money taken without your consent", NEVER_SHOWN_ANYWHERE).length === 0);
  check("(c) the raw \"Error:\" still fails", forbiddenOn("Error: the save failed", NEVER_SHOWN_ANYWHERE).length > 0);
  // (I) The person's role: a person who started the case is not asked about filing a Defence, nor given the defendant's step.
  const role = (id: string, saved: SavedScreen) => rule(screenRows(story(id), saved), "(u)")?.pass;
  check("(u) I: story 6 (the person started it) asked \"Have you filed a Defence (Form 9A) with the court yet?\" fails", role("6", q("T6-04", "New flow: Questions", ["Have you filed a Defence (Form 9A) with the court yet?"])) === false);
  check("(u) I: story 6's next step opening with the defendant's Defence step fails", role("6", q("T6-next", "Next step", [], "Your next step\nA defendant who disputes the claim must still serve and file a Defence (Form 9A) within 20 days")) === false);
  check("(u) I: story 5 (being sued) asked about its Defence passes", role("5", q("T5-04", "New flow: Questions", ["Have you filed a Defence (Form 9A) with the court yet?"])) === true);
  // Rule (u) is about the person's OWN Defence (site owner, 30 Nov 2026): asking the person suing whether the other party
  // has filed one is their side's own question and passes; their own Defence, in other words, still fails.
  check("(u) I: story 6 asked \"Has the other party filed a Defence with the court?\" passes", role("6", q("T6-05", "New flow: Questions", ["Has the other party filed a Defence with the court?"])) === true);
  check("(u) I: story 6 asked \"Did you serve your Defence?\" still fails", role("6", q("T6-05", "New flow: Questions", ["Did you serve your Defence on the plaintiff?"])) === false);
  check("(u) I: story 6 asked to fill in a Form 9A still fails", role("6", q("T6-05", "New flow: Questions", ["When will you file your Form 9A?"])) === false);
}

// 12. The answer key on page 2 (site owner, 2 Dec 2026): every story has a key; a page 2 missing a key word fails, one with it
// passes, and a word the key says never to show fails when it shows. Read from docs/acceptance/answer-key.json.
{
  const missingKey = journeys.filter((journey) => !keyFor(journey.id)).map((journey) => journey.id);
  check("12 every story of the journeys document has an answer key", missingKey.length === 0, missingKey.join(", "));
  const served = journeys.find((journey) => journey.start.startsWith("served"));
  if (served) {
    const fails = (text: string) => answerKeyRows(served.id, text).filter((row) => row.problems.length).map((row) => row.rule);
    check("12 a served story's page 2 without Form 9A fails the key", fails("Your next step. File a defence with $77.").some((rule) => /defence form/.test(rule)));
    check("12 with Form 9A, $77 and 20 days, those key rows pass", !fails("Serve a defence (Form 9A) within 20 days. The fee is $77. Form 10A $108, issued within 20 days after the day on which the defence is filed. November 30, 2026").some((rule) => /defence form|fee to file a defence|20 days/.test(rule)));
  } else check("12 a served story is in the journeys document", false);
  // A key entry naming a step's forms (site owner, 7 Dec 2026, #682 story 11) is read from the library, never typed: story 11's
  // key holds exactly the forms STEP_PRACTICAL lists for its step; a page missing one fails; Form 7A is not asked of it.
  {
    const stepForms = STEP_PRACTICAL["plaintiff:defendant-noted-in-default"]?.forms ?? [];
    const keyForms = (keyFor("11")?.show ?? []).filter((item) => item.source === "owner-story-11-step-forms").map((item) => /Form (\S+)$/.exec(item.label)?.[1]);
    check("12 story 11's key expects exactly the library's forms for its step", stepForms.length > 0 && keyForms.length === stepForms.length && stepForms.every((form) => keyForms.includes(form)), `library ${stepForms.join(", ")}; key ${keyForms.join(", ")}`);
    const allForms = stepForms.map((form) => `Form ${form}`).join(". ");
    const failing = (text: string) => answerKeyRows("11", text).filter((row) => row.problems.length && /step's forms/.test(row.rule));
    check("12 story 11: a page showing every step form passes those rows", stepForms.length > 0 && failing(`Your step: noted in default. ${allForms}.`).length === 0);
    check("12 story 11: a page missing one step form fails its row", stepForms.length > 0 && failing(`Your step: noted in default. ${stepForms.slice(1).map((form) => `Form ${form}`).join(". ")}.`).length === 1);
    check("12 story 11's key no longer asks for Form 7A (owner, 7 Dec 2026)", !(keyFor("11")?.show ?? []).some((item) => /7A/.test(item.pattern)));
    check("12 stories 3 and 7 still ask for Form 7A (the defamation rule is unchanged)", ["3", "7"].every((id) => (keyFor(id)?.show ?? []).some((item) => /Form 7A/.test(item.pattern))));
  }
  const plaintiff = journeys.find((journey) => keyFor(journey.id)?.never.some((item) => /serve or file a defence/.test(item.label)));
  if (plaintiff) check("12 the person suing told to file a defence fails the key; the defendant's Form 9A named as theirs does not", answerKeyRows(plaintiff.id, "You must file your defence.").some((row) => /never/.test(row.rule) && row.problems.length) && !answerKeyRows(plaintiff.id, "The defendant answers with a Defence (Form 9A).").some((row) => /never/.test(row.rule) && row.problems.length));
}

// (f) and a list of cards (round 20, fact "form"): a per-card line is counted once per card; a repeat elsewhere or inside one card still fails.
{
  const version = "Version May 1, 2025, checked 2026-10-04 on ontariocourtforms.on.ca";
  const cardA = `Form 7A Plaintiff's Claim\n${version}`;
  const cardB = `Form 9A Defence\n${version}`;
  const page = `Your forms for this step are listed above.\n${cardA}\n${cardB}`;
  check("(f) the same per-form line on two cards of a list is not a duplicate when the cards are given", duplicatesOn(page, [cardA, cardB]).length === 0);
  check("(f) the same page without its cards given still reports the repeated line (the rule is unchanged for a page)", duplicatesOn(page).length > 0);
  const sentence = "You have twenty days after the claim was served to file your defence with the court.";
  check("(f) a sentence repeated across the page still fails when cards are given", duplicatesOn(`${sentence}\n${cardA}\n${sentence}`, [cardA]).length > 0);
  check("(f) a line repeated inside one card still fails", duplicatesOn(`${cardA}\n${version}`, [`${cardA}\n${version}`]).length > 0);
}

// (i) A chosen combined kind is kept when the screen shows its library name or one of its approved part names (site owner,
// 10 Dec 2026, round 3.5): story 9 chose "A contractor did poor or unfinished work" and the case page showed "A contractor
// left work unfinished" (run 48926781548). A name that is not the kind's own still fails.
{
  const KIND = "sc-claim-contractor-poor-or-incomplete-work";
  const chosen = { what: "Kind of claim", value: CLAIM_TYPES.find((claimType) => claimType.id === KIND)?.name ?? "", where: "typed" as const, facts: ["claimKind"], shownAs: kindShownAs(KIND) };
  check("(i) a combined kind's approved part name is the kind kept", Boolean(chosen.value) && kindShownAs(KIND).length >= 2 && keptProblems([chosen], "Kind of claim\nA contractor left work unfinished\nChange").length === 0 && answersShownProblems([chosen], [{ fact: "claimKind", text: "KIND OF CLAIM\nA contractor left work unfinished\nChange" }]).length === 0);
  check("(i) a name that is not the kind's own still fails", keptProblems([chosen], "Kind of claim\nA mover damaged your property\nChange").length === 1 && answersShownProblems([chosen], [{ fact: "claimKind", text: "KIND OF CLAIM\nA mover damaged your property\nChange" }]).length === 1);
  check("(i) a kind kept whole has no other name", kindShownAs("sc-claim-dog-bite-animal-injury").length === 0);
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe acceptance script's rules: every check passed.");
