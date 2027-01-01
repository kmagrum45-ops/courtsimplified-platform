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
 *   5. the interest is claimed in Form 7A's box, never by change e's sentence; a sentence that only asks for the amount and
 *      interest is left out once the confirmed box carries the interest, and kept while it does not (5b: other relief stays);
 *   5c. interest is SUGGESTED exactly where the person bringing the claim asks for it and the story names no Act and no rate:
 *      the Courts of Justice Act, from the day the two years count from, each marked a suggestion (flow/interestSuggestion.ts;
 *      the owner, 27 Dec 2026, late night, decision 1; L-1: October 1, 2026); 5d. it fills Form 7A only once confirmed;
 *      5e. negative controls: the person being sued, an interest-free loan, a conflict of interest, a rate already given;
 *      5f. page 2 draws the suggested day's source even when the day shares "When it happened"'s line (suggestedMemberOf);
 *   6. the person being sued (T2, S3): Form 9A's reasons are numbered paragraphs from the confirmed record, as Form 7A's are
 *      (the owner's live tests of 27 Dec 2026, item 3, replacing "their own words, unnumbered"), never "I claim", with no
 *      phone, email, postal code, "over 18", lawyer status or court step;
 *   7. a story that tells nothing of what happened gives no reasons, so the box says what is missing;
 *   8. NEGATIVE CONTROL: a word the person never wrote ("breached the warranty"), put in a paragraph, is caught by 2.
 *
 * A1b, the drafted reasons (owner, 23 Dec 2026: "keep test:claim-reasons ... and extend it to the A1b output"), with a draft
 * of T3 written only from its own words standing in for the model (no AI call):
 *   9.  the checker (forms/reasonsDraft.ts checkedReasonsDraft) keeps every good paragraph, gives each day its year from the
 *       confirmed events (the rows the route reads, confirmedEventsOf), and keeps calculation lines that add up;
 *   10. it drops a sentence with a word, a day, an amount or a number the record does not give, a word of law, or a filing
 *       line, each for its own reason, and keeps the rest;
 *   11. NOTHING LOST: a day the draft lost comes back in the person's own sentence, cleaned as the reasons are, in date
 *       order (item E, option A, 29 Dec 2026); refused only when that sentence carries a word of law, or nothing is kept;
 *       11c: M-1 as the model drafted it is offered, ending "I claim $1,959.99, worked out as follows:" with its three parts;
 *   12. calculation lines that do not add up, or whose amount is not in their quoted words, are not used;
 *   13. a chosen draft prints the parties, the draft, the code's calculation and the person's own amount sentence, then the
 *       documents; every printed sentence of the draft passes the checker again (nothing added);
 *   13b-d. who did it (the owner, 28 Dec 2026, item 1): with several defendants, a drafted "the defendant" prints the name of
 *       the one the person's own sentence is about (L-1: "TEST Mike Doyle replied", "I paid TEST Mike Doyle"), "the
 *       defendants" where it names both or is not one person's, and the live L-1 draft's October 8 reply sorts between the
 *       October 8 and October 15 texts, by code; negative controls: one defendant, two people, a frame-only sentence;
 *       13e. every saved story with several on the other side (L-1, S1, F-1; the owner, 28 Dec 2026, decision (a)): the
 *       agreement is TEST Mike Doyle's ("of" his company; "We signed" takes the sentence before it), S1's "Gary replied" by
 *       first name, and "we" (S1), "them" and "They" (F-1) stay "the defendants";
 *   14. a chosen draft is read only for the reasons, amount and form it was drafted for; "go back" restores the code's;
 *   15. Form 9A (T2): the court steps of the person being sued are dropped, the parties printed, and no "I accept" is read
 *       from an answer that accepts nothing in an amount; 15d. live S3's draft in date order, the plaintiff's claim placed by
 *       code (June 2's arborist, then August 14's claim as its own paragraph, then "On the night of August 14, 2026, ...");
 *       15e. Form 9A's "Why I/we disagree" box never repeats the reasons (item 2 of 28 Dec 2026): told already, it points to
 *       the paragraphs; untold, in their words; 15f. every fact keeps its date (R44, 29 Dec 2026): no paragraph of any saved
 *       story's reasons opens on a moment it no longer follows ("That night ..."), and the 9A claim is a paragraph of its own;
 *   16. filing lines are out of the code's reasons too, and a complaint filed elsewhere or a demand letter served stays;
 *   17. the documents paragraph lists the numbered exhibits in order with their names and dates, never an unnumbered one;
 *   18. the route (createReasonsDraftPost, with stand-ins) drafts with the confirmed events for the person bringing the claim,
 *       and returns no draft when off, signed out, without AI, for the other side's form, or when the check refuses it;
 *   19. the checked draft is in true date order, arranged by code (owner's live test of T5, 24 Dec 2026, item 1), on T5's
 *       real paid-run draft: a day's events one paragraph, the work before its payment, a quote before its payment, a witness
 *       right after what they saw and before the next thing that day, no day written twice in a paragraph (round of 25 Dec
 *       2026, item 6(c), (d)); the last paragraph states the amount and its parts once, a difference explained as the story
 *       explains it (item 6(a)); 19b. a charge opens its day, before what was done and the payment (item 6(b)); 19c. EVERY
 *       saved story, drafted from its own sentences last first, comes back in the order its confirmed events give (item 1 of
 *       28 Dec 2026: "Check every fixture"; a story whose own sentences carry a word of law is refused and named);
 *   20. the Form 7A draft's reasons heading says who wrote them: "drafted from your confirmed case" once the drafted
 *       paragraphs are chosen, "in your words" only for the person's own words (item 7 of 24 Dec 2026).
 *
 * WHAT FAILURE THIS CATCHES: a draft printed in the model's order instead of the order things happened, the amount and its
 * parts printed twice; reasons that add a fact the person never gave, lose one they did, print an address or a phone
 * number as a reason, claim the interest twice, or put "I claim" in the mouth of the person being sued; a drafted reasons
 * check that lets an AI word, date, amount or law word through, or a stale draft printed for words the person since changed.
 *
 * Run: npm run test:claim-reasons
 */
import fs from "node:fs";
import { dollarFiguresIn } from "../../src/lib/case-system/format/dollarFigures";
import assert from "node:assert/strict";
import { savedStories } from "./savedReadings/savedCase";
import { buildSavedCase } from "./savedReadings/savedCase";
import { formContextOf, formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { claimParagraphsOf, claimReasonsOf } from "../../src/lib/case-system/forms/claimReasons";
import { formatAmountForForm } from "../../src/lib/case-system/format/recordedAmount";
import { contactValuesIn, partyName, storySentences } from "../../src/lib/case-system/parties/parties";
import { knownSideOf } from "../../src/lib/case-system/caseFile/caseFile";
import { findDates, findDayMonthWithoutYear } from "../../src/lib/case-system/dates";
import { chosenDraftOf, claimedAgainstOf, defenceParagraphsOf, draftAmountOf, whyDisagreeOf } from "../../src/lib/case-system/forms/claimReasons";
import { claimDraftOfRecord } from "../../src/lib/case-system/drafts/recordDrafts";
import { REASONS_DRAFT } from "../../src/lib/case-system/copy/flowCopy";
import { ADMISSION_QUESTION, amountClaimedAgainst, deniesOwing } from "../../src/lib/case-system/forms/admission";
import { respondsToTheCase } from "../../src/lib/case-system/caseFile/caseFile";
import { REASONS_DRAFT_SYSTEM_PROMPT_7A } from "../../src/lib/case-system/intelligence/reasonsDraftModel";
import { checkedReasonsDraft, toldSentenceOf, flowWithReasonsDraft, heldReasonsDraft, isCourtStep, flowWithOfferedDraft, readReasonsDraft, reasonsKeyOf, type ConfirmedEvent, type DraftInput, type ReasonsDraft } from "../../src/lib/case-system/forms/reasonsDraft";
import { documentsParagraphOf } from "../../src/lib/case-system/forms/reasonsDocuments";
import { withMomentDay } from "../../src/lib/case-system/forms/reasonsSentence";
import { confirmedEventsOf, createReasonsDraftPost } from "../../app/api/case/reasons-draft/route";
import { interestSuggestionOf, suggestedMemberOf } from "../../src/lib/case-system/flow/interestSuggestion";
import { storyReadOf } from "../../src/lib/case-system/flow/storyStated";
import { fillForm, pdfValues } from "../../src/lib/case-system/forms/formMap";
import { FORM_7A } from "../../src/lib/case-system/forms/maps/form7A";
import { FORM_9A } from "../../src/lib/case-system/forms/maps/form9A";

let failed = 0;
const check = (name: string, run: () => void) => {
  try { run(); console.log(`PASS  ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n").slice(0, 12).join("\n      ")}`); }
};
const tokens = (text: string): string[] => text.toLowerCase().replace(/[“”"«»()]/g, " ").split(/\s+/).map((word) => word.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean);
/** The approved frames' own words (claimReasons.ts): the claim and interest sentences, and "the defendant". */
const FRAME_WORDS = new Set(tokens("I We claim also interest under the Courts of Justice Act and my our costs the defendant worked out as follows less amount claimed"));

/** The words of the paragraphs after the first that are not the person's, the frame's, a year or an amount. */
function addedWords(story: string, paragraphs: readonly string[]): string[] {
  const own = new Set(tokens(story));
  return [...new Set(paragraphs.slice(1).flatMap((paragraph) => tokens(paragraph)).filter((word) => !own.has(word) && !FRAME_WORDS.has(word) && !/^(?:19|20)\d{2}$/.test(word) && !/^\$?[\d,]+(?:\.\d{2})?$/.test(word.replace(/\.00$/, ""))))];
}

const stories = savedStories();
const bringing = [] as { id: string; story: string; ctx: ReturnType<typeof formContextOf>; built: ReturnType<typeof buildSavedCase> }[];
const defending = [] as { id: string; ctx: ReturnType<typeof formContextOf>; built: ReturnType<typeof buildSavedCase> }[];
for (const story of stories) {
  const reading = story.readings[0];
  if (!reading) continue;
  const built = buildSavedCase(story, reading);
  const ctx = formContextOf(built.checkpoint, built.master);
  if (knownSideOf(ctx.file) === "bringing") bringing.push({ id: story.id, story: story.story, ctx, built });
  else defending.push({ id: story.id, ctx, built });
}

check(`0. the set: the stories bringing a claim are read (${bringing.map((each) => each.id).join(", ")}) and those defending (${defending.map((each) => each.id).join(", ")})`, () => {
  assert.ok(bringing.length >= 6, `only ${bringing.length} stories bringing a claim`);
  assert.ok(defending.length >= 1, "no story defending a claim");
});

for (const { id, story, ctx } of bringing) {
  const text = claimReasonsOf(ctx);
  const lines = text.split("\n");
  const paragraphs = claimParagraphsOf(ctx);

  check(`1. ${id}: numbered 1 to ${lines.length}, one a line; paragraph 1 names the parties; the last states the record's amount, once`, () => {
    lines.forEach((line, index) => assert.ok(line.startsWith(`${index + 1}. `), `line ${index + 1} is not numbered ${index + 1}: ${line.slice(0, 60)}`));
    assert.equal(lines.length, paragraphs.length);
    for (const party of ctx.defendants) if (partyName(party)) assert.ok(paragraphs[0].includes(partyName(party)), `paragraph 1 does not name ${partyName(party)}: ${paragraphs[0]}`);
    assert.ok(ctx.amount !== null, "the record holds no amount");
    // The last paragraph opens with the claim (the owner, 27 Dec 2026, night, item 1: live L-1's ended "I want my $4,500 deposit
    // back, plus interest." with no "I claim"): "I claim $X." or "I claim $X, worked out as follows: ... Amount claimed: $X.".
    // The amount is written again only in the person's own sentence, moved there because it asks for more than the amount
    // (claimReasons.ts amountParagraph), never as their sentence restating the calculation's parts (T5, 24 Dec 2026, item 1).
    const last = paragraphs.at(-1) ?? "";
    const amount = formatAmountForForm(String(ctx.amount));
    const head = new RegExp(`^(?:I|We) claim ${amount.replace(/[$.]/g, "\\$&")}(?:\\.|, worked out as follows: .*? Amount claimed: ${amount.replace(/[$.]/g, "\\$&")}\\.)`);
    assert.match(last, head, `the last paragraph does not open with the claim: ${last}`);
    const after = last.replace(head, "");
    const again = dollarFiguresIn(after).filter((figure) => Math.round(figure.value * 100) === Math.round((ctx.amount as number) * 100)).length;
    assert.ok(again <= 1, `the amount is written ${again} more times after the claim: ${last}`);
    if (again) assert.ok(storySentences(ctx.reasons).some((sentence) => after.includes(sentence.trim().replace(/[.!?]+$/, ""))), `the amount after the claim is not in the person's own sentence: ${after}`);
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
    // The person's sentence asking for the amount and its parts, whose every figure the code's calculation lines carry (T5's "I
    // want $8,895: $1,460 for ..."): the calculation says it, once (24 Dec 2026, item 1).
    const last = paragraphs.at(-1) ?? "";
    const calculated = (sentence: string) => /worked out as follows/.test(last) && /\b(?:I|we) want\b/i.test(sentence) && dollarFiguresIn(sentence).every((figure) => last.includes(figure.text) || last.includes(formatAmountForForm(String(figure.value))));
    // The owner, 27 Dec 2026, night, decision 1: the person's sentence asking for the amount, the interest or the costs is left
    // out once the claim writes every amount in it and Form 7A's interest box carries the interest (its printed words claim the
    // costs); one asking for other relief ("the return of ...") is never left out.
    const interestBoxed = ["interestUnder", "interestFrom"].some((id) => Boolean((ctx.file.answers as Record<string, string | undefined> | undefined)?.[id]?.trim()) || Boolean(ctx.pendingAnswers?.includes(id)));
    const onlyRepeats = (sentence: string) => /\b(?:I|we)\b[^.]*\b(?:want|claim)/i.test(sentence) && !/\b(?:return|give (?:me |us )?back|possession)\b/i.test(sentence) && dollarFiguresIn(sentence).every((figure) => last.includes(figure.text) || last.includes(formatAmountForForm(String(figure.value)))) && (interestBoxed || !/\binterest\b/i.test(sentence));
    assert.deepEqual(missing.filter((sentence) => tellsSomething(sentence) && !onlyTheAmount(sentence) && !calculated(sentence) && !onlyRepeats(sentence)), [], "sentences about what happened are missing");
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

// Paid run 51605406798 (24 Dec 2026): with the parties not yet confirmed, F-1's "Brandon's phone is ... and his email is
// ...", T5's witness's "address is ... and her phone is ..." and F-3's "Im over 18 and dont have a lawyer" were printed as
// reasons. Every story, its confirmed parties or not: no phone number, email or postal code in any paragraph.
check("4b. no story's reasons print a phone number, an email or a postal code (they go in the party boxes)", () => {
  const leaks = bringing.flatMap(({ id, ctx }) => claimParagraphsOf(ctx).flatMap((paragraph) => contactValuesIn(paragraph).filter((each) => each.kind !== "street address").map((each) => `${id}: ${each.kind} ${each.value}`)));
  assert.deepEqual(leaks, [], "contact details printed as reasons");
});

// The owner, 27 Dec 2026, night, decision 1: "drop it from the reasons. The reasons end 'I claim $4,500.00.' and Form 7A's own
// pre-judgment interest box is ticked ... Keep the person's sentence only when it asks for other relief". Change e's sentence is
// gone; a sentence that only asks for the amount, the interest or the costs is left out while the box carries the interest, and
// kept while it does not (L-1, whose "plus interest" names no Act, rate or day), so the claim to interest is never lost.
check("5. the interest is in Form 7A's box, not the reasons: no change e sentence, and an interest-only sentence left out while the box carries it", () => {
  const changeE = bringing.filter(({ ctx }) => /also claim interest under the Courts of Justice Act/.test(claimReasonsOf(ctx))).map(({ id }) => id);
  assert.deepEqual(changeE, [], "change e's sentence is still printed");
  const t4 = byId.get("T4");
  assert.ok(t4, "T4 is not in the set");
  const last = claimParagraphsOf(t4.ctx).at(-1) ?? "";
  assert.ok(!/\binterest\b/i.test(last), `T4's box holds the interest, yet its reasons still ask for it: ${last}`);
  // T4's parts ("$6,900 to rebuild the fence and $250 for the removal") are never dropped: in the person's sentence, or, once
  // the parts are read (amounts.ts amountBreakdownOf, memory fix 2 of 29 Dec 2026), as the calculation's lines.
  assert.ok(/6,900(?:\.00)?\b/.test(last) && /rebuild the fence/i.test(last) && /\$250(?:\.00)?\b/.test(last) && /removal/i.test(last), `T4's parts were dropped: ${last}`);
  // L-1's "plus interest" names no Act, rate or day: the Courts of Justice Act from October 1, 2026 was suggested (5c) and,
  // confirmed, fills the box, so the reasons end with the claim (the owner, 27 Dec 2026, late night, decision 1).
  const l1 = byId.get("L-1");
  assert.ok(l1, "L-1 is not in the set");
  assert.equal(claimParagraphsOf(l1.ctx).at(-1), "I claim $4,500.00.", "L-1's confirmed box carries the interest, so its reasons must end with the claim");
  // While the box carries no interest, the sentence asking for it stays, so the claim to interest is never lost.
  const blank = { ...l1.ctx, file: { ...l1.ctx.file, answers: Object.fromEntries(Object.entries(l1.ctx.file.answers ?? {}).filter(([id]) => !/^interest/.test(id))) } };
  assert.equal(claimParagraphsOf(blank).at(-1), "I claim $4,500.00. I want my $4,500 deposit back, plus interest.", "with no interest in the box, L-1's interest sentence must stay");
});

// The owner, 27 Dec 2026, late night, decision 1: "When the person asks for interest and names no agreed rate, suggest ticking
// 'the Courts of Justice Act' ... with the start date = the date the cause of action arose (CJA s. 128(1)), the same day the
// limitation counts from; both 'from your story, not yet confirmed', editable, with the source shown. After confirmation, drop
// the person's repeated sentence". The one owner: flow/interestSuggestion.ts, held by page 1 (flow/storyAnswers.ts).
const unconfirmed = new Map(stories.flatMap((story) => {
  const reading = story.readings[0];
  if (!reading) return [];
  const built = buildSavedCase(story, reading, { confirm: false });
  const builder = ((built.checkpoint as { sections?: Record<string, unknown> }).sections?.builder ?? {}) as { initialAnswers?: Record<string, string>; storyHeld?: Record<string, { value?: string; suggested?: boolean; workedOut?: boolean }> };
  return [[story.id, { built, answers: builder.initialAnswers ?? {}, marks: builder.storyHeld ?? {} }] as const];
}));

check("5c. interest is suggested exactly where the person asks for it and the story names no Act and no rate: the Courts of Justice Act, from the day the two years count from, marked as a suggestion, for the person bringing the claim only", () => {
  const suggested: string[] = [];
  for (const [id, { built, answers, marks }] of unconfirmed) {
    const file = formContextOf(built.checkpoint, built.master).file;
    const read = storyReadOf(built.shown) as Partial<Record<string, unknown>>;
    const story = (built.shown.storyText || built.shown.savedStory || "").trim();
    const expected = knownSideOf(file) === "bringing" && /\binterest\b/i.test(story) && !read.interestUnder && !read.interestRate;
    const isSuggested = marks.interestUnder?.suggested === true;
    assert.equal(isSuggested, expected, `${id}: suggested ${isSuggested}, expected ${expected} (says interest: ${/\binterest\b/i.test(story)}; read under: ${JSON.stringify(read.interestUnder ?? null)}; rate: ${JSON.stringify(read.interestRate ?? null)})`);
    if (!isSuggested) {
      assert.ok(!Object.values(marks).some((mark) => mark?.suggested), `${id}: a suggestion mark on a story that gets none`);
      continue;
    }
    suggested.push(id);
    assert.equal(answers.interestUnder, "Courts of Justice Act", `${id}: suggested under ${answers.interestUnder}`);
    // The day the two years count from: the held "when it happened".
    const day = answers["sc-orient-when-happened"];
    assert.ok(day && answers.interestFrom === day, `${id}: interest from ${answers.interestFrom}, two years counted from ${day}`);
    assert.ok(marks.interestFrom?.suggested && marks.interestFrom.workedOut, `${id}: the day is not marked a worked-out suggestion`);
  }
  // The set: L-1's "plus interest" names no Act, rate or day; F-1 (5% by agreement), S1, S2, S4, T4 and T5 (the Act) do.
  assert.ok(suggested.includes("L-1"), `L-1 got no suggestion (suggested: ${suggested.join(", ")})`);
  const l1 = unconfirmed.get("L-1")!;
  assert.equal(l1.answers.interestFrom, "2026-10-01", "L-1's interest must run from October 1, 2026 (the owner's expected result)");
});

check("5d. the suggestion fills Form 7A only once confirmed: unconfirmed, its boxes wait and the person's sentence stays; confirmed, the Act is ticked from October 1, 2026 (L-1)", () => {
  const before = formContextOf(unconfirmed.get("L-1")!.built.checkpoint, unconfirmed.get("L-1")!.built.master);
  const boxesBefore = pdfValues(fillForm(FORM_7A, before));
  assert.ok(!boxesBefore["the Courts of Justice Act"] && !boxesBefore["Start date for accruing prejudgement interest"], `unconfirmed, a box was filled: ${JSON.stringify({ cja: boxesBefore["the Courts of Justice Act"], from: boxesBefore["Start date for accruing prejudgement interest"] })}`);
  const l1 = byId.get("L-1")!;
  const boxes = pdfValues(fillForm(FORM_7A, l1.ctx));
  assert.equal(boxes["the Courts of Justice Act"], true, "confirmed, the Courts of Justice Act box is not ticked");
  assert.equal(boxes["Start date for accruing prejudgement interest"], "October 1, 2026", "confirmed, the start date is not October 1, 2026");
  assert.ok(!boxes["an agreement at the rate of"] && !boxes.Percentage, "the agreement box or a rate is filled");
});

check("5e. NEGATIVE CONTROLS: no suggestion for the person being sued, an interest-free loan, a conflict of interest, or a story that names a rate", () => {
  // L-1 as page 1 first reads it: no interest answer held yet (the held suggestion taken off), so the owner decides afresh.
  const shown = unconfirmed.get("L-1")!.built.shown;
  const l1 = { ...shown, answers: Object.fromEntries(Object.entries(shown.answers ?? {}).filter(([id]) => !/^interest/.test(id))) } as typeof shown;
  // The story's sentence, read only through the owner (its reader is private: test:one-decider).
  const asks = (story: string) => interestSuggestionOf({ ...l1, storyText: story, savedStory: story } as typeof l1, "2026-10-01")?.quote ?? null;
  assert.equal(asks("He lent me $2,000 as an interest-free loan. I want it back."), null);
  assert.equal(asks("There was a conflict of interest. I want my $500 back."), null);
  assert.equal(asks("I want my $4,500 deposit back, plus interest."), "I want my $4,500 deposit back, plus interest.");
  assert.ok(asks("We are claiming $900 and interest."));
  assert.equal(interestSuggestionOf(l1, "2026-10-01")?.from, "2026-10-01", "the positive control: L-1 as first read is suggested interest from October 1, 2026");
  const sued = { ...l1, side: { state: "answered", value: "responding", confirmed: true } } as typeof l1;
  assert.equal(interestSuggestionOf(sued, "2026-10-01"), null, "a person being sued was suggested interest");
  const agreed = { ...l1, answers: { ...(l1.answers ?? {}), interestRate: "5%" } } as typeof l1;
  assert.equal(interestSuggestionOf(agreed, "2026-10-01"), null, "a rate already given, yet the Act was suggested");
  assert.equal(interestSuggestionOf(l1, "October 2026")?.from ?? null, null, "a day that is not a full day was suggested");
});

check("5f. page 2 draws the suggested interest day's source even when it shares \"When it happened\"'s line (live L-1, 28 Dec 2026, TL-1-09)", () => {
  const story = { quote: "He promised to start on October 1, 2026. He never showed up." };
  const shared = [{ fact: "whenHappened", pending: story }, { fact: "interestFrom", pending: { ...story, suggested: true as const } }];
  assert.equal(suggestedMemberOf(shared)?.fact, "interestFrom", "the shared line's suggested member is not the interest day");
  assert.equal(suggestedMemberOf([{ fact: "interestUnder", pending: { quote: "plus interest", suggested: true as const } }])?.fact, "interestUnder");
  // NEGATIVE CONTROL: a line of story values only has no suggestion, so no source is drawn under it.
  assert.equal(suggestedMemberOf([{ fact: "whenHappened", pending: story }, { fact: "amount", pending: null }]), null);
  const page = fs.readFileSync("app/builder/_flow/CaseTogether.tsx", "utf8");
  assert.ok(page.includes("const suggested = suggestedMemberOf(group);") && !page.includes("mark?.suggested ? suggestedSourceOf"), "page 2 does not read the line's source through suggestedMemberOf");
});

check("5b. a sentence asking for other relief stays after the claim (negative control: the return of property)", () => {
  const t4 = byId.get("T4");
  assert.ok(t4, "T4 is not in the set");
  const reasons = `${t4.ctx.reasons} I want my $7,150 back, plus interest, and the return of my gate latch.`;
  const last = claimParagraphsOf({ ...t4.ctx, reasons }).at(-1) ?? "";
  assert.ok(last.includes("the return of my gate latch"), `the other relief was dropped: ${last}`);
});

check(`6. the person being sued: numbered paragraphs from the record, never "I claim", no contact details, "over 18", lawyer status or court step (${defending.map((each) => each.id).join(", ")})`, () => {
  for (const { id, ctx } of defending) {
    const text = claimReasonsOf(ctx);
    const paragraphs = text.split("\n");
    assert.ok(paragraphs.length > 1 && paragraphs.every((paragraph, at) => paragraph.startsWith(`${at + 1}. `)), `${id}: not numbered paragraphs: ${text}`);
    assert.ok(!/\bI claim\b/.test(text), `${id}: "I claim" in a defence: ${text}`);
    assert.ok(!/\d{3}[-. ]\d{3}[-. ]\d{4}|@|[A-Z]\d[A-Z] ?\d[A-Z]\d/.test(text), `${id}: a phone, an email or a postal code: ${text}`);
    assert.ok(!/over 18|lawyer/i.test(text), `${id}: "over 18" or lawyer status: ${text}`);
    assert.ok(!/\bwas handed\b|\bI was served\b|\bI filed\b/i.test(text), `${id}: a court step: ${text}`);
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

// ---- A1b: the drafted reasons (forms/reasonsDraft.ts checks what the AI returns; claimReasons.ts prints a chosen draft) ----

/** The case's confirmed events, as the route reads them (confirmedEventsOf over the rows POST /api/cases/events stores). */
const eventsOf = (built: ReturnType<typeof buildSavedCase>): ConfirmedEvent[] =>
  confirmedEventsOf(built.events.map((body, index) => ({
    id: `e${index}`, case_id: "c", event_type: String(body.eventType), court_path: "small-claims", title: String(body.title), description: null,
    occurred_at_raw: (body.occurredAtRaw as string) ?? null, occurred_at_normalized: (body.occurredAtNormalized as string) ?? null, date_certainty: "exact",
    scheduled_for_raw: null, scheduled_for_normalized: null, scheduled_for_certainty: "unknown", source: "confirmed-from-narrative",
    narrative_basis: (body.narrativeBasis as string) ?? null, related_document_id: null, supersedes_event_id: null, retracted_at: null, created_at: "2026-12-23T00:00:00Z",
  })));
const inputOf = (each: { ctx: ReturnType<typeof formContextOf>; built: ReturnType<typeof buildSavedCase> }, form: "7A" | "9A"): DraftInput => {
  // As the route gives it (forms/reasonsDraftCase.ts): Form 9A carries the code's sentence of what is claimed against them.
  const claimed = form === "9A" ? claimedAgainstOf(each.ctx) : null;
  return { form, reasons: each.ctx.reasons, amount: form === "9A" ? draftAmountOf(each.ctx, "9A") : each.ctx.amount, events: eventsOf(each.built), claimed: claimed ? { sentence: claimed.paragraph, amount: claimed.amount, said: claimed.said } : null };
};

/** A draft of T3 as the frames ask for it, written only from T3's own words (what a good model answer looks like). */
const T3_DRAFT = {
  paragraphs: [
    { text: "On March 3, 2026, the defendant and I signed a contract to finish my basement in Ottawa, for $32,000 including HST. The work was to be finished by May 29.", quotes: ["We signed a contract on March 3 for $32,000 including HST."] },
    { text: "I paid the defendant $10,000 on March 3 and $12,000 on April 14, a total of $22,000.", quotes: ["I paid a $10,000 deposit that day and $12,000 more on April 14"] },
    { text: "Around May 19, 2026, the defendant stopped showing up. On June 12, 2026, the crew took all their tools and the leftover flooring and left. My neighbour saw the crew loading the tools on June 12, 2026. On June 18, 2026, the defendant emailed that they won't come back unless I pay the last $10,000.", quotes: ["Around May 19 they stopped showing up."] },
    { text: "The work was not finished: the shower was never installed, there's no flooring or paint, and the electrical isn't connected to the panel and was never inspected. Some of the work done has problems: the drywall seams are cracking.", quotes: ["The shower was never installed"] },
    { text: "On July 2, 2026, I sent the defendant a demand letter by registered mail, delivered on July 6, 2026. The defendant did not reply.", quotes: ["I sent a demand letter by registered mail on July 2"] },
    { text: "On July 22, 2026, Ridgeback Contracting inspected and estimated $19,700 to finish and fix everything.", quotes: ["Another contractor, Ridgeback Contracting, inspected on July 22 and estimated $19,700 to finish and fix everything."] },
  ],
  calculation: [
    { label: "Cost to finish and fix everything (Ridgeback Contracting estimate, July 22, 2026)", amount: 19700, less: false, quote: "estimated $19,700 to finish and fix everything" },
    { label: "the amount I didn't pay", amount: 10000, less: true, quote: "beyond the $10,000 I didn't pay" },
  ],
};
/**
 * A draft of M-1 as the model words it (item E, 29 Dec 2026): the frames' words and M-1's own, except two sentences worded
 * with a word M-1 never wrote ("discovered" for "unpacked and found", "said" for "emailed back to say"), each carrying a day
 * nothing else kept. Live M-1 drafts were refused every time this way.
 */
const M1_DRAFT = {
  paragraphs: [
    { text: "On August 20, 2026, the defendant gave me a written estimate, number E-4471, of $1,850.00 including HST to move me to my new home. We both signed it." },
    { text: "The move was on September 12, 2026. That day the defendant charged me $2,490.00 on invoice 9182, which is $640.00 more than the estimate. I paid by credit card under protest." },
    { text: "On September 13, 2026, I discovered my 55-inch TV screen cracked and my dresser with a broken leg and a long scratch across the top. I took photos." },
    { text: "On September 14, 2026, I emailed the defendant about the damage and the overcharge. On September 21, 2026, the defendant replied that the extra hours were because of the stairs and offered $150 to settle everything. On September 22, 2026, I said no." },
    { text: "On September 25, 2026, TEST Glebe Furniture Repair quoted $420.00 to repair the dresser. On October 2, 2026, I bought the same model TV for $899.99." },
    { text: "On November 2, 2026, I sent the defendant a demand letter by registered mail asking for $1,959.99 within 15 days. It was delivered on November 4, 2026. The defendant did not reply." },
  ],
  calculation: [
    { label: "The overcharge", amount: 640, quote: "$640.00 for the overcharge" },
    { label: "The dresser", amount: 420, quote: "$420.00 for the dresser" },
    { label: "The TV", amount: 899.99, quote: "$899.99 for the TV" },
  ],
};
const t3 = byId.get("T3");

check("9. A1b: a draft written only from T3's words keeps every paragraph, gives each day its year from the confirmed events, and keeps the calculation", () => {
  assert.ok(t3, "T3 is not in the set");
  const checked = checkedReasonsDraft(T3_DRAFT, inputOf(t3, "7A"));
  assert.deepEqual(checked.dropped, [], `dropped: ${JSON.stringify(checked.dropped)}`);
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}`);
  assert.equal(checked.draft.paragraphs.length, 6);
  assert.match(checked.draft.paragraphs[0], /The work was to be finished by May 29, 2026\./, "the year was not added from the confirmed event");
  assert.match(checked.draft.paragraphs[1], /\$10,000 on March 3, 2026 and \$12,000 on April 14, 2026, a total of \$22,000\./);
  assert.equal(checked.draft.calculation.length, 2);
});

check("10. A1b: a sentence with a word, a day, an amount or a number the record does not give, a word of law or a filing line is dropped, and the rest kept", () => {
  assert.ok(t3, "T3 is not in the set");
  const extra = [
    ["The defendant breached the contract.", "law"],
    ["The defendant was careless with my home.", "word: careless"],
    ["On June 30, 2026, the crew came back.", "date: 2026-06-30"],
    ["I paid the defendant $5,000 on April 14.", "amount: 5000"],
    ["The crew took 37 of their tools.", "number: 37"],
    ["I want to file in Ottawa.", "court step"],
  ] as const;
  const draft = { ...T3_DRAFT, paragraphs: [...T3_DRAFT.paragraphs, { text: extra.map(([sentence]) => sentence).join(" "), quotes: [] }] };
  const checked = checkedReasonsDraft(draft, inputOf(t3, "7A"));
  assert.deepEqual(checked.dropped.map((each) => each.why), extra.map(([, why]) => why));
  assert.ok(checked.draft && checked.draft.paragraphs.length === 6, "the good paragraphs were not kept");
});

check("11. A1b, nothing lost (item E, option A, 29 Dec 2026): a day or an amount the draft lost comes back in the person's own sentence, cleaned as the reasons are (no email, phone or postal code; a capital and a full stop), in date order; refused only when that sentence cannot be printed (a word of law), or nothing is kept", () => {
  assert.ok(t3, "T3 is not in the set");
  const lost = { ...T3_DRAFT, paragraphs: T3_DRAFT.paragraphs.filter((_, index) => index !== 4) };
  const input = inputOf(t3, "7A");
  const checked = checkedReasonsDraft(lost, input);
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}`);
  const own = storySentences(input.reasons).find((sentence) => /July 2\b/.test(sentence));
  assert.ok(own, "T3's own July 2 sentence is not in its reasons");
  const printed = checked.draft.paragraphs.flatMap((paragraph) => storySentences(paragraph));
  const back = printed.find((sentence) => /July 2, 2026/.test(sentence));
  // In their words: every word of it is one of their sentence's (the year of a day aside).
  const theirs = new Set(own.toLowerCase().match(/[a-z0-9$,']+/g) ?? []);
  const added = (back?.toLowerCase().match(/[a-z0-9$,']+/g) ?? []).filter((word) => !theirs.has(word) && !theirs.has(word.replace(/,$/, "")) && !/^2026,?$/.test(word));
  assert.ok(back && !added.length, `T3's July 2 sentence did not come back in their words: ${back} (added: ${added.join(", ")})`);
  // In date order: after the June 18 paragraph, before July 22's estimate.
  const at = (pattern: RegExp) => printed.findIndex((sentence) => pattern.test(sentence));
  assert.ok(at(/June 18, 2026/) < at(/July 2, 2026/) && at(/July 2, 2026/) < at(/July 22, 2026/), `not in date order:\n${checked.draft.paragraphs.join("\n")}`);
  // Cleaned as the reasons are: an email and a phone number written in the person's sentence are not put back.
  const withContact = { ...input, reasons: input.reasons.replace(own, `${own.replace(/[.!?]\s*$/, "")} to office@ridgeback-test.example, phone 613-555-0199.`) };
  const cleaned = checkedReasonsDraft(lost, withContact);
  assert.ok(cleaned.draft, `refused with a contact detail in the sentence; missing: ${cleaned.missing.join(", ")}`);
  const text = cleaned.draft.paragraphs.join(" ");
  assert.ok(/July 2, 2026/.test(text) && !/@|613-555-0199/.test(text), `the contact detail came back: ${text}`);
  // NEGATIVE CONTROLS: the person's own sentence with a word of law is never printed, so that day stays missing and the draft
  // is refused; a draft that keeps nothing is refused.
  const withLaw = { ...input, reasons: input.reasons.replace(own, `${own.replace(/[.!?]\s*$/, "")} because they breached the contract.`) };
  const refused = checkedReasonsDraft(lost, withLaw);
  assert.equal(refused.draft, null, "a sentence with a word of law came back");
  assert.ok(refused.missing.includes("07-02"), `missing: ${refused.missing.join(", ")}`);
  assert.equal(checkedReasonsDraft({ paragraphs: [{ text: "The defendant breached the contract." }] }, input).draft, null);
});

check("11c. item E on M-1 (live M-1, 29 Dec 2026: every draft refused): the model's \"I discovered\" and \"I said no\" are dropped, M-1's own September 13 and September 22 sentences come back in date order, and the Form 7A drafted reasons end \"I claim $1,959.99, worked out as follows:\" with the three parts", () => {
  const m1 = byId.get("M-1");
  assert.ok(m1, "M-1 is not in the set");
  const input = inputOf(m1, "7A");
  const checked = checkedReasonsDraft(M1_DRAFT, input);
  assert.deepEqual(checked.dropped.map((each) => each.why), ["word: discovered", "word: said"]);
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}`);
  const printed = checked.draft.paragraphs.flatMap((paragraph) => storySentences(paragraph));
  assert.ok(printed.includes("On September 13, 2026, I unpacked and found my 55-inch TV screen cracked and my dresser with a broken leg and a long scratch across the top."), printed.join("\n"));
  assert.ok(printed.includes("On September 22, 2026, I emailed back to say no."), printed.join("\n"));
  // Every day in order, and "That day" right after the move it follows.
  const days = printed.flatMap((sentence) => (sentence.match(/(?:August|September|October|November) \d{1,2}, 2026/g) ?? []).map((day) => findDates(day)[0]?.iso ?? ""));
  assert.deepEqual(days, [...days].sort(), `not in date order:\n${checked.draft.paragraphs.join("\n")}`);
  assert.ok(printed.findIndex((sentence) => /^The move was/.test(sentence)) === printed.findIndex((sentence) => /^That day/.test(sentence)) - 1, `"That day" is not right after the move:\n${checked.draft.paragraphs.join("\n")}`);
  const chosen = { ...m1.ctx, file: { ...m1.ctx.file, reasonsDraft: { form: "7A" as const, reasonsKey: reasonsKeyOf(m1.ctx.reasons), amount: m1.ctx.amount, paragraphs: checked.draft.paragraphs, calculation: checked.draft.calculation, documents: "", draftedAt: "2026-12-29T00:00:00Z" } } };
  const reasons = claimReasonsOf(chosen);
  const last = reasons.split("\n").at(-1) ?? "";
  assert.match(last, /^\d+\. I claim \$1,959\.99, worked out as follows: .*\$640\.00\. .*\$420\.00\. .*\$899\.99\. Amount claimed: \$1,959\.99\.$/, reasons);
  assert.ok(!/@|K1[GS] ?\d[A-Z]\d|613-555/.test(reasons), `a contact detail is printed: ${reasons}`);
  // With no calculation lines from the model, the code's own: the same three parts.
  const codeLines = claimReasonsOf({ ...chosen, file: { ...chosen.file, reasonsDraft: { ...chosen.file.reasonsDraft, calculation: [] } } }).split("\n").at(-1) ?? "";
  assert.match(codeLines, /I claim \$1,959\.99, worked out as follows: Overcharge: \$640\.00\. Dresser: \$420\.00\. TV: \$899\.99\. Amount claimed: \$1,959\.99\.$/);
});

check("11b. A1b: the approved frames' own words are accepted (frame 1's \"the defendant and I agreed\"): L-1's agreement sentence, as the model wrote it on every live run, is kept and its draft is not refused; \"signed a contract\" still needs the person's words", () => {
  const l1 = byId.get("L-1");
  assert.ok(l1, "L-1 is not in the set");
  // The sentence the model wrote on L-1, twice, from the 7A frame 1 (28 Dec 2026; seven refusals on production for it).
  const agreement = "On September 3, 2026, the defendant and I agreed to redo my bathroom for $11,000.";
  const rest = [
    "I paid the defendant a $4,500 deposit by e-transfer on September 5, 2026.",
    "The defendant promised to start on October 1, 2026. The defendant never showed up.",
    "I texted the defendant on October 2, 2026, October 8, 2026 and October 15, 2026. On October 8, 2026, the defendant replied \"next week for sure\".",
    "On November 10, 2026, I emailed the defendant a letter asking for my $4,500 back within 14 days. The defendant did not reply.",
  ];
  const checked = checkedReasonsDraft({ paragraphs: [agreement, ...rest].map((text) => ({ text })) }, inputOf(l1, "7A"));
  assert.ok(!checked.dropped.some((drop) => /agreed/.test(drop.sentence)), `the frame's agreement sentence was dropped: ${JSON.stringify(checked.dropped)}`);
  assert.deepEqual(checked.missing, [], `missing: ${JSON.stringify(checked.missing)}`);
  assert.ok(checked.draft, "L-1's draft in the frames' words was refused");
  // Every word the approved 7A frames themselves supply (outside their {placeholders}) is one the checker accepts.
  const frames = (REASONS_DRAFT_SYSTEM_PROMPT_7A.match(/"(?:On|I paid|The work|I sent|On \{date\}, I sent|The defendant|On \{date\}, the defendant|Some of)[^"]*"/g) ?? []).map((frame) => frame.slice(1, -1));
  assert.ok(frames.length >= 5, `the 7A frames were not found in the prompt (${frames.length})`);
  const fixed = frames.map((frame) => { let out = frame; while (/\{[^{}]*\}/.test(out)) out = out.replace(/\{[^{}]*\}/g, " "); return out.replace(/\s+/g, " ").trim(); });
  for (const words of fixed) {
    const sentence = `${words.replace(/[.:,]+$/, "")}.`;
    const refused: { sentence: string; why: string }[] = checkedReasonsDraft({ paragraphs: [{ text: sentence }] }, inputOf(l1, "7A")).dropped.filter((drop) => drop.why.startsWith("word"));
    assert.deepEqual(refused, [], `a frame's own word is refused in "${sentence}": ${JSON.stringify(refused)}`);
  }
  // NEGATIVE CONTROL: the frame's other choice adds a fact, so it is the person's words only (L-1 wrote "signed a written quote").
  const signed = checkedReasonsDraft({ paragraphs: [{ text: "On September 3, 2026, the defendant and I signed a contract to redo my bathroom for $11,000." }] }, inputOf(l1, "7A"));
  assert.ok(signed.dropped.some((drop) => drop.why === "word: contract"), `"signed a contract" was kept for a person who never wrote "contract": ${JSON.stringify(signed.dropped)}`);
});

check("12. A1b: calculation lines that do not add up to the amount claimed, or whose amount is not in the quoted words, are not used", () => {
  assert.ok(t3, "T3 is not in the set");
  const wrongSum = checkedReasonsDraft({ ...T3_DRAFT, calculation: [T3_DRAFT.calculation[0], { ...T3_DRAFT.calculation[1], amount: 9000, quote: "beyond the $10,000 I didn't pay" }] }, inputOf(t3, "7A"));
  assert.ok(wrongSum.draft, "the paragraphs were refused");
  assert.deepEqual(wrongSum.draft.calculation, []);
  const noAdd = checkedReasonsDraft({ ...T3_DRAFT, calculation: [T3_DRAFT.calculation[0], { label: "the amount I didn't pay", amount: 10000, less: true, quote: "Around May 19 they stopped showing up." }] }, inputOf(t3, "7A"));
  assert.deepEqual(noAdd.draft?.calculation, []);
});

/** T3's case with this draft chosen, as the facts route saves it (flowWithReasonsDraft) and every form reads it. */
function withChosen(each: { built: ReturnType<typeof buildSavedCase> }, draft: ReasonsDraft | null) {
  const checkpoint = { ...each.built.checkpoint, sections: { ...each.built.checkpoint.sections, flow: flowWithReasonsDraft(each.built.checkpoint.sections.flow, draft) } };
  return formContextOf(checkpoint as typeof each.built.checkpoint, each.built.master);
}
const chosenT3 = (): ReasonsDraft | null => {
  if (!t3) return null;
  const checked = checkedReasonsDraft(T3_DRAFT, inputOf(t3, "7A"));
  return checked.draft ? { form: "7A", reasonsKey: reasonsKeyOf(t3.ctx.reasons), amount: t3.ctx.amount, ...checked.draft, documents: "The documents I rely on are attached: Exhibit 1: Contract (March 3, 2026); Exhibit 2: Estimate (July 22, 2026).", draftedAt: "2026-12-23T00:00:00Z" } : null;
};

check("13. A1b: T3 with the draft chosen prints the parties, the draft, the code's calculation with the person's own words for the amount, then the documents", () => {
  assert.ok(t3, "T3 is not in the set");
  const draft = chosenT3();
  assert.ok(draft, "no draft");
  const ctx = withChosen(t3, draft);
  const paragraphs = claimParagraphsOf(ctx);
  assert.equal(paragraphs[0], "The defendant is Brightline Renovations.");
  assert.deepEqual(paragraphs.slice(1, 7), draft.paragraphs);
  // T3's own sentence ("... beyond the $10,000 I didn't pay, which is $9,700, plus interest and my court costs.") only repeats
  // the calculation's figures and asks for the interest, which its confirmed box now carries (the Courts of Justice Act from
  // May 29, 2026, suggested: 5c), so it is left out (the owner, 27 Dec 2026, late night, decision 1).
  assert.equal(paragraphs[7], "I claim $9,700.00, worked out as follows: Cost to finish and fix everything (Ridgeback Contracting estimate, July 22, 2026): $19,700.00. Less the amount I didn't pay: $10,000.00. Amount claimed: $9,700.00.");
  assert.equal(paragraphs[8], draft.documents);
  assert.ok(claimReasonsOf(ctx).startsWith("1. The defendant is Brightline Renovations.\n2. On March 3, 2026,"), claimReasonsOf(ctx).slice(0, 120));
  // Nothing added: every sentence of what is printed after paragraph 1, the calculation and the documents aside, passes the checker.
  const again = checkedReasonsDraft({ paragraphs: paragraphs.slice(1, 7).map((text) => ({ text })) }, inputOf(t3, "7A"));
  assert.deepEqual(again.dropped, []);
});

// The owner, 27 Dec 2026, night, item 1: live L-1 (two defendants) printed the drafted paragraphs' "the defendant" and ended with
// "I want my $4,500 deposit back, plus interest." with no "I claim". The draft below is the one production drafted for L-1.
check("13b. A1b: L-1's chosen draft, with two defendants: \"the defendants\" where the person's sentence names both, the one who did it by name where it is one person's act (the owner, 28 Dec 2026, item 1), and it ends with \"I claim $4,500.00.\"", () => {
  const l1 = byId.get("L-1");
  assert.ok(l1, "L-1 is not in the set");
  assert.ok(l1.ctx.defendants.length > 1, `L-1 holds ${l1.ctx.defendants.length} defendant(s)`);
  const paragraphs = [
    "On September 3, 2026, the defendant and I signed a written quote for the defendant to redo my bathroom for $11,000.",
    "On September 5, 2026, I paid the defendant a $4,500 deposit by e-transfer.",
    "The defendant promised to start on October 1, 2026. The defendant never showed up. The defendant's crew never came.",
  ];
  const draft: ReasonsDraft = { form: "7A", reasonsKey: reasonsKeyOf(l1.ctx.reasons), amount: l1.ctx.amount, paragraphs, calculation: [], documents: "", draftedAt: "2026-12-27T00:00:00Z" };
  const printed = claimParagraphsOf(withChosen(l1, draft));
  assert.ok(printed[0].includes("The defendants are"), printed[0]);
  // "On September 3, 2026, I hired TEST Mike Doyle of TEST Brightline Renovations ... We signed a written quote.": the person
  // "of" his company, so his (the owner, 28 Dec 2026, decision (a): "TEST Mike Doyle and I signed a written quote.").
  assert.equal(printed[1], "On September 3, 2026, TEST Mike Doyle and I signed a written quote for TEST Mike Doyle to redo my bathroom for $11,000.");
  // "On September 5, 2026, I paid him ...", "He promised to start ...": one person's act, by name.
  assert.equal(printed[2], "On September 5, 2026, I paid TEST Mike Doyle a $4,500 deposit by e-transfer.");
  assert.equal(printed[3], "TEST Mike Doyle promised to start on October 1, 2026. TEST Mike Doyle never showed up. TEST Mike Doyle's crew never came.");
  assert.ok(!/\bthe defendant\b(?!s)/i.test(printed.slice(1).join(" ")), "a drafted \"the defendant\" is left for two defendants");
  assert.match(printed.at(-1) ?? "", /^I claim \$4,500\.00\./);
});

check("13c. A1b, the live L-1 draft (production, 28 Dec 2026; the owner's item 1): the October 8 reply comes after the October 8 text and before the October 15 text, by code, whether or not the model wrote its day; one person's act is theirs by name (\"TEST Mike Doyle replied\", \"TEST Mike Doyle did not reply\"), never \"the defendants\"", () => {
  const l1 = byId.get("L-1");
  assert.ok(l1, "L-1 is not in the set");
  for (const replyDay of ["On October 8, 2026, the defendant", "The defendant"]) {
    // The live draft as the model wrote it (TL-1-21's PDF before "the defendants"), the reply last in its paragraph.
    const raw = { paragraphs: [
      "On September 3, 2026, the defendant and I agreed to redo my bathroom for $11,000.",
      "I paid the defendant a $4,500 deposit by e-transfer on September 5, 2026.",
      "The defendant promised to start on October 1, 2026. The defendant never showed up.",
      `On October 2, 2026, I texted the defendant. On October 8, 2026, I texted the defendant. On October 15, 2026, I texted the defendant. ${replyDay} replied "next week for sure," and then stopped answering.`,
      "On November 10, 2026, I sent the defendant a demand letter by email, asking for my $4,500 back within 14 days. The defendant did not reply. The defendant never returned any money.",
    ] };
    const checked = checkedReasonsDraft(raw, inputOf(l1, "7A"));
    assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}; dropped: ${JSON.stringify(checked.dropped)}`);
    const text = claimReasonsOf(withChosen(l1, { form: "7A", reasonsKey: reasonsKeyOf(l1.ctx.reasons), amount: l1.ctx.amount, ...checked.draft, documents: "", draftedAt: "" }));
    const at = (words: string) => { const found = text.indexOf(words); assert.ok(found >= 0, `no "${words}" in:\n${text}`); return found; };
    assert.ok(at("October 2, 2026, I texted") < at("October 8, 2026, I texted") && at("October 8, 2026, I texted") < at("replied \"next week for sure,\"") && at("replied \"next week for sure,\"") < at("October 15, 2026, I texted"), `the reply is not between the October 8 and October 15 texts (${replyDay}):\n${text}`);
    assert.match(text, /TEST Mike Doyle replied "next week for sure,"/, text);
    // The agreement too (the owner, 28 Dec 2026, decision (a); live TL-1-21 printed "the defendants and I").
    assert.match(text, /On September 3, 2026, TEST Mike Doyle and I agreed to redo my bathroom/, text);
    assert.match(text, /TEST Mike Doyle did not reply\./, text);
    assert.match(text, /I texted TEST Mike Doyle\./, text);
    assert.doesNotMatch(text, /the defendants (?:replied|did not reply|never|promised)|I (?:texted|paid) the defendants/i, `one person's act printed as both defendants':\n${text}`);
  }
});

check("13d. who did it, NEGATIVE CONTROLS: one defendant stays \"the defendant\"; a sentence naming both, or saying he of two people, stays \"the defendants\"; a drafted sentence telling none of the person's words takes the one before it", () => {
  const l1 = byId.get("L-1");
  assert.ok(l1, "L-1 is not in the set");
  assert.equal(toldSentenceOf("I texted the defendant on October 2, 2026.", l1.ctx.reasons), "I texted him on October 2, October 8 and October 15.");
  assert.equal(toldSentenceOf("The defendant did not reply.", l1.ctx.reasons), null, "a frame sentence was matched to the person's words");
  const draft = (paragraphs: string[]): ReasonsDraft => ({ form: "7A", reasonsKey: reasonsKeyOf(l1.ctx.reasons), amount: l1.ctx.amount, paragraphs, calculation: [], documents: "", draftedAt: "" });
  // Both people: "he" no longer tells which one, so both.
  const people = withChosen(l1, draft(["On September 5, 2026, I paid the defendant a $4,500 deposit by e-transfer."]));
  const bothPeople = { ...people, defendants: people.defendants.map((party) => ({ ...party, kind: "person" as const })) };
  assert.match(claimParagraphsOf(bothPeople)[1], /I paid the defendants a \$4,500 deposit/, "\"him\" of two people was given to one of them");
  // One defendant: "the defendant", never a name put in by this rule.
  const t3 = byId.get("T3");
  assert.ok(t3, "T3 is not in the set");
  const one = chosenT3();
  assert.ok(one, "T3's draft was refused");
  assert.ok(claimParagraphsOf(withChosen(t3, one)).slice(1, -1).join(" ").includes("the defendant"), "one defendant lost \"the defendant\"");
});

// The owner, 28 Dec 2026, decision (a): "the agreement sentence names the one person ... Check every fixture with more than
// one defendant." The saved stories with several on the other side are L-1, S1 and F-1; each drafted sentence below tells
// one of the story's own sentences.
check("13e. every saved story with several on the other side: one person's act by name (a person \"of\" a company, a first name alone, a sentence naming none taking the one before it); \"we\", \"they\" or both named stay \"the defendants\"", () => {
  const several = bringing.filter((each) => each.ctx.defendants.length > 1).map((each) => each.id).sort();
  assert.deepEqual(several, ["F-1", "L-1", "S1"], "the stories with several defendants changed: give each its rows below");
  const printedFor = (id: string, paragraphs: string[]) => {
    const each = byId.get(id);
    assert.ok(each, `${id} is not in the set`);
    const draft: ReasonsDraft = { form: "7A", reasonsKey: reasonsKeyOf(each.ctx.reasons), amount: each.ctx.amount, paragraphs, calculation: [], documents: "", draftedAt: "" };
    return claimParagraphsOf(withChosen(each, draft)).slice(1, 1 + paragraphs.length);
  };
  // L-1: "I hired TEST Mike Doyle of TEST Brightline Renovations ... We signed a written quote."
  assert.deepEqual(printedFor("L-1", ["On September 3, 2026, the defendant and I signed a written quote to redo my bathroom for $11,000."]), ["On September 3, 2026, TEST Mike Doyle and I signed a written quote to redo my bathroom for $11,000."]);
  // S1: "we signed a contract" is the Porters' with the company, never Gary's; "Gary replied ..." is Gary's, by his first name.
  assert.deepEqual(printedFor("S1", [
    "On March 9, 2026, we signed a contract with the defendant to install an inground pool for $42,000.",
    "On June 3, 2026, the defendant replied that the deposit was non-refundable.",
  ]), [
    "On March 9, 2026, we signed a contract with the defendants to install an inground pool for $42,000.",
    "On June 3, 2026, TEST Gary Northwood replied that the deposit was non-refundable.",
  ]);
  // F-1: "Brandon texted me: '...' On ..., I sent them a demand letter" is one sentence saying "them"; "They never replied": both.
  assert.deepEqual(printedFor("F-1", [
    "On September 8, 2026, I sent the defendant a demand letter by registered mail.",
    "The defendant never replied.",
  ]), [
    "On September 8, 2026, I sent the defendants a demand letter by registered mail.",
    "The defendants never replied.",
  ]);
});

check("14. A1b: a chosen draft is read only for the reasons, the amount and the form it was drafted for; otherwise the code's reasons print", () => {
  assert.ok(t3, "T3 is not in the set");
  const draft = chosenT3();
  assert.ok(draft, "no draft");
  const code = claimReasonsOf(t3.ctx);
  assert.equal(claimReasonsOf(withChosen(t3, { ...draft, reasonsKey: reasonsKeyOf(`${t3.ctx.reasons} More.`) })), code, "a draft for other words was used");
  assert.equal(claimReasonsOf(withChosen(t3, { ...draft, amount: 9000 })), code, "a draft for another amount was used");
  assert.equal(claimReasonsOf(withChosen(t3, { ...draft, form: "9A" })), code, "a Form 9A draft was used on Form 7A");
  assert.equal(claimReasonsOf(withChosen(t3, null)), code, "going back to their own words did not");
  assert.equal(heldReasonsDraft(draft, "7A", t3.ctx.reasons, t3.ctx.amount)?.reasonsKey, draft.reasonsKey);
  assert.equal(readReasonsDraft({ form: "7A" }), null, "a draft that is not well formed was read");
});

check("15. A1b: Form 9A with a drafted defence chosen (T2): the parties, \"I do not accept ...\" (their story denies owing any of it: \"Nothing\", site owner, 24 Dec 2026), what happened, no court step, then their own sentence (change g)", () => {
  const t2 = defending.find((each) => each.id === "T2");
  assert.ok(t2, "T2 is not in the set");
  const raw = { paragraphs: [
    { text: "In July, I built the patio at 17 Oakridge Crescent in London. The plaintiff says it cracked by the end of September, and is suing me for $12,000. I told her in writing not to skip the second gravel layer and she emailed me to confirm to skip it anyway." },
    { text: "I was handed a plaintiff's claim in person on November 13, 2026. I filed my defence on December 2." },
  ] };
  const checked = checkedReasonsDraft(raw, inputOf(t2, "9A"));
  assert.deepEqual(checked.dropped.map((each) => each.why), ["court step", "court step"]);
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}`);
  const ctx = withChosen(t2, { form: "9A", reasonsKey: reasonsKeyOf(t2.ctx.reasons), amount: draftAmountOf(t2.ctx, "9A"), ...checked.draft, documents: "", draftedAt: "" });
  const text = claimReasonsOf(ctx);
  // T2's own name is not confirmed in the saved case, so "I am ..., the defendant." is left out (a side with no confirmed name is).
  // Before 24 Dec 2026 T2's answer was their sentence itself, which names no amount, so no "I accept" line printed; the
  // owner's rule of 24 Dec 2026 reads it as "Nothing" accepted (forms/admission.ts deniesOwing), and the sentence is change g.
  // The plaintiff's claim is a paragraph of its own, never in a paragraph of the person's own facts (site owner, 29 Dec 2026,
  // item 6, R44: "blended her claim with his facts").
  assert.match(text, /^1\. (?:I am .*, the defendant\. )?The plaintiff is Grace Whitfield\.\n2\. I do not accept that I owe any of the amount claimed\.\n3\. In July, I built the patio[^\n]*\n4\. The plaintiff says it cracked by the end of September, and is suing me for \$12,000\.\n5\. I told her in writing[^\n]*\n6\. I think if anyone owes her it's Stoneline, not me\.$/);
  assert.ok(!/\bI accept\b|served|filed/i.test(text), text);
  assert.equal(chosenDraftOf(ctx, "7A"), null);
});

check("15b. Form 9A change g (site owner, 24 Dec 2026, T2): their confirmed sentence denying they owe it prints after what happened, in their words, with \"I do not accept ...\"; not before they confirm it", () => {
  const t2 = defending.find((each) => each.id === "T2");
  assert.ok(t2, "T2 is not in the set");
  const DENIAL = "I think if anyone owes her it's Stoneline, not me.";
  assert.ok(t2.ctx.reasons.includes(DENIAL), "T2's story no longer holds the sentence");
  const happened = "In July, I built the patio at 17 Oakridge Crescent in London. The plaintiff says it cracked by the end of September, and is suing me for $12,000.";
  const checked = checkedReasonsDraft({ paragraphs: [{ text: happened }] }, inputOf(t2, "9A"));
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}`);
  const base = withChosen(t2, { form: "9A", reasonsKey: reasonsKeyOf(t2.ctx.reasons), amount: draftAmountOf(t2.ctx, "9A"), ...checked.draft, documents: "", draftedAt: "" });
  const file = { ...base.file, readStated: { ...(base.file.readStated ?? {}), admission: { value: "Nothing", quote: DENIAL } }, answers: { ...(base.file.answers ?? {}), [ADMISSION_QUESTION]: "Nothing" }, storyPendingAnswers: {} };
  const paragraphs = defenceParagraphsOf({ ...base, file });
  const at = paragraphs.indexOf(DENIAL);
  assert.ok(paragraphs.includes("I do not accept that I owe any of the amount claimed."), paragraphs.join(" | "));
  // What happened is two paragraphs: the person's own fact, then the plaintiff's claim on its own (R44, 29 Dec 2026).
  const ownFact = "In July, I built the patio at 17 Oakridge Crescent in London.";
  const theirClaim = "The plaintiff says it cracked by the end of September, and is suing me for $12,000.";
  assert.ok(paragraphs.indexOf(ownFact) > 0 && paragraphs.indexOf(theirClaim) === paragraphs.indexOf(ownFact) + 1 && at > paragraphs.indexOf(theirClaim), paragraphs.join(" | "));
  const pending = defenceParagraphsOf({ ...base, file: { ...file, storyPendingAnswers: { [ADMISSION_QUESTION]: { quote: DENIAL } } } });
  assert.ok(!pending.includes(DENIAL), "printed before the person confirmed it");
  const changed = defenceParagraphsOf({ ...base, file: { ...file, answers: { ...file.answers, [ADMISSION_QUESTION]: "I owe $2,000 of it" } } });
  assert.ok(!changed.includes(DENIAL), "printed after the person changed their answer to accept part");
});

// The owner's retest of test B (27 Dec 2026, item 2): "what the plaintiff claims stays the plaintiff's claim, never the
// defendant's own statement: 'The plaintiff claims $3,200, saying that a branch from my maple tree fell on her garage roof on
// August 14, 2026.' Keep the amount claimed. Don't say 'I owe nothing' twice. Add a check on all defendant fixtures."
const NAMES_SOMEONE_ELSE = (sentence: string) => /\b(?!I\b)[A-Z][A-Za-z'’.-]+/.test(sentence.replace(/^\W*\w+/, ""));
const claimRuleBroken = (ctx: ReturnType<typeof formContextOf>, text: string): string[] => {
  const amount = amountClaimedAgainst(ctx);
  const broken: string[] = [];
  const paragraphs = text.split("\n").map((line) => line.replace(/^\d+\.\s*/, ""));
  const claimed = paragraphs.filter((paragraph) => /^The plaintiffs? claims? /.test(paragraph));
  if (amount !== null) {
    const stated = paragraphs.filter((paragraph) => dollarFiguresIn(paragraph).some((figure) => Math.round(figure.value * 100) === Math.round(amount * 100)));
    if (stated.length !== 1) broken.push(`the amount claimed is stated ${stated.length} times`);
  }
  if (claimed.length > 1) broken.push("the claim is stated twice");
  // The person's sentence giving the plaintiff's reason as their own ("She claims $3,200 because ...") never prints.
  if (paragraphs.some((paragraph) => storySentences(paragraph).some((sentence) => /\b(?:claims?|suing|sued)\b[^.]*\$[\d,.]+[^.]*\bbecause\b/i.test(sentence) && !/^The plaintiffs? claims? /.test(sentence)))) broken.push("the plaintiff's reason is in the person's own words");
  const denials = paragraphs.flatMap((paragraph) => storySentences(paragraph)).filter((sentence) => (deniesOwing(sentence) || /^I do not accept that I owe any/.test(sentence)) && !NAMES_SOMEONE_ELSE(sentence));
  if (denials.length > 1) broken.push(`"I owe nothing" said ${denials.length} times: ${denials.join(" | ")}`);
  return broken;
};

check("15c. Form 9A (owner's retest of test B, 27 Dec 2026, item 2), every defendant saved reading: what is claimed is the plaintiff's (\"The plaintiff claims $N, saying that ...\"), the amount claimed once, \"I owe nothing\" once", () => {
  let seen = 0;
  for (const story of stories) for (const reading of story.readings) {
    const built = buildSavedCase(story, reading);
    const ctx = formContextOf(built.checkpoint, built.master);
    if (!respondsToTheCase(ctx.file)) continue;
    seen += 1;
    const text = claimReasonsOf(ctx);
    assert.deepEqual(claimRuleBroken(ctx, text), [], `${story.id} ${reading.reading}:\n${text}`);
    if (amountClaimedAgainst(ctx) !== null && /\b(?:claims?|suing|sued)\b/i.test(ctx.reasons)) assert.match(text, /\n\d+\. The plaintiffs? claims? \$/, `${story.id} ${reading.reading}: the claim is not stated as the plaintiff's\n${text}`);
  }
  assert.ok(seen >= 5, `only ${seen} defendant readings`);
  const s3 = stories.find((each) => each.id === "S3");
  assert.ok(s3, "S3 is not in the set");
  const built = buildSavedCase(s3, s3.readings[0]);
  assert.match(claimReasonsOf(formContextOf(built.checkpoint, built.master)), /\n3\. The plaintiff claims \$3,200, saying that a branch from my maple tree fell on her garage roof on August 14, 2026\.\n/);
});

check("15d. Form 9A drafted (A1b, item 2 of 27 Dec 2026, S3): a drafted sentence restating the plaintiff's words as the person's own goes, and the claim prints as the plaintiff's", () => {
  const s3 = defending.find((each) => each.id === "S3");
  assert.ok(s3, "S3 is not in the set");
  // A drafted sentence giving the plaintiff's claim as the person's own, with the amount (a draft must hold the amount and the days).
  const RESTATED = "On August 14, 2026, a branch from my maple tree fell on her garage roof, $3,200.";
  const raw = { paragraphs: [{ text: `${RESTATED} That night there was a severe windstorm; Environment Canada issued a wind warning that day. An arborist inspected the tree on June 2, 2026 and wrote that it was healthy.` }] };
  const checked = checkedReasonsDraft(raw, inputOf(s3, "9A"));
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}; dropped: ${JSON.stringify(checked.dropped)}`);
  const ctx = withChosen(s3, { form: "9A", reasonsKey: reasonsKeyOf(s3.ctx.reasons), amount: draftAmountOf(s3.ctx, "9A"), ...checked.draft, documents: "", draftedAt: "" });
  assert.ok(chosenDraftOf(ctx, "9A"), "the draft was not used");
  const text = claimReasonsOf(ctx);
  assert.ok(!text.includes(RESTATED), text);
  // In date order by code (the owner, 28 Dec 2026, item 1): June 2's arborist, then August 14's claim, then what happened that
  // night. The claim is a paragraph of its own, and the windstorm and wind warning keep their day (site owner, 29 Dec 2026,
  // item 6, R44: "Daniel's paragraph 4 dropped \"August 14\" from the wind warning and windstorm and blended her claim with his
  // facts").
  assert.match(text, /\n3\. An arborist inspected the tree on June 2, 2026 and wrote that it was healthy\.\n4\. The plaintiff claims \$3,200, saying that a branch from my maple tree fell on her garage roof on August 14, 2026\.\n5\. On the night of August 14, 2026, there was a severe windstorm; Environment Canada issued a wind warning that day\.\n/);
  assert.deepEqual(claimRuleBroken(ctx, text), [], text);
});

check("15e. Form 9A's \"Why I/we disagree\" box never repeats the reasons (the owner, 28 Dec 2026, item 2; live S3): an answer the reasons already tell points to their paragraphs; a sentence they do not tell prints in the person's words; no reasons, the answer whole", () => {
  const s3 = defending.find((each) => each.id === "S3");
  assert.ok(s3, "S3 is not in the set");
  // Live S3's confirmed answer, word for word (the 9A PDF of 28 Dec 2026).
  const answer = "There was a severe windstorm that night, Environment Canada issued a wind warning that day, and an arborist inspected the tree on June 2, 2026 and wrote that it was healthy.";
  const raw = { paragraphs: [{ text: "That night there was a severe windstorm; Environment Canada issued a wind warning that day. An arborist, TEST Sam Patel of TEST Hamilton Tree Care, inspected the tree on June 2, 2026 and wrote that it was healthy." }] };
  const checked = checkedReasonsDraft(raw, inputOf(s3, "9A"));
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}`);
  const drafted = withChosen(s3, { form: "9A", reasonsKey: reasonsKeyOf(s3.ctx.reasons), amount: draftAmountOf(s3.ctx, "9A"), ...checked.draft, documents: "", draftedAt: "" });
  // The claim is its own paragraph (R44, 29 Dec 2026), so the night's windstorm is paragraph 5.
  assert.equal(whyDisagreeOf(drafted, answer), "See paragraphs 3 and 5 above.", claimReasonsOf(drafted));
  // The code's reasons (no draft chosen): both told in paragraph 4.
  assert.equal(whyDisagreeOf(s3.ctx, answer), "See paragraph 4 above.", claimReasonsOf(s3.ctx));
  // Live S3's answer of 30 Dec 2026 (Lane B's regression, R55): its second part is told by two paragraphs next to each other,
  // the night's warning (5) and the branch that fell (4), and it printed again word for word in its own way.
  const live30 = "There was a severe windstorm and an Environment Canada wind warning on the night the branch fell.";
  assert.equal(whyDisagreeOf(drafted, live30), "See paragraphs 4 and 5 above.", claimReasonsOf(drafted));
  assert.match(whyDisagreeOf(s3.ctx, live30), /^See paragraphs? [\d, and]+ above\.$/, claimReasonsOf(s3.ctx));
  // Live S3's answer of 1 Jan 2027 (reg7, R55): "written" where paragraph 3 says "wrote", so the part "written that it was
  // healthy" is 2 of 3 words there; the whole sentence is 7 of 8, told by paragraph 3.
  const reg7 = "An arborist had inspected the tree on June 2, 2026 and written that it was healthy.";
  assert.equal(whyDisagreeOf(drafted, reg7), "See paragraph 3 above.", claimReasonsOf(drafted));
  // NEGATIVE CONTROL: the same sentence saying something paragraph 3 does not ("dying") still prints, whole.
  const changed = "An arborist had inspected the tree on June 2, 2026 and written that it was dying.";
  assert.equal(whyDisagreeOf(drafted, changed), changed);
  // NEGATIVE CONTROL: a part told only by two paragraphs NOT next to each other (3's arborist and 5's night) still prints.
  assert.equal(whyDisagreeOf(drafted, "The arborist was there on the night of the windstorm."), "The arborist was there on the night of the windstorm.");
  // NEGATIVE CONTROLS: what the reasons do not say stays, in the person's words, and nothing else.
  assert.equal(whyDisagreeOf(s3.ctx, `${answer} The branch was not dead.`), "The branch was not dead.");
  assert.equal(whyDisagreeOf(s3.ctx, "The roof was already damaged before the storm."), "The roof was already damaged before the storm.");
  // And the box itself prints it (form9A.ts reads whyDisagreeOf).
  const boxed = { ...drafted, file: { ...drafted.file, answers: { ...drafted.file.answers, "sc-defendant-response-facts": answer } } };
  const box = pdfValues(fillForm(FORM_9A, boxed))["Reasons for disagreeing with all or part of the claim"];
  assert.equal(box, "See paragraphs 3 and 5 above.", `Form 9A's box reads: ${String(box)}`);
});

check("15f. every fact keeps its date (site owner, 29 Dec 2026, item 6, R44): no numbered paragraph of any saved story's reasons, 7A or 9A, code-built or with S3's draft, opens on a moment it no longer follows (\"That night ...\"); the moment's day is written", () => {
  assert.equal(withMomentDay("That night there was a severe windstorm.", "2026-08-14"), "On the night of August 14, 2026, there was a severe windstorm.");
  assert.equal(withMomentDay("That day they charged me $2,490.", "2026-09-12"), "On September 12, 2026, they charged me $2,490.");
  assert.equal(withMomentDay("Later that day, he called.", "2026-10-08"), "Later on October 8, 2026, he called.");
  assert.equal(withMomentDay("That night there was a storm.", "2026-08"), "That night there was a storm.", "a month is not a day: nothing is guessed");
  for (const each of [...bringing, ...defending]) {
    const text = claimReasonsOf(each.ctx);
    const opening = text.split("\n").find((line) => /^\d+\.\s+(?:(?:later|earlier)\s+)?(?:that|the same)\s+(?:day|night|morning|afternoon|evening)\b/i.test(line));
    assert.equal(opening, undefined, `${each.id}: ${text}`);
  }
});

check("19c. every saved story, drafted in reverse (the person's own sentences, last first): code puts them back in the order the confirmed events give, so no day comes after a later one (the owner, 28 Dec 2026, item 1: \"Check every fixture\")", () => {
  let checkedStories = 0;
  const refused: string[] = [];
  for (const each of [...bringing.map((one) => ({ ...one, form: "7A" as const })), ...defending.map((one) => ({ ...one, form: "9A" as const }))]) {
    const input = inputOf(each, each.form);
    const own = storySentences(input.reasons).map((sentence) => sentence.trim()).filter((sentence) => sentence && !isCourtStep(sentence));
    const daysOf = (sentence: string): string[] => input.events.filter((event) => event.basis.replace(/\s+/g, " ").toLowerCase().includes(sentence.replace(/\s+/g, " ").toLowerCase())).map((event) => event.date).sort();
    if (own.filter((sentence) => daysOf(sentence).length).length < 2) continue;
    // Last first, at most the checker's twelve paragraphs (two or more sentences a paragraph when the story is long).
    const reversed = [...own].reverse();
    const size = Math.ceil(reversed.length / 12);
    const paragraphs = Array.from({ length: Math.ceil(reversed.length / size) }, (_each, at) => reversed.slice(at * size, at * size + size).join(" "));
    const checked = checkedReasonsDraft({ paragraphs }, input);
    if (!checked.draft) {
      // Refused only when the person's own sentence carries a word of law (F-1's "we owe you"), which no draft may print.
      assert.ok(checked.dropped.length && checked.dropped.every((each) => each.why === "law"), `${each.id}: refused for ${checked.missing.join(", ")}; dropped ${JSON.stringify(checked.dropped)}`);
      refused.push(each.id);
      continue;
    }
    checkedStories += 1;
    let last = "";
    for (const sentence of checked.draft.paragraphs.flatMap((paragraph) => storySentences(paragraph))) {
      const told = toldSentenceOf(sentence, input.reasons);
      const held = told ? daysOf(told) : [];
      if (!held.length) continue;
      const written = (sentence.match(/(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/g) ?? []).map((day) => findDates(day)[0]?.iso ?? "").filter((day) => held.includes(day)).sort();
      const day = written[0] ?? held[0];
      assert.ok(day >= last, `${each.id}: "${sentence}" (${day}) comes after a day of ${last}:\n${checked.draft.paragraphs.join("\n")}`);
      last = day;
    }
  }
  assert.ok(checkedStories >= 8, `only ${checkedStories} saved stories were checked; refused for their own law words: ${refused.join(", ")}`);
});

check("16. A1b: the court steps and filing lines are left out of the code's reasons too, and a complaint filed elsewhere stays", () => {
  assert.ok(isCourtStep("I want to file in Ottawa.") && isCourtStep("I have not filed anything yet.") && isCourtStep("Nothing filed yet.") && isCourtStep("I was served on November 13."));
  assert.ok(!isCourtStep("I filed a complaint with the police on June 3.") && !isCourtStep("I served him the demand letter on July 2."));
  for (const { id, ctx } of bringing) assert.ok(!/I want to file in|nothing (?:has been )?filed|not filed anything/i.test(claimReasonsOf(ctx)), `${id} still prints a filing line`);
});

check("17. A1b: the documents paragraph names the numbered exhibits in order, each by its name and date; an unnumbered document is not in it", () => {
  assert.ok(t3, "T3 is not in the set");
  const words = documentsParagraphOf(t3.ctx.file, [
    { id: "b", label: "Estimate", type: null, date: "2026-07-22", datePrecision: "day", dateRangeEnd: null, exhibitNumber: 2, exhibitSuffix: null, amount: null, notes: null },
    { id: "a", label: "Contract", type: null, date: "2026-03-03", datePrecision: "day", dateRangeEnd: null, exhibitNumber: 1, exhibitSuffix: null, amount: null, notes: null },
    { id: "c", label: "Photos", type: null, date: null, datePrecision: null, dateRangeEnd: null, exhibitNumber: null, exhibitSuffix: null, amount: null, notes: null },
  ], false);
  assert.equal(words, "The documents I rely on are attached: Exhibit 1: Contract (March 3, 2026); Exhibit 2: Estimate (July 22, 2026).");
  assert.equal(documentsParagraphOf(t3.ctx.file, [], false), "");
});

/** Check 18 runs the route with stand-ins for the sign-in, the database and the model (no AI call, no network). */
/**
 * T5's draft as the paid run of 24 Dec 2026 (51633902872) drafted it, word for word, in the model's order: the payment of
 * $2,140 before the work it paid for, the diagnosis's words and the $6,850 quote after the payment, Natalie last.
 */
const T5_PAID_RUN_DRAFT = {
  paragraphs: [
    "On September 14, 2026, I brought my 2019 Honda Civic to the defendant for a brake job in Ottawa. Kevin O'Brien gave me a written estimate of $680 including HST for front and rear brakes. I did not agree to any other work.",
    "I paid the defendant $2,140 including HST by credit card on September 16, 2026, when I picked up the car. I said I had not agreed to it, but the defendant would not give me my car back unless I paid, so I paid under protest.",
    "On September 16, 2026, the defendant had also done an oil change, replaced the battery and done a \"fuel system cleaning\" that I never asked for and was never told about.",
    "On September 30, 2026, while I was driving on Highway 417, the oil light came on and the engine seized.",
    "On September 30, 2026, TEST Capital Towing towed the car to TEST Barrhaven Honda for $165, which I paid that day.",
    "I rented a car from TEST Ottawa Car Rentals from October 1, 2026, to October 14, 2026, for $420 in total.",
    "On October 6, 2026, TEST Barrhaven Honda gave me a written diagnosis signed by their technician, TEST Priya Shah.",
    "On October 14, 2026, I paid TEST Barrhaven Honda $6,850 including HST to replace the engine when the work was done.",
    "Some of the work done has problems: the written diagnosis says the oil drain plug was left loose after the oil change on September 16, 2026, all the oil leaked out, and the engine was destroyed.",
    "On October 20, 2026, I sent the defendant a demand letter by email and by registered mail, delivered on October 23, 2026, asking the defendant to pay me $8,895 by November 6, 2026. On October 26, 2026, the defendant replied that the shop was not responsible and would not pay anything.",
    "TEST Barrhaven Honda estimated $6,850 including HST to replace the engine.",
    "My friend TEST Natalie Gagnon was in the car with me and saw it happen.",
  ],
  calculation: [
    { label: "Work I never agreed to", quote: "$1,460 for the work I never agreed to", amount: 1460 },
    { label: "Replacement engine", quote: "$6,850 for the replacement engine", amount: 6850 },
    { label: "Tow", quote: "$165 for the tow", amount: 165 },
    { label: "Rental car", quote: "$420 for the rental car", amount: 420 },
  ],
};

check("19. A1b in true date order, arranged by code (owner's live test of T5, 24 Dec 2026, item 1, and round of 25 Dec 2026, item 6): a day's events one paragraph, the work before the payment for it, the quote before its payment, the diagnosis's words after the diagnosis, the witness right after what they saw and before the next thing that day, no day written twice in a paragraph; the calculation line explains the difference the story explains", () => {
  const t5 = byId.get("T5");
  assert.ok(t5, "T5 is not in the set");
  const checked = checkedReasonsDraft(T5_PAID_RUN_DRAFT, inputOf(t5, "7A"));
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}; dropped: ${JSON.stringify(checked.dropped)}`);
  const paragraphs = checked.draft.paragraphs;
  const shown = JSON.stringify(paragraphs, null, 1);
  const at = (words: string) => {
    const found = paragraphs.findIndex((paragraph) => paragraph.includes(words));
    assert.ok(found >= 0, `no paragraph holds "${words}": ${shown}`);
    return found;
  };
  const before = (first: string, second: string) => at(first) === at(second) && paragraphs[at(first)].indexOf(first) < paragraphs[at(second)].indexOf(second);
  assert.ok(before("had also done an oil change", "I paid the defendant $2,140"), `the September 16 work and its payment are not one paragraph, the work first: ${shown}`);
  assert.ok(before("the engine seized", "saw it happen") && before("saw it happen", "towed the car"), `the witness is not right after the engine seized, before the tow, in one paragraph (item 6(c)): ${shown}`);
  assert.ok(before("gave me a written diagnosis", "the written diagnosis says the oil drain plug"), `the diagnosis's words are not right after the diagnosis: ${shown}`);
  assert.ok(at("estimated $6,850") <= at("I paid TEST Barrhaven Honda $6,850") && (at("estimated $6,850") < at("I paid TEST Barrhaven Honda $6,850") || before("estimated $6,850", "I paid TEST Barrhaven Honda $6,850")), `the $6,850 quote is after its payment: ${shown}`);
  assert.ok(at("rented a car") < at("gave me a written diagnosis") && at("demand letter") === paragraphs.length - 1, `the paragraphs are not in date order: ${shown}`);
  // Item 6(d): no paragraph writes the same day in two of its sentences.
  for (const paragraph of paragraphs) {
    const days = storySentences(paragraph).flatMap((sentence) => [...new Set(sentence.match(/(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/g) ?? [])]);
    assert.equal(new Set(days).size, days.length, `a day is written twice in one paragraph (item 6(d)): ${paragraph}`);
  }
  // Nothing added or lost: the same sentences, only moved, but for a day already written in its paragraph.
  const plain = (text: string) => text.replace(/(?:^|\s)[Oo]n (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4},?/g, " ").replace(/\s+/g, " ").trim().toLowerCase().split(/(?<=[.!?])\s+/).map((sentence) => sentence.replace(/[\s,]+/g, " ").trim()).sort();
  assert.deepEqual(plain(paragraphs.join(" ")), plain(T5_PAID_RUN_DRAFT.paragraphs.join(" ")));
  // The last paragraph with the draft chosen: the code's calculation, the difference explained as the story explains it (item
  // 6(a)), and the interest sentence, never "I want $8,895: $1,460 ..." again.
  const chosen = withChosen(t5, { form: "7A", reasonsKey: reasonsKeyOf(t5.ctx.reasons), amount: t5.ctx.amount, paragraphs, calculation: checked.draft.calculation, documents: "", draftedAt: "2026-12-25T00:00:00.000Z" });
  const last = claimParagraphsOf(chosen).at(-1) ?? "";
  assert.match(last, /^I claim \$8,895\.00, worked out as follows: Work I never agreed to \(\$2,140 charged less the \$680 estimate\): \$1,460\.00\. Replacement engine: \$6,850\.00\. Tow: \$165\.00\. Rental car: \$420\.00\. Amount claimed: \$8,895\.00\./, last);
  assert.doesNotMatch(last, /I want \$8,895/, `the person's own breakdown is printed again: ${last}`);
});

check("19b. A1b: a charge opens its day, before what was done and the payment (round of 25 Dec 2026, item 6(b): \"'charged' before what was done\"), wherever the model put it", () => {
  const t5 = byId.get("T5");
  assert.ok(t5, "T5 is not in the set");
  const charge = "When I picked up the car on September 16, 2026, the defendant charged me $2,140 including HST.";
  const withCharge = { ...T5_PAID_RUN_DRAFT, paragraphs: [...T5_PAID_RUN_DRAFT.paragraphs.slice(0, 2), `${T5_PAID_RUN_DRAFT.paragraphs[2]} ${charge}`, ...T5_PAID_RUN_DRAFT.paragraphs.slice(3)] };
  const checked = checkedReasonsDraft(withCharge, inputOf(t5, "7A"));
  assert.ok(checked.draft, `refused; missing: ${checked.missing.join(", ")}; dropped: ${JSON.stringify(checked.dropped)}`);
  const day = checked.draft.paragraphs.find((paragraph) => paragraph.includes("had also done an oil change")) ?? "";
  assert.ok(day.startsWith("When I picked up the car on September 16, 2026, the defendant charged me $2,140"), `the September 16 paragraph does not open with the charge: ${day}`);
  assert.ok(day.indexOf("had also done an oil change") < day.indexOf("I paid the defendant $2,140"), `what was done is not before the payment: ${day}`);
});

check("20. the Form 7A draft labels the reasons by who wrote them (owner's live test of T5, 24 Dec 2026, item 7): the drafted paragraphs chosen are \"drafted from your confirmed case\", never \"in your words\"; the person's own words keep \"in your words\"", () => {
  const t5 = byId.get("T5");
  assert.ok(t5, "T5 is not in the set");
  const checked = checkedReasonsDraft(T5_PAID_RUN_DRAFT, inputOf(t5, "7A"));
  assert.ok(checked.draft, "refused");
  const chosen = withChosen(t5, { form: "7A", reasonsKey: reasonsKeyOf(t5.ctx.reasons), amount: t5.ctx.amount, paragraphs: checked.draft.paragraphs, calculation: checked.draft.calculation, documents: "", draftedAt: "2026-12-25T00:00:00.000Z" });
  const headings = (ctx: typeof chosen) => claimDraftOfRecord(ctx, { timeline: [], intake: {}, now: new Date("2026-12-25T00:00:00.000Z") }).sections.map((section) => section.heading);
  assert.ok(headings(chosen).includes(REASONS_DRAFT.draftSection), JSON.stringify(headings(chosen)));
  assert.ok(!headings(chosen).some((heading) => /in your (own )?words/i.test(heading)), JSON.stringify(headings(chosen)));
  assert.ok(headings(t5.ctx).includes("Reasons for the claim, in your words"), JSON.stringify(headings(t5.ctx)));
  assert.doesNotMatch(REASONS_DRAFT.intro, /your (own )?words/i, "the draft's intro calls the AI's paragraphs the person's words");
});

async function routeChecks() {
  if (!t3) { failed += 1; console.log("FAIL  18. T3 is not in the set"); return; }
  const caseId = "00000000-0000-4000-8000-0000000005a1";
  const post = (body: unknown) => new Request("http://local/api/case/reasons-draft", { method: "POST", body: JSON.stringify(body) });
  let asked: DraftInput | null = null;
  const route = (overrides: Parameters<typeof createReasonsDraftPost>[0] = {}) => createReasonsDraftPost({
    enabled: () => true, hasAi: () => true, authenticate: async () => ({ id: "u" }),
    ownedCase: async () => ({ master_result: t3.built.master }),
    events: async () => eventsOf(t3.built), documents: async () => [],
    draft: async (input) => { asked = input; return checkedReasonsDraft(T3_DRAFT, input); },
    now: () => new Date("2026-12-23T12:00:00Z"), ...overrides,
  });
  const json = async (response: Response) => (await response.json()) as Record<string, unknown>;
  try {
    const ok = await json(await route()(post({ caseId, form: "7A" })));
    const draft = readReasonsDraft(ok.draft);
    assert.ok(draft, `no draft: ${JSON.stringify(ok).slice(0, 200)}`);
    assert.equal(draft.reasonsKey, reasonsKeyOf(t3.ctx.reasons));
    assert.equal(draft.amount, 9700);
    assert.equal(draft.calculation.length, 2);
    assert.ok(asked && (asked as DraftInput).events.some((event) => event.date === "2026-05-29"), "the confirmed events were not given to the draft");
    assert.equal((await json(await route()(post({ caseId, form: "9A" })))).skipped, "not-this-side");
    assert.equal((await json(await route({ authenticate: async () => null })(post({ caseId, form: "7A" })))).skipped, "signed-out");
    assert.equal((await json(await route({ enabled: () => false })(post({ caseId, form: "7A" })))).skipped, "off");
    assert.equal((await json(await route({ hasAi: () => false })(post({ caseId, form: "7A" })))).skipped, "no-ai");
    assert.equal((await json(await route({ draft: async (input) => checkedReasonsDraft({ paragraphs: [{ text: "The defendant breached the contract." }] }, input) })(post({ caseId, form: "7A" })))).skipped, "check-refused");
    assert.equal((await route()(post({ caseId, form: "7A", extra: 1 }))).status, 400);
    console.log("PASS  18. the route drafts for the person bringing the claim with the confirmed events, and refuses off, signed out, no AI, the other side's form, a refused check and an unknown field");
  } catch (error) {
    failed += 1;
    console.log(`FAIL  18. the route\n      ${(error as Error).message.split("\n").slice(0, 8).join("\n      ")}`);
  }
  // 18b. Once per confirmed record (the owner's decision 2 on #946, 25 Dec 2026): a draft saved with the case as offered
  // (flowWithOfferedDraft, as POST /api/cases/facts saves it) is returned for the same record with NO AI call; a confirmed
  // fact changed (one more confirmed event) makes a new draft.
  try {
    let calls = 0;
    const counting = (master: unknown, events = eventsOf(t3.built)) => route({ ownedCase: async () => ({ master_result: master }), events: async () => events, draft: async (input) => { calls += 1; return checkedReasonsDraft(T3_DRAFT, input); } });
    const first = readReasonsDraft((await json(await counting(t3.built.master)(post({ caseId, form: "7A" })))).draft);
    assert.ok(first?.inputKey, "a new draft carries no key of what it was drafted from");
    assert.equal(calls, 1);
    const master = JSON.parse(JSON.stringify(t3.built.master)) as { intakeCheckpoint: { sections: Record<string, unknown> } };
    master.intakeCheckpoint.sections.flow = flowWithOfferedDraft(master.intakeCheckpoint.sections.flow, first);
    const again = await json(await counting(master)(post({ caseId, form: "7A" })));
    assert.equal(calls, 1, "the same record was drafted again: an AI call on opening the form");
    assert.equal(again.reused, true);
    assert.deepEqual(readReasonsDraft(again.draft)?.paragraphs, first.paragraphs);
    // With no AI at all, the saved draft is still offered (no call is needed).
    assert.equal((await json(await route({ hasAi: () => false, ownedCase: async () => ({ master_result: master }) })(post({ caseId, form: "7A" })))).reused, true);
    const more = [...eventsOf(t3.built), { date: "2026-06-30", title: "Sent a second letter", basis: "I sent a second letter on June 30, 2026." }];
    const changed = await json(await counting(master, more)(post({ caseId, form: "7A" })));
    assert.equal(calls, 2, "a changed record reused the old draft");
    assert.notEqual(changed.reused, true);
    assert.notEqual(readReasonsDraft(changed.draft)?.inputKey, first.inputKey);
    console.log("PASS  18b. once per confirmed record: the saved draft is reused for the same record with no AI call (even with no AI), and a changed record is drafted again");
  } catch (error) {
    failed += 1;
    console.log(`FAIL  18b. once per confirmed record\n      ${(error as Error).message.split("\n").slice(0, 8).join("\n      ")}`);
  }
}
void routeChecks().then(() => {
  if (failed) {
    console.log(`\n${failed} check(s) failed`);
    process.exit(1);
  }
  console.log("\nAll checks passed.");
});
