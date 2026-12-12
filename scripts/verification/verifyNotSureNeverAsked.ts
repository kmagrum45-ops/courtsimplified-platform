/**
 * "NOT SURE" IS NEVER ASKED AGAIN, ANYWHERE (site owner, 31 Oct; replaces option 1 of 24 Oct).
 *
 * After a person says "I don't know" or "not sure" -- a skip in the questions one at a time, the
 * words typed in the Small Claims guided chat or in the whole form, or the review's "I do not know
 * yet" -- no screen in any of the three courts asks that question again. The review shows a quiet
 * line instead ("Not answered yet: add it when you know", askCopy.ts) with a control to fill it in.
 *
 * Checks, as properties of the shared pieces (never a list of today's question ids):
 *   1. the case file keeps each kind of "not sure" as unsure, in every court;
 *   2. the one gate (caseFile.ts nextQuestion / askable / chatMayAsk) never returns a question whose
 *      facts are all unsure, whatever options it is given: there is no "offered once more at the end";
 *   3. remainingEssentialQuestions never lists such a question, whatever it is passed, so it is never
 *      counted as remaining and never blocks Confirm;
 *   4. the review's quiet lines (intakeReview.ts notAnsweredYet) list it, and its boxes
 *      (reviewBoxState) show it as "not-yet", never as a box asking for it;
 *   5. a value added through the one change path (withChange) wins over the "not sure";
 *   6. a date question (unsureDateQuestions, the step page's folded days) is marked only by an actual
 *      "not sure", and never once it or its fact has a real answer from any source (latest answer wins).
 *
 * WHAT FAILURE THIS CATCHES: an unsure fact offered again at the end (nextQuestion's atEnd), listed
 * in the review's questions or shown as an empty box asking for it, counted as still to answer, or
 * a "not sure" that hides a value the person added later, or a day folded as not known after it was given.
 */
import { caseFileOf, chatMayAsk, slotsOfQuestion, unsureDateQuestions, withChange, CASE_FILE_SECTION, type SlotFact } from "../../src/lib/case-system/caseFile/caseFile";
// The one asker (caseFile/heldAnswer.ts, 23 Nov 2026): caseFile.ts's alreadyAsked, nextQuestion, askable, notAsked and
// chatQuestionToAsk were deleted with it; the checks below read the same decisions under their old names, unchanged.
import { chatQuestionFor as chatQuestionToAsk, isHeld as alreadyAsked, missingQuestions } from "../../src/lib/case-system/caseFile/heldAnswer";
import { slotStatus as statusOfSlot } from "../../src/lib/case-system/caseFile/factStatus";
const notAsked = (slot: Parameters<typeof statusOfSlot>[0]) => ["ask", "offer"].includes(statusOfSlot(slot));
const nextQuestion = (file: Parameters<typeof missingQuestions>[0], candidates: readonly string[], options: { surface?: string } = {}) => missingQuestions(file, candidates, options.surface)[0] ?? null;
const askable = (file: Parameters<typeof missingQuestions>[0], candidates: readonly string[], surface?: string) => missingQuestions(file, candidates, surface);
void chatQuestionToAsk; void alreadyAsked; void notAsked; void nextQuestion; void askable;

import * as review from "../../src/lib/case-system/intakeReview";
import { stageHeldElsewhere } from "../../src/lib/case-system/caseFile/stageHeld";
import { mayShowQuestion, questionStatus } from "../../src/lib/case-system/caseFile/factStatus";
import { emptyCaseFile as emptyCaseFileForTest, heldServiceWords as heldServiceWordsForTest } from "../../src/lib/case-system/caseFile/caseFile";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { exactDayKey, isOfferKey, offerChoicesOf, withOfferChoice } from "../../src/lib/case-system/caseFile/offerChoice";
import { HELD_ROUGH_DATE, HELD_ROUGH_DATE_LINE } from "../../src/lib/case-system/copy/askCopy";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { BASIS_SECTION, staleAnswerKeys, storyVersion } from "../../src/lib/case-system/storyBasis";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000031";
const checkpoint = (courtPath: Checkpoint["courtPath"], sections: Record<string, Record<string, unknown>>): Checkpoint => ({ version: 1, flowId: ID, courtPath, revision: ID, sections: { story: { text: "Synthetic story: something went wrong in May 2026.", location: { province: "Ontario", city: "Kingston" } }, ...sections } });

/** Each way a person says "not sure", in each court: the question, the fact it holds, the sections. */
const CASES: { name: string; court: Checkpoint["courtPath"]; question: string; fact: SlotFact; sections: Record<string, Record<string, unknown>> }[] = [
  { name: "Small Claims guided chat, \"I don't know\" typed", court: "small-claims", question: "sc-remedy-sought", fact: "wants", sections: { guided: { earlierAnswers: [{ questionId: "sc-remedy-sought", answerText: "I don't know" }], answeredIds: ["sc-remedy-sought"] } } },
  { name: "Small Claims guided chat, a skipped date", court: "small-claims", question: "sc-orient-when-happened", fact: "whenHappened", sections: { guided: { answeredIds: ["sc-orient-when-happened"] } } },
  { name: "Small Claims review, \"I do not know yet\"", court: "small-claims", question: "sc-amount-claimed", fact: "amount", sections: { builder: { initialUnknowns: ["sc-amount-claimed"] } } },
  { name: "Small Claims whole form, \"I don't know\" typed", court: "small-claims", question: "sc-remedy-sought", fact: "wants", sections: { "small-claims": { input: { goal: "I don't know" } } } },
  { name: "civil questions one at a time, a skip", court: "civil", question: "legalRemedy", fact: "wants", sections: { "form-chat": { skipped: ["legalRemedy"] } } },
  { name: "civil whole form, \"not sure\" typed", court: "civil", question: "legalRemedy", fact: "wants", sections: { civil: { input: { legalRemedy: "not sure" } } } },
  { name: "civil review, \"I do not know yet\"", court: "civil", question: "urgent", fact: "urgent", sections: { builder: { initialUnknowns: ["urgent"] } } },
  { name: "Family questions one at a time, a skip", court: "family", question: "childrenInfo", fact: "children", sections: { "form-chat": { skipped: ["childrenInfo"] } } },
  { name: "Family whole form, \"I don't know\" typed", court: "family", question: "goal", fact: "wants", sections: { family: { goal: "I don't know" } } },
  { name: "Family review, \"I do not know yet\"", court: "family", question: "urgent", fact: "urgent", sections: { builder: { initialUnknowns: ["urgent"] } } },
];

const notAnsweredYet = (review as Record<string, unknown>).notAnsweredYet as ((stored: Checkpoint, master?: unknown) => { id: string; facts: SlotFact[] }[]) | undefined;
const reviewBoxState = (review as Record<string, unknown>).reviewBoxState as ((entry: review.ReviewEntry, file: ReturnType<typeof caseFileOf>) => string) | undefined;
check("the review has one list of quiet \"not answered yet\" lines (intakeReview.ts notAnsweredYet)", typeof notAnsweredYet === "function");
check("the review decides each box through one rule (intakeReview.ts reviewBoxState)", typeof reviewBoxState === "function");

for (const item of CASES) {
  const stored = checkpoint(item.court, item.sections);
  const file = caseFileOf(stored);
  // 1. Kept as unsure.
  check(`${item.name}: the case file keeps ${item.fact} as unsure`, file[item.fact].state === "unsure", JSON.stringify(file[item.fact]));
  // 2. The gate: never asked again, whatever options (there is no "at the end").
  const facts = slotsOfQuestion(item.question);
  check(`${item.name}: ${item.question} asks for ${item.fact}`, facts.includes(item.fact), facts.join());
  for (const options of [undefined, { atEnd: true }, { atEnd: true, offered: [] }] as never[]) {
    check(`${item.name}: the gate never asks it again (options ${JSON.stringify(options ?? {})})`, nextQuestion(file, [item.question], options) === null);
  }
  check(`${item.name}: askable and chatMayAsk leave it out`, !askable(file, [item.question]).includes(item.question) && !chatMayAsk(file, item.question));
  // 3. Never listed as remaining, whatever the call passes.
  for (const extra of [undefined, false, true] as never[]) {
    const listed = (review.remainingEssentialQuestions as (stored: Checkpoint, ...rest: never[]) => { id: string }[])(stored, ...(extra === undefined ? [] : [extra]));
    const offending = listed.filter((question) => { const own = slotsOfQuestion(question.id); return own.length > 0 && own.every((fact) => file[fact].state === "unsure"); });
    check(`${item.name}: remainingEssentialQuestions(${extra === undefined ? "" : String(extra)}) never lists a not-sure question`, offending.length === 0, offending.map((question) => question.id).join(", "));
  }
  // 4. The review shows it as a quiet line, never as a box asking for it.
  if (notAnsweredYet) {
    const quiet = notAnsweredYet(stored);
    const entries = review.reviewEntries(stored).filter((entry) => slotsOfQuestion(entry.field).includes(item.fact));
    // Every box for the fact shows the quiet line; with no box, the quiet list holds it.
    check(`${item.name}: the review shows ${item.fact} as "not answered yet" (a box or the quiet list)`, entries.length > 0 || quiet.some((line) => line.facts.includes(item.fact)), JSON.stringify(quiet));
  }
  if (reviewBoxState) {
    for (const entry of review.reviewEntries(stored).filter((each) => slotsOfQuestion(each.field).includes(item.fact) && !each.fromStart)) {
      check(`${item.name}: the review's box "${entry.field}" shows the quiet line, never asks`, reviewBoxState(entry, file) === "not-yet", reviewBoxState(entry, file));
    }
  }
  // 4b. The review's one list (reviewQuestionList, #536): a question whose facts are all not sure is
  // listed only as its quiet line (notYet), never as still to answer ("N still to answer" counts
  // `!answered && !notYet`). Failing first on #536's head, which listed it through the unsure offer.
  {
    const list = review.reviewQuestionList(stored) as { id: string; answered: boolean; notYet?: unknown }[];
    const counted = list.filter((question) => !question.answered && !question.notYet && (() => { const own = slotsOfQuestion(question.id); return own.length > 0 && own.every((fact) => file[fact].state === "unsure"); })());
    check(`${item.name}: the review's one list never counts a not-sure question as still to answer`, counted.length === 0, counted.map((question) => question.id).join(", "));
    // Ticked here: a question the review listed before the tick keeps its place, as its quiet line.
    const before = review.remainingEssentialQuestions(checkpoint(item.court, { ...item.sections, builder: {} })).some((question) => question.id === item.question);
    if (before && (item.sections.builder?.initialUnknowns as string[] | undefined)?.includes(item.question)) check(`${item.name}: ticked "I do not know yet" here, it keeps its place in the list as its quiet line`, list.some((question) => question.id === item.question && Boolean(question.notYet)), JSON.stringify(list));
  }
  // 5. Added later through the one change path: the value wins.
  // A day is added as a full day (ChangeAnswer asks for one), anything else in words.
  // An amount as an amount: every fact keeps only a value of its type (factTypes.ts; decision 1, 18 Nov 2026).
  const value = item.fact === "whenHappened" ? "October 6, 2026" : item.fact === "amount" ? "$5,000" : "Synthetic: added later";
  const added = checkpoint(item.court, { ...item.sections, [CASE_FILE_SECTION]: { changes: withChange(undefined, item.fact, { state: "answered", value }) } });
  const after = caseFileOf(added);
  check(`${item.name}: added through the change path, ${item.fact} is answered`, after[item.fact].state === "answered" && after[item.fact].changed === true, JSON.stringify(after[item.fact]));
  if (item.fact === "amount") {
    const words = caseFileOf(checkpoint(item.court, { ...item.sections, [CASE_FILE_SECTION]: { changes: withChange(undefined, item.fact, { state: "answered", value: "Synthetic: added later" }) } }));
    check(`${item.name}: words added as the amount are not kept as the amount`, words.amount.state !== "answered", JSON.stringify(words.amount));
  }
  if (notAnsweredYet) check(`${item.name}: once added, no quiet line remains for it`, !notAnsweredYet(added).some((line) => line.facts.includes(item.fact)));
}

// A real answer is never hidden by a "not sure" given elsewhere: the gate and the review treat it as answered.
{
  const both = checkpoint("small-claims", { guided: { earlierAnswers: [{ questionId: "sc-amount-claimed", answerText: "$2,500" }] }, builder: { initialUnknowns: ["sc-amount-claimed"] } });
  if (notAnsweredYet) check("an answer given elsewhere is never shown as \"not answered yet\"", !notAnsweredYet(both).some((line) => line.facts.includes("amount")));
}
// 6. DATE QUESTIONS (unsureDateQuestions, read by the step page as `laterDates`): only an actual "not
// sure" marks a date question unsure. A real answer to the same question -- in the review after the mark,
// on the step page (position.dateAnswers), in the saved copy (intakeAnswers) -- or a held answer to its
// fact wins (latest answer wins); the step page must not fold an answered day as "Not answered yet".
// Failing first (1 Nov): caseFile.ts built unsureDates from initialUnknowns before any of those sources
// were read and never removed an id that was answered after.
{
  const DAY = "sc-date-claim-issued";
  const SERVED = "sc-date-claim-served";
  const sc = (sections: Record<string, Record<string, unknown>>) => checkpoint("small-claims", sections);
  const dates = (stored: Checkpoint, master?: unknown) => unsureDateQuestions(caseFileOf(stored, master));
  check("dates: \"I do not know yet\" for a date question folds it on the step page", dates(sc({ builder: { initialUnknowns: [DAY] } })).includes(DAY));
  check("dates: \"I don't know\" typed for a date question folds it", dates(sc({ guided: { earlierAnswers: [{ questionId: DAY, answerText: "I don't know" }] } })).includes(DAY));
  check("dates: a real day typed is never marked not sure", !dates(sc({ guided: { earlierAnswers: [{ questionId: DAY, answerText: "September 3, 2026" }] } })).includes(DAY));
  check("dates: marked, then answered in the review (the mark left behind): the answer wins", !dates(sc({ builder: { initialUnknowns: [DAY], initialAnswers: { [DAY]: "September 3, 2026" } } })).includes(DAY), JSON.stringify(dates(sc({ builder: { initialUnknowns: [DAY], initialAnswers: { [DAY]: "September 3, 2026" } } }))));
  const master = { position: { dateAnswers: { [DAY]: "2026-09-03" } } };
  check("dates: marked, then given on the step page (position.dateAnswers): the answer wins", !dates(sc({ builder: { initialUnknowns: [DAY] } }), master).includes(DAY), JSON.stringify(dates(sc({ builder: { initialUnknowns: [DAY] } }), master)));
  const savedCopy = { intakeAnswers: [{ questionId: DAY, answerText: "September 3, 2026" }] };
  check("dates: \"I don't know\" in the chat, then a real day in the saved copy: the answer wins", !dates(sc({ guided: { earlierAnswers: [{ questionId: DAY, answerText: "I don't know" }] } }), savedCopy).includes(DAY), JSON.stringify(dates(sc({ guided: { earlierAnswers: [{ questionId: DAY, answerText: "I don't know" }] } }), savedCopy)));
  const servedHeld = sc({ builder: { initialUnknowns: [SERVED] }, "small-claims": { input: { servedDate: "2026-09-10" } } });
  check("dates: marked, while its fact (the day served) is answered elsewhere: not folded", caseFileOf(servedHeld).servedDate.state !== "answered" || !dates(servedHeld).includes(SERVED), `${JSON.stringify(caseFileOf(servedHeld).servedDate)} ${JSON.stringify(dates(servedHeld))}`);
  check("dates: a question that is not a date is never in the list", !dates(sc({ builder: { initialUnknowns: ["sc-remedy-sought", DAY] } })).includes("sc-remedy-sought"));
}

// 7. THE STORY REWRITTEN (PR #541 story-pack:694): a "not sure" given for the earlier story is not set aside as an
// answer to give again -- it states no fact from that story, it is shown as the quiet line (no box to give it again
// in), and it never blocks Confirm. Failing first at 9824623d: the Small Claims review kept "Answered for an earlier
// version of your story" on the quiet lines for the amount and the goal, and Confirm stayed blocked.
{
  const earlier = "Synthetic story: the first version, about a deck.";
  const now = "Synthetic rewritten story: a different matter entirely.";
  const stored: Checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: now, location: { province: "Ontario", city: "Kingston" } }, builder: { step: "guided" }, guided: { facts: { amountClaimedText: "I don't know", remedySoughtText: "I don't know", timelineText: "March 2026" } }, [BASIS_SECTION]: { "guided.facts.amountClaimedText": storyVersion(earlier), "guided.facts.remedySoughtText": storyVersion(earlier), "guided.facts.timelineText": storyVersion(earlier) } } };
  const stale = staleAnswerKeys(stored);
  check("story rewritten: a \"not sure\" given for the earlier story is not set aside to give again", !stale.includes("guided.facts.amountClaimedText") && !stale.includes("guided.facts.remedySoughtText"), JSON.stringify(stale));
  check("story rewritten: a real answer given for the earlier story is still set aside (control)", stale.includes("guided.facts.timelineText"), JSON.stringify(stale));
}

// A question nobody has answered or skipped is still asked (the gate is not closed for everything).
{
  const fresh = checkpoint("civil", {});
  check("a question never answered is still asked", nextQuestion(caseFileOf(fresh), ["legalRemedy"]) === "legalRemedy");
}

// 7. C9 (23 Nov 2026): the stage card (StageConfirmation, the AI summary page and the case page) reads the stage the case
// file holds from another place (stageHeld.ts): "not sure" there is never asked again on the card, and a stage the person
// gave there is shown as recorded.
{
  const fileWith = (slot: unknown) => ({ stage: slot } as never);
  check("7. C9: a stage settled as \"not sure\" elsewhere is held as settled for the stage card", stageHeldElsewhere(fileWith({ state: "unsure", confirmed: true, source: { kind: "answer", question: "caseStage" } }))?.kind === "settled");
  const known = stageHeldElsewhere(fileWith({ state: "answered", value: "sc-trial-scheduled", confirmed: true, source: { kind: "answer", question: "step" } }));
  check("7. C9: a stage the person gave on the step page is held as known for the stage card", known?.kind === "known" && known.stage === "sc-trial-scheduled", JSON.stringify(known));
  check("7. C9 self-test: a stage only read from the story, never confirmed, is not held (the card offers it)", stageHeldElsewhere(fileWith({ state: "answered", value: "responding", confirmed: false, source: { kind: "story", quote: "I was served" } })) === null);
  const card = readFileSync("app/builder/_components/StageConfirmation.tsx", "utf8");
  check("7. C9: the card shows the quiet line for a settled stage and never its question", /held\?\.kind === "settled"[\s\S]{0,200}NOT_KNOWN_YET/.test(card));
  const pages = [readFileSync("app/builder/page.tsx", "utf8"), readFileSync("app/cases/[id]/page.tsx", "utf8")];
  // The person's own record (caseFileOf, or the case page's one ownFile built by caseFileOfMaster; Part 1.4), never the shown
  // file, whose story offers would count as held.
  const ownRecord = (page: string, prop: string) => new RegExp(`${prop}=\\{[A-Za-z]+\\((?:caseFileOf\\(|ownFile\\))`).test(page) && (!/\bownFile\b/.test(page) || /const ownFile = caseFileOfMaster\(/.test(page));
  check("7. C9: both pages pass the case file's stage to the card", pages.every((page) => ownRecord(page, "held") && /held=\{stageHeldElsewhere\(/.test(page)));
}

// 8. C9 (23 Nov 2026): a question whose fact no slot holds (the day a claim was issued, a Defence's filing day) is held by
// its own id, from whichever place answered it (the step page, the review, the Small Claims chat): never asked again.
{
  const withAnswer = { ...emptyCaseFileForTest(), answers: { "sc-date-claim-issued": "2026-09-01" } };
  check("8. C9: the day the claim was issued, answered on the step page, is not asked by the Small Claims chat", !mayShowQuestion(withAnswer as never, "sc-date-claim-issued"));
  const unsureDay = { ...emptyCaseFileForTest(), unsureDates: ["sc-date-defence-filed"] };
  check("8. C9: a Defence's filing day said \"not sure\" elsewhere is settled, never asked", questionStatus(unsureDay as never, "sc-date-defence-filed") === "settled");
  check("8. C9 self-test: with nothing held, the day is asked", mayShowQuestion(emptyCaseFileForTest() as never, "sc-date-claim-issued"));
}

// 9. C9 (23 Nov 2026): how the papers were served is one fact. The step page's choice is held in the case file in its own
// words; a method given in the Small Claims chat is the step page's chosen method, never asked there again.
{
  const fromStep = caseFileOf({ ...checkpoint("small-claims", {}) }, { position: { service: { "sc-date-claim-served": { method: "personal", enteredOn: "2026-10-01" } } } } as never);
  check("9. C9: the step page's service method is held in the case file, in its own words", fromStep.serviceMethod.state === "answered" && typeof fromStep.serviceMethod.value === "string" && !/^personal$/.test(String(fromStep.serviceMethod.value)), JSON.stringify(fromStep.serviceMethod));
  const fromChat = caseFileOf(checkpoint("small-claims", { guided: { earlierAnswers: [{ questionId: "sc-defendant-service-method", answerText: "Handed to me in person at my door" }] } }));
  check("9. C9: a method given in the chat is read by the step page (heldServiceWords); the step's own is not read back", heldServiceWordsForTest(fromChat).includes("in person") && heldServiceWordsForTest(fromStep) === "", JSON.stringify(fromChat.serviceMethod));
  const panel = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
  check("9. C9: the step page takes a held method as its chosen method (never offered or asked)", /const heldMethod = serviceCourt && heldServiceWords \? serviceMethodFromStory\(serviceCourt, heldServiceWords\) : null;/.test(panel) && /setServiceMethod\(\(current\) => \(\{ \.\.\.current, \.\.\.Object\.fromEntries\(fill/.test(panel));
  // From the person's own record (caseFileOf, or the case page's ownFile built by caseFileOfMaster; Part 1.4).
  const ownMethod = (page: string) => /heldServiceWords=\{heldServiceWords\((?:caseFileOf\(|ownFile\))/.test(page) && (!/\bownFile\b/.test(page) || /const ownFile = caseFileOfMaster\(/.test(page));
  check("9. C9: both pages pass the held method to the step page", [readFileSync("app/builder/page.tsx", "utf8"), readFileSync("app/cases/[id]/page.tsx", "utf8")].every(ownMethod));
}

// 10. C9 (23 Nov 2026): which papers are filed is held in the case file's documents (the civil and Family forms and chats):
// the chats never ask "documents" / "filedDocuments" again, nor offer it from the story, once it is held.
{
  const withDocs = { ...emptyCaseFileForTest(), documents: ["statement-of-claim"] };
  check("10. C9: papers held in the case file are not asked again by the civil or Family chat", !mayShowQuestion(withDocs as never, "documents") && !mayShowQuestion(withDocs as never, "filedDocuments"));
  check("10. C9 self-test: with no papers held, they are asked", mayShowQuestion(emptyCaseFileForTest() as never, "documents"));
}

// 11. One wording for a fact the person said they do not know (site owner, 30 Nov 2026, acceptance rule (i)): "Not known
// yet" (flowCopy.ts NOT_KNOWN_YET) on the case page, the review, the step card and the chat, never "Not answered yet: add
// it when you know". Code lines only: a comment that tells the history is not a screen.
{
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => { const p = `${dir}/${name}`; return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(name) ? [p] : []; });
  const codeOf = (file: string) => readFileSync(file, "utf8").split("\n").filter((line) => !/^\s*(\*|\/\/|\/\*\*)/.test(line)).join("\n");
  const said = [...walk("app"), ...walk("src")].filter((file) => /add it when you know/i.test(codeOf(file)));
  check("11. no screen says \"add it when you know\" for a fact the person said they do not know", said.length === 0, said.join(", "));
  check("11. NOT_ANSWERED_YET is gone: the one wording is NOT_KNOWN_YET", !/export const NOT_ANSWERED_YET\b/.test(readFileSync("src/lib/case-system/copy/askCopy.ts", "utf8")));
  const panel = readFileSync("app/cases/_components/CaseFilePanel.tsx", "utf8");
  check("11. the case page shows NOT_KNOWN_YET for a settled fact, with Add it", /\{NOT_KNOWN_YET\}/.test(panel) && /ADD_IT_LATER/.test(panel));
  check("11. self-test: the walk finds the shared copy files", [...walk("src")].some((file) => file.endsWith("flowCopy.ts")));
}

// 12. A date held only to the month (site owner, 8 Dec 2026, decision 1; fix-rough-date-one-wording.md): one wording on every
// page, the case file's "March 2026 (day not given yet)" (slotText), never the bare month; the exact day asked once, on page 2
// (the builder passes asksExactDay; no other page does), and never again once given or declined ("I don't know the day", kept
// under offerChoice.ts exactDayKey). Live run 48041306459 (#700): 8 date cells were the step box's bare "March 2026".
{
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => { const p = `${dir}/${name}`; return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(name) ? [p] : []; });
  const codeOf = (file: string) => readFileSync(file, "utf8").split("\n").filter((line) => !/^\s*(\*|\/\/|\/\*\*)/.test(line)).join("\n");
  const files = [...walk("app"), ...walk("src")];
  const strips = files.filter((file) => /replace\([^\n]*day not given yet/.test(codeOf(file)));
  check("12. no screen strips \"(day not given yet)\" from the case file's words (one wording on every page)", strips.length === 0, strips.join(", "));
  const panel = codeOf("app/builder/_components/StageAnswerPanel.tsx");
  check("12. the step box's held line shows slotText's words whole, under its fact's label", /data-testid="stage-answer-date-rough" data-fact=\{roughFact\}>\{rough\}</.test(panel) && /FACT_LABEL\[roughFact/.test(panel));
  check("12. the step box asks the exact day only where the page asks it, and not once it is declined", /const asks = asksExactDay && offerChoices\.choiceOf\(exactDayKey\(question\.id\)\) === null;/.test(panel) && /asks \? HELD_ROUGH_DATE : HELD_ROUGH_DATE_LINE/.test(panel));
  check("12. \"I don't know the day\" is kept under exactDayKey through the one offer handler", /offerChoices\.record\(\{ key: exactDayKey\(question\.id\), fact: null \}, "unsure"\)/.test(panel));
  const askers = files.filter((file) => file !== "app/builder/_components/StageAnswerPanel.tsx" && /\basksExactDay\b/.test(codeOf(file)));
  check("12. only the builder (page 2) asks the exact day", askers.length === 1 && askers[0] === "app/builder/page.tsx", askers.join(", "));
  const builder = codeOf("app/builder/page.tsx");
  check("12. every step box in the builder asks it (page 2, both routes)", (builder.match(/<StageAnswerPanel\b/g) ?? []).length === (builder.match(/^\s*asksExactDay$/gm) ?? []).length);
  const key = exactDayKey("sc-date-injury");
  check("12. a declined day is kept: the key is an offer key and reads back as declined", isOfferKey(key) && offerChoicesOf({ [CASE_FILE_SECTION]: { offerChoices: withOfferChoice({}, key, "unsure") } })[key] === "unsure");
  check("12. the question carries the held words and asks only the day", HELD_ROUGH_DATE.includes("{held}") && HELD_ROUGH_DATE.includes("{label}") && /exact date\?$/.test(HELD_ROUGH_DATE) && !/\?/.test(HELD_ROUGH_DATE_LINE));
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("not sure is never asked again: every check passed.");
