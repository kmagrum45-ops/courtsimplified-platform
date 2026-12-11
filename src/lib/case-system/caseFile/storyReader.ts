/**
 * THE WORK OF THE ONE STORY READER, inside the case file module (21 Nov 2026, batch (a)).
 *
 * The one story reader is intakeReview.ts statedInStory: every place that asks what the story states reads it, and the
 * one-decider list names it as the one place (test:one-decider). What it reads is done here, in the case file module,
 * because the case file guard keeps every reading of a fact inside this folder (test:case-file-guard). Called only by
 * statedInStory (test:one-story-reader); nothing else imports this file.
 *
 * `reading`: the story reading the person was shown, used only where the story writes its value (the amount: written
 * in the story, or the sum of amounts written in it). `court`: the readers that depend on the court (the person's role,
 * the kind of claim, the papers filed, the other side). `oneClick`: the review's strict amount rule (#471: never an
 * amount already paid); every other place offers what the story states, as before. Pure. States no law. No model.
 */
import {
  childrenFromStory,
  childrenPartialFromStory,
  civilFiledFromStory,
  civilIssuesFromStory,
  courtDateFromStory,
  familyFiledFromStory,
  familyIssuesFromStory,
  goalFromStory,
  otherPartyFromStory,
  otherPartyNameFromStory,
  servedDateFromStory,
  sideFromStory,
  type PartialStoryAnswer,
} from "../../../../app/builder/_components/storyAnswers";
import { dayWrittenBefore, oneReadingDay, findDates, findDayMonthWithoutYear, isRealIsoDate, MONTH_WORDS_EN } from "../dates";
import { servedDateAt } from "../servedWords";
import { sentences } from "../sentences";
import { businessOtherSideIn, evidenceIn } from "./storyFacts";
import { offeredAmount, type ReadingFact } from "./storyOffers";
import type { SlotFact } from "./slotFacts";

export type StoryCourt = "small-claims" | "civil" | "family";
export type StoryValue = { value: string | string[]; quote: string };
/** What the story states, by fact; `filedDocuments` is the papers filed (a list), `childrenPartial` the children half-told. */
export type StoryReading = Partial<Record<SlotFact | "filedDocuments" | "paymentHistory" | "settlementEfforts" | "publicationAudience" | "completionDate" | "ownClaimAmount" | "ownClaimFor" | "noticeToContractor", StoryValue>> & { childrenPartial?: PartialStoryAnswer };
export type StoryReadInput = { story: string; reading?: readonly ReadingFact[]; court?: StoryCourt; oneClick?: boolean };

const MONTH_AND_YEAR = new RegExp(`^(?:${MONTH_WORDS_EN.join("|")}) \\d{4}$`);

/** "payment was due July 10", "by July 10": a deadline, not when it happened. */
const DEADLINE_BEFORE = /\b(?:due|deadline|payable|by|until|before|no later than|expires?|expiring)\s*(?:on\s*)?$/i;

/**
 * When it happened, from the story: the first date that is not written as a deadline (re-test round 7: "work finished
 * June 10, payment due July 10" was read as July 10), read by the shared reader (dates.ts). A full date is offered as it
 * is (in numbers too, when only one part can be the month: "03/15/2026", dates.ts oneReadingDay, story 15), a month and
 * year ("August 2026") as it is. A day and month with no year is not offered: its year would be a guess
 * (it took another date's year before), so the person types it and is asked for the year. Moved here from intakeReview.ts.
 * A day in numbers with two readings ("03/04/2026") is not read either, and never skipped for a later date: the date is
 * asked (story 15 review, 11 Dec 2026: "paid the deposit on 03/04/2026 ... walked off on 03/20/2026" was read as March 20).
 */
function whenItHappened(story: string): string | null {
  const notDeadline = (index: number) => !DEADLINE_BEFORE.test(story.slice(Math.max(0, index - 30), index));
  const mentions = [
    ...findDates(story).filter((date) => (date.precision === "day" ? true : date.precision === "month" && !dayWrittenBefore(story, date))).map((date) => ({ index: story.indexOf(date.source), date })),
    ...findDayMonthWithoutYear(story).filter((date) => !date.numeric).map((date) => ({ index: date.index, date: null })),
  ].filter((mention) => mention.index >= 0).sort((a, b) => a.index - b.index);
  // The day the person was served is its own fact, never when the dispute happened (servedWords.ts; Chrome check of #547, G3a).
  const chosen = mentions.find((mention) => notDeadline(mention.index) && !servedDateAt(story, mention.index));
  if (!chosen || !chosen.date) return null;
  if (chosen.date.precision === "day") return oneReadingDay(chosen.date) ? chosen.date.iso : null;
  const [year, month] = chosen.date.iso.split("-").map(Number);
  return `${MONTH_WORDS_EN[month - 1]} ${year}`;
}

// ---- what was agreed ---------------------------------------------------------------------------

/**
 * A sentence of the story that says what the person and the other side agreed ("We agreed he would redo the roof for
 * $6,000 by June."; "The written quote said the deck would be finished in two weeks."), in their words (C9, 23 Nov
 * 2026). Only the person's own agreement: never one they deny ("I never agreed"), a court order, or a parenting
 * arrangement.
 */
const AGREED = /\b(?:we|i|they|he|she|the (?:contractor|seller|buyer|landlord|tenant|company|business)) (?:had |both |all )?(?:agreed|promised)\b|\b(?:the|our|my|a|their) (?:signed |written |verbal |oral )?(?:contract|agreement|quote|estimate|deal|invoice) (?:said|says|stated|was for|set out|called for|required)\b|\b(?:agreed|promised) (?:to|on|that)\b/i;
const NOT_THEIR_AGREEMENT = /\b(?:never|did ?n[o']t|didn't|not) (?:agree|promise)|\b(?:court order|parenting|custody|separation agreement|access schedule)\b/i;
// The job the other side was hired or paid to do ("hired TEST Fakebuild Contracting Inc. ... to renovate a kitchen";
// Chrome, test of #561, 1.14: "What the contractor agreed to do" was "Still to add" though the story said it).
const HIRED_TO = /\b(?:hired|paid|contracted|retained|engaged)\b(?:[^.]|\.(?=\s*,)|(?<=\b(?:Inc|Ltd|Corp|Co|Ltée))\.)*?\bto\s(?:renovate|build|fix|repair|install|replace|paint|redo|finish|do|clean|move|remodel|deliver|supply|make|design|landscape|re-?roof|pave|refinish|tile|plumb|wire)\b/i;
function agreementTermsOf(story: string): StoryValue | null {
  for (const sentence of sentences(story)) {
    if (!(AGREED.test(sentence) || HIRED_TO.test(sentence)) || NOT_THEIR_AGREEMENT.test(sentence)) continue;
    return { value: sentence.trim(), quote: sentence.trim() };
  }
  return null;
}


// ---- what was paid, and what was tried to settle it ----------------------------------------------------------------
/**
 * The story's sentence that says what the person paid the other side, or what the other side has (not) paid back ("In
 * March 2026 I paid them a $12,500 deposit by e-transfer."; "He has not paid back anything"), in their words (the new
 * Small Claims flow's matrix, 26 Nov 2026: the kitchen story's deposit was never offered). Only for the new flow's
 * Understood step: not one of STORY_STATED_FACTS, so no other screen reads it.
 */
const PAID = /\b(?:i|we)\s+(?:(?:had|have)\s+)?(?:paid|gave|sent|transferred|e-?transferred|lent|loaned)\b(?:[^.]|(?<=\b(?:Inc|Ltd|Corp|Co|Ltée))\.)*\$\s?\d|\b(?:has|have|had)\s+(?:not|never)\s+paid\b|\b(?:paid|repaid)\s+(?:me\s+)?(?:back\s+)?(?:nothing|only|part|half|some)\b/i;
function paymentHistoryOf(story: string): StoryValue | null {
  const sentence = sentences(story).map((line) => line.trim()).find((line) => PAID.test(line));
  return sentence ? { value: sentence, quote: sentence } : null;
}
/**
 * The story's sentence that says what the person tried to settle it: a demand letter, asking for the money back, an
 * offer to settle ("On April 20, 2026 I sent them a demand letter by email ..."). Only for the new flow's Understood step.
 */
const SETTLE = /\b(?:demand letter|letter of demand|offered to settle|settlement offer|tried to settle|asked (?:him|her|them|it) (?:to (?:pay|return|refund|give)|for (?:the|my) (?:money|deposit|refund)))\b/i;
function settlementEffortsOf(story: string): StoryValue | null {
  const sentence = sentences(story).map((line) => line.trim()).find((line) => SETTLE.test(line));
  return sentence ? { value: sentence, quote: sentence } : null;
}

/** Who received or saw the words, when the story names them ("sent a private text message to my father and my uncle
 * saying ..."; "told my employer that ..."). "telling people" names no one. Only for the new flow's defamation question. */
// Also with the person first: "Rebecca sent my uncle Nick messages saying ..." (story 11, site owner, 1 Dec 2026, finding 4:
// the defamation question asked who received them though the story says).
const AUDIENCE = /\b(?:messages?|texts?|e-?mails?|letters?|posts?)\b[^.]{0,40}?\bto ((?:my|our|the|his|her|their) [^.,;]{2,80}?)(?= saying\b| that\b| claiming\b|[.,;])|\btold ((?:my|our) [^.,;]{2,60}?)(?= (?:that|I|we|me)\b|[.,;])|\b(?:sent|texted|emailed|messaged|wrote)\s+((?:my|our|his|her|their) [^.,;]{2,60}?)\s+(?:a |an |some |several |many )?(?:private |public )?(?:messages?|texts?|e-?mails?|letters?|posts?)\b/i;
function publicationAudienceOf(story: string): StoryValue | null {
  for (const sentence of sentences(story)) {
    const found = AUDIENCE.exec(sentence);
    if (found) return { value: (found[1] ?? found[2] ?? found[3]).trim(), quote: sentence.trim() };
  }
  return null;
}

/** Whether the other side filed a Defence, when the story says so (story 11, site owner, 1 Dec 2026, finding 4: "Rebecca
 * did not file a defence; she has been noted in default", and the page still asked "Has the other party filed a Defence?").
 * A defendant noted in default has filed none. Read with no AI; "No" first, so "did not file a defence" is never a yes.
 * The person being sued writes about their own defence (story T2, round of 10 Dec 2026, item 2.1: "I filed my defence on
 * December 2, 2026", and both wordings of the question were still asked): "I" or "we", "my" or "our", read the same.
 * A defence to a counterclaim, cross-claim or Defendant's Claim is the person suing's, not THE defendant's Defence (review
 * of #726: "I filed my defence to the counterclaim"): only a defence "to" one of them is left unread. A Defence filed
 * together with a counterclaim ("He filed a defence and a counterclaim for $2,000") still reads, as on main (third review). */
const NO_DEFENCE = /\b(?:did not|didn't|has not|hasn't|have not|haven't|never) (?:yet )?(?:file|filed|serve|served) (?:a |any |their |her |his |the |my |our )?defen[cs]e\b(?!\s+to\s+(?:\w+\s+){0,2}(?:counter-?claim|cross-?claim))|\bno defen[cs]e (?:was|has been|had been) (?:filed|served)\b|\bnoted in default\b/i;
const A_DEFENCE = /\b(?:she|he|they|the defendant|I|we|[A-Z][a-z]+) (?:has |have |had )?(?:already )?(?:filed|served) (?:a|her|his|their|its|my|our) defen[cs]e\b(?!\s+to\s+(?:\w+\s+){0,2}(?:counter-?claim|cross-?claim|[Dd]efendant'?s [Cc]laim))/;
/** That the person asked the contractor to finish, fix, refund or pay back, when the story says so (site owner's decision,
 * 2 Dec 2026: "hold it from the story": a demand letter, or emails asking them to finish, answers "did you tell the original
 * contractor about the problem and give them a chance to respond?" with Yes; page 2 lists it with Change). Read with no AI. */
// Only what the PERSON sent or asked (site owner, 2 Dec 2026): "the words 'demand letter' alone must not set 'told the
// contractor' to Yes ... If the other side sent the letter, ask the question." A demand letter counts only as "my" or "our"
// demand letter, or one "I" or "we" sent, wrote, emailed or mailed.
const ASKED_CONTRACTOR = /\b(?:(?:my|our) (?:demand letter|letter of demand)|(?:I|we) (?:sent|wrote|emailed|mailed|delivered|gave)\b[^.]{0,40}?\b(?:demand letter|letter of demand)|(?:asked|asking|told|telling) (?:them|him|her|it) to (?:finish|fix|complete|redo|repair|come back|return|refund|pay)|(?:asked|asking) (?:them |him |her |it )?for (?:the|my|a|our) (?:deposit|money|payment|refund)(?: back)?|to finish or refund)\b/i;
function noticeToContractorOf(story: string): StoryValue | null {
  const sentence = sentences(story).map((line) => line.trim()).find((line) => ASKED_CONTRACTOR.test(line));
  return sentence ? { value: "Yes", quote: sentence } : null;
}

// The person's own "I filed my defence" is not read in a question ("Should I have filed my defence earlier?") or an "if" ("If
// I had filed my defence on time ..."), so the question is asked (review of #726). Only the person's own wording: every
// other sentence reads as on main ("He never filed a defence, so what do I do now?" is still No; fourth review). Known
// limit: "He sued me back, and I filed my defence to his claim" reads Yes; like every story value it is shown "from your
// story, not yet confirmed" until the person confirms it.
const NOT_THE_DEFENCE = /^\s*if\b|\?\s*$/i;
const OWN_WORDS = /^(?:I|we)\b/i;
function defenceFiledOf(story: string): StoryValue | null {
  const all = sentences(story).map((line) => line.trim());
  const no = all.find((line) => NO_DEFENCE.test(line));
  if (no) return { value: "No", quote: no };
  const yes = all.find((line) => {
    const found = A_DEFENCE.exec(line);
    return found !== null && !/\b(?:not|never|n't)\b/i.test(line) && !(OWN_WORDS.test(found[0]) && NOT_THE_DEFENCE.test(line));
  });
  return yes ? { value: "Yes", quote: yes } : null;
}

/** The date the work was to be finished by, when the story says it ("saying they would finish by April 15, 2026"). Only for
 * the new flow's Understood step. "pay it back by" is not work being finished. */
const FINISH_BY = /\b(?:finish(?:ed)?|complet(?:e|ed)|done|ready)\b[^.]{0,40}?\bby\s+([^.;]{4,40})/i;
function completionDateOf(story: string): StoryValue | null {
  for (const sentence of sentences(story)) {
    const found = FINISH_BY.exec(sentence);
    const date = found ? findDates(found[1])[0] : undefined;
    if (found && date && found[1].indexOf(date.source) === 0) return { value: date.source, quote: sentence.trim() };
  }
  return null;
}

/**
 * The person being sued's own claim, as their story says it (site owner, 1 Dec 2026, correction to decision 2): the
 * sentence in which they want, or are owed, money back, and the amount written in it, word for word ("I want $1,200 back
 * from her for the deposit I paid"). A sentence naming only money claimed from them ("She says I owe her $900") is not
 * theirs. Only for the new flow's own-claim questions, offered once the person says yes to a claim of their own.
 */
const OWN_MONEY = /\b(?:I want|I'd like|I would like|I'm owed|I am owed|owes me|owed me|owe me|pay me back|paid back|give me back|refund|my money back|back from)\b/i;
const MONEY_WRITTEN = /\$\s?\d[\d,]*(?:\.\d{2})?/;
function ownClaimSentenceOf(story: string): { amount: StoryValue | null; reasons: StoryValue } | null {
  const sentence = sentences(story).map((line) => line.trim()).find((line) => OWN_MONEY.test(line) && MONEY_WRITTEN.test(line));
  if (!sentence) return null;
  const amount = sentence.match(MONEY_WRITTEN)?.[0].replace(/\s/g, "") ?? "";
  return { amount: amount ? { value: amount, quote: sentence } : null, reasons: { value: sentence, quote: sentence } };
}

/** Everything the story states, by fact, with the story's words for each. */
export function readStoryFacts({ story, reading = [], court, oneClick = false }: StoryReadInput): StoryReading {
  const out: StoryReading = {};
  if (!story.trim()) return out;
  const date = whenItHappened(story);
  // A month and year ("In March 2026") is stated as well as a full date (page test, 12 Nov: it was read, then dropped).
  if (date && (isRealIsoDate(date) || MONTH_AND_YEAR.test(date))) out.whenHappened = { value: date, quote: date };
  // The one offer reader (storyOffers.ts): the story reading's amount when the story writes it, else the story's.
  const amount = offeredAmount(story, reading, oneClick ? { oneClick: true } : {});
  if (amount) out.amount = { value: amount.value, quote: amount.quote };
  const goal = goalFromStory(story);
  if (goal) out.wants = goal;
  const children = childrenFromStory(story);
  if (children) out.children = children;
  const partial = childrenPartialFromStory(story);
  if (partial) out.childrenPartial = partial;
  const served = servedDateFromStory(story);
  if (served) out.servedDate = served;
  const courtDate = courtDateFromStory(story);
  if (courtDate) out.courtDate = courtDate;
  // The person's side: the one story reader of side (storyAnswers.ts sideFromStory), in the owner's tokens (caseFile/side.ts). A suggestion, never written to the case file's side slot.
  if (court) {
    const role = sideFromStory(story, court);
    if (role) out.side = role;
  }
  if (court === "family" || court === "civil") {
    const issues = court === "family" ? familyIssuesFromStory(story) : civilIssuesFromStory(story);
    if (issues) out.claimKind = issues;
    const filed = court === "family" ? familyFiledFromStory(story) : civilFiledFromStory(story);
    if (filed) out.filedDocuments = filed;
    const other = court === "family" ? otherPartyNameFromStory(story) : otherPartyFromStory(story) ?? businessOtherSideIn(story);
    if (other) out.otherParty = other;
  }
  // What was agreed, for a place that asks it in words only (never offered: not one of STORY_STATED_FACTS; C9).
  const agreed = agreementTermsOf(story);
  if (agreed) out.agreementTerms = agreed;
  const paid = paymentHistoryOf(story);
  if (paid) out.paymentHistory = paid;
  const settle = settlementEffortsOf(story);
  if (settle) out.settlementEfforts = settle;
  // The evidence they say they have: only for the new flow's Understood step, as the two above (28 Nov 2026).
  const evidence = court === "small-claims" ? evidenceIn(story) : null;
  if (evidence) out.evidence = evidence;
  const audience = court === "small-claims" ? publicationAudienceOf(story) : null;
  if (audience) out.publicationAudience = audience;
  const defence = court === "small-claims" ? defenceFiledOf(story) : null;
  if (defence) out.defenceFiled = defence;
  const notice = court === "small-claims" ? noticeToContractorOf(story) : null;
  if (notice) out.noticeToContractor = notice;
  const finish = court === "small-claims" ? completionDateOf(story) : null;
  if (finish) out.completionDate = finish;
  const own = court === "small-claims" ? ownClaimSentenceOf(story) : null;
  if (own?.amount) out.ownClaimAmount = own.amount;
  if (own) out.ownClaimFor = own.reasons;
  return out;
}
