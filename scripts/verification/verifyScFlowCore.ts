/**
 * THE NEW SMALL CLAIMS FLOW'S CORE, WITHOUT A BROWSER (site owner, 26 Nov 2026, rebuild step 2).
 *
 * Checks, as properties, over every Small Claims story of the journey matrix (tests/browser/matrix/matrixStories.ts),
 * signed in (with the story's recorded AI reading, tests/browser/fixtures/real-ai) and as a guest (no reading):
 *   1. the story's facts become record slots "stated in the story" (flow/storyStated.ts withStoryStated), never the
 *      person's own answer, and the Understood step offers exactly those, once (missingFacts "reading");
 *   2. Jason's story (chrome-defamation): the amount and the date are offered from the story; a guest's offers come from
 *      the story alone (the reading is never read for a guest);
 *   3. confirmed on the Understood step, a fact is never offered or asked again (missingFacts "reading" and
 *      "questions"); said "not right", it is asked on the Questions page, once, and never offered again; "not sure"
 *      settles it;
 *   4. with nothing filed, no fact about court papers (claimServed, filed, servedDate, claimIssuedDate, courtFileNumber,
 *      courtDate, conferenceDate, defenceFiledDate) is offered or asked by the new flow; the defence's own facts only for
 *      the person responding; a kind's own question (who heard the words) only once that kind is the person's;
 *   5. the Questions page's words come from the question bank, and every question asks the fact it is listed for
 *      (factsOfQuestion.ts), so the wording table cannot drift from the facts;
 *   7. the flow's questions are all the review's Confirm needs: Yes to every Understood line and "not sure" to every
 *      question on the Questions page leaves nothing in intakeReview.ts remainingEssentialQuestions, so its Confirm is
 *      never refused (the matrix's served-defendant and wrong-place journeys, 26 Nov 2026: "Review was not saved",
 *      because the papers' questions were asked by the Confirm's gate and not by the Questions page);
 *   8. the other side's name the story gives is offered on the Parties step from the story's own words, with no AI
 *      (storyOffers.ts offeredOtherParty, its Small Claims part): every SC matrix story's own other side; two people named, nothing; the
 *      person's own name, never (the new flow's matrix, 26 Nov 2026: asked cold in 6 of 7 stories, because names are
 *      hidden from the AI reading);
 *   9. every fact a story gives (the matrix story's own list) that the Understood step holds is offered there, signed
 *      in and as a guest: the other side's name is the Parties step's (check 8). The kitchen story's deposit, demand
 *      letter and job (26 Nov 2026) were never offered;
 *  10. the element map is built once when a catalogue kind is confirmed (flow/elementMapForKind.ts), with every element of
 *      the kind not yet, saved in flow.elementStates (which the case file reads), and never built again; a held record
 *      is kept (the contractor case with no map saved, 27 Nov 2026, whose "I have this" threw);
 *  11. "Yes, all" through the real write path (each value under its question's id in builder.initialAnswers, the case
 *      file read again), signed in and as a guest: nothing confirmed is offered or asked again, and the review
 *      (flow/reviewLines.ts) shows every confirmed fact once, in the words confirmed, never "Not answered yet" (#568's
 *      switch-on acceptance run, 27 Nov 2026: "March 2026" confirmed, then "When it happened: Not answered yet");
 *  12. one sentence of the story shows once on the Understood step and once on the Review (flow/oncePerScreen.ts), every
 *      fact still confirmed and kept, and a quote drawn under a value holds that value (the acceptance run of 28 Nov 2026:
 *      story 8's first sentence four times; story 1's $12,500 "quoted" from a sentence with no amount in it);
 *  13. what the story states is never asked on the Questions page (the acceptance run of 28 Nov 2026): the evidence the
 *      person says they have is offered on Understood and not asked; the defamation question asks only the parts the
 *      story and the record do not give (never when, once when it happened is held or offered; never who, when the story
 *      names who received the words), and always the exact words;
 *  14. the case page lists what was confirmed with no slot of its own (what was paid, what was tried to settle it) and the
 *      person's own address, postal code, phone and email, from the saved record as a reload reads it, no sentence twice
 *      (the acceptance run of 28 Nov 2026: 12 rows, missing before and after a reload);
 *  15. the person's own details saved in another of their cases are offered on the Parties step, once each, never filled
 *      in for them, never the other side's, and never over a detail this case holds (story 8b asked again for the address,
 *      postal code, phone and email story 8 saved in the same account, 28 Nov 2026);
 *  16. the Forms step's evidence list shows only elements whose catalogue condition the record meets (story 7, a private
 *      text: "broadcast", "written notice");
 *   6. withStoryStated never changes the record it is given (the old screens read the record as before) and never
 *      replaces the person's own answer, "not sure", or a story value they said was not right.
 *  24b. page 2 names both parties (round of 15 Dec 2026, E5): the person's own name and address from the one function the
 *      case page reads too (storyLines.ts ownPartyLines), "Not known yet" for a name not held, above the other party.
 *
 * Failure it exists to catch: the new flow asking again what the story said or the person confirmed (Jason's live test),
 * asking about court papers that do not exist, or a guest's story read with the AI.
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { caseFileOf, type CaseFile, type SlotFact } from "../../src/lib/case-system/caseFile/caseFile";
import { missingFacts, FLOW_QUESTIONS } from "../../src/lib/case-system/caseFile/missingFacts";
import { kindChoices, readingOfSections, smallClaimsKinds, withStoryStated, READING_ONLY_FACTS, STATED_EXTRAS, STATED_FACTS, understoodOfferKey, type FlowReading, type StatedFact } from "../../src/lib/case-system/flow/storyStated";
import { KIND_QUESTION, NOTICE_QUESTION, storyAnswers, storyHeldOf } from "../../src/lib/case-system/flow/storyAnswers";
import { COURT_OFFICE_QUESTION, courtCityIn, courtCityOf, rightCourtCityOf } from "../../src/lib/case-system/caseFile/courtCity";
import { practicalFor } from "../../src/lib/content-library/nextStepPractical";
import { DOC, journeysOf } from "../../tests/browser/acceptance/rules";
import { factsOfQuestion } from "../../src/lib/case-system/caseFile/factsOfQuestion";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { remainingEssentialQuestions } from "../../src/lib/case-system/intakeReview";
import { offeredOtherParty } from "../../src/lib/case-system/caseFile/storyOffers";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { elementMapForKind } from "../../src/lib/case-system/flow/elementMapForKind";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { ALSO_KNOWN_AS_LABEL, COURT_OFFICE_TO_FILE, NOT_KNOWN_YET } from "../../src/lib/case-system/copy/flowCopy";
import { formatForCourt, isRealIsoDate } from "../../src/lib/case-system/dates";
import { accountEmailToOffer, ACCOUNT_OFFER_KEY, storyPartyOffers, type PartiesRecord } from "../../src/lib/case-system/parties/parties";
import * as partiesModule from "../../src/lib/case-system/parties/parties";
import { evidenceForRecord } from "../../src/lib/case-system/results/scResults";
import { heldExtraLines, ownPartyLines } from "../../src/lib/case-system/caseFile/storyLines";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { linesWithQuotesOnce, sameSentence, togetherBySentence } from "../../src/lib/case-system/flow/oncePerScreen";

const ROOT = process.cwd();
const smallClaimsOtherSide = (story: string) => offeredOtherParty(story, [], { court: "small-claims" });
import { MATRIX_STORIES } from "../../tests/browser/matrix/matrixStories";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000001";
const PAPER_FACTS = ["claimServed", "filed", "servedDate", "claimIssuedDate", "courtFileNumber", "courtDate", "conferenceDate", "defenceFiledDate"];

/** The record of a matrix story as the builder holds it after the start and the story (no answers yet). */
function recordOf(story: (typeof MATRIX_STORIES)[number]): CaseFile {
  const checkpoint: Checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, situation: { record: { ...story.situation, courtFrom: "choice" } } } } as Checkpoint;
  return caseFileOf(checkpoint);
}

/** The story's recorded AI reading (its facts and matters' titles), as the home page received it. */
function readingOf(id: string): FlowReading | null {
  const file = path.join("tests", "browser", "fixtures", "real-ai", `matrix-${id}`, "r1.json");
  if (!existsSync(file)) return null;
  const entry = (JSON.parse(readFileSync(file, "utf8")) as { entries: { step: string; output: unknown }[] }).entries.find((item) => item.step === "story-reading");
  if (!entry) return null;
  const output = (typeof entry.output === "string" ? JSON.parse(entry.output) : entry.output) as { facts?: { label: string; value: string }[]; matters?: { title: string }[] };
  return { facts: output.facts ?? [], matterTitles: (output.matters ?? []).map((matter) => matter.title) };
}

/** A fact confirmed on the Understood step: the person's own answer (the slot the record keeps for it). */
const confirmed = (record: CaseFile, fact: SlotFact): CaseFile => ({ ...record, [fact]: { ...record[fact], confirmed: true, source: { kind: "answer", question: "reading" } } });
/** "No, that's not right" on the Understood step, as the page keeps it (its offer choice), read again through the core. */
const notRight = (before: CaseFile, story: (typeof MATRIX_STORIES)[number], signedIn: boolean, fact: StatedFact): CaseFile => withStoryStated(before, { story: story.text, reading: readingOf(story.id), signedIn, choices: { [understoodOfferKey(fact)]: "no" } });
const notSure = (record: CaseFile, fact: SlotFact): CaseFile => ({ ...record, [fact]: { state: "unsure", source: { kind: "answer", question: "reading" }, confirmed: true } });
const asked = (record: CaseFile) => missingFacts(record, "questions").flatMap((item) => item.facts as string[]);
const offered = (record: CaseFile) => missingFacts(record, "reading").map((item) => item.field);

const SMALL_CLAIMS = MATRIX_STORIES.filter((story) => story.court === "small-claims");
check("the matrix has Small Claims stories, Jason's among them", SMALL_CLAIMS.length >= 6 && SMALL_CLAIMS.some((story) => story.id === "chrome-defamation"), SMALL_CLAIMS.map((s) => s.id).join(", "));

for (const story of SMALL_CLAIMS) {
  const before = recordOf(story);
  const frozen = JSON.stringify(before);
  for (const signedIn of [true, false]) {
    const who = `${story.id} ${signedIn ? "signed in" : "guest"}`;
    const record = withStoryStated(before, { story: story.text, reading: readingOf(story.id), signedIn });
    check(`${who}: the record it was given is unchanged`, JSON.stringify(before) === frozen);
    // 1. Stated, never the person's own; offered exactly once each.
    const stated = STATED_FACTS.filter((fact) => record[fact]?.source?.kind === "story");
    // The facts with no slot the story states (what was paid, what was tried to settle it), offered after the slots.
    const extras = STATED_EXTRAS.filter((fact) => record.storyStated?.[fact]);
    check(`${who}: every story value is stated in the story, not confirmed`, stated.every((fact) => record[fact].confirmed === false), stated.join(","));
    check(`${who}: the Understood step offers exactly the stated facts`, JSON.stringify(offered(record)) === JSON.stringify([...stated, ...extras]), `${offered(record)} vs ${[...stated, ...extras]}`);
    for (const fact of extras) {
      // A fact with no slot: the person's Yes is their answer under its own id; any choice ("no", "not sure") ends the offer.
      const answered = withStoryStated({ ...before, answers: { ...before.answers, [fact]: record.storyStated?.[fact]?.value ?? "" } }, { story: story.text, reading: readingOf(story.id), signedIn });
      check(`${who}: "${fact}" confirmed is not offered again`, !offered(answered).includes(fact));
      for (const choice of ["no", "unsure"]) check(`${who}: "${fact}" answered "${choice}" is not offered again`, !offered(withStoryStated(before, { story: story.text, reading: readingOf(story.id), signedIn, choices: { [understoodOfferKey(fact)]: choice } })).includes(fact));
    }
    check(`${who}: nothing offered is also asked`, !offered(record).some((fact) => asked(record).includes(fact)), `${offered(record)} / ${asked(record)}`);
    // 3. Confirm everything offered: nothing of it is offered or asked again.
    let all = record;
    for (const fact of stated) all = confirmed(all, fact);
    if (extras.length) all = { ...all, answers: { ...all.answers, ...Object.fromEntries(extras.map((fact) => [fact, record.storyStated?.[fact]?.value ?? ""])) }, storyStated: undefined };
    check(`${who}: confirmed once, never offered or asked again`, offered(all).length === 0 && !stated.some((fact) => asked(all).includes(fact)), `${offered(all)} / ${asked(all)}`);
    if (stated.length) {
      const first = stated[0];
      const wrong = notRight(before, story, signedIn, first);
      // Asked on the Questions page when the fact applies to the person's side; a fact that does not (the claim's amount
      // for the person being sued: site owner, 30 Nov 2026, decision 2) is never asked. Never offered again either way.
      const applies = !(first === "amount" && story.side === "defendant");
      check(`${who}: "${first}" said not right is ${applies ? "asked on the Questions page" : "never asked (not the person's side's)"} and not offered again`, asked(wrong).includes(first) === applies && !offered(wrong).includes(first), `${asked(wrong)} / ${offered(wrong)}`);
      check(`${who}: "${first}" said not sure is never asked or offered`, !asked(notSure(record, first)).includes(first) && !offered(notSure(record, first)).includes(first));
      check(`${who}: a second reading never replaces a value said not right`, withStoryStated(wrong, { story: story.text, reading: readingOf(story.id), signedIn, choices: { [understoodOfferKey(first)]: "no" } })[first].declined === true);
    }
    // 4. Nothing about court papers when nothing is filed; the defence's facts only when responding.
    const everything = [...offered(record), ...asked(record), ...asked(all)];
    if (story.nothingFiled) check(`${who}: nothing filed, so no question about court papers`, !everything.some((fact) => PAPER_FACTS.includes(fact)), everything.join(","));
    const responding = story.side === "defendant";
    const defence = missingFacts(all, "questions").map((item) => item.field).filter((id) => ["sc-defendant-response-facts", "sc-defendant-admission-payment", "sc-defendant-counterclaim"].includes(id));
    check(`${who}: the defence's questions ${responding ? "are" : "are not"} asked`, responding ? defence.length > 0 : defence.length === 0, defence.join(","));
    check(`${who}: who heard the words is asked only once the kind is defamation`, !missingFacts(all, "questions").some((item) => item.field === "sc-defamation-publication-details") || (all.claimKind.confirmed && /defamation/.test(String(all.claimKind.value))));
  }
}

// 2. Jason's story.
{
  const story = SMALL_CLAIMS.find((item) => item.id === "chrome-defamation")!;
  const signedIn = withStoryStated(recordOf(story), { story: story.text, reading: readingOf(story.id), signedIn: true });
  const guest = withStoryStated(recordOf(story), { story: story.text, reading: readingOf(story.id), signedIn: false });
  check("Jason's story: the amount is offered from the story", /10,?000/.test(String(signedIn.amount.value)) && signedIn.amount.source?.kind === "story", JSON.stringify(signedIn.amount));
  check("Jason's story: the date is offered from the story", /2025-09-14|September 14, 2025/.test(String(signedIn.whenHappened.value)), JSON.stringify(signedIn.whenHappened));
  check("Jason's story: the date's words are the story's own sentence", signedIn.whenHappened.source?.kind === "story" && signedIn.whenHappened.source.quote === "She said it on sept 14 2025.", JSON.stringify(signedIn.whenHappened.source));
  check("every story value's words are in the story", SMALL_CLAIMS.every((item) => { const r = withStoryStated(recordOf(item), { story: item.text, reading: readingOf(item.id), signedIn: true }); return STATED_FACTS.every((fact) => r[fact].source?.kind !== "story" || item.text.includes(r[fact].source.quote)); }));
  check("Jason's story: a guest is offered the same from the story alone", guest.amount.value === signedIn.amount.value && guest.whenHappened.value === signedIn.whenHappened.value);
  const kind = String(signedIn.claimKind.value ?? "");
  check("Jason's story: the kind is offered only when one kind fits, else asked on the Questions page", signedIn.claimKind.source?.kind === "story" ? /defamation/.test(kind) : asked(signedIn).includes("claimKind"), JSON.stringify(signedIn.claimKind));
  const withPublication = { ...confirmed(signedIn, "amount"), claimKind: { state: "answered", value: "sc-claim-defamation-libel-slander", source: { kind: "answer", question: "reading" }, confirmed: true } } as CaseFile;
  check("Jason's story: once the kind is defamation, who heard the words is asked", missingFacts(withPublication, "questions").some((item) => item.field === "sc-defamation-publication-details"));
  check("Jason's story: said not sure, who heard the words is not asked again", !missingFacts({ ...withPublication, unknownQuestions: ["sc-defamation-publication-details"] }, "questions").some((item) => item.field === "sc-defamation-publication-details"));
  const viaRecord = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, builder: { initialUnknowns: ["sc-defamation-publication-details"] } } } as Checkpoint);
  check("the record reads the questions said not sure (builder.initialUnknowns)", viaRecord.unknownQuestions?.includes("sc-defamation-publication-details") === true, JSON.stringify(viaRecord.unknownQuestions));
  check("Jason's story: once answered, who heard the words is not asked again", !missingFacts({ ...withPublication, answers: { "sc-defamation-publication-details": "Her friends, at a party" } }, "questions").some((item) => item.field === "sc-defamation-publication-details"));
}

// 5. Wording only from the question bank; each question asks the fact it is listed for.
{
  const bank = new Set(QUESTION_BANK.map((question) => question.id));
  const missing = FLOW_QUESTIONS.filter((item) => !bank.has(item.question));
  check("every question of the Questions page is in the question bank", missing.length === 0, JSON.stringify(missing));
  const wrong = FLOW_QUESTIONS.filter((item) => !factsOfQuestion(item.question).includes(item.fact));
  check("every question asks the fact it is listed for", wrong.length === 0, JSON.stringify(wrong));
  check("no fact is listed twice", new Set(FLOW_QUESTIONS.map((item) => item.fact)).size === FLOW_QUESTIONS.length);
}

// 7. The Questions page asks all the Confirm needs.
for (const story of SMALL_CLAIMS) {
  for (const signedIn of [true, false]) {
    const who = `${story.id} ${signedIn ? "signed in" : "guest"}`;
    const builder: Record<string, unknown> = {};
    const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, situation: { record: { ...story.situation, courtFrom: "choice" } }, builder } } as unknown as Checkpoint;
    const read = () => withStoryStated(caseFileOf(checkpoint), { story: story.text, reading: readingOf(story.id), signedIn });
    const answers: Record<string, string> = {};
    for (const item of missingFacts(read(), "reading")) {
      const question = FLOW_QUESTIONS.find((entry) => entry.fact === item.field)?.question;
      if (question && item.value) answers[question] = item.value;
    }
    builder.initialAnswers = answers;
    builder.initialUnknowns = missingFacts(read(), "questions").map((item) => item.field);
    const left = remainingEssentialQuestions(checkpoint, undefined, true).map((question) => question.id);
    // With the switch off the old Confirm is unchanged: it still waits on everything else the same way (only the own-claim fact differs).
    check(`${story.id} ${signedIn ? "signed in" : "guest"}: the new flow drops only the own-claim question from Confirm`, remainingEssentialQuestions(checkpoint, undefined, false).map((question) => question.id).filter((id) => !left.includes(id)).every((id) => factsOfQuestion(id).includes("defendantsClaim")));
    check(`${who}: after the flow's questions, the review's Confirm needs nothing more`, left.length === 0, left.join(", "));
  }
}

// 8. The other side's name, from the story's own words.
for (const story of SMALL_CLAIMS) {
  const expected = (story as { facts?: { otherParty?: string } }).facts?.otherParty ?? null;
  const offer = smallClaimsOtherSide(story.text);
  check(`${story.id}: the other side the story names is offered from its words`, offer?.value === expected && Boolean(offer && story.text.includes(offer.quote)), JSON.stringify(offer));
}
check("two people named: no other side is offered", smallClaimsOtherSide("Synthetic: my friend Sam Testone and my neighbour Pat Testtwo both owe me $500.") === null);
check("the person's own name is never the other side", smallClaimsOtherSide("Synthetic: My name is Lee Testself. I am owed $800 for work I did.") === null);

// 9. Every fact the story gives, that the Understood step holds, is offered there, by the reader trusted with it (3 Dec 2026):
// the pattern reader for the facts it reads right (all but READING_ONLY_FACTS); the others from the checked AI reading only. These
// recorded readings carry no checked "stated" list, so a fact only the reading may fill is left to be asked, never filled
// by the pattern reader (it filed a loan as what was paid and the other side's letter as the person's own effort).
for (const story of SMALL_CLAIMS) {
  const given = Object.keys((story as { facts?: Record<string, string> }).facts ?? {}).filter((fact) => fact !== "otherParty" && ([...STATED_FACTS, ...STATED_EXTRAS] as readonly string[]).includes(fact));
  for (const signedIn of [true, false]) {
    const shown = offered(withStoryStated(recordOf(story), { story: story.text, reading: readingOf(story.id), signedIn }));
    const missed = given.filter((fact) => !READING_ONLY_FACTS.has(fact) && !shown.includes(fact));
    check(`${story.id} ${signedIn ? "signed in" : "guest"}: every fact the story gives is offered on the Understood step`, missed.length === 0, missed.join(", "));
    const byPattern = shown.filter((fact) => READING_ONLY_FACTS.has(fact));
    check(`${story.id} ${signedIn ? "signed in" : "guest"}: no fact only the checked reading may fill is filled without it`, byPattern.length === 0, byPattern.join(", "));
  }
}

// 10. The element map, built once when the kind is confirmed (site owner, 27 Nov 2026, decision 1): the contractor case
// with no map saved (staging 91f708d3), whose "I have this" threw on every element.
{
  const KIND_QUESTION = FLOW_QUESTIONS.find((item) => item.fact === "claimKind")?.question ?? "";
  const withKind = (kindId: string | null, depthStateMap?: Record<string, unknown>) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
    sections: { story: { text: "Synthetic: the kitchen was left half done." }, builder: { initialAnswers: kindId ? { [KIND_QUESTION]: kindId } : {} }, ...(depthStateMap ? { flow: { elementStates: depthStateMap } } : {}) } } as unknown as Checkpoint);
  for (const kind of CLAIM_TYPES) {
    const ids = kind.plaintiffElements.map((element) => element.id);
    const built = elementMapForKind(withKind(kind.id));
    check(`${kind.id}: confirmed with no map saved, a map is built with every element, each not yet`, Boolean(built) && ids.every((id) => built![id]?.state === "not-yet"), built ? ids.filter((id) => !built[id]).join(", ") : "nothing built");
    check(`${kind.id}: the built map, saved in the checkpoint, is the case file's own (and nothing is built again)`, built !== null && elementMapForKind(withKind(kind.id, built)) === null);
  }
  const contractor = CLAIM_TYPES.find((type) => type.id === "sc-claim-contractor-poor-or-incomplete-work")!;
  const first = contractor.plaintiffElements[0];
  const held = { [first.id]: { elementId: first.id, elementName: first.name, state: "provided", providedVia: "depth-answer", userText: "The signed contract", questionId: "attestation:x" } };
  const partial = elementMapForKind(withKind(contractor.id, held));
  check("a map that holds some of the kind's elements keeps each record as it is and adds the rest", partial !== null && partial[first.id]?.state === "provided" && partial[first.id]?.userText === "The signed contract" && contractor.plaintiffElements.every((element) => partial[element.id]));
  check("the checkpoint's map is read as the case file's element map", withKind(null, held).elementStates?.[first.id] !== undefined);
  check("no kind confirmed: nothing is built", elementMapForKind(withKind(null)) === null);
  check("a category word is not a catalogue kind: nothing is built", elementMapForKind(withKind("Work or a service you paid for (e.g. a contractor)")) === null);
  // Page 1 of the two pages builds and saves it (1 Dec 2026; it was the flow's shell).
  const shell = readFileSync(path.join(ROOT, "app/builder/_flow/CaseQuestions.tsx"), "utf8");
  check("the flow saves the built map once, through the one writer, into flow.elementStates", /elementMapForKind\(record\)/.test(shell) && /writeAnswer\(recovery,\s*"flow",\s*"elementStates"/.test(shell));
}

// 11. "Yes, all" through the REAL write path (UnderstoodStep accept: each line's value under its question's id in
// builder.initialAnswers, then the case file read again), not a slot set by hand: every fact confirmed there is never
// asked again, and the review shows it in the words the person confirmed, never "Not answered yet" (acceptance run of
// #568 with the switch on, 27 Nov 2026: "March 2026" confirmed, then "When it happened: Not answered yet"; what was
// agreed, paid and tried to settle it confirmed, then not on the review).
const questionIdOf = (fact: string) => FLOW_QUESTIONS.find((item) => item.fact === fact)?.question ?? fact;
const afterYesAll = (story: (typeof MATRIX_STORIES)[number], signedIn: boolean): { offers: ReturnType<typeof missingFacts>; record: CaseFile } => {
  const make = (answers: Record<string, string>) => {
    const checkpoint: Checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, situation: { record: { ...story.situation, courtFrom: "choice" } }, builder: { initialAnswers: answers } } } as Checkpoint;
    const base = caseFileOf(checkpoint);
    return withStoryStated(base, { story: story.text, reading: readingOf(story.id), signedIn, choices: {} });
  };
  const offers = missingFacts(make({}), "reading");
  return { offers, record: make(Object.fromEntries(offers.filter((item) => item.value).map((item) => [questionIdOf(item.field), item.value as string]))) };
};
const norm11 = (words: string) => words.toLowerCase().replace(/[$,]|\.00\b/g, "").replace(/\s+/g, " ").trim();
for (const story of SMALL_CLAIMS) for (const signedIn of [true, false]) {
  const { offers, record } = afterYesAll(story, signedIn);
  const lines = reviewLines(record);
  const who = `${story.id} (${signedIn ? "signed in" : "guest"})`;
  const again = [...new Set([...offered(record), ...asked(record).filter((fact) => offers.some((item) => item.field === fact))])];
  check(`11 ${who}: nothing confirmed on Understood is offered or asked again`, again.length === 0, again.join(", "));
  const missing = offers.filter((item) => item.field !== "otherParty").filter((item) => {
    const line = lines.find((each) => each.fact === item.field);
    if (!line || (line.kind === "slot" && line.notAnswered)) return true;
    // A full day is shown as the court writes it ("September 14, 2025"); anything else as given.
    const given = isRealIsoDate(item.value ?? "") ? formatForCourt(item.value as string) : item.value ?? "";
    return item.field !== "claimKind" && !norm11(line.words).includes(norm11(given));
  });
  check(`11 ${who}: every confirmed fact is on the review, in its own words`, missing.length === 0, missing.map((item) => `${item.field}="${item.value}" -> ${JSON.stringify(lines.find((each) => each.fact === item.field) ?? "not listed")}`).join("; "));
  const facts = lines.map((line) => line.fact);
  check(`11 ${who}: each review line once`, facts.length === new Set(facts).size, facts.join(", "));
}

// 12. One sentence once per screen, over the matrix stories and the acceptance stories (the screens as drawn: each line's
// value, then its quote).
const ACCEPTANCE = [...readFileSync(path.join(ROOT, "docs/acceptance/small-claims-journeys.md"), "utf8").matchAll(/"story": "((?:[^"\\]|\\.)*)"/g)].map((match, index) => ({ id: `acceptance-${index + 1}`, text: JSON.parse(`"${match[1]}"`) as string }));
/** What each story of the journeys document states (its `stated`), by the story's words: the property a check reads, never a pinned phrase. */
const STATED_BY_STORY = new Map(journeysOf(readFileSync(path.join(ROOT, DOC), "utf8")).map((journey) => [journey.story, journey.stated] as const));
const statedOf = (text: string): Record<string, string> => STATED_BY_STORY.get(text) ?? {};
check("12 the acceptance stories are read", ACCEPTANCE.length >= 8, String(ACCEPTANCE.length));
// Each story as a guest and signed in with a reading that labels the amount ("Amount claimed: $12,500": the reading's own words, never the story's).
const guestAmount = (text: string) => missingFacts(withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text } } } as unknown as Checkpoint), { story: text, reading: null, signedIn: false, choices: {} }), "reading").find((item) => item.field === "amount")?.value;
for (const story of [...SMALL_CLAIMS.map((item) => ({ id: item.id, text: item.text })), ...ACCEPTANCE].flatMap((item) => { const amount = guestAmount(item.text); return [{ ...item, reading: null as FlowReading | null }, ...(amount ? [{ id: `${item.id} (signed in)`, text: item.text, reading: { facts: [{ label: "Amount claimed", value: amount }], matterTitles: [] } as FlowReading }] : [])]; })) {
  const make = (answers: Record<string, string>) => withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, builder: { initialAnswers: answers } } } as unknown as Checkpoint), { story: story.text, reading: story.reading, signedIn: Boolean(story.reading), choices: {} });
  const offers = missingFacts(make({}), "reading");
  const drawn = linesWithQuotesOnce(offers);
  const repeats = (texts: string[]) => texts.map(sameSentence).filter((words, index, all) => words.split(" ").length >= 4 && all.indexOf(words) !== index);
  const understood = repeats(drawn.flatMap((line) => [line.items[0].value ?? "", line.quote ?? ""]));
  check(`12 ${story.id}: no sentence twice on Understood`, understood.length === 0, understood.join(" | "));
  check(`12 ${story.id}: every offered fact is still on a line`, drawn.flatMap((line) => line.items).length === offers.length);
  const digits = (words: string) => words.replace(/[,\s]/g, "");
  const wrong = offers.filter((item) => item.field === "amount" && item.quote && !digits(item.quote).includes(digits(item.value ?? "").replace(/^\$|\.00$/g, "")));
  check(`12 ${story.id}: the amount's quote holds the amount`, wrong.length === 0, wrong.map((item) => `${item.value} <- "${item.quote}"`).join("; "));
  const lines = reviewLines(make(Object.fromEntries(offers.filter((item) => item.value).map((item) => [questionIdOf(item.field), item.value as string]))));
  const groups = togetherBySentence(lines, (line) => line.words);
  const review = repeats(groups.map((group) => group[0].words));
  check(`12 ${story.id}: no sentence twice on the Review, every line kept`, review.length === 0 && groups.flat().length === lines.length, review.join(" | "));
}
// A line whose sentences are within another's is the same words (live run of #644, story 9): one line, the longer shown.
{
  const agreed = { label: "What was agreed", words: "I hired Test Co. to renovate my kitchen for $12,000. We signed a contract on February 10, 2026 saying they would finish by April 15, 2026." };
  const evidence = { label: "Evidence you have", words: "We signed a contract on February 10, 2026 saying they would finish by April 15, 2026" };
  const other = { label: "What was paid", words: "I paid $6,000 up front to start the work" };
  for (const order of [[evidence, agreed, other], [agreed, evidence, other]]) {
    const groups = togetherBySentence(order, (line) => line.words);
    check(`12 a sentence within a longer line joins it, the longer shown (${order[0].label} first)`, groups.length === 2 && groups[0][0] === agreed && groups[0].includes(evidence) && groups[1][0] === other, JSON.stringify(groups.map((group) => group.map((line) => line.label))));
  }
  const dates = togetherBySentence([{ words: "April 15, 2026" }, { words: "April 15, 2026" }], (line) => line.words);
  check("12 a date or amount shown twice stays two facts", dates.length === 2);
}
// The two pages (1 Dec 2026): page 2's "What we have" draws the review's lines; the Understood step is gone.
for (const [file, fn] of [["app/builder/_flow/CaseTogether.tsx", "togetherBySentence("]] as const) check(`12 ${file} draws its lines through ${fn})`, readFileSync(path.join(ROOT, file), "utf8").includes(fn));

// 13. What the story states is not asked.
for (const story of ACCEPTANCE) {
  const record = withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, situation: { record: { ...SMALL_CLAIMS[0].situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": /text message|telling people/.test(story.text) ? "sc-claim-defamation-libel-slander" : "" } } } } as unknown as Checkpoint), { story: story.text, reading: null, signedIn: false, choices: {} });
  const asksNow = missingFacts(record, "questions");
  if (/\bI have (?:the |screenshots)|\bhave photos\b/.test(story.text)) {
    check(`13 ${story.id}: the evidence the story says they have is offered on Understood`, missingFacts(record, "reading").some((item) => item.field === "evidence"));
    check(`13 ${story.id}: and not asked on the Questions page`, !asksNow.some((item) => item.field === "sc-evidence-available"));
  }
  const publication = asksNow.find((item) => item.field === "sc-defamation-publication-details");
  if (publication) {
    const words = publication.words ?? QUESTION_BANK.find((item) => item.id === publication.field)!.text;
    check(`13 ${story.id}: the defamation question asks the exact words`, /exact words/.test(words), words);
    check(`13 ${story.id}: it never asks when (the story gives the date)`, !/\bwhen\b/i.test(words), words);
    // By what the story states (the journeys document's own `stated`), never a pinned phrase: story 11 names who received the
    // messages another way ("sent my uncle Nick messages"), and was asked (site owner, 1 Dec 2026, finding 4).
    if (statedOf(story.text).whoHeard) check(`13 ${story.id}: it never asks who received them (the story says who)`, !/\bwho\b/i.test(words), words);
    else check(`13 ${story.id}: it still asks who received them (the story names no one)`, /\bwho\b/i.test(words), words);
  }
  // Whether a defence was filed, when the story says (story 11: "did not file a defence; she has been noted in default"):
  // never asked, on either side's wording of the question (finding 4).
  if (statedOf(story.text).defenceFiled) {
    for (const where of [{ where: "going", started: "me", stage: "not-sure", court: "small-claims", courtFrom: "choice" }, { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" }]) {
      const asked = missingFacts(withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, situation: { record: where } } } as unknown as Checkpoint), { story: story.text, signedIn: false }), "questions").filter((item) => item.facts.includes("defenceFiled") || /defence-filed$/.test(item.field));
      check(`13 ${story.id} (${where.where}): whether a defence was filed is never asked (the story says)`, asked.length === 0, asked.map((item) => item.field).join(", "));
    }
  }
}

// 13a. The contractor told first (site owner's decision, 2 Dec 2026, "hold it from the story"): a contractor story that says
// the person asked the contractor to finish, fix, refund or pay back (a demand letter; emails asking them to finish) is
// never asked "did you tell the original contractor about the problem...?": page 1 holds Yes from the story (page 2 lists
// it with Change). A contractor story that says no such thing is still asked. Each story's own stated `demand`.
{
  const CONTRACTOR = "sc-claim-contractor-poor-or-incomplete-work";
  const pageOne = (text: string) => {
    const at = (answers: Record<string, string>) => withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text }, situation: { record: { ...SMALL_CLAIMS[0].situation, courtFrom: "choice" } }, builder: { initialAnswers: { [KIND_QUESTION]: CONTRACTOR, ...answers } } } } as unknown as Checkpoint), { story: text, signedIn: false });
    const held = storyAnswers(at({}), { [KIND_QUESTION]: CONTRACTOR });
    return { held, asked: missingFacts(at(held), "questions").map((item) => item.field) };
  };
  // The contractor stories that state the ask (stories 1 and 9); a loan or defamation story's ask is not a contractor's.
  const told = ACCEPTANCE.filter((story) => statedOf(story.text).demand && /\bcontract(?:ing|or)\b/i.test(story.text));
  check("13a the journeys document has contractor-told stories (stories 1 and 9)", told.length >= 2, String(told.length));
  for (const story of told) {
    const { held, asked } = pageOne(story.text);
    check(`13a ${story.id}: page 1 holds "Yes" from the story for telling the contractor first`, held[NOTICE_QUESTION] === "Yes", JSON.stringify(held));
    check(`13a ${story.id}: and never asks it`, !asked.includes(NOTICE_QUESTION), asked.join(", "));
  }
  const silent = pageOne("I hired Test Fakebuild Contracting Inc. to redo my bathroom for $8,000 and paid it all. The tiles are cracked and the tub leaks.");
  check("13a a contractor story that says nothing of it is still asked", silent.asked.includes(NOTICE_QUESTION) && silent.held[NOTICE_QUESTION] === undefined, JSON.stringify(silent));
  // Only what the PERSON sent or asked counts (site owner, 2 Dec 2026: "the words 'demand letter' alone must not set 'told
  // the contractor' to Yes ... If the other side sent the letter, ask the question").
  for (const theirs of [
    "I hired Test Fakebuild Contracting Inc. to redo my bathroom for $8,000. The tiles are cracked. They sent me a demand letter for the last $2,000.",
    "I hired Test Fakebuild Contracting Inc. to redo my bathroom for $8,000. The tiles are cracked. I received a letter of demand from their lawyer.",
    "I hired Test Fakebuild Contracting Inc. to redo my bathroom for $8,000. The tiles are cracked. There was a demand letter.",
  ]) {
    const read = pageOne(theirs);
    check(`13a a demand letter the person did not send is not "told the contractor": still asked ("${theirs.split(". ").at(-1)}")`, read.asked.includes(NOTICE_QUESTION) && read.held[NOTICE_QUESTION] === undefined, JSON.stringify(read.held));
  }
  for (const mine of [
    "I hired Test Fakebuild Contracting Inc. to redo my bathroom for $8,000. The tiles are cracked. I sent them a demand letter on May 2, 2026.",
    "I hired Test Fakebuild Contracting Inc. to redo my bathroom for $8,000. The tiles are cracked. My demand letter asked them to fix it.",
  ]) {
    check(`13a the person's own demand letter holds "Yes" ("${mine.split(". ").at(-1)}")`, pageOne(mine).held[NOTICE_QUESTION] === "Yes", JSON.stringify(pageOne(mine).held));
  }
}

// 13c. WHERE THE CLAIM IS: the court office comes from one source, never the city where the person lives (site owner, 1 Dec
// 2026, finding 5: stories 5 and 6 typed Kingston as their city and were shown the Kingston office for a claim filed in
// Ottawa). The story that says where the claim was filed is held as the answer and never asked; a story that does not say
// is asked once papers exist; nothing is asked before a claim exists; page 2's office list is the court city's only.
{
  const SERVED = { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" };
  const FILED = { where: "going", started: "me", filed: "claim", court: "small-claims", courtFrom: "choice" };
  const at = (text: string, situation: Record<string, unknown>, answers: Record<string, string> = {}, unknowns: string[] = [], stated: unknown[] = []) => withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text }, home: { readFrom: text, understood: { understanding: { stated, kinds: [] } } }, location: { city: "Kingston", province: "Ontario" }, situation: { record: situation }, builder: { initialAnswers: answers, ...(unknowns.length ? { initialUnknowns: unknowns } : {}) } } } as unknown as Checkpoint), { story: text, reading: readingOfSections({ story: { text }, home: { readFrom: text, understood: { understanding: { stated, kinds: [] } } } }, text), signedIn: true });
  const pageOne = (text: string, situation: Record<string, unknown>, stated: unknown[] = []) => {
    const held = storyAnswers(at(text, situation, {}, [], stated));
    return { held, asked: missingFacts(at(text, situation, held, [], stated), "questions").map((item) => item.field) };
  };
  // Every journey story that states where its claim was filed (story 6's own `filedWhere`).
  const filedStories = ACCEPTANCE.filter((story) => statedOf(story.text).filedWhere);
  check("13c the journeys document has a story that says where the claim was filed (story 6)", filedStories.length >= 1, String(filedStories.length));
  for (const story of filedStories) {
    const said = courtCityIn(new RegExp(statedOf(story.text).filedWhere, "i").exec(story.text)?.[0] ?? "");
    // What the reading states (design step 5): the court office, with the story's own sentence as its quote.
    const sentence = story.text.split(/(?<=[.!?])\s+(?=[A-Z])/).find((line) => new RegExp(statedOf(story.text).filedWhere, "i").test(line)) ?? "";
    const { held, asked } = pageOne(story.text, FILED, [{ fact: "courtLocation", value: said ?? "", quote: sentence }]);
    check(`13c ${story.id}: page 1 holds the court office the story names (${said})`, Boolean(said) && held[COURT_OFFICE_QUESTION] === said, JSON.stringify(held));
    check(`13c ${story.id}: and never asks it`, !asked.includes(COURT_OFFICE_QUESTION), asked.join(", "));
  }
  // The court office the story names is read by code from the official list (build spec s. 3, 22 Dec 2026; before, no code
  // read one): held with no reading, and never one of two cities a story names (never chosen between).
  check("13c a story that names the office, with no reading, holds it (code reads court offices from the official list)", storyAnswers(at("I filed my claim at the Small Claims Court in Ottawa on May 2, 2026.", FILED))[COURT_OFFICE_QUESTION] === "Ottawa");
  check("13c a sentence naming two court cities holds neither (never chosen between)", storyAnswers(at("I filed a claim in Ottawa and the clerk told me it should have been filed in Kingston.", FILED))[COURT_OFFICE_QUESTION] === undefined);
  check("13c a city that is a street's name, or a city where nothing is filed, is never held as the office", storyAnswers(at("I live at 12 Ottawa Court, Kingston. The shop is in Ottawa.", FILED))[COURT_OFFICE_QUESTION] === undefined);
  check("13c a court office whose quote does not write that city is never held", storyAnswers(at("I filed a claim against Test Car Ltd. last spring.", FILED, {}, [], [{ fact: "courtLocation", value: "Ottawa", quote: "I filed a claim against Test Car Ltd. last spring." }]))[COURT_OFFICE_QUESTION] === undefined);
  // A claim filed in the wrong place (owner's key, story 6): where it belongs, from the reading, for that step's office list.
  const WRONG = "I filed a claim against Testcar Sales Inc. for $4,000 in Ottawa, but the court office told me it should have been filed in Kingston, where the car was sold.";
  const wrong = at(WRONG, FILED, {}, [], [{ fact: "courtLocation", value: "Ottawa", quote: WRONG }, { fact: "rightCourtLocation", value: "Kingston", quote: WRONG }]);
  check("13c filed in the wrong place: where it belongs is the reading's (Kingston), where it was filed is Ottawa", rightCourtCityOf(wrong) === "Kingston" && storyAnswers(wrong)[COURT_OFFICE_QUESTION] === "Ottawa", JSON.stringify({ right: rightCourtCityOf(wrong), held: storyAnswers(wrong) }));
  check("13c no right place read, none shown (never the city the person lives in)", rightCourtCityOf(at(WRONG, FILED)) === "");
  const served = pageOne("On November 10, 2026 I was served with a Plaintiff's Claim. My former landlord says I owe $3,200 for damage to the apartment.", SERVED);
  check("13c a served story that names no court office is asked it on page 1", served.asked.includes(COURT_OFFICE_QUESTION) && served.held[COURT_OFFICE_QUESTION] === undefined, JSON.stringify(served));
  const before = pageOne("My neighbour borrowed $4,000 and has not paid it back.", { ...SMALL_CLAIMS[0].situation, courtFrom: "choice" });
  // Before anything is filed there is no office the claim is filed at, so nothing is held from the story (never the person's
  // own city); the person bringing it is asked only where they WILL file (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec
  // 2026), never "is the claim filed at".
  const beforeSituation = { ...SMALL_CLAIMS[0].situation, courtFrom: "choice" };
  const beforeAsk = missingFacts(at("My neighbour borrowed $4,000 and has not paid it back.", beforeSituation, before.held), "questions").find((item) => item.field === COURT_OFFICE_QUESTION);
  check("13c before anything is filed, no court office is held, and it is asked only as where the person will file", before.held[COURT_OFFICE_QUESTION] === undefined && (!beforeAsk || (beforeAsk.toFile === true && beforeAsk.words === COURT_OFFICE_TO_FILE.question)), JSON.stringify(beforeAsk));
  // The one source: the answer (a court city in it), never "not sure", never a word that is no court's city.
  check("13c the court city is the answer's saved court city", courtCityOf(at("x", SERVED, { [COURT_OFFICE_QUESTION]: "the Ottawa courthouse on Elgin" })) === "Ottawa");
  check("13c \"I'm not sure\" gives no court city", courtCityOf(at("x", SERVED, {}, [COURT_OFFICE_QUESTION])) === "" && courtCityOf(at("x", SERVED, { [COURT_OFFICE_QUESTION]: "I do not know yet" })) === "");
  check("13c words that name no saved court city give none", courtCityOf(at("x", SERVED, { [COURT_OFFICE_QUESTION]: "the one downtown" })) === "");
  // Page 2's office list (nextStepPractical.ts): only the court city's offices, whatever city the person lives in.
  const step = "defendant:served-defence-period-running";
  const known = practicalFor(step, "small-claims", "Kingston", true, "", "", { sideKnown: true, courtCity: "Ottawa" })?.courtOffices;
  check("13c page 2: with the court city known, every office listed is in it (not the city the person lives in)", Boolean(known && known.offices.length > 0 && known.offices.every((office) => office.address.join(" ").includes("Ottawa")) && known.city === "Ottawa"), JSON.stringify(known?.offices.map((office) => office.name)));
  const unknown = practicalFor(step, "small-claims", "Kingston", true, "", "", { sideKnown: true })?.courtOffices;
  check("13c page 2: with the court city not known, no office is listed as the person's (never the city they live in)", Boolean(unknown && unknown.offices.length === 0), JSON.stringify(unknown?.offices.map((office) => office.name)));
}

// 13b. The date the work was to be finished by, when the story says it (story 9), is offered on Understood and, confirmed
// through the real write path, not asked for a contractor kind.
{
  const text = ACCEPTANCE.find((story) => /finish by April 15, 2026/.test(story.text))!.text;
  const at = (answers: Record<string, string>) => withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text }, situation: { record: { ...SMALL_CLAIMS[0].situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-contractor-poor-or-incomplete-work", ...answers } } } } as unknown as Checkpoint), { story: text, reading: null, signedIn: false, choices: {} });
  const offer = missingFacts(at({}), "reading").find((item) => item.field === "completionDate");
  check("13b story 9: the finish date is offered from the story", /April 15, 2026/.test(offer?.value ?? ""), JSON.stringify(offer));
  check("13b the question is asked when the story says nothing confirmed yet or never, not after Yes", !missingFacts(at({ [questionIdOf("completionDate")]: offer?.value ?? "x" }), "questions").some((item) => item.field === "sc-contractor-completion-date"));
  check("13b while it is offered, it is not asked too", !missingFacts(at({}), "questions").some((item) => item.field === "sc-contractor-completion-date"));
  check("13b confirmed, it is on the review", reviewLines(at({ [questionIdOf("completionDate")]: offer?.value ?? "x" })).some((line) => line.fact === "completionDate"));
  check("13b a loan's \"pay it back by\" is not a finish date", !missingFacts(withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "He promised to pay it back by June 1, 2026." } } } as unknown as Checkpoint), { story: "He promised to pay it back by June 1, 2026.", reading: null, signedIn: false, choices: {} }), "reading").some((item) => item.field === "completionDate"));
}

// 13c. Every line of the Review can be changed ("Change anything that is not right"): the facts with no slot too, through
// the one writer (the round of 28 Nov 2026: what was paid, what was tried and the finish date had no Change).
{
  // Page 2's "What we have" (two pages, 1 Dec 2026; it was the Review step).
  const review = readFileSync(path.join(ROOT, "app/builder/_flow/CaseTogether.tsx"), "utf8");
  // Every kind of line has its Change: a slot by ChangeAnswer; a page 1 answer with no slot (caseFile/flowAnswers.ts, 29
  // Nov 2026) and a stated extra by the one words box (WordsChange), the extra under its own answer id (extraAnswerId);
  // each saved by the one writer.
  check("13c a line with no slot has its Change, saved under its own answer id by the one writer", /line\.kind === "slot" \? <ChangeAnswer[\s\S]{0,300}line\.kind === "answer" \? <WordsChange answerId=\{line\.fact\}[\s\S]{0,300}: <WordsChange answerId=\{extraAnswerId\(/.test(review) && /writeAnswer\(recovery, "builder", "initialAnswers"[\s\S]{0,160}\[answerId\]: words/.test(review));
  check("13c its open box is saved by Confirm like every other (openEdits.ts holdOpenEdit)", /holdOpenEdit\(`together:/.test(review));
}

// 14. The case page's list, from the saved record (what a reload reads).
for (const story of ACCEPTANCE) {
  const sections = (answers: Record<string, string>) => ({ story: { text: story.text }, builder: { initialAnswers: answers }, caseFile: { parties: { version: 1, declined: [], list: [{ id: "you", you: true, side: "yours", kind: "person", details: { street: "100 Test Street", postalCode: "K1A 0A1", phone: "613-555-0100", email: "acceptance.plaintiff@example.test" }, unsure: [] }] } } });
  const checkpoint = (answers: Record<string, string>) => ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: sections(answers) }) as unknown as Checkpoint;
  const offers = missingFacts(withStoryStated(caseFileOf(checkpoint({})), { story: story.text, reading: null, signedIn: false, choices: {} }), "reading");
  const saved = checkpoint(Object.fromEntries(offers.filter((item) => item.value).map((item) => [questionIdOf(item.field), item.value as string])));
  const file = caseFileOfMaster({ intakeCheckpoint: saved } as never, "small-claims");
  const lines = heldExtraLines(file);
  const shownWords = [...lines.map((line) => line.value), String(file.agreementTerms?.value ?? "")].join("\n");
  const missing = offers.filter((item) => (STATED_EXTRAS as readonly string[]).includes(item.field) && !shownWords.includes(item.value ?? ""));
  check(`14 ${story.id}: what was paid and tried is on the case page`, missing.length === 0, missing.map((item) => item.field).join(", "));
  check(`14 ${story.id}: and the person's own details`, ["100 Test Street", "K1A 0A1", "613-555-0100", "acceptance.plaintiff@example.test"].every((value) => shownWords.includes(value)), shownWords);
  const all = [...lines.filter((line) => !line.joinedTo).map((line) => line.value), String(file.agreementTerms?.value ?? "")].map(sameSentence).filter((words) => words.split(" ").length >= 4);
  check(`14 ${story.id}: no sentence twice`, all.length === new Set(all).size, all.join(" | "));
}
// The panel draws the rows of its one lines function, which reads heldExtraLines (review of 28 Dec 2026).
check("14 the case page draws them", /caseFilePanelLines\(file, court, stageLine\)/.test(readFileSync(path.join(ROOT, "app/cases/_components/CaseFilePanel.tsx"), "utf8")) && /heldExtraLines\(file\)/.test(readFileSync(path.join(ROOT, "src/lib/case-system/caseFile/caseFilePanelLines.ts"), "utf8")));

// 15. A new case never takes anything from another case (site owner, 10 Dec 2026, round 0.2; replaces rule (k) of 30 Nov,
// under which the Parties step filled the person's empty details from their five newest other cases and the owner's T2 case
// showed T1's name and street, an older case's postal code and phone, and its own city). The account's own email is offered
// alone, "From your account: is this you?", with Yes / No, and is written only on Yes.
{
  check("15 parties.ts keeps no carry from other cases", !("ownDetailsOfCases" in partiesModule) && !("withOwnCarried" in partiesModule), Object.keys(partiesModule).join(", "));
  const here: PartiesRecord = { version: 1, declined: [], list: [{ id: "you", you: true, side: "yours", kind: "person", details: {}, unsure: [] }, { id: "o", side: "other", details: {}, unsure: [] }] };
  const before = JSON.stringify(here);
  check("15 the account's email is offered while this case's entry has none", accountEmailToOffer(here, " a@example.test ") === "a@example.test");
  check("15 offering it changes nothing in the case", JSON.stringify(here) === before);
  check("15 never over an email this case holds", accountEmailToOffer({ ...here, list: [{ ...here.list[0], details: { email: "new@example.test" } }] }, "a@example.test") === null);
  check("15 never after \"not sure\"", accountEmailToOffer({ ...here, list: [{ ...here.list[0], unsure: ["email"] }] }, "a@example.test") === null);
  check("15 never again after No", accountEmailToOffer({ ...here, declined: [ACCOUNT_OFFER_KEY] }, "a@example.test") === null);
  check("15 nothing without an account email", accountEmailToOffer(here, null) === null && accountEmailToOffer(here, "  ") === null);
  check("15 nothing for a case with no entry of the person's own", accountEmailToOffer({ ...here, list: [here.list[1]] }, "a@example.test") === null);
  const page = readFileSync(path.join(ROOT, "app/_components/PartiesStep.tsx"), "utf8");
  check("15 the Parties step reads no other case", !/\.from\(\s*["']cases["']\s*\)/.test(page) && !/ownDetailsOfCases|withOwnCarried/.test(page));
  check("15 the Parties step offers the account's email with Yes / No and the account note", /accountEmailToOffer\(/.test(page) && /FROM_YOUR_ACCOUNT/.test(page) && /parties-account-yes/.test(page) && /parties-account-no/.test(page));
  // Round of 18 Dec 2026, E1: "name boxes before the account-email question". The name boxes are drawn once the kind is
  // known, so the offer waits for the kind, and the email box stays hidden while the offer waits (no box that flips).
  check("15 the account's email is offered only once the person's kind is chosen, after their name boxes", /\{party\.you && party\.kind && emailOffer && own\.length === 0 \? \(/.test(page)
    && page.indexOf("party.you && party.kind && emailOffer") > page.indexOf('party.kind === "person" ? (["firstName", "lastName"]')
    && /if \(status === "ask" && party\.you && detail === "email" && emailOffer\) return null;/.test(page));
}

// 16. The Forms step's evidence list by the catalogue's conditions.
{
  const text = ACCEPTANCE.find((story) => /private text message/.test(story.text))!.text;
  const record = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text }, builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-defamation-libel-slander" } } } } as unknown as Checkpoint);
  const names = evidenceForRecord(record).map((category) => `${category.name} ${category.why} ${category.examples.join(" ")}`).join("\n");
  check("16 a private text: no newspaper or broadcast notice evidence", !/broadcast|written notice/i.test(names), names.match(/[^\n]*(?:broadcast|written notice)[^\n]*/i)?.[0]?.slice(0, 160));
  check("16 the kind's other evidence still shows", names.length > 0);
}

// 17. No event question on the new flow's results step (site owner, 29 Nov 2026, decision (a)). "What kind of step was
// this?" (EventCandidateSurface) loads after the page and asks of a story sentence with no fact the record keeps; on the
// results step it raced the question log (question-logs on #577 4c34df2d and #578 0debe4ee). The surface still mounts
// everywhere else, so the old flow keeps it.
{
  const page = readFileSync(path.join(ROOT, "app/builder/page.tsx"), "utf8");
  const at = page.indexOf("<EventCandidateSurface");
  const mount = page.slice(page.lastIndexOf("{savedCaseId()", at), at);
  check("17 the builder leaves the event question off the new flow's results step", /!scV2Results\b/.test(mount), mount.replace(/\s+/g, " ").slice(-200));
  check("17 and still mounts it otherwise (one condition, not removed)", (page.match(/<EventCandidateSurface\b/g) ?? []).length === 1);
}

// 18. Whether a Defence is filed is asked in the words of the person's own side (Chrome on #580 (I), acceptance rule (u):
// story 6, who filed the claim, was asked "Have you filed a Defence (Form 9A) with the court yet?").
for (const [id, wanted, never] of [["sc-wrong-place", "sc-defence-filed", "sc-defendant-defence-filed"], ["sc-served-defendant", "sc-defendant-defence-filed", "sc-defence-filed"]] as const) {
  const story = SMALL_CLAIMS.find((entry) => entry.id === id)!;
  const record = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story.text }, situation: { record: { ...story.situation, courtFrom: "choice" } } } } as unknown as Checkpoint);
  const asked = missingFacts(record, "questions").map((item) => item.field);
  check(`18 ${id} (${story.side}): the defence question is ${wanted}, never ${never}`, asked.includes(wanted) && !asked.includes(never), asked.join(", "));
}

// 19. The kind list shows the kinds that fit the story (site owner, 30 Nov 2026, H): the reading names them from the site's
// list, they travel with the case (home.understood, as the reading's facts do), and the Questions page offers only those,
// with every kind behind "Show all kinds". No kinds named: every kind, as before. The person picks (s. 4).
{
  const LOAN = "sc-claim-personal-loan-between-individuals";
  const story = "I lent my neighbour $4,000 on March 3, 2026 and he never paid it back.";
  const sections = (kinds: unknown) => ({ story: { text: story }, home: { readFrom: story, understood: { understanding: { facts: [], matters: [{ title: "Unpaid loan", court: "small-claims" }], kinds } } } });
  const reading = readingOfSections(sections([LOAN, "not-a-kind"]), story);
  check("19 the reading's kinds travel with the case, only real kinds", JSON.stringify(reading?.kinds) === JSON.stringify([LOAN]), JSON.stringify(reading?.kinds));
  const record = (kinds: unknown, signedIn = true) => withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: sections(kinds) } as unknown as Checkpoint), { story, reading: readingOfSections(sections(kinds), story), signedIn });
  const all = smallClaimsKinds().map((kind) => kind.id);
  check("19 the Questions page offers only the kinds that fit", JSON.stringify(kindChoices(record([LOAN]), false).map((kind) => kind.id)) === JSON.stringify([LOAN]));
  check("19 \"Show all kinds\" offers every kind", JSON.stringify(kindChoices(record([LOAN]), true).map((kind) => kind.id)) === JSON.stringify(all));
  check("19 no kinds named: every kind, as before", JSON.stringify(kindChoices(record([]), false).map((kind) => kind.id)) === JSON.stringify(all));
  const page = readFileSync(path.join(ROOT, "app/builder/_flow/CaseQuestions.tsx"), "utf8");
  check("19 the Questions page draws the kind list from kindChoices, with its \"Show all kinds\" in the shared copy", /kindChoices\(record, showAllKinds\)/.test(page) && /KINDS_SHOW_ALL/.test(page) && !/smallClaimsKinds\(\)\.map/.test(page));
}

// 20. "I don't know yet" reads "Not known yet" on the review for every fact, the kind of claim too (site owner, 30 Nov 2026,
// acceptance rule (i): a kind said not sure showed "(blank)").
{
  const unsure = (fact: SlotFact) => reviewLines(notSure(caseFileOf(null as never), fact)).find((line) => line.fact === fact);
  for (const fact of ["claimKind", "amount", "whenHappened"] as SlotFact[]) {
    const line = unsure(fact);
    check(`20 ${fact} said not sure reads "${NOT_KNOWN_YET}" on the review, never blank`, line?.words === NOT_KNOWN_YET && Boolean((line as { notKnown?: boolean } | undefined)?.notKnown), JSON.stringify(line));
  }
}

// 21. The Case page never says "Your next step has not been shown yet" for a confirmed case whose next step is built from
// the record (the new Small Claims flow: no analysis, so the marker the old gate read is never written). Acceptance rule
// (w), 12 rows on 30 Nov 2026. One rule for "built from the record", read by the stage-answer route and the Case page.
{
  let stepFromRecordOnly: null | ((court: string | null | undefined, on?: boolean) => boolean) = null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  try { stepFromRecordOnly = (require("../../src/lib/case-system/flow/stepFromRecord") as { stepFromRecordOnly: typeof stepFromRecordOnly }).stepFromRecordOnly; } catch { /* missing: the check below fails */ }
  check("21 one rule says when the next step is built from the record: Small Claims with the new flow on, nothing else", Boolean(stepFromRecordOnly) && stepFromRecordOnly!("small-claims", true) && !stepFromRecordOnly!("small-claims", false) && !stepFromRecordOnly!("civil", true) && !stepFromRecordOnly!("family", true));
  const layout = readFileSync(path.join(ROOT, "app/cases/[id]/layout.tsx"), "utf8");
  check("21 the Case page's confirmed screen says the step is ready when it is built from the record, from the shared copy", /stepFromRecordOnly\(caseRecord\.court_path\)\s*\?[^:]*CASE_NEXT_STEP_READY/.test(layout));
  // Every guidance route reads the same rule through the gate, which decides it once (intakeReview.ts needsSavedAnalysis;
  // round 0.3, 10 Dec 2026): no route names a court of its own.
  const confirmation = readFileSync(path.join(ROOT, "src/lib/case-system/intakeReview.ts"), "utf8");
  const gate = readFileSync(path.join(ROOT, "src/lib/security/intakeGuidanceGate.ts"), "utf8");
  const routesNamingACourt = readdirSync(path.join(ROOT, "app/api"), { recursive: true }).map(String).filter((file) => file.endsWith("route.ts")).filter((file) => /withConfirmedGuidance\([^;]*noAnalysisFor/.test(readFileSync(path.join(ROOT, "app/api", file), "utf8")));
  check("21 the guidance gate reads the same rule, once, for every route", /=> !stepFromRecordOnly\(court\)/.test(confirmation) && /needsSavedAnalysis\(owned\.court_path\)/.test(gate) && routesNamingACourt.length === 0, routesNamingACourt.join(", "));
}

// 24. The person's own name is on "What we have so far" with their other details (site owner, 30 Nov 2026, sizing cause 4:
// story 8's Case page showed the address, phone and email it saved, never the name; acceptance rule (i) kept).
{
  const ID = "00000000-0000-4000-8000-000000000001";
  const withYou = (you: Record<string, unknown>) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } }, caseFile: { parties: { version: 1, declined: [], list: [{ id: "you", you: true, side: "yours", unsure: [], ...you }, { id: "o1", side: "other", kind: "person", details: { firstName: "Jordan", lastName: "Otherside" }, unsure: [] }] } } } } as unknown as Checkpoint);
  const nameLine = (file: CaseFile) => heldExtraLines(file).find((line) => line.fact === "you:name");
  const person = nameLine(withYou({ kind: "person", details: { firstName: "Sam", lastName: "Testperson", street: "100 Test Street" } }));
  check("24 the person's own name is listed with their details", person?.value === "Sam Testperson", JSON.stringify(person));
  check("24 a company's own name is listed as the company's", nameLine(withYou({ kind: "company", details: { companyName: "Testco Ltd." } }))?.value === "Testco Ltd.");
  check("24 never the other side's name, and no line when the person gave no name", !nameLine(withYou({ kind: "person", details: { street: "1 Road" } })) && !JSON.stringify(heldExtraLines(withYou({ kind: "person", details: {} }))).includes("Jordan"));
  // 24b. E5 (round of 15 Dec 2026): page 2 shows both parties' names and addresses (the person's own were missing in T1).
  const t1 = withYou({ kind: "person", details: { city: "Hamilton" } });
  const own = ownPartyLines(t1, { nameAlways: true });
  check("24b. T1 (no name given, the city held): page 2's own lines are \"Your name\" not known yet and \"Your city or town: Hamilton\"", own.length === 2 && own[0].fact === "you:name" && own[0].value === "" && own[1].fact === "you:city" && own[1].value === "Hamilton", JSON.stringify(own));
  const full = ownPartyLines(withYou({ kind: "person", details: { firstName: "Sam", lastName: "Testperson", street: "100 Test Street", city: "Hamilton" } }), { nameAlways: true });
  check("24b. a name and an address held: the name first, then the street and the city, each on its own line", full.map((line) => `${line.fact}=${line.value}`).join("|") === "you:name=Sam Testperson|you:street=100 Test Street|you:city=Hamilton", JSON.stringify(full));
  check("24b. the case page lists the same lines (heldExtraLines reads ownPartyLines), with no empty name line", JSON.stringify(heldExtraLines(t1).filter((line) => line.fact.startsWith("you:"))) === JSON.stringify(ownPartyLines(t1)) && !heldExtraLines(t1).some((line) => line.fact === "you:name"));
  const together = readFileSync(path.join(ROOT, "app/builder/_flow/CaseTogether.tsx"), "utf8");
  // The lines are worked out once, for the page and the free check (flow/pageTwoParties.ts, 22 Dec 2026); the page reads them.
  const pageTwoPartiesSource = readFileSync(path.join(ROOT, "src/lib/case-system/flow/pageTwoParties.ts"), "utf8");
  check("24b. page 2 draws ownPartyLines(record, { nameAlways: true }) before the other party's line, with Change to the Parties step", /ownPartyLines\([^\n]*\{ nameAlways: true[,} ]/.test(pageTwoPartiesSource) && /pageTwoParties\(record, toConfirm\)/.test(together) &&together.indexOf("ownLines.map((line) => partyLine(line, partiesHref))") >= 0 && together.indexOf("ownLines.map((line) => partyLine(line, partiesHref))") < together.indexOf('data-fact="otherParty" ') && /line\.value \|\| NOT_KNOWN_YET/.test(together) && /flow-review-change-\$\{line\.fact\.replace\(":", "-"\)\}`\} href=\{href\}/.test(together));
  // Since T4 items 2 and 3 (20 Dec 2026) the own lines also carry the story's waiting values (ownPartyLines' `waiting`), drawn by
  // one partyLine whose held lines link to the Parties step and whose waiting ones open the Change box (WaitingChange).
  // 24c. E3 (owner's round of 18 Dec 2026): the business name the person gave on the Parties step ("Ruiz Landscaping", T2)
  // is shown right under their name, on page 2, the case page and the Case file (the last two through heldExtraLines).
  const t2 = withYou({ kind: "person", details: { firstName: "Dana", lastName: "Testruiz", alsoKnownAs: "Testruiz Landscaping", city: "London" } });
  const t2Lines = ownPartyLines(t2, { nameAlways: true });
  check("24c. E3: the business name is listed right under the person's name, with the Parties step's own label", t2Lines[1]?.fact === "you:alsoKnownAs" && t2Lines[1]?.value === "Testruiz Landscaping" && t2Lines[1]?.label === ALSO_KNOWN_AS_LABEL.you && t2Lines[0]?.fact === "you:name", JSON.stringify(t2Lines));
  check("24c. E3: the case page and the Case file list it too (heldExtraLines)", heldExtraLines(t2).some((line) => line.fact === "you:alsoKnownAs" && line.value === "Testruiz Landscaping"));
  check("24c. E3: no business name given, no line", !ownPartyLines(t1, { nameAlways: true }).some((line) => line.fact === "you:alsoKnownAs"));
  const storyLinesSource = readFileSync(path.join(ROOT, "src/lib/case-system/caseFile/storyLines.ts"), "utf8");
  check("24b. one place builds the person's own lines: OWN_NAME_LABEL and OWN_DETAIL_LABELS are used only in ownPartyLines", (storyLinesSource.replace(/^import .*$/gm, "").match(/OWN_NAME_LABEL|OWN_DETAIL_LABELS\[/g) ?? []).length === 2 && storyLinesSource.indexOf("OWN_NAME_LABEL, value") > storyLinesSource.indexOf("export function ownPartyLines"));
}

// 22. A date question takes words (site owner, 30 Nov 2026, acceptance rule (v), stories 5 and 6): the question bank says a
// rough answer like "spring 2025" is fine and lists typed examples, but the Questions page drew a date picker, which takes
// no letters, so "I do not know yet" never landed and the question was asked again. A text box, with the review's example
// words from the shared copy; what is typed is held, and never asked again.
{
  const page = readFileSync(path.join(ROOT, "app/builder/_flow/CaseQuestions.tsx"), "utf8");
  check("22 the Questions page draws no date picker for a question (a rough date or \"I do not know yet\" can be typed)", !/type="date"/.test(page));
  check("22 its date box shows the example words from the shared copy, as the review's does", /DATE_BOX_EXAMPLE/.test(page) && /DATE_BOX_EXAMPLE/.test(readFileSync(path.join(ROOT, "app/_components/IntakeReviewPanel.tsx"), "utf8")));
  const ID = "00000000-0000-4000-8000-000000000001";
  const typed = (answers: Record<string, string>) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "claim-filed", court: "small-claims", courtFrom: "choice" } }, builder: { initialAnswers: answers } } } as unknown as Checkpoint);
  for (const [id, words] of [["sc-orient-when-happened", "spring 2025"], ["sc-orient-when-happened", "I do not know yet"], ["sc-date-claim-issued", "I do not know yet"], ["sc-date-claim-issued", "3 April 2026"]] as const) {
    const left = missingFacts(typed({ [id]: words }), "questions").map((item) => item.field);
    check(`22 "${words}" typed for ${id} is held: not asked again`, !left.includes(id), left.join(", "));
  }
}

// 23. Each side is asked only its own questions, for every kind (site owner, 30 Nov 2026, sizing cause 9: the person being
// sued was asked "What is the total dollar amount you are claiming?" and "What evidence do you have to support your
// claim?" on all 196 kinds). The question bank's own role marking (appliesWhen role) is the reference, never the registry
// the fix changes: no question the bank marks for one role is asked of the other side.
{
  const ID = "00000000-0000-4000-8000-000000000001";
  const roleOf = (id: string) => { const when = (QUESTION_BANK.find((question) => question.id === id) as { appliesWhen?: { field?: string; value?: unknown } } | undefined)?.appliesWhen; return when?.field === "role" ? String(when.value) : null; };
  const SIDES = {
    suing: { situation: { where: "starting", court: "small-claims", courtFrom: "choice" }, wrongRole: "responding" },
    "being sued": { situation: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" }, wrongRole: "bringing" },
  } as const;
  // Not yet decided (owner): the amount, for the person being sued, has no question in their own words in the bank; the
  // fact matrix asks it once they say the story's amount is not right. Only shrinks: delete an entry once it passes.
  const KNOWN_ROLE: Record<string, string> = {};
  for (const [side, { situation, wrongRole }] of Object.entries(SIDES)) {
    const wrong: string[] = [];
    const knownHere = new Set<string>();
    for (const kind of CLAIM_TYPES) {
      const record = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: situation }, builder: { initialAnswers: { "sc-orient-dispute-category": kind.id } } } } as unknown as Checkpoint);
      for (const item of missingFacts(record, "questions")) if (roleOf(item.field) === wrongRole) { if (KNOWN_ROLE[`${side} ${item.field}`]) knownHere.add(item.field); else wrong.push(`${kind.id}: ${item.field}`); }
    }
    for (const key of Object.keys(KNOWN_ROLE).filter((key) => key.startsWith(`${side} `))) check(`23 known, not yet decided: ${key} still asked (delete the entry once it is not)`, knownHere.has(key.slice(side.length + 1)), KNOWN_ROLE[key]);
    check(`23 the person ${side} is never asked a question the bank marks for the ${wrongRole} (${CLAIM_TYPES.length} kinds)`, wrong.length === 0, `${wrong.length}: ${[...new Set(wrong.map((w) => w.split(": ")[1]))].join(", ")}`);
  }
}

// 25. Decision 2, confirmed (site owner, 1 Dec 2026), and memory fix 1 (29 Dec 2026: kept in the record, still not asked):
// the person being sued is not asked to confirm the amount on the
// Understood step either. The amount the story states is shown as read, with no Yes/No and outside "Yes, all of this is
// right", and the Review page lists it with Change so they can correct it. The person suing is still offered it (Yes/No).
// Every kind. The rule is the registry's (factApplies): a story fact that does not apply to the person is shown, never
// offered, so this holds for any such fact, not the amount alone.
{
  const ID = "00000000-0000-4000-8000-000000000001";
  const STORY = "I received a claim saying I owe $4,500 for the fence work. I do not agree with it.";
  const SIDES = {
    suing: { where: "starting", court: "small-claims", courtFrom: "choice" },
    "being sued": { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" },
  } as const;
  const bad: Record<string, string[]> = { offered: [], shown: [], review: [], suingOffered: [], notHeld: [], notMarked: [], suingNotHeld: [] };
  for (const kind of CLAIM_TYPES) {
    for (const [side, situation] of Object.entries(SIDES)) {
      const before = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: situation }, builder: { initialAnswers: { "sc-orient-dispute-category": kind.id } } } } as unknown as Checkpoint);
      const record = withStoryStated(before, { story: STORY, signedIn: false });
      const amount = missingFacts(record, "reading").find((item) => item.field === "amount");
      // Page 1 holds what the story states (flow/storyAnswers.ts), marked the story's until page 2's Yes: the amount for both
      // sides. For the person being sued it is still never asked or offered, only kept (site owner, 29 Dec 2026, memory fix 1:
      // "the amount claimed against the person sued, kept in the record"), and marked, so it fills nothing until the Yes.
      const written = storyAnswers(record);
      if (side === "suing") { if (!amount || amount.shownOnly) bad.suingOffered.push(kind.id); if (!written["sc-amount-claimed"]) bad.suingNotHeld.push(kind.id); continue; }
      if (!/4,?500/.test(written["sc-amount-claimed"] ?? "")) bad.notHeld.push(kind.id);
      else if (!storyHeldOf(record, written)["sc-amount-claimed"]) bad.notMarked.push(kind.id);
      if (!amount) { bad.shown.push(kind.id); continue; }
      if (!amount.shownOnly) bad.offered.push(kind.id);
      const line = reviewLines(record).find((each) => each.kind === "slot" && each.fact === "amount");
      if (!line || !/4,?500/.test(line.words)) bad.review.push(kind.id);
    }
  }
  const n = CLAIM_TYPES.length;
  check(`25 the person suing is still offered the story's amount with Yes/No (${n} kinds)`, bad.suingOffered.length === 0, bad.suingOffered.slice(0, 5).join(", "));
  check(`25 the person being sued has the story's amount as read (${n} kinds)`, bad.shown.length === 0, bad.shown.slice(0, 5).join(", "));
  check(`25 ...shown only: no Yes/No for the person being sued (${n} kinds)`, bad.offered.length === 0, bad.offered.slice(0, 5).join(", "));
  check(`25 ...and page 2 lists it, as read, with Change (${n} kinds)`, bad.review.length === 0, bad.review.slice(0, 5).join(", "));
  // Kept in the record (29 Dec 2026): before, page 1 never held it, and after page 2's Yes the record the forms read held no
  // amount for the person being sued (T2's $12,000, S3's $3,200), though every page showed it.
  check(`25 page 1 holds the story's amount for the person being sued, so page 2's Yes keeps it (${n} kinds)`, bad.notHeld.length === 0, bad.notHeld.slice(0, 5).join(", "));
  check(`25 ...marked the story's until that Yes, so it fills nothing before (${n} kinds)`, bad.notMarked.length === 0, bad.notMarked.slice(0, 5).join(", "));
  check(`25 ...and holds it for the person suing (${n} kinds)`, bad.suingNotHeld.length === 0, bad.suingNotHeld.slice(0, 5).join(", "));
}

// 26. Each amount by its role (site owner, 1 Dec 2026, finding 3): for the person being sued, the claim's amount is the one
// claimed against them, never a cost, a quote or a payment in the same story; the person who sued them is offered as the
// other side. The Dana story (acceptance story 10, with the reading's wrong "$2,500" label as the live preview had it) and
// three more defendant stories, each with a payment, a cost or a quote beside the amount claimed.
{
  const DEFENDANTS = [
    { story: "I hired Dana to rebuild my deck for $4,000 and paid half up front. She left it unfinished with uneven boards. A contractor says fixing it will cost $2,500. Dana is now suing me in Small Claims for the other $2,000. I think she owes me money back for the repair and the half I paid.", against: "$2,000", other: "Dana", reading: [{ label: "Amount claimed", value: "$2,500 to fix the deck" }] },
    { story: "My old roommate Priya says I owe her $1,800 for rent. I already paid her $600 in June, and the fridge I bought for us cost $900.", against: "$1,800", other: null, reading: [] },
    { story: "I was served with a claim last week. Testco Renovations Inc. is suing me for $7,500. I paid them $5,000 already and another company quoted $3,200 to fix their work.", against: "$7,500", other: null, reading: [] },
    { story: "Marco sued me for $4,200 after I backed into his car. My insurance paid $1,000 and the body shop estimate was $2,800.", against: "$4,200", other: "Marco", reading: [{ label: "Estimate", value: "$2,800 body shop estimate" }] },
  ];
  const served = { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" };
  const norm26 = (words: string) => words.replace(/[$,\s]|\.00\b/g, "");
  for (const [index, item] of DEFENDANTS.entries()) {
    const record = withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: item.story }, situation: { record: served } } } as unknown as Checkpoint), { story: item.story, reading: { facts: item.reading, matterTitles: [], kinds: [] }, signedIn: true });
    const read = missingFacts(record, "reading").find((line) => line.field === "amount");
    check(`26 defendant story ${index + 1}: the amount read is the one claimed against them (${item.against}), never a cost, quote or payment`, Boolean(read) && norm26(read!.value ?? "") === norm26(item.against), JSON.stringify(read ?? null));
    const line = reviewLines(record).find((each) => each.kind === "slot" && each.fact === "amount");
    check(`26 defendant story ${index + 1}: page 2 lists that amount`, Boolean(line) && norm26(line!.words).includes(norm26(item.against)), JSON.stringify(line ?? null));
    if (item.other) check(`26 defendant story ${index + 1}: the person suing them (${item.other}) is offered as the other side`, smallClaimsOtherSide(item.story)?.value === item.other, JSON.stringify(smallClaimsOtherSide(item.story)));
  }
}

// 27. The day the papers were served, given in the start answers, is listed on page 2 as the case page lists it, and changed
// with the start questions on page 1 (live run 48041306459, #700: stories 5, 17 and 24's page 2 counted the step from that
// day and never showed it; places list fix-served-day-on-page-two.md).
{
  const situation = { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" };
  const record = caseFileOf({ version: 1, flowId: "served-day", courtPath: "small-claims", revision: "served-day", sections: { situation: { record: situation } } } as unknown as Checkpoint);
  const line = reviewLines(record).find((each) => each.kind === "slot" && each.fact === "servedDate");
  check("27 the served day from the start answers is on page 2's lines, in the case file's words", Boolean(line) && /November 10, 2026/.test(line!.words), JSON.stringify(line ?? null));
  const none = reviewLines(caseFileOf({ version: 1, flowId: "no-day", courtPath: "small-claims", revision: "no-day", sections: { situation: { record: { ...situation, receivedOn: undefined } } } } as unknown as Checkpoint));
  check("27 self-test: with no served day held, page 2 lists none", !none.some((each) => each.fact === "servedDate"));
  const page = readFileSync(path.join(ROOT, "app/builder/_flow/CaseTogether.tsx"), "utf8");
  check("27 page 2 changes a fact the start answers gave on page 1 (pageOneHref), never in a second box", /fromStartAnswers\(record\[line\.fact\]\) \? <a [^>]*href=\{pageOneHref\(at\)\}/.test(page));
}

// 28. ONE SENTENCE, ONE STORY FACT (site owner, 8 Dec 2026, decision 3; places list fix-story-sentence-once.md). Story 12's
// reading put the clause under "What was paid" and the whole sentence under "The facts you disagree with" (every run since 3
// Dec, the same sentence twice on page 2, the case page and the Forms page). The sentence lands once, in the fact holding more of it.
{
  const story = "My old roommate Priya says I owe her $1,800 for rent. I already paid her $600 in June, and the fridge I bought for us cost $900.";
  const served = { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" };
  const stated = [
    { fact: "paymentHistory", value: "I already paid her $600 in June", quote: "I already paid her $600 in June" },
    { fact: "responseFacts", value: "I already paid her $600 in June, and the fridge I bought for us cost $900", quote: "I already paid her $600 in June, and the fridge I bought for us cost $900" },
  ];
  const record = withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story }, situation: { record: served } } } as unknown as Checkpoint), { story, reading: { facts: [], matterTitles: [], kinds: [], stated }, signedIn: true });
  const offered = Object.keys(record.storyStated ?? {});
  check("28 story 12: the sentence is offered once, under the fact holding more of it (the facts you disagree with)", offered.includes("responseFacts") && !offered.includes("paymentHistory"), offered.join(", "));
  // The property, for every pair of story facts any story offers: no offered fact's words are held whole in another's.
  const overlapping: string[] = [];
  for (const item of [{ story, stated }, ...MATRIX_STORIES.map((each) => ({ story: each.text, stated: readingOf(each.id)?.stated ?? [] }))]) {
    const held = withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: item.story }, situation: { record: served } } } as unknown as Checkpoint), { story: item.story, reading: { facts: [], matterTitles: [], kinds: [], stated: item.stated as unknown[] }, signedIn: true }).storyStated ?? {};
    const said = Object.entries(held).map(([fact, value]) => [fact, String(value?.value ?? "").toLowerCase().replace(/[.,;:!?\s]+/g, " ").trim()] as const);
    for (const [a, wa] of said) for (const [b, wb] of said) if (a !== b && wa && wb.includes(wa)) overlapping.push(`${a} in ${b}: "${wa}"`);
  }
  check("28 no story fact offered is held whole in another (every matrix story and story 12)", overlapping.length === 0, overlapping.join("; "));
  const unrelated = withStoryStated(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: story }, situation: { record: served } } } as unknown as Checkpoint), { story, reading: { facts: [], matterTitles: [], kinds: [], stated: [stated[0]] }, signedIn: true });
  check("28 self-test: with no other fact holding its sentence, what was paid is offered", Object.keys(unrelated.storyStated ?? {}).includes("paymentHistory"));
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe new Small Claims flow's core: every check passed.");
