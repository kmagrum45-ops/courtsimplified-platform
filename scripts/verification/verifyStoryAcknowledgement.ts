/**
 * THE READING'S ACKNOWLEDGEMENT (site owner, 9 Dec 2026, "LIST FOR AFTER #715"; design chosen 10 Dec 2026:
 * understanding/acknowledgement.ts, the sentence in copy/acknowledgementCopy.ts, the field `acknowledgement` of
 * understandCase.ts, shown by CaseUnderstandingCard.tsx for Civil and Family and by page 1, CaseQuestions.tsx, for Small
 * Claims).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. the sentence is the site's own: a phrase copied from the story fills its one gap ("my" said as "your"); with none,
 *      it reads "this"; the phrase only for the person BRINGING the case (to the person sued, or before the side is known,
 *      "this": what their story names is the other side's claim, "a loan" to a person who says it was a gift, judge on #722);
 *   2. refused: every sentence the review of #722 got past the old word check, as the phrase that would carry it (a
 *      deadline, a court, a verdict, fault, a sum, uncertainty said back), and a name, a phrase not in the story, a phrase
 *      about the person themselves, the wrong length or opener;
 *   3. PROPERTY: for every 2-to-6-word run of several stories, a phrase that passes gives exactly the copy's sentence with
 *      that phrase, and every word in the gap is the story's own (or "your" for "my"/"our") and none is a never-word;
 *   4. through understandCase itself (the model's reply given, no call): a good phrase is kept; a refused or missing one
 *      gives "this"; the answers are never the phrase's source (page 1 checks against the story only); the rest of the
 *      reading is untouched;
 *   5. once per story: a newer reading of the same story keeps exactly the first one's phrase (or "this" if it no longer
 *      passes, or nothing if it had none), never the new reading's own; a new story gets its own;
 *   6. page 1 shows the saved reading's only when it is the reading of this story, checked again; a reading carried to a
 *      new case after the card showed it carries none (withoutAcknowledgement);
 *   7. the reading's prompt asks for the phrase; no new model call (acknowledgement.ts imports no AI client; voiceLayer.ts
 *      stays without one, SESSION 48); the sentence is written only in the copy file;
 *   8. shown in two places, one per court: only CaseUnderstandingCard.tsx (not for Small Claims) and CaseQuestions.tsx draw
 *      it, once each; the home page keeps the first per story, drops it when it carries the reading, and draws the card
 *      only while the safety halt is not showing.
 *
 * WHAT FAILURE THIS CATCHES: the AI writing words of its own into the acknowledgement (law, a deadline, a court, a promise,
 * a verdict, a name or sum the person did not write), or the old voice layer's faults coming back (a line per question or
 * per answer, the person's "not sure" said back, a second call, the same person acknowledged twice).
 *
 * Run: npm run test:story-acknowledgement
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  acknowledgementOf, acknowledgementOfSections, acknowledgementText, keptAcknowledgement, phraseRefusal, phraseSaidBack, withoutAcknowledgement,
  MAX_PHRASE_WORDS, MIN_PHRASE_WORDS,
} from "../../src/lib/case-system/understanding/acknowledgement";
import { ACKNOWLEDGEMENT_PLAIN, ACKNOWLEDGEMENT_WITH_PHRASE } from "../../src/lib/case-system/copy/acknowledgementCopy";
import { understandCase, UNDERSTAND_SYSTEM_PROMPT, type CaseUnderstanding, type UnderstandInput } from "../../src/lib/case-system/understanding/understandCase";

let failed = 0;
function check(name: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok || !detail ? "" : `\n     ${detail}`}`);
  if (!ok) failed += 1;
}

const STORY =
  "I did my kitchen renovation work for Dana Whitlock in October 2026 and finished on October 30. She paid $2,000 up front and " +
  "still owes me $4,500. I sent her the invoice and have waited two weeks with no answer. I'm not sure what to do next.";
const CRASH = "I was hurt in the accident two years ago in March. The other driver ran the red light. The crash was not my fault and the damage to my car was bad.";
const DEPOSIT = "I moved out of my apartment in August. My landlord Dana kept my deposit. I want to take him to the LTB or Small Claims court. The dates are not certain.";
const FALL = "I slipped on the ice outside the library. The city is liable for my fall, I think. My wrongful dismissal is a separate thing. He still has five thousand of mine and 4500 for the kitchen.";

// 1
check("1 a phrase from the story fills the gap, \"my\" said as \"your\"", acknowledgementText({ phrase: "my kitchen renovation" }, STORY, "bringing") === ACKNOWLEDGEMENT_WITH_PHRASE("your kitchen renovation"), String(acknowledgementText({ phrase: "my kitchen renovation" }, STORY, "bringing")));
check("1 \"our\" is said as \"your\" too", phraseSaidBack("our roof repairs", "We paid for our roof repairs in May.") === "your roof repairs", String(phraseRefusal("our roof repairs", "We paid for our roof repairs in May.")));
check("1 the story's own capital at the start is lowered (mid-sentence)", phraseSaidBack("the security deposit", "The security deposit was never returned.") === "the security deposit");
check("1 with no phrase the sentence reads \"this\"", acknowledgementText({ phrase: null }, STORY, "bringing") === ACKNOWLEDGEMENT_PLAIN && ACKNOWLEDGEMENT_PLAIN === ACKNOWLEDGEMENT_WITH_PHRASE("this"));
check("1 a refused phrase gives \"this\", never the phrase", acknowledgementText({ phrase: "the crash was not my fault" }, CRASH, "bringing") === ACKNOWLEDGEMENT_PLAIN);
check("1 no acknowledgement kept: nothing shown", acknowledgementText(undefined, STORY, "bringing") === null && acknowledgementText("a string", STORY, "bringing") === null);
// The judge's readers on #722 (stories 17 and 24): to the person sued, what the story names is what the other side claims, in
// the other side's words ("a loan" to a person who says the money was a gift). The phrase is said only to the person bringing it.
const GIFT = "I got served with a Plaintiff's Claim on Nov. 2, 2026. My ex-roommate Sam Testlender says I owe him $2,300 from a loan, but the money was a gift for my birthday.";
const REPAIR = "I was served on November 20, 2026 with a claim from Test Morgan Hale for $3,200 for a car repair I never agreed to.";
check("1 the phrase passes for these stories (so the side is what refuses it below)", phraseSaidBack("a loan", GIFT) === "a loan" && phraseSaidBack("a car repair", REPAIR) === "a car repair");
check("1 to the person sued it reads \"this\" (story 17's \"a loan\", story 24's \"a car repair\")", acknowledgementText({ phrase: "a loan" }, GIFT, "responding") === ACKNOWLEDGEMENT_PLAIN && acknowledgementText({ phrase: "a car repair" }, REPAIR, "responding") === ACKNOWLEDGEMENT_PLAIN);
check("1 before the side is known it reads \"this\"", acknowledgementText({ phrase: "my kitchen renovation" }, STORY, null) === ACKNOWLEDGEMENT_PLAIN);

// 2
const refused: [string, string, string][] = [
  ["a deadline (the review's \"two years from the accident\")", "two years ago in March", CRASH],
  ["a court (\"take him to Small Claims\")", "him to Small Claims", DEPOSIT],
  ["a court named in words", "the LTB or Small Claims court", DEPOSIT],
  ["a court's capitalised name", "the LTB", DEPOSIT],
  ["fault (\"the crash was not your fault\")", "the crash was not my fault", CRASH],
  ["liable", "the city is liable for my fall", FALL],
  ["wrongful", "my wrongful dismissal", FALL],
  ["a sum in digits", "the $4,500", "He kept the $4,500 deposit."],
  ["a sum in words", "five thousand of mine", FALL],
  ["a sum in digits, in the story", "4500 for the kitchen", FALL],
  ["uncertainty said back", "the dates are not certain", DEPOSIT],
  ["uncertainty: not sure", "not sure what to do next", STORY],
  ["a name after the opener", "my landlord Dana", DEPOSIT],
  ["a name as the opener", "Dana Whitlock", STORY],
  ["about the person themselves", "the money he took from me", "He kept the money he took from me."],
  ["what is owed", "still owes me", STORY],
  ["not word for word in the story", "the kitchen renovation", STORY],
  ["part of a word", "my kitchen reno", STORY],
  ["one word", "my", STORY],
  ["seven words", "the other driver ran the red light", CRASH],
  ["a lawyer", "a lawyer friend", "I asked a lawyer friend."],
  ["a claim", "my claim against him", "This is my claim against him."],
  // The second review of #722: each got past a list of refused words; none is a thing word, so none passes now.
  ["law: unlawful", "the unlawful eviction", "It was the unlawful eviction in May."],
  ["law: constructive dismissal", "my constructive dismissal", "This is about my constructive dismissal."],
  ["a verdict: fraud", "the fraud", "I lost money in the fraud."],
  ["a verdict: stole", "the money he stole", "I want the money he stole."],
  ["a court: verdict", "the verdict", "We got the verdict last week."],
  ["a court: ruling, possessive", "the judge's ruling", "I don't agree with the judge's ruling."],
  ["a court: curly possessive", "the judge’s ruling", "I don't agree with the judge’s ruling."],
  ["a court: hyphen", "the court-ordered sale", "My home was in the court-ordered sale."],
  ["a court: small-claims", "the small-claims", "He went to the small-claims."],
  ["a court: counterclaim", "the counterclaim", "I got the counterclaim yesterday."],
  ["Family: custody", "the custody", "This is about the custody of our son."],
  ["a deadline in words", "the twenty days to reply", "I have the twenty days to reply."],
  ["a number in words", "the three months of rent", "He owes the three months of rent."],
  ["a percent", "the forty percent", "They kept the forty percent."],
  ["a lowercase name", "my landlord dana", "my landlord dana kept my deposit."],
  ["uncertainty: confusion", "the confusion", "Sorry for the confusion."],
  ["the person's own wrongdoing", "my mistake", "It was my mistake, I admit."],
  ["the person's own conduct (sued)", "my drunk driving", "They say my drunk driving caused it."],
  ["Family: an affair", "my affair", "He found out about my affair."],
  ["the other side's car (denied)", "the damage to her car", "I did not cause the damage to her car."],
  ["an assault", "the assault", "I deny the assault."],
  ["Family: abuse", "his abuse", "I left because of his abuse."],
  ["Family: lies", "her lies", "I am tired of her lies."],
  ["nonsense: a verb", "the other driver ran", CRASH],
  ["ends on a link", "the damage to", CRASH],
  ["a word cut at a hyphen", "my ex", "my ex-husband moved out."],
  // The third review of #722: words of things that still hurt or leaned; a phrase ends on a matter word now.
  ["an event, said to the person accused of it", "the flood", "My tenant says the flood came from my unit."],
  ["damage, said to the person accused of it", "the water damage", "I'm being sued for the water damage."],
  ["damage to a car", "the damage to my car", CRASH],
  ["a leak", "the leak", "I'm being sued over the leak."],
  ["a pet after its death", "my dog", "My dog was put down after it was hit by a car."],
  ["a job after losing it", "my job", "I lost my job in May."],
  ["wages", "my wages", "They never paid my wages."],
  ["a bare thing", "a car", "I sold him a car."],
  ["an activity", "the moving", "He broke my sofa during the moving."],
  ["a thing word after the matter", "the repairs to my car", "He did the repairs to my car."],
];
for (const [label, phrase, story] of refused) {
  check(`2 refused: ${label}`, phraseRefusal(phrase, story) !== null && phraseSaidBack(phrase, story) === null, `kept: ${phrase}`);
}

// 3
const sentenceGap = (sentence: string) => {
  const [before, after] = ACKNOWLEDGEMENT_WITH_PHRASE("\u0000").split("\u0000");
  return sentence.startsWith(before) && sentence.endsWith(after) ? sentence.slice(before.length, sentence.length - after.length) : null;
};
const NEVER_PROBE = /\b(?:court|claim|case|sue|owe|owed|owes|fault|liable|deadline|limit|sure|know|dollars?|thousand|law\w*)\b/i;
let windows = 0, kept = 0;
const bad: string[] = [];
const RENO = "We paid the security deposit and the first invoice for our roof repairs and the basement renovation, then a loan payment.";
for (const story of [STORY, CRASH, DEPOSIT, FALL, RENO]) {
  const words = story.replace(/[.,]/g, "").split(/\s+/);
  for (let start = 0; start < words.length; start += 1) {
    for (let length = MIN_PHRASE_WORDS; length <= MAX_PHRASE_WORDS && start + length <= words.length; length += 1) {
      windows += 1;
      const phrase = words.slice(start, start + length).join(" ");
      const said = phraseSaidBack(phrase, story);
      if (said === null) continue;
      kept += 1;
      const gap = sentenceGap(acknowledgementText({ phrase }, story, "bringing") ?? "");
      const storyWords = new Set(story.toLowerCase().match(/[\p{L}']+/gu) ?? []);
      const foreign = (gap ?? "").split(" ").filter((word) => word !== "your" && !storyWords.has(word.toLowerCase()));
      if (gap !== said || foreign.length || NEVER_PROBE.test(said)) bad.push(`${phrase} -> ${gap} (${foreign.join(",")})`);
      // Allowed by what it may say: any word after the opener swapped for a word of fault, law or a person is refused.
      const parts = phrase.split(" ");
      for (let at = 1; at < parts.length; at += 1) {
        for (const swap of ["assault", "lawsuit", "dana", "twenty", "unlawful"]) {
          const swapped = [...parts.slice(0, at), swap, ...parts.slice(at + 1)].join(" ");
          if (phraseSaidBack(swapped, `${story} ${swapped}.`) !== null) bad.push(`swap kept: ${swapped}`);
        }
      }
    }
  }
}
check(`3 PROPERTY: every passing phrase (${kept} of ${windows} runs) fills only the gap, with the story's own words and no never-word`, kept > 5 && bad.length === 0, bad.slice(0, 5).join(" | "));

// 4
const reply = (acknowledgementPhrase: string | undefined) => JSON.stringify({ ...(acknowledgementPhrase === undefined ? {} : { acknowledgementPhrase }), summary: [{ sentence: "You did kitchen work and were not paid the rest.", quote: "I did my kitchen renovation work" }], matters: [{ title: "Unpaid work", court: "small-claims" }] });
async function read(phrase: string | undefined, input: Partial<UnderstandInput> = {}): Promise<CaseUnderstanding | null> {
  const result = await understandCase({ story: STORY, ...input }, { reason: async () => reply(phrase), intakeOnly: true });
  return result.status === "understood" ? result.understanding : null;
}
async function throughTheReading(): Promise<void> {
  const good = await read("my kitchen renovation");
  check("4 a good phrase is kept through understandCase", good?.acknowledgement?.phrase === "my kitchen renovation", JSON.stringify(good?.acknowledgement));
  const law = await read("the deadline to act");
  check("4 a refused phrase gives \"this\" through understandCase", law !== null && law.acknowledgement?.phrase === null);
  const none = await read(undefined);
  check("4 no phrase gives \"this\"", none !== null && none.acknowledgement?.phrase === null);
  const fromAnswer = await read("the back porch", { answers: [{ question: "Where?", answer: "It was the back porch." }] });
  check("4 a phrase only the answers hold is refused (page 1 checks the story only)", fromAnswer !== null && fromAnswer.acknowledgement?.phrase === null);
  check("4 the rest of the reading is untouched", law?.summary === "You did kitchen work and were not paid the rest." && law?.mainCourt === "small-claims");
}

// 5
const base = { summary: "", facts: [], matters: [], mainCourt: "small-claims", side: null, suggestedSide: null, stage: "", questions: [], asksForPrediction: false, step: null, regime: null } as CaseUnderstanding;
const newer = { ...base, acknowledgement: { phrase: "the invoice" } };
const kitchen = { ...base, acknowledgement: { phrase: "my kitchen renovation" } };
check("5 a newer reading of the same story keeps the first one's phrase", keptAcknowledgement(newer, { understanding: kitchen, story: STORY }, ` ${STORY} `).acknowledgement?.phrase === "my kitchen renovation");
check("5 a first reading with none keeps none (never the new one's)", keptAcknowledgement(newer, { understanding: base, story: STORY }, STORY).acknowledgement === undefined);
check("5 a first phrase that no longer passes gives \"this\", never the new one's", keptAcknowledgement(newer, { understanding: { acknowledgement: { phrase: "the back porch" } }, story: STORY }, STORY).acknowledgement?.phrase === null);
check("5 a new story gets the new reading's own", keptAcknowledgement(newer, { understanding: kitchen, story: "Another story." }, STORY).acknowledgement?.phrase === "the invoice");
check("5 the first reading of a story gets its own", keptAcknowledgement(newer, null, STORY).acknowledgement?.phrase === "the invoice");
check("5 the same story added to (page 1's rule) keeps the first one's phrase", keptAcknowledgement(newer, { understanding: kitchen, story: STORY }, `${STORY} Update: still nothing from her.`).acknowledgement?.phrase === "my kitchen renovation");
let threw = "";
try { keptAcknowledgement(newer, { understanding: undefined, story: STORY }, STORY); } catch (error) { threw = String(error); }
check("5 a saved reading with no understanding does not throw (keeps none)", threw === "" && keptAcknowledgement(newer, { understanding: null, story: STORY }, STORY).acknowledgement === undefined, threw);

// 6
const sections = (acknowledgement: unknown, readFrom = STORY) => ({ home: { readFrom, understood: { understanding: { acknowledgement } } } });
check("6 page 1 shows the saved reading's for this story", acknowledgementOfSections(sections({ phrase: "my kitchen renovation" }), STORY, "bringing") === ACKNOWLEDGEMENT_WITH_PHRASE("your kitchen renovation"));
check("6 page 1 shows none for another story's reading", acknowledgementOfSections(sections({ phrase: "my kitchen renovation" }, "Another story entirely."), STORY, "bringing") === null);
check("6 page 1 shows none when the reading carries none", acknowledgementOfSections(sections(undefined), STORY, "bringing") === null);
check("6 page 1 checks the saved phrase again (a refused one reads \"this\")", acknowledgementOfSections(sections({ phrase: "still owes me" }), STORY, "bringing") === ACKNOWLEDGEMENT_PLAIN);
check("6 page 1 says \"this\" to the person sued (the side from the case file)", acknowledgementOfSections(sections({ phrase: "a loan" }, GIFT), GIFT, "responding") === ACKNOWLEDGEMENT_PLAIN);
check("6 a carried reading has none", !("acknowledgement" in withoutAcknowledgement(kitchen)) && withoutAcknowledgement(kitchen).mainCourt === "small-claims");

// 7
check("7 the reading's prompt asks for the phrase", /"acknowledgementPhrase": string/.test(UNDERSTAND_SYSTEM_PROMPT) && /\nacknowledgementPhrase: /.test(UNDERSTAND_SYSTEM_PROMPT));
// Story b0 (judge on #722): a contractor owed the balance was told "I'm sorry you're dealing with a deposit." (the client paid it).
check("7 the prompt asks for what the person wants paid, returned or done, never money already paid", /wants paid, returned or done/.test(UNDERSTAND_SYSTEM_PROMPT) && /never money already paid/.test(UNDERSTAND_SYSTEM_PROMPT));
const ackSource = readFileSync("src/lib/case-system/understanding/acknowledgement.ts", "utf8");
check("7 acknowledgement.ts makes no model call", !/from\s+["'][^"']*(?:openai|openaiClient|aiModels)["']/.test(ackSource) && !/\bimport\(\s*["'][^"']*openai/.test(ackSource));
const voiceSource = readFileSync("src/lib/case-system/intake/voiceLayer.ts", "utf8");
check("7 voiceLayer.ts still makes no model call (SESSION 48)", !/from\s+["'][^"']*openai/i.test(voiceSource) && !/\bimport\(\s*["'][^"']*openai/i.test(voiceSource));
function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? (name === "node_modules" ? [] : filesUnder(path)) : /\.tsx?$/.test(name) ? [path] : [];
  });
}
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\/.*$/gm, "");
const writers = [...filesUnder("app"), ...filesUnder("src")].filter((path) => /go through it together, one step at a time/i.test(code(readFileSync(path, "utf8")))).map((path) => path.replace(/\\/g, "/"));
check("7 the sentence is written only in the copy file", JSON.stringify(writers) === JSON.stringify(["src/lib/case-system/copy/acknowledgementCopy.ts"]), writers.join(", "));

// 8
const drawers = filesUnder("app").filter((path) => /acknowledgementText\(|acknowledgementOfSections\(/.test(code(readFileSync(path, "utf8")))).map((path) => path.replace(/\\/g, "/")).sort();
check("8 only the reading card and page 1 draw it", JSON.stringify(drawers) === JSON.stringify(["app/_components/CaseUnderstandingCard.tsx", "app/builder/_flow/CaseQuestions.tsx"]), drawers.join(", "));
const card = code(readFileSync("app/_components/CaseUnderstandingCard.tsx", "utf8"));
check("8 the card draws it once, and not for Small Claims (page 1 does)", (card.match(/\{acknowledgement\}/g) ?? []).length === 1 && /acknowledgement && chosenPath !== "small-claims"/.test(card));
const page1 = code(readFileSync("app/builder/_flow/CaseQuestions.tsx", "utf8"));
check("8 page 1 draws it once", (page1.match(/\{acknowledgement\}/g) ?? []).length === 1);
// The side comes from its one owner (caseFile.ts knownSideOf, or the reading's own `side`), never the model's suggestion.
check("8 page 1 gives the case file's side", /acknowledgementOfSections\([^;]*knownSideOf\(record\)\)/.test(page1));
// A property, not today's expression: the card's call reads the case file's side through its owner and never the guess.
const cardCall = card.match(/acknowledgementText\([^;]*\);/)?.[0] ?? "";
check("8 the card gives the person's own side (the case file's, through knownSideOf), never the suggested one", /knownSideOf\(file\)/.test(cardCall) && !/suggestedSide|suggestionFromAi/.test(cardCall), cardCall);
const home = code(readFileSync("app/_components/HomeLocationGate.tsx", "utf8"));
// Every reading page 1 takes (the reply, or the reading the route kept when the request dropped, 21 Dec 2026) goes through
// the one takeReading, whose one setUnderstood passes keptAcknowledgement.
check("8 the home page keeps the first per story (every reading it sets passes keptAcknowledgement)", (home.match(/setUnderstood\(\{ understanding/g) ?? []).length === 1 && /const understanding = keptAcknowledgement\(reading,/.test(home));
check("8 the home page carries a reading to a new case without its acknowledgement", /understood: \{ \.\.\.storedUnderstood, understanding: withoutAcknowledgement\(storedUnderstood\.understanding\) \}/.test(home) && !/understood: storedUnderstood[,\s}]/.test(home));
const haltAt = home.indexOf("{safetyHalt ? null : (");
const cardAt = home.indexOf("<CaseUnderstandingCard");
check("8 the home page draws the card only while the safety halt is not showing", haltAt > -1 && cardAt > haltAt, `halt ${haltAt}, card ${cardAt}`);
// E8 (round of 15 Dec 2026): "Here is what we understood" flashed for about a second, because page 1 opened the questions
// at once when the reading agreed with Small Claims. PROPERTY: after a reading is shown, page 1 moves on only by a click (the
// card's Continue, openIntake). Since 21 Dec 2026 a reading that did not come back opens nothing either (the site owner:
// "Never show an empty form as if it were the reading"): continueToIntake's reading never calls goToIntake.
const continueStart = home.indexOf("async function continueToIntake");
const continueBody = home.slice(continueStart, home.indexOf("await requestRef.current.run(", continueStart));
const movesOn = continueBody.match(/goToIntake\([^)]*\)/g) ?? [];
check("8 E8: the card stays until Continue: after a reading, page 1 never opens the questions by itself", continueStart > -1 && movesOn.length === 0 && /onContinue=\{\(chosen, answers\) => openIntake\(`understanding:\$\{chosen\}`/.test(home), JSON.stringify(movesOn));

void throughTheReading().then(() => {
  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed.");
});
