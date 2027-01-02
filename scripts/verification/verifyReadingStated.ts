/**
 * THE FACTS THE AI READ ARE CHECKED BY RULES (site owner, 2 Dec 2026, design step 5; caseFile/readingStated.ts).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. a fact the reading does not read (a name, or an unknown id) is rejected;
 *   2. a quote that is not in the story word for word is rejected (spacing, quote marks and case aside);
 *   3. a value the quote does not hold is rejected: an amount whose digits are not in the quote; a date the quote does
 *      not write; a yes/no fact answered with anything but Yes or No. A words fact in the model's own wording is kept
 *      when its quote is the story's (site owner, 8 Dec 2026, B0 answer 2), and what is shown is the story's words;
 *   4. each fact is read once (the first kept entry);
 *   5. PROPERTY over the journeys document's stories (docs/acceptance/small-claims-journeys.md): for each story's own
 *      `stated` amount, an entry quoting the story's sentence and giving the amount is kept; the same entry with the
 *      amount changed by one dollar is rejected;
 *   6. the list the reading is given names every fact the checker reads, and no name fact;
 *   7. the page's record (withStoryStated over the saved reading, signed in): a checked fact of the reading wins over the
 *      rules reader (the Dana story's $2,000 claimed against them); a rejected entry is never kept; an invented amount
 *      never becomes the record's; page 1's reader (missingFacts.ts storyReadOf) reads the same;
 *   8. "missing facts come back as fact ids": kept on the record (list ids only); a fact the story states is still held when
 *      the reading marks it unclear (never asked again), and with none marked the rules reader reads it as before;
 *  12. a words fact is held in the story's own sentence where the quote begins: readings that word it differently hold the
 *      same words (rule (r), item 1); an amount keeps its checked value;
 *   9. the Libel and Slander Act's notice and time limit (owner, 2 Dec 2026: only for a newspaper or a broadcast): a story
 *      the reading states as one shows them on page 2 (scResults reads the answer from the record); a private text never
 *      does; a "Yes" whose quote names no newspaper or broadcast is not kept. Red first: without the record's answers, the
 *      newspaper story showed nothing.
 *  10. each yes/no fact is kept only when its quote itself shows the answer, "Yes" and "No" alike (owner, 2 Dec 2026: "a
 *      wrong 'No' hides rules"): real quotes that do not show the answer are rejected (a demand letter the contractor's
 *      company sent; a defence being written; "he would write to the newspaper"). PROPERTY: every yes/no fact of the list
 *      has its own check;
 *  11. a yes/no fact not kept is asked on page 1 (the newspaper or broadcast question); a kept one is written as the
 *      person's answer as read ("No" stays "No"); the person's own answer decides page 2 and wins over the reading's.
 *  13. a total the reading adds up ("Total sought: $5,468.45") from amounts the story writes in parts ("$5,000 ...,
 *      $450 ... and $18.45") is held in the record, quoted in the story's own sentence, and page 1 reads the same; a total
 *      the story's amounts do not add up to is never held; a guest's reading gives nothing (ask-once sc-chrome3-s1-fall).
 *
 *  25. The someone else the own claim may be against (Part 3.7, T2: Stoneline Concrete Ltd.): kept only as a name its
 *      quote writes; offered (parties/ownClaimParty.ts) signed in, to the person being sued, while no name is held, never
 *      the other side's own name; Form 10A's Defendant name box holds it only after Yes (check 21).
 *      23 (round of 15 Dec 2026, E6): the place the person did work for the other side ("the patio I built at ...") is
 *      theirs; "I built my shed at ...", "..., my cottage" and "I parked at ..." stay the person's own.
 *  27. E1 (round of 15 Dec 2026): a value never says the opposite of its line. "What was paid" and "Amount paid" never hold
 *      what was not paid (T1: "he never paid"), "Evidence you have" never what the person does not have; a payment beside
 *      a refusal, and words that never name the act, are kept.
 *  28. E2 (round of 15 Dec 2026): the reading is asked for every piece of evidence the story names, the receipt or
 *      invoice of each cost it says was paid included, and never court papers; a list of every document T1 names, with
 *      the reading's long quote (three real readings, 17 Dec 2026), is kept whole.
 *  31. T5 (owner's live story, 21 Dec 2026): a company's details told with "Its" ("Its address is ...") are the other
 *      side's; a street with its unit after it ("85 Holland Avenue, Apartment 304") is a street; a city written beside a
 *      court and also elsewhere in the sentence is not a court's place. Each with its refusal still standing: "it happened
 *      at ..." names no one, a number with no street word is no street, a city only beside a court is a court's place.
 *  32. Each party's other name (owner, 21 Dec 2026): the person's own (T5's married name "TEST Sophie Roy", T2's business
 *      "Ruiz Landscaping") and a company's trading name (T5's "Rideau Auto Care" beside "TEST Rideau Auto Care Inc.") are
 *      kept and offered as "Also known as"; the person's other name only from their own sentence, and neither the party's
 *      own name again.
 *  33. "Your evidence" lists every document or record the story names (fix list of 22 Dec 2026, item 6c): one "evidence"
 *      entry for each piece, each with its own sentence, each checked on its own (the same piece twice kept once, a piece
 *      not in its sentence refused, at most 12); the page's record holds all nine of T5's pieces, in the story's order.
 *
 * 39. a business the story writes right after the other party's name ("TEST Mike Doyle of TEST Brightline Renovations") is
 *     kept by code when the reading gives no business name (Lane B's regression of 30 Dec 2026, R57), never a place, never
 *     one word, never a second copy of the reading's own.
 *
 * WHAT FAILURE THIS CATCHES: a fact on page 1 taken on the model's word: an invented amount or date, a quote the person
 * never wrote, a model's wording shown in place of the story's, or a value shown under a line it contradicts.
 *
 * Run: npm run test:reading-stated
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { servedDateAt } from "../../src/lib/case-system/servedWords";
import { startOfMonthRange } from "../../src/lib/case-system/dates";
import { checkedPeople, checkedStated, HELD_SENTENCE_WORDS, heldValueOf, kindShownBy, NEWSPAPER_QUESTION, quoteShowsAnswer, READ_FACTS, readFactsCatalogue, readingAnswersOf, saysTheOpposite } from "../../src/lib/case-system/caseFile/readingStated";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { otherPartiesRead, ownPartiesRead } from "../../src/lib/case-system/caseFile/otherPartiesRead";
import { storyAnswers } from "../../src/lib/case-system/flow/storyAnswers";
import { DOC, journeysOf } from "../../tests/browser/acceptance/rules";
import { sentences } from "../../src/lib/case-system/sentences";
import { bringsTheCase, caseFileOf, caseFileTimes, slotText, withCaseFileDates } from "../../src/lib/case-system/caseFile/caseFile";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { COURT_OFFICE_QUESTION, courtOfficeOf } from "../../src/lib/case-system/caseFile/courtCity";
import { fullDayIn } from "../../src/lib/case-system/casePosition";
import { storyAnswerKey, storyHeldOf } from "../../src/lib/case-system/flow/storyAnswers";
import { dateWorkedOut, dateWrittenIn, EVIDENCE_JOIN, MAX_EVIDENCE_ITEMS, PARTY_IS_MINOR_ANSWER, PARTY_IS_MINOR_OFFER } from "../../src/lib/case-system/caseFile/readingStated";
import { pieceHolding, storyNotesBelowHeldLines, storyNotesForPage, storyNoteWithoutQuote } from "../../src/lib/case-system/flow/storyNotes";
import { storyDayWaiting } from "../../src/lib/case-system/caseFile/factStatus";
import { storyReadOf } from "../../src/lib/case-system/caseFile/missingFacts";
import { readingOfSections, withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { parentAsk, parentIsAsked, scResults } from "../../src/lib/case-system/results/scResults";
import { uploadableEvidenceOf } from "../../src/lib/case-system/results/evidenceCovers";
import { readPartyDetails } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { partyOfOffer, storyPartyOffers, type PartiesRecord } from "../../src/lib/case-system/parties/parties";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { heldExtraLines } from "../../src/lib/case-system/caseFile/storyLines";
import { FROM_STORY_NOT_CONFIRMED, STORY_NOT_CONFIRMED, STORY_OFFERED, UNDERSTOOD_EXTRA_LABELS } from "../../src/lib/case-system/copy/flowCopy";
import { caseContextForAi } from "../../src/lib/case-system/caseFile/aiContext";
import { factLinesForAi } from "../../src/lib/case-system/caseFile/aiContext/savedCase";
import { researchCaseContext, researchContextLines } from "../../src/lib/case-system/caseFile/aiCaseContext";
import { payerOf } from "../../src/lib/case-system/caseFile/flowAnswers";
import { namedAsBusiness } from "../../src/lib/case-system/caseFile/readingStated";
import { extraAnswerId } from "../../src/lib/case-system/flow/storyStated";
import { claimsOf } from "../../src/lib/case-system/caseFile/amounts";
import { writeAnswer, writeChange, type CaseWriteRecovery } from "../../app/_components/caseWrite";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { FORM_10A, OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { ownClaimPartyFromStory, ownClaimPartyOfferKey } from "../../src/lib/case-system/parties/ownClaimParty";
import { CHILD_PARENT_NAME_HINT, OWN_CLAIM_PARTY_OFFER, PARTY_KIND_WORDS } from "../../src/lib/case-system/copy/flowCopy";
import { isOfferKey } from "../../src/lib/case-system/caseFile/offerChoice";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { getCaseValues } from "../../app/api/generate-form/route";
import { describedAsYours, otherPartyOf } from "../../src/lib/case-system/caseFile/otherParty";
import { bodyNameLabels } from "../../src/lib/security/requestNames";
import { withNameLabels, withRealNames } from "../../src/lib/case-system/privacy/nameLabels";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};
const why = (story: string, entry: Record<string, unknown>): string => checkedStated([entry], story).rejected[0]?.why ?? "kept";

const STORY = "On March 3, 2026 my neighbour borrowed $4,000 from me and promised to pay it back by June 1, 2026. He has not paid anything. I texted him twice and I have the messages. I want my $4,000 back.";

// The other side is read by label since 3 Dec 2026 (the model never sees a name: privacy/nameLabels.ts); a relationship
// word in its place is never a name, so it is never kept.
check("1. a relationship word is never kept as the other side", why(STORY, { fact: "otherParty", value: "my neighbour", quote: "my neighbour borrowed $4,000" }) !== "kept");
check("1. an unknown id is rejected", why(STORY, { fact: "favouriteColour", value: "blue", quote: "my neighbour borrowed $4,000" }) === "not a fact the reading reads");
check("2. a quote the story does not hold is rejected", why(STORY, { fact: "amount", value: "$4,000", quote: "he borrowed $4,000 last spring" }) === "quote not in the story");
check("2. spacing, quote marks and case are not differences", why(STORY, { fact: "amount", value: "$4,000", quote: "MY  neighbour borrowed $4,000" }) === "kept");
check("3. an amount the quote does not write is rejected", why(STORY, { fact: "amount", value: "$4,500", quote: "my neighbour borrowed $4,000 from me" }) === "value not in the quote");
check("3. an amount the quote writes is kept", why(STORY, { fact: "amount", value: "4000", quote: "my neighbour borrowed $4,000 from me" }) === "kept");
// The owner's note of 9 Dec 2026: the reading understands the story as a person does; its value is kept when grounded by
// its quote (in the story word for word), and what the story does not support is rejected.
check("3. a date the reading works out from the story is kept (\"the day before\" a written date)", why(STORY, { fact: "whenHappened", value: "2026-03-02", quote: "On March 3, 2026 my neighbour borrowed $4,000" }) === "kept");
check("3. words that are not a date are never a date (\"after two weeks\")", why(STORY, { fact: "whenHappened", value: "after two weeks", quote: "On March 3, 2026 my neighbour borrowed $4,000" }) === "value not in the quote");
check("3. a date the quote writes is kept", why(STORY, { fact: "whenHappened", value: "2026-03-03", quote: "On March 3, 2026 my neighbour borrowed $4,000" }) === "kept");
// One date per date fact (full run 48392844788, story 1: "March 2026; refund demand sent on 2026-04-20" asked the day again).
const T2_STORY_FOR_3 = "I was handed a plaintiff's claim in person on November 13 2026. Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September. Now I got a notice of settlement conference for February 9 2027 at 1:30.";
const KITCHEN = "In March 2026 I paid them a $12,500 deposit by e-transfer. On April 20, 2026 I sent them a demand letter by email.";
// The first clause is the date and the rest is never held (T2 in full run 48968216805: "July 2026; alleged cracking by
// September 2026" was refused whole, and T2's When it happened was asked though the story says it).
const keptValue = (story: string, entry: Record<string, unknown>) => checkedStated([entry], story).kept[0]?.value ?? null;
check("3. two dates in one date fact are never kept as its value: only the first clause's date is held", keptValue(KITCHEN, { fact: "whenHappened", value: "March 2026; refund demand sent on 2026-04-20", quote: "In March 2026 I paid them a $12,500 deposit by e-transfer." }) === "March 2026");
check("3. T2: the reading's \"July 2026; alleged cracking by September 2026\" holds July 2026 alone", keptValue(T2_STORY_FOR_3, { fact: "whenHappened", value: "July 2026; alleged cracking by September 2026", quote: "Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September." }) === "July 2026");
check("3. a first clause that is no date the story supports is still refused", why(KITCHEN, { fact: "whenHappened", value: "June 2026; demand sent", quote: "In March 2026 I paid them a $12,500 deposit by e-transfer." }) !== "kept");
check("3. the month alone is kept", why(KITCHEN, { fact: "whenHappened", value: "March 2026", quote: "In March 2026 I paid them a $12,500 deposit by e-transfer." }) === "kept");
check("3. a yes/no fact answered with other words is rejected", why(STORY, { fact: "defenceFiled", value: "probably not", quote: "He has not paid anything." }) === "value not in the quote");
// Main's rule, kept in B0 part 1 (the owner's answer 2, the model's wording with the story's sentence as its source, lands
// with the review page in part 3: see readingStated.ts valueInQuote).
check("3. words in the reading's own understanding are kept when their quote is the story's", why(STORY, { fact: "evidence", value: "text messages to him", quote: "I texted him twice and I have the messages." }) === "kept");
check("3. an amount the story's figures do not give is rejected (an invented figure)", why(STORY, { fact: "amount", value: "$9,999", quote: "my neighbour borrowed $4,000 from me" }) === "value not in the quote");
check("3. words whose quote is not in the story are rejected", why(STORY, { fact: "evidence", value: "the messages", quote: "I emailed him twice and I have the messages." }) === "quote not in the story");
check("3. words the quote holds are kept", why(STORY, { fact: "evidence", value: "the messages", quote: "I texted him twice and I have the messages." }) === "kept");
// When it happened is the events the claim is about, never the day served (round of 10 Dec 2026, Part 1.5): T2's run held
// "I was handed a plaintiff's claim in person on November 13 2026." as When it happened. The patio's month is written "in
// July" with no year: the reading's year is kept only when the story writes that year and the month is not after the
// latest month the story dates (nor today): "July 2026" is kept (the owner: "patio built July 2026"), "July 2027" never.
const T2_STORY = "I run a small landscaping business, Ruiz Landscaping, it's just me. I was handed a plaintiff's claim in person on November 13 2026. Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September. I filed my defence on December 2. Now I got a notice of settlement conference for February 9 2027 at 1:30.";
const PATIO = "the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September";
check("1.5 T2: a When it happened that quotes the sentence about being served is rejected", why(T2_STORY, { fact: "whenHappened", value: "2026-11-13", quote: "I was handed a plaintiff's claim in person on November 13 2026." }) === "the day served is its own fact");
check("1.5 T2: the same with a phone's curly apostrophe", why(T2_STORY.replace("plaintiff's", "plaintiff’s"), { fact: "whenHappened", value: "2026-11-13", quote: "I was handed a plaintiff’s claim in person on November 13 2026." }) === "the day served is its own fact");
check("1.5 T2: the patio's month is read with the year the story's dates give it (July 2026)", why(T2_STORY, { fact: "whenHappened", value: "July 2026", quote: PATIO }) === "kept");
check("1.5 T2: never a year after the story's latest date (July 2027) or one the story never writes (July 2025)", ["July 2027", "July 2025"].every((value) => why(T2_STORY, { fact: "whenHappened", value, quote: PATIO }) !== "kept"));
const CANOE = "I paid $950 by credit card on Jan 8 2026 to Test Northern Gear Inc. They stopped answering my emails after Feb 1 and the tracking number does not work.";
check("1.5 a bare month after the story's latest dated month is asked, not given a year (\"after Feb 1\" beside Jan 8 2026)", why(CANOE, { fact: "whenHappened", value: "February 2026", quote: "They stopped answering my emails after Feb 1" }) !== "kept");
check("1.5 a bare month is never given a year the story does not write (September 2025)", why(T2_STORY, { fact: "whenHappened", value: "September 2025", quote: PATIO }) !== "kept");
// Review of #762: a story told in order, the month before a date that comes before it, is of an earlier year the story
// never writes (October 2025 here); neither year is guessed.
const FENCE = "I built the fence at 4 Test Lane in October and she never paid. I sent a demand letter on January 15, 2026. I filed my claim on March 2, 2026 and the settlement conference is November 3, 2026.";
check("1.5 a bare month written before an earlier dated month is not given the later year (fence in October, letter January 15, 2026)", why(FENCE, { fact: "whenHappened", value: "October 2026", quote: "I built the fence at 4 Test Lane in October and she never paid." }) !== "kept");
// Second review of #762: a later month written with no year ("In January", "On January 15"), and a flashback (a dated
// letter written before "the fence I built in October"), leave the year open just the same.
const SERVED_FIRST = "I was served on November 20 2026. I built the fence for him in October. In January I sent a demand letter. Trial is set for March 3 2027.";
check("1.5 a bare month with an earlier month named without a year (October, then In January) is asked", why(SERVED_FIRST, { fact: "whenHappened", value: "October 2026", quote: "I built the fence for him in October." }) !== "kept");
check("1.5 the same with a day and month and no year (On January 15)", why(SERVED_FIRST.replace("In January", "On January 15"), { fact: "whenHappened", value: "October 2026", quote: "I built the fence for him in October." }) !== "kept");
check("1.5 a flashback is asked: a dated letter before \"the fence I built for him in October\"", why("On January 15 2026 I sent a demand letter about the fence I built for him in October. The hearing is March 3 2027.", { fact: "whenHappened", value: "October 2026", quote: "I sent a demand letter about the fence I built for him in October." }) !== "kept");
// Third review of #762: the search for an earlier month reads loosely (a month before a name, after "around" or
// "during", with a possessive), and words that say the year turned leave it open too; "it may have cracked" is no May.
const earlierMonthShapes = ["In January Grace sent me a demand letter.", "In Jan Grace sent a letter.", "In May Grace sent me a demand letter.", "Around March he sent me a demand letter.", "During May he sent me a demand letter.", "In January's cold the posts heaved."];
check("1.5 an earlier month the strict reader would skip still leaves the year open (\"In January Grace sent\", \"Around March\", \"During May\")", earlierMonthShapes.every((sentence) => why(`I was served on November 20 2026. I built the fence for him in October. ${sentence} The hearing is March 3 2027.`, { fact: "whenHappened", value: "October 2026", quote: "I built the fence for him in October." }) !== "kept"));
check("1.5 words that say the year turned leave it open (\"last year in October\", \"a year later\")", ["I built the fence for him last year in October.", "I built the fence for him in October. It fell a year later in November."].every((sentence) => why(`I was served on November 20 2026. ${sentence} The hearing is March 3 2027.`, { fact: "whenHappened", value: "October 2026", quote: sentence.split(". ")[0].replace(/\.?$/, ".") }) !== "kept"));
// Fourth review of #762: "That May" is a month, not the verb; a later time of year no month word gives, and "a few years".
check("1.5 the year is left open by \"That May\", a season, Christmas, New Year, \"1/15\" and \"a few years later\"", ["That May he sent me a demand letter.", "In the spring the posts heaved.", "At Christmas he sent me a demand letter.", "After New Year's he sent me a demand letter.", "On 1/15 he sent me a demand letter.", "A few years later the posts heaved."].every((sentence) => why(`I was served on November 20 2026. I built the fence for him in October. ${sentence} The hearing is March 3 2027.`, { fact: "whenHappened", value: "October 2026", quote: "I built the fence for him in October." }) !== "kept"));
// The live T2 story in full (docs/acceptance/small-claims-journeys.md), with each wording the reading has given in full runs:
// "July 2026" (48970274544), "July 2026; alleged cracking by September 2026" (48968216805), "July–September 2026"
// (48974019370). Each holds July 2026.
const T2_FULL = "I run a small landscaping business, Ruiz Landscaping, it's just me. I was handed a plaintiff's claim in person on November 13 2026. Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September. I told her in writing not to skip the second gravel layer and she emailed me to confirm to skip it anyway. The gravel base and the concrete were done by my subcontractor Stoneline Concrete Ltd., who gave a two year warranty on their work. I filed my defence on December 2. Now I got a notice of settlement conference for February 9 2027 at 1:30. I think if anyone owes her it's Stoneline, not me. What do I do now?";
const T2_QUOTE = "Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September.";
check("1.5 the live T2 story holds July 2026 from each wording the reading has given (a month, a first clause, a range)", ["July 2026", "July 2026; alleged cracking by September 2026", "July–September 2026", "July to September 2026", "July 2026 to September 2026", "July 2026 – September 2026"].every((value) => keptValue(T2_FULL, { fact: "whenHappened", value, quote: T2_QUOTE }) === "July 2026"));
// "July 2026 to September 2026" (full runs 49050884339, 49050913710: page 1 asked T2's date): a year after each month. The
// first month keeps its own year; years out of order, or a range across a year with no first year, are never read.
check("1.5 a range with a year after each month starts at its first month and year", startOfMonthRange("July 2026 to September 2026") === "July 2026" && startOfMonthRange("November 2026 to February 2027") === "November 2026" && startOfMonthRange("September 2026 to July 2026") === null && startOfMonthRange("February 2027 to November 2026") === null && startOfMonthRange("November to February 2027") === null);
check("1.5 a range that crosses a year is never read as its first month (\"November–February 2027\")", !["November 2026", "November 2027"].includes(String(keptValue(T2_FULL, { fact: "whenHappened", value: "November–February 2027", quote: T2_QUOTE }))));
check("1.5 T2 with \"it may have cracked\" still keeps July 2026 (\"may\" the verb is no earlier month)", why(T2_STORY.replace("cracked by the end of September", "may have cracked by the end of September"), { fact: "whenHappened", value: "July 2026", quote: PATIO.replace("cracked by the end of September", "may have cracked by the end of September") }) === "kept");
check("1.5 a bare month is never after today (the deck in February, a trial set in 2099)", why("The deck at 4 Test Lane was built in February and it rotted. The trial is set for March 3, 2099.", { fact: "whenHappened", value: "February 2099", quote: "The deck at 4 Test Lane was built in February and it rotted." }) !== "kept");
check("1.5 the bare month is read for When it happened only: a claim's issue date or a completion date needs its year written", ["claimIssuedDate", "completionDate"].every((fact) => why(T2_STORY, { fact, value: "July 2026", quote: PATIO }) !== "kept"));
check("1.5 the first-clause rule is for When it happened only: a completion date with a second date is refused whole", why("We signed on May 1, 2026; the work was to be done by August 2026.", { fact: "completionDate", value: "May 2026; work to be done by August 2026", quote: "We signed on May 1, 2026;" }) !== "kept");
// Full run 48965862783 (#762's first try): the prompt's examples ("the money not paid") made the reading give a loan's due
// day as When it happened (story 8: June 1 for a loan made March 3; 8b: April 30 for January). The reading's prompt names
// only what the fact is not (the day served); these two keep the loan's own day through the check.
check("1.5 story 8: the loan's day is kept", why("My neighbour Jordan Testfield borrowed $4,000 from me on March 3, 2026 and promised to pay it back by June 1, 2026.", { fact: "whenHappened", value: "2026-03-03", quote: "borrowed $4,000 from me on March 3, 2026" }) === "kept");
check("1.5 the reading's prompt gives no examples that point at a due day (the money not paid)", !/money not paid/.test(READ_FACTS.whenHappened.means) && /never the day the person was served/.test(READ_FACTS.whenHappened.means));
const servedAt = (text: string) => servedDateAt(text, text.indexOf("2026"));
check("1.5 the served-words rule reads being handed, given or getting the papers", ["I was handed a plaintiff's claim in person on November 13 2026.", "I was handed court papers on May 5, 2026.", "A sheriff handed me papers on May 5, 2026.", "He gave me the claim on May 5, 2026.", "I was given the claim on May 5, 2026.", "I received the plaintiff's claim on May 5, 2026."].every(servedAt));
check("1.5 the served-words rule never reads handing the papers in, or other things handed over", !["I handed the papers to the clerk on May 5, 2026.", "I handed in my defence on May 5, 2026.", "I handed the papers to the process server on May 5, 2026.", "She handed me a cheque on May 5, 2026."].some(servedAt));
const twice = checkedStated([{ fact: "amount", value: "$4,000", quote: "my neighbour borrowed $4,000 from me" }, { fact: "amount", value: "$4,000", quote: "I want my $4,000 back." }], STORY);
check("4. each fact is read once", twice.kept.length === 1 && twice.rejected[0]?.why === "fact already read", JSON.stringify(twice));

// 5: every journey story's stated amount, quoted from its own sentence.
const journeys = journeysOf(readFileSync(DOC, "utf8"));
const withAmount = journeys.filter((journey) => journey.stated?.amount);
const bad: string[] = [];
for (const journey of withAmount) {
  const pattern = new RegExp(journey.stated.amount, "i");
  const sentence = sentences(journey.story).map((line) => line.trim()).find((line) => pattern.test(line));
  const written = sentence ? pattern.exec(sentence)![0] : "";
  if (!sentence || !written) { bad.push(`${journey.id}: no sentence holds its amount`); continue; }
  const amount = written.startsWith("$") ? written : `$${written}`;
  if (why(journey.story, { fact: "amount", value: amount, quote: sentence }) !== "kept") bad.push(`${journey.id}: the story's own amount was rejected`);
  const off = `$${(Number(amount.replace(/[$,]/g, "")) + 1).toLocaleString("en-CA")}`;
  if (why(journey.story, { fact: "amount", value: off, quote: sentence }) === "kept") bad.push(`${journey.id}: ${off} was kept`);
}
check(`5. every journey story with an amount (${withAmount.length}): its own amount is kept, one dollar off is rejected`, withAmount.length >= 5 && bad.length === 0, bad.join("; "));

// 6: the list the reading is given.
const listed = readFactsCatalogue().split("\n").map((line) => line.split(":")[0]);
// Every name the reading reads, it reads by label (11b): the other side, the someone else an own claim may be against
// (Part 3.7), and since the T4 round of 20 Dec 2026 (item 1: "READ EVERY PARTY DETAIL THE STORY GIVES ... Names, addresses,
// phones and emails are hidden from the AI as now; code puts the real values back") the person's own name and the other
// side's business name. A child's name is never a fact the reading reads. Every fact of type "name", and every street,
// postal code, phone and email fact, tells the model a label in square brackets is the value to copy.
const labelled = Object.entries(READ_FACTS).filter(([fact, { type }]) => type === "name" || /Street$|PostalCode$|Phone$|Email$/.test(fact));
const notByLabel = labelled.filter(([, { means }]) => !/square brackets/.test(means)).map(([fact]) => fact);
check("6. the reading's list names every fact the checker reads, and reads every name, street, postal code, phone and email only by label", JSON.stringify(listed) === JSON.stringify(Object.keys(READ_FACTS)) && labelled.length >= 10 && notByLabel.length === 0 && !listed.some((fact) => /child/i.test(fact)), `not by label: ${notByLabel.join(", ")}`);

// 7: the page's record (useFlowRecord: withStoryStated over the saved reading), signed in: a checked fact of the reading
// wins over the rules reader, an unchecked one is never used, and page 1's reader (storyReadOf) reads the same.
const DANA = "I hired Dana to rebuild my deck for $4,000 and paid half up front. She left it unfinished with uneven boards. A contractor says fixing it will cost $2,500. Dana is now suing me in Small Claims for the other $2,000. I think she owes me money back for the repair and the half I paid.";
const recordWith = (stated: unknown[]) => {
  const sections = { story: { text: DANA }, home: { readFrom: DANA, understood: { understanding: { stated, kinds: [] } } } };
  const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000615", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
  return withStoryStated(base, { story: DANA, reading: readingOfSections(sections, DANA), signedIn: true });
};
const good = recordWith([{ fact: "amount", value: "$2,000", quote: "Dana is now suing me in Small Claims for the other $2,000." }, { fact: "evidence", value: "photos", quote: "I have photos of the boards she left behind." }]);
check("7. a checked fact of the reading is the record's (the amount claimed against them, $2,000)", /2,?000/.test(String(good.amount?.value ?? "")) && good.readStated?.amount?.value === "$2,000", JSON.stringify(good.amount));
check("7. an entry the checks reject is never kept (its quote is not in the story)", !good.readStated?.evidence, JSON.stringify(good.readStated));
check("7. page 1's reader reads the same value", JSON.stringify(storyReadOf(good).amount?.value) === JSON.stringify("$2,000"));
const invented = recordWith([{ fact: "amount", value: "$9,999", quote: "Dana is now suing me in Small Claims for the other $2,000." }]);
check("7. an invented amount is never the record's: the rules reader's stands", !invented.readStated?.amount && !/9,?999/.test(String(invented.amount?.value ?? "")), JSON.stringify(invented.amount));

// 8: "missing facts come back as fact ids", kept on the record; and a fact the story states is never asked (owner): the
// list never takes away a value a reader found in the story (the live run of 2 Dec 2026, 14:00: the reading called a stated
// $950 and a stated $5,200 unclear, and page 1 asked them again; this check said the opposite and was wrong).
const recordMissing = (stated: unknown[], missing: unknown[]) => {
  const sections = { story: { text: STORY }, home: { readFrom: STORY, understood: { understanding: { stated, missing, kinds: [] } } } };
  const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000616", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
  return withStoryStated(base, { story: STORY, reading: readingOfSections(sections, STORY), signedIn: true });
};
const unclearAmount = recordMissing([], ["amount", "not-a-fact"]);
check("8. an amount the story states is still held when the reading marks it unclear (a stated fact is never asked)", /4,?000/.test(String(unclearAmount.amount?.value ?? "")) && Boolean(storyReadOf(unclearAmount).amount), JSON.stringify(unclearAmount.amount));
check("8. the unclear list keeps only ids of the fact list", JSON.stringify(unclearAmount.readUnclear) === JSON.stringify(["amount"]), JSON.stringify(unclearAmount.readUnclear));
check("8. with nothing marked unclear, the rules reader still reads it (reading first, rules second: owner, 8 Dec 2026)", Boolean(storyReadOf(recordMissing([], [])).amount));

// 9. The Libel and Slander Act's notice and time limit only for a newspaper or a broadcast (site owner, 2 Dec 2026; s. 7):
// the reading's checked yes/no reaches page 2's results (scResults reads it from the record), a private message never.
{
  const KIND = "sc-claim-defamation-libel-slander";
  const resultsFor = (text: string, stated: unknown[]) => {
    const sections = { story: { text }, home: { readFrom: text, understood: { understanding: { stated, kinds: [] } } } };
    const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000617", courtPath: "small-claims", revision: "r", sections: { ...sections, situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": KIND } } } } as unknown as Checkpoint);
    const record = withStoryStated(base, { story: text, reading: readingOfSections(sections, text), signedIn: true });
    return scResults(record);
  };
  const libelItems = (results: ReturnType<typeof scResults>) => [...results.elements, ...results.considerations, ...results.notes].filter((line) => /six weeks|three months|newspaper|broadcast/i.test(`${line.name} ${line.text}`));
  const PAPER = "On May 3, 2026 the Test Valley Gazette newspaper printed that I stole from my employer. It is false. I want $8,000.";
  const TEXT = "On May 3, 2026 my neighbour texted my sister that I stole from my employer. It is false. I want $8,000.";
  const paper = resultsFor(PAPER, [{ fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "the Test Valley Gazette newspaper printed that I stole from my employer" }]);
  check("9. a newspaper story the reading states as one shows the newspaper and broadcast libel items", libelItems(paper).length > 0, JSON.stringify(libelItems(paper).map((line) => line.name)));
  const text = resultsFor(TEXT, [{ fact: "publishedInNewspaperOrBroadcast", value: "No", quote: "my neighbour texted my sister that I stole from my employer" }]);
  check("9. a private text message never shows them", libelItems(text).length === 0, JSON.stringify(libelItems(text).map((line) => line.name)));
  const claimed = resultsFor(TEXT, [{ fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "my neighbour texted my sister that I stole from my employer" }]);
  check("9. a \"Yes\" whose quote names no newspaper or broadcast is not kept, and shows nothing", libelItems(claimed).length === 0, JSON.stringify(libelItems(claimed).map((line) => line.name)));

  // 11. A yes/no fact the checks do not keep is asked on page 1 (owner, 2 Dec 2026), and the answer given there decides page 2.
  const recordOf = (text: string, stated: unknown[], answers: Record<string, string> = {}) => {
    const sections = { story: { text }, home: { readFrom: text, understood: { understanding: { stated, kinds: [] } } } };
    const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000618", courtPath: "small-claims", revision: "r", sections: { ...sections, situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": KIND, ...answers } } } } as unknown as Checkpoint);
    return withStoryStated(base, { story: text, reading: readingOfSections(sections, text), signedIn: true });
  };
  const asksNewspaper = (record: ReturnType<typeof recordOf>) => missingFacts(record, "questions").some((item) => item.field === NEWSPAPER_QUESTION);
  const rejectedYes = recordOf(TEXT, [{ fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "my neighbour texted my sister that I stole from my employer" }]);
  check("11. a newspaper \"Yes\" the quote does not show is asked on page 1", asksNewspaper(rejectedYes) && storyAnswers(rejectedYes)[NEWSPAPER_QUESTION] === undefined, JSON.stringify(storyAnswers(rejectedYes)));
  const keptYes = recordOf(PAPER, [{ fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "the Test Valley Gazette newspaper printed that I stole from my employer" }]);
  check("11. a kept \"Yes\" is written as the person's answer, as read (never asked)", storyAnswers(keptYes)[NEWSPAPER_QUESTION] === "Yes", JSON.stringify(storyAnswers(keptYes)));
  const keptNo = recordOf(TEXT, [{ fact: "publishedInNewspaperOrBroadcast", value: "No", quote: "my neighbour texted my sister that I stole from my employer" }]);
  check("11. a kept \"No\" is written as \"No\" (until 2 Dec 2026 a read yes/no was always written as \"Yes\")", storyAnswers(keptNo)[NEWSPAPER_QUESTION] === "No", JSON.stringify(storyAnswers(keptNo)));
  const answeredYes = recordOf(TEXT, [], { [NEWSPAPER_QUESTION]: "Yes" });
  check("11. the person's own \"Yes\" on page 1 shows the newspaper and broadcast items on page 2", libelItems(scResults(answeredYes)).length > 0 && !asksNewspaper(answeredYes));
  const answeredNo = recordOf(PAPER, [{ fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "the Test Valley Gazette newspaper printed that I stole from my employer" }], { [NEWSPAPER_QUESTION]: "No" });
  check("11. the person's own answer wins over the reading's (CLAUDE.md s. 4)", libelItems(scResults(answeredNo)).length === 0);
}

// 10. Each yes/no fact is kept only when its quote itself shows the answer (owner, 2 Dec 2026), "Yes" and "No" alike: real
// quotes that are in the story but do not show the answer are rejected. PROPERTY: every yes/no fact of the list has its own
// check, shown by a quote that keeps "Yes" and one that keeps "No" (a new yes/no fact with no check is never kept, and
// fails here until it has one).
{
  const CASES: { fact: string; value: "Yes" | "No"; quote: string; kept: boolean }[] = [
    // (BIG TEST 1, item 7) The other side's own estimate: T3's sentences (a fixed contract price; another contractor's
    // estimate) never keep a "Yes"; the story of the deck billed over the estimate (Q1) does.
    { fact: "estimateFromOtherSide", value: "Yes", quote: "Before he started he gave me a written estimate of $5,000 for the whole job.", kept: true },
    { fact: "estimateFromOtherSide", value: "Yes", quote: "Another contractor, Ridgeback Contracting, inspected on July 22 and estimated $19,700 to finish and fix everything.", kept: false },
    { fact: "estimateFromOtherSide", value: "Yes", quote: "We signed a contract on March 3 for $32,000 including HST.", kept: false },
    { fact: "estimateFromOtherSide", value: "Yes", quote: "He never gave me a quote before he started.", kept: false },
    { fact: "estimateFromOtherSide", value: "No", quote: "We signed a contract on March 3 for $32,000 including HST.", kept: true },
    { fact: "estimateFromOtherSide", value: "No", quote: "He never gave me a quote before he started.", kept: true },
    { fact: "estimateFromOtherSide", value: "No", quote: "Before he started he gave me a written estimate of $5,000 for the whole job.", kept: false },
    { fact: "defenceFiled", value: "Yes", quote: "I filed my defence with the court on May 3, 2026.", kept: true },
    { fact: "defenceFiled", value: "Yes", quote: "I have been writing a defence but I am not sure what to say.", kept: false },
    { fact: "defenceFiled", value: "No", quote: "I have not filed a defence yet.", kept: true },
    { fact: "defenceFiled", value: "No", quote: "I was served with a claim on May 3, 2026.", kept: false },
    { fact: "defenceFiled", value: "No", quote: "I have been writing a defence but I am not sure what to say.", kept: false },
    { fact: "defenceFiled", value: "Yes", quote: "I filed my defence, but he has not replied.", kept: true },
    { fact: "noticeToContractor", value: "Yes", quote: "I emailed him and asked him to finish the work.", kept: true },
    { fact: "noticeToContractor", value: "Yes", quote: "My demand letter asked for my deposit back.", kept: true },
    { fact: "noticeToContractor", value: "Yes", quote: "Last week his company sent me a demand letter saying I owe them $2,000.", kept: false },
    { fact: "noticeToContractor", value: "No", quote: "I never told him about the leak before I hired someone else.", kept: true },
    { fact: "noticeToContractor", value: "No", quote: "He stopped coming in March 2026 with the work half done.", kept: false },
    { fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "the Test Valley Gazette newspaper printed that I stole from my employer", kept: true },
    { fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "He said he would write to the newspaper about it.", kept: false },
    { fact: "publishedInNewspaperOrBroadcast", value: "No", quote: "my neighbour texted my sister that I stole from my employer", kept: true },
    { fact: "publishedInNewspaperOrBroadcast", value: "No", quote: "He said terrible things about me on the radio.", kept: false },
    { fact: "publishedInNewspaperOrBroadcast", value: "No", quote: "None of it is true.", kept: false },
    { fact: "publishedInNewspaperOrBroadcast", value: "Yes", quote: "The Test Valley Gazette newspaper printed it, though none of it is true.", kept: true },
    { fact: "publishedInNewspaperOrBroadcast", value: "No", quote: "It was never printed in the newspaper; he only told my neighbours.", kept: true },
    // A party under 18 (round of 10 Dec 2026, Part 3.6): a child word or an age under 18; never an adult's age.
    { fact: "partyIsMinor", value: "Yes", quote: "the neighbour's son kicked his soccer ball through my front window", kept: true },
    { fact: "partyIsMinor", value: "Yes", quote: "a 14-year-old flew his drone into my car", kept: true },
    { fact: "partyIsMinor", value: "Yes", quote: "My 30-year-old son lent him the money.", kept: false },
    { fact: "partyIsMinor", value: "Yes", quote: "He kicked a ball through my window.", kept: false },
    { fact: "partyIsMinor", value: "No", quote: "He is 45 years old and kicked a ball through my window.", kept: true },
    { fact: "partyIsMinor", value: "No", quote: "the neighbour's son kicked his soccer ball through my front window", kept: false },
    // A bankruptcy (F4, site owner 17 Dec 2026): named and not denied; "No" only when the quote denies one.
    { fact: "bankruptcy", value: "Yes", quote: "He declared bankruptcy in March and stopped paying.", kept: true },
    { fact: "bankruptcy", value: "Yes", quote: "He closed the business and stopped paying me.", kept: false },
    { fact: "bankruptcy", value: "Yes", quote: "He told me he has never been bankrupt.", kept: false },
    { fact: "bankruptcy", value: "No", quote: "He told me he has never been bankrupt.", kept: true },
    { fact: "bankruptcy", value: "No", quote: "He declared bankruptcy in March and stopped paying.", kept: false },
    // 18 or over (T4 round of 20 Dec 2026, item 1b): said of its own subject; never the other's age for the person.
    { fact: "yourOver18", value: "Yes", quote: "I am an individual, not a business, I am over 18, and I don't have a lawyer or anyone representing me.", kept: true },
    { fact: "yourOver18", value: "Yes", quote: "He is over 18.", kept: false },
    { fact: "yourOver18", value: "No", quote: "I am 16 years old and my neighbour broke my bike.", kept: true },
    { fact: "yourOver18", value: "No", quote: "I am over 18 and live in Barrie.", kept: false },
    { fact: "otherPartyOver18", value: "Yes", quote: "He is over 18.", kept: true },
    { fact: "otherPartyOver18", value: "Yes", quote: "I am over 18 and he broke my fence.", kept: false },
    { fact: "otherPartyOver18", value: "No", quote: "He is under 18, the boy next door.", kept: true },
    { fact: "otherPartyOver18", value: "No", quote: "He is over 18.", kept: false },
    // Charged over the other side's estimate (fix list of 22 Dec 2026, item 5): both the estimate and a higher charge in the
    // quote; never another business's estimate, a fixed price or an estimate the story says was never given.
    { fact: "estimateExceeded", value: "Yes", quote: "They gave me a written estimate of $680 and then charged me $2,140.", kept: true },
    { fact: "estimateExceeded", value: "Yes", quote: "Another mechanic gave me an estimate of $6,850 and charged me $7,000.", kept: false },
    { fact: "estimateExceeded", value: "Yes", quote: "He never gave me a quote and charged me $2,000.", kept: false },
    { fact: "estimateExceeded", value: "Yes", quote: "I paid the invoice by credit card.", kept: false },
    { fact: "estimateExceeded", value: "No", quote: "They gave me a quote of $500 and charged exactly the quote.", kept: true },
    { fact: "estimateExceeded", value: "No", quote: "They gave me a written estimate of $680 and then charged me $2,140.", kept: false },
    // The person's own filed claim served (item 5): their own service said, or the story saying it is not served yet.
    { fact: "claimServed", value: "Yes", quote: "I served him with the claim on November 3.", kept: true },
    { fact: "claimServed", value: "Yes", quote: "I filed the claim at the courthouse.", kept: false },
    { fact: "claimServed", value: "Yes", quote: "The claim has not been served yet.", kept: false },
    { fact: "claimServed", value: "No", quote: "I filed the claim but it has not been served yet.", kept: true },
    { fact: "claimServed", value: "No", quote: "I served him with the claim on November 3.", kept: false },
    // The notice facts (owner's item B2, 1 Jan 2027): each named by the quote; "No" only when the quote says so.
    { fact: "injuryOnPublicWay", value: "Yes", quote: "I tripped on a broken sidewalk on Elm Street and broke my wrist.", kept: true },
    { fact: "injuryOnPublicWay", value: "Yes", quote: "I slipped on ice at the entrance of the grocery store.", kept: false },
    { fact: "injuryOnPublicWay", value: "No", quote: "I slipped on ice at the entrance of the grocery store.", kept: true },
    { fact: "injuryOnPublicWay", value: "No", quote: "I tripped on a broken sidewalk on Elm Street and broke my wrist.", kept: false },
    { fact: "municipalityKeepsWay", value: "Yes", quote: "The City of Ottawa never fixed the sidewalk.", kept: true },
    { fact: "municipalityKeepsWay", value: "Yes", quote: "I tripped on a broken sidewalk on Elm Street and broke my wrist.", kept: false },
    { fact: "municipalityKeepsWay", value: "No", quote: "The walkway is the landlord's property and he never cleared it.", kept: true },
    { fact: "municipalityKeepsWay", value: "No", quote: "The City of Ottawa never fixed the sidewalk.", kept: false },
    { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on ice at the entrance of the grocery store and hurt my back.", kept: true },
    { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on a wet floor inside the store and hurt my back.", kept: false },
    { fact: "snowOrIceInjury", value: "No", quote: "There was no ice, the floor had just been mopped.", kept: true },
    { fact: "snowOrIceInjury", value: "No", quote: "I slipped on ice at the entrance of the grocery store and hurt my back.", kept: false },
    { fact: "againstOntarioGovernment", value: "Yes", quote: "I am suing the Ministry of Transportation for the damage to my car.", kept: true },
    { fact: "againstOntarioGovernment", value: "Yes", quote: "I am suing my landlord for the damage to my car.", kept: false },
    { fact: "againstOntarioGovernment", value: "No", quote: "The company I am suing is not part of the government.", kept: true },
    { fact: "againstOntarioGovernment", value: "No", quote: "I am suing the Ministry of Transportation for the damage to my car.", kept: false },
  ];
  for (const item of CASES) {
    const result = why(item.quote, { fact: item.fact, value: item.value, quote: item.quote });
    const expected = item.kept ? "kept" : "the quote does not show the answer";
    check(`10. ${item.fact} "${item.value}" ${item.kept ? "kept" : "rejected"}: "${item.quote}"`, result === expected, `got: ${result}`);
  }
  // The s. 10 answer told over several sentences (the owner's Chrome test of M-1, 28 Dec 2026, item A): the estimate's own
  // sentence quoted, the charge over it a few sentences on. The story's passage from one through the other is kept as the
  // quote; never another business's later figure, never a charge too far from the estimate to be about it.
  {
    const estimate = "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me.";
    const over = (between: string, charge: string) => `${estimate} ${between} ${charge}`;
    const kept = (story: string) => checkedStated([{ fact: "estimateExceeded", value: "Yes", quote: estimate }], story).kept[0]?.quote ?? null;
    const m1 = over("We both signed it. It says the crew wraps and protects furniture. The move was on September 12, 2026.", "That day they charged me $2,490.00, which is $640.00 more than the estimate.");
    check("10. s. 10 answer: the estimate's sentence through the charge's, three sentences on, kept as the quote", kept(m1) === m1, String(kept(m1)));
    check("10. s. 10 answer: a later estimate and charge from another business is not the other side's", kept(over("The dresser broke.", "Another company gave me an estimate of $400 and charged me $520.")) === null);
    const far = over("One. Two words here. Three words here. Four words here. Five words here.", "That day they charged me $2,490.00, which is $640.00 more than the estimate.");
    check("10. s. 10 answer: a charge more than four sentences after the estimate is not read as over it", kept(far) === null, String(kept(far)));
    check("10. s. 10 answer: the estimate's sentence with no charge after it is still rejected", kept(`${estimate} We both signed it.`) === null);
  }
  const yesNo = Object.entries(READ_FACTS).filter(([, { type }]) => type === "yes-no").map(([fact]) => fact);
  const covered = yesNo.filter((fact) => ["Yes", "No"].every((value) => CASES.some((item) => item.fact === fact && item.value === value && item.kept && quoteShowsAnswer(fact, value, item.quote))));
  check(`10. every yes/no fact of the list (${yesNo.length}) has its own check, keeping a shown "Yes" and a shown "No"`, yesNo.length >= 3 && covered.length === yesNo.length, `no check: ${yesNo.filter((fact) => !covered.includes(fact)).join(", ")}`);
  check("10. a yes/no fact with no check of its own is never kept", !quoteShowsAnswer("syntheticYesNoNeverChecked", "Yes", "I filed it and told everyone"));
}

// 11b. The other side by name (3 Dec 2026: the local name reader missed or mistook it in 5 of 24 stories). The model picks
// who by label and the name is put back; code keeps it only as a name the story writes in the quote.
{
  const SEVENTEEN = "I got served with a Plaintiff's Claim on Nov. 2, 2026. My ex-roommate Sam Testlender says I owe him $2,300 from a loan, but the money was a gift for my birthday.";
  const keep = (value: string, quote: string) => checkedStated([{ fact: "otherParty", value, quote }], SEVENTEEN).kept.length === 1;
  check("11b. the other side's name written in the story and its quote is kept", keep("Sam Testlender", "My ex-roommate Sam Testlender says I owe him $2,300 from a loan"));
  check("11b. a relationship word is never kept as the other side", !keep("my ex-roommate", "My ex-roommate Sam Testlender says I owe him $2,300 from a loan"));
  check("11b. a label left unrestored is never kept", !keep("[name 1]", "My ex-roommate [name 1] says I owe him $2,300 from a loan"));
  check("11b. a name the story does not write is never kept", !keep("Sam Lender", "My ex-roommate Sam Testlender says I owe him $2,300 from a loan"));
}

// 12. The story's own words (owner, 2 Dec 2026, item 1, rule (r): never the model's wording). Changed 3 Dec 2026: holding
// every words fact as its whole sentence showed the sentence's other facts under the fact's label (recorded reading of story
// 9: "What you want" read "finish or refund me", and the page showed "I emailed them three times asking them to finish or
// refund me."; the review of 3 Dec, D2). Now: a value the story writes word for word is held as written; else a short
// sentence; else the checked quote. Whatever a reading worded, the held words are the story's own and hold the value.
{
  const NINE = "I hired Test Fakebuild Contracting Inc. to renovate my kitchen for $12,000. I emailed them three times asking them to finish or refund me.";
  const wants = checkedStated([{ fact: "wants", value: "finish or refund me", quote: "I emailed them three times asking them to finish or refund me." }], NINE).kept[0];
  check("12. a short value in a sentence about something else is held as the story writes it, not the sentence", wants ? heldValueOf(wants, NINE) === "finish or refund me" : false, wants ? heldValueOf(wants, NINE) : "not kept");
  const LONG = "In October 2026 I started a Small Claims case in Peterborough against my former roommate, Test Dale Morrow, for $1,800 for a TV he broke and for the cost of cleaning the carpet afterwards.";
  const QUOTE = "for $1,800 for a TV he broke and for the cost of cleaning the carpet afterwards";
  const long = checkedStated([{ fact: "wants", value: "TV he broke, $1,800", quote: QUOTE }], LONG).kept[0];
  check("12. a value not written word for word is held in the reading's own words (its quote kept as the source), never a whole sentence", Boolean(long) && LONG.split(/\s+/).length > HELD_SENTENCE_WORDS && heldValueOf(long!, LONG) === "TV he broke, $1,800" && long!.quote === LONG, long ? `${heldValueOf(long, LONG)} | ${long.quote}` : "not kept");
  // The source is the whole story sentence the quote touches, never the quote cut mid-sentence (T4 item 6, site owner,
  // 20 Dec 2026; Big Test 1 item 5): QUOTE is part of LONG, so LONG is kept as the source while the held value stays the
  // reading's own words.
}
{
  const KITCHEN = "I hired Test Brightline Kitchens to renovate my kitchen in Ottawa. In March 2026 I paid them a $12,500 deposit by e-transfer. They never started the work.";
  const held = (value: string, quote: string) => withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000631", courtPath: "small-claims", revision: "r", sections: { story: { text: KITCHEN }, home: { readFrom: KITCHEN, understood: { understanding: { stated: [{ fact: "paymentHistory", value, quote }], kinds: [] } } } } } as unknown as Checkpoint), { story: KITCHEN, reading: readingOfSections({ story: { text: KITCHEN }, home: { readFrom: KITCHEN, understood: { understanding: { stated: [{ fact: "paymentHistory", value, quote }], kinds: [] } } } }, KITCHEN), signedIn: true }).readStated?.paymentHistory?.value;
  const one = held("$12,500 deposit by e-transfer", "I paid them a $12,500 deposit by e-transfer");
  const two = held("In March 2026 I paid them a $12,500 deposit by e-transfer.", "In March 2026 I paid them a $12,500 deposit by e-transfer.");
  // Each reading's held words are the story's own, word for word, and hold the checked value (never the model's wording).
  const own = (words: string | undefined) => Boolean(words) && KITCHEN.includes(words!.replace(/[.]$/, "")) && words!.includes("$12,500 deposit by e-transfer");
  check("12. two readings that word a fact differently both hold the story's own words with the value", own(one) && own(two), `${one} | ${two}`);
  const amount = checkedStated([{ fact: "amount", value: "$12,500", quote: "I paid them a $12,500 deposit" }], KITCHEN).kept[0];
  check("12. an amount keeps its checked value (only words facts take the sentence)", amount ? heldValueOf(amount, KITCHEN) === "$12,500" : false);
}
{
  const FALL = "I slipped on a wet floor at a store. I missed 3 days of work at $150 a day. I want to claim $5,000 for pain and suffering, $450 lost wages and $18.45 for medicine.";
  const totalOf = (line: string, signedIn = true) => withStoryStated({ ...caseFileOf(null), storyText: FALL }, { story: FALL, reading: { facts: [{ label: "Total sought", value: line }] } as never, signedIn });
  const added = totalOf("$5,468.45, including $5,000 for pain and suffering");
  const sentence = "I want to claim $5,000 for pain and suffering, $450 lost wages and $18.45 for medicine.";
  check("13. a total the story's own amounts add up to is held, in the story's own sentence", added.amount?.value === 5468.45 && slotText(added.amount, (iso) => iso) === "$5,468.45" &&added.amount?.source?.kind === "story" && (added.amount?.source as { quote?: string } | undefined)?.quote === sentence, JSON.stringify(added.amount));
  check("13. page 1 reads the same total from the record", storyReadOf(added).amount?.value === "$5,468.45", JSON.stringify(storyReadOf(added).amount));
  const madeUp = totalOf("$7,777.77");
  check("13. a total the story's amounts do not add up to is never held", !madeUp.amount?.value && !madeUp.readStated?.amount && !storyReadOf(madeUp).amount, JSON.stringify(madeUp.amount));
  check("13. a guest's reading gives no total", !totalOf("$5,468.45", false).amount?.value);
}

// 14. B0, the site owner's live test of 8 Dec 2026 (story b0): the reading's values for a story written plainly are kept.
{
  const B0 = "i did some work for a client and they refuse to pay me the 4000 they owe me. i started work on november3 2026 and we signed a contract the day before for the amount of 6000 to complete bathroom renovations. she said she is not happy with the look of the toiles but there is nothing wrong with them and she picked them. she gave me 2000 to start the job as a deposit and its been 2 weeks sinse ive finished and she is just answering me now saying she doesnt want to pay because she doesnt like the tiles.";
  const result = checkedStated([
    { fact: "amount", value: "$4,000", quote: "they refuse to pay me the 4000 they owe me" },
    { fact: "whenHappened", value: "2026-11-03", quote: "i started work on november3 2026" },
    { fact: "wants", value: "the $4,000 they owe", quote: "they refuse to pay me the 4000 they owe me" },
  ], B0);
  const kept = Object.fromEntries(result.kept.map((entry) => [entry.fact, entry.value]));
  check("14. an amount written with no \"$\" is kept when its quote is about money (\"pay me the 4000 they owe me\")", kept.amount === "$4,000", JSON.stringify(result.rejected));
  check("14. a day written with no space (\"november3 2026\") is kept as that day", kept.whenHappened === "2026-11-03", JSON.stringify(result.rejected));
  check("14. a figure is one word whatever its \"$\" or commas (\"the $4,000 they owe\" in \"pay me the 4000 they owe me\")", kept.wants === "the $4,000 they owe", JSON.stringify(result.rejected));
  const year = checkedStated([{ fact: "amount", value: "2026", quote: "i started work on november3 2026 and we signed" }], B0);
  check("14. a year beside a month is never an amount", year.kept.length === 0);
  const noMoney = checkedStated([{ fact: "amount", value: "$32", quote: "we finished the 32 tiles on the floor" }], "we finished the 32 tiles on the floor and left.");
  check("14. a figure the story gives is the reading's to understand (32 tiles as an amount is the reading's call, confirmed by the person)", noMoney.kept.length === 1);
  const notGiven = checkedStated([{ fact: "amount", value: "$320", quote: "we finished the 32 tiles on the floor" }], "we finished the 32 tiles on the floor and left.");
  check("14. a figure the story never gives, nor follows from its figures, is never an amount", notGiven.kept.length === 0);
  // The kind: the reading's first kind on the site's list is written, "from your story, not yet confirmed" (site owner's
  // round of 15 Dec 2026, E6; until then only a single kind was, because run 48231823936 on #713 had story 13's first kind
  // wrong). Real kinds on the site's list, so the check cannot pass by a kind being filtered out.
  const kindRecord = (kinds: string[]) => {
    const sections = { story: { text: B0 }, home: { readFrom: B0, understood: { understanding: { stated: [], missing: [], kinds } } } };
    return withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000617", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint), { story: B0, reading: readingOfSections(sections, B0), signedIn: true });
  };
  const several = storyAnswers(kindRecord(["sc-claim-unpaid-debt-services", "sc-claim-business-to-business-invoice"]));
  check("14. a reading naming several kinds writes its first (its best fit), for the person to confirm", several["sc-orient-dispute-category"] === "sc-claim-unpaid-debt-services", JSON.stringify(several));
  const unknownFirst = storyAnswers(kindRecord(["no-such-kind", "sc-claim-business-to-business-invoice"]));
  check("14. a kind not on the site's list is passed over: the first one on the list is written", unknownFirst["sc-orient-dispute-category"] === "sc-claim-business-to-business-invoice", JSON.stringify(unknownFirst));
  check("14. a reading naming no kind writes none: page 1 asks", storyAnswers(kindRecord([]))["sc-orient-dispute-category"] === undefined);
  const one = storyAnswers(kindRecord(["sc-claim-homeowner-wont-pay-contractor"]));
  check("14. a reading naming one kind writes it", one["sc-orient-dispute-category"] === "sc-claim-homeowner-wont-pay-contractor", JSON.stringify(one));

  // 15. B0, the site owner's answer 4 (8 Dec 2026): the paid and agreed figures as figures, each with its quote, on page 2's
  // list (reviewLines) and the case page's (storyLines), both from the record's one copy (storyStated).
  const PRICE_QUOTE = "we signed a contract the day before for the amount of 6000 to complete bathroom renovations.";
  const PAID_QUOTE = "she gave me 2000 to start the job as a deposit";
  const figureRecord = (stated: unknown[]) => {
    const held = { story: { text: B0 }, home: { readFrom: B0, understood: { understanding: { stated, missing: [], kinds: [] } } } };
    return withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000618", courtPath: "small-claims", revision: "r", sections: held } as unknown as Checkpoint), { story: B0, reading: readingOfSections(held, B0), signedIn: true });
  };
  const figures = figureRecord([{ fact: "contractPrice", value: "6000", quote: PRICE_QUOTE }, { fact: "amountPaid", value: "2000", quote: PAID_QUOTE }]);
  check("15. the contract price and the money paid are held as figures, each with its story quote", figures.storyStated?.contractPrice?.value === "$6,000" && figures.storyStated?.amountPaid?.value === "$2,000" && B0.includes(figures.storyStated?.contractPrice?.quote ?? "@") && B0.includes(figures.storyStated?.amountPaid?.quote ?? "@"), JSON.stringify(figures.storyStated));
  // Page 1 writes what the story states as the person's answers (storyAnswers); page 2 and the case page list the record.
  const afterPageOne = { ...figures, answers: { ...(figures.answers ?? {}), ...storyAnswers(figures) } };
  // The label each line shows (story b0's deposit, paid to the person: "Paid to you", the site owner's decision of 9 Dec 2026).
  const shownOnPageTwo = reviewLines(afterPageOne).flatMap((line) => (line.kind === "extra" ? [`${line.label}: ${line.words}`] : []));
  check("15. page 2 lists \"Contract price: $6,000\" and \"Paid to you: $2,000\"", shownOnPageTwo.includes("Contract price: $6,000") && shownOnPageTwo.includes("Paid to you: $2,000"), JSON.stringify(shownOnPageTwo));
  // Decision 1 (9 Dec 2026): the amount paid shows the story sentence it was read from, so who paid whom is clear.
  const paidSource = (reviewLines(afterPageOne).find((line) => line.kind === "extra" && line.fact === "amountPaid") as { source?: string } | undefined)?.source;
  const paidSourceCase = heldExtraLines(afterPageOne).find((line) => line.fact === "amountPaid")?.source;
  check("15. the amount paid carries its story sentence on page 2 and the case page, the same sentence", Boolean(paidSource) && paidSource === paidSourceCase && /she gave me 2000 to start the job as a deposit/i.test(paidSource ?? ""), JSON.stringify({ paidSource, paidSourceCase }));
  const b0Paid = reviewLines(afterPageOne).find((line) => line.kind === "extra" && line.fact === "amountPaid") as { label?: string } | undefined;
  check("22. decision: story b0's own story shows \"Paid to you\" (the other side paid the person)", b0Paid?.label === "Paid to you", JSON.stringify(b0Paid));
  check("15. a figure with no source rule shows no sentence (the contract price)", !(reviewLines(afterPageOne).find((line) => line.kind === "extra" && line.fact === "contractPrice") as { source?: string } | undefined)?.source);
  const shownOnCasePage = heldExtraLines(afterPageOne).map((line) => `${line.label}: ${line.value}`);
  check("15. the case page lists the same two lines in the same words", shownOnCasePage.includes("Contract price: $6,000") && shownOnCasePage.includes("Paid to you: $2,000"), JSON.stringify(shownOnCasePage));
  const invented = figureRecord([{ fact: "contractPrice", value: "6500", quote: PRICE_QUOTE }, { fact: "amountPaid", value: "2026", quote: "i started work on november3 2026 and we signed" }]);
  check("15. a figure its quote does not write, or a year, is never held", !invented.storyStated?.contractPrice && !invented.storyStated?.amountPaid, JSON.stringify(invented.storyStated));
  // 16. B0, the site owner's answer 3 (8 Dec 2026): the other party with no name, in the story's words, the same on every
  // page (otherPartyOf, which page 2, the case page, the printable case file and the overview read); no form box takes it.
  check("16. the story's words become the person's own (\"a client\" -> \"your client\", \"my landlord.\" -> \"your landlord\")", describedAsYours("a client") === "your client" && describedAsYours("my landlord.") === "your landlord");
  check("16. a name, a bracketed label or a sentence is never a description", describedAsYours("Jordan Testfield") === null && describedAsYours("[the other party]") === null && describedAsYours("the woman who hired me for the bathroom job last month") === null);
  const unnamed = figureRecord([{ fact: "otherPartyDescribed", value: "a client", quote: "i did some work for a client and they refuse to pay me the 4000 they owe me." }]);
  const unnamedOther = otherPartyOf(unnamed);
  check("16. no name given: every page's line reads \"Your client (name not given)\", and no form box takes it", unnamedOther.described === "Your client (name not given)" && !unnamedOther.held && unnamedOther.list.length === 0 && unnamedOther.words === "", JSON.stringify(unnamedOther));
  const named = { ...unnamed, parties: { ...unnamed.parties, recorded: true, list: [...unnamed.parties.list, { id: "other-1", side: "other" as const, details: { fullName: "Jordan Testfield" }, unsure: [] }] } };
  const namedOther = otherPartyOf(named);
  check("16. once a name is given, the name shows and the description does not", namedOther.held && namedOther.words === "Jordan Testfield" && namedOther.described === "", JSON.stringify(namedOther));

  // 17. The everywhere review of #713 (a separate agent, 9 Dec 2026): each case it proved wrong in the first version.
  const recordOf = (story: string, stated: unknown[], side?: "bringing" | "responding") => {
    const held = { story: { text: story }, home: { readFrom: story, understood: { understanding: { stated, missing: [], kinds: [] } } } };
    const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000619", courtPath: "small-claims", revision: "r", sections: held } as unknown as Checkpoint);
    const sided = side ? { ...base, side: { state: "answered" as const, value: side, confirmed: true } } : base;
    return withStoryStated(sided as typeof base, { story, reading: readingOfSections(held, story), signedIn: true });
  };
  const notMoney: [string, string][] = [["1504", "I paid for unit 1504 last spring."], ["15", "they charged 15% interest on it."], ["10234", "invoice 10234 was never paid."], ["416", "call me at 416 555 1234 about the money owed."], ["2019", "the 2019 truck I paid for broke down."], ["2023", "she paid me back in full 2023 and then stopped."]];
  // 9 Dec 2026: which figure is the money is the reading's understanding, grounded in the story; what stays is that a figure
  // the story never gives (nor follows from its figures) is rejected, and a year after a time word is never one.
  for (const [figure, sentence] of notMoney) check(`17. "${sentence}": ${Number(figure) * 7} (a figure the story never gives) is never an amount`, why(sentence, { fact: "amountPaid", value: String(Number(figure) * 7), quote: sentence }) === "value not in the quote");
  const both = "she paid a $500 deposit and still owes me 4000 for the job.";
  check("17. a bare amount beside a \"$\" figure is kept (\"... a $500 deposit and still owes me 4000\": 4000)", why(both, { fact: "amount", value: "4000", quote: both }) === "kept" && why(both, { fact: "amountPaid", value: "500", quote: both }) === "kept");
  const SUED = "They say I owe them 1800 for a TV I broke. The TV was already broken when I moved in. I want this thrown out.";
  const sued = recordOf(SUED, [{ fact: "amount", value: "1800", quote: "They say I owe them 1800 for a TV I broke." }, { fact: "wants", value: "the money they say I owe", quote: "They say I owe them 1800 for a TV I broke." }], "responding");
  check("17. the person being sued: what they want is never the sentence that states the claim against them", sued.wants.state !== "answered" || !/1800|owe them/i.test(String(sued.wants.value ?? "")), JSON.stringify(sued.wants));
  const suedOwn = recordOf(SUED, [{ fact: "wants", value: "I want this thrown out.", quote: "I want this thrown out." }], "responding");
  // Their own words are kept as THEIR fact, the outcome, the answer to page 1's outcome question (site owner, 20 Dec 2026,
  // A5: "comes only from their answer"; build spec S3), never as `wants`, which does not apply to them and no page shows.
  const ownOutcome = storyAnswers(suedOwn)["sc-defendant-outcome"] ?? "";
  check("17. the person being sued keeps their own outcome", /thrown out/i.test(ownOutcome) && suedOwn.wants.state !== "answered", JSON.stringify({ outcomeAnswer: ownOutcome, wants: suedOwn.wants }));
  check("17. ... and the claim against them is never their outcome", !/1800|owe them/i.test(storyAnswers(sued)["sc-defendant-outcome"] ?? ""), JSON.stringify(storyAnswers(sued)));
  const LANDLORD = "i did some work for my landlord Jordan Testfield and he never paid me the 900 he owes me.";
  const landlord = recordOf(LANDLORD, [{ fact: "otherPartyDescribed", value: "my landlord", quote: "i did some work for my landlord Jordan Testfield" }]);
  check("17. no \"name not given\" when the story names someone (the rules reader finds Jordan Testfield)", !landlord.otherPartyDescribed && otherPartyOf(landlord).described === "", JSON.stringify(landlord.otherPartyDescribed));
  const BOSS = "it was my boss. he never paid me the 900 he owes me.";
  const sentenceAsName = recordOf(BOSS, [{ fact: "otherPartyDescribed", value: "the homeowner", quote: "it was my boss." }]);
  check("17. a description the story does not write word for word is never held (no sentence put in its place)", !sentenceAsName.otherPartyDescribed, JSON.stringify(sentenceAsName.otherPartyDescribed));
  check("17. a clause or a possessive name is never a description", describedAsYours("it was my boss") === null && describedAsYours("mike's company") === null && describedAsYours("my contractor") === "your contractor");
  const paid = figureRecord([{ fact: "paymentHistory", value: "she gave me 2000 to start the job as a deposit", quote: PAID_QUOTE }, { fact: "amountPaid", value: "2000", quote: PAID_QUOTE }]);
  check("17. a figure is never dropped as a sentence held elsewhere (\"2000\" in \"she gave me 2000 ...\")", paid.storyStated?.amountPaid?.value === "$2,000", JSON.stringify(paid.storyStated));

  // 18. One sentence, one fact (site owner, 8 Dec 2026), with model wording allowed (answer 2): full run 48236441612,
  // story 8, the reading's second wording of what the person wants took the whole first sentence "What was agreed" holds.
  const STORY8 = "My neighbour Jordan Testfield borrowed $4,000 from me on March 3, 2026 and promised to pay it back by June 1, 2026. He has not paid anything. I texted him twice asking for the money and he stopped answering.";
  const FIRST8 = "My neighbour Jordan Testfield borrowed $4,000 from me on March 3, 2026 and promised to pay it back by June 1, 2026.";
  const eight = recordOf(STORY8, [
    { fact: "wants", value: "Repayment of the unpaid $4,000 loan", quote: FIRST8 },
    { fact: "agreementTerms", value: "borrowed $4,000 from me on March 3, 2026 and promised to pay it back by June 1, 2026", quote: FIRST8 },
  ]);
  // 9 Dec 2026: the reading's own wording is held as it is, with its quote as the source, so no story sentence is shown
  // under its label and none is shown twice.
  check("18. a fact in the reading's own words is held in those words, never as the story sentence another fact holds (story 8)", eight.readStated?.wants?.value === "Repayment of the unpaid $4,000 loan" && /promised to pay it back/.test(String(eight.readStated?.agreementTerms?.value ?? "")) && !String(eight.readStated?.wants?.value).includes("My neighbour"), JSON.stringify(eight.readStated));
  const eightOwn = recordOf(STORY8, [{ fact: "wants", value: "the money", quote: "I texted him twice asking for the money" }, { fact: "agreementTerms", value: "borrowed $4,000 from me on March 3, 2026 and promised to pay it back by June 1, 2026", quote: FIRST8 }]);
  check("18. a fact in the story's own words is kept beside it", eightOwn.readStated?.wants?.value === "the money", JSON.stringify(eightOwn.readStated));

  // 19. Decision 2 (site owner, 9 Dec 2026): whether the other side is a person or a company, read when the story makes it
  // clear (a pronoun; a business name or word), with its quote; asked only otherwise.
  const SHE = "she said she is not happy with the look of the toiles but there is nothing wrong with them and she picked them.";
  check("19. story b0: \"she said ...\" makes the other side a person", why(B0, { fact: "otherPartyKind", value: "person", quote: SHE }) === "kept");
  check("19. a quote that does not show it is never kept (\"company\" from \"she said ...\")", why(B0, { fact: "otherPartyKind", value: "company", quote: SHE }) !== "kept");
  check("19. a business word shows a company, and a value that is neither is never kept", kindShownBy("company", "I hired TEST Fakebuild Contracting Inc. to renovate my kitchen") && !kindShownBy("maybe", "she said so"));

  // 20. The everywhere review of #715 (a separate agent, 9 Dec 2026): each value it proved kept wrongly once the word
  // checks were removed. The quote must support the value (grounding), never by matching the value's own words.
  check("20. a year is never an amount (\"the 2019 truck I paid for\")", why("the 2019 truck I paid for broke down.", { fact: "amount", value: "2019", quote: "the 2019 truck I paid for broke down." }) !== "kept");
  check("20. a number naming a thing is never an amount (\"unit 1504\")", why("I paid for unit 1504 last spring.", { fact: "amountPaid", value: "1504", quote: "I paid for unit 1504 last spring." }) !== "kept");
  const PHONE_STORY = "Call me at 416 555 1234 any time. He owes me money.";
  check("20. the parts of a phone number never add up to an amount", why(PHONE_STORY, { fact: "amount", value: "2205", quote: "He owes me money." }) !== "kept");
  check("20. an amount whose quote is about something else is never kept (8000 quoting the tiles sentence)", why(B0, { fact: "amount", value: "8000", quote: "she said she is not happy with the look of the toiles" }) !== "kept");
  check("20. an amount worked out from the story's figures, one of them in its quote, is kept (6000 - 2000 = 4000)", why(B0, { fact: "amountPaid", value: "4000", quote: "she gave me 2000 to start the job as a deposit" }) === "kept");
  check("20. an impossible date is never kept (2026-02-30)", why(B0, { fact: "whenHappened", value: "2026-02-30", quote: "i started work on november3 2026" }) !== "kept");
  check("20. a date far from every date the story writes is never kept (1999-01-01)", why(B0, { fact: "whenHappened", value: "1999-01-01", quote: "she said she is not happy with the look of the toiles" }) !== "kept");
  check("20. a date the story fixes from another is kept (\"the day before\" November 3: 2026-11-02)", why(B0, { fact: "whenHappened", value: "2026-11-02", quote: "we signed a contract the day before for the amount of 6000 to complete bathroom renovations." }) === "kept");
  check("20. words that share nothing with their quote are never kept", why(B0, { fact: "wants", value: "punitive damages of $1,000,000 and an apology", quote: "she said she is not happy with the look of the toiles" }) !== "kept");
  check("20. a words value of more than 40 words is never kept", why(B0, { fact: "wants", value: `${"the money they owe me ".repeat(9)}now`, quote: "they refuse to pay me the 4000 they owe me" }) !== "kept");
  const SUED_TV = "They say I owe them $1,800 for a TV I broke. I want this thrown out. The TV was already broken.";
  const suedTv = recordOf(SUED_TV, [{ fact: "amount", value: "1800", quote: "They say I owe them $1,800 for a TV I broke." }, { fact: "wants", value: "to be paid $1,800 for the TV", quote: "The TV was already broken." }], "responding");
  check("20. the person being sued: an outcome naming the claim's figure is never theirs", suedTv.wants.state !== "answered" || !/1,?800/.test(String(suedTv.wants.value ?? "")), JSON.stringify(suedTv.wants));
  check("20. a business suffix rules out \"a person\" (\"ABC Renovations Inc. ... he\")", !kindShownBy("person", "I hired ABC Renovations Inc. and he never finished the job"));
  check("20. \"co-worker\" is not a company", !kindShownBy("company", "My co-worker took my bike and never gave it back"));
  const PAID_SAME = "I paid my contractor Bob Testbuilder $3,000 as a deposit on May 1, 2026 to redo my kitchen. He never came back.";
  const FIRST_PAID = "I paid my contractor Bob Testbuilder $3,000 as a deposit on May 1, 2026 to redo my kitchen.";
  // A contract kind, so "What was agreed" applies and is listed (the reviewer's case).
  const paidHeld = { story: { text: PAID_SAME }, home: { readFrom: PAID_SAME, understood: { understanding: { stated: [{ fact: "agreementTerms", value: FIRST_PAID, quote: FIRST_PAID }, { fact: "amountPaid", value: "3000", quote: FIRST_PAID }], missing: [], kinds: ["sc-claim-contractor-took-deposit-and-left"] } } } };
  const paidSame = withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000620", courtPath: "small-claims", revision: "r", sections: paidHeld } as unknown as Checkpoint), { story: PAID_SAME, reading: readingOfSections(paidHeld, PAID_SAME), signedIn: true });
  // As page 2 has it after page 1: the story's answers saved (the record rebuilt from them holds the slot as known).
  const paidSameAfter = { ...paidSame, agreementTerms: { ...paidSame.agreementTerms, confirmed: true }, answers: { ...(paidSame.answers ?? {}), ...storyAnswers(paidSame) } };
  check("20. (the case above lists \"What was agreed\" with that sentence)", reviewLines(paidSameAfter).some((line) => line.kind === "slot" && line.fact === "agreementTerms"), JSON.stringify(reviewLines(paidSameAfter).map((line) => line.fact)));
  const twiceOnTwo = (reviewLines(paidSameAfter).find((line) => line.kind === "extra" && line.fact === "amountPaid") as { source?: string } | undefined)?.source;
  check("20. a figure's sentence is not shown again when another line already shows it (page 2)", !twiceOnTwo, String(twiceOnTwo));
  const changed = { ...afterPageOne, answers: { ...(afterPageOne.answers ?? {}), amountPaid: "$1,500" } };
  const changedSource = (reviewLines(changed).find((line) => line.kind === "extra" && line.fact === "amountPaid") as { source?: string } | undefined)?.source;
  check("20. a figure the person changed shows no story sentence beside it", !changedSource, String(changedSource));

  // Site owner, 8 Dec 2026: a money sentence that names a lone year takes the sum as the figure, never the year.
  const YEAR_STORY = "in 2024 she paid me $500 and then stopped. in 2024 she paid me 500 more and then stopped again.";
  for (const quote of ["in 2024 she paid me $500", "in 2024 she paid me 500 more"]) {
    check(`15. "${quote}": the figure is 500, never the year 2024`, why(YEAR_STORY, { fact: "amountPaid", value: "500", quote }) === "kept" && why(YEAR_STORY, { fact: "amountPaid", value: "2024", quote }) === "value not in the quote");
  }
}

// 21. NOTHING THE AI FILLED IS THE PERSON'S FACT UNTIL THEY CONFIRM IT (site owner, 9 Dec 2026, #715 part 3). Fails when a form
// box or a deadline uses a value read from the story that the person has not confirmed on "Your case, together", or a date
// the reading worked out; passes when the confirmed or typed value is used.
{
  const AMOUNT_Q = "sc-amount-claimed";
  const WHEN_Q = "sc-orient-when-happened";
  const at = (builder: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: "00000000-0000-4000-8000-000000000621", courtPath: "small-claims", revision: "r21", sections: { story: { text: "I signed a contract with Dana on November 2, 2026. She owes me $4,000." }, situation: { started: "me" }, builder } } as unknown as Checkpoint);
  const written = { [AMOUNT_Q]: { value: "4000", quote: "She owes me $4,000." }, [WHEN_Q]: { value: "2026-11-02", quote: "I signed a contract with Dana on November 2, 2026." }, [COURT_OFFICE_QUESTION]: { value: "Toronto", quote: "I will file in Toronto." } };
  const answersOf = { [AMOUNT_Q]: "4000", [WHEN_Q]: "2026-11-02", [COURT_OFFICE_QUESTION]: "Toronto" };
  const dayQuestions = (file: ReturnType<typeof caseFileOf>) => withCaseFileDates({}, file, fullDayIn);
  const pendingFile = caseFileOf(at({ initialAnswers: answersOf, storyHeld: written }));
  const pendingCtx = formContextOfFile(pendingFile, []);
  check("21. a story amount not yet confirmed fills no form box (ctx.amount is null)", pendingCtx.amount === null, String(pendingCtx.amount));
  check("21. a story date not yet confirmed counts no deadline", !Object.values(dayQuestions(pendingFile)).includes("2026-11-02"), JSON.stringify(dayQuestions(pendingFile)));
  check("21. a story court office not yet confirmed fills no form box", !courtOfficeOf(pendingCtx.file).held && (pendingCtx.pendingAnswers ?? []).includes(COURT_OFFICE_QUESTION), JSON.stringify(pendingCtx.pendingAnswers));
  check("21. a pending fact is still held, so it is never asked again (page 1)", pendingFile.amount.state === "answered" && !missingFacts(pendingFile, "questions").some((item) => item.field === AMOUNT_Q));
  check("21. page 2 marks it \"from your story, not yet confirmed\" with its quote", reviewLines(pendingFile).some((line) => line.kind === "slot" && line.fact === "amount" && line.pending?.quote === "She owes me $4,000."));
  check("21. the words say so", storyNotesForPage().pending({ quote: "She owes me $4,000." }).includes("from your story, not yet confirmed") && storyNotesForPage().pending({ quote: "We signed the day before.", workedOut: true }).startsWith("(worked out from:"));
  // A story sentence is quoted once on a page (full run 48374682976 on 41db6cb6: story 4's sentence quoted four times on page 2 and the case page).
  {
    const FRIDGE = "In May 2026 I paid Testfix Appliance Repair Ltd. $1,850 to fix my fridge.";
    const page = storyNotesForPage();
    const shown = [page.pending({ quote: FRIDGE }), page.pending({ quote: FRIDGE }), page.pending({ quote: FRIDGE }), page.pending({ quote: FRIDGE })];
    // Since R27 (site owner, 24 Dec 2026: "a read fact never shows without its quote") each later line quotes the words of
    // the sentence that hold its own fact (pieceHolding), under 60 characters: never the whole sentence again (rule (f)).
    const quotedIn = (note: string) => /“([^”]*)”/.exec(note)?.[1] ?? "";
    check("21. four lines read from one sentence quote it whole once on the page; the others quote only a piece of it, and still say \"from your story, not yet confirmed\"", shown.filter((note) => note.includes(FRIDGE.replace(/\.$/, ""))).length === 1 && shown.every((note) => note.includes("from your story, not yet confirmed") && quotedIn(note) !== "") && shown.slice(1).every((note) => quotedIn(note).length < 60), JSON.stringify(shown));
    // A line showing only "Yes" or "No" always quotes its sentence (site owner, 24 Dec 2026; paid run 51633902872, T4: "Whether
    // the contractor was told first: Yes" showed no quote, the line above having quoted "I texted Daniel the same day with photos.").
    const TEXTED = "I texted Daniel the same day with photos.";
    const t4 = storyNotesForPage();
    const settle = t4.pending({ quote: TEXTED }, "Reported the problem with photos on August 3");
    const told = t4.pending({ quote: TEXTED }, "Yes");
    check("21. a bare \"Yes\" line quotes its sentence even when a line above quoted it (T4's \"told first\")", settle.includes(TEXTED) && told.includes(TEXTED), JSON.stringify([settle, told]));
    const later = storyNotesForPage();
    const parts = [later.pending({ quote: "I paid $1,850. I want my $1,850 back." }), later.pending({ quote: "I want my $1,850 back." }), later.pending({ quote: "I paid $1,850. She never came." })];
    check("21. a sentence already quoted is dropped from a longer quote, and a new one is still quoted; a fact whose sentences are all quoted quotes the words holding it", parts[1] === STORY_NOT_CONFIRMED(pieceHolding("I want my $1,850 back.")) && parts[2].includes("She never came") && !parts[2].includes("I paid $1,850"), JSON.stringify(parts));
    const worked = storyNotesForPage();
    const dated = [worked.pending({ quote: "we signed a contract the day before." }), worked.pending({ quote: "we signed a contract the day before.", workedOut: true })];
    check("21. a worked-out date whose sentence is already quoted still says \"worked out\", quoting the words holding it", dated[1].startsWith("(worked out from:") && dated[1].includes("not yet confirmed"), JSON.stringify(dated));
    const says = storyNotesForPage();
    check("21. the story's sentence beside a confirmed figure is quoted once too", says.says("She gave me 2000.") !== null && says.says("She gave me 2000.") === null);
    check("21. each page starts fresh: a second page quotes the sentence again", storyNotesForPage().pending({ quote: FRIDGE }).includes("Testfix"));
    // A fact held in the story's own sentence is never quoted again beside itself (judge on 61c9dce6, story 1's evidence line).
    const LETTER = "On April 20, 2026 I sent them a demand letter by email asking for the deposit back within 14 days, and they never replied.";
    const own = storyNotesForPage();
    const ownNote = own.pending({ quote: LETTER }, LETTER);
    check("21. a line that shows the story's own sentence is not followed by the same sentence quoted", !ownNote.includes("demand letter") && ownNote.includes("from your story, not yet confirmed"), ownNote);
    // Words another part of the page quotes first (the other party's suggestion; full run 48392844788, stories 8 and 8b).
    const withSuggestion = storyNotesForPage();
    withSuggestion.seen("I lent my friend Alex Testwood $3,000 in January 2026.");
    const afterSuggestion = withSuggestion.pending({ quote: "I lent my friend Alex Testwood $3,000 in January 2026. He promised to repay me by April 30, 2026 and hasn't paid." }, "$3,000");
    check("21. a sentence the suggestion above already quotes is not quoted again; the next sentence still is", !afterSuggestion.includes("Alex Testwood") && afterSuggestion.includes("He promised"), afterSuggestion);
    check("21. a short figure shown on its line never hides a longer sentence's quote", storyNotesForPage().pending({ quote: "I want my $12,500 deposit back." }, "$12,500").includes("deposit back"));
    // A sentence made of pieces the page already quoted (judge on 3d153062, story b0's agreement line).
    const pieces = storyNotesForPage();
    pieces.pending({ quote: "i started work on november3 2026" }, "November 3, 2026");
    pieces.pending({ quote: "we signed a contract the day before for the amount of 6000 to complete bathroom renovations." }, "A signed contract");
    const whole = pieces.pending({ quote: "i started work on november3 2026 and we signed a contract the day before for the amount of 6000 to complete bathroom renovations.", workedOut: true }, "A contract signed on November 2, 2026, for $6,000");
    check("21. a sentence made of two pieces already quoted is not quoted again whole: only the words holding the fact, still \"worked out\"", whole.startsWith("(worked out from:") && quotedIn(whole).length < 60 && !whole.includes("bathroom renovations and"), whole);
    const partly = storyNotesForPage();
    partly.pending({ quote: "i started work on november3 2026" });
    const more = partly.pending({ quote: "i started work on november3 2026 and the client paid me a deposit of 2000." });
    check("21. a sentence with more than a joining word beyond the pieces is still quoted", more.includes("deposit of 2000"), more);
    // A QUOTE NEVER DISAPPEARS (everywhere review of 4b1c003b): a different sentence is quoted even when its letters sit
    // inside one already quoted, and a sentence that adds one word of its own is quoted.
    const vanish = (first: string, second: string, shown = "") => { const page = storyNotesForPage(); page.pending({ quote: first }); return page.pending({ quote: second }, shown); };
    check("21. \"I paid $500.\" is quoted after \"I paid $5000 for the roof.\"", vanish("I paid $5000 for the roof.", "I paid $500.", "$500").includes("I paid $500."));
    check("21. \"He refused.\" is quoted after \"She refused to pay.\"", vanish("She refused to pay.", "He refused.").includes("He refused."));
    check("21. a sentence adding a word of its own (\"late\") is quoted", vanish("The contractor finished the work.", "The contractor finished the work late.").includes("work late"));
    check("21. \"I paid $500.\" is quoted after \"I paid $500,000 for the house.\" (a comma inside a number is no word break)", vanish("I paid $500,000 for the house.", "I paid $500.", "$500").includes("I paid $500."));
    check("21. \"$4,000\" and \"$4000\" are one figure: the same sentence counts as quoted (its note gives only the words holding the fact)", vanish("She owes me $4,000 for the work.", "She owes me $4000 for the work.") === STORY_NOT_CONFIRMED(pieceHolding("She owes me $4000 for the work.")));
    // The claim against the person, which "Yes, this is right" does not confirm, keeps the site's "(the story says …; not
    // confirmed yet)" and never promises the Yes path (second review of 13ee1dde).
    const offeredPage = storyNotesForPage();
    const offeredNote = offeredPage.offered("She says I owe her $1,000.", "$1,000");
    check("21. a figure Yes does not confirm is noted \"the story says … not confirmed yet\", quoted once", offeredNote === STORY_OFFERED("She says I owe her $1,000.") && offeredPage.offered("She says I owe her $1,000.") === STORY_OFFERED(pieceHolding("She says I owe her $1,000.")) && !offeredNote.includes(STORY_NOT_CONFIRMED("").slice(1, -1)), offeredNote);
    check("21. the same sentence with a comma or not is still the one sentence (counted as quoted)", vanish("On March 3, 2026 my neighbour borrowed $4,000.", "On March 3 2026 my neighbour borrowed $4,000.") === STORY_NOT_CONFIRMED(pieceHolding("On March 3 2026 my neighbour borrowed $4,000.")));
    // The step card under the held lines (judge on 3d153062, story 11): a sentence a held line quotes is not quoted again.
    const REBECCA = "Rebecca did not file a defence; she has been noted in default.";
    check("21. the step card does not quote a sentence a held line above quotes", storyNotesBelowHeldLines({ storyPendingAnswers: { q: { quote: REBECCA } } }).quote(REBECCA) === "" && storyNotesBelowHeldLines({ defendantFiled: { storyPending: { quote: REBECCA } } }).quote(REBECCA) === "");
    check("21. with nothing held, the step card quotes its sentence", storyNotesBelowHeldLines({}).quote(REBECCA) === REBECCA && storyNotesBelowHeldLines(null).quote(REBECCA) === REBECCA);
    // THE GUARD: no page quotes a story sentence its own way. Only the note-maker calls the quoting words (a new copy fails).
    const OWN_QUOTING = /\b(?:STORY_NOT_CONFIRMED|STORY_SAYS|STORY_OFFERED|WORKED_OUT_FROM)\s*\(/;
    const allowed = new Set(["src/lib/case-system/flow/storyNotes.ts", "src/lib/case-system/copy/flowCopy.ts"]);
    const sourceFiles = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
      const full = `${dir}/${name}`;
      if (name === "node_modules" || name.startsWith(".")) return [];
      return statSync(full).isDirectory() ? sourceFiles(full) : /\.tsx?$/.test(name) ? [full] : [];
    });
    const ownQuoting = [...sourceFiles("app"), ...sourceFiles("src")].filter((file) => !allowed.has(file) && OWN_QUOTING.test(readFileSync(file, "utf8")));
    check("21. no page quotes a story sentence its own way: only flow/storyNotes.ts calls STORY_NOT_CONFIRMED, STORY_SAYS or WORKED_OUT_FROM", ownQuoting.length === 0, ownQuoting.join(", "));
    // Nor in its own literal words (everywhere review of 4b1c003b: "(the story says: “…”; not confirmed yet)" written in
    // CaseTogether and CaseFilePanel). Comments are not the page, so they are left out.
    const LITERAL_QUOTING = /\(the story says[:\s]/;
    const literalQuoting = [...sourceFiles("app"), ...sourceFiles("src")].filter((file) => !allowed.has(file) && readFileSync(file, "utf8").split("\n").some((line) => !/^\s*(?:\/\/|\*|\/\*)/.test(line) && LITERAL_QUOTING.test(line)));
    check("21. no page writes \"(the story says …\" itself: the note-maker words it", literalQuoting.length === 0, literalQuoting.join(", "));
    // The claim against the person, which "Yes" does not confirm, is never noted "not yet confirmed" (which promises the Yes
    // path): every line that shows an offered claim against calls notes.offered (third review of ec808dd4, 4a).
    // The Case file tab prints the case page's lines (CaseFactsPanel printed; D2), so it draws no claim-against line of its own.
    const againstPages = ["app/builder/_flow/CaseTogether.tsx", "app/cases/_components/CaseFilePanel.tsx"];
    const againstWrong = againstPages.filter((file) => {
      const lines = readFileSync(file, "utf8").split("\n").filter((line) => /against\.confirmed \?/.test(line));
      return lines.length === 0 || lines.some((line) => !/notes\.offered\(/.test(line.slice(line.indexOf("against.confirmed ?"))));
    });
    check("21. the claim against the person, when only offered, is noted by notes.offered on page 2 and the case page (the Case file prints the case page's line)", againstWrong.length === 0 && /<CaseFactsPanel printed \/>/.test(readFileSync("app/cases/[id]/case-file/page.tsx", "utf8")) && !/against\.confirmed/.test(readFileSync("app/cases/[id]/case-file/page.tsx", "utf8")), againstWrong.join(", "));
    // D1 (round of 15 Dec 2026): "After confirmation no line says 'story says' or 'not confirmed'." A confirmed line carries
    // no story note: STORY_SAYS (notes.says) is read only before confirmation (page 1's Parties step), and a slot is noted
    // only by its pending mark, never as "offered" for having been read from the story (T2's Case file amount, run 49920334445).
    const confirmedPages = ["app/builder/_flow/CaseTogether.tsx", "app/cases/_components/CaseFilePanel.tsx", "app/cases/[id]/case-file/page.tsx", "app/builder/_flow/StoryEvents.tsx"];
    const saysAfterConfirm = confirmedPages.filter((file) => /notes\.says\(/.test(readFileSync(file, "utf8")));
    check("21. D1: no confirmed line on page 2, the case page or the Case file says \"the story says\" (notes.says is read nowhere there)", saysAfterConfirm.length === 0, saysAfterConfirm.join(", "));
    const slotOffered = confirmedPages.filter((file) => /notes\.offered\([^)]*source/.test(readFileSync(file, "utf8")) || /source\?\.kind === "story" && !\w+(?:\.\w+)*\.confirmed/.test(readFileSync(file, "utf8")));
    check("21. D1: a slot is noted only by its pending mark, never \"not confirmed yet\" for having been read from the story", slotOffered.length === 0, slotOffered.join(", "));
    // The dates box: a day waiting for "Yes" is never kept or counted from the story's hints or the picture (everywhere
    // review of 4b1c003b, finding 2). Its story dates are built in one place, and that place leaves out the waiting days.
    const panel = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
    const storyDatesBlock = panel.slice(panel.indexOf("const storyDates = useMemo("), panel.indexOf("const withStoryDates"));
    const heldBackBuild = panel.slice(panel.indexOf("const waitingIds"), panel.indexOf("const storyDates = useMemo("));
    check("21. the step card's story dates leave out every day waiting for \"Yes\" and every day the person removed (storyDayWaiting, removed slots)", /storyDayWaiting\(file, id\)/.test(heldBackBuild) && /\.removed\)/.test(heldBackBuild) && /const heldBackIds = \[\.\.\.waitingIds, \.\.\.removedIds\]/.test(heldBackBuild) && (storyDatesBlock.match(/!heldBackIds\.includes\(id\)/g) ?? []).length === 2 && (panel.match(/const storyDates = /g) ?? []).length === 1);
  }
  const confirmedFile = caseFileOf(at({ initialAnswers: answersOf, storyHeld: {} }));
  const confirmedCtx = formContextOfFile(confirmedFile, []);
  check("21. once confirmed (\"Yes, this is right\" clears the marks), the amount fills its box", confirmedCtx.amount === 4000, String(confirmedCtx.amount));
  check("21. once confirmed, the date counts", Object.values(dayQuestions(confirmedFile)).includes("2026-11-02"), JSON.stringify(dayQuestions(confirmedFile)));
  check("21. once confirmed, the court office fills its box", courtOfficeOf(confirmedCtx.file).held);
  const typedFile = caseFileOf(at({ initialAnswers: { ...answersOf, [AMOUNT_Q]: "5000" }, storyHeld: written }));
  check("21. a value the person changed is theirs at once (the story's mark no longer matches)", formContextOfFile(typedFile, []).amount === 5000 && !typedFile.amount.storyPending);
  // THE REAL SAVE PATH (everywhere review of #715, 9 Dec 2026, finding 1): page 1 writes through the one writer
  // (app/_components/caseWrite.ts writeAnswer), which also puts each slot fact in the change record; the record is
  // applied after page 1's answers and rebuilt every slot without its mark, so the story amount filled the form box and
  // the story date counted a deadline. Fails when a record applied after page 1's answers takes the mark away.
  const realMarks = { ...written, "sc-orient-dispute-category": { value: "sc-claim-homeowner-wont-pay-contractor", quote: "I did some work for a client and they refuse to pay me." } };
  const realAnswers = { ...answersOf, "sc-orient-dispute-category": "sc-claim-homeowner-wont-pay-contractor" };
  const realWrite = (then?: (recovery: CaseWriteRecovery) => void) => {
    const checkpoint = at({});
    const sections = checkpoint.sections as unknown as Record<string, Record<string, unknown>>;
    const recovery: CaseWriteRecovery = { read: (section, key) => sections[section]?.[key], put: (section, key, value) => { sections[section] = { ...(sections[section] ?? {}), [key]: value }; }, getReview: () => ({ checkpoint }), getSavedMaster: () => null };
    // CaseQuestions.tsx's order: the marks (not the person's touch), then the answers.
    writeAnswer(recovery, "builder", "storyHeld", realMarks, { touched: false });
    writeAnswer(recovery, "builder", "initialAnswers", { ...realAnswers });
    then?.(recovery);
    return caseFileOf(checkpoint);
  };
  const written1 = realWrite();
  const written1Ctx = formContextOfFile(written1, []);
  check("21. real save path: the story amount fills no form box", written1Ctx.amount === null && Boolean(written1.amount.storyPending), JSON.stringify(written1.amount));
  check("21. real save path: the story date counts no deadline", !Object.values(dayQuestions(written1)).includes("2026-11-02") && Boolean(written1.whenHappened.storyPending), JSON.stringify(dayQuestions(written1)));
  check("21. real save path: the story kind is marked, and the AI is told so", Boolean(written1.claimKind.storyPending) && factLinesForAi(caseContextForAi(written1)).some((line) => /kind of claim/i.test(line) && line.includes(FROM_STORY_NOT_CONFIRMED)));
  check("21. real save path: page 2 marks the amount, the date and the kind", ["amount", "whenHappened", "claimKind"].every((fact) => reviewLines(written1).some((line) => line.fact === fact && line.pending)), JSON.stringify(reviewLines(written1).filter((line) => line.pending).map((line) => line.fact)));
  const confirmed1 = realWrite((recovery) => writeAnswer(recovery, "builder", "storyHeld", {}));
  check("21. real save path: \"Yes, this is right\" makes them the person's (the amount fills its box, the date counts)", formContextOfFile(confirmed1, []).amount === 4000 && Object.values(dayQuestions(confirmed1)).includes("2026-11-02"), `${formContextOfFile(confirmed1, []).amount} ${JSON.stringify(dayQuestions(confirmed1))}`);
  const changed1 = realWrite((recovery) => writeAnswer(recovery, "builder", "initialAnswers", { ...realAnswers, [AMOUNT_Q]: "5000" }));
  check("21. real save path: an amount the person changed is theirs at once", formContextOfFile(changed1, []).amount === 5000 && !changed1.amount.storyPending && Boolean(changed1.whenHappened.storyPending), JSON.stringify(changed1.amount));
  // Page 2's Change (ChangeAnswer.tsx, through writeChange): the slot is theirs, and its answer id is no longer pending
  // anywhere (second review of #715, finding 6: the id stayed in storyPendingAnswers).
  const changedOnTwo = realWrite((recovery) => writeChange(recovery, "amount", { state: "answered", value: "5000" }));
  check("21. real save path: an amount changed with page 2's Change is theirs, and nothing still calls it pending", formContextOfFile(changedOnTwo, []).amount === 5000 && !changedOnTwo.amount.storyPending && !changedOnTwo.storyPendingAnswers?.[AMOUNT_Q] && Boolean(changedOnTwo.storyPendingAnswers?.[WHEN_Q]), JSON.stringify({ amount: changedOnTwo.amount, pending: changedOnTwo.storyPendingAnswers }));
  // The generated court PDF (app/api/generate-form/route.ts getCaseValues) reads the case file on its own, not through
  // formContextOfFile: a story amount, office or "what they want" not yet confirmed prints nothing (everywhere reviews of
  // #715, findings 5 and 1). Fails when the PDF route fills a box from an unconfirmed story value.
  const pdfStory = "I filed my claim in Toronto. She owes me $4,000 and I want it back.";
  const pdfMaster = (storyHeld: unknown) => ({ intakeCheckpoint: { version: 1, flowId: "00000000-0000-4000-8000-000000000641", courtPath: "small-claims", revision: "00000000-0000-4000-8000-000000000642", sections: { story: { text: pdfStory }, situation: { started: "me" }, builder: { initialAnswers: { "sc-amount-claimed": "4000", [COURT_OFFICE_QUESTION]: "Toronto", "sc-remedy-sought": "I want it back" }, storyHeld } } }, intakeData: { courtPath: "small-claims", extra: { amountClaimed: "$4,000", goal: "I want it back", courtLocation: "Toronto" } } });
  const pdfMarks = { "sc-amount-claimed": { value: "4000", quote: "She owes me $4,000 and I want it back." }, [COURT_OFFICE_QUESTION]: { value: "Toronto", quote: "I filed my claim in Toronto." }, "sc-remedy-sought": { value: "I want it back", quote: "She owes me $4,000 and I want it back." } };
  const pdfPending = getCaseValues(pdfMaster(pdfMarks), "small-claims" as never) as unknown as Record<string, unknown>;
  check("21. the generated PDF prints no story amount, court office or \"what they want\" not yet confirmed (never an older copy)", pdfPending.amountClaimed === "" && pdfPending.courtLocation === "" && pdfPending.requestedResult === "", JSON.stringify({ amount: pdfPending.amountClaimed, office: pdfPending.courtLocation, wants: pdfPending.requestedResult }));
  const pdfConfirmed = getCaseValues(pdfMaster({}), "small-claims" as never) as unknown as Record<string, unknown>;
  check("21. once confirmed, the generated PDF prints them", pdfConfirmed.amountClaimed !== "" && pdfConfirmed.courtLocation === "Toronto" && pdfConfirmed.requestedResult !== "", JSON.stringify({ amount: pdfConfirmed.amountClaimed, office: pdfConfirmed.courtLocation, wants: pdfConfirmed.requestedResult }));
  // A date the reading worked out, not written in its quote.
  const DAY_BEFORE = "I paid Dana a deposit on November 3, 2026, and we signed a contract the day before.";
  const workedRecord = { ...caseFileOf(at({})), storyText: DAY_BEFORE } as ReturnType<typeof caseFileOf>;
  const marks = storyHeldOf(workedRecord, { [WHEN_Q]: "2026-11-02" });
  check("21. a day its quote does not write is marked worked out", marks[WHEN_Q]?.workedOut === true, JSON.stringify(marks));
  check("21. \"the day before\" does not write the day; \"November 2, 2026\" does", !dateWrittenIn("we signed a contract the day before", "2026-11-02") && dateWrittenIn("I signed a contract with Dana on November 2, 2026.", "2026-11-02"));
  // A day worked out inside words (story b0's "What was agreed", the reading against its key, 9 Dec 2026).
  const B0_AGREED_QUOTE = "we signed a contract the day before for the amount of 6000 to complete bathroom renovations.";
  check("21. a day worked out inside words is marked: \"A contract signed on November 2, 2026, …\" from \"the day before\"", dateWorkedOut("A signed contract dated November 2, 2026, for bathroom renovations costing $6,000", B0_AGREED_QUOTE));
  check("21. words whose day the quote writes, or with no day, are not marked worked out", !dateWorkedOut("A contract signed on November 2, 2026", "I signed a contract with Dana on November 2, 2026.") && !dateWorkedOut("A signed renovation contract", B0_AGREED_QUOTE) && !dateWorkedOut("2026-11-02", "on November 2, 2026"));
  const agreedKey = storyAnswerKey("agreementTerms");
  const agreedMarks = storyHeldOf({ ...workedRecord, storyText: B0_AGREED_QUOTE } as typeof workedRecord, { [agreedKey]: "A signed contract dated November 2, 2026, for bathroom renovations costing $6,000" });
  check("21. the held agreement with a worked-out day carries the mark page 2 shows \"worked out from\"", agreedMarks[agreedKey]?.workedOut === true, JSON.stringify(agreedMarks));
  const workedFile = caseFileOf(at({ initialAnswers: { [WHEN_Q]: "2026-11-02" }, storyHeld: { [WHEN_Q]: { value: "2026-11-02", quote: "we signed a contract the day before", workedOut: true } } }));
  check("21. a worked-out date not confirmed counts no deadline", !Object.values(dayQuestions(workedFile)).includes("2026-11-02") && workedFile.whenHappened.storyPending?.workedOut === true);
  // Never asked twice (full run 48382773729: the step's dates box asked the day the story gave, on page 2 and the case page).
  check("21. the step's dates box holds a story day waiting for \"Yes\": not asked, shown as held", storyDayWaiting(workedFile, "case-date-act-or-omission")?.fact === "whenHappened");
  const dayConfirmed = caseFileOf(at({ initialAnswers: { [WHEN_Q]: "2026-11-02" }, storyHeld: {} }));
  check("21. once confirmed it is an ordinary held day (counted, nothing waiting)", storyDayWaiting(dayConfirmed, "case-date-act-or-omission") === null && Object.values(dayQuestions(dayConfirmed)).includes("2026-11-02"));
  const roughFile = caseFileOf(at({ initialAnswers: { [WHEN_Q]: "March 2026" }, storyHeld: { [WHEN_Q]: { value: "March 2026", quote: "In March 2026 I paid them." } } }));
  check("21. a rough time from the story is not a waiting day: its own line asks the exact day once", storyDayWaiting(roughFile, "case-date-act-or-omission") === null);
  // Judge readers on c967e204, story 26: page 1 held the served day in words ("November 20, 2026"), the waiting test read
  // only "2026-11-20", and the step card asked for the day again. Fails when a full day in words is not seen as waiting.
  const wordedFile = caseFileOf(at({ initialAnswers: { [WHEN_Q]: "November 2, 2026" }, storyHeld: { [WHEN_Q]: { value: "November 2, 2026", quote: "I signed a contract with Dana on November 2, 2026." } } }));
  check("21. a story day held in words (\"November 2, 2026\") is waiting too: not asked again, not counted", storyDayWaiting(wordedFile, "case-date-act-or-omission")?.fact === "whenHappened" && !Object.values(dayQuestions(wordedFile)).includes("2026-11-02"), JSON.stringify(wordedFile.whenHappened));
  check("21. the dates box note never quotes the sentence again", !storyNoteWithoutQuote({ quote: "She said it on sept 14 2025." }).includes("sept 14") && !storyNoteWithoutQuote({ quote: "we signed a contract the day before", workedOut: true }).includes("the day before") && storyNoteWithoutQuote({ quote: "we signed a contract the day before", workedOut: true }) !== storyNoteWithoutQuote({ quote: "She said it on sept 14 2025." }));
  // The property behind every check above: every form context is built in one place, and it and the deadline join read
  // only the confirmed file.
  const formContextSource = readFileSync("src/lib/case-system/forms/formContext.ts", "utf8");
  const caseFileSource = readFileSync("src/lib/case-system/caseFile/caseFile.ts", "utf8");
  const withDates = caseFileSource.slice(caseFileSource.indexOf("export function withCaseFileDates"), caseFileSource.indexOf("export function withCaseFileDates") + 600);
  check("21. formContextOfFile fills from confirmedOnly", /export function formContextOfFile[\s\S]{0,400}confirmedOnly\(/.test(formContextSource));
  check("21. withCaseFileDates counts from confirmedOnly", /confirmedOnly\(/.test(withDates));
  // Full run 48337617486 (0fb93680), story 9: an amount held with the reading's words around it showed "AMOUNT: paid".
  const SHOP = "I paid $1,200 to the shop and they never fixed it.";
  check("21. an amount is held as its figure, never the words around it (story 9)", heldValueOf({ fact: "amount", value: "$1,200 paid", quote: SHOP } as never, SHOP) === "$1,200" && heldValueOf({ fact: "amount", value: "$1,234.50 for parts", quote: SHOP } as never, SHOP) === "$1,234.50", `${heldValueOf({ fact: "amount", value: "$1,200 paid", quote: SHOP } as never, SHOP)} / ${heldValueOf({ fact: "amount", value: "$1,234.50 for parts", quote: SHOP } as never, SHOP)}`);

  // 22. THE SITE OWNER'S NOTE OF 9 DEC 2026 ON THE READING AGAINST ITS KEY, items 1 to 3.
  // Item 1: the AI is told what the pages say. A story value not yet confirmed is "from the story, not yet confirmed" in
  // the prompt's fact lines and the research's kind line, never "their own answer" or "as they gave it"; once the person
  // confirms, it is theirs. Fails when an AI context labels a pending story value as the person's.
  const KIND_Q = "sc-orient-dispute-category";
  const KIND_ID = "sc-claim-homeowner-wont-pay-contractor";
  const kindWritten = { ...written, [KIND_Q]: { value: KIND_ID, quote: "I did some work for a client and they refuse to pay me." } };
  const kindAnswers = { ...answersOf, [KIND_Q]: KIND_ID };
  const aiPendingFile = caseFileOf(at({ initialAnswers: kindAnswers, storyHeld: kindWritten }));
  const aiConfirmedFile = caseFileOf(at({ initialAnswers: kindAnswers, storyHeld: {} }));
  const linesOf = (file: ReturnType<typeof caseFileOf>) => factLinesForAi(caseContextForAi(file));
  const pendingLines = linesOf(aiPendingFile);
  const pendingKind = pendingLines.find((line) => /kind of claim/i.test(line)) ?? "";
  const pendingAmount = pendingLines.find((line) => /amount/i.test(line)) ?? "";
  const pendingOffice = pendingLines.find((line) => /court office/i.test(line)) ?? "";
  check("22. item 1: the AI's kind line marks a pending kind \"from the story, not yet confirmed\"", pendingKind.includes(FROM_STORY_NOT_CONFIRMED) && !/their own answer|as they gave it/i.test(pendingKind), pendingKind);
  check("22. item 1: the AI's amount line marks a pending amount \"from the story, not yet confirmed\"", pendingAmount.includes(FROM_STORY_NOT_CONFIRMED), pendingAmount);
  check("22. item 1: the AI's court office line marks a pending office \"from the story, not yet confirmed\"", pendingOffice.includes(FROM_STORY_NOT_CONFIRMED), pendingOffice);
  check("22. item 1: no AI fact line calls a pending value the person's", !pendingLines.some((line) => /their own answer|as they gave it|as they confirmed it/i.test(line)), JSON.stringify(pendingLines));
  const pendingResearch = researchContextLines(researchCaseContext(aiPendingFile)).join(" ");
  check("22. item 1: the research's kind line says the same", pendingResearch.includes(FROM_STORY_NOT_CONFIRMED) && !/as they gave it|as they confirmed it/i.test(pendingResearch), pendingResearch);
  const confirmedLines = linesOf(aiConfirmedFile);
  check("22. item 1: once confirmed, the kind is the person's own answer and nothing says \"not yet confirmed\"", confirmedLines.some((line) => /kind of claim/i.test(line) && /their own answer/.test(line)) && !confirmedLines.some((line) => line.includes(FROM_STORY_NOT_CONFIRMED)), JSON.stringify(confirmedLines));
  check("22. item 1: once confirmed, the research's kind line is the person's", /as they gave it|as they confirmed it/.test(researchContextLines(researchCaseContext(aiConfirmedFile)).join(" ")));

  // Item 2: who paid whom, from the quote. A third party's payment is labelled by its payer on page 2 and the case page,
  // and never counts as the person's own. Fails when "My insurance paid $1,000" shows as "Amount paid".
  for (const [quote, expected] of [["My insurance paid $1,000 for the repair.", "other:your insurer"], ["I paid my contractor $3,000.", "you"], ["She gave me 2000.", "to-you"], ["She paid $500 toward the bill.", "none"], ["$1,000 was paid by my insurance.", "other:your insurer"], ["I hired them in May and paid them $5,000.", "you"], ["They never paid me the $800.", "none"],
    // The everywhere review of #715 (9 Dec 2026, finding 8): a promise, a duty or a refusal is no payment; a word between
    // the payer and the paying word is not the payer; "by me" is the person; "his"/"their" are written small.
    ["I asked him to pay me back and he sent $200.", "none"], ["We agreed he would pay me $2,000 a month.", "none"], ["I was supposed to be paid $2,000.", "none"],
    ["He was supposed to pay me $500 but never did.", "none"], ["He promised to pay me $1,000.", "none"], ["He refuses to pay me the $800.", "none"],
    ["She only paid $1,000 of the $3,000.", "none"], ["She finally paid me $500.", "to-you"], ["The client has paid $1,000.", "other:the client"],
    ["He agreed to pay $1,000 by June, but only paid $300.", "none"], ["The court ordered him to pay $1,000.", "none"], ["$500 was paid by me.", "you"],
    ["Their insurance paid $1,000.", "other:their insurer"], ["His insurer paid $2,000.", "other:his insurer"], ["I hired Acme Ltd. and paid them $3,000.", "you"],
    // The second review of #715 (9 Dec 2026): contractions, a third party paying the person, a non-money "gave me",
    // "can't" and "nobody", and "pay" as a noun.
    ["She's paid $500 so far.", "none"], ["They've paid $500.", "none"], ["She'll pay $500.", "none"], ["He's going to pay $300.", "none"],
    ["My insurance paid me $1,000.", "other:your insurer"], ["My insurer sent me $1,000.", "other:your insurer"],
    ["She gave me a receipt after I paid $1,000.", "you"], ["He gave me his word and I paid $2,000.", "you"],
    ["I didn't get paid for the last $2,000 of work.", "none"], ["I can't pay the $3,000 he says I owe.", "none"], ["Nobody paid me.", "none"], ["Neither of us has paid anything.", "none"],
    ["My pay was cut by $500.", "none"], ["I lost a week's pay, $1,200.", "none"], ["He e-transferred me $400.", "to-you"], ["I was refunded $200 by the store.", "to-you"]] as const) {
    const payer = payerOf(quote);
    const got = payer ? (payer.who === "other" ? `other:${payer.words}` : payer.who) : "none";
    check(`22. item 2: "${quote}" is paid by ${expected}`, got === expected, got);
  }
  const INSURED = "Dana backed into my car on May 3, 2026. My insurance paid $1,000 for the repair. Dana owes me the $500 deductible.";
  const INSURED_PAID = "My insurance paid $1,000 for the repair.";
  const insuredHeld = { story: { text: INSURED }, home: { readFrom: INSURED, understood: { understanding: { stated: [{ fact: "amountPaid", value: "1000", quote: INSURED_PAID }, { fact: "amount", value: "500", quote: "Dana owes me the $500 deductible." }], missing: [], kinds: [] } } } };
  const insuredRead = withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000622", courtPath: "small-claims", revision: "r", sections: insuredHeld } as unknown as Checkpoint), { story: INSURED, reading: readingOfSections(insuredHeld, INSURED), signedIn: true });
  const insured = { ...insuredRead, answers: { ...(insuredRead.answers ?? {}), ...storyAnswers(insuredRead) } };
  const insuredReview = reviewLines(insured).find((line) => line.kind === "extra" && line.fact === "amountPaid") as { label?: string; words?: string; source?: string } | undefined;
  const insuredCase = heldExtraLines(insured).find((line) => line.fact === "amountPaid");
  check("22. item 2: page 2 shows \"Paid by your insurer: $1,000\" with its quote", insuredReview?.label === "Paid by your insurer" && insuredReview?.words === "$1,000" && insuredReview?.source === INSURED_PAID, JSON.stringify(insuredReview));
  check("22. item 2: the case page shows the same label", insuredCase?.label === "Paid by your insurer", JSON.stringify(insuredCase));
  // The site owner's decision of 9 Dec 2026 (#715): the direction the sentence gives, with the sentence beside it, on page 2
  // and the case page (the Forms page shows the case page's lines) through the one display piece (flowAnswers.ts
  // extraLabelOf). Fails when any of the four shows another label, or loses its sentence.
  const paidCase = (story: string, quote: string, figure: string, id: string, more: unknown[] = []) => {
    const held = { story: { text: story }, home: { readFrom: story, understood: { understanding: { stated: [{ fact: "amountPaid", value: figure, quote }, ...more], missing: [], kinds: [] } } } };
    const read = withStoryStated(caseFileOf({ version: 1, flowId: `00000000-0000-4000-8000-0000000006${id}`, courtPath: "small-claims", revision: "r", sections: held } as unknown as Checkpoint), { story, reading: readingOfSections(held, story), signedIn: true });
    const record = { ...read, answers: { ...(read.answers ?? {}), ...storyAnswers(read) } };
    const two = reviewLines(record).find((line) => line.kind === "extra" && line.fact === "amountPaid") as { label?: string; words?: string; source?: string } | undefined;
    const casePage = heldExtraLines(record).find((line) => line.fact === "amountPaid");
    // A sentence is never shown twice (everywhere review of #715): when "What was agreed" (or evidence, or what they want)
    // already shows it on the case page, it is there and not beside the figure again.
    const shownByASlot = (["agreementTerms", "evidence", "wants"] as const).some((slot) => record[slot]?.state === "answered" && String(record[slot]?.value ?? "").trim() === quote);
    return { two, casePage, shownByASlot };
  };
  for (const [name, story, quote, figure, label, words, id] of [
    ["the other side paid the person (story b0)", "I renovated a bathroom for a client. She gave me 2000 to start the job as a deposit. She owes me 4000.", "She gave me 2000 to start the job as a deposit.", "2000", "Paid to you", "$2,000", "24"],
    ["the person paid the other side (story 26)", "I paid my contractor Bob Testbuilder $3,000 as a deposit on May 1, 2026 to redo my kitchen. He never came back.", "I paid my contractor Bob Testbuilder $3,000 as a deposit on May 1, 2026 to redo my kitchen.", "3000", "Paid by you", "$3,000", "25"],
    ["a third party paid", "Dana backed into my car on May 3, 2026. My insurance paid $1,000 for the repair. Dana owes me the $500 deductible.", "My insurance paid $1,000 for the repair.", "1000", "Paid by your insurer", "$1,000", "26"],
    ["the direction is not clear from the sentence", "I fixed the fence for my neighbour. She paid $500 toward the bill. The rest is still owing.", "She paid $500 toward the bill.", "500", "Amount paid", "$500", "27"],
  ] as const) {
    const { two, casePage, shownByASlot } = paidCase(story, quote, figure, id);
    check(`22. decision: ${name}: page 2 shows "${label}: ${words}" with the sentence`, two?.label === label && two?.words === words && two?.source === quote, JSON.stringify(two));
    check(`22. decision: ${name}: the case page shows the same label, and the sentence beside it or on the line that already shows it`, casePage?.label === label && casePage?.value === words && (casePage?.source === quote || (!casePage?.source && shownByASlot)), JSON.stringify(casePage));
  }
  // The other side is known through the one owner of the other party (everywhere review of #715, finding 8): a payer
  // named as the other party is never a third party; a described other side ("a client") never makes "your insurer" theirs.
  const namedPayer = paidCase("Bob Testbuilder renovated my kitchen. Bob paid $1,000 for the tiles himself. He owes me $2,000.", "Bob paid $1,000 for the tiles himself.", "1000", "28", [{ fact: "otherParty", value: "Bob Testbuilder", quote: "Bob Testbuilder renovated my kitchen." }]);
  check("22. finding 8: a payer who is the other party named is not a third party (\"Amount paid\")", namedPayer.two?.label === "Amount paid", JSON.stringify(namedPayer.two));
  const describedSide = paidCase("I did some work for a client. My insurance paid $1,000 for the damage. The client owes me $2,000.", "My insurance paid $1,000 for the damage.", "1000", "29", [{ fact: "otherPartyDescribed", value: "a client", quote: "I did some work for a client." }]);
  check("22. finding 8: a described other side never makes \"your insurer\" the other side", describedSide.two?.label === "Paid by your insurer", JSON.stringify(describedSide.two));
  // A box read from a page 1 answer with no slot (Form 10A's own claim) waits for confirmation, never "Missing" (everywhere
  // review of #715, finding 10).
  const ownClaimAt = (storyHeld: unknown) => caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000630", courtPath: "small-claims", revision: "r", sections: { story: { text: "Dana sued me. She owes me $1,500 for the fence I built." }, situation: { started: "them", record: { where: "served", court: "small-claims" } }, builder: { initialAnswers: { "sc-own-claim-amount": "1500", "sc-own-claim-for": "the fence I built" }, storyHeld } } } as unknown as Checkpoint);
  const ownBox = (file: ReturnType<typeof caseFileOf>) => fillForm(FORM_10A, formContextOfFile(file, [])).find((box) => box.box === "Principal amount claimed (in dollars)");
  const pendingOwn = ownBox(ownClaimAt({ "sc-own-claim-amount": { value: "1500", quote: "She owes me $1,500 for the fence I built." } }));
  check("22. finding 10: Form 10A's own-claim amount, from the story and not confirmed, is blank and says to confirm it", pendingOwn?.state === "blank" && (pendingOwn as { why?: string }).why === FORM_BOX_WHY.storyNotConfirmed, JSON.stringify(pendingOwn));
  check("22. finding 10: once confirmed, it fills", ownBox(ownClaimAt({}))?.state === "filled");
  // The other side by name paying the person ("Bob paid me $500") is paid to the person, never a third party.
  const namedToYou = paidCase("Bob Testbuilder renovated my kitchen. Bob paid me $500 back in June. He still owes me $2,000.", "Bob paid me $500 back in June.", "500", "31", [{ fact: "otherParty", value: "Bob Testbuilder", quote: "Bob Testbuilder renovated my kitchen." }]);
  check("22. second review: the other side by name paying \"me\" is \"Paid to you\"", namedToYou.two?.label === "Paid to you", JSON.stringify(namedToYou.two));
  const insurerToYou = paidCase("Dana backed into my car. My insurance paid me $1,000 for the repair. Dana owes me the $500 deductible.", "My insurance paid me $1,000 for the repair.", "1000", "32", [{ fact: "otherParty", value: "Dana", quote: "Dana backed into my car." }]);
  check("22. second review: a third party paying \"me\" is still \"Paid by your insurer\" (never the person's own)", insurerToYou.two?.label === "Paid by your insurer", JSON.stringify(insurerToYou.two));
  const withoutPaid = { ...insured, answers: Object.fromEntries(Object.entries(insured.answers ?? {}).filter(([id]) => id !== extraAnswerId("amountPaid"))) };
  check("22. item 2: the payment is never counted toward the person's own amounts (the claims are the same without it)", JSON.stringify(claimsOf(insured)) === JSON.stringify(claimsOf(withoutPaid)) && formContextOfFile(insured, []).amount === formContextOfFile(withoutPaid, []).amount, `${JSON.stringify(claimsOf(insured))} / ${JSON.stringify(claimsOf(withoutPaid))}`);

  // Item 3: a party named with a business ending is read as a company, with its quote. Fails when story 1's
  // "TEST Fakebuild Contracting Inc." is read as a person, or as a company with no quote.
  const ROOF_QUOTE = "I hired TEST Fakebuild Contracting Inc. to fix my roof.";
  const ROOF = `${ROOF_QUOTE} They took a $2,000 deposit and never came.`;
  const roofHeld = { story: { text: ROOF }, home: { readFrom: ROOF, understood: { understanding: { stated: [{ fact: "otherParty", value: "TEST Fakebuild Contracting Inc.", quote: ROOF_QUOTE }], missing: [], kinds: [] } } } };
  const roof = withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000623", courtPath: "small-claims", revision: "r", sections: roofHeld } as unknown as Checkpoint), { story: ROOF, reading: readingOfSections(roofHeld, ROOF), signedIn: true });
  const roofKind = (storyReadOf(roof) as Partial<Record<string, { value: unknown; quote: string }>>).otherPartyKind;
  check("22. item 3: \"TEST Fakebuild Contracting Inc.\" is read as a company, with its quote", roofKind?.value === "company" && roofKind.quote === ROOF_QUOTE, JSON.stringify(roofKind));
  for (const name of ["Acme Ltd.", "Northway Limited", "Bluewater Corp", "Bluewater Corporation", "Smith & Jones LLP", "Ridge Co.", "Ridge Incorporated"]) check(`22. item 3: "${name}" has a business ending`, namedAsBusiness(name));
  for (const name of ["Dana Smith", "Coco", "Lindsay Corpus", "Marco"]) check(`22. item 3: "${name}" has none`, !namedAsBusiness(name));
  // The everywhere review of #715 (finding 9): an ending alone, a title's name, or two parties named together is not one company.
  for (const name of ["Ltd", "Mr. Co", "Dr. Lin Co", "Bob Testbuilder and Acme Ltd."]) check(`22. finding 9: "${name}" is not read as one company`, !namedAsBusiness(name));
  check("22. finding 9: \"Acme Inc. (the contractor)\" is a company by its name", namedAsBusiness("Acme Inc. (the contractor)"));
  for (const name of ["Mr. Lube Inc.", "Dr. Oetker Ltd.", "John Smith and Sons Ltd.", "Smith and Wesson Inc."]) check(`22. second review: "${name}" is a company`, namedAsBusiness(name));
  // Judge readers on c967e204 (stories 5, 14, 17, 24): the reading's bare figure ("4200") was held in the amount slot as text
  // and shown "4200". Fails when a story amount reaches the slot as anything but its number, shown in the one amount format.
  const MARCO = "Marco sued me for $4,200 after I backed into his car.";
  for (const figure of ["4200", "$4,200", "4,200"]) {
    const marcoHeld = { story: { text: MARCO }, home: { readFrom: MARCO, understood: { understanding: { stated: [{ fact: "amount", value: figure, quote: MARCO }], missing: [], kinds: [] } } } };
    const marco = withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000624", courtPath: "small-claims", revision: "r", sections: marcoHeld } as unknown as Checkpoint), { story: MARCO, reading: readingOfSections(marcoHeld, MARCO), signedIn: true });
    check(`22. a story amount read as "${figure}" is held as its number and shown "$4,200"`, marco.amount.value === 4200 && slotText(marco.amount, (iso) => iso) === "$4,200", JSON.stringify(marco.amount));
    // Review of 333ba3df: the offer page 1 writes as its answer read the number raw ("4200", "Answered: 4200").
    const offer = missingFacts(marco, "reading").find((item) => item.field === "amount");
    check(`22. the story's amount read as "${figure}" is offered as "$4,200"`, offer?.value === "$4,200", JSON.stringify(offer));
  }
}

// 23. The other party's address (round of 10 Dec 2026, Part 2.1). T1's "he lives at 88 Barton Street East in Hamilton"
// left Defendant 1's address boxes empty: the parties reader reads an address only with a province. The reading reads the
// street and the city with their quote; code keeps each only when it is a street (a number and a street) or a place, and
// the quote gives it of the other side, never "I live at ..."; the Parties step offers both for the person to confirm.
{
  const T1_SENTENCE = "I live in Hamilton and he lives at 88 Barton Street East in Hamilton.";
  const T1 = `I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800. I want my $4,500. ${T1_SENTENCE}`;
  check("23. T1's street is kept from its sentence", keptValue(T1, { fact: "otherPartyStreet", value: "88 Barton Street East", quote: T1_SENTENCE }) === "88 Barton Street East");
  check("23. T1's city is kept: the sentence gives Hamilton of the other side too", keptValue(T1, { fact: "otherPartyCity", value: "Hamilton", quote: T1_SENTENCE }) === "Hamilton");
  const OWN = "I live at 12 King Street West in Hamilton and he never paid me back.";
  check("23. the person's own street (\"I live at ...\") is refused", why(OWN, { fact: "otherPartyStreet", value: "12 King Street West", quote: OWN }) === "the person's own address");
  check("23. the person's own city is refused", why(OWN, { fact: "otherPartyCity", value: "Hamilton", quote: OWN }) === "the person's own address");
  check("23. a street with no number is refused", why(T1, { fact: "otherPartyStreet", value: "Barton Street East", quote: T1_SENTENCE }) === "not a street address");
  const HOUSE = `${T1} He went back to his house after that.`;
  check("23. a city that is not a place's name is refused", why(HOUSE, { fact: "otherPartyCity", value: "his house", quote: "He went back to his house after that." }) === "not a place name");
  check("23. a street the quote does not write is refused", why(T1, { fact: "otherPartyStreet", value: "90 Barton Street East", quote: T1_SENTENCE }) === "value not in the quote");
  // The review of 13 Dec 2026: each story below was read the wrong way before. `whyOf` puts the sentence in a story and
  // asks why the value is refused ("kept" when it is not).
  const whyOf = (sentence: string, fact: "otherPartyStreet" | "otherPartyCity", value: string) => why(`${T1} ${sentence}`, { fact, value, quote: sentence });
  const OWN_FORMS: [string, "otherPartyStreet" | "otherPartyCity", string][] = [
    ["I live at 12 King Street West, Hamilton and he never paid.", "otherPartyCity", "Hamilton"],
    ["I live at 12 King Street West, Hamilton and he never paid.", "otherPartyStreet", "12 King Street West"],
    ["My address: 12 King St. He has not answered since.", "otherPartyStreet", "12 King St"],
    ["My home, 12 King St, was damaged by his truck.", "otherPartyStreet", "12 King St"],
    // "He" is the nearest before the value; only the words after it ("that I rent") show it is the person's.
    ["He damaged the house at 12 King St that I rent.", "otherPartyStreet", "12 King St"],
    // Second review of 13 Dec 2026: contractions, "my company", and a home the person shares.
    ["My landlord says I've been at 12 King Street too long.", "otherPartyStreet", "12 King Street"],
    ["He knows I'm at 12 King Street now.", "otherPartyStreet", "12 King Street"],
    ["He knows we've lived in Ottawa for years.", "otherPartyCity", "Ottawa"],
    ["My company is at 12 King Street and he never paid it.", "otherPartyStreet", "12 King Street"],
    ["My store at 12 King Street was broken into by him.", "otherPartyStreet", "12 King Street"],
    ["I live with my brother at 5 Elm Avenue.", "otherPartyStreet", "5 Elm Avenue"],
    ["We rent from him at 5 Elm Ave.", "otherPartyStreet", "5 Elm Ave"],
    // Round of 15 Dec 2026, E6: work the person did is the other side's place only when nothing makes it the person's.
    ["I built my shed at 4 Oak Lane and he took it.", "otherPartyStreet", "4 Oak Lane"],
    ["The deck I built at 4 Oak Lane, my cottage, rotted.", "otherPartyStreet", "4 Oak Lane"],
    ["I parked at 4 Oak Lane and he hit my car.", "otherPartyStreet", "4 Oak Lane"],
  ];
  for (const [sentence, fact, value] of OWN_FORMS) check(`23. the person's own ${fact === "otherPartyCity" ? "city" : "street"} is refused: "${sentence}"`, whyOf(sentence, fact, value) === "the person's own address", String(whyOf(sentence, fact, value)));
  const OTHER_FORMS: [string, "otherPartyStreet" | "otherPartyCity", string][] = [
    ["My landlord lives at 300 Bay Street in Toronto.", "otherPartyStreet", "300 Bay Street"],
    ["My landlord lives at 300 Bay Street in Toronto.", "otherPartyCity", "Toronto"],
    ["Hamilton is where I live, and he is in Toronto now.", "otherPartyCity", "Toronto"],
    ["My contractor's office is at 40 Main St. in Guelph.", "otherPartyCity", "Guelph"],
    // "his company" is the other side's; "my landlord, at ..." is the landlord's; a clause the person ends ("I live in
    // Toronto, he lives at ...") does not reach the other side's.
    ["His company is at 12 King Street in Hamilton.", "otherPartyStreet", "12 King Street"],
    ["I live in Toronto, he lives at 5 Elm Avenue.", "otherPartyStreet", "5 Elm Avenue"],
    ["He'd moved to 5 Elm Avenue by then.", "otherPartyStreet", "5 Elm Avenue"],
    // Round of 15 Dec 2026, E6: the place the person did work for the other side (T2's own sentence) is theirs.
    ["Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September.", "otherPartyStreet", "17 Oakridge Crescent"],
    ["Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September.", "otherPartyCity", "London"],
    ["We renovated the kitchen at 9 Pine Road for them and they never paid.", "otherPartyStreet", "9 Pine Road"],
  ];
  for (const [sentence, fact, value] of OTHER_FORMS) check(`23. the other side's ${fact === "otherPartyCity" ? "city" : "street"} is kept: "${sentence}"`, whyOf(sentence, fact, value) === "kept", String(whyOf(sentence, fact, value)));
  for (const [sentence, fact, value] of [["The accident happened at 300 Bay Street in Toronto.", "otherPartyStreet", "300 Bay Street"], ["Hamilton is where I live, and he never came back.", "otherPartyCity", "Hamilton"]] as const) check(`23. a sentence that names no one before the value gives no one's address: "${sentence}"`, whyOf(sentence, fact, value) === "names no one", String(whyOf(sentence, fact, value)));
  check("23. a court's city is refused with words between (\"the Toronto Small Claims Court\")", whyOf("His lawyer filed at the Toronto Small Claims Court.", "otherPartyCity", "Toronto") === "a court's place");
  // Said of him, so only the street's own word decides.
  for (const [sentence, phrase] of [["He said he would come back in 2 days and never came back.", "2 days and never came back"], ["He drove off in his 2017 Honda Civic.", "2017 Honda Civic"]] as const) check(`23. a number and words that are not a street are refused: "${phrase}"`, whyOf(sentence, "otherPartyStreet", phrase) === "not a street address", String(whyOf(sentence, "otherPartyStreet", phrase)));
  for (const [sentence, value] of [["He said he would pay in August, he promised.", "August"], ["He told Bob Smith he would pay.", "Bob Smith"], ["He moved to Ontario last year.", "Ontario"]] as const) check(`23. "${value}" is not kept as a city`, whyOf(sentence, "otherPartyCity", value) === "not a place name", String(whyOf(sentence, "otherPartyCity", value)));
  check("23. a court's city is refused (\"his lawyer said to file at the Toronto courthouse\")", whyOf("His lawyer said to file at the Toronto courthouse.", "otherPartyCity", "Toronto") === "a court's place");
  check("23. a court's city is refused (\"the trial is at Brampton court\", he said)", whyOf("He said the trial is at Brampton court.", "otherPartyCity", "Brampton") === "a court's place");
  check("23. \"US\" in capitals is not the person (\"he works for US Steel at 40 Main St\")", whyOf("He works for US Steel at 40 Main St in Guelph.", "otherPartyStreet", "40 Main St") === "kept");
  // End to end: the record the reading saved, through the one owner (storyReadOf), to the Parties step's offers.
  const held = { story: { text: T1 }, home: { readFrom: T1, understood: { understanding: { stated: [{ fact: "otherPartyStreet", value: "88 Barton Street East", quote: T1_SENTENCE }, { fact: "otherPartyCity", value: "Hamilton", quote: T1_SENTENCE }], missing: [], kinds: [] } } } };
  const file = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000623", courtPath: "small-claims", revision: "r", sections: held } as unknown as Checkpoint);
  const address = readPartyDetails(file, held, true).other ?? {};
  check("23. the read address reaches the Parties step through storyReadOf (signed in)", address.street?.value === "88 Barton Street East" && address.city?.value === "Hamilton", JSON.stringify(address));
  check("23. nothing is read for a guest", Object.keys(readPartyDetails(file, held, false)).length === 0);
  const blank: PartiesRecord = { version: 1, list: [{ id: "you", you: true, side: "yours", details: {}, unsure: [] }, { id: "o1", side: "other", details: { fullName: "Jordan Pell" }, unsure: [] }], declined: [] };
  const offered = storyPartyOffers(T1, blank, { value: "Jordan Pell", quote: "Jordan Pell" }, { readDetails: { other: address } });
  const streetOffer = offered.find((offer) => offer.party === "other:1" && offer.detail === "street");
  check("23. the Parties step offers Jordan Pell's street and city, each with the story's words", streetOffer?.value === "88 Barton Street East" && streetOffer.quote === T1_SENTENCE && offered.some((offer) => offer.party === "other:1" && offer.detail === "city" && offer.value === "Hamilton"), JSON.stringify(offered));
  check("23. the offer is for the other party held (Defendant 1)", streetOffer ? partyOfOffer(blank, streetOffer)?.id === "o1" : false);
  const heldStreet: PartiesRecord = { ...blank, list: blank.list.map((party) => (party.id === "o1" ? { ...party, details: { ...party.details, street: "88 Barton Street East" } } : party)) };
  check("23. a street the record holds is not offered again", !storyPartyOffers(T1, heldStreet, { value: "Jordan Pell", quote: "Jordan Pell" }, { readDetails: { other: address } }).some((offer) => offer.detail === "street"));
  // The reading's address names no party: with two other parties held it is offered for neither (it went to Bob for
  // "Alice lives at ..."; review of 13 Dec 2026).
  const two: PartiesRecord = { ...blank, list: [...blank.list, { id: "o2", side: "other", details: { fullName: "Alice Fay" }, unsure: [] }] };
  check("23. with two other parties the read address is offered for neither", !storyPartyOffers(T1, two, { value: "Jordan Pell", quote: "Jordan Pell" }, { readDetails: { other: address } }).some((offer) => offer.detail === "street" || offer.detail === "city"));
  check("23. a street turned down is not offered again", streetOffer ? !storyPartyOffers(T1, { ...blank, declined: [streetOffer.key] }, { value: "Jordan Pell", quote: "Jordan Pell" }, { readDetails: { other: address } }).some((offer) => offer.detail === "street") : false);
}

// 24. THE DEFENCE'S DAY AND THE CONFERENCE'S DAY FROM THE READING (round of 10 Dec 2026, Part 2.1; places list
// feat-story-defence-conference-dates.md). T2 says "I filed my defence on December 2." and "a notice of settlement conference
// for February 9 2027 at 1:30"; page 1 asked both again and page 2 showed neither. Fails when either is asked again after the
// reading kept it, when either is counted before the person confirms it (check 21), when the time is dropped, or when a
// day the quote does not tie to that moment is kept.
{
  const t2 = journeys.find((journey) => journey.id === "T2");
  const story = t2?.story ?? "";
  const DEFENCE = "I filed my defence on December 2.";
  const CONFERENCE = "Now I got a notice of settlement conference for February 9 2027 at 1:30.";
  check("24. T2's story still writes both sentences (the checks below read them)", story.includes(DEFENCE) && story.includes(CONFERENCE));
  const stated = [
    { fact: "defenceFiled", value: "Yes", quote: DEFENCE },
    { fact: "defenceFiledDate", value: "2026-12-02", quote: DEFENCE },
    { fact: "conferenceDate", value: "2027-02-09", quote: CONFERENCE },
  ];
  const kept = checkedStated(stated, story);
  check("24. the reading's defence day and conference day are kept", kept.rejected.length === 0 && kept.kept.length === 3, JSON.stringify(kept.rejected));
  const conference = kept.kept.find((entry) => entry.fact === "conferenceDate");
  check("24. the conference is held with the time its quote writes, as written", conference !== undefined && heldValueOf(conference, story) === "February 9, 2027 at 1:30", conference ? heldValueOf(conference, story) : "none");
  const noTime = checkedStated([{ fact: "conferenceDate", value: "2027-02-09", quote: "The settlement conference is on February 9, 2027." }], "The settlement conference is on February 9, 2027.").kept[0];
  check("24. a conference with no time written is held as its day", noTime !== undefined && heldValueOf(noTime, "The settlement conference is on February 9, 2027.") === "2027-02-09");
  // The checks on the reading: each would keep a wrong day.
  const why = (fact: string, value: string, quote: string, text = story) => checkedStated([{ fact, value, quote }], text).rejected[0]?.why ?? "kept";
  check("24. a defence day whose quote is about being served is refused", why("defenceFiledDate", "2026-11-13", "I was handed a plaintiff's claim in person on November 13 2026.") === "the quote names another moment");
  // Review of 13 Dec 2026: a quote with the word "defence" that is about being served or about a deadline.
  const DUE = "I was served on November 13 2026 and my defence is due December 3 2026.";
  check("24. a defence day whose quote is about being served is refused, even with the word defence", why("defenceFiledDate", "2026-11-13", DUE, `${story} ${DUE}`) === "the quote names another moment");
  const DEADLINE = "The deadline for my defence was December 3 2026.";
  check("24. a defence day whose quote is a deadline is refused", why("defenceFiledDate", "2026-12-03", DEADLINE, `${story} ${DEADLINE}`) === "the quote names another moment");
  check("24. a conference day whose quote names no settlement conference is refused", why("conferenceDate", "2026-11-13", "I was handed a plaintiff's claim in person on November 13 2026.") === "the quote names another moment");
  // The date type keeps a day within a month of a story day (a defence filed "on December 2"); a court date is written.
  check("24. a conference day the quote does not write (a day later) is refused", why("conferenceDate", "2027-02-10", CONFERENCE) === "value not in the quote");
  check("24. a month alone is no defence day", why("defenceFiledDate", "December 2026", DEFENCE) === "value not in the quote");
  check("24. a month alone is no conference day", why("conferenceDate", "February 2027", CONFERENCE) === "value not in the quote");

  // The page's record, signed in, at T2's step (the person being sued, the settlement conference scheduled).
  const situation = { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-13", court: "small-claims", courtFrom: "papers", stage: "defendant:awaiting-settlement-conference" } };
  const sectionsOf = (builder: Record<string, unknown>) => ({ story: { text: story }, situation, home: { readFrom: story, understood: { understanding: { stated, kinds: [] } } }, builder });
  const fileOf = (builder: Record<string, unknown>) => withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000824", courtPath: "small-claims", revision: "r", sections: sectionsOf(builder) } as unknown as Checkpoint), { story, reading: readingOfSections(sectionsOf(builder), story), signedIn: true });
  const before = fileOf({});
  const held = storyAnswers(before);
  check("24. page 1 holds the conference under its own question, with its time", held["sc-date-settlement-conference"] === "February 9, 2027 at 1:30", JSON.stringify(held));
  check("24. page 1 holds the defence day under its own question", held["sc-date-defence-filed"] === "2026-12-02", JSON.stringify(held));
  check("24. the keys are the questions page 1 asks", storyAnswerKey("conferenceDate") === "sc-date-settlement-conference" && storyAnswerKey("defenceFiledDate") === "sc-date-defence-filed" && extraAnswerId("defenceFiledDate") === "sc-date-defence-filed");
  const marks = storyHeldOf(before, held);
  check("24. both are marked as the story's; the defence day, whose quote writes no year, as worked out", marks["sc-date-settlement-conference"]?.quote === CONFERENCE && !marks["sc-date-settlement-conference"]?.workedOut && marks["sc-date-defence-filed"]?.workedOut === true, JSON.stringify(marks));
  const pending = fileOf({ initialAnswers: held, storyHeld: marks });
  const lines = reviewLines(pending).filter((line) => line.fact === "conferenceDate" || line.fact === "defenceFiledDate");
  // C3 (round of 15 Dec 2026): the conference on page 2 is the day in the screen format with its time as the story writes it.
  check("24. page 2 lists both, from the story, not yet confirmed", lines.length === 2 && lines.every((line) => line.pending) && lines.some((line) => line.words === "Tuesday, February 9, 2027 at 1:30") && lines.some((line) => line.words === "Wednesday, December 2, 2026"), JSON.stringify(lines));
  check("24. page 2's label for the defence day is the one shared label", reviewLines(pending).some((line) => line.kind === "extra" && line.fact === "defenceFiledDate" && line.label === UNDERSTOOD_EXTRA_LABELS.defenceFiledDate));
  // Check 21: nothing counted before the Yes; both counted after it, the conference with its time.
  const counted = withCaseFileDates({}, pending, fullDayIn);
  check("24. before the person confirms, neither day is counted from", !counted["sc-date-settlement-conference"] && !counted["sc-date-defence-filed"], JSON.stringify(counted));
  const confirmed = fileOf({ initialAnswers: held, storyHeld: {} });
  const days = withCaseFileDates({}, confirmed, fullDayIn);
  check("24. once confirmed, both days are counted from", days["sc-date-settlement-conference"] === "2027-02-09" && days["sc-date-defence-filed"] === "2026-12-02", JSON.stringify(days));
  check("24. once confirmed, the conference's time is the step's", caseFileTimes(days, confirmed)["sc-date-settlement-conference"] === "1:30", JSON.stringify(caseFileTimes(days, confirmed)));
  // Never the rules reader: only the checked reading fills them.
  const guest = withStoryStated(caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000825", courtPath: "small-claims", revision: "r", sections: sectionsOf({}) } as unknown as Checkpoint), { story, reading: readingOfSections(sectionsOf({}), story), signedIn: false });
  check("24. with no reading (a guest), neither is held", guest.conferenceDate.state === "not-asked" && !guest.storyStated?.defenceFiledDate, JSON.stringify({ conference: guest.conferenceDate, stated: guest.storyStated }));
}

// 25. The someone else the own claim may be against (round of 10 Dec 2026, Part 3.7; site owner, 11 Dec 2026): T2's
// subcontractor, read by the checked reading (ownClaimParty), offered on page 1 by its one reader
// (parties/ownClaimParty.ts) for the person being sued only, and never in a Form 10A box until they say Yes (check 21).
{
  const STONELINE = "The gravel base and the concrete were done by my subcontractor Stoneline Concrete Ltd., who gave a two year warranty on their work.";
  check("25. T2's subcontractor is kept from its sentence", keptValue(T2_FULL, { fact: "ownClaimParty", value: "Stoneline Concrete Ltd.", quote: STONELINE }) === "Stoneline Concrete Ltd.");
  check("25. a name the quote does not write is refused", why(T2_FULL, { fact: "ownClaimParty", value: "Stoneline Paving Ltd.", quote: STONELINE }) !== "kept");
  check("25. a relation word is no name (\"my subcontractor\")", why(T2_FULL, { fact: "ownClaimParty", value: "my subcontractor", quote: STONELINE }) !== "kept");
  // 25b. E3 (round of 15 Dec 2026): the name comes back from the model exactly as written, its final period included. It
  // went to the model as "[name 1]." (the fallback reader's "Stoneline Concrete Ltd", nameFallback.ts) and came back as
  // "Stoneline Concrete Ltd" (the owner's Chrome test of T2).
  const labels = bodyNameLabels({ story: T2_FULL });
  const stoneline = labels.find((item) => item.name === "Stoneline Concrete Ltd.");
  const sent = withNameLabels(T2_FULL, labels);
  check("25b. T2: the name with its period is labelled whole, so the model sees no part of it", Boolean(stoneline) && !/Stoneline/.test(sent) && sent.includes(`${stoneline?.label}, who gave`), JSON.stringify(labels.map((item) => item.name)));
  check("25b. the model's label comes back as written, \"Stoneline Concrete Ltd.\"", Boolean(stoneline) && withRealNames(stoneline!.label, labels) === "Stoneline Concrete Ltd.");
  check("25b. at the end of the model's sentence it comes back with one period, never two", Boolean(stoneline) && withRealNames(`The work was done by ${stoneline!.label}.`, labels) === "The work was done by Stoneline Concrete Ltd.");
  const NO_PERIOD = "My subcontractor Stoneline Concrete Ltd did the concrete and I paid them $3,000.";
  check("25b. a name written without the period stays without it", !bodyNameLabels({ story: NO_PERIOD }).some((item) => item.name.endsWith(".")) && withRealNames(withNameLabels(NO_PERIOD, bodyNameLabels({ story: NO_PERIOD })), bodyNameLabels({ story: NO_PERIOD })) === NO_PERIOD);
  check("25b. T2's sentence that names it makes the round trip unchanged", withRealNames(withNameLabels(STONELINE, labels), labels) === STONELINE);
  const served = { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-13", court: "small-claims", courtFrom: "papers", stage: "defendant:awaiting-settlement-conference" } };
  const suing = { record: { where: "starting", court: "small-claims" } };
  const sectionsWith = (situation: unknown, stated: unknown[], answers: Record<string, string> = {}) => ({ story: { text: T2_FULL }, situation, home: { readFrom: T2_FULL, understood: { understanding: { stated, kinds: [] } } }, builder: { initialAnswers: { defendantsClaim: "Yes", "sc-own-claim-against": ownClaimChoice("someone-else"), ...answers } } });
  const fileWith = (sections: Record<string, unknown>) => caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000837", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
  const STATED = [{ fact: "otherParty", value: "Grace Whitfield", quote: T2_QUOTE }, { fact: "ownClaimParty", value: "Stoneline Concrete Ltd.", quote: STONELINE }];
  const page = sectionsWith(served, STATED);
  const offer = ownClaimPartyFromStory(fileWith(page), page, true);
  check("25. page 1 offers Stoneline Concrete Ltd., a company, with what Yes saves", offer?.name === "Stoneline Concrete Ltd." && offer.kind === "company" && offer.answers[`${OWN_CLAIM_PARTY_ID}companyName`] === "Stoneline Concrete Ltd." && offer.answers[`${OWN_CLAIM_PARTY_ID}kind`] === "company" && offer.quote === STONELINE, JSON.stringify(offer));
  check("25. nothing is offered to a guest", ownClaimPartyFromStory(fileWith(page), page, false) === null);
  const bringing = sectionsWith(suing, STATED);
  check("25. nothing is offered to the person suing", ownClaimPartyFromStory(fileWith(bringing), bringing, true) === null);
  const named = sectionsWith(served, STATED, { [`${OWN_CLAIM_PARTY_ID}companyName`]: "Another Name Inc." });
  check("25. nothing is offered once a name is held", ownClaimPartyFromStory(fileWith(named), named, true) === null);
  const theirs = sectionsWith(served, [{ fact: "otherParty", value: "Grace Whitfield", quote: T2_QUOTE }, { fact: "ownClaimParty", value: "Grace Whitfield", quote: T2_QUOTE }]);
  check("25. the other side's own name is never offered as the someone else", ownClaimPartyFromStory(fileWith(theirs), theirs, true) === null);
  const person = sectionsWith(served, [{ fact: "ownClaimParty", value: "Grace Whitfield", quote: T2_QUOTE }]);
  const asPerson = ownClaimPartyFromStory(fileWith(person), person, true);
  check("25. a person's name is split at its last space, as the Parties step splits one", asPerson?.kind === "person" && asPerson.answers[`${OWN_CLAIM_PARTY_ID}firstName`] === "Grace" && asPerson.answers[`${OWN_CLAIM_PARTY_ID}lastName`] === "Whitfield", JSON.stringify(asPerson));
  // The other side in other words (review of 13 Dec 2026): a shorter name, a middle name, another company ending.
  for (const [other, read] of [["Stoneline Concrete Ltd.", "Stoneline"], ["Grace Anne Whitfield", "Grace Whitfield"], ["Stoneline Concrete Limited", "Stoneline Concrete Ltd."]] as const) {
    const sections = sectionsWith(served, [{ fact: "otherParty", value: other, quote: `${other} is suing me.` }, { fact: "ownClaimParty", value: read, quote: `${read} did the work.` }]);
    const story = `${T2_FULL} ${other} is suing me. ${read} did the work.`;
    const withStory = { ...sections, story: { text: story }, home: { ...sections.home, readFrom: story } };
    check(`25. the other side "${other}" is not offered back as "${read}"`, ownClaimPartyFromStory(fileWith(withStory), withStory, true) === null);
  }
  // No and Not sure are kept under the shared offer's key: every name the reading can keep gives a key the store takes.
  for (const name of ["O'Brien Concrete Ltd.", "Smith & Sons Ltd.", "Béton Laval Ltée", "Stoneline Concrete, Inc.", "Renée Côté"]) check(`25. "${name}" gives an offer key the shared store keeps`, isOfferKey(ownClaimPartyOfferKey(name)), ownClaimPartyOfferKey(name));
  const oneWord = sectionsWith(served, [{ fact: "ownClaimParty", value: "Stoneline", quote: "I think if anyone owes her it's Stoneline, not me." }]);
  const alone = ownClaimPartyFromStory(fileWith(oneWord), oneWord, true);
  check("25. a one-word name is a first name, as the Parties step holds one", alone?.answers[`${OWN_CLAIM_PARTY_ID}firstName`] === "Stoneline" && !alone.answers[`${OWN_CLAIM_PARTY_ID}lastName`], JSON.stringify(alone));
  // Check 21: offered is not saved. Form 10A's Defendant name box holds Stoneline only once Yes has saved its answers.
  const nameBox = (sections: Record<string, unknown>) => fillForm(FORM_10A, formContextOfFile(fileWith(sections), [])).find((result) => result.box === "Last name, or name of company - Defendant");
  const before = nameBox(page);
  check("25. before Yes, Form 10A's Defendant name box is not filled from the story", before?.state !== "filled", JSON.stringify(before));
  const after = nameBox(sectionsWith(served, STATED, offer?.answers ?? {}));
  check("25. after Yes, Form 10A's Defendant name box holds Stoneline Concrete Ltd.", after?.state === "filled" && after.value === "Stoneline Concrete Ltd.", JSON.stringify(after));
  const boxes = readFileSync("app/builder/_flow/OwnClaimPartyBoxes.tsx", "utf8");
  check("25. page 1 saves the story's name only on Yes", /onUse=\{\(\) => \{ for \(const \[id, value\] of Object\.entries\(fromStory\.answers\)\) type\(id, value, true\); \}\}/.test(boxes) && (boxes.match(/fromStory\.answers/g) ?? []).length === 1);
  const questions = readFileSync("app/builder/_flow/CaseQuestions.tsx", "utf8");
  check("25. the offer shows the kind with the name, so Yes confirms both, and is kept under the one key", /what=\{OWN_CLAIM_PARTY_OFFER\(fromStory\.name, PARTY_KIND_WORDS\[fromStory\.kind\]\)\}/.test(boxes) && /key: fromStory\.offerKey/.test(boxes));
  check("25. the offer's words: \"Stoneline Concrete Ltd. (a company or business)\"", OWN_CLAIM_PARTY_OFFER("Stoneline Concrete Ltd.", PARTY_KIND_WORDS.company) === "Stoneline Concrete Ltd. (a company or business)");
  check("25. page 1 passes the one reader's offer to the boxes", /ownClaimPartyFromStory\(record, /.test(questions) && /fromStory=\{ownClaimFromStory\}/.test(questions));
}

// 26. A child did it (round of 10 Dec 2026, Part 3.6): the story says the person who did it is under 18, the reading
// states it with the story's words, and page 2 shows "A child was flying or playing" (Parental Responsibility Act, 2000,
// s. 2) first. Before this, nothing read the catalogue's partyIsMinor and the item never showed.
{
  const KIND = "sc-claim-drone-ball-or-sports-equipment";
  const resultsOf = (text: string, stated: unknown[], kind: string = KIND, more: { answers?: Record<string, string>; choices?: Record<string, string> } = {}) => {
    const sections = { story: { text }, home: { readFrom: text, understood: { understanding: { stated, kinds: [] } } } };
    const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000626", courtPath: "small-claims", revision: "r", sections: { ...sections, situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind, ...(more.answers ?? {}) } } } } as unknown as Checkpoint);
    const record = withStoryStated(base, { story: text, reading: readingOfSections(sections, text), signedIn: true, choices: more.choices });
    return { record, results: scResults(record) };
  };
  const CHILD = "On June 2, 2026 the neighbour's son kicked his soccer ball through my front window. The repair cost $650.";
  const ADULT = "On June 2, 2026 my neighbour, who is 45 years old, kicked his soccer ball through my front window. The repair cost $650.";
  const childKey = `${KIND}|consideration|child-was-playing-ds`;
  const child = resultsOf(CHILD, [{ fact: "partyIsMinor", value: "Yes", quote: "the neighbour's son kicked his soccer ball through my front window" }]);
  check("26. the reading's \"Yes\" with the story's words gives the catalogue's partyIsMinor", readingAnswersOf(child.record).partyIsMinor === true, JSON.stringify(readingAnswersOf(child.record)));
  check("26. page 2 shows \"A child was flying or playing\" first, once, and not again under what the other side may raise", child.results.leading.map((line) => line.key).join() === childKey && child.results.leading[0]?.name === "A child was flying or playing" && !child.results.considerations.some((line) => line.key === childKey));
  check("26. the leading item keeps its source (Parental Responsibility Act, 2000)", /Parental Responsibility Act/.test(child.results.leading[0]?.text ?? "") && Boolean(child.results.leading[0]?.sourceUrl));
  const adult = resultsOf(ADULT, [{ fact: "partyIsMinor", value: "No", quote: "my neighbour, who is 45 years old, kicked his soccer ball through my front window" }]);
  check("26. an adult who did it: the child item does not show", readingAnswersOf(adult.record).partyIsMinor === false && adult.results.leading.length === 0 && !adult.results.considerations.some((line) => line.key === childKey));
  const claimed = resultsOf(ADULT, [{ fact: "partyIsMinor", value: "Yes", quote: "my neighbour, who is 45 years old, kicked his soccer ball through my front window" }]);
  check("26. a \"Yes\" whose words show an adult is not kept, and shows nothing", readingAnswersOf(claimed.record).partyIsMinor === undefined && claimed.results.leading.length === 0);
  const silent = resultsOf(ADULT, []);
  check("26. a story the reading says nothing about shows no child item (hidden by default)", silent.results.leading.length === 0);
  check("26. the list the reading is given asks for a party under 18 with the story's words", READ_FACTS.partyIsMinor.type === "yes-no" && /under 18/.test(READ_FACTS.partyIsMinor.means));
  const blocks = readFileSync("app/builder/_flow/ResultsBlocks.tsx", "utf8");
  // The blocks are the Overview's, under its step card and the own claim's card, since the fix list of 22 Dec 2026 (items 2 and 3).
  check("26. the results draw the leading items first, before the deadlines and the checklist; the own claim's card is the Overview's, drawn once", blocks.indexOf("results.leading.map") > 0 && blocks.indexOf("results.leading.map") < blocks.indexOf("results-deadlines") && blocks.indexOf("results.leading.map") < blocks.indexOf("results-checklist") && !blocks.includes("<OwnClaimCard") && (readFileSync("app/cases/[id]/page.tsx", "utf8").match(/<OwnClaimCard\b/g) ?? []).length === 1);

  // 26b. Part 3.6, second part: the Parties step asks the person suing for the parent's name, read from page 2's leading
  // child item (scResults.ts parentIsAsked), never from partyIsMinor alone, which also covers a child who was hurt.
  check("26b. the child did it, the person suing: the Parties step asks for the parent's name", bringsTheCase(child.record) && parentIsAsked(child.record));
  check("26b. an adult who did it, or a story silent on age: no parent's name asked", !parentIsAsked(adult.record) && !parentIsAsked(claimed.record) && !parentIsAsked(silent.record));
  const responding = { ...child.record, side: { ...child.record.side, state: "answered", value: "responding" } } as typeof child.record;
  check("26b. the person being sued is never asked for the other side's parent", !bringsTheCase(responding) && !parentIsAsked(responding));
  const hurt = resultsOf("On June 2, 2026 my son, who is 9, broke his arm at Maple Daycare because the climber was loose. The bills cost $650.", [{ fact: "partyIsMinor", value: "Yes", quote: "my son, who is 9, broke his arm at Maple Daycare" }], "sc-claim-injury-at-school-or-daycare");
  check("26b. a child who was hurt (injury at a daycare): no parent's name asked", readingAnswersOf(hurt.record).partyIsMinor === true && !parentIsAsked(hurt.record), JSON.stringify(hurt.results.leading.map((line) => line.key)));
  // The owner's words (15 Dec 2026): the age is the story's, not yet confirmed; the law is s. 2 (1) of the Act, shown with
  // the child item's own source (the Act on ontario.ca) and the day it was checked.
  check("26b. the words say the age is the story's, not yet confirmed, name s. 2 (1) of the Act and ask for the parent's name", /^Your story says .*under 18 \(not yet confirmed\)\./.test(CHILD_PARENT_NAME_HINT) && /Parental Responsibility Act, 2000, s\. 2 \(1\)/.test(CHILD_PARENT_NAME_HINT) && /enter the parent's name here\.$/.test(CHILD_PARENT_NAME_HINT));
  const asked = parentAsk(child.record);
  check("26b. the offer carries the Act's source and its checked day, and is not yet confirmed", Boolean(asked && /^https:\/\/www\.ontario\.ca\/laws\//.test(asked.line.sourceUrl ?? "") && asked.line.verifiedAt && !asked.confirmed), JSON.stringify(asked?.line));
  // Yes / No / I'm not sure, as every story value.
  const said = (more: { answers?: Record<string, string>; choices?: Record<string, string> }) => resultsOf(CHILD, [{ fact: "partyIsMinor", value: "Yes", quote: "the neighbour's son kicked his soccer ball through my front window" }], KIND, more).record;
  const yes = said({ answers: { [PARTY_IS_MINOR_ANSWER]: "Yes" } });
  check("26b. Yes: kept as the person's answer, the offer is not made again, the child item and the parent's name stay", readingAnswersOf(yes).partyIsMinor === true && parentAsk(yes)?.confirmed === true && scResults(yes).leading.length === 1);
  for (const choice of ["no", "unsure"] as const) {
    const record = said({ choices: { [PARTY_IS_MINOR_OFFER]: choice } });
    check(`26b. ${choice === "no" ? "No, that's not right" : "I'm not sure"}: the story's "under 18" is not read, so page 2's child item and the parent's name go`, readingAnswersOf(record).partyIsMinor === undefined && scResults(record).leading.length === 0 && parentAsk(record) === null);
  }
  const silentYes = resultsOf(ADULT, [], KIND, { answers: { [PARTY_IS_MINOR_ANSWER]: "Yes" } }).record;
  check("26b. the person's own Yes holds even where the reading said nothing", readingAnswersOf(silentYes).partyIsMinor === true);
  const parties = readFileSync("app/_components/PartiesStep.tsx", "utf8");
  check("26b. the Parties step offers the words with the three choices, from parentAsk on the flow record page 2 reads, on the first other party only, until Yes", /const storyFile = flowCaseFileOf\(/.test(parties) && /const parentOffer = parentAsk\(storyFile\);/.test(parties) && /\{parentOffer && !parentOffer\.confirmed && party\.id === firstOther\?\.id \? \(\s*<UseSuggestion offer=\{\{ key: PARTY_IS_MINOR_OFFER, fact: null \}\}/.test(parties) && /ask=\{CHILD_PARENT_NAME_HINT\}/.test(parties) && /\[PARTY_IS_MINOR_ANSWER\]: "Yes"/.test(parties) && (parties.match(/CHILD_PARENT_NAME_HINT/g) ?? []).length === 2);
}

{
  // 27. E1 (round of 15 Dec 2026): a value never says the opposite of its line. T1's "What was paid" held "The seller has
  // not paid the requested $4,500", from "... and he never paid."
  const T1 = "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800. His online ad and the bill of sale both said it was never in an accident and the transmission was fine, and when I texted him before buying he said \"nope never\". On September 5 the transmission died on the 403 and I had to get it towed, that was $150. Bayview Auto replaced the transmission for $4,350 on September 9 and the mechanic found an old frame repair from an accident. Jordan says sold as is and told me not to contact him again. I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid. I want my $4,500. I live in Hamilton and he lives at 88 Barton Street East in Hamilton.";
  const NEVER = "I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid.";
  check("27. T1: \"What was paid\" never holds what was not paid (the live run's value and quote)", why(T1, { fact: "paymentHistory", value: "The seller has not paid the requested $4,500.", quote: NEVER }) === "says the opposite of its line");
  check("27. T1: the same quote with a neutral value is refused too: the quote says the opposite", why(T1, { fact: "paymentHistory", value: "$4,500 demanded by September 30", quote: NEVER }) === "says the opposite of its line");
  check("27. T1: the price paid for the car is kept (\"... for $9,800\" names no refusal)", why(T1, { fact: "amountPaid", value: "9800", quote: "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800." }) === "kept");
  check("27. \"Amount paid\" from \"he never paid\" is refused", why(T1, { fact: "amountPaid", value: "4500", quote: NEVER }) === "says the opposite of its line");
  check("27. \"He has not paid anything\" is refused as what was paid", why(STORY, { fact: "paymentHistory", value: "He has not paid anything", quote: "He has not paid anything." }) === "says the opposite of its line");
  const MIXED = "I paid $600 in June but he never paid the rest back to me.";
  check("27. a payment beside a refusal is kept (\"I paid $600 in June but he never paid the rest\")", why(MIXED, { fact: "paymentHistory", value: "$600 paid in June", quote: MIXED }) === "kept");
  const PAID = "In March 2026 I paid them a $12,500 deposit by e-transfer.";
  check("27. a plain payment is kept", why(PAID, { fact: "paymentHistory", value: "$12,500 deposit by e-transfer", quote: PAID }) === "kept");
  const GAVE = "she gave me 2000 to start the job as a deposit and I started work.";
  check("27. words that never name paying are not refused (\"she gave me 2000\")", why(GAVE, { fact: "paymentHistory", value: "she gave me 2000 to start the job as a deposit", quote: GAVE }) === "kept");
  const UNPAID = "The invoice for $3,200 is still unpaid after three months.";
  check("27. \"unpaid\" is refused as what was paid", why(UNPAID, { fact: "paymentHistory", value: "$3,200 invoice unpaid", quote: UNPAID }) === "says the opposite of its line");
  const REFUSED = "She refused to pay the $1,100 balance when I finished the deck.";
  check("27. \"refused to pay\" is refused as what was paid", why(REFUSED, { fact: "paymentHistory", value: "refused to pay the $1,100 balance", quote: REFUSED }) === "says the opposite of its line");
  const NO_RECEIPT = "I don't have the receipt for the repair anymore.";
  check("27. \"Evidence you have\" never holds what the person does not have", why(NO_RECEIPT, { fact: "evidence", value: "the receipt for the repair", quote: NO_RECEIPT }) === "says the opposite of its line");
  const SOME = "I don't have the receipt but I have the texts and photos of the damage.";
  check("27. evidence the person has, beside what they do not, is kept", why(SOME, { fact: "evidence", value: "the texts and photos of the damage", quote: SOME }) === "kept");
  check("27. a line naming no act (\"What you want\") is never refused for a \"not\"", why(T1, { fact: "wants", value: "my $4,500", quote: "I want my $4,500." }) !== "says the opposite of its line" && !saysTheOpposite("wants", "he never paid"));
}

{
  // 28. E2 (round of 15 Dec 2026): "Evidence you have" lists every document the story names. T1 left out the repair's
  // invoice, the tow's receipt and the demand letter; T2 listed only the email.
  const means = READ_FACTS.evidence.means;
  check("28. the reading is asked for every piece of evidence the story names, not only what the person says they have", /every piece of evidence the story names/.test(means) && !/says they have/.test(means));
  check("28. ... the receipt or invoice of each cost the story says was paid", /receipt or invoice for each cost the story says was paid/.test(means));
  check("28. ... a document named only by what it was for (the demand letter sent, the written warning given)", /demand letter sent/.test(means) && /written warning given/.test(means));
  check("28. ... never court papers served", /never court papers served/.test(means));
  check("28. the instruction reaches the reading (its catalogue)", readFactsCatalogue().includes("receipt or invoice for each cost"));
  const T1 = "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800. His online ad and the bill of sale both said it was never in an accident and the transmission was fine, and when I texted him before buying he said \"nope never\". On September 5 the transmission died on the 403 and I had to get it towed, that was $150. Bayview Auto replaced the transmission for $4,350 on September 9 and the mechanic found an old frame repair from an accident. Jordan says sold as is and told me not to contact him again. I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid. I want my $4,500. I live in Hamilton and he lives at 88 Barton Street East in Hamilton.";
  const LIST = "Online ad; bill of sale; pre-purchase text messages; $150 towing receipt; $4,350 Bayview Auto transmission replacement invoice; mechanic who found the old accident-related frame repair; September 20 demand letter.";
  const QUOTE = "His online ad and the bill of sale both said it was never in an accident and the transmission was fine, and when I texted him before buying he said \"nope never\". On September 5 the transmission died on the 403 and I had to get it towed, that was $150. Bayview Auto replaced the transmission for $4,350 on September 9 and the mechanic found an old frame repair from an accident. Jordan says sold as is and told me not to contact him again. I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid.";
  check("28. T1: the list of every document, with the reading's quote, is kept (not refused by E1's \"never paid\")", why(T1, { fact: "evidence", value: LIST, quote: QUOTE }) === "kept");
  const kept = checkedStated([{ fact: "evidence", value: LIST, quote: QUOTE }], T1).kept[0];
  const held = kept ? heldValueOf(kept, T1) : "";
  check("28. T1: the held line names the tow receipt, the repair invoice and the demand letter", /towing receipt/.test(held) && /replacement invoice/.test(held) && /demand letter/.test(held));
}

// 29. EVERY PARTY DETAIL THE STORY GIVES (site owner's live test of 20 Dec 2026, T4, item 1b). T4's story, read the way a
// correct reading writes it once the labels are put back: every detail of both parties and both people is kept, each
// value only where the story writes it; a postal code off by one letter, a phone off by one digit, an email changed, the
// other side's phone given as the person's, and a party given as a witness are each dropped; and the Parties step offers
// every detail for the person and for the other side (reading first).
{
  const T4 = "My name is TEST Marcus Bell. I live at 27 TEST Cedar Lane, Barrie, Ontario L4N 2K9. My phone is 705-555-0134 and my email is marcus.bell@test-mail.example. I am an individual, not a business, I am over 18, and I don't have a lawyer or anyone representing me.\nI am suing TEST Daniel Kovac, who runs a fencing business under the name TEST Kovac Fencing. It is not a corporation; he runs it himself. His business address is 112 TEST Bayfield Street, Barrie, Ontario L4M 3B5. His phone is 705-555-0187 and his email is dan@kovacfencing-test.example. He is over 18.\nOn April 6, 2026, I signed a written quote with Daniel Kovac to build a 120-foot cedar fence around my backyard at 27 TEST Cedar Lane for $8,400 including HST. The quote says the posts would be set in concrete 4 feet deep. I paid him a $4,200 deposit by e-transfer on April 6, 2026. He finished the fence on May 14, 2026, and I paid the other $4,200 by e-transfer on May 15, 2026. I paid $8,400 in total.\nOn August 3, 2026, a 40-foot section of the fence leaned over and fell into my yard. There was no storm that day. When I looked, the posts were only about 18 inches deep, not 4 feet. I texted Daniel the same day with photos. He replied that it was the weather and not his problem. On August 5, 2026, I paid TEST Barrie Junk Removal $250 to haul away the fallen section. On August 10, 2026, Daniel emailed me saying he would not fix or rebuild anything.\nOn August 20, 2026, TEST Laura Chen of TEST Simcoe Fence & Deck Ltd. inspected the fence. Her written report says all the posts are about 18 inches deep instead of the 4 feet in the quote, and the whole fence has to be taken down and rebuilt. She quoted $6,900 including HST to remove and rebuild it.\nOn September 1, 2026, I sent Daniel a demand letter by registered mail asking him to pay me $7,150 by September 18, 2026. Canada Post shows it was delivered on September 4, 2026. He never replied, and I phoned him on September 21, 2026 with no answer.\nMy neighbour, TEST Ravi Mehta of 29 TEST Cedar Lane, Barrie, Ontario L4N 2K9, phone 705-555-0162, watched the fence being built in May and saw how shallow the posts were.\nI want $7,150: $6,900 to rebuild the fence and $250 for the removal. I also want pre-judgment and post-judgment interest under the Courts of Justice Act starting from August 3, 2026, and my court costs. I have not filed anything in court yet. I want to file at the Small Claims Court in Barrie, because the fence is in Barrie and Daniel's business is in Barrie.";
  const line = (start: string) => sentences(T4).map((item) => item.trim()).find((item) => item.startsWith(start)) ?? "";
  const ME = line("My name is"), HOME = line("I live at"), CONTACT = line("My phone is"), ALONE = line("I am an individual");
  const SUING = line("I am suing"), NOTCORP = line("It is not a corporation"), HIS_ADDRESS = line("His business address"), HIS_CONTACT = line("His phone is"), ADULT = line("He is over 18");
  const RAVI = line("My neighbour, TEST Ravi Mehta"), LAURA = line("On August 20, 2026, TEST Laura Chen");
  const right = [
    { fact: "yourName", value: "TEST Marcus Bell", quote: ME },
    { fact: "yourKind", value: "person", quote: ALONE },
    { fact: "yourStreet", value: "27 TEST Cedar Lane", quote: HOME },
    { fact: "yourCity", value: "Barrie", quote: HOME },
    { fact: "yourProvince", value: "Ontario", quote: HOME },
    { fact: "yourPostalCode", value: "L4N 2K9", quote: HOME },
    { fact: "yourPhone", value: "705-555-0134", quote: CONTACT },
    { fact: "yourEmail", value: "marcus.bell@test-mail.example", quote: CONTACT },
    { fact: "yourOver18", value: "Yes", quote: ALONE },
    { fact: "yourRepresentative", value: "none", quote: ALONE },
    { fact: "otherParty", value: "TEST Daniel Kovac", quote: SUING },
    { fact: "otherPartyKind", value: "person", quote: NOTCORP },
    { fact: "otherPartyBusinessName", value: "TEST Kovac Fencing", quote: SUING },
    { fact: "otherPartyStreet", value: "112 TEST Bayfield Street", quote: HIS_ADDRESS },
    { fact: "otherPartyCity", value: "Barrie", quote: HIS_ADDRESS },
    { fact: "otherPartyProvince", value: "Ontario", quote: HIS_ADDRESS },
    { fact: "otherPartyPostalCode", value: "L4M 3B5", quote: HIS_ADDRESS },
    { fact: "otherPartyPhone", value: "705-555-0187", quote: HIS_CONTACT },
    { fact: "otherPartyEmail", value: "dan@kovacfencing-test.example", quote: HIS_CONTACT },
    { fact: "otherPartyOver18", value: "Yes", quote: ADULT },
  ];
  const checkedT4 = checkedStated(right, T4);
  const keptIds = checkedT4.kept.map((entry) => entry.fact);
  const missed = right.filter((entry) => !keptIds.includes(entry.fact as never)).map((entry) => `${entry.fact} (${checkedT4.rejected.find((item) => item.fact === entry.fact)?.why})`);
  check("29. T4: every party detail the story gives is kept, each where the story writes it", missed.length === 0, missed.join("; "));
  for (const [fact, value, quote, reason] of [
    ["yourPostalCode", "L4N 2K8", HOME, "a postal code off by one letter"],
    ["yourPhone", "705-555-0135", CONTACT, "a phone off by one digit"],
    ["yourEmail", "marcus.bell@test-mail.com", CONTACT, "an email changed"],
    ["yourPhone", "705-555-0187", HIS_CONTACT, "the other side's phone given as the person's"],
    ["otherPartyPhone", "705-555-0134", CONTACT, "the person's phone given as the other side's"],
    ["otherPartyPostalCode", "L4N 2K9", HOME, "the person's postal code given as the other side's"],
    ["yourRepresentative", "none", ME, "\"none\" from a sentence that does not say it"],
    ["yourKind", "person", SUING, "the person's kind from a sentence about the other side"],
  ] as const) check(`29. T4: dropped, ${reason}`, why(T4, { fact, value, quote }) !== "kept", why(T4, { fact, value, quote }));
  // Typed without apostrophes (F-3, paid run 51605406798: "im over 18 and dont have a lawyer" was printed in Form 7A's
  // reasons because neither fact was kept, so the sentence did not read as a party detail).
  const TYPED = "hi my name is TEST Daniel Okafor. im over 18 and dont have a lawyer. we hired a photographer for our wedding.";
  const TYPED_ALONE = "im over 18 and dont have a lawyer.";
  check("29. typed without apostrophes: \"im over 18\" is the person's age", why(TYPED, { fact: "yourOver18", value: "Yes", quote: TYPED_ALONE }) === "kept", why(TYPED, { fact: "yourOver18", value: "Yes", quote: TYPED_ALONE }));
  check("29. typed without apostrophes: \"dont have a lawyer\" is no representative", why(TYPED, { fact: "yourRepresentative", value: "none", quote: TYPED_ALONE }) === "kept", why(TYPED, { fact: "yourRepresentative", value: "none", quote: TYPED_ALONE }));
  check("29. typed without apostrophes: still never the other side's age", why(TYPED, { fact: "otherPartyOver18", value: "Yes", quote: TYPED_ALONE }) !== "kept", why(TYPED, { fact: "otherPartyOver18", value: "Yes", quote: TYPED_ALONE }));
  // The person being sued denying they owe it (site owner, 24 Dec 2026, T2; paid run 51633902872: the reading kept "I think if
  // anyone owes her it's Stoneline, not me" as what they accept they owe AND as the outcome they want, so page 1 never asked
  // "What do you want to happen with the claim against you?"). "Nothing" accepted, its sentence the quote; never an outcome.
  const DENIAL = "I think if anyone owes her it's Stoneline, not me.";
  const SUED = `I'm a contractor and I built a patio for TEST Jane Doe last July. ${DENIAL} I want the claim dismissed. I owe her $2,000 at most, not the $12,000 she claims.`;
  const keptOf = (entry: Record<string, unknown>) => checkedStated([entry], SUED).kept[0];
  const denied = keptOf({ fact: "admission", value: "If anyone owes her it's Stoneline, not me", quote: DENIAL });
  check("30. T2: a sentence denying owing any of it is \"Nothing\" accepted, with that sentence as its quote", denied?.value === "Nothing" && denied.quote === DENIAL, JSON.stringify(denied));
  check("30. T2: the reading's own \"Nothing\" for that sentence is kept too", keptOf({ fact: "admission", value: "Nothing", quote: DENIAL })?.value === "Nothing", why(SUED, { fact: "admission", value: "Nothing", quote: DENIAL }));
  check("30. T2: a denial is never the outcome the person wants", why(SUED, { fact: "outcome", value: "If anyone owes her it's Stoneline, not me", quote: DENIAL }) !== "kept", why(SUED, { fact: "outcome", value: "If anyone owes her it's Stoneline, not me", quote: DENIAL }));
  check("30. an outcome named in their words is kept (\"I want the claim dismissed\")", why(SUED, { fact: "outcome", value: "the claim dismissed", quote: "I want the claim dismissed." }) === "kept", why(SUED, { fact: "outcome", value: "the claim dismissed", quote: "I want the claim dismissed." }));
  const part = keptOf({ fact: "admission", value: "$2,000", quote: "I owe her $2,000 at most, not the $12,000 she claims." });
  check("30. a sentence with a figure is never read as \"Nothing\" (it accepts part)", part?.value !== "Nothing", JSON.stringify(part));
  const people = checkedPeople([
    { role: "witness", name: "TEST Ravi Mehta", street: "29 TEST Cedar Lane", city: "Barrie", province: "Ontario", postalCode: "L4N 2K9", phone: "705-555-0162", did: "watched the fence being built and saw how shallow the posts were", quote: RAVI },
    { role: "expert", name: "TEST Laura Chen", organisation: "TEST Simcoe Fence & Deck Ltd.", did: "inspected the fence", quote: LAURA },
    { role: "witness", name: "TEST Daniel Kovac", quote: SUING },
    { role: "witness", name: "TEST Ravi Mehta", phone: "705-555-0163", quote: RAVI },
  ], T4, ["TEST Marcus Bell", "TEST Daniel Kovac"]);
  const ravi = people.find((person) => person.details.fullName === "TEST Ravi Mehta");
  const laura = people.find((person) => person.details.fullName === "TEST Laura Chen");
  check("29. T4: the witness TEST Ravi Mehta is kept with his address and phone", ravi?.role === "witness" && ravi.details.street === "29 TEST Cedar Lane" && ravi.details.postalCode === "L4N 2K9" && ravi.details.phone === "705-555-0162" && Boolean(ravi.did), JSON.stringify(ravi));
  check("29. T4: the expert TEST Laura Chen is kept with her organisation", laura?.role === "expert" && laura.details.organisation === "TEST Simcoe Fence & Deck Ltd.", JSON.stringify(laura));
  check("29. T4: a party is never a witness, and a person is kept once (the second, wrong phone never replaces the first)", people.length === 2, JSON.stringify(people.map((person) => person.details.fullName)));
  // Kovac (Lane B's regression of 30 Dec 2026, reg2b 028-032): the story's bare "Daniel Kovac" is the defendant TEST Daniel
  // Kovac, never "Also involved"; a different person who shares one name with a party is still kept.
  const QUOTE_WITH = "On April 6, 2026, I signed a written quote with Daniel Kovac to build a 120-foot cedar fence around my backyard at 27 TEST Cedar Lane for $8,400 including HST.";
  const bare = checkedPeople([{ role: "witness", name: "Daniel Kovac", did: "signed the quote", quote: QUOTE_WITH }], `${T4} ${QUOTE_WITH}`, ["TEST Marcus Bell", "TEST Daniel Kovac"]);
  check("29. Kovac: a party named in the story without its label (\"Daniel Kovac\") is never also involved", bare.length === 0, JSON.stringify(bare));
  const SISTER = "His sister TEST Maria Kovac saw the posts being set.";
  const sister = checkedPeople([{ role: "witness", name: "TEST Maria Kovac", did: "saw the posts being set", quote: SISTER }], `${T4} ${SISTER}`, ["TEST Marcus Bell", "TEST Daniel Kovac"]);
  check("29. Kovac: a different person who shares the party's surname is still kept", sister.length === 1 && sister[0].role === "witness", JSON.stringify(sister));
  // A named person's details attach to that person (owner's fix list of 22 Dec 2026, item 6a; T5's run 50957001914: her
  // address and phone, in the story's last sentence, were dropped because her quote is another sentence).
  const NATALIE_SAW = "My friend TEST Natalie Gagnon was in the car with me and saw it happen.";
  const NATALIE_DETAILS = "Natalie Gagnon's address is 212 TEST Bank Street, Ottawa, Ontario K2P 1X1, and her phone is 613-555-0171.";
  const T5_PEOPLE = `${NATALIE_SAW} TEST Capital Towing towed the car to TEST Barrhaven Honda for $165, which I paid that day. ${NATALIE_DETAILS}`;
  const natalie = checkedPeople([{ role: "witness", name: "TEST Natalie Gagnon", street: "212 TEST Bank Street", city: "Ottawa", province: "Ontario", postalCode: "K2P 1X1", phone: "613-555-0171", quote: NATALIE_SAW }], T5_PEOPLE, ["TEST Sophie Tremblay", "TEST Rideau Auto Care Inc."])[0];
  check("29. T5: a witness's address and phone in another sentence that names her attach to her", natalie?.details.street === "212 TEST Bank Street" && natalie.details.postalCode === "K2P 1X1" && natalie.details.phone === "613-555-0171" && natalie.details.city === "Ottawa", JSON.stringify(natalie));
  const SHARED = "TEST Priya Shah's phone is 613-555-0199, and so is Natalie Gagnon's office.";
  const notHers = checkedPeople([{ role: "witness", name: "TEST Natalie Gagnon", phone: "613-555-0199", quote: NATALIE_SAW }, { role: "expert", name: "TEST Priya Shah", quote: "On Tuesday, October 6, 2026, TEST Barrhaven Honda gave me a written diagnosis signed by their technician, TEST Priya Shah." }], `${NATALIE_SAW} On Tuesday, October 6, 2026, TEST Barrhaven Honda gave me a written diagnosis signed by their technician, TEST Priya Shah. ${SHARED}`, ["TEST Sophie Tremblay"])[0];
  check("29. a detail in a sentence that also names someone else is not attached to her", notHers !== undefined && notHers.details.phone === undefined, JSON.stringify(notHers));
  // Businesses that provided a service are others involved, not witnesses (fix list 22 Dec 2026, item 6b).
  const towing = checkedPeople([{ role: "witness", name: "TEST Capital Towing", did: "Towed the car to TEST Barrhaven Honda.", quote: "TEST Capital Towing towed the car to TEST Barrhaven Honda for $165, which I paid that day." }], T5_PEOPLE, [])[0];
  check("29. T5: the company that towed the car is also involved, not a witness", towing?.role === "involved", JSON.stringify(towing));
  check("29. T5: the friend who saw it happen stays a witness", natalie?.role === "witness", JSON.stringify(natalie));
  // An expert examined something and reported on it (the same item); a shop that only did the work is also involved.
  const SHAH = "On Tuesday, October 6, 2026, TEST Barrhaven Honda gave me a written diagnosis signed by their technician, TEST Priya Shah.";
  const shah = checkedPeople([{ role: "expert", name: "TEST Priya Shah", organisation: "TEST Barrhaven Honda", did: "Signed the written diagnosis.", quote: SHAH }], `${T5_PEOPLE} ${SHAH}`, [])[0];
  check("29. T5: the technician who signed the written diagnosis stays an expert", shah?.role === "expert", JSON.stringify(shah));
  const RENTAL = "I rented a car from TEST Ottawa Car Rentals from October 1 to October 14, 2026, for $420 in total.";
  const rental = checkedPeople([{ role: "expert", name: "TEST Ottawa Car Rentals", did: "Rented a car to me.", quote: RENTAL }], `${T5_PEOPLE} ${RENTAL}`, [])[0];
  check("29. T5: a business that only rented a car is also involved, not an expert", rental?.role === "involved", JSON.stringify(rental));
  // The owner's live Chrome test of 29 Dec 2026, item 8: a business that wrote a quote is the source of a document, not an expert.
  const GLEBE = "On September 25, TEST Glebe Furniture Repair quoted $420 to fix the dresser.";
  const glebe = checkedPeople([{ role: "expert", name: "TEST Glebe Furniture Repair", did: "Quoted $420 to fix the dresser.", quote: GLEBE }], `On August 20, 2026, I booked the move. ${GLEBE}`, [])[0];
  check("29. M-1: a business that only wrote a repair quote is also involved, not an expert", glebe?.role === "involved", JSON.stringify(glebe));
  const ESTIMATE = "TEST Ridgeback Contracting gave me a written estimate of $3,000 to redo the deck.";
  const estimator = checkedPeople([{ role: "expert", name: "TEST Ridgeback Contracting", did: "Wrote an estimate to redo the deck.", quote: ESTIMATE }], `On May 2, 2026, the deck was built. ${ESTIMATE}`, [])[0];
  check("29. a business that only wrote an estimate is also involved, not an expert", estimator?.role === "involved", JSON.stringify(estimator));
  const wrongDigits = checkedPeople([{ role: "witness", name: "TEST Natalie Gagnon", phone: "613-555-0172", quote: NATALIE_SAW }], T5_PEOPLE, [])[0];
  check("29. a phone from her naming sentence is still checked by its digits", wrongDigits !== undefined && wrongDigits.details.phone === undefined, JSON.stringify(wrongDigits));
  // Through the one owner (storyReadOf) to the Parties step's offers, for the person and for the other side.
  const heldT4 = { story: { text: T4 }, home: { readFrom: T4, understood: { understanding: { stated: right, missing: [], kinds: [] } } } };
  const fileT4 = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000704", courtPath: "small-claims", revision: "r", sections: heldT4 } as unknown as Checkpoint);
  const details = readPartyDetails(fileT4, heldT4, true);
  const offeredT4 = storyPartyOffers(T4, { version: 1, list: [{ id: "you", you: true, side: "yours", details: {}, unsure: [] }], declined: [] }, { value: "TEST Daniel Kovac", quote: SUING }, { readDetails: details });
  const offer = (party: string, detail: string) => offeredT4.find((item) => item.party === party && item.detail === detail)?.value;
  // The reading's "Ontario" is offered as its code "ON" (parties/province.ts; owner fix list 22 Dec 2026, item 7).
  const expectYou: [string, string][] = [["fullName", "TEST Marcus Bell"], ["street", "27 TEST Cedar Lane"], ["city", "Barrie"], ["province", "ON"], ["postalCode", "L4N 2K9"], ["phone", "705-555-0134"], ["email", "marcus.bell@test-mail.example"]];
  const expectOther: [string, string][] = [["fullName", "TEST Daniel Kovac"], ["alsoKnownAs", "TEST Kovac Fencing"], ["street", "112 TEST Bayfield Street"], ["city", "Barrie"], ["province", "ON"], ["postalCode", "L4M 3B5"], ["phone", "705-555-0187"], ["email", "dan@kovacfencing-test.example"]];
  const wrongYou = expectYou.filter(([detail, value]) => offer("you", detail) !== value).map(([detail, value]) => `${detail}: ${offer("you", detail)} (wanted ${value})`);
  const wrongOther = expectOther.filter(([detail, value]) => offer("other:1", detail) !== value).map(([detail, value]) => `${detail}: ${offer("other:1", detail)} (wanted ${value})`);
  check("29. T4: the Parties step offers every one of the person's details from the reading", wrongYou.length === 0, wrongYou.join("; "));
  check("29. T4: the Parties step offers every one of the other side's details from the reading", wrongOther.length === 0, wrongOther.join("; "));
  check("29. T4: the person is offered as a person (no \"a person or a company?\" left to ask)", offeredT4.find((item) => item.party === "you" && item.detail === "fullName")?.kind === "person");
  check("29. T4: nothing is read for a guest", Object.keys(readPartyDetails(fileT4, heldT4, false)).length === 0);

  // 30. THE SOURCE IS THE SENTENCE THAT SHOWS THE VALUE (site owner's live test of 20 Dec 2026, T4, item 6; Big Test 1 item
  // 5's whole-sentence rule). A kept quote is whole story sentences by the one splitter, and only the ones that show the
  // value: "told first" quotes "I texted Daniel the same day with photos.", never the August 10 email after it; "What was
  // paid" quotes the payment sentences, never the paragraph cut mid-sentence. Fails if a quote is kept as the model cut it.
  const NAME = { fact: "otherParty", value: "TEST Daniel Kovac", quote: "I am suing TEST Daniel Kovac, who runs a fencing business" };
  const keptQuote = (entry: Record<string, unknown>, others: Record<string, unknown>[] = [NAME]) => checkedStated([...others, entry], T4).kept.find((item) => item.fact === entry.fact)?.quote;
  const TEXTED = "I texted Daniel the same day with photos.";
  const toldWide = keptQuote({ fact: "noticeToContractor", value: "Yes", quote: "I texted Daniel the same day with photos. He replied that it was the weather and not his problem. On August 5, 2026, I paid TEST Barrie Junk Removal $250 to haul away the fallen section. On August 10, 2026, Daniel emailed me saying he would not fix or rebuild anything." });
  check("30. T4: \"told first\" quotes the text the person sent, not the August 10 email after it", toldWide === TEXTED, String(toldWide));
  check("30. T4: \"I texted Daniel\" alone shows the contractor was told (Daniel is the other side's name)", keptQuote({ fact: "noticeToContractor", value: "Yes", quote: TEXTED }) === TEXTED);
  check("30. a message to someone the reading does not name as the other side is not \"told the contractor\"", keptQuote({ fact: "noticeToContractor", value: "Yes", quote: TEXTED }, [{ ...NAME, value: "TEST Ravi Mehta", quote: "My neighbour, TEST Ravi Mehta of 29 TEST Cedar Lane" }]) === undefined);
  const paid = keptQuote({ fact: "paymentHistory", value: "Paid a $4,200 deposit and the other $4,200", quote: "for $8,400 including HST. The quote says the posts would be set in concrete 4 feet deep. I paid him a $4,200 deposit by e-transfer on April 6, 2026. He finished the fence on May 14, 2026, and I paid the other $4,200 by e-transfer on May 15" });
  check("30. T4: \"What was paid\" quotes only the whole payment sentences", paid === "I paid him a $4,200 deposit by e-transfer on April 6, 2026. He finished the fence on May 14, 2026, and I paid the other $4,200 by e-transfer on May 15, 2026.", String(paid));
  check("30. T4: an amount paid quotes the sentence that writes it", keptQuote({ fact: "amountPaid", value: "$8,400", quote: "I paid him a $4,200 deposit by e-transfer on April 6, 2026. He finished the fence on May 14, 2026, and I paid the other $4,200 by e-transfer on May 15, 2026. I paid $8,400 in total." }) === "I paid $8,400 in total.");
  // Every quote kept from T4's reading is whole sentences of the story (the property, for whatever the reading cut).
  const storySentences = sentences(T4).map((line) => line.trim());
  const wholeOf = (quote: string) => { let rest = quote.trim(); while (rest) { const next = storySentences.find((line) => rest.startsWith(line)); if (!next) return false; rest = rest.slice(next.length).trim(); } return true; };
  const cut = checkedT4.kept.filter((entry) => !wholeOf(entry.quote)).map((entry) => `${entry.fact}: ${entry.quote}`);
  check("30. T4: every kept quote is whole story sentences", cut.length === 0, cut.join(" | "));
}

{
  // 31. T5 (owner's live story, 21 Dec 2026; live run 50717188929): page 1 asked every one of the other side's details and
  // the person's own street, and suggested no court office, because these checks refused what the reading read. Fails if
  // any of them is refused again, or if a refusal they sit beside stops standing.
  const T5_OWNER = "My name is TEST Sophie Tremblay. I live at 85 TEST Holland Avenue, Apartment 304, Ottawa, Ontario K1Y 0Y3. I am suing TEST Rideau Auto Care Inc., which carries on business as Rideau Auto Care. Its address is 1450 TEST Carling Avenue, Ottawa, Ontario K1Z 7L9. Its phone is 613-555-0193 and its email is service@rideauauto-test.example. I want to file at the Small Claims Court in Ottawa, because the shop is in Ottawa, I live in Ottawa, and the work was done in Ottawa.";
  const whyT5 = (fact: string, value: string, quote: string, text = T5_OWNER): string => checkedStated([{ fact, value, quote }], text).rejected[0]?.why ?? "kept";
  const ITS_ADDRESS = "Its address is 1450 TEST Carling Avenue, Ottawa, Ontario K1Z 7L9.";
  const ITS_PHONE = "Its phone is 613-555-0193 and its email is service@rideauauto-test.example.";
  for (const [fact, value, quote] of [["otherPartyStreet", "1450 TEST Carling Avenue", ITS_ADDRESS], ["otherPartyCity", "Ottawa", ITS_ADDRESS], ["otherPartyPostalCode", "K1Z 7L9", ITS_ADDRESS], ["otherPartyPhone", "613-555-0193", ITS_PHONE], ["otherPartyEmail", "service@rideauauto-test.example", ITS_PHONE]] as const) {
    check(`31. T5: "${quote.slice(0, 15)}..." gives the other side's ${fact}`, whyT5(fact, value, quote) === "kept", whyT5(fact, value, quote));
  }
  const happenedAt = "It happened at 300 Bay Street in Toronto.";
  check("31. \"it happened at ...\" still names no one", whyT5("otherPartyStreet", "300 Bay Street", happenedAt, `${T5_OWNER} ${happenedAt}`) === "names no one", whyT5("otherPartyStreet", "300 Bay Street", happenedAt, `${T5_OWNER} ${happenedAt}`));
  const LIVE = "I live at 85 TEST Holland Avenue, Apartment 304, Ottawa, Ontario K1Y 0Y3.";
  check("31. T5: a street with its apartment after it is the person's street", whyT5("yourStreet", "85 TEST Holland Avenue, Apartment 304", LIVE) === "kept", whyT5("yourStreet", "85 TEST Holland Avenue, Apartment 304", LIVE));
  for (const street of ["12 King Street West, Unit 4", "200 Bay St., Suite 1200"]) {
    const line = `I live at ${street}, Toronto.`;
    check(`31. a unit after the street is a street ("${street}")`, whyT5("yourStreet", street, line, `${T5_OWNER} ${line}`) === "kept", whyT5("yourStreet", street, line, `${T5_OWNER} ${line}`));
  }
  const noStreet = "I live at 85, Apartment 304.";
  check("31. a number and a unit with no street word is still no street", whyT5("yourStreet", "85, Apartment 304", noStreet, `${T5_OWNER} ${noStreet}`) === "not a street address", whyT5("yourStreet", "85, Apartment 304", noStreet, `${T5_OWNER} ${noStreet}`));
  const FILE_AT = "I want to file at the Small Claims Court in Ottawa, because the shop is in Ottawa, I live in Ottawa, and the work was done in Ottawa.";
  check("31. T5: a city beside the court and elsewhere in the sentence is where it happened", whyT5("whereHappened", "Ottawa", FILE_AT) === "kept", whyT5("whereHappened", "Ottawa", FILE_AT));
  const onlyCourt = "I want to file at the Small Claims Court in Ottawa.";
  check("31. a city written only beside a court is still a court's place", whyT5("whereHappened", "Ottawa", onlyCourt, `${T5_OWNER} ${onlyCourt}`) === "a court's place", whyT5("whereHappened", "Ottawa", onlyCourt, `${T5_OWNER} ${onlyCourt}`));
}

{
  // 32. EACH PARTY'S OTHER NAME (site owner, 21 Dec 2026, after the live T5 test): page 1 asked T5's "Business name or
  // other name" for both sides, and T2's, though each story writes it. Fails if one is refused, if the person's other name is
  // taken from a sentence about someone else, or if a party's own name is kept again as its other name.
  const ME = "My name is TEST Sophie Tremblay.";
  const ALSO = "I also go by my married name, TEST Sophie Roy.";
  const SUING = "I am suing TEST Rideau Auto Care Inc., a corporation that runs a car repair shop under the name Rideau Auto Care.";
  const KEVIN = "The person I dealt with there is the service manager, TEST Kevin O'Brien.";
  const T5 = [ME, ALSO, "I live at 85 TEST Holland Avenue, Apartment 304, Ottawa, Ontario K1Y 0Y3.", "I am an individual, not a business, I am over 18, and I don't have a lawyer or anyone representing me.", SUING, KEVIN].join(" ");
  const T2_BUSINESS = "I run a small landscaping business, Ruiz Landscaping, it's just me.";
  const T2 = `${T2_BUSINESS} I was handed a plaintiff's claim in person on November 13 2026. Grace Whitfield is suing me for $12,000.`;
  const named = [{ fact: "yourName", value: "TEST Sophie Tremblay", quote: ME }, { fact: "otherParty", value: "TEST Rideau Auto Care Inc.", quote: SUING }];
  const whyOf = (story: string, entry: Record<string, unknown>, others: Record<string, unknown>[] = named) => { const result = checkedStated([...others, entry], story); return result.kept.some((item) => item.fact === entry.fact && item.value === entry.value) ? "kept" : result.rejected.find((item) => item.fact === entry.fact)?.why ?? "dropped"; };
  check("32. T5: the person's married name is their other name", whyOf(T5, { fact: "yourOtherName", value: "TEST Sophie Roy", quote: ALSO }) === "kept", whyOf(T5, { fact: "yourOtherName", value: "TEST Sophie Roy", quote: ALSO }));
  check("32. T2: the business the person runs themselves is their other name", whyOf(T2, { fact: "yourOtherName", value: "Ruiz Landscaping", quote: T2_BUSINESS }, []) === "kept", whyOf(T2, { fact: "yourOtherName", value: "Ruiz Landscaping", quote: T2_BUSINESS }, []));
  check("32. T5: the company's trading name is its other name", whyOf(T5, { fact: "otherPartyBusinessName", value: "Rideau Auto Care", quote: SUING }) === "kept", whyOf(T5, { fact: "otherPartyBusinessName", value: "Rideau Auto Care", quote: SUING }));
  check("32. the person's other name is never taken from a sentence about someone else", whyOf(T5, { fact: "yourOtherName", value: "TEST Kevin O'Brien", quote: KEVIN }) !== "kept");
  check("32. the person's own name is never kept again as their other name", whyOf(T5, { fact: "yourOtherName", value: "TEST Sophie Tremblay", quote: ME }) === "fact already read");
  check("32. the company's legal name is never kept again as its other name", whyOf(T5, { fact: "otherPartyBusinessName", value: "TEST Rideau Auto Care Inc.", quote: SUING }) === "fact already read");
  check("32. an other name the story does not write is never kept", whyOf(T5, { fact: "yourOtherName", value: "TEST Sophie Gagnon", quote: ALSO }) !== "kept");
  // Through the one owner to the Parties step's offers: "Also known as" for each side, page 1's lines and page 2's Yes.
  const stated = [...named, { fact: "yourOtherName", value: "TEST Sophie Roy", quote: ALSO }, { fact: "otherPartyBusinessName", value: "Rideau Auto Care", quote: SUING }];
  const held = { story: { text: T5 }, home: { readFrom: T5, understood: { understanding: { stated, missing: [], kinds: [] } } } };
  const fileT5 = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000705", courtPath: "small-claims", revision: "r", sections: held } as unknown as Checkpoint);
  const offered = storyPartyOffers(T5, { version: 1, list: [{ id: "you", you: true, side: "yours", details: {}, unsure: [] }], declined: [] }, { value: "TEST Rideau Auto Care Inc.", quote: SUING }, { readDetails: readPartyDetails(fileT5, held, true) });
  const aka = (party: string) => offered.find((item) => item.party === party && item.detail === "alsoKnownAs")?.value;
  check("32. T5: the person is offered \"Also known as: TEST Sophie Roy\"", aka("you") === "TEST Sophie Roy", String(aka("you")));
  check("32. T5: the company is offered \"Also known as: Rideau Auto Care\"", aka("other:1") === "Rideau Auto Care", String(aka("other:1")));
}

// 33. "Your evidence" lists every document or record the story names (owner's fix list of 22 Dec 2026, item 6c; T5's run
// 50957001914 held one sentence, the demand letter). The reading gives one "evidence" entry for each piece, each with its
// own sentence (a quote is one stretch of the story: understandCase.ts withSentenceQuotes); each is checked on its own, and
// the kept pieces are the one "Evidence you have" value, in the story's order.
{
  check("33. the reading is asked for one \"evidence\" entry for each piece, each with its own sentence", /one "evidence" entry for each piece/.test(READ_FACTS.evidence.means) && /each with the sentence that names it/.test(READ_FACTS.evidence.means));
  const ESTIMATE = "Kevin O'Brien gave me a written estimate of $680 including HST for front and rear brakes.";
  const PAID = "I said I had not agreed to it, but they would not give me my car back unless I paid, so I paid the full $2,140 by credit card that day under protest.";
  const TOW = "TEST Capital Towing towed the car to TEST Barrhaven Honda for $165, which I paid that day.";
  const RENTAL = "I rented a car from TEST Ottawa Car Rentals from October 1 to October 14, 2026, for $420 in total.";
  const DIAGNOSIS = "On Tuesday, October 6, 2026, TEST Barrhaven Honda gave me a written diagnosis signed by their technician, TEST Priya Shah.";
  const ENGINE = "They quoted $6,850 including HST to replace the engine, and I paid them that amount when the work was done on October 14, 2026.";
  const DEMAND = "On Tuesday, October 20, 2026, I sent Rideau Auto Care a demand letter by email and by registered mail asking them to pay me $8,895 by November 6, 2026.";
  const POST = "Canada Post shows the letter was delivered on Friday, October 23, 2026.";
  const REPLY = "On Monday, October 26, 2026, Kevin O'Brien emailed me back saying the shop was not responsible and would not pay anything.";
  const STORY_T5 = [
    "My name is TEST Sophie Tremblay. I am suing TEST Rideau Auto Care Inc.",
    `On Monday, September 14, 2026, I brought my 2019 Honda Civic to Rideau Auto Care for a brake job. ${ESTIMATE} I did not agree to any other work. When I picked up the car on Wednesday, September 16, 2026, they charged me $2,140 including HST. ${PAID}`,
    `On Wednesday, September 30, 2026, while I was driving on Highway 417, the oil light came on and the engine seized. ${TOW} ${RENTAL}`,
    `${DIAGNOSIS} It says the oil drain plug was left loose after the oil change on September 16, all the oil leaked out, and the engine was destroyed. ${ENGINE}`,
    `${DEMAND} ${POST} ${REPLY}`,
  ].join("\n");
  // The owner's T5 list, one entry each (given out of order, as a reading may).
  const PIECES = [
    { fact: "evidence", value: "the $6,850 engine invoice", quote: ENGINE },
    { fact: "evidence", value: "the written estimate of $680", quote: ESTIMATE },
    { fact: "evidence", value: "the $2,140 invoice and credit card record", quote: PAID },
    { fact: "evidence", value: "the $165 tow receipt", quote: TOW },
    { fact: "evidence", value: "the $420 rental receipt", quote: RENTAL },
    { fact: "evidence", value: "the written diagnosis signed by TEST Priya Shah", quote: DIAGNOSIS },
    { fact: "evidence", value: "the demand letter", quote: DEMAND },
    { fact: "evidence", value: "Canada Post's delivery record", quote: POST },
    { fact: "evidence", value: "Kevin O'Brien's email of October 26, 2026", quote: REPLY },
  ];
  const checked = checkedStated(PIECES, STORY_T5);
  check("33. T5: every piece the story names is kept, each by its own sentence (9 of 9)", checked.kept.filter((entry) => entry.fact === "evidence").length === 9, JSON.stringify(checked.rejected));
  const twice = checkedStated([PIECES[1], { ...PIECES[1] }], STORY_T5);
  check("33. the same piece twice is kept once", twice.kept.length === 1 && twice.rejected.some((item) => item.why === "fact already read"), JSON.stringify(twice));
  const wrongSentence = checkedStated([{ fact: "evidence", value: "the bill of sale", quote: TOW }], STORY_T5);
  check("33. a piece whose words are not in its own sentence is refused", wrongSentence.kept.length === 0 && wrongSentence.rejected[0]?.why === "value not in the quote", JSON.stringify(wrongSentence));
  const many = checkedStated(Array.from({ length: MAX_EVIDENCE_ITEMS + 3 }, (_, index) => ({ fact: "evidence", value: `the ${index + 1}th receipt of $165`, quote: TOW })), STORY_T5);
  check(`33. at most ${MAX_EVIDENCE_ITEMS} pieces are kept`, many.kept.length === MAX_EVIDENCE_ITEMS, String(many.kept.length));
  // Through the page's record (withStoryStated, signed in): the one "Evidence you have" slot holds every piece, in the
  // story's order, with every piece's sentence as its source (story-proof rule 1, 31 Dec 2026: the first piece's alone left
  // the other pieces' figures and days with no words of the story holding them).
  const sections = { story: { text: STORY_T5 }, home: { readFrom: STORY_T5, understood: { understanding: { stated: PIECES, kinds: [] } } } };
  const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000633", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
  const record = withStoryStated(base, { story: STORY_T5, reading: readingOfSections(sections, STORY_T5), signedIn: true });
  const held = String(record.evidence?.value ?? "");
  const order = ["written estimate", "$2,140 invoice", "$165 tow receipt", "$420 rental receipt", "written diagnosis", "$6,850 engine invoice", "demand letter", "Canada Post", "Kevin O'Brien's email"];
  const at = order.map((piece) => held.indexOf(piece));
  check("33. T5: \"Evidence you have\" holds every piece", at.every((index) => index >= 0), held);
  check("33. T5: ... in the story's order", at.every((index, n) => n === 0 || index > at[n - 1]), held);
  check("33. T5: ... one piece apart from the next", held.split(EVIDENCE_JOIN).length === 9, held);
  check("33. T5: ... from the story, not yet confirmed, with every piece's sentence as its source", record.evidence?.confirmed === false && record.evidence?.source?.kind === "story" && PIECES.every((piece) => String((record.evidence?.source as { quote?: string }).quote ?? "").includes(piece.quote)), JSON.stringify(record.evidence));
}

// 34. Form 7A's interest (site owner, 21 Dec 2026: "Yes, fill from the story"): the day the interest runs from only as the
// story writes it, beside the word interest; the law only the Courts of Justice Act, named in the quote.
{
  const t4 = journeys.find((journey) => journey.id === "T4");
  const story = t4?.story ?? "";
  const INTEREST = "I also want pre-judgment and post-judgment interest under the Courts of Justice Act starting from August 3, 2026, and my court costs.";
  check("34. T4's story still writes its interest sentence (the checks below read it)", story.includes(INTEREST));
  const kept = checkedStated([{ fact: "interestFrom", value: "2026-08-03", quote: INTEREST }, { fact: "interestUnder", value: "Courts of Justice Act", quote: INTEREST }], story);
  check("34. T4: the interest day and the Courts of Justice Act are kept", kept.rejected.length === 0 && kept.kept.length === 2, JSON.stringify(kept.rejected));
  const whyNot = (fact: string, value: string, quote: string, text = story): string => checkedStated([{ fact, value, quote }], text).rejected[0]?.why ?? "kept";
  check("34. an interest day the quote does not write is refused", whyNot("interestFrom", "2026-08-04", INTEREST) === "value not in the quote");
  const EVENTS = "I first saw the problem on August 3, 2026.";
  check("34. a day whose quote is not about interest is refused", whyNot("interestFrom", "2026-08-03", EVENTS, `${story} ${EVENTS}`) === "the quote names another moment");
  // An agreement's rate (site owner, 22 Dec 2026, decision 1: "an agreement at the rate of" + rate + start date). Synthetic
  // sentences: the fresh story F-1 stays out of the test set until after its live run (owner, 22 Dec 2026).
  const NOTE = "The signed note says they repay me with interest at 7.5% per year.";
  const withNote = `${story} ${NOTE}`;
  check("34. interest at a rate the signed note sets is kept as under an agreement", whyNot("interestUnder", "an agreement", NOTE, withNote) === "kept");
  check("34. ... and its rate is kept as the quote writes it", whyNot("interestRate", "7.5%", NOTE, withNote) === "kept" && whyNot("interestRate", "7.5", NOTE, withNote) === "kept");
  check("34. a rate the quote does not write is refused", whyNot("interestRate", "5%", NOTE, withNote) === "value not in the quote");
  const NO_RATE = "I want interest as our contract says.";
  check("34. an agreement with no rate written is refused", whyNot("interestUnder", "an agreement", NO_RATE, `${story} ${NO_RATE}`) === "value not in the quote");
  const NO_AGREEMENT = "I want interest at 5% a year.";
  check("34. a rate with no agreement written is refused as what interest is claimed under", whyNot("interestUnder", "an agreement", NO_AGREEMENT, `${story} ${NO_AGREEMENT}`) === "value not in the quote");
  const OTHER_LAW = "I want interest under the Consumer Protection Act at 5% as agreed.";
  check("34. a law other than the Courts of Justice Act is never kept as what interest is claimed under", whyNot("interestUnder", "Consumer Protection Act", OTHER_LAW, `${story} ${OTHER_LAW}`) === "value not in the quote");
  const RATE_ELSEWHERE = "The note was signed on March 2 and the price went up 5% later.";
  check("34. a rate whose quote is not about interest is refused", whyNot("interestRate", "5%", RATE_ELSEWHERE, `${story} ${RATE_ELSEWHERE}`) === "the quote names another moment");
  const NO_LAW = "I also want interest.";
  check("34. interest with no law named keeps no law", whyNot("interestUnder", "Courts of Justice Act", NO_LAW, `${story} ${NO_LAW}`) === "value not in the quote");
}

// 35. Two other parties in one "We are suing ..." sentence, and two people on the person's own side (S1 of the build spec;
// paid run 51358604576, 23 Dec 2026: every detail of the corporation and its owner was refused as "the person's own address",
// the couple's phones and emails were refused for their "James: " label, and the owner was held as a company). Synthetic
// sentences of the same shape.
{
  const SUING = "We are suing TEST Acme Pools Ltd., a corporation at 400 TEST Main Street, Oshawa, Ontario L1G 4S9 (905-555-0190), and its owner TEST Gary Smith, who signed our contract personally, of 18 TEST Lake Road, Whitby, Ontario L1N 5R2 (905-555-0191).";
  const US = "We are TEST James Porter and TEST Linda Porter, a married couple living at 22 TEST Elm Drive, Oshawa, Ontario L1G 3T4 (James 905-555-0131, james.porter@test-mail.example; Linda 905-555-0132, linda.porter@test-mail.example).";
  const story = `${US} ${SUING}`;
  const entries = [
    { fact: "yourName", value: "TEST James Porter", quote: US },
    { fact: "yourName", value: "TEST Linda Porter", quote: US },
    { fact: "yourPhone", value: "James: 905-555-0131", quote: US },
    { fact: "yourPhone", value: "Linda: 905-555-0132", quote: US },
    { fact: "yourEmail", value: "James: james.porter@test-mail.example", quote: US },
    { fact: "otherParty", value: "TEST Acme Pools Ltd.", quote: SUING },
    { fact: "otherPartyKind", value: "company", quote: SUING },
    { fact: "otherPartyStreet", value: "400 TEST Main Street", quote: SUING },
    { fact: "otherPartyPhone", value: "905-555-0190", quote: SUING },
    { fact: "otherParty", value: "TEST Gary Smith", quote: SUING },
    { fact: "otherPartyStreet", value: "18 TEST Lake Road", quote: SUING },
    { fact: "otherPartyPhone", value: "905-555-0191", quote: SUING },
  ];
  const { kept, rejected } = checkedStated(entries, story);
  const holds = (fact: string, value: string) => kept.some((entry) => entry.fact === fact && entry.value === value);
  check("35. \"We are suing <company>, a corporation at <address>\": the address is the company's, not the person's", holds("otherPartyStreet", "400 TEST Main Street") && holds("otherPartyPhone", "905-555-0190"), JSON.stringify(rejected));
  check("35. \"<owner>, who signed our contract personally, of <address>\": the address is the owner's (the \"who\" clause says nothing of whose)", holds("otherPartyStreet", "18 TEST Lake Road") && holds("otherPartyPhone", "905-555-0191"), JSON.stringify(rejected));
  check("35. a phone or email labelled with a party's name (\"James: 905-...\") is kept as the value after the label", holds("yourPhone", "905-555-0131") && holds("yourPhone", "905-555-0132") && holds("yourEmail", "james.porter@test-mail.example"), JSON.stringify(rejected));
  const others = otherPartiesRead(kept);
  const acme = others.find((party) => party.name === "TEST Acme Pools Ltd.");
  const gary = others.find((party) => party.name === "TEST Gary Smith");
  check("35. each other party keeps their own address and phone", acme?.facts.otherPartyStreet?.value === "400 TEST Main Street" && acme?.facts.otherPartyPhone?.value === "905-555-0190" && gary?.facts.otherPartyStreet?.value === "18 TEST Lake Road" && gary?.facts.otherPartyPhone?.value === "905-555-0191", JSON.stringify(others.map((party) => [party.name, party.facts])));
  check("35. a kind the sentence does not write is the party it follows in the reading: the company's, never the owner's too", acme?.facts.otherPartyKind?.value === "company" && !gary?.facts.otherPartyKind, JSON.stringify(gary?.facts.otherPartyKind));
  const ours = ownPartiesRead(kept);
  check("35. each person on the person's own side keeps their own phone", ours.find((party) => party.name === "TEST James Porter")?.facts.yourPhone?.value === "905-555-0131" && ours.find((party) => party.name === "TEST Linda Porter")?.facts.yourPhone?.value === "905-555-0132", JSON.stringify(ours.map((party) => [party.name, party.facts.yourPhone])));
  // Negative controls: the person's own address in a suing sentence stays theirs; a label that names no party is not taken off.
  const OURS = "We are suing TEST Acme Pools Ltd. about the pool at our house at 22 TEST Elm Drive.";
  check("35. control: \"... the pool at our house at <address>\" in a suing sentence is still the person's own", checkedStated([{ fact: "otherParty", value: "TEST Acme Pools Ltd.", quote: OURS }, { fact: "otherPartyStreet", value: "22 TEST Elm Drive", quote: OURS }], `${story} ${OURS}`).rejected.some((item) => item.fact === "otherPartyStreet" && item.why === "the person's own address"));
  const CELL = "My email is cell@test-mail.example.";
  check("35. control: an email labelled with a word that names no party keeps its label and is refused", checkedStated([{ fact: "yourName", value: "TEST James Porter", quote: US }, { fact: "yourEmail", value: "Cell: cell@test-mail.example", quote: CELL }], `${story} ${CELL}`).rejected.some((item) => item.fact === "yourEmail" && item.why === "not an email address"));
}

// 36. The checked reading's kind for one other party wins over the name's look (paid run 51358604576, T3: "a company called
// Brightline Renovations" has no "Inc." or "Ltd.", was offered as a person's full name, and Form 7A split it into first name
// "Brightline" and last name "Renovations"). Synthetic story of the same shape.
{
  const HIRED = "I hired a company called TEST Maple Kitchens to redo my kitchen.";
  const blank: PartiesRecord = { version: 1, list: [{ id: "you", you: true, side: "yours", details: {}, unsure: [] }], declined: [] };
  const nameOffers = (otherKind?: "person" | "company") => storyPartyOffers(HIRED, blank, { value: "TEST Maple Kitchens", quote: HIRED }, { readDetails: otherKind ? { otherKind } : {} })
    .filter((offer) => offer.party === "other:1" && ["fullName", "companyName", "firstName"].includes(offer.detail));
  const company = nameOffers("company");
  check("36. a reading that says company: the one other party is offered by its company name, as a company", company.length > 0 && company.every((offer) => offer.detail === "companyName" && offer.kind === "company"));
  check("36. control: with no kind read, the name's look decides, as before (a person's full name)", nameOffers().some((offer) => offer.detail === "fullName" && offer.kind === "person"));
  check("36. control: a reading that says person keeps a person's full name", nameOffers("person").every((offer) => offer.detail === "fullName" && offer.kind === "person") && nameOffers("person").length > 0);
}

// 37. The other side's address block set off by commas right after their name is theirs, whatever the sentence then says of
// the person (the owner's live test of 28 Dec 2026, M-1: "TEST Rideau Movers Inc., 2250 TEST Walkley Road, Unit 6, Ottawa,
// Ontario K1G 3T4, email bookings@..., gave me a written estimate ... to move me from 77 TEST Bank Street" lost the street,
// city, province, postal code and email as "the person's own address", so page 1 asked for them). Synthetic sentences.
{
  const OWNER = "My name is TEST Ann Lee. I live at 5 TEST Oak Street, Ottawa.";
  const BLOCK = "On May 2, 2026, TEST Swift Movers Inc., 900 TEST Bank Road, Unit 4, Ottawa, Ontario K1G 3T4, email jobs@swift-test.example, gave me a written quote to move me from 12 TEST Elm Street to my new home.";
  const story = `${OWNER} ${BLOCK}`;
  const entries = [
    { fact: "yourName", value: "TEST Ann Lee", quote: "My name is TEST Ann Lee." },
    { fact: "otherParty", value: "TEST Swift Movers Inc.", quote: BLOCK },
    { fact: "otherPartyStreet", value: "900 TEST Bank Road, Unit 4", quote: BLOCK },
    { fact: "otherPartyCity", value: "Ottawa", quote: BLOCK },
    { fact: "otherPartyProvince", value: "Ontario", quote: BLOCK },
    { fact: "otherPartyPostalCode", value: "K1G 3T4", quote: BLOCK },
    { fact: "otherPartyEmail", value: "jobs@swift-test.example", quote: BLOCK },
  ];
  const { kept, rejected } = checkedStated(entries, story);
  const holds = (fact: string) => kept.some((entry) => entry.fact === fact);
  check("37. \"<company>, <address>, email <email>, gave me ...\": every detail in the block is the company's", ["otherPartyStreet", "otherPartyCity", "otherPartyProvince", "otherPartyPostalCode", "otherPartyEmail"].every(holds), JSON.stringify(rejected));
  // Negative controls: the person who lives with the other side shares the address; an address after the name that the
  // person says is theirs ("..., which I rent") is not in a block; a street after "me" is never the company's.
  const WITH = "I live with TEST Bob Smith, 12 TEST King Street, Ottawa.";
  check("37. control: \"I live with <name>, <address>\" stays the person's own", checkedStated([{ fact: "otherParty", value: "TEST Bob Smith", quote: WITH }, { fact: "otherPartyStreet", value: "12 TEST King Street", quote: WITH }], `${OWNER} ${WITH}`).rejected.some((item) => item.fact === "otherPartyStreet" && item.why === "the person's own address"));
  check("37. control: the street the company moved the person from is never the company's", checkedStated([{ fact: "otherParty", value: "TEST Swift Movers Inc.", quote: BLOCK }, { fact: "otherPartyStreet", value: "12 TEST Elm Street", quote: BLOCK }], story).rejected.some((item) => item.fact === "otherPartyStreet"));
  // "<name>, of <address>" after "my former friend" (Lane B's regression of 30 Dec 2026, DEF, R86: all four of Carla's address
  // facts were refused as the person's own, so page 1 drew empty boxes for them). Synthetic sentence of the same shape.
  const OF = "On September 4, 2026, my former friend TEST Dana Ross, of 77 TEST Pine Avenue, Ottawa, Ontario K1V 2A1, sent messages to my clients.";
  const ofEntries = [
    { fact: "yourName", value: "TEST Ann Lee", quote: "My name is TEST Ann Lee." },
    { fact: "otherParty", value: "TEST Dana Ross", quote: OF },
    { fact: "otherPartyStreet", value: "77 TEST Pine Avenue", quote: OF },
    { fact: "otherPartyCity", value: "Ottawa", quote: OF },
    { fact: "otherPartyProvince", value: "Ontario", quote: OF },
    { fact: "otherPartyPostalCode", value: "K1V 2A1", quote: OF },
  ];
  const ofRead = checkedStated(ofEntries, `${OWNER} ${OF}`);
  check("37. \"my former friend <name>, of <address>, ...\": every detail after \"of\" is theirs", ["otherPartyStreet", "otherPartyCity", "otherPartyProvince", "otherPartyPostalCode"].every((fact) => ofRead.kept.some((entry) => entry.fact === fact)), JSON.stringify(ofRead.rejected));
  // Controls: "of" without the comma after the name is no block; the person's own address after "of" in their own clause stays theirs.
  const NO_COMMA = "My former friend TEST Dana Ross sent the letter to me, of 77 TEST Pine Avenue, Ottawa.";
  check("37. control: \"of <address>\" not right after their name and its comma is never read as a block", checkedStated([{ fact: "otherParty", value: "TEST Dana Ross", quote: NO_COMMA }, { fact: "otherPartyStreet", value: "77 TEST Pine Avenue", quote: NO_COMMA }], `${OWNER} ${NO_COMMA}`).rejected.some((item) => item.fact === "otherPartyStreet"));
  const MINE = "I, TEST Ann Lee, of 5 TEST Oak Street, Ottawa, hired TEST Dana Ross.";
  check("37. control: the person's own \"<my name>, of <address>\" is never the other side's", checkedStated([{ fact: "yourName", value: "TEST Ann Lee", quote: MINE }, { fact: "otherParty", value: "TEST Dana Ross", quote: MINE }, { fact: "otherPartyStreet", value: "5 TEST Oak Street", quote: MINE }], `${OWNER} ${MINE}`).rejected.some((item) => item.fact === "otherPartyStreet"));
}

// 38. People are never documents (the owner's Chrome test of M-1, 28 Dec 2026, item F): M-1's reading gave "Crew lead TEST
// Kevin Marsh." as a piece of evidence and the crew lead as a contact. The piece is the person: never "Evidence you have", and
// the person is a witness. A piece that tells more than a person ("September 21 reply from Dana ...") stays evidence, and Dana
// stays a contact.
{
  const MOVE = "The crew lead was TEST Kevin Marsh. I took photos of the cracked TV. On September 21, 2026, Dana from their office replied by email explaining the extra hours.";
  const sections = {
    story: { text: MOVE },
    home: { readFrom: MOVE, understood: { understanding: { kinds: [],
      stated: [
        { fact: "evidence", value: "Crew lead TEST Kevin Marsh.", quote: "The crew lead was TEST Kevin Marsh." },
        { fact: "evidence", value: "Photos of the cracked TV.", quote: "I took photos of the cracked TV." },
        { fact: "evidence", value: "September 21 reply from Dana explaining the extra hours.", quote: "On September 21, 2026, Dana from their office replied by email explaining the extra hours." },
      ],
      people: [
        { role: "contact", name: "TEST Kevin Marsh", title: "Crew lead", did: "Led the moving crew", quote: "The crew lead was TEST Kevin Marsh." },
        { role: "contact", name: "Dana", did: "replied by email explaining the extra hours", quote: "On September 21, 2026, Dana from their office replied by email explaining the extra hours." },
      ] } } },
  };
  const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000638", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
  const record = withStoryStated(base, { story: MOVE, reading: readingOfSections(sections, MOVE), signedIn: true });
  const evidence = String(record.readStated?.evidence?.value ?? "");
  const roleOf = (name: string) => record.readPeople?.find((person) => person.details.fullName === name)?.role;
  check("38. a piece that is only a person (\"Crew lead TEST Kevin Marsh.\") is never held as evidence", !/Kevin/.test(evidence) && /photos/i.test(evidence), evidence);
  check("38. that person is held as a witness (the reading gave them as evidence of what happened)", roleOf("TEST Kevin Marsh") === "witness", String(roleOf("TEST Kevin Marsh")));
  check("38. a piece that tells more than a person stays evidence, and its person keeps their role", /reply from Dana/.test(evidence) && roleOf("Dana") === "contact", `${evidence} | ${roleOf("Dana")}`);
  check("38. the upload list never asks to upload a person the case holds, whatever their role", uploadableEvidenceOf(["Crew lead TEST Kevin Marsh.", "Photos of the cracked TV."], { parties: { people: [{ id: "k", role: "contact", details: { fullName: "TEST Kevin Marsh", title: "Crew lead" } }] } } as never).join("|") === "Photos of the cracked TV.");
}

// 38b. R11 (Lane B's regression of 30 Dec 2026, reg1 page text): a piece naming a witness or expert and no paper is that
// person (personNotAPaper, the rule every upload list reads), never also "Evidence you have". T5's Natalie and S3's arborist;
// the arborist's written assessment stays evidence.
{
  const T5_BITS = "My friend TEST Natalie Gagnon was in the car with me and saw it happen. I have the tow receipt for $165.";
  const S3_BITS = "An arborist, TEST Sam Patel of TEST Hamilton Tree Care, inspected the tree on June 2, 2026 and wrote that it was healthy.";
  const STORY = `${T5_BITS} ${S3_BITS}`;
  const sections = {
    story: { text: STORY },
    home: { readFrom: STORY, understood: { understanding: { kinds: [],
      stated: [
        { fact: "evidence", value: "Passenger witness TEST Natalie Gagnon, who saw the engine seize", quote: "My friend TEST Natalie Gagnon was in the car with me and saw it happen." },
        { fact: "evidence", value: "Tow receipt for $165", quote: "I have the tow receipt for $165." },
        { fact: "evidence", value: "Arborist TEST Sam Patel of TEST Hamilton Tree Care, who inspected the tree", quote: S3_BITS },
        { fact: "evidence", value: "Arborist's written assessment dated June 2, 2026 stating that the tree was healthy", quote: S3_BITS },
      ],
      people: [
        { role: "witness", name: "TEST Natalie Gagnon", did: "Was in the car and saw it happen.", quote: "My friend TEST Natalie Gagnon was in the car with me and saw it happen." },
        { role: "expert", name: "TEST Sam Patel", organisation: "TEST Hamilton Tree Care", title: "Arborist", did: "inspected the tree and wrote that it was healthy", quote: S3_BITS },
      ] } } },
  };
  const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000639", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
  const record = withStoryStated(base, { story: STORY, reading: readingOfSections(sections, STORY), signedIn: true });
  const evidence = String(record.readStated?.evidence?.value ?? "");
  check("38b. R11 T5: the witness Natalie is never also \"Evidence you have\"", !/Natalie/.test(evidence) && /tow receipt/i.test(evidence), evidence);
  check("38b. R11 S3: the arborist is never also evidence; his written assessment is", !/who inspected the tree/.test(evidence) && /written assessment/i.test(evidence), evidence);
  check("38b. both stay people, in their own roles", record.readPeople?.find((person) => person.details.fullName === "TEST Natalie Gagnon")?.role === "witness" && record.readPeople?.find((person) => person.details.fullName === "TEST Sam Patel")?.role === "expert", JSON.stringify(record.readPeople?.map((person) => [person.details.fullName, person.role])));
}

// 39. "<person> OF <Business>" is read by code when the reading gives no business name (Lane B's 96-line regression of
// 30 Dec 2026, R57: two readings of L-1 on production 53f99672c, one with "TEST Brightline Renovations" as Mike's business
// name and one without, so page 1 asked whom the claim is against in one run only). Synthetic sentences of the same shape.
{
  const US = "My name is TEST Ann Lee.";
  const HIRED = "On May 3, 2026, I hired TEST Bob Kerr of TEST Northside Roofing to fix my roof for $6,000.";
  const story = `${US} ${HIRED}`;
  const base = [{ fact: "yourName", value: "TEST Ann Lee", quote: US }, { fact: "otherParty", value: "TEST Bob Kerr", quote: HIRED }];
  const businessOf = (entries: unknown[], text = story) => checkedStated(entries, text).kept.filter((entry) => entry.fact === "otherPartyBusinessName");
  const read = businessOf(base);
  check("39. no business name in the reading: the one the story writes after \"of\" is kept, with its sentence", read.length === 1 && read[0].value === "TEST Northside Roofing" && read[0].quote === HIRED, JSON.stringify(read));
  const given = businessOf([...base, { fact: "otherPartyBusinessName", value: "TEST Northside Roofing", quote: HIRED }]);
  check("39. control: the reading's own business name is kept once, never a second copy", given.length === 1, JSON.stringify(given));
  const place = `${US} On May 3, 2026, I hired TEST Bob Kerr of North Bay to fix my roof.`;
  check("39. control: a place after \"of\" is never a business (\"of North Bay\")", businessOf([base[0], { fact: "otherParty", value: "TEST Bob Kerr", quote: place.slice(US.length + 1) }], place).length === 0);
  const oneWord = `${US} On May 3, 2026, I hired TEST Bob Kerr of Kanata to fix my roof.`;
  check("39. control: one word after \"of\" is never taken for a business (a place the list may not hold)", businessOf([base[0], { fact: "otherParty", value: "TEST Bob Kerr", quote: oneWord.slice(US.length + 1) }], oneWord).length === 0);
  const two = [...base, { fact: "otherParty", value: "TEST Northside Roofing", quote: HIRED }];
  check("39. control: a business the reading already gives as a party of its own is not also a business name", businessOf(two).length === 0);
  const company = "I hired TEST Kerr Roofing Ltd. of TEST Ottawa Holdings Group to fix it.";
  check("39. control: a party who is a business has no business name read (\"TEST Kerr Roofing Ltd. of TEST Ottawa Holdings\")", businessOf([{ fact: "otherParty", value: "TEST Kerr Roofing Ltd.", quote: company }], company).length === 0);
  const clause = "I hired TEST Bob Kerr of TEST Northside Roofing, who never came.";
  check("39. the name ends at its clause (\"TEST Bob Kerr of TEST Northside Roofing, who ...\")", businessOf([{ fact: "otherParty", value: "TEST Bob Kerr", quote: clause }], clause)[0]?.value === "TEST Northside Roofing");
  // Read inside the reading's gate only (checkedStated), never a story reader of its own (test:one-decider).
  check("39. the business name is read inside checkedStated, not by an exported story reader", !/export function businessNamesAfterOf/.test(readFileSync("src/lib/case-system/caseFile/readingStated.ts", "utf8")));
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nThe facts the AI read are checked: every check passed.");
