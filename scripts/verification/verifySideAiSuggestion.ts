/**
 * THE AI'S READING OF THE PERSON'S SIDE IS A SUGGESTION, MAPPED ONCE, NEVER THE PERSON'S SIDE (site owner, round 11 (g), 6 Dec 2026;
 * places list docs/status/places/fix-side-ai.md; rows 15, 16, 62, 63, 79, 127 to 131 of docs/status/places/fix-side-finish.md).
 *
 * What it checks (each is a property, not today's value):
 *  1. ONE MAPPING. `aiSideOf` (caseFile/side.ts) turns every word a model uses ("starting", "responding", "plaintiff",
 *     "defendant", "bringing") into "bringing" or "responding", and "unclear", an empty word, a non-text value, or both sides in
 *     one word into null. The parsers of a model's output (understandCase.parseUnderstanding, the case reader's validateCasePicture,
 *     extractIntakeFacts) go through it: the home reading's `side` is null and its `suggestedSide` is the mapping; "unclear" stays
 *     unknown, never "plaintiff".
 *  2. NO OTHER FILE READS THE MODEL'S OWN TOKEN. No file in app/ or src/ compares a side with "starting" or "unclear", or maps
 *     "starting" to "plaintiff", other than side.ts (the question bank's table keys are a type, not a comparison).
 *  3. A SUGGESTION IS NEVER THE PERSON'S SIDE. A saved case whose home reading (or case reader picture) guesses a side, and
 *     whose person has not answered, holds `sideSuggestion` with its source BESIDE the side slot: `bringsTheCase`,
 *     `respondsToTheCase` and `knownSideOf` are false/null, the side slot is "not-asked", and `suggestedSideOf` gives the
 *     suggestion with its source. Once the person answers, the suggestion is not offered and the answer is the side, even when it
 *     is the opposite of the suggestion.
 *  4. A SUGGESTION DECIDES NO FORM, STEP, DEADLINE OR PARTY LABEL. Without the person's side: the lien step is not the
 *     claimant's (the owner's side picks it, not the reading), the home page's questions are those both sides are asked (no
 *     starting-side default), the case reader's picture picks no side-dependent step, the retrieval input and the source pack
 *     take no side (never "plaintiff"), and the checked answer is told no side. With the person's answer they follow it, not
 *     the reading's.
 *  5. WHAT THE AI IS TOLD COMES FROM THE OWNER. The "User role:" lines say "plaintiff" or "defendant" from the person's box through
 *     the owner (a form's free word is not passed on) and "not entered" or nothing when no side is known; the home reading's request
 *     carries the owner's words ("bringing" / "responding"), and a third token set ("starting") is turned away.
 *  6. THE PAGE LABELS IT. The understanding card shows the suggestion with the words "Suggestion" and "our reading of your story", says
 *     it is not the person's answer, and shows it only while the person's side is not known.
 *
 * Failure it exists to catch: a model's guess about the side held as the person's (a form for the wrong side, a step, a lien
 * step, a party label) or a default to the plaintiff when nothing says; or a second file keeping the model's own tokens.
 *
 * Run: npm run test:side-ai-suggestion
 */
import fs from "node:fs";
import path from "node:path";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { aiSideOf, retrievalSideOf, sideToldToAi, suggestionFromAi, suggestionWords } from "../../src/lib/case-system/caseFile/side";
import { bringsTheCase, knownSideOf, respondsToTheCase, suggestedSideOf } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { homeQuestionsFor } from "../../src/lib/case-system/caseFile/factQuestions";
import { lienStepFor } from "../../src/lib/case-system/intelligence/fixedRegimes";
import { buildSourcePack } from "../../src/lib/case-system/intelligence/groundedCognition";
import { personsRetrievalSide, retrievalInputOf } from "../../src/lib/case-system/intelligence/courtSimplifiedBrain";
import { parseUnderstanding, understandCase, understandInputOfSavedCase, withFixedRegime } from "../../src/lib/case-system/understanding/understandCase";
import { isUnderstandingBody } from "../../src/lib/case-system/understanding/understandInput";
import { understandRequestBody } from "../../src/lib/case-system/understanding/understandRequest";
import { stepFromPicture, validateCasePicture, type CasePicture } from "../../src/lib/case-system/intake/caseReader";
import { answerSituation, type Situation } from "../../src/lib/case-system/situation/situation";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const root = path.resolve(__dirname, "../..");
const ID = "00000000-0000-4000-8000-000000000062";
const checkpoint = (court: "small-claims" | "civil" | "family", sections: Record<string, unknown>): Checkpoint =>
  ({ version: 1, flowId: ID, courtPath: court, revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } }) as unknown as Checkpoint;

async function main() {
  // 1. One mapping.
  const WORDS: [unknown, "bringing" | "responding" | null][] = [
    ["starting", "bringing"], ["responding", "responding"], ["plaintiff", "bringing"], ["defendant", "responding"], ["bringing", "bringing"],
    ["unclear", null], ["", null], [undefined, null], [null, null], [7, null], ["both plaintiff and defendant", null], ["not-sure", null],
  ];
  const wrong = WORDS.filter(([word, want]) => aiSideOf(word) !== want).map(([word, want]) => `${JSON.stringify(word)} should be ${want}, is ${aiSideOf(word)}`);
  check("1a. aiSideOf maps every model word to one side, and an unclear or unknown word to nothing", wrong.length === 0, wrong.join("; "));
  check("1b. a suggestion carries its source and the quote, and nothing is made of an unclear word", suggestionFromAi("responding", "case-reader", " I was served ")?.source === "case-reader" && suggestionFromAi("responding", "case-reader", " I was served ")?.quote === "I was served" && suggestionFromAi("unclear", "story-reading") === null);

  const reply = (side: unknown) => JSON.stringify({ summary: "You lent your neighbour $4,000 and it was not repaid.", facts: [], matters: [{ title: "Unpaid loan", court: "small-claims" }], side, stage: "", questions: [], asksForPrediction: false, step: "", points: [{ text: "A synthetic point long enough.", cites: [] }] });
  const read = (side: unknown) => parseUnderstanding(reply(side))?.understanding;
  check("1c. the home reading keeps the model's side only as a suggestion: side is null, suggestedSide is the mapping", read("starting")?.side === null && read("starting")?.suggestedSide === "bringing" && read("responding")?.suggestedSide === "responding");
  check("1d. an unclear reading stays unknown (never the plaintiff)", read("unclear")?.suggestedSide === null && read("unclear")?.side === null && read(undefined)?.suggestedSide === null);

  const quoted = "they served me";
  const picture = (side: unknown) => validateCasePicture({ side: { value: side, quote: quoted } }, "I was told they served me last week").side;
  check("1e. the case reader's side goes through the same mapping (with its quote), and an unclear word is dropped", picture("responding")?.value === "responding" && picture("responding")?.quote === quoted && picture("plaintiff")?.value === "bringing" && picture("unclear") === null);

  // 2. No other file reads the model's own token.
  const walk = (dir: string): string[] => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" || entry.name === ".next" ? [] : walk(rel);
    return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
  const TOKEN_COMPARE = /side\s*[!=]==\s*"(?:starting|unclear)"|"starting"\s*\?\s*"plaintiff"|"unclear"\s*\?\s*"/;
  const holders = ["app", "src"].flatMap(walk).filter((file) => !file.endsWith("caseFile/side.ts") && TOKEN_COMPARE.test(fs.readFileSync(path.join(root, file), "utf8")));
  check("2. no file but side.ts compares a side with the model's own tokens", holders.length === 0, holders.join(", "));
  for (const file of ["src/lib/case-system/understanding/understandCase.ts", "src/lib/case-system/intake/caseReader.ts", "src/lib/case-system/intake/extractIntakeFacts.ts"]) {
    check(`2. ${file} maps the model's word through aiSideOf`, /aiSideOf\(/.test(fs.readFileSync(path.join(root, file), "utf8")));
  }

  // 3. A suggestion is never the person's side.
  const suggesting = { courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { home: { understood: { understanding: { suggestedSide: "responding" } }, readFrom: "Synthetic story." } }) };
  const guessed = caseFileOfMaster(suggesting, "small-claims");
  check("3a. an unconfirmed reading's guess is kept beside the slot, with its source", guessed.sideSuggestion?.value === "responding" && guessed.sideSuggestion?.source === "story-reading");
  check("3b. and never makes the person a side: not bringing, not responding, not known, the slot not asked", !bringsTheCase(guessed) && !respondsToTheCase(guessed) && knownSideOf(guessed) === null && guessed.side.state === "not-asked" && guessed.side.value === undefined);
  check("3c. suggestedSideOf gives it, with its source, while the side is not known", suggestedSideOf(guessed)?.value === "responding" && suggestedSideOf(guessed)?.source === "story-reading" && suggestionWords(suggestedSideOf(guessed)!).length > 10);
  const pictured = caseFileOfMaster({ courtPath: "civil", intakeCheckpoint: checkpoint("civil", {}), casePicture: { side: { value: "bringing", quote: "I want to sue" } } }, "civil");
  check("3d. the case reader's picture is a suggestion too (with the quote), and not the person's side", pictured.sideSuggestion?.source === "case-reader" && pictured.sideSuggestion?.quote === "I want to sue" && !bringsTheCase(pictured) && !respondsToTheCase(pictured) && knownSideOf(pictured) === null);
  const started = answerSituation(answerSituation({} as Situation, "where", "starting"), "court", "small-claims");
  const answered = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { situation: { record: started }, home: { understood: { understanding: { suggestedSide: "responding" } }, readFrom: "Synthetic story." } }) }, "small-claims");
  check("3e. the person's answer is the side even when it is the opposite of the suggestion, and the suggestion is then not offered", bringsTheCase(answered) && !respondsToTheCase(answered) && suggestedSideOf(answered) === null);
  check("3f. a case with no reading holds no suggestion", caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", {}) }, "small-claims").sideSuggestion === undefined);

  // 4. A suggestion decides no form, step, deadline or party label.
  const LIEN_CLAIMANT = "I'm a subcontractor and want to register a construction lien for my unpaid framing work.";
  check("4a. the lien step follows the person's side, not a reading: bringing gives the claimant's step, no side does not", lienStepFor(LIEN_CLAIMANT, "bringing") === "civil:plaintiff:lien-claimant" && lienStepFor(LIEN_CLAIMANT, null) !== "civil:plaintiff:lien-claimant" && lienStepFor(LIEN_CLAIMANT, "responding") !== "civil:plaintiff:lien-claimant");
  const suggestsBringing = parseUnderstanding(reply("starting"))!.understanding;
  const fixed = withFixedRegime({ ...suggestsBringing, step: null }, LIEN_CLAIMANT);
  check("4b. a reading that guesses 'bringing' does not put the person at the lien claimant's step", fixed.step !== "civil:plaintiff:lien-claimant", String(fixed.step));
  const both = (court: "small-claims" | "civil" | "family") => homeQuestionsFor(court, null).map((item) => item.id);
  const onlyBring = (court: "small-claims" | "civil" | "family") => homeQuestionsFor(court, "bringing").map((item) => item.id);
  const onlyRespond = (court: "small-claims" | "civil" | "family") => homeQuestionsFor(court, "responding").map((item) => item.id);
  check("4c. with no side the home page asks only what both sides are asked (no starting-side default), and a known side its own", (["small-claims", "civil", "family"] as const).every((court) => both(court).every((id) => onlyBring(court).includes(id) && onlyRespond(court).includes(id)) && homeQuestionsFor(court, "starting").map((item) => item.id).join() === onlyBring(court).join()) && both("small-claims").length < onlyBring("small-claims").length);
  const events: CasePicture = { side: { value: "responding", quote: quoted }, events: [{ value: "motion-scheduled", quote: "a motion is scheduled" }], dates: [], amount: null, otherParty: null, married: null, childTogether: null };
  check("4d. the case reader's guessed side picks no step: with no answered side, a step that depends on the side is left to the person", stepFromPicture("family", events, false, false) === "", stepFromPicture("family", events, false, false));
  check("4e. with the person's side it follows that side, whatever the picture guessed", stepFromPicture("family", events, true, true) === "family:both:responding-to-a-motion" && stepFromPicture("family", events, false, true) === "family:both:bringing-a-motion");
  check("4f. the retrieval input carries no side when none is known (never 'plaintiff'), and the person's side when it is", !("side" in retrievalInputOf({ rawUserText: "A story with no role line.", courtPath: "small-claims", stage: "not-sure" } as never)) && retrievalInputOf({ rawUserText: "x\nUser role: defendant", courtPath: "small-claims", stage: "not-sure" } as never).side === "defendant" && retrievalInputOf({ rawUserText: "x", courtPath: "small-claims", stage: "responding" } as never).side === "defendant" && retrievalInputOf({ rawUserText: "x\nUser role: plaintiff", courtPath: "small-claims", stage: "starting-case" } as never).side === "plaintiff");
  check("4g. an unknown side stays unknown for the brain, a form's free word is read by the owner", personsRetrievalSide("not-sure", "no role here") === null && personsRetrievalSide("not-sure", "User role: Responding to a claim (defendant)") === "defendant");
  const noSide = buildSourcePack({ stage: "starting-case" });
  const plaintiffPack = buildSourcePack({ stage: "starting-case", side: "plaintiff" });
  check("4h. the source pack takes no side when none is known: the plaintiff's positions are not added for a person who has not said", noSide.items.length < plaintiffPack.items.length && noSide.items.every((item) => plaintiffPack.items.some((other) => other.id === item.id)));

  const understandSource = fs.readFileSync(path.join(root, "src/lib/case-system/understanding/understandCase.ts"), "utf8");
  check("4i. the checked answer is told the person's side only (retrievalSideOf over side), never the reading's suggestedSide", /side: retrievalSideOf\(understanding\.side\) \?\? undefined/.test(understandSource) && !/retrievalSideOf\(understanding\.suggestedSide/.test(understandSource));
  const answeredReading = await understandCase(
    { story: "A made-up story recorded for this reading, long enough.", chosenCourt: "small-claims", situation: { side: "responding" } },
    { reason: async () => reply("starting"), intakeOnly: true, check: { answer: async () => ({ status: "unavailable", statements: [], notConfirmed: [], declinedToJudge: false, missingLaw: [] }) } as never },
  );
  check("4j. the person's answer is the reading's side and the model's guess stays only a suggestion beside it", answeredReading.status === "understood" && answeredReading.understanding.side === "responding" && answeredReading.understanding.suggestedSide === "bringing");
  const unanswered = await understandCase(
    { story: "A made-up story recorded for this reading, long enough.", chosenCourt: "small-claims" },
    { reason: async () => reply("starting"), intakeOnly: true, check: { answer: async () => ({ status: "unavailable", statements: [], notConfirmed: [], declinedToJudge: false, missingLaw: [] }) } as never },
  );
  check("4k. without the person's answer the reading's side is unknown, its questions are the shared ones", unanswered.status === "understood" && unanswered.understanding.side === null && unanswered.understanding.suggestedSide === "bringing" && unanswered.understanding.questions.map((item) => item.id).join() === both("small-claims").join());

  // 5. What the AI is told comes from the owner.
  check("5a. the side an AI is told is the owner's word for the person's box, or nothing", sideToldToAi("Responding to a claim (defendant)") === "defendant" && sideToldToAi("Plaintiff") === "plaintiff" && sideToldToAi("not-sure") === null && sideToldToAi(undefined) === null && retrievalSideOf(null) === null);
  const adapters = ["src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts", "src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts", "src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts", "app/builder/_components/CivilIntake.tsx"];
  check("5b. every 'User role:' line is written from sideToldToAi, never the form's word as typed", adapters.every((file) => { const text = fs.readFileSync(path.join(root, file), "utf8"); return /User role: \$\{sideToldToAi\(/.test(text) && !/User role: \$\{(?:input\.yourRole|clean\(input\.role\))/.test(text); }));
  const request = understandRequestBody({ caseId: "11111111-1111-4111-8111-111111111111" });
  check("5c. the reading's request carries only the saved case's id: a side, or any fact, sent by the page is turned away (rule R5)", JSON.stringify(Object.keys(request)) === "[\"caseId\"]" && isUnderstandingBody(request) && !isUnderstandingBody({ ...request, situation: { side: "responding" } }) && !isUnderstandingBody({ ...request, story: "A made-up story, long enough." }));
  const servedCase = { courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { story: { text: "A made-up story recorded for this reading, long enough." }, situation: { record: answerSituation({} as Situation, "where", "served") } }) };
  const fromSaved = understandInputOfSavedCase(servedCase, "small-claims");
  check("5d. the side the reading is told is the saved case's, read through the one builder, and it wins over the reading", fromSaved?.situation?.side === "responding" && Boolean(fromSaved?.caseFacts?.includes("- side: responding to the case (the other side started it)")), JSON.stringify(fromSaved));

  // 6. The page labels it.
  const card = fs.readFileSync(path.join(root, "app/_components/CaseUnderstandingCard.tsx"), "utf8");
  check("6a. the card labels it a suggestion with its source, says it is not the person's answer, and shows it only while the side is not known", /Suggestion, from our reading of your story/.test(card) && /This is not your answer/.test(card) && /understanding\.side == null && !\(file && knownSideOf\(file\)\)/.test(card));
  check("6b. the card reads the suggestion through the owner (suggestionFromAi), never the model's word", /suggestionFromAi\(understanding\.suggestedSide/.test(card) && !/understanding\.side\s*===/.test(card));

  if (failures) {
    console.error(`\n${failures} check(s) failed`);
    process.exit(1);
  }
  console.log("\nAll checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
