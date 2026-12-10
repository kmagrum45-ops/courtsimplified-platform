/**
 * THE READING'S ACKNOWLEDGEMENT (site owner, 9 Dec 2026, "LIST FOR AFTER #715"; understanding/acknowledgement.ts, the field
 * `acknowledgement` of understandCase.ts, shown by CaseUnderstandingCard.tsx for Civil and Family and by page 1,
 * CaseQuestions.tsx, for Small Claims).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. the owner's own example, against a story it fits, is kept word for word for the person bringing the claim; for the
 *      person being sued "your claim" is refused and "your case" kept;
 *   2. refused, whole: every sentence the review of this PR got past the first check (law and courts, verdicts, promises,
 *      the person's uncertainty said back, wrong numbers, names the story does not give), and the earlier ones (over 40
 *      words or three sentences, a question, a bracket, "thank you for sharing", nothing from the story);
 *   3. PROPERTY: every word of a kept acknowledgement is the person's own or one of the plain words it may use: swapping any
 *      one of its own-story words for a word the person never wrote gets it refused;
 *   4. through understandCase itself (the model's reply given, no call): kept for a good reply; refused for law, for "your
 *      claim" when the person's own side is responding, and for words only the site's text holds (the record's lines are
 *      never the person's words); a refused one leaves the rest of the reading as it was;
 *   5. once per story: a newer reading of the same story keeps the first acknowledgement (or none), a new story gets its own;
 *   6. page 1 shows the saved reading's only when it is the reading of this story, and checks it again first;
 *   7. the reading's prompt asks for it, and no new model call: acknowledgement.ts imports no AI client, and voiceLayer.ts
 *      stays without one (the old per-question lead-in, SESSION 48);
 *   8. shown in two places, one per court: only CaseUnderstandingCard.tsx (not for Small Claims) and CaseQuestions.tsx draw
 *      it, once each; the home page keeps the first per story and draws the card only while the safety halt is not showing.
 *
 * WHAT FAILURE THIS CATCHES: the old voice layer's faults coming back (a line per question or per answer, the person's "not
 * sure" said back, empty thanks, a second call), or an acknowledgement that states law, promises or judges, or names a
 * person, place or number the person did not write.
 *
 * Run: npm run test:story-acknowledgement
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { acknowledgementOfSections, acknowledgementRefusal, checkedAcknowledgement, keptAcknowledgement } from "../../src/lib/case-system/understanding/acknowledgement";
import { understandCase, UNDERSTAND_SYSTEM_PROMPT, type CaseUnderstanding, type UnderstandInput } from "../../src/lib/case-system/understanding/understandCase";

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
check("1 the owner's example is kept word for word (the person bringing the claim)", checkedAcknowledgement(OWNER_EXAMPLE, STORY, "bringing") === OWNER_EXAMPLE, String(acknowledgementRefusal(OWNER_EXAMPLE, STORY, "bringing")));
check("1 \"your claim\" is refused for the person being sued", checkedAcknowledgement(OWNER_EXAMPLE, STORY, "responding") === null);
check("1 \"your claim\" is refused when the side is not given", checkedAcknowledgement(OWNER_EXAMPLE, STORY, null) === null);
const CASE_VERSION = OWNER_EXAMPLE.replace("your claim", "your case");
check("1 \"your case\" is kept for either side", checkedAcknowledgement(CASE_VERSION, STORY, "responding") === CASE_VERSION && checkedAcknowledgement(CASE_VERSION, STORY, null) === CASE_VERSION);

// 2
const SUPPORT = "My ex moved out in March and the kids live with me. He stopped paying support for the kids.";
const DEPOSIT = "I moved out of my apartment in August. My landlord kept my $1,800 deposit. There was no damage and I have photos.";
const refused: [string, string, string][] = [
  ["law: a court", "I'm sorry the invoice is unpaid. You can take her to Small Claims Court for the unpaid invoice.", STORY],
  ["law: a period in digits", "You have 2 years to sue for the unpaid invoice.", STORY],
  ["law: a period in words", "You have two years to sue for the unpaid invoice.", STORY],
  ["law: an obligation", "He has to pay support for the kids while they live with you.", SUPPORT],
  ["law: what a landlord may do", "Your landlord can't keep your $1,800 deposit without reason.", DEPOSIT],
  ["verdict: should be paid", "You did the kitchen work and you should be paid for it.", STORY],
  ["verdict: took advantage", "I'm sorry she took advantage of you with the kitchen work.", STORY],
  ["verdict: proof", "You left the apartment with no damage and have photos to prove it.", DEPOSIT],
  ["verdict: owes", "I'm sorry. She owes you for the kitchen work.", STORY],
  ["promise: sort it out", "We can sort this out together and get the invoice paid.", STORY],
  ["promise: get it paid", "I'm sorry about the kitchen. Let's get that invoice paid.", STORY],
  ["promise: will", "Waiting two weeks is hard, but you will get there with the invoice.", STORY],
  ["promise: strong case", "You have a strong case for the kitchen work.", STORY],
  ["uncertainty: not quite sure", "Waiting two weeks is hard, and it's okay that you're not quite sure what to do next.", STORY],
  ["uncertainty: hard to know", "After two weeks of waiting on the invoice, it can be hard to know what to do next.", STORY],
  ["uncertainty: wondering", "Two weeks is a long wait on an invoice when you're wondering what comes next.", STORY],
  ["uncertainty: figuring out", "I'm sorry about the kitchen work. It sounds like you're still figuring out the details.", STORY],
  ["number: $500 inside $4,500", "I'm sorry the $500 for the kitchen work is unpaid.", STORY],
  ["number: 6 months inside 2026", "Waiting 6 months on the invoice is hard.", STORY],
  ["number: October 3 inside October 30", "I'm sorry the kitchen work from October 3 is unpaid.", STORY],
  ["number in words not the person's", "I'm sorry. Three weeks of waiting on the invoice is hard.", STORY],
  ["a name the story does not give", "I'm sorry Mike Barrow has not paid for the kitchen work.", STORY],
  ["a name ending in -ing", "Fleming has not answered your invoice in two weeks.", STORY],
  ["a name label", "I'm sorry [name 1] has not paid for the kitchen work.", STORY],
  ["a question", "I'm sorry about the kitchen work. Has she answered the invoice?", STORY],
  ["empty thanks", "Thank you for sharing this about the kitchen work.", STORY],
  ["nothing from the story", "I'm sorry this happened. Let's get your case organized together.", STORY],
  ["over 40 words", "I'm sorry this happened. " + "You finished the kitchen work and have waited two weeks for the invoice to be paid ".repeat(3), STORY],
  ["four sentences", "I'm sorry. The kitchen work is done. Two weeks is a long wait. No answer is hard.", STORY],
  ["a sum of money still to pay", "She still has $4,500 to pay you for the kitchen.", STORY],
  ["what she has to pay, in words", "She still has the rest of the invoice to pay you for the kitchen.", STORY],
  ["a name made from the story's words", "I'm sorry Whitlock Renovations has not answered the invoice.", STORY],
];
for (const [label, text, story] of refused) {
  check(`2 refused: ${label}`, checkedAcknowledgement(text, story, "bringing") === null, `kept: ${text}`);
}

// 3
const GOOD: [string, string][] = [
  [CASE_VERSION, STORY],
  ["I'm sorry your landlord kept your deposit after you moved out in August. Let's get your case organized.", DEPOSIT],
  ["I'm sorry. The kids live with you and the support stopped, which is a lot to carry. Let's get your case organized.", SUPPORT],
  ["Your ex moving out in March and the support stopping is a lot. Let's get your case organized.", SUPPORT],
  ["I'm sorry. Being sued by your old employer over the clients is stressful. Let's get your case organized.", "My old employer is suing me. They say I took their clients when I left in May."],
];
for (const [text, story] of GOOD) {
  check(`3 a good one is kept: "${text.slice(0, 50)}"`, checkedAcknowledgement(text, story, "responding") === text, String(acknowledgementRefusal(text, story, "responding")));
  const own = (text.match(/[\p{L}]+/gu) ?? []).filter((word) => word.length >= 4 && story.toLowerCase().includes(word.toLowerCase()));
  const kept = own.filter((word) => checkedAcknowledgement(text.replace(word, "Quorvant"), story, "responding") === null);
  check(`3 PROPERTY: any word of the person's swapped for one they never wrote is refused (${own.length} words)`, own.length > 0 && kept.length === own.length, own.filter((word) => !kept.includes(word)).join(", "));
}

// 4
const reply = (acknowledgement: string) => JSON.stringify({ acknowledgement, summary: "You did kitchen work and were not paid the rest.", matters: [{ title: "Unpaid work", court: "small-claims" }] });
async function read(acknowledgement: string, input: Partial<UnderstandInput> = {}): Promise<CaseUnderstanding | null> {
  const result = await understandCase({ story: STORY, ...input }, { reason: async () => reply(acknowledgement), intakeOnly: true });
  return result.status === "understood" ? result.understanding : null;
}
async function throughTheReading(): Promise<void> {
  const good = await read(CASE_VERSION);
  check("4 kept through understandCase", good?.acknowledgement === CASE_VERSION, JSON.stringify(good?.acknowledgement));
  for (const law of ["I'm sorry about the kitchen work. You must file your claim soon.", "I'm sorry about the kitchen work. The deadline to act is close."]) {
    const parsed = await read(law);
    check(`4 law is refused through understandCase: "${law.slice(31)}"`, parsed !== null && parsed.acknowledgement === undefined && parsed.summary !== "");
  }
  const sued = await read(OWNER_EXAMPLE, { situation: { side: "responding" } });
  check("4 \"your claim\" is refused when the person's own side is responding", sued !== null && sued.acknowledgement === undefined);
  const bringing = await read(OWNER_EXAMPLE, { situation: { side: "bringing" } });
  check("4 \"your claim\" is kept when the person's own side is bringing", bringing?.acknowledgement === OWNER_EXAMPLE);
  const siteWords = await read("I'm sorry about the record your case holds.", { caseFacts: ["The record holds: amount not known yet"] });
  check("4 the site's own text is never the person's words", siteWords !== null && siteWords.acknowledgement === undefined);
  const answered = await read("I'm sorry the kitchen work was in Kingston and is still not paid.", { answers: [{ question: "Where?", answer: "Kingston" }] });
  check("4 the person's own answers are their words", answered?.acknowledgement === "I'm sorry the kitchen work was in Kingston and is still not paid.");
  const bad = await read("You have a strong case for the kitchen work.");
  check("4 a refused one leaves the rest of the reading", bad?.acknowledgement === undefined && bad?.summary === "You did kitchen work and were not paid the rest." && bad?.mainCourt === "small-claims");
}

// 5
const base = { summary: "", facts: [], matters: [], mainCourt: "small-claims", side: null, suggestedSide: null, stage: "", questions: [], asksForPrediction: false, step: null, regime: null } as CaseUnderstanding;
const first = { ...base, acknowledgement: "First." };
const second = { ...base, acknowledgement: "Second." };
check("5 a newer reading of the same story keeps the first acknowledgement", keptAcknowledgement(second, { understanding: { acknowledgement: CASE_VERSION }, story: STORY }, ` ${STORY} `).acknowledgement === CASE_VERSION);
check("5 a first reading with none keeps none", keptAcknowledgement(second, { understanding: base, story: STORY }, STORY).acknowledgement === undefined);
check("5 a new story gets the new reading's own", keptAcknowledgement(second, { understanding: first, story: "Another story." }, STORY).acknowledgement === "Second.");
check("5 the first reading of a story gets its own", keptAcknowledgement(second, null, STORY).acknowledgement === "Second.");
const ofKitchen = { ...base, acknowledgement: CASE_VERSION };
check("5 a kept one is checked again: one about a story the person replaced is not kept", keptAcknowledgement({ ...second, acknowledgement: "New." }, { understanding: ofKitchen, story: DEPOSIT }, DEPOSIT).acknowledgement === "New.");
check("5 a kept one that still fits the story is kept", keptAcknowledgement({ ...second, acknowledgement: "New." }, { understanding: ofKitchen, story: STORY }, STORY).acknowledgement === CASE_VERSION);

// 6
const sections = (acknowledgement: string, readFrom = STORY) => ({ home: { readFrom, understood: { understanding: { acknowledgement } } } });
check("6 page 1 shows the saved reading's for this story", acknowledgementOfSections(sections(CASE_VERSION), STORY, "responding") === CASE_VERSION);
check("6 page 1 shows none for another story's reading", acknowledgementOfSections(sections(CASE_VERSION, "Another story entirely."), STORY, "responding") === null);
check("6 page 1 checks the saved one again, with the case file's side", acknowledgementOfSections(sections("You will win the kitchen case."), STORY, "bringing") === null && acknowledgementOfSections(sections(OWNER_EXAMPLE), STORY, "responding") === null && acknowledgementOfSections(sections(OWNER_EXAMPLE), STORY, "bringing") === OWNER_EXAMPLE);

// 7
check("7 the reading's prompt asks for the acknowledgement", /"acknowledgement": string/.test(UNDERSTAND_SYSTEM_PROMPT) && /\nacknowledgement: /.test(UNDERSTAND_SYSTEM_PROMPT));
const ackSource = readFileSync("src/lib/case-system/understanding/acknowledgement.ts", "utf8");
check("7 acknowledgement.ts makes no model call", !/from\s+["'][^"']*(?:openai|openaiClient|aiModels)["']/.test(ackSource) && !/\bimport\(\s*["'][^"']*openai/.test(ackSource));
const voiceSource = readFileSync("src/lib/case-system/intake/voiceLayer.ts", "utf8");
check("7 voiceLayer.ts still makes no model call (SESSION 48)", !/from\s+["'][^"']*openai/i.test(voiceSource) && !/\bimport\(\s*["'][^"']*openai/i.test(voiceSource));

// 8
function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\/.*$/gm, "");
const drawers = filesUnder("app").filter((path) => /\.acknowledgement\b|acknowledgementOfSections\(/.test(code(readFileSync(path, "utf8")))).map((path) => path.replace(/\\/g, "/")).sort();
check("8 only the reading card and page 1 draw it", JSON.stringify(drawers) === JSON.stringify(["app/_components/CaseUnderstandingCard.tsx", "app/builder/_flow/CaseQuestions.tsx"]), drawers.join(", "));
const card = code(readFileSync("app/_components/CaseUnderstandingCard.tsx", "utf8"));
check("8 the card draws it once, and not for Small Claims (page 1 does)", (card.match(/\{understanding\.acknowledgement\}/g) ?? []).length === 1 && /understanding\.acknowledgement && chosenPath !== "small-claims"/.test(card));
const page1 = code(readFileSync("app/builder/_flow/CaseQuestions.tsx", "utf8"));
check("8 page 1 draws it once", (page1.match(/\{acknowledgement\}/g) ?? []).length === 1);
const home = code(readFileSync("app/_components/HomeLocationGate.tsx", "utf8"));
check("8 the home page keeps the first per story (every reading it sets passes keptAcknowledgement)", (home.match(/setUnderstood\(\{ understanding/g) ?? []).length === 1 && /const understanding = keptAcknowledgement\(result\.understanding/.test(home));
const haltAt = home.indexOf("{safetyHalt ? null : (");
const cardAt = home.indexOf("<CaseUnderstandingCard");
check("8 the home page draws the card only while the safety halt is not showing", haltAt > -1 && cardAt > haltAt, `halt ${haltAt}, card ${cardAt}`);

void throughTheReading().then(() => {
  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed.");
});
