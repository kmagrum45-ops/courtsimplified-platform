/**
 * FORM 7A'S REASONS ARE NUMBERED PARAGRAPHS FROM THE PERSON'S OWN STORY, WITH NOTHING ADDED (site owner, 23 Dec 2026:
 * "proper numbered paragraphs like a lawyer would do ... it uses their story to itemize it properly without putting in new
 * information"; the A1 frames approved 20 Dec 2026, A1a). The one owner is src/lib/case-system/forms/claimReasons.ts; Form
 * 7A's reasons boxes, its attached pages and the Plaintiff's Claim draft all print claimReasonsOf.
 *
 * For every saved story whose person brings the claim (scripts/verification/fixtures/saved-readings, with its saved real
 * reading: T1, T3, T4, T5, F-1, S1, S2, S4), rebuilt the way the browser saves it (savedReadings/savedCase.ts), it asserts:
 *   1. the reasons are paragraphs numbered 1, 2, 3 ... in order, one a line; paragraph 1 names the parties by their confirmed
 *      names, and the last says "I claim" (or "We claim") the amount the record holds, written as Form 7A's amount box
 *      writes it;
 *   2. NOTHING ADDED: every word of every paragraph after the first is a word of the person's story, or of the approved
 *      frame's words (the claim and interest sentences), or a court-style date's year and comma, or "the defendant";
 *   3. NOTHING DROPPED: every sentence the person wrote about what happened (formContext.ts reasonsOf's sentences) is in the
 *      paragraphs, except a sentence that only gives a party's details (where they live, their phone, that they are over 18
 *      or have no lawyer), which Form 7A's party boxes carry; the person's sentence asking for the amount is in the last;
 *   4. those party-detail sentences are out (T4's "I live at ...", "My phone is ...", "He is over 18."), and a sentence that
 *      tells something happening at a party's address stays (T4's "On April 6, 2026, I signed a written quote ... at 27 TEST
 *      Cedar Lane for $8,400"): the negative control for the leaving out;
 *   5. the interest is claimed once: the person's own interest sentence or change e's, never both;
 *   6. the person being sued (T2, S3) keeps their own words, never "I claim": Form 7A is not their claim;
 *   7. a story that tells nothing of what happened gives no reasons, so the box says what is missing;
 *   8. NEGATIVE CONTROL: a word the person never wrote ("breached the warranty"), put in a paragraph, is caught by 2.
 *
 * WHAT FAILURE THIS CATCHES: reasons that add a fact the person never gave, lose one they did, print an address or a phone
 * number as a reason, claim the interest twice, or put "I claim" in the mouth of the person being sued.
 *
 * Run: npm run test:claim-reasons
 */
import assert from "node:assert/strict";
import { savedStories } from "./savedReadings/savedCase";
import { buildSavedCase } from "./savedReadings/savedCase";
import { formContextOf, formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { claimParagraphsOf, claimReasonsOf } from "../../src/lib/case-system/forms/claimReasons";
import { formatAmountForForm } from "../../src/lib/case-system/format/recordedAmount";
import { partyName, storySentences } from "../../src/lib/case-system/parties/parties";
import { knownSideOf } from "../../src/lib/case-system/caseFile/caseFile";
import { findDates, findDayMonthWithoutYear } from "../../src/lib/case-system/dates";

let failed = 0;
const check = (name: string, run: () => void) => {
  try { run(); console.log(`PASS  ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n").slice(0, 12).join("\n      ")}`); }
};
const tokens = (text: string): string[] => text.toLowerCase().replace(/[“”"«»()]/g, " ").split(/\s+/).map((word) => word.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean);
/** The approved frames' own words (claimReasons.ts): the claim and interest sentences, and "the defendant". */
const FRAME_WORDS = new Set(tokens("I We claim also interest under the Courts of Justice Act and my our costs the defendant"));

/** The words of the paragraphs after the first that are not the person's, the frame's, a year or an amount. */
function addedWords(story: string, paragraphs: readonly string[]): string[] {
  const own = new Set(tokens(story));
  return [...new Set(paragraphs.slice(1).flatMap((paragraph) => tokens(paragraph)).filter((word) => !own.has(word) && !FRAME_WORDS.has(word) && !/^(?:19|20)\d{2}$/.test(word) && !/^\$?[\d,]+(?:\.\d{2})?$/.test(word.replace(/\.00$/, ""))))];
}

const stories = savedStories();
const bringing = [] as { id: string; story: string; ctx: ReturnType<typeof formContextOf> }[];
const defending = [] as { id: string; ctx: ReturnType<typeof formContextOf> }[];
for (const story of stories) {
  const reading = story.readings[0];
  if (!reading) continue;
  const built = buildSavedCase(story, reading);
  const ctx = formContextOf(built.checkpoint, built.master);
  if (knownSideOf(ctx.file) === "bringing") bringing.push({ id: story.id, story: story.story, ctx });
  else defending.push({ id: story.id, ctx });
}

check(`0. the set: the stories bringing a claim are read (${bringing.map((each) => each.id).join(", ")}) and those defending (${defending.map((each) => each.id).join(", ")})`, () => {
  assert.ok(bringing.length >= 6, `only ${bringing.length} stories bringing a claim`);
  assert.ok(defending.length >= 1, "no story defending a claim");
});

for (const { id, story, ctx } of bringing) {
  const text = claimReasonsOf(ctx);
  const lines = text.split("\n");
  const paragraphs = claimParagraphsOf(ctx);

  check(`1. ${id}: numbered 1 to ${lines.length}, one a line; paragraph 1 names the parties; the last claims the record's amount`, () => {
    lines.forEach((line, index) => assert.ok(line.startsWith(`${index + 1}. `), `line ${index + 1} is not numbered ${index + 1}: ${line.slice(0, 60)}`));
    assert.equal(lines.length, paragraphs.length);
    for (const party of ctx.defendants) if (partyName(party)) assert.ok(paragraphs[0].includes(partyName(party)), `paragraph 1 does not name ${partyName(party)}: ${paragraphs[0]}`);
    assert.ok(ctx.amount !== null, "the record holds no amount");
    assert.match(paragraphs.at(-1) ?? "", new RegExp(`^(?:I|We) claim ${formatAmountForForm(String(ctx.amount)).replace(/[$.]/g, "\\$&")}\\.`));
  });

  check(`2. ${id}: nothing added: every word after paragraph 1 is the person's, the frame's, or a court date's`, () => {
    const added = addedWords(story, paragraphs);
    assert.deepEqual(added, [], `words not in the story: ${added.join(", ")}`);
  });

  check(`3. ${id}: nothing dropped: every sentence about what happened is in the paragraphs; only party-detail sentences are left out`, () => {
    const body = new Set(tokens(paragraphs.slice(1).join(" ")));
    const defendantWords = new Set(ctx.defendants.length === 1 ? tokens(partyName(ctx.defendants[0])) : []);
    const missing = storySentences(ctx.reasons).filter((sentence) => {
      // The two tidy-ups that stand in for the person's words: a court-style date for their date (its digits), and "the
      // defendant" for "a guy named <name>" (the description and the name; paragraph 1 names them).
      const described = sentence.replace(/\b(?:a|an|this|some|one)\s+\w+\s+(?:named|called)\s+/gi, " ");
      const kept = tokens(described).filter((word) => !/^\d/.test(word) && !defendantWords.has(word));
      return !kept.every((word) => body.has(word));
    });
    // "I want my $4,500." says only the amount, which the last paragraph claims ("I claim $4,500.00.").
    const onlyTheAmount = (sentence: string) => tokens(sentence).length <= 5 && (sentence.match(/\$\s?\d[\d,]*/g) ?? []).length === 1 && ctx.amount !== null && sentence.replace(/[^\d.]/g, "").replace(/\.$/, "").startsWith(String(ctx.amount));
    // Any other sentence left out names no day and no amount (claimReasons.ts onlyPartyDetails): it tells nothing that happened.
    const tellsSomething = (sentence: string) => /\$\s?\d/.test(sentence) || findDates(sentence).some((date) => date.precision === "day") || findDayMonthWithoutYear(sentence).length > 0;
    assert.deepEqual(missing.filter((sentence) => tellsSomething(sentence) && !onlyTheAmount(sentence)), [], "sentences about what happened are missing");
  });
}

const byId = new Map(bringing.map((each) => [each.id, each]));
check("4. T4: its party-detail sentences are out, and its quote signed at the person's address stays (negative control)", () => {
  const t4 = byId.get("T4");
  assert.ok(t4, "T4 is not in the set");
  const text = claimReasonsOf(t4.ctx);
  for (const gone of ["I live at", "My phone is", "He is over 18.", "His business address is", "It is not a corporation"]) assert.ok(!text.includes(gone), `still in the reasons: "${gone}"`);
  assert.ok(text.includes("I signed a written quote with Daniel Kovac to build a 120-foot cedar fence around my backyard at 27 TEST Cedar Lane for $8,400"), "the quote's sentence, which names the person's address, was left out");
});

check("5. the interest is claimed once in each story's reasons (the person's own sentence or change e's, never both)", () => {
  const twice = bringing.filter(({ ctx }) => (claimReasonsOf(ctx).match(/Courts of Justice Act/g) ?? []).length > 1).map(({ id }) => id);
  assert.deepEqual(twice, []);
  const t4 = byId.get("T4");
  assert.ok(t4 && /Courts of Justice Act/.test(claimParagraphsOf(t4.ctx).at(-1) ?? ""), "T4's interest is not in the amount paragraph");
});

check(`6. the person being sued keeps their own words, never "I claim" (${defending.map((each) => each.id).join(", ")})`, () => {
  for (const { id, ctx } of defending) {
    assert.equal(claimReasonsOf(ctx), ctx.reasons, `${id}: the reasons were rewritten`);
    assert.ok(!/^1\. /.test(claimReasonsOf(ctx)), `${id}: numbered as a claim`);
  }
});

check("7. a story that tells nothing of what happened gives no reasons (the box then says what is missing)", () => {
  const t1 = byId.get("T1");
  assert.ok(t1, "T1 is not in the set");
  const empty = formContextOfFile({ ...t1.ctx.file, storyText: "" , story: { state: "not-asked", confirmed: false } }, []);
  assert.equal(empty.reasons, "");
  assert.deepEqual(claimParagraphsOf(empty), []);
});

check("8. negative control: a word the person never wrote is caught as added", () => {
  const t3 = byId.get("T3");
  assert.ok(t3, "T3 is not in the set");
  const paragraphs = claimParagraphsOf(t3.ctx);
  const changed = [...paragraphs.slice(0, 2), `${paragraphs[2]} The defendant breached the warranty.`, ...paragraphs.slice(3)];
  const added = addedWords(t3.story, changed);
  assert.ok(added.includes("breached") && added.includes("warranty"), `not caught: ${added.join(", ")}`);
});

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nAll checks passed.");
