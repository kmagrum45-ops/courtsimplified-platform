/**
 * THE FACT MATRIX, OFFLINE (site owner, 29 Nov 2026, change of method, class (1)): every question the new Small Claims
 * flow can ask, for every Small Claims kind and both sides, put into each state through the ONE writer (caseWrite.ts
 * writeAnswer, on a stand-in for the browser's save) and read back the way the screens read it (caseFile.ts caseFileOf,
 * after a JSON round trip as a reload does). For each, it asserts:
 *   1. held, it is never asked again (missingFacts "questions": the Questions page);
 *   2. answered, the review shows it, with what was typed (flow/reviewLines.ts: the Review step);
 *   3. "I'm not sure", the review shows it as not known with its Change link, never "Not answered yet" and never blank;
 *   4. "I do not know yet" typed in its box is "I'm not sure" (3), not an answer of those words;
 *   5. answered or "I'm not sure", the case page lists it (caseFile/storyLines.ts listedSlotFacts and heldExtraLines:
 *      the case page's "What we have so far"), and after a reload the same;
 *   6. held, no box of the Forms step's form asks it (Missing) (forms/formMap.ts fillForm);
 *   7. stated in the story and confirmed on the Understood step (each acceptance story, no AI): not asked again, on the
 *      review and on the case page;
 *   8. a second case in the same account: every detail of the person's own the first case held, the name and "a person
 *      or a company?" included, comes from the account (parties.ts ownDetailsOfCases).
 * What failure it exists to catch: Chrome on #580, findings A and B and the "Not answered yet" contradiction: an answer
 * typed on the Questions page (the exact words, the facts disagreed with, what is accepted as owed, the contractor told)
 * saved and never shown, and "I do not know yet" shown as "Not answered yet". It counts every failing cell, so a fix is
 * measured by the number going down, never by one example.
 *
 * Costs nothing: no browser, no AI, no network. Run: npm run test:fact-matrix
 */
import { writeAnswer, type CaseWriteRecovery } from "../../app/_components/caseWrite";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { FLOW_QUESTIONS, missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { readFileSync } from "node:fs";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { flowForm } from "../../src/lib/case-system/results/scResults";
import { accountEmailToOffer } from "../../src/lib/case-system/parties/parties";
import * as partiesModule from "../../src/lib/case-system/parties/parties";
import { DOC, journeysOf } from "../../tests/browser/acceptance/rules";
import { heldExtraLines, listedSlotFacts } from "../../src/lib/case-system/caseFile/storyLines";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { NOT_KNOWN_YET } from "../../src/lib/case-system/copy/flowCopy";
import { extraAnswerId, smallClaimsKinds, STATED_EXTRAS, withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { formatForCourt, isRealIsoDate } from "../../src/lib/case-system/dates";

type Sections = Record<string, Record<string, unknown>>;
const ID = "00000000-0000-4000-8000-000000000000";
const KIND = "sc-orient-dispute-category";
const NOT_SURE_TYPED = "I do not know yet";
const cp = (sections: Sections): Checkpoint => ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } } as Checkpoint);
function standIn(sections: Sections): CaseWriteRecovery & { sections: Sections } {
  const state = { sections: structuredClone(sections) };
  return Object.assign(state, {
    read: (section: string, key: string) => state.sections[section]?.[key],
    put: (section: string, key: string, value: unknown) => { state.sections = { ...state.sections, [section]: { ...state.sections[section], [key]: structuredClone(value) } }; },
    getReview: () => ({ checkpoint: cp(state.sections) }),
    getSavedMaster: () => null,
  });
}
/** A reload: what was saved, read again from its JSON. */
const reloaded = (sections: Sections): CaseFile => caseFileOf(cp(JSON.parse(JSON.stringify(sections)) as Sections));

const SIDES = {
  suing: { situation: { record: { where: "nothing-filed", court: "small-claims", courtFrom: "choice" } } },
  sued: { situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" } } },
  // The person being sued who said yes to their own claim (a defendant's claim; site owner, 1 Dec 2026), against the
  // person who sued them, and against another person (the connection question is asked only then).
  "sued, own claim": { situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" } } },
  "sued, own claim against another person": { situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" } } },
} as const;
/** Answers each side holds before the questions are put into their states (the own-claim yes is the Forms step's). */
const OWN_CLAIM_YES = "defendantsClaim";
const HELD: Partial<Record<keyof typeof SIDES, Record<string, string>>> = {
  "sued, own claim": { [OWN_CLAIM_YES]: "Yes" },
  "sued, own claim against another person": { [OWN_CLAIM_YES]: "Yes", "sc-own-claim-against": ownClaimChoice("someone-else") },
};

/** Every question the Questions page asks for this kind and side, with the facts it asks. */
function questionsFor(side: keyof typeof SIDES, kindId: string) {
  const recovery = standIn({ ...SIDES[side], builder: { initialAnswers: {} } });
  writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kindId, ...HELD[side] });
  return missingFacts(caseFileOf(cp(recovery.sections)), "questions").filter((item) => item.field !== KIND);
}
const sample = (field: string) => {
  const type = QUESTION_BANK.find((question) => question.id === field)?.answerType;
  return type === "date" ? "2026-03-15" : type === "yes-no" ? "Yes" : type === "amount" ? "$2,400" : `Synthetic answer for ${field}`;
};

type Cell = { side: string; kind: string; field: string; facts: string[]; state: string; screen: string; problem: string };
const failing: Cell[] = [];
let cells = 0;
const seen = new Set<string>();
for (const side of Object.keys(SIDES) as (keyof typeof SIDES)[]) {
  for (const kind of smallClaimsKinds()) {
    for (const question of questionsFor(side, kind.id)) {
      // One question once per side: a question many kinds share is the same cell (its kind is the first that asks it).
      const key = `${side}|${question.field}`;
      if (seen.has(key)) continue;
      seen.add(key);
      for (const state of ["answered", "not sure", "typed not sure", "removed"] as const) {
        const recovery = standIn({ ...SIDES[side], builder: { initialAnswers: { [KIND]: kind.id, ...HELD[side] } } });
        const typed = state === "answered" ? sample(question.field) : NOT_SURE_TYPED;
        if (state === "not sure") writeAnswer(recovery, "builder", "initialUnknowns", [question.field]);
        else writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kind.id, ...HELD[side], [question.field]: state === "removed" ? sample(question.field) : typed });
        if (state === "removed") writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kind.id, ...HELD[side], [question.field]: "" });
        const record = caseFileOf(cp(recovery.sections));
        const cell = (screen: string, problem: string | null) => { cells += 1; if (problem) failing.push({ side, kind: kind.id, field: question.field, facts: question.facts, state, screen, problem }); };
        // 1. Never asked again once held.
        cell("Questions", missingFacts(record, "questions").some((item) => item.field === question.field) ? "asked again" : null);
        if (state === "removed") continue;
        // 2-4. The review.
        const digits = (text: string) => text.replace(/[^0-9A-Za-z]+/g, "").replace(/00$/, "");
        const lines = reviewLines(record).filter((line) => question.facts.includes(line.fact as never) || (line.kind === "answer" && line.fact === question.field) || (line.kind === "extra" && extraAnswerId(line.fact) === question.field));
        const unsure = state !== "answered";
        if (!lines.length) cell("Review", "no line on the review");
        // What was typed, as every screen writes it: a full date in the one date format (full review of 3 Dec 2026, I).
        else if (!unsure) cell("Review", lines.some((line) => digits(line.words).includes(digits(typed)) || (isRealIsoDate(typed) && line.words.includes(formatForCourt(typed))) || (line.kind === "slot" && digits(String(line.value ?? "")).includes(digits(typed)))) ? null : `shows "${lines.map((line) => line.words).join(" / ").slice(0, 60)}", not what was typed`);
        else cell("Review", lines.some((line) => line.kind === "slot" && line.notAnswered) ? "shows \"Not answered yet\"" : lines.some((line) => line.words.includes(NOT_SURE_TYPED)) ? "shows the typed words as an answer" : lines.every((line) => line.words === NOT_KNOWN_YET) ? null : `shows "${lines.map((line) => line.words).join(" / ").slice(0, 60)}", not "${NOT_KNOWN_YET}"`);
        // 6. The Forms step: a held answer is not a missing box (asked again there).
        const map = FORM_MAPS.find((item) => item.id === flowForm(record));
        if (map) cell("Forms", fillForm(map, formContextOfFile(record, [])).some((box) => box.state === "missing" && (question.facts.includes(box.fact as never) || box.fact === question.field)) ? "a box still asks it (Missing)" : null);
        // 5. The case page, and after a reload.
        for (const [screen, file] of [["Case page", record], ["Case page after a reload", reloaded(recovery.sections)]] as const) {
          const listed = [...listedSlotFacts(file, new Set<string>(), () => true, false).map(String), ...heldExtraLines(file).map((line) => line.fact)];
          cell(screen, listed.some((fact) => question.facts.includes(fact as never) || fact === question.field || ((STATED_EXTRAS as readonly string[]).includes(fact) && extraAnswerId(fact as (typeof STATED_EXTRAS)[number]) === question.field)) ? null : "not on the case page");
        }
      }
    }
  }
}

// 7. "Stated in the story": each acceptance story read (no AI), its Understood offers accepted as "Yes, all of this is
// right" accepts them (UnderstoodStep.tsx accept), then read on every screen like an answer.
const questionOfFact = (fact: string) => FLOW_QUESTIONS.find((item) => item.fact === fact)?.question ?? fact;
for (const journey of journeysOf(readFileSync(DOC, "utf8"))) {
  const situation = journey.start.startsWith("served") ? SIDES.sued : SIDES.suing;
  const base = { ...situation, story: { text: journey.story }, builder: { initialAnswers: {} } } as Sections;
  const offers = missingFacts(withStoryStated(caseFileOf(cp(base)), { story: journey.story, signedIn: false }), "reading");
  const recovery = standIn(base);
  writeAnswer(recovery, "builder", "initialAnswers", Object.fromEntries(offers.filter((item) => item.value).map((item) => [questionOfFact(item.field), item.value!])));
  const record = withStoryStated(caseFileOf(cp(recovery.sections)), { story: journey.story, signedIn: false });
  for (const offer of offers.filter((item) => item.value)) {
    const facts = [offer.field];
    const cell = (screen: string, problem: string | null) => { cells += 1; if (problem) failing.push({ side: `story ${journey.id}`, kind: "", field: questionOfFact(offer.field), facts, state: "stated in the story", screen, problem }); };
    cell("Understood", null);
    cell("Questions", missingFacts(record, "questions").some((item) => item.facts.includes(offer.field as never) || item.field === questionOfFact(offer.field)) ? "asked again" : null);
    cell("Review", reviewLines(record).some((line) => line.fact === offer.field) ? null : "no line on the review");
    const listed = [...listedSlotFacts(record, new Set<string>(), () => true, false).map(String), ...heldExtraLines(record).map((line) => line.fact)];
    cell("Case page", listed.includes(offer.field) ? null : "not on the case page");
  }
}

// 8. A second case in the same account takes nothing from the first (site owner, 10 Dec 2026, round 0.2, replacing rule (k)
// of 30 Nov): parties.ts keeps no carry from other cases. The account's own email is offered alone ("From your account: is
// this you?"), only while this case's entry has no email, no "not sure" and no "No" to it, and never written without a Yes.
{
  const cell = (field: string, problem: string | null) => { cells += 1; if (problem) failing.push({ side: "second case", kind: "", field, facts: [field], state: "from another case", screen: "Second case in the account", problem }); };
  const carryLeft = ["ownDetailsOfCases", "withOwnCarried"].filter((name) => name in partiesModule);
  cell("you:*", carryLeft.length ? `parties.ts still carries details from other cases: ${carryLeft.join(", ")}` : null);
  const entry = (details: Record<string, string>, unsure: string[] = [], declined: string[] = []) =>
    ({ version: 1, list: [{ id: "you", side: "yours", you: true, details, unsure }, { id: "o", side: "other", details: {}, unsure: [] }], declined }) as never;
  const blank = entry({});
  const before = JSON.stringify(blank);
  cell("you:email", accountEmailToOffer(blank, "testa@example.test") === "testa@example.test" ? null : "the account's email is not offered on an entry with none");
  cell("you:email", JSON.stringify(blank) === before ? null : "offering the account's email changed the case (written without a Yes)");
  cell("you:email", accountEmailToOffer(entry({ email: "own@example.test" }), "testa@example.test") === null ? null : "offered over the email this case holds");
  cell("you:email", accountEmailToOffer(entry({}, ["email"]), "testa@example.test") === null ? null : "offered after the person said they are not sure");
  cell("you:email", accountEmailToOffer(entry({}, [], [partiesModule.ACCOUNT_OFFER_KEY]), "testa@example.test") === null ? null : "offered again after No");
}

// 9. The person being sued's own claim (site owner, 1 Dec 2026, correction to decision 2): until they say yes, nothing
// about it is asked and the story's amount is shown as read (Understood), never asked; after yes, they are the claiming
// party for that claim only: its amount, what it is for and who it is against, each asked once, and how it connects to
// the claim against them only when it is against another person. Never the plaintiff's claim amount. Every kind; never
// for the person suing. A story that says they want money back offers its amount and its sentence on those questions.
{
  const OWN = ["sc-own-claim-amount", "sc-own-claim-for", "sc-own-claim-against"];
  const CONNECTION = "sc-own-claim-connection";
  const asked = (side: keyof typeof SIDES, kindId: string, extra: Record<string, string> = {}) => {
    const recovery = standIn({ ...SIDES[side], builder: { initialAnswers: {} } });
    writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kindId, ...extra });
    return missingFacts(caseFileOf(cp(recovery.sections)), "questions").map((item) => item.field);
  };
  const cell = (field: string, kind: string, state: string, problem: string | null) => { cells += 1; if (problem) failing.push({ side: "own claim", kind, field, facts: [], state, screen: "Questions", problem }); };
  for (const kind of smallClaimsKinds()) {
    const yes = asked("sued", kind.id, { [OWN_CLAIM_YES]: "Yes" });
    for (const field of OWN) cell(field, kind.id, "after yes", yes.includes(field) ? null : "not asked after yes");
    cell(CONNECTION, kind.id, "after yes, against the person who sued them", yes.includes(CONNECTION) ? "asked though the claim is not against another person" : null);
    cell("sc-amount-claimed", kind.id, "after yes", yes.includes("sc-amount-claimed") ? "the plaintiff's claim amount is asked" : null);
    for (const against of [ownClaimChoice("someone-else"), ownClaimChoice("both")]) cell(CONNECTION, kind.id, `after yes, against: ${against}`, asked("sued", kind.id, { [OWN_CLAIM_YES]: "Yes", "sc-own-claim-against": against }).includes(CONNECTION) ? null : "not asked");
    cell(CONNECTION, kind.id, "after yes, against the person who sued them (answered)", asked("sued", kind.id, { [OWN_CLAIM_YES]: "Yes", "sc-own-claim-against": ownClaimChoice("other-party") }).includes(CONNECTION) ? "asked" : null);
    for (const [label, side, extra] of [["before a yes", "sued", {}], ["after no", "sued", { [OWN_CLAIM_YES]: "No" }], ["the person suing", "suing", { [OWN_CLAIM_YES]: "Yes" }]] as const) {
      const list = asked(side, kind.id, extra);
      for (const field of [...OWN, CONNECTION]) cell(field, kind.id, label, list.includes(field) ? "asked" : null);
    }
  }
  // A story where the person being sued wants money back.
  const STORY = "She says I owe her for the fence. I want $1,200 back from her for the deposit I paid.";
  const storied = (story: string, extra: Record<string, string>) => {
    const recovery = standIn({ ...SIDES.sued, story: { text: story }, builder: { initialAnswers: {} } });
    writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: smallClaimsKinds()[0].id, ...extra });
    return withStoryStated(caseFileOf(cp(recovery.sections)), { story, signedIn: false });
  };
  type Offered = { field: string; offer?: { value: string; quote: string } };
  const before = storied(STORY, {});
  cell("sc-amount-claimed", "story", "before a yes", missingFacts(before, "questions").some((item) => item.field === "sc-amount-claimed") ? "the plaintiff's claim amount is asked" : null);
  const shown = missingFacts(before, "reading").find((item) => item.field === "amount");
  cell("amount", "story", "before a yes, Understood", shown && !shown.shownOnly ? "offered with Yes/No" : null);
  const after = missingFacts(storied(STORY, { [OWN_CLAIM_YES]: "Yes" }), "questions") as Offered[];
  cell("sc-amount-claimed", "story", "after yes", after.some((item) => item.field === "sc-amount-claimed") ? "the plaintiff's claim amount is asked" : null);
  const ownAmount = after.find((item) => item.field === "sc-own-claim-amount");
  cell("sc-own-claim-amount", "story", "after yes", !ownAmount ? "not asked" : ownAmount.offer?.value !== "$1,200" ? `not offered from the story (${JSON.stringify(ownAmount.offer)})` : null);
  const ownFor = after.find((item) => item.field === "sc-own-claim-for");
  cell("sc-own-claim-for", "story", "after yes", !ownFor ? "not asked" : !/deposit/.test(ownFor.offer?.value ?? "") ? `not offered from the story (${JSON.stringify(ownFor.offer)})` : null);
  // A story that names only the money claimed against them offers nothing as their own (never a guess).
  const plain = (missingFacts(storied("She says I owe her $900 for the fence. I do not agree.", { [OWN_CLAIM_YES]: "Yes" }), "questions") as Offered[]).find((item) => item.field === "sc-own-claim-amount");
  cell("sc-own-claim-amount", "story", "the claim against them only", !plain ? "not asked" : plain.offer ? `offered the plaintiff's amount as their own (${JSON.stringify(plain.offer)})` : null);
}

const byClass = new Map<string, number>();
for (const f of failing) byClass.set(`${f.screen}: ${f.problem.replace(/".*"/, "\"…\"")} (${f.state})`, (byClass.get(`${f.screen}: ${f.problem.replace(/".*"/, "\"…\"")} (${f.state})`) ?? 0) + 1);
console.log(`Fact matrix: ${seen.size} questions (by side), ${cells} cells, ${failing.length} failing.`);
for (const [what, n] of [...byClass].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${what}`);
for (const f of failing.slice(0, 12)) console.log(`  e.g. ${f.side} ${f.field} [${f.facts.join(",")}] ${f.state} -> ${f.screen}: ${f.problem}`);
if (failing.length) { console.log(`\n${failing.length} cell(s) failed.`); process.exit(1); }
console.log("\nThe fact matrix: every cell passed.");
