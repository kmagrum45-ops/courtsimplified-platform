/**
 * THE READING'S ACKNOWLEDGEMENT (site owner, 9 Dec 2026, "LIST FOR AFTER #715"; understanding/acknowledgement.ts, the field
 * `acknowledgement` of understandCase.ts, shown by CaseUnderstandingCard.tsx).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. the owner's own example, against a story it fits, is kept word for word;
 *   2. each refusal, whole (nothing trimmed into something else): over 40 words, over three sentences, a question, a bracket
 *      (a name label kept), judging ("strong case"), an outcome ("you'll get your money back", "she owes you"), the person's
 *      uncertainty said back (SESSION 48, story L5), "thank you for sharing" (SESSION 48, story L1), a name or a number the
 *      story does not give, a sentence about nothing in the story;
 *   3. law is refused by the reading's own law check ("must", a deadline, a rule) when parsed;
 *   4. PROPERTY: a name the story gives is allowed, and the same sentence with a name it does not give is refused;
 *   5. parsed: kept with the story, never kept without it (nothing to check names against), and a refused one leaves the rest
 *      of the reading as it was;
 *   6. the reading's prompt asks for it, and no new model call: acknowledgement.ts imports no AI client, and voiceLayer.ts
 *      stays without one (the old per-question lead-in, SESSION 48);
 *   7. shown once: CaseUnderstandingCard.tsx is the only app/ file that draws it, once, and the home page draws that card only
 *      when the safety halt is not showing.
 *
 * WHAT FAILURE THIS CATCHES: the old voice layer's faults coming back (a line per question, the person's "not sure" said
 * back, empty thanks, a second call), or an acknowledgement that states law, promises or judges, or names someone the story
 * does not.
 *
 * Run: npm run test:story-acknowledgement
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { acknowledgementRefusal, checkedAcknowledgement } from "../../src/lib/case-system/understanding/acknowledgement";
import { parseUnderstanding, UNDERSTAND_SYSTEM_PROMPT } from "../../src/lib/case-system/understanding/understandCase";

let failed = 0;
function check(name: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok || !detail ? "" : `\n     ${detail}`}`);
  if (!ok) failed += 1;
}

const STORY =
  "I did renovation work on Dana Whitlock's kitchen in October 2026 and finished on October 30. She paid $2,000 up front and " +
  "still owes me $4,500. I sent her the invoice and have waited two weeks with no answer. I'm not sure what to do next.";
const OWNER_EXAMPLE = "I'm sorry this happened. Doing the work and not being paid is stressful, especially after two weeks of waiting. Let's get your claim organized.";

// 1
check("1 the owner's example is kept word for word", checkedAcknowledgement(OWNER_EXAMPLE, STORY) === OWNER_EXAMPLE, String(acknowledgementRefusal(OWNER_EXAMPLE, STORY)));

// 2
const refused: [string, string, string][] = [
  ["too-long", "I'm sorry this happened. " + "You finished the kitchen work and have waited two weeks for the rest of the payment ".repeat(3), "over 40 words"],
  ["too-many-sentences", "I'm sorry. The kitchen work is done. Two weeks is a long wait. No answer is hard. Let's get started.", "four sentences"],
  ["question", "I'm sorry about the kitchen work. Have you heard from her since the invoice?", "a question"],
  ["bracket", "I'm sorry [name 1] has not paid for the kitchen work.", "a name label"],
  ["judging", "I'm sorry about the kitchen work. You have a strong case.", "strong case"],
  ["outcome", "I'm sorry about the kitchen work. You'll get your money back.", "a promise"],
  ["outcome", "I'm sorry. She owes you for the kitchen work and has not paid.", "she owes you"],
  ["outcome", "It is unfair that the kitchen work has gone unpaid for two weeks.", "unfair"],
  ["uncertainty", "I'm sorry about the kitchen work. It sounds like you're still figuring out what to do.", "uncertainty said back"],
  ["uncertainty", "Waiting two weeks after the kitchen work is hard, and you are not sure what to do next.", "not sure said back"],
  ["empty-thanks", "Thank you for sharing this about the kitchen work.", "empty thanks"],
  ["name-not-in-story", "I'm sorry Mike Barrow has not paid for the kitchen work.", "a name the story does not give"],
  ["number-not-in-story", "I'm sorry the $6,000 for the kitchen work is unpaid.", "a number the story does not give"],
  ["not-about-the-story", "I'm sorry this happened. Let's get your case organized together.", "nothing from the story"],
];
for (const [why, text, label] of refused) {
  const got = acknowledgementRefusal(text, STORY);
  check(`2 refused (${label}): ${why}`, got === why && checkedAcknowledgement(text, STORY) === null, `got ${got}`);
}

// 3 and 5
const reply = (acknowledgement: string) => JSON.stringify({ acknowledgement, summary: "You did kitchen work and were not paid the rest.", matters: [{ title: "Unpaid work", court: "small-claims" }] });
for (const law of [
  "I'm sorry about the kitchen work. You must file your claim within two years.",
  "I'm sorry about the kitchen work. The deadline to act is close.",
  "I'm sorry about the kitchen work; the law says you can sue for it.",
]) {
  const parsed = parseUnderstanding(reply(law), STORY);
  check(`3 law is refused when parsed: "${law.slice(30, 70)}"`, parsed !== null && parsed.understanding.acknowledgement === undefined && parsed.understanding.summary !== "");
}
const kept = parseUnderstanding(reply(OWNER_EXAMPLE), STORY);
check("5 kept when parsed with the story", kept?.understanding.acknowledgement === OWNER_EXAMPLE);
check("5 never kept without the story (nothing to check names against)", parseUnderstanding(reply(OWNER_EXAMPLE))?.understanding.acknowledgement === undefined);
const bad = parseUnderstanding(reply("You have a strong case for the kitchen work."), STORY);
check("5 a refused one leaves the rest of the reading", bad?.understanding.acknowledgement === undefined && bad?.understanding.summary === "You did kitchen work and were not paid the rest." && bad?.understanding.mainCourt === "small-claims");

// 4
for (const [name, given] of [["Dana", true], ["Dana Whitlock", true], ["Priya", false], ["Mr. Okafor", false]] as const) {
  const text = `I'm sorry ${name} has not paid for the kitchen work after two weeks.`;
  check(`4 a name ${given ? "the story gives is allowed" : "it does not give is refused"}: ${name}`, (checkedAcknowledgement(text, STORY) !== null) === given, String(acknowledgementRefusal(text, STORY)));
}

// 6
check("6 the reading's prompt asks for the acknowledgement", /"acknowledgement": string/.test(UNDERSTAND_SYSTEM_PROMPT) && /\nacknowledgement: /.test(UNDERSTAND_SYSTEM_PROMPT));
const ackSource = readFileSync("src/lib/case-system/understanding/acknowledgement.ts", "utf8");
check("6 acknowledgement.ts makes no model call", !/from\s+["'][^"']*(?:openai|openaiClient|aiModels)["']/.test(ackSource) && !/\bimport\(\s*["'][^"']*openai/.test(ackSource));
const voiceSource = readFileSync("src/lib/case-system/intake/voiceLayer.ts", "utf8");
check("6 voiceLayer.ts still makes no model call (SESSION 48)", !/from\s+["'][^"']*openai/i.test(voiceSource) && !/\bimport\(\s*["'][^"']*openai/i.test(voiceSource));

// 7
function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const drawers = filesUnder("app").filter((path) => /\.acknowledgement\b/.test(code(readFileSync(path, "utf8"))));
check("7 only CaseUnderstandingCard.tsx draws it", drawers.length === 1 && /CaseUnderstandingCard\.tsx$/.test(drawers[0]), drawers.join(", "));
const card = code(readFileSync("app/_components/CaseUnderstandingCard.tsx", "utf8"));
check("7 the card draws it once", (card.match(/\{understanding\.acknowledgement\}/g) ?? []).length === 1);
const home = code(readFileSync("app/_components/HomeLocationGate.tsx", "utf8"));
const haltAt = home.indexOf("{safetyHalt ? null : (");
const cardAt = home.indexOf("<CaseUnderstandingCard");
check("7 the home page draws the card only while the safety halt is not showing", haltAt > -1 && cardAt > haltAt, `halt ${haltAt}, card ${cardAt}`);

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed.");
