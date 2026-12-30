/**
 * PAGE 1 NEVER ASKS WHAT THE READING HOLDS (site owner's fix list of 22 Dec 2026, item 5: "build a map from every page-1
 * question (every kind) to the reading fact that answers it, with a CI check that every question has one; a question shows
 * only if its fact is missing. T5: \"Do you have a written estimate?\" must not show."). The map is
 * src/lib/case-system/caseFile/pageOneReading.ts; flow/storyAnswers.ts holds what it names.
 *
 * What it checks:
 *   1. Every question page 1 can ask has an entry: each FLOW_QUESTIONS id by side (missingFacts.ts) and each date question
 *      any Small Claims step asks (casePosition.ts dateQuestionsForStep); and no entry is for a question page 1 never asks.
 *      Self-test: a question added without an entry is named.
 *   2. Every entry names a real holder: a slot in STATED_FACTS, an extra in STATED_EXTRAS (each the fact its question asks),
 *      the kind question's kinds, or a fact the reading reads (READ_FACTS) or the rules reader reads.
 *   3. For every question held from a reading fact: a case where page 1 asks it (found among the situations, kinds and
 *      steps below) stops asking it once the reading holds that fact. The property, not a list: a new entry is checked too.
 *   3b. For every question the story's own words answer by code (by "code", caseFile/cpaQuestions.ts; L-1 items 5 and 6, 27 Dec
 *      2026): a case where page 1 asks it, and the same case with the story's words answering it, where it is not asked.
 *      A code entry with no such cases fails (self-tested).
 *   4. T5 (run 50957001914): the s. 10 estimate question's answer is kept from T5's own sentences, held from the story as
 *      "Yes", and not asked.
 *   5. R56 (site owner's live test, 29 Dec 2026, item 9): the day the papers came is asked on page 1 (after the story) of the
 *      person served, for each paper they can pick, only when the story does not give it: a story without the day asks it
 *      (the negative control), one saying "I was served on November 2, 2026." asks no served-day question; never asked of
 *      the person who brought the case.
 *
 * WHAT FAILURE THIS CATCHES: a page-1 question added with no fact that answers it from the story (so it is asked though
 * the story says it), or a reading fact that no longer stops its question.
 *
 * Run: npm run test:never-ask-what-reading-holds
 */
import { PAGE_ONE_READING, RULES_READER_FACTS } from "../../src/lib/case-system/caseFile/pageOneReading";
import { FLOW_QUESTIONS, missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { READ_FACTS, checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { STATED_EXTRAS, STATED_FACTS, withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import { KIND_QUESTION, storyAnswers } from "../../src/lib/case-system/flow/storyAnswers";
import { dateQuestionsForStep } from "../../src/lib/case-system/casePosition";
import { CASE_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { factsOfQuestion } from "../../src/lib/case-system/caseFile/factsOfQuestion";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { ESTIMATE_QUESTION } from "../../src/lib/case-system/caseFile/estimateExceeded";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
}

// 1. Every page-1 question has an entry.
const flowIds = [...new Set(FLOW_QUESTIONS.flatMap((item) => [item.question, item.bringing, item.responding].filter((id): id is string => Boolean(id))))];
const dateIds = [...new Set(CASE_STAGES.flatMap((stage) => dateQuestionsForStep(stage.id).map((question) => question.id)))];
const pageOne = new Set([...flowIds, ...dateIds]);
const unmapped = (ids: Iterable<string>) => [...ids].filter((id) => !(id in PAGE_ONE_READING));
check(`1. every page-1 question has an entry (${pageOne.size}: ${flowIds.length} on page 1's list, ${dateIds.length} step dates)`, unmapped(pageOne).length === 0, unmapped(pageOne).join(", "));
check("1. no entry is for a question page 1 never asks", Object.keys(PAGE_ONE_READING).every((id) => pageOne.has(id)), Object.keys(PAGE_ONE_READING).filter((id) => !pageOne.has(id)).join(", "));
check("1. self-test: a question added without an entry is named", unmapped([...pageOne, "sc-a-question-never-mapped"]).includes("sc-a-question-never-mapped"));

// 2. Every entry names a real holder.
const readFacts = new Set([...Object.keys(READ_FACTS), ...RULES_READER_FACTS]);
for (const [question, answer] of Object.entries(PAGE_ONE_READING)) {
  const asks = factsOfQuestion(question);
  if (answer.by === "slot") check(`2. ${question}: a slot the story is offered into (${answer.fact}), the fact it asks`, (STATED_FACTS as readonly string[]).includes(answer.fact) && asks.includes(answer.fact as never), `asks ${asks.join(",")}`);
  else if (answer.by === "extra") check(`2. ${question}: a story fact with no slot (${answer.fact})`, (STATED_EXTRAS as readonly string[]).includes(answer.fact));
  else if (answer.by === "kind") check(`2. ${question}: the reading's kinds`, question === KIND_QUESTION);
  else if (answer.by === "code") check(`2. ${question}: a code reader of the story's own words, the fact it asks (${answer.fact})`, typeof answer.asks === "function" && asks.includes(answer.fact as never), `asks ${asks.join(",")}`);
  else check(`2. ${question}: a fact the reading reads (${answer.fact})`, readFacts.has(answer.fact));
}

// 3. A reading fact held stops its question, wherever page 1 asks it.
const SITUATIONS = {
  starting: { where: "starting", court: "small-claims", courtFrom: "choice" },
  filed: { where: "starting", filed: "something", court: "small-claims", courtFrom: "choice" },
  served: { where: "served", court: "small-claims", courtFrom: "choice", papers: "small-claims-7A", receivedOn: "2026-11-10" },
} as const;
const KINDS = ["sc-claim-contractor-poor-or-incomplete-work", "sc-claim-defamation-libel-slander", "sc-claim-unpaid-loan", "sc-defence-sued-by-a-contractor", "sc-claim-vehicle-repair-dispute"];
const STORY = "This is what happened. I have told it in my own words.";
// No claim of their own; one against the person suing them; one against someone else (its connection is asked then).
const OWN_CLAIM: Record<string, string>[] = [{}, { defendantsClaim: "Yes" }, { defendantsClaim: "Yes", "sc-own-claim-against": "Someone else (for example a subcontractor)" }];
function caseOf(situation: keyof typeof SITUATIONS, kind: string, answers: Record<string, string>, read: Record<string, { value: string; quote: string }>, stage?: string): CaseFile {
  const file = caseFileOf({
    version: 1, flowId: "never-ask", courtPath: "small-claims", revision: "never-ask",
    sections: { situation: { record: SITUATIONS[situation] }, story: { text: STORY }, builder: { initialAnswers: { [KIND_QUESTION]: kind, ...answers } } },
  } as unknown as Checkpoint);
  return { ...file, readStated: read, ...(stage ? { stage: { state: "answered", value: stage, confirmed: true } } : {}) } as CaseFile;
}
const SAMPLE = { "yes-no": "Yes", words: "the words the story uses", date: "2026-11-02", amount: "$1,200", office: "Ottawa", "own-claim-party": "TEST Subtrade Ltd." } as const;
const BASE_READ: Record<string, { value: string; quote: string }> = { estimateFromOtherSide: { value: "Yes", quote: STORY } };
const asked = (file: CaseFile, question: string) => missingFacts(file, "questions").some((item) => item.field === question) || (dateIds.includes(question) && file.answers?.[question] === undefined && dateQuestionsForStep(file.stage?.value as string | undefined).some((item) => item.id === question));
for (const [question, answer] of Object.entries(PAGE_ONE_READING)) {
  if (answer.by !== "reading") continue;
  const steps = dateIds.includes(question) ? CASE_STAGES.filter((stage) => dateQuestionsForStep(stage.id).some((item) => item.id === question)).map((stage) => stage.id) : [undefined];
  let found: { file: CaseFile; build: (answers: Record<string, string>, read: Record<string, { value: string; quote: string }>) => CaseFile } | null = null;
  search: for (const situation of Object.keys(SITUATIONS) as (keyof typeof SITUATIONS)[]) {
    for (const kind of KINDS) for (const ownClaim of OWN_CLAIM) for (const stage of steps) {
      const build = (answers: Record<string, string>, read: Record<string, { value: string; quote: string }>) => caseOf(situation, kind, { ...ownClaim, ...answers }, { ...BASE_READ, ...read }, stage);
      const file = build({}, {});
      if (asked(file, question)) { found = { file, build }; break search; }
    }
  }
  if (!found) { check(`3. ${question}: page 1 asks it in some case tried (add a situation, kind or step here)`, false); continue; }
  const read = { [answer.fact]: { value: SAMPLE[answer.held], quote: STORY } };
  const holding = found.build({}, read);
  const held = storyAnswers(holding)[question];
  check(`3. ${question}: held from the reading's ${answer.fact}`, typeof held === "string" && held.length > 0, String(held));
  if (typeof held === "string") check(`3. ${question}: then not asked`, !asked(found.build({ [question]: held }, read), question));
}

// 3b. A question the story's own words answer, read by code (by: "code"; items 5 and 6 of L-1, 27 Dec 2026): for each, a case
// where page 1 asks it, and the same case with the story's words answering it, where its reader says so and page 1 does not ask
// it. A new code entry fails here until it is given its two cases.
const DEPOSIT_KIND = "sc-claim-contractor-took-deposit-and-left";
const WORK_DUE = (quote: string) => [{ date: "2026-10-01", label: "Work to start", quote, act: "work-due" as const }];
const STARTING = (extra: Partial<CaseFile>): CaseFile => ({ ...caseOf("starting", DEPOSIT_KIND, {}, {}), ...extra });
const CODE_CASES: Record<string, { asked: CaseFile; answered: CaseFile }> = {
  "sc-start-date-in-writing": {
    asked: STARTING({ storyText: "We signed a written quote. He promised to start on October 1, 2026.", readEvents: WORK_DUE("He promised to start on October 1, 2026."), evidence: { state: "answered", value: "Signed written quote" } } as Partial<CaseFile>),
    answered: STARTING({ storyText: "We signed a written quote. The quote said he would start on October 1, 2026.", readEvents: WORK_DUE("The quote said he would start on October 1, 2026."), evidence: { state: "answered", value: "Signed written quote" } } as Partial<CaseFile>),
  },
  "sc-letter-cancelled": {
    asked: STARTING({ storyText: "On November 10, 2026, I emailed him a letter asking for my $4,500 back.", evidence: { state: "answered", value: "November 10, 2026 emailed letter asking for the deposit back" } } as Partial<CaseFile>),
    answered: STARTING({ storyText: "On November 10, 2026, I emailed him a letter cancelling the agreement and asking for my $4,500 back.", evidence: { state: "answered", value: "November 10, 2026 emailed letter asking for the deposit back" } } as Partial<CaseFile>),
  },
};
const withoutCases = (entries: Record<string, (typeof PAGE_ONE_READING)[string]>) => Object.entries(entries).filter(([question, answer]) => answer.by === "code" && !CODE_CASES[question]).map(([question]) => question);
for (const [question, answer] of Object.entries(PAGE_ONE_READING)) {
  if (answer.by !== "code") continue;
  const cases = CODE_CASES[question];
  if (!cases) { check(`3b. ${question}: given a case that asks it and one whose story answers it (add it to CODE_CASES)`, false); continue; }
  check(`3b. ${question}: page 1 asks it while the story's words do not answer it`, answer.asks(cases.asked, DEPOSIT_KIND) && asked(cases.asked, question));
  check(`3b. ${question}: not asked once the story's own words answer it`, !answer.asks(cases.answered, DEPOSIT_KIND) && !asked(cases.answered, question));
}
check("3b. self-test: a code entry with no cases is named", withoutCases({ ...PAGE_ONE_READING, "sc-a-code-question-never-given-cases": { by: "code", fact: "x", asks: () => true } }).includes("sc-a-code-question-never-given-cases") && withoutCases(PAGE_ONE_READING).length === 0);

// 4. T5: the s. 10 estimate question, from T5's own sentences.
const ESTIMATE = "Kevin O'Brien gave me a written estimate of $680 including HST for front and rear brakes. I did not agree to any other work. When I picked up the car on Wednesday, September 16, 2026, they charged me $2,140 including HST.";
const T5 = `On Monday, September 14, 2026, I brought my 2019 Honda Civic to Rideau Auto Care for a brake job. ${ESTIMATE} They had also done an oil change.`;
const kept = checkedStated([{ fact: "estimateExceeded", value: "Yes", quote: ESTIMATE }, { fact: "estimateFromOtherSide", value: "Yes", quote: ESTIMATE }], T5);
check("4. T5: the answer (an estimate of $680, a charge of $2,140) is kept from the story's own sentences", kept.kept.some((entry) => entry.fact === "estimateExceeded"), JSON.stringify(kept.rejected));
check("4. ... another business's estimate is not the answer", checkedStated([{ fact: "estimateExceeded", value: "Yes", quote: "Another shop gave me an estimate of $500 and charged me $900." }], "Another shop gave me an estimate of $500 and charged me $900.").kept.length === 0);
check("4. ... nor an estimate with no charge over it", checkedStated([{ fact: "estimateExceeded", value: "Yes", quote: "They gave me a written estimate of $680." }], "They gave me a written estimate of $680.").kept.length === 0);
const t5Read = Object.fromEntries(kept.kept.map((entry) => [entry.fact, { value: entry.value, quote: entry.quote }]));
const t5 = (answers: Record<string, string>) => {
  const file = caseFileOf({ version: 1, flowId: "t5", courtPath: "small-claims", revision: "t5", sections: { situation: { record: SITUATIONS.starting }, story: { text: T5 }, builder: { initialAnswers: { [KIND_QUESTION]: "sc-claim-contractor-poor-or-incomplete-work", ...answers } } } } as unknown as Checkpoint);
  return { ...file, readStated: t5Read } as CaseFile;
};
const t5Held = storyAnswers(t5({}))[ESTIMATE_QUESTION];
check("4. T5: held from the story as \"Yes\"", t5Held === "Yes", String(t5Held));
check("4. T5: and not asked", !asked(t5({ [ESTIMATE_QUESTION]: t5Held ?? "" }), ESTIMATE_QUESTION));

// 5. R56 (site owner's live test, 29 Dec 2026, item 9: "the story comes first, and a fact the story gives is never asked").
// The day the papers came is asked on page 1, under the story, of the person who got them, only when the story did not give
// it. For each paper a person served in Small Claims can pick (the Plaintiff's Claim, the Defendant's Claim, "not sure"):
// the same case with and without the story's day. The negative control is the story without the day, which must be asked.
{
  const SERVED_DAY = "I was served on November 2, 2026.";
  const dayQuestions = (file: CaseFile) => missingFacts(file, "questions").filter((item) => item.facts.some((fact) => fact === "servedDate" || fact === "claimAgainstYouServedDate")).map((item) => item.field);
  // Page 1 as it runs: the story's facts read (withStoryStated), then what the story holds written as page 1's answers.
  const pageOne = (papers: string, story: string, side: "served" | "starting" = "served"): CaseFile => {
    const situation = side === "served" ? { where: "served", court: "small-claims", courtFrom: "papers", papers, stage: "just-served" } : { where: "going", started: "me", court: "small-claims", courtFrom: "choice", stage: "plaintiff:served-awaiting-defence" };
    const checkpoint = (answers: Record<string, string>) => ({ version: 1, flowId: "r56", courtPath: "small-claims", revision: "r56", sections: { situation: { record: situation }, story: { text: story }, builder: { initialAnswers: answers } } }) as unknown as Checkpoint;
    const read = (answers: Record<string, string>) => withStoryStated(caseFileOf(checkpoint(answers)), { story, signedIn: false });
    return read(storyAnswers(read({})));
  };
  for (const papers of ["small-claims-7A", "small-claims-10A", "not-sure"]) {
    const without = dayQuestions(pageOne(papers, "Bob Builder Ltd. is suing me for $4,000 over a deck."));
    check(`5. R56 ${papers}: a story without the day asks it once, after the story (negative control)`, without.length === 1, without.join(", "));
    const given = dayQuestions(pageOne(papers, `Bob Builder Ltd. is suing me for $4,000 over a deck. ${SERVED_DAY}`));
    check(`5. R56 ${papers}: a story that says "${SERVED_DAY}" asks no served-day question`, given.length === 0, given.join(", "));
  }
  // The person who brought the case is not asked the day they "got the papers": they served them.
  const bringing = missingFacts(pageOne("", "I sued Bob Builder Ltd. for $4,000 over a deck.", "starting"), "questions").filter((item) => item.facts.includes("servedDate")).map((item) => item.field);
  check("5. R56: the person bringing the case is not asked the day the papers came", bringing.length === 0, bringing.join(", "));
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nPage 1 never asks what the reading holds: every check passed.");
