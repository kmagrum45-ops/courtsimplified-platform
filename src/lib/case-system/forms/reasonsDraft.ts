/**
 * THE DRAFTED REASONS (A1b; site owner, 23 Dec 2026: "build A1b ... exactly to the frames approved on 20 Dec with changes
 * a-g"; "Code checks every name, date and amount in the draft against the confirmed record and drops any that don't
 * match"). The AI (intelligence/reasonsDraftModel.ts, server only) writes the paragraphs of what happened, as a lawyer itemizes a
 * claim: the agreement and its payment terms, the payments, what went wrong in date order, what was not finished and what
 * has problems, the demand and the reply, the cost to fix (Form 7A); what happened, in date order (Form 9A). Everything
 * else on the form's reasons is built by code (forms/claimReasons.ts): the parties, the amount and its calculation lines,
 * the interest and costs sentence, what the person accepts and asks for (9A), the documents.
 *
 * This module is the one checker of what the AI returns, and the one reader of a draft the case holds. Nothing is taken on
 * the model's word. Each sentence is kept only when:
 *   - every word in it is the person's (their reasons, a confirmed event) or one of the approved frames'
 *     own words (FRAME_WORDS) or a plain joining word (JOINING_WORDS);
 *   - every day it writes is a day of the case's confirmed events, or one the person wrote with its year; a day written
 *     without its year is one the person wrote, and takes the year of the one confirmed event on that day
 *     (storyEvents.ts withEventYears);
 *   - every amount it writes is one the person wrote or the amount claimed, or the total of the other amounts in it;
 *   - every other number in it is one the person wrote;
 *   - it carries no word of law (storyEvents.ts lawWordsIn) and no court step or filing ("I want to file in", "nothing
 *     filed yet", "I was served"; owner, 23 Dec 2026: "No filing lines").
 * A sentence that fails is dropped. Then, so nothing the person told is lost, every day and every amount their reasons
 * write (court steps and filing aside) must still be in what is kept: one a dropped sentence took with it comes back in the
 * person's own sentence that writes it, cleaned as the reasons are (restoredSentences; the site owner, 29 Dec 2026, item E,
 * option A). Only if one is still missing (its own sentence carries a word of law), or nothing at all is kept, is the whole
 * draft refused, and the form keeps the reasons built by code (A1a).
 *
 * The calculation lines are the code's (owner: "the calculation lines done by CODE from confirmed amounts"): each line's
 * amount is one the person wrote, in the words the AI quotes from their reasons, and the lines must add up, by code, to the
 * amount the record holds; if they do not, there are no calculation lines.
 *
 * A draft is a suggestion (CLAUDE.md s. 4): the person reads it and chooses "Use these reasons" or keeps their own. The one
 * they chose is held in the case file (flow.reasonsDraft, written by POST /api/cases/facts) with the words it was drafted
 * from, and read only while the reasons, the amount and the side are still the ones it was drafted for.
 *
 * Pure: no React, no network, no AI call. States no law and judges nothing (s. 3).
 */
import { amountNumber, dollarFiguresIn } from "../format/dollarFigures";
import { daysWithYearsIn, lawWordsIn, withEventYears } from "../caseFile/storyEvents";
import { storyKeyOf } from "../results/storyFit";
import { storySentences } from "../parties/parties";
import { courtDaysIn, isRealIsoDate, withoutOpeningDay } from "../dates";
import { opensWithPronoun } from "../caseFile/eventSentences";
import { asksForTheAmount, opensOnMoment, reasonsSentenceOf, SAME_MOMENT, withMomentDay } from "./reasonsSentence";

export type ReasonsForm = "7A" | "9A";

/** One of the case's confirmed events (the case's saved events list): its day ("2026-03-03", or a month "2026-03"), its label and the person's words. */
export type ConfirmedEvent = { date: string; title: string; basis: string };

/** One calculation line: its words, its amount, and whether it is taken off ("Less the unpaid contract balance"). */
export type CalculationLine = { label: string; amount: number; less: boolean };

export type ReasonsDraft = {
  form: ReasonsForm;
  /** The person's reasons it was drafted from (formContext.ts reasonsOf), keyed: other words, no draft. */
  reasonsKey: string;
  /** The amount the record held when it was drafted: another amount, no draft. */
  amount: number | null;
  /** The paragraphs of what happened, checked (checkedReasonsDraft). */
  paragraphs: string[];
  /** The calculation lines, checked to add up to `amount`; none when they do not. */
  calculation: CalculationLine[];
  /** The documents paragraph, built by code from the case's numbered exhibits when it was drafted; "" when none. */
  documents: string;
  draftedAt: string;
  /**
   * What it was drafted from, keyed (draftInputKeyOf: the form, the reasons, the amount and the confirmed events). A draft
   * saved with the case as offered (flow.reasonsDraftOffered) is reused while the record gives the same key, with no new AI
   * call (the owner's decision 2 on #946, 25 Dec 2026). Absent on a draft saved before that.
   */
  inputKey?: string;
};

/** What the checker checks a draft against: the confirmed record. */
export type DraftInput = {
  form: ReasonsForm;
  /** The person's reasons (formContext.ts reasonsOf). */
  reasons: string;
  amount: number | null;
  events: readonly ConfirmedEvent[];
  /**
   * Form 9A: the code's sentence saying what is claimed against the person (claimReasons.ts claimedAgainstOf: "The plaintiff
   * claims $3,200, saying that ..."), its amount and the plaintiff's words, put in date order among the drafted sentences
   * (the owner, 28 Dec 2026, item 1: S3's June 2 before August 14, and "That night" right after the claim it follows). Never
   * sent to the AI (intelligence/reasonsDraftModel.ts sends only the reasons and the events).
   */
  claimed?: { sentence: string; amount: number; said: string } | null;
};

/** Plain joining words: they add no fact. */
const JOINING_WORDS = new Set(
  ("a an the and or but nor so yet of to for by in on at with from into onto over under about around after before during until " +
    "since than then that this these those there here it its it's is are was were be been being am do does did done doing have " +
    "has had having i me my mine we us our ours you your he him his she her hers they them their theirs who whom whose which " +
    "what when where while as if also not no any all each both either neither some such only same other another more most very " +
    "can could would will may might shall up out off again once just still even too back down away per via etc one two three four " +
    "five six seven eight nine ten first second third last next").split(/\s+/),
);

/**
 * The approved frames' own words (A1 frames, approved by the site owner with changes a-g on 20 Dec 2026): the words the
 * frames supply that are not the person's ("I sent the defendant a demand letter ... asking ...", "The work was not
 * finished: ...", "Some of the work done has problems: ...", "estimated ... to ...", "a total of", "The defendant did not
 * reply", "On ..., the defendant replied that ..."), and frame 1's general choice for an agreement, "the defendant and I
 * agreed ..." (its other choice, "signed a contract", is the person's words only). "agreed" was missing until 28 Dec 2026:
 * every L-1 draft wrote the frame's "the defendant and I agreed to redo my bathroom for $11,000", the sentence was dropped,
 * its day and price then counted as missing, and the whole draft was refused (seven refusals on production; the owner's
 * item 3 of 28 Dec 2026). Frame 3's "the defendant charged me {amount}" was missing its "charged" the same way (found by
 * test:claim-reasons 11b, which tries every frame's own words). Words that would add a fact ("written", "signed", "registered", "delivered", "contract",
 * "including") are not here: they must be the person's.
 */
const FRAME_WORDS = new Set(
  ("defendant defendants plaintiff plaintiffs paid total sent asking asked demand letter reply replied work finished problems " +
    "estimated claim claimed amount less around agreed charged").split(/\s+/),
);

/**
 * A court step or a filing line: never in the reasons (owner, 23 Dec 2026: "No filing lines ('I want to file in…',
 * 'nothing filed yet')"; the 9A frame: "Court steps ('I was served', 'I filed') are never included"). A complaint or a
 * report someone filed elsewhere is what happened, and stays; a demand letter someone served stays too. The court's claim
 * document is caught by its name ("someone's claim", "the claim form", "Form 7A"), never by who brought it.
 */
const COURT_STEP = /\bnothing\s+(?:has\s+been\s+|is\s+|was\s+)?filed\b|\b(?:was|were|got|been|being)\s+served\b|\bsmall claims court\b|\bcourt office\b|\bsettlement conference\b|\bnotice of (?:trial|hearing|motion)\b|\bstatement of claim\b|\b\w+['’]s claim\b|\bclaim form\b|\bform \d+[a-z]\b/i;
/** "I want to file", "we filed": the person filing, unless what they filed is a complaint, a report or an insurance claim. */
const SELF = /\b(?:I|we)\b/i;
const FILING = /\b(?:file|filed|filing)\b/i;
const FILED_ELSEWHERE = /\b(?:complaint|report|police|insurance|claim with)\b/i;

/**
 * Whether one sentence (storySentences gives them) is a court step or a filing line: left out of the reasons, drafted or
 * built by code.
 */
export const isCourtStep = (sentence: string): boolean =>
  COURT_STEP.test(sentence) || (SELF.test(sentence) && FILING.test(sentence) && !FILED_ELSEWHERE.test(sentence));

const norm = (text: string): string => text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();

/** A word's stem, so "installed" is the person's "install" and "crews" their "crew". */
function stem(word: string): string {
  let out = word.toLowerCase().replace(/[’‘]/g, "'").replace(/'s$/, "").replace(/'$/, "");
  for (const ending of ["ing", "ed", "es", "s", "ly"]) if (out.length > ending.length + 2 && out.endsWith(ending)) { out = out.slice(0, -ending.length); break; }
  return out.replace(/e$/, "");
}

/** The words of a text, as written (letters, apostrophes, hyphens). */
const wordsOf = (text: string): string[] => text.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*/g) ?? [];

/** The month names: a court date's own words. */
const MONTH_WORDS = new Set("january february march april may june july august september october november december".split(" "));

/** The figures a text writes, in cents. */
const centsIn = (text: string): number[] => dollarFiguresIn(text).map((figure) => Math.round(figure.value * 100));

/** Whether a quote is the person's own words (spacing, case and curly quotes aside). */
export const quotedFrom = (reasons: string, quote: string): boolean => Boolean(quote.trim()) && norm(reasons).includes(norm(quote));

/** What the record supplies to check against. */
function supplied(input: DraftInput) {
  const told = [input.reasons, ...input.events.flatMap((event) => [event.title, event.basis])].join(" \n ");
  const words = new Set(wordsOf(told).flatMap((word) => [word.toLowerCase(), stem(word)]));
  for (const word of wordsOf(told)) for (const part of word.split("-")) words.add(stem(part));
  const days = daysWithYearsIn(told);
  const eventDays = input.events.map((event) => event.date).filter(isRealIsoDate);
  const fullDays = new Set([...days.full, ...eventDays]);
  const cents = new Set(centsIn(told));
  if (input.amount !== null) cents.add(Math.round(input.amount * 100));
  const numbers = new Set((told.match(/\d+/g) ?? []).map((digits) => String(Number(digits))));
  return { words, fullDays, noYear: new Set(days.noYear), cents, numbers, eventDays };
}

type Supplied = ReturnType<typeof supplied>;

/** Why a sentence is dropped, or null when it is kept. */
function sentenceProblem(sentence: string, record: Supplied): string | null {
  if (lawWordsIn(sentence)) return "law";
  if (isCourtStep(sentence)) return "court step";
  for (const word of wordsOf(sentence)) {
    const lower = word.toLowerCase().replace(/[’‘]/g, "'");
    if (JOINING_WORDS.has(lower) || FRAME_WORDS.has(lower) || MONTH_WORDS.has(lower) || record.words.has(lower) || record.words.has(stem(word))) continue;
    if (word.includes("-") && word.split("-").every((part) => record.words.has(stem(part)))) continue;
    return `word: ${word}`;
  }
  const days = daysWithYearsIn(sentence);
  for (const day of days.full) if (!record.fullDays.has(day)) return `date: ${day}`;
  for (const day of days.noYear) if (!record.noYear.has(day)) return `date: ${day}`;
  const cents = centsIn(sentence);
  for (const [at, value] of cents.entries()) {
    if (record.cents.has(value)) continue;
    const others = cents.filter((_, index) => index !== at);
    if (others.length >= 2 && others.reduce((sum, each) => sum + each, 0) === value) continue;
    return `amount: ${value / 100}`;
  }
  // Every other number (a year, a day, a count) is one the person wrote; the amounts are checked above.
  let plain = sentence;
  // The amounts (the one figure reader's "$" figures, and its bare figures written with a thousands comma) are checked above.
  for (const figure of [...dollarFiguresIn(sentence), ...dollarFiguresIn(sentence, { bare: true }).filter((each) => each.text.includes(","))]) plain = plain.split(figure.text).join(" ");
  for (const digits of plain.match(/\d+/g) ?? []) if (!record.numbers.has(String(Number(digits)))) return `number: ${digits}`;
  return null;
}

/**
 * The days and amounts the person's reasons write that the draft must keep (court steps and filing lines aside, and on Form
 * 7A their sentence asking for the amount, which the amount paragraph prints: claimReasons.ts claimParagraphsOf).
 */
function mustKeep(input: DraftInput): { days: string[]; cents: number[] } {
  const kept = storySentences(input.reasons).filter((sentence) => !isCourtStep(sentence) && !(input.form === "7A" && asksForTheAmount(sentence, input.amount)));
  const days = new Set<string>();
  const cents = new Set<number>();
  for (const sentence of kept) {
    const written = daysWithYearsIn(sentence);
    written.full.forEach((day) => days.add(day.slice(5)));
    written.noYear.forEach((day) => days.add(day));
    centsIn(sentence).forEach((value) => cents.add(value));
  }
  return { days: [...days], cents: [...cents] };
}

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const MAX_PARAGRAPHS = 12;
const MAX_SENTENCE = 600;

/** The checked calculation lines: each amount the person's, quoted from their reasons, adding up to the amount claimed; else none. */
function checkedCalculation(raw: unknown, input: DraftInput, record: Supplied): CalculationLine[] {
  if (!Array.isArray(raw) || input.amount === null || input.form !== "7A") return [];
  const lines: CalculationLine[] = [];
  for (const entry of raw.slice(0, 8)) {
    const item = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    const label = text(item.label).replace(/[.:;]+$/, "");
    const quote = text(item.quote);
    const amount = typeof item.amount === "number" ? item.amount : amountNumber(item.amount) ?? NaN;
    if (!label || !Number.isFinite(amount) || amount <= 0 || !quotedFrom(input.reasons, quote)) return [];
    if (!centsIn(quote).includes(Math.round(amount * 100))) return [];
    if (sentenceProblem(label, record) || centsIn(label).length) return [];
    lines.push({ label, amount, less: item.less === true });
  }
  if (lines.length < 2) return [];
  const total = lines.reduce((sum, line) => sum + (line.less ? -1 : 1) * Math.round(line.amount * 100), 0);
  return total === Math.round(input.amount * 100) ? lines : [];
}

export type CheckedDraft = {
  /** The checked paragraphs and calculation, or null when the draft is refused (it lost a day or an amount, or kept nothing). */
  draft: Pick<ReasonsDraft, "paragraphs" | "calculation"> | null;
  /** Each dropped sentence and why. */
  dropped: { sentence: string; why: string }[];
  /** The days ("MM-DD") and amounts the person wrote that the kept paragraphs lost. */
  missing: string[];
};

/**
 * THE DRAFT IN TRUE DATE ORDER, ARRANGED BY CODE (the owner's live test of T5, 24 Dec 2026, item 1: "each paragraph's sentences
 * sorted by event date; 'charged' before 'paid'; a quote/diagnosis before the payment for that work; a witness sentence placed
 * right after the event they saw"). The paid run 51633902872 drafted T5's payment of $2,140 before the work it paid for, the
 * $6,850 quote after its payment, the diagnosis's words after the payment and Natalie's sentence last.
 *
 * Each kept sentence is matched to the person's own sentence it tells (the most shared words and figures). That sentence's day is
 * the day of the confirmed event whose words hold it (so "It says the oil drain plug was left loose after the oil change on
 * September 16" is the October 6 diagnosis, never September 16), else the day it writes, else the day of the sentence before it
 * (so a witness's "saw it happen" stays right after what they saw). Sentences sort by that day, then a charge, then what was
 * done (a quote, an estimate, a diagnosis, the work), then a payment, then the person's own order (the owner's round of
 * 25 Dec 2026, item 6(b): "'charged' before what was done"). Each paragraph's sentences sort; then the paragraphs, by their
 * first sentence.
 *
 * Then (item 6(c) and (d) of 25 Dec 2026): a paragraph that starts on the day the one before it ends joins it, so a day's
 * events are one paragraph and a witness's sentence sits right after what they saw, before the next thing that day (T5:
 * Natalie after the engine seized, before the tow); and a day a paragraph already wrote is not written again in it: a later
 * sentence's "On September 30, 2026, " or " on September 30, 2026" is taken out (withoutRepeatedDays). Nothing is added or
 * dropped; the only words taken out are a day already written in that paragraph.
 */
function inDateOrder(paragraphs: readonly string[], input: DraftInput): string[] {
  const own = storySentences(input.reasons).map((sentence) => sentence.trim()).filter(Boolean);
  if (!own.length || !paragraphs.length) return [...paragraphs];
  const basis = input.events.map((event) => ({ date: event.date, words: norm(event.basis) }));
  // The days of the confirmed events whose words hold each of the person's sentences (L-1's "I texted him on October 2,
  // October 8 and October 15." is held under all three).
  const heldDays = own.map((sentence) => basis.filter((event) => event.words.includes(norm(sentence))).map((event) => event.date).sort());
  let before = "";
  const ownDays = own.map((sentence, at) => {
    const held = heldDays[at][0];
    const written = daysWithYearsIn(sentence).full.sort()[0];
    // A confirmed event on a day the sentence itself writes, with or without its year, is the sentence's own day (the owner,
    // 28 Dec 2026, item 1): L-1's "He replied once, on October 8, saying ..." is October 8's (its event's day), never the
    // October 2 of the sentence before it.
    const writesHeld = heldDays[at].find((day) => writesDay(sentence, day));
    // A sentence that opens with It, They, He, She or This and writes no day of its own that a confirmed event holds it under
    // stays with the sentence before it (the owner's live tests of 27 Dec 2026, item 1): T5's "It says the oil drain plug was
    // left loose after the oil change on September 16, ..." is October 6's, whatever other day an event's words hold it under.
    if (opensWithPronoun(sentence) && !written && !writesHeld && before) return before;
    before = writesHeld ?? held ?? written ?? before;
    return before;
  });
  const keyOf = (sentence: string, previous: { day: string; at: number; phase: number }) => {
    const at = toldIndexOf(sentence, own);
    // A drafted sentence that writes one of the days its own sentence's confirmed events hold is that day's (the owner, 28 Dec
    // 2026, item 1): L-1's "On October 8, 2026, I texted ..." sorts under October 8, before the October 15 text, so the reply of
    // October 8 comes before it.
    const ownDay = at >= 0 ? (daysWithYearsIn(sentence).full.filter((day) => heldDays[at].includes(day)).sort()[0] ?? ownDays[at]) : "";
    const found = at >= 0 ? { day: ownDay, at } : { day: previous.day, at: previous.at };
    // A sentence opening "That day" (or "That night", "The same day", "Later that day") tells the moment of the sentence before
    // it, so it keeps that sentence's place, right after it, whatever it tells (M-1: "The move was on September 12, 2026. That
    // day they charged me $2,490.00 ...", never the charge before the move it follows).
    if (SAME_MOMENT.test(sentence) && previous.day && found.day === previous.day) return { ...found, at: previous.at, phase: previous.phase };
    // A term of the agreement the sentence before it told (the approved frame 1, "the agreement and its payment terms"): T3's
    // "The work was to be finished by May 29." stays with "the defendant and I signed a contract ...", never sorted to May 29.
    if (AGREED_TERM.test(sentence) && previous.day) return { day: previous.day, at: previous.at, phase: previous.phase };
    const phase = /\b(?:paid|pay|pays|paying|payment)\b/i.test(sentence) ? 2 : /\bcharg(?:e|ed|es|ing)\b/i.test(sentence) ? 0 : 1;
    return { ...found, phase };
  };
  type Keyed = { day: string; phase: number; at: number; index: number; sentence: string };
  const compare = (a: Omit<Keyed, "sentence">, b: Omit<Keyed, "sentence">) =>
    a.day.localeCompare(b.day) || a.phase - b.phase || a.at - b.at || a.index - b.index;
  let previous = { day: "", at: -1, phase: 1 };
  let seq = 0;
  const sorted = paragraphs.map((paragraph, index) => {
    const keyed: Keyed[] = storySentences(paragraph).map((sentence) => {
      const key = { ...keyOf(sentence, previous), index: seq++, sentence: sentence.trim() };
      previous = { day: key.day, at: key.at, phase: key.phase };
      return key;
    });
    const ordered = [...keyed].sort(compare);
    return { keys: ordered, first: { ...ordered[0], index }, moved: ordered.some((key, at) => key !== keyed[at]) };
  });
  // A sentence that writes a day of its own begins a paragraph of its own when a later paragraph starts between the day
  // before it and its own day (the owner's live tests of 27 Dec 2026, item 1): the live T5 draft held "On October 6, 2026,
  // TEST Barrhaven Honda gave me a written diagnosis ..." and the sentence after it in its September 16 paragraph, with the
  // paragraph of September 30 after it, so the diagnosis was told before the engine seized. Split there only: days nothing
  // else falls between stay together in the person's order (T5's demand letter of October 20 and the reply of October 26). Each part goes to its place in date
  // order, and a part starting on the day the one before it ends joins it (below). A paragraph whose sentences the date order
  // moved splits too, at each sentence writing a day of its own other than the one before it (the owner, 28 Dec 2026, item 1):
  // live S3's "That night there was a severe windstorm ... An arborist ... inspected the tree on June 2, 2026 ..." is June 2's
  // paragraph, then August 14's (the claim, then "That night"), never one paragraph of both.
  const laterStarts = sorted.map((_each, index) => sorted.slice(index + 1).map((later) => later.first.day).filter(Boolean));
  const split = sorted.flatMap(({ keys, first, moved }, index) => {
    const parts: Keyed[][] = [];
    for (const key of keys) {
      const last = parts.at(-1);
      const before = last?.at(-1);
      const between = laterStarts[index].some((day) => day > before?.day! && day < key.day);
      if (last && before && key.day && key.day > before.day && (between || moved) && courtDaysIn(key.sentence).length) parts.push([key]);
      else if (last) last.push(key);
      else parts.push([key]);
    }
    return parts.map((part, at) => ({ keys: part, first: { ...part[0], index: first.index + at / 100 } }));
  });
  // A paragraph that starts on the day the one before it ends joins it (item 6(c)), its sentences sorted again.
  const joined: Keyed[][] = [];
  for (const { keys } of [...split].sort((a, b) => compare(a.first, b.first))) {
    const last = joined.at(-1);
    if (last && keys[0].day && last[last.length - 1].day === keys[0].day) last.splice(0, last.length, ...[...last, ...keys].sort(compare));
    else joined.push([...keys]);
  }
  // A paragraph the date order moved sentences in (its sentences no longer in the order drafted) splits at each sentence that
  // writes a day of its own other than the day before it (the owner, 28 Dec 2026, item 1), so each day it now holds is a
  // paragraph: live S3's June 2 arborist, then August 14's claim and "That night ...".
  const days = joined.flatMap((keys) => {
    if (keys.every((key, at) => at === 0 || key.index > keys[at - 1].index)) return [keys];
    const parts: Keyed[][] = [];
    for (const key of keys) {
      const last = parts.at(-1);
      if (last && key.day !== last[last.length - 1].day && courtDaysIn(key.sentence).length) parts.push([key]);
      else if (last) last.push(key);
      else parts.push([key]);
    }
    return parts;
  });
  // Form 9A: the plaintiff's claim is a paragraph of its own, never with the person's own facts (site owner, 29 Dec 2026,
  // item 6, R44: "blended her claim with his facts").
  const isClaim = (sentence: string) => input.form === "9A" && Boolean(input.claimed) && (norm(sentence) === norm(input.claimed!.sentence) || (ATTRIBUTED.test(sentence) && centsIn(sentence).includes(Math.round(input.claimed!.amount * 100))));
  const apart = days.flatMap((keys) => {
    if (!keys.some((key) => isClaim(key.sentence))) return [keys];
    const parts: Keyed[][] = [];
    for (const key of keys) {
      if (isClaim(key.sentence)) parts.push([key], []);
      else if (parts.length) parts[parts.length - 1].push(key);
      else parts.push([key]);
    }
    return parts.filter((part) => part.length);
  });
  // A paragraph opening on the moment before it ("That night ...") has nothing before it to tell that moment: it writes its
  // day (reasonsSentence.ts withMomentDay; R44: "every fact keeps its date"). Its key's day is that moment's (keyOf).
  return apart.map((keys) => withoutRepeatedDays(keys.map((each, at) => (at === 0 && opensOnMoment(each.sentence) ? withMomentDay(each.sentence, each.day) : each.sentence))));
}


/** A sentence giving when something agreed was to be done ("The work was to be finished by May 29", "were supposed to be done by"). */
const AGREED_TERM = /\b(?:was|were|is|are)\s+(?:to\s+be|supposed\s+to\s+be|due\s+to\s+be)\s+(?:finished|done|completed|complete|delivered|paid|ready)\s+by\b/i;

/** Whether a sentence writes this day ("2026-10-08"): as "October 8, 2026", or as "October 8" with no year. */
function writesDay(sentence: string, day: string): boolean {
  const written = daysWithYearsIn(sentence);
  return written.full.includes(day) || written.noYear.includes(day.slice(5));
}

/** A text's words for matching it to the person's own sentence: no joining, frame or month word, each stemmed, and its amounts. */
function matchTokens(text: string): Set<string> {
  const out = new Set<string>();
  for (const word of wordsOf(text)) {
    const lower = word.toLowerCase().replace(/[’‘]/g, "'");
    if (JOINING_WORDS.has(lower) || FRAME_WORDS.has(lower) || MONTH_WORDS.has(lower) || lower.length < 3) continue;
    out.add(stem(word));
  }
  for (const value of centsIn(text)) out.add(`$${value}`);
  return out;
}

/** The days a text writes, "MM-DD", with or without their year. */
const writtenDays = (text: string): Set<string> => {
  const days = daysWithYearsIn(text);
  return new Set([...days.full.map((each) => each.slice(5)), ...days.noYear]);
};

/**
 * The index of the person's own sentence a drafted sentence tells (the most of its words shared, at least 30%), or -1. Of
 * two that share as many, the one writing a day the drafted sentence writes (29 Dec 2026, found proving item E: M-1's "The
 * move was on September 12, 2026." shares only "move" with its own sentence and with the August 20 estimate's "to move me
 * from ...", the first won, and the date order put the move between the estimate and "We both signed it."); else the first.
 */
function toldIndexOf(sentence: string, own: readonly string[]): number {
  const mine = matchTokens(sentence);
  const myDays = writtenDays(sentence);
  let at = -1;
  let best = 0;
  let bestDated = false;
  own.forEach((theirs, index) => {
    const words = matchTokens(theirs);
    let shared = 0;
    for (const token of mine) if (words.has(token)) shared += 1;
    const score = mine.size ? shared / mine.size : 0;
    const dated = myDays.size > 0 && [...writtenDays(theirs)].some((day) => myDays.has(day));
    if (score > best || (score === best && score > 0 && dated && !bestDated)) { best = score; at = index; bestDated = dated; }
  });
  return at >= 0 && best >= 0.3 ? at : -1;
}

/**
 * The person's own sentence (storySentences of their reasons) that a drafted sentence tells, or null: the one matcher the
 * date order (inDateOrder) and the forms' reading of who did it (claimReasons.ts) share.
 */
export function toldSentenceOf(sentence: string, reasons: string): string | null {
  const own = storySentences(reasons).map((each) => each.trim()).filter(Boolean);
  const at = toldIndexOf(sentence, own);
  return at >= 0 ? own[at] : null;
}

const escaped = (words: string): string => words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A sentence saying what someone else says or claims. */
const ATTRIBUTED = /\b(?:says?|said|saying|claims?|claimed|claiming|alleges?|alleged|alleging|suing|sued|asking|asks?|asked|wants?)\b/i;

/** A text's content words (longer than three letters, figures kept), lower case. */
export const contentWordsOf = (text: string): string[] => (text.toLowerCase().match(/[a-z0-9$][a-z0-9$,']*/g) ?? []).map((word) => word.replace(/,+$/, "")).filter((word) => word.length > 3);

/** Whether paragraphs already say the claim as the plaintiff's: a sentence with the amount claimed and "says", "claims", "is suing me" .... */
export function claimReported(paragraphs: readonly string[], amount: number): boolean {
  const cents = Math.round(amount * 100);
  return paragraphs.some((paragraph) => storySentences(paragraph).some((sentence) => ATTRIBUTED.test(sentence) && centsIn(sentence).includes(cents)));
}

/** A paragraph without its sentences that restate the plaintiff's words (`said`) as the person's own (a drafted 9A). */
export function withoutRestated(paragraph: string, said: string): string {
  const theirs = new Set(contentWordsOf(said));
  if (theirs.size < 3) return paragraph;
  return storySentences(paragraph).filter((sentence) => {
    if (ATTRIBUTED.test(sentence)) return true;
    const own = contentWordsOf(sentence);
    return !own.length || own.filter((word) => theirs.has(word)).length / own.length < 0.8;
  }).join(" ");
}

/**
 * A paragraph's sentences, joined, each day written once (item 6(d) of 25 Dec 2026: "don't repeat the same date in two
 * sentences of one paragraph"): a later sentence that opens "On {a day already written}, " loses those words (its next word
 * takes the capital), and one that says " on {a day already written}" loses those. Any other day stays.
 */
export function withoutRepeatedDays(sentences: readonly string[]): string {
  const said = new Set<string>();
  return sentences.map((sentence) => {
    let out = sentence;
    for (const day of new Set(courtDaysIn(sentence))) {
      if (!said.has(day)) continue;
      out = withoutOpeningDay(out, day) ?? out.replace(new RegExp(` on ${escaped(day)}(?!\\d)`), "");
    }
    for (const day of courtDaysIn(sentence)) said.add(day);
    return out;
  }).join(" ");
}

/** The one checker of what the AI drafted (see the header). */
export function checkedReasonsDraft(raw: unknown, input: DraftInput): CheckedDraft {
  const answer = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const record = supplied(input);
  const dropped: CheckedDraft["dropped"] = [];
  const paragraphs: string[] = [];
  for (const entry of Array.isArray(answer.paragraphs) ? answer.paragraphs.slice(0, MAX_PARAGRAPHS) : []) {
    const words = text(typeof entry === "string" ? entry : (entry as Record<string, unknown> | null)?.text);
    const kept: string[] = [];
    for (const sentence of storySentences(words)) {
      const dated = withEventYears(sentence.trim(), record.eventDays, { allowed: record.fullDays, writtenNoYear: record.noYear });
      const why = dated.length > MAX_SENTENCE ? "too long" : sentenceProblem(dated, record);
      if (why) dropped.push({ sentence, why });
      else kept.push(/[.!?]["'”’)]*$/.test(dated) ? dated : `${dated}.`);
    }
    if (kept.length) paragraphs.push(kept.join(" "));
  }
  // Form 9A: the plaintiff's claim as theirs, in date order with the rest, unless the draft already says it as theirs; a drafted
  // sentence restating the plaintiff's words as the person's own then goes (as claimReasons.ts defenceParagraphsOf does for a
  // draft made before 28 Dec 2026).
  const claimed = input.form === "9A" && paragraphs.length && input.claimed && !claimReported(paragraphs, input.claimed.amount) ? input.claimed : null;
  if (claimed) paragraphs.splice(0, paragraphs.length, claimed.sentence, ...paragraphs.map((paragraph) => withoutRestated(paragraph, claimed.said)).filter(Boolean));
  const calculation = checkedCalculation(answer.calculation, input, record);
  const need = mustKeep(input);
  const lost = (kept: readonly string[]) => {
    const all = [...kept, ...calculation.map((line) => `${line.label} $${line.amount}`)].join(" ");
    const keptDays = new Set([...daysWithYearsIn(all).full.map((day) => day.slice(5)), ...daysWithYearsIn(all).noYear]);
    const keptCents = new Set([...centsIn(all), ...calculation.map((line) => Math.round(line.amount * 100)), ...(input.amount === null ? [] : [Math.round(input.amount * 100)])]);
    return { days: need.days.filter((day) => !keptDays.has(day)), cents: need.cents.filter((value) => !keptCents.has(value)) };
  };
  // Nothing lost (the site owner, 29 Dec 2026, item E, option A): a day or an amount the dropped sentences took with them
  // comes back in the person's own sentence that writes it, cleaned as the reasons are, in date order (inDateOrder).
  if (paragraphs.length) paragraphs.push(...restoredSentences(input, record, lost(paragraphs)));
  const left = lost(paragraphs);
  const missing = [...left.days, ...left.cents.map((value) => `$${(value / 100).toFixed(2)}`)];
  return { draft: paragraphs.length && !missing.length ? { paragraphs: inDateOrder(paragraphs, input), calculation } : null, dropped, missing };
}

/**
 * THE PERSON'S OWN SENTENCE PUT BACK FOR WHAT A DROPPED SENTENCE TOOK WITH IT (the site owner, 29 Dec 2026, item E, option A:
 * "The restored sentence goes through the same cleaning as the reasons ... placed in date order. Then the draft is
 * offered"). Until then a draft lost a day or an amount whenever the model worded the sentence carrying it with a word the
 * person never wrote (live M-1, 29 Dec 2026: "I discovered my 55-inch TV screen cracked" for their "I unpacked and found
 * ...", and "I said no" for "I emailed back to say no"), and the whole draft was refused, every time.
 *
 * For each day ("MM-DD") or amount (cents) lost, in the person's order: the first of their sentences that writes it, never a
 * court step or a filing line, cleaned (reasonsSentence.ts reasonsSentenceOf: no address block, phone, email or postal code;
 * the court's way of writing a day; a capital and a full stop), its day given its year as the AI's sentences are
 * (withEventYears), and checked like every drafted sentence (sentenceProblem: a word of law in it, and it stays out). Each one
 * is a paragraph of its own (one opening with It, They, He, She or This joins the one before it, when that one came back
 * too); the date order puts it with its day. On Form 7A the person's sentence asking for the amount is
 * never put back: the amount paragraph prints it, or the calculation lines its figures (claimReasons.ts claimParagraphsOf).
 */
function restoredSentences(input: DraftInput, record: Supplied, lost: { days: string[]; cents: number[] }): string[] {
  const days = new Set(lost.days);
  const cents = new Set(lost.cents);
  const out: string[] = [];
  let lastAt = -2;
  for (const [at, own] of storySentences(input.reasons).entries()) {
    if (!days.size && !cents.size) break;
    if (isCourtStep(own) || (input.form === "7A" && asksForTheAmount(own, input.amount))) continue;
    const cleaned = withEventYears(reasonsSentenceOf(own), record.eventDays, { allowed: record.fullDays, writtenNoYear: record.noYear });
    const written = daysWithYearsIn(cleaned);
    const itsDays = [...written.full.map((day) => day.slice(5)), ...written.noYear];
    const itsCents = centsIn(cleaned);
    if (!itsDays.some((day) => days.has(day)) && !itsCents.some((value) => cents.has(value))) continue;
    if (cleaned.length > MAX_SENTENCE || sentenceProblem(cleaned, record)) continue;
    // A sentence opening with It, They, He, She or This stays with the one before it, when that one came back too (as the
    // code's reasons keep it: claimReasons.ts ownParagraphsOf): M-1's "It was delivered on November 4, 2026."
    if (opensWithPronoun(own) && lastAt === at - 1 && out.length) out[out.length - 1] = `${out[out.length - 1]} ${cleaned}`;
    else out.push(cleaned);
    lastAt = at;
    itsDays.forEach((day) => days.delete(day));
    itsCents.forEach((value) => cents.delete(value));
  }
  return out;
}

/** A draft as held in the case file, if it is well formed; else null. */
export function readReasonsDraft(value: unknown): ReasonsDraft | null {
  const held = (value && typeof value === "object" && !Array.isArray(value) ? value : null) as Record<string, unknown> | null;
  if (!held || (held.form !== "7A" && held.form !== "9A") || typeof held.reasonsKey !== "string" || !Array.isArray(held.paragraphs)) return null;
  const paragraphs = held.paragraphs.filter((each): each is string => typeof each === "string" && each.trim().length > 0).slice(0, MAX_PARAGRAPHS);
  if (!paragraphs.length) return null;
  const calculation = (Array.isArray(held.calculation) ? held.calculation : []).flatMap((each): CalculationLine[] => {
    const line = (each && typeof each === "object" ? each : {}) as Record<string, unknown>;
    return typeof line.label === "string" && typeof line.amount === "number" && Number.isFinite(line.amount) ? [{ label: line.label, amount: line.amount, less: line.less === true }] : [];
  });
  const amount = typeof held.amount === "number" && Number.isFinite(held.amount) ? held.amount : null;
  const inputKey = typeof held.inputKey === "string" && held.inputKey.length <= 80 ? held.inputKey : undefined;
  return { form: held.form, reasonsKey: held.reasonsKey, amount, paragraphs, calculation, documents: typeof held.documents === "string" ? held.documents : "", draftedAt: typeof held.draftedAt === "string" ? held.draftedAt : "", ...(inputKey ? { inputKey } : {}) };
}

/** The key of the person's reasons a draft is held for. */
export const reasonsKeyOf = (reasons: string): string => storyKeyOf(reasons);

/** The draft the case holds for this form, only while the reasons and the amount are the ones it was drafted for. */
export function heldReasonsDraft(value: unknown, form: ReasonsForm, reasons: string, amount: number | null): ReasonsDraft | null {
  const draft = readReasonsDraft(value);
  if (!draft || draft.form !== form || draft.reasonsKey !== reasonsKeyOf(reasons)) return null;
  const cents = (each: number | null) => (each === null ? null : Math.round(each * 100));
  return cents(draft.amount) === cents(amount) ? draft : null;
}

/**
 * THE KEY OF WHAT A DRAFT IS MADE FROM (the owner's decision 2 on #946, 25 Dec 2026: "make the draft ONCE per confirmed
 * record, save it with the case, and reuse it until a confirmed fact changes"): everything the AI is given, the form, the
 * person's reasons, the amount (in cents) and the confirmed events (each day, title and basis, in order). Any of them
 * changed, another key, so a new draft. The documents paragraph is code's and is built afresh each time, so it is not keyed.
 */
export function draftInputKeyOf(input: DraftInput): string {
  const cents = input.amount === null ? "none" : String(Math.round(input.amount * 100));
  const events = input.events.map((event) => [event.date, event.title.trim(), event.basis.trim()].join("|")).join("\n");
  return `${input.form}:2:${cents}:${storyKeyOf(input.reasons)}:${storyKeyOf(events)}:${input.events.length}`;
}

/** The draft saved with the case as offered, only when it was made from this same input (its form and key); null otherwise. */
export function offeredDraftFor(value: unknown, input: DraftInput): ReasonsDraft | null {
  const draft = readReasonsDraft(value);
  return draft && draft.form === input.form && draft.inputKey && draft.inputKey === draftInputKeyOf(input) ? draft : null;
}

/**
 * The intake's `flow` section with the draft offered to the person saved (`reasonsDraftOffered`), as saved JSON (POST
 * /api/cases/facts): the one writer. Offered, not chosen: the form keeps the person's own reasons until they choose it
 * ("Use these reasons" saves it as `reasonsDraft`, flowWithReasonsDraft). A draft with no key is not saved.
 */
export function flowWithOfferedDraft(flow: unknown, draft: ReasonsDraft): Record<string, unknown> {
  const section = flow && typeof flow === "object" && !Array.isArray(flow) ? { ...(flow as Record<string, unknown>) } : {};
  if (draft.inputKey) section.reasonsDraftOffered = JSON.parse(JSON.stringify(draft)) as unknown;
  return section;
}

/** The intake's `flow` section with the person's chosen draft (or none, null), as saved JSON (POST /api/cases/facts). */
export function flowWithReasonsDraft(flow: unknown, draft: ReasonsDraft | null): Record<string, unknown> {
  const section = flow && typeof flow === "object" && !Array.isArray(flow) ? { ...(flow as Record<string, unknown>) } : {};
  if (draft) section.reasonsDraft = JSON.parse(JSON.stringify(draft)) as unknown;
  else delete section.reasonsDraft;
  return section;
}
