/**
 * F4 (SITE OWNER, 17 DEC 2026): THE LIMITATION TEXT'S SEXUAL-ASSAULT EXAMPLE, "MADE TO WHOM" AND s. 13 (8), CHOSEN FOR THE
 * PERSON IN ONE PLACE.
 *
 * What it checks:
 *   1. the one owner (stage-map/limitationSentences.ts): the example shows only for an assault kind, the full "made to whom"
 *      sentence (official receiver or trustee, s. 13 (9)) only when the reading found a bankruptcy, the short one otherwise,
 *      "This applies unless the Limitations Act, 2002 provides otherwise." always, and nothing else is touched;
 *   2. every copy is one the owner knows: in every stage's deadline text and every published answer, each sentence naming
 *      an official receiver or a bankruptcy trustee is one of ACK_MADE_TO's full sentences, each sexual-assault example is
 *      one of SEXUAL_ASSAULT_EXAMPLES, and each fixed-sum part-payment sentence is followed by the s. 13 (8) sentence;
 *   3. its rule is beside it: each deadline that shows the s. 13 (8) sentence lists s. 13 (8), each published sentence's
 *      verdict quotes it, and the quote is word for word in the saved Limitations Act (docs/sources/corpus);
 *   4. the one door: the stage-answer route gives the chosen text in the answer, its sentence rules and the card's
 *      deadlines, and the step page sends the person's reader (caseFile/limitationReader.ts);
 *   (owner, 18 Dec 2026) the s. 16 (1) (h.1), (h.2) sentences ("There is also none for other sexual misconduct ..." and the
 *      four after it) follow the example's rule: kept for the two assault kinds, left out for every other kind;
 *   5. the reader: the kind from the case file, and a bankruptcy only from the checked reading (a quote that names one).
 *
 * WHAT FAILURE THIS CATCHES: a new copy of the sentence in other words that the choice does not know (so a person with no
 * bankruptcy sees the receiver again), a screen that shows the stored text without the choice, the s. 13 (8) sentence
 * without its rule, or a bankruptcy taken from the AI's word without the story's own words.
 *
 * Run: npm run test:limitation-sentences
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import lib from "../../src/lib/content-library/published/stageAnswers.published.json";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import {
  ACK_EVEN_IF_REFUSED,
  ACK_MADE_TO,
  NO_READER,
  SEXUAL_ASSAULT_EXAMPLES,
  SEXUAL_ASSAULT_OTHER_SENTENCES,
  SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES,
  SOME_CLAIMS_NO_TIME_LIMIT,
  limitationReaderFrom,
  limitationSentencesFor,
} from "../../src/lib/case-system/stage-map/limitationSentences";
import { LIMITATION_ADMISSION_RESTARTS_CLOCK, SC_LIMITATION_LEAD, S_LIM_13_8_NO_PROMISE } from "../../src/lib/case-system/stage-map/civilStages";
import { createStageAnswerPost } from "../../app/api/case/stage-answer/route";
import { checkedStated, quoteShowsAnswer, readingAnswersOf, READ_FACTS } from "../../src/lib/case-system/caseFile/readingStated";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { limitationReaderOf } from "../../src/lib/case-system/caseFile/limitationReader";
import { sentences } from "../../src/lib/case-system/sentences";

let failures = 0;
let passes = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (ok) { passes += 1; return; }
  failures += 1;
  console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
};

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const LIMITATIONS = flat(readFileSync(path.join(ROOT, "docs", "sources", "corpus", "limitations-act-2002.txt"), "utf8"));
const SC_TEXT = SC_LIMITATION_LEAD + LIMITATION_ADMISSION_RESTARTS_CLOCK;
const ASSAULT = "sc-claim-minor-assault-or-battery";

// 1. The one owner.
const none = limitationSentencesFor(SC_TEXT, NO_READER);
check("1. no kind, no bankruptcy: the example is left out", !SEXUAL_ASSAULT_EXAMPLES.some((example) => none.includes(example)), none);
check("1. the s. 4 opening stays for every kind", none.startsWith("This applies unless the Limitations Act, 2002 provides otherwise. The other side may admit"), none.slice(0, 140));
check("1. no bankruptcy: the short sentence, never the receiver", none.includes("It must be made to you or your agent.") && !/official receiver|trustee/.test(none), none);
check("1. the s. 13 (8) sentence ends the admission text", none.endsWith(`works the same way as a written, signed admission. ${ACK_EVEN_IF_REFUSED}`), none.slice(-160));
const assault = limitationSentencesFor(SC_TEXT, { kindId: ASSAULT, bankruptcy: false });
check("1. an assault kind: the example shows", assault.includes(SEXUAL_ASSAULT_EXAMPLES[0]));
check("1. the civil assault kind too", limitationSentencesFor(SC_TEXT, { kindId: "civil-claim-assault-and-battery", bankruptcy: false }).includes(SEXUAL_ASSAULT_EXAMPLES[0]));
const bankrupt = limitationSentencesFor(SC_TEXT, { kindId: "sc-used-car", bankruptcy: true });
check("1. a bankruptcy: the full sentence shows", bankrupt.includes(ACK_MADE_TO[0].full) && !bankrupt.includes(ACK_MADE_TO[0].short));
check("1. both: the stored text, word for word", limitationSentencesFor(SC_TEXT, { kindId: ASSAULT, bankruptcy: true }) === SC_TEXT);
for (const { full, short } of ACK_MADE_TO) check(`1. "${short}" replaces its full sentence`, limitationSentencesFor(`A. ${full} B.`, NO_READER) === `A. ${short} B.`);
check("1. Civil's example (\"no time limit\") is left out too", limitationSentencesFor(`X otherwise. ${SEXUAL_ASSAULT_EXAMPLES[1]} A claim`, NO_READER) === "X otherwise. A claim");
for (const sentence of SEXUAL_ASSAULT_OTHER_SENTENCES) {
  check(`1. no assault kind: "${sentence.slice(0, 50)}..." becomes the s. 16 sentence`, limitationSentencesFor(`There are exceptions. ${sentence} More.`, NO_READER) === `There are exceptions. ${SOME_CLAIMS_NO_TIME_LIMIT} More.`);
  check(`1. an assault kind keeps "${sentence.slice(0, 50)}..."`, limitationSentencesFor(sentence, { kindId: ASSAULT, bankruptcy: false }) === sentence);
}
const BLOCK = SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES.join(" ");
check("1. no assault kind: the (h.1), (h.2) sentences are left out, the text closes up", limitationSentencesFor(`Exceptions. ${BLOCK} The two years.`, NO_READER) === "Exceptions. The two years.");
check("1. an assault kind keeps the (h.1), (h.2) sentences", limitationSentencesFor(BLOCK, { kindId: ASSAULT, bankruptcy: false }) === BLOCK);
const untouched = "Serve the claim within six months. For example, a claim for a debt is a claim for money.";
check("1. text without these sentences is untouched", limitationSentencesFor(untouched, NO_READER) === untouched);
check("1. a reader from the request: anything else is nothing known", JSON.stringify(limitationReaderFrom("x")) === JSON.stringify(NO_READER) && limitationReaderFrom({ kindId: ASSAULT, bankruptcy: "yes" }).bankruptcy === false && limitationReaderFrom({ kindId: ASSAULT, bankruptcy: true }).kindId === ASSAULT);

// 2. Every copy is one the owner knows; 3. its rule is beside it.
const FULLS = new Set<string>(ACK_MADE_TO.map((entry) => entry.full));
const EXAMPLES = new Set<string>([...SEXUAL_ASSAULT_EXAMPLES, ...SEXUAL_ASSAULT_OTHER_SENTENCES]);
const PART_PAYMENT = /^For a fixed sum (?:of money, a part payment|owed, the act or omission is treated as taking place on the day of a signed written admission or part payment)/;
function knownCopies(where: string, text: string) {
  const said = sentences(text).map((sentence) => sentence.trim());
  said.forEach((sentence, index) => {
    if (/official receiver|bankruptcy trustee/i.test(sentence)) check(`2. ${where}: the "made to whom" sentence is one the owner knows`, FULLS.has(sentence), sentence);
    if (/sexual misconduct|based on an assault|intimate relationship|position of trust|had charge of them/i.test(sentence)) check(`2. ${where}: every (h.1), (h.2) sentence is one the owner knows`, (SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES as readonly string[]).includes(sentence), sentence);
    if (/sexual assault/i.test(sentence)) check(`2. ${where}: every sentence naming a sexual assault is one the owner knows`, EXAMPLES.has(sentence), sentence);
    if (PART_PAYMENT.test(sentence)) check(`2. ${where}: the s. 13 (8) sentence follows the fixed-sum part-payment sentence`, said[index + 1] === ACK_EVEN_IF_REFUSED, said[index + 1] ?? "(nothing)");
  });
}
let withAdmission = 0;
for (const stage of ALL_STAGES) {
  for (const deadline of stage.deadlines) {
    if (!deadline.qualifier) continue;
    knownCopies(`${stage.id} ${deadline.id}`, deadline.qualifier);
    if (deadline.qualifier.includes(ACK_EVEN_IF_REFUSED)) {
      withAdmission += 1;
      check(`3. ${stage.id}: the deadline lists s. 13 (8)`, deadline.exceptions.some((rule) => rule.pinpoint === "s. 13 (8)" && rule.sourceId === "limitations-act-2002"));
    }
  }
}
check("2. the admission text reaches the six Small Claims steps and Civil", withAdmission >= 7, String(withAdmission));
check("3. the s. 13 (8) quote is word for word in the saved Limitations Act", LIMITATIONS.includes(flat(S_LIM_13_8_NO_PROMISE.quote)));
type Block = { stageId: string; verification: { verdicts?: { sentence: string; quote?: string; sourceId?: string }[] } } & Record<string, unknown>;
let publishedFulls = 0;
for (const block of (lib as { blocks: Block[] }).blocks) {
  for (const field of ["whatsHappening", "whatToDoNext", "yourDeadline", "whatHappensAfter"]) {
    const text = block[field];
    if (typeof text !== "string") continue;
    knownCopies(`published ${block.stageId} ${field}`, text);
    publishedFulls += sentences(text).filter((sentence) => FULLS.has(sentence.trim())).length;
    if (field !== "yourDeadline" && text.includes(ACK_EVEN_IF_REFUSED)) {
      const verdict = block.verification.verdicts?.find((entry) => entry.sentence === ACK_EVEN_IF_REFUSED);
      check(`3. published ${block.stageId}: the s. 13 (8) sentence's verdict quotes s. 13 (8)`, verdict?.sourceId === "limitations-act-2002" && flat(verdict.quote ?? "") === flat(S_LIM_13_8_NO_PROMISE.quote));
    }
  }
}
let publishedBlocks = 0;
for (const block of (lib as { blocks: Block[] }).blocks) for (const field of ["whatsHappening", "whatToDoNext", "yourDeadline", "whatHappensAfter"]) {
  const text = block[field];
  if (typeof text === "string") publishedBlocks += text.split(BLOCK).length - 1;
}
check("2. the six published copies of the (h.1), (h.2) sentences, each whole and in order", publishedBlocks === 6, String(publishedBlocks));
check("2. the published answers hold the 12 \"made to whom\" sentences the owner approved changing", publishedFulls === 12, String(publishedFulls));

async function main() {
// 4. The one door.
const POST = createStageAnswerPost();
async function ask(stageId: string, courtPath: string, limitation: unknown) {
  const response = await POST(
    new Request("http://local/api/case/stage-answer", {
      method: "POST",
      body: JSON.stringify({ stageId, courtPath, confirmedFacts: {}, dateAnswers: {}, limitation }),
    }),
  );
  return (await response.json()) as {
    answer?: { sections?: { text: string }[]; sentenceRules?: { sentence: string }[] };
    nextStep?: { periods?: { qualifier?: string }[]; deadlines?: { qualifier?: string }[] };
  };
}
const shownText = (body: Awaited<ReturnType<typeof ask>>) =>
  [...(body.answer?.sections ?? []).map((section) => section.text), ...[...(body.nextStep?.periods ?? []), ...(body.nextStep?.deadlines ?? [])].map((item) => item.qualifier ?? "")].join("\n");
for (const [stageId, court] of [["before-filing:deciding-whether-to-sue", "small-claims"], ["civil:before-filing:limitation-period-may-have-passed", "civil"], ["before-filing:limitation-period-may-have-passed", "small-claims"]] as const) {
  const plain = shownText(await ask(stageId, court, undefined));
  check(`4. ${stageId}, nothing known: no receiver, no sexual assault, anywhere on the page`, plain.length > 0 && !/official receiver|bankruptcy trustee/i.test(plain) && !/sexual assault/i.test(plain), plain.slice(0, 200));
  check(`4. ${stageId}, nothing known: no (h.1), (h.2) sentence anywhere on the page`, !SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES.some((sentence) => plain.includes(sentence)));
  check(`4. ${stageId}: the s. 13 (8) sentence is shown`, plain.includes(ACK_EVEN_IF_REFUSED));
  const both = shownText(await ask(stageId, court, { kindId: court === "civil" ? "civil-claim-assault-and-battery" : ASSAULT, bankruptcy: true }));
  check(`4. ${stageId}, an assault kind with a bankruptcy: the receiver shows`, /official receiver|bankruptcy trustee/i.test(both));
  check(`4. ${stageId}, an assault kind: the sexual-assault sentences show`, /sexual assault/i.test(both));
  check(`4. ${stageId}, an assault kind: the (h.1), (h.2) sentences show`, both.includes(BLOCK));
  // A sentence shown beside its rule is the sentence as chosen, so the box beside it still finds it in the text.
  const answer = (await ask(stageId, court, undefined)).answer;
  const sectionsText = (answer?.sections ?? []).map((section) => section.text).join("\n");
  check(`4. ${stageId}: every sentence beside its rule is in the text as shown`, (answer?.sentenceRules ?? []).every((entry) => sectionsText.includes(entry.sentence)));
  check(`4. ${stageId}: a sentence left out takes its rule box with it (no empty box)`, (answer?.sentenceRules ?? []).every((entry) => entry.sentence.trim().length > 0));
}
const panel = readFileSync(path.join(ROOT, "app", "builder", "_components", "StageAnswerPanel.tsx"), "utf8");
check("4. the step page sends the person's reader with its request", /limitation: limitationReaderOf\(file\)/.test(panel));

check("4. a page that had another sexual-assault sentence shows the s. 16 sentence instead", shownText(await ask("before-filing:limitation-period-may-have-passed", "small-claims", undefined)).includes(SOME_CLAIMS_NO_TIME_LIMIT));

// 5. The reader.
check("5. the reading reads a bankruptcy as yes/no", READ_FACTS.bankruptcy.type === "yes-no");
check("5. a quote that names a bankruptcy shows it", quoteShowsAnswer("bankruptcy", "Yes", "He declared bankruptcy in March and stopped paying.") && quoteShowsAnswer("bankruptcy", "Yes", "her company filed a consumer proposal last year"));
check("5. a quote that names none does not", !quoteShowsAnswer("bankruptcy", "Yes", "He closed the business and stopped paying me."));
check("5. a denied bankruptcy is not a Yes", !quoteShowsAnswer("bankruptcy", "Yes", "He is not bankrupt.") && quoteShowsAnswer("bankruptcy", "No", "He is not bankrupt."));
const STORY = "I lent Sam $3,000 in 2023. He declared bankruptcy in March and stopped paying.";
check("5. the reading's checked Yes gives the answer", readingAnswersOf({ storyText: STORY, readStated: { bankruptcy: { value: "Yes" } } }).bankruptcy === true);
check("5. a Yes whose quote is not in the story is not kept", checkedStated([{ fact: "bankruptcy", value: "Yes", quote: "He went bankrupt last year." }], STORY).kept.length === 0);
check("5. a Yes whose quote names no bankruptcy is not kept", checkedStated([{ fact: "bankruptcy", value: "Yes", quote: "I lent Sam $3,000 in 2023." }], STORY).kept.length === 0);
check("5. a Yes with the story's own words is kept", checkedStated([{ fact: "bankruptcy", value: "Yes", quote: "He declared bankruptcy in March and stopped paying." }], STORY).kept.length === 1);
const file = caseFileOf(
  { version: 1, flowId: "00000000-0000-4000-8000-000000000f04", courtPath: "small-claims", revision: "rf04", sections: { story: { text: STORY }, situation: { started: "me" } } } as unknown as Checkpoint,
  { position: { claimKind: ASSAULT } },
);
file.readStated = { bankruptcy: { value: "Yes", quote: "He declared bankruptcy in March and stopped paying." } };
const reader = limitationReaderOf(file);
check("5. the reader takes the kind from the case file", reader.kindId === ASSAULT, JSON.stringify(reader));
check("5. the reader takes the bankruptcy from the checked reading", reader.bankruptcy === true, JSON.stringify(reader));
check("5. no case file: nothing known", JSON.stringify(limitationReaderOf(null)) === JSON.stringify(NO_READER));

  console.log(`\ntest:limitation-sentences: ${passes} passed, ${failures} failed`);
  if (failures) process.exit(1);
}

void main();
