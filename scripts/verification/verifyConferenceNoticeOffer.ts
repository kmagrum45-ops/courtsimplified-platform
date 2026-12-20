/**
 * THE SETTLEMENT CONFERENCE DAY AND TIME, OFFERED FROM THE PERSON'S OWN NOTICE (G1b; owner, 17 Dec 2026: "Offer the date
 * AND time read from the person's Notice of Settlement Conference under page 1's settlement conference question, naming
 * the document, with the same Yes / No / Not sure control and single save"; places list
 * docs/status/places/feat-conference-date-offer-g1b.md).
 *
 * What it checks, as properties:
 *  1. The reader (caseFile/conferenceNotice.ts conferenceDayIn): a court paper's sentence that says "settlement conference"
 *     gives its day with the time written beside it; a date in a sentence that does not (the day it was received) is never
 *     offered; a paper that is not a court paper gives nothing; a day with no time beside it is offered as the day alone.
 *  2. What Yes saves reads back as the same day and time through the case file's own readers (dates.ts findDates and
 *     timeBesideDay, which caseFile.ts caseFileTimes uses), and answerHolds then hides the offer; an answer with another
 *     time does not.
 *  3. The wiring: page 1 (CaseQuestions.tsx) shows the offer under the question that holds the conference date
 *     (factsOfQuestion.ts: conferenceDate), through the one component (CourtPaperSuggestions) and the one
 *     control, and Yes saves through the page's own save; the route's conference-date view reads with conferenceDayIn from
 *     the person's own rows only.
 *  4. D3 (round of 18 Dec 2026): morePreciseOffer offers a notice's day and time only when it adds to the time held for the
 *     same day ("1:30 p.m." for "1:30", or a time for a day alone), never another day or time; DocumentGivesMore offers it
 *     on page 2 and the case page under page 1's own key, and Yes saves through the one write path.
 *
 * Failure it exists to catch: an offer that saves words the case file then reads as another day or no time, a received or
 * issued date offered as the conference, or an offer made from someone else's documents or outside the one control.
 *
 * Run: npm run test:conference-notice-offer
 */
import { readFileSync } from "node:fs";
import { answerHolds, conferenceDayIn, morePreciseOffer, SETTLEMENT_CONFERENCE_QUESTION } from "../../src/lib/case-system/caseFile/conferenceNotice";
import { factsOfQuestion } from "../../src/lib/case-system/caseFile/factsOfQuestion";
import { findDates, timeBesideDay } from "../../src/lib/case-system/dates";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

// 1. The reader. The owner's sample notice (C7-notice-of-settlement-conference.pdf, read with pdftotext), shortened.
const NOTICE = [
  "Notice of Settlement Conference",
  "London Small Claims Court. Claim No. TEST-SC-26-0822.",
  "A settlement conference will be held on Tuesday, February 9, 2027, at 1:30 p.m.",
  "Received by the defendant on December 8, 2026.",
].join("\n");
const found = conferenceDayIn(NOTICE);
check("the notice's conference day is offered with the time beside it", found.length === 1 && found[0].day === "2027-02-09" && found[0].time === "1:30 p.m." && /February 9, 2027/.test(found[0].value) && /1:30 p\.m\./.test(found[0].value), JSON.stringify(found));
check("the words it was read from are the conference sentence", found[0]?.words === "A settlement conference will be held on Tuesday, February 9, 2027, at 1:30 p.m.", found[0]?.words);
check("a date in a sentence that is not about the conference (the day it was received) is never offered", !found.some((each) => each.day === "2026-12-08"));
check("a paper that is not a court paper gives nothing", conferenceDayIn("Hi Sam, our settlement conference is on February 9, 2027 at 1:30 p.m., see you there.").length === 0);
check("a court paper by its saved type is read too", conferenceDayIn("The settlement conference is on March 3, 2027 at 10 a.m.", "court-notice")[0]?.day === "2027-03-03");
const dayOnly = conferenceDayIn("Small Claims Court. The settlement conference is on March 3, 2027.");
check("a day with no time beside it is offered as the day alone", dayOnly.length === 1 && dayOnly[0].time === null && dayOnly[0].day === "2027-03-03", JSON.stringify(dayOnly));

// 2. What Yes saves reads back the same, through the case file's own readers.
for (const each of [...found, ...dayOnly]) {
  const days = findDates(each.value).filter((mention) => mention.precision === "day").map((mention) => mention.iso);
  check(`"${each.value}" reads back as the same day and time`, days.length === 1 && days[0] === each.day && timeBesideDay(each.value, each.day) === each.time, `${days.join(",")} ${timeBesideDay(each.value, each.day)}`);
  check(`"${each.value}" saved, the offer is not made again`, answerHolds(each.value, each));
}
check("an answer with the same day but another time keeps the offer", found[0] ? !answerHolds("February 9, 2027 at 10:00 a.m.", found[0]) : false);
check("an answer with the day and no time keeps the offer (the time is new)", found[0] ? !answerHolds("February 9, 2027", found[0]) : false);

// 3. The wiring.
check("the question the offer sits under is the one that holds the conference date", factsOfQuestion(SETTLEMENT_CONFERENCE_QUESTION).includes("conferenceDate"));
const page = readFileSync("app/builder/_flow/CaseQuestions.tsx", "utf8");
check("page 1 offers it under that question through the one component, and Yes saves through the page's own save", /field === SETTLEMENT_CONFERENCE_QUESTION \? <CourtPaperSuggestions view="conference-date" [^\n]*onUse=\{\(words\) => type\(field, words, true\)\}/.test(page));
const component = readFileSync("app/builder/_flow/CourtPaperSuggestions.tsx", "utf8");
check("the component offers through the one control (UseSuggestion) with its key, and names the document", /<UseSuggestion\b[\s\S]*?offer=\{\{ key: `\$\{field\}:\$\{each\.value\}`/.test(component) && /each\.document/.test(component));
const route = readFileSync("app/api/workspace/organisation/route.ts", "utf8");
const block = route.slice(route.indexOf('if (view === "claim-number" || view === "conference-date")'));
check("the route's conference-date view reads with conferenceDayIn, from the person's own rows only", block.length > 0 && /view === "conference-date" \? conferenceDayIn : claimNumberIn/.test(block) && /\.from\("workspace_document_text"\)[\s\S]{0,120}\.eq\("user_id", user\.id\)/.test(block.slice(0, 2000)));

// 4. D3, owner's round of 18 Dec 2026: "When a document gives a more precise value for a fact the case already holds (C7
// "1:30 p.m." vs the story's "1:30"), offer it where that fact is shown (Your case, together and the case page) with Yes /
// No, saved once."
const c7 = conferenceDayIn("Notice of Settlement Conference London Small Claims Court. Claim No. TEST-SC-26-0822. A settlement conference will be held on Tuesday, February 9, 2027, at 1:30 p.m. Received by the defendant on December 8, 2026.");
check("C7: the notice gives February 9, 2027 at 1:30 p.m.", c7.length === 1 && c7[0].time === "1:30 p.m.", JSON.stringify(c7));
check("the story's \"February 9 2027 at 1:30\" held: the notice's 1:30 p.m. is more precise", morePreciseOffer("February 9 2027 at 1:30", c7)?.time === "1:30 p.m.");
check("the day held with no time: the notice's time is more precise", morePreciseOffer("February 9, 2027", c7)?.day === "2027-02-09");
check("the same day and time held (any words): nothing more precise", morePreciseOffer("Tuesday, February 9, 2027 at 1:30 p.m.", c7) === null);
check("another time held (10:00 a.m.): not more precise, a different value", morePreciseOffer("February 9, 2027 at 10:00 a.m.", c7) === null);
check("another day held: not more precise", morePreciseOffer("March 3, 2027 at 1:30", c7) === null);
check("\"1:30\" held and the notice says 11:30 a.m.: not more precise", morePreciseOffer("February 9, 2027 at 1:30", [{ day: "2027-02-09", time: "11:30 a.m." }]) === null);
check("nothing held: nothing offered here (page 1 asks)", morePreciseOffer("", c7) === null);
const gives = readFileSync("app/_components/DocumentGivesMore.tsx", "utf8");
check("the one control offers it under page 1's own key, so one No anywhere is never asked again", /<UseSuggestion\b[\s\S]*?offer=\{\{ key: `\$\{SETTLEMENT_CONFERENCE_QUESTION\}:\$\{offer\.value\}`, fact: null \}\}/.test(gives));
check("Yes saves the conference through the one write path: writeChange in the intake, POST /api/cases/facts on a case page", /writeChange\(recovery, "conferenceDate", \{ state: "answered", value: offer\.value \}\)/.test(gives) && /fetch\("\/api\/cases\/facts"[\s\S]{0,200}fact: "conferenceDate", state: "answered", value: offer\.value/.test(gives));
check("it reads the notices as page 1 does (view=conference-date) and offers only morePreciseOffer's", /view=conference-date/.test(gives) && /morePreciseOffer\(held,/.test(gives));
const together = readFileSync("app/builder/_flow/CaseTogether.tsx", "utf8");
const casePanel = readFileSync("app/cases/_components/CaseFilePanel.tsx", "utf8");
check("page 2 offers it on the conference line", /each\.fact === "conferenceDate"\) && typeof record\.conferenceDate\.value === "string" \? <DocumentGivesMore held=\{record\.conferenceDate\.value\} \/>/.test(together));
check("the case page offers it on the conference line, never on paper", /!printed && group\.includes\("conferenceDate"\) && typeof file\.conferenceDate\.value === "string" \? <DocumentGivesMore held=\{file\.conferenceDate\.value\} \/>/.test(casePanel));

if (failures) {
  console.log(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll conference-notice offer checks passed.");
