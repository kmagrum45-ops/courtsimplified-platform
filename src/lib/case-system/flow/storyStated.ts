/**
 * THE STORY'S FACTS, INTO THE RECORD AS "STATED IN THE STORY" (site owner, 26 Nov 2026, Small Claims rebuild, step 2).
 *
 * Jason's live test: "Here is what we understood" showed $10,000, the date and the kind, and every later screen asked them
 * again, because nothing the reading found was in the record. Here the story's facts become record slots in the state the
 * record already has for a story value not yet confirmed (caseFile.ts: source "story", confirmed false; factStatus.ts
 * reads it as "offer"). The Understood step offers each once (Yes / No, that's not right / I'm not sure); after that the
 * slot is the person's answer, "not sure", or said not right, and no screen asks it again (missingFacts.ts).
 *
 *   readers       the one story reader (intakeReview.ts statedInStory), for everyone. Signed in, it also reads the AI
 *                 reading's own facts (the amount the reading wrote, checked against the story's words by the reader);
 *                 a guest's reading is never used (guests get no AI, and no name is sent: privacy/nameLabels.ts).
 *   kind          never offered here (site owner, 29 Nov 2026, finding E): the Understood step shows "Kind of claim" with
 *                 the kind the person picked or "not chosen yet" (flow/understoodLines.ts); it is asked on
 *                 the Questions page (owner's change B, 26 Nov 2026).
 *   never         a slot the person already answered, said "not sure" to, removed, or said "not right" to is left alone.
 *
 * Used only by the new Small Claims flow (behind SC_FLOW_V2): the old screens read the record as before.
 * Pure: no React, no network, no AI call. States no law.
 */
import { otherPartiesRead, ownPartiesRead } from "../caseFile/otherPartiesRead";
import { withObligationDates } from "../caseFile/obligationDates";
import { withCourtOfficeNamed } from "../caseFile/courtCity";
import { withClaimNumberNamed } from "../caseFile/claimNumber";
import { amountNumber } from "../format/dollarFigures";
import { formatAmount, parseRecordedAmount } from "../format/recordedAmount";
import { describedAsYours } from "../caseFile/otherParty";
import { claimsOfStory } from "../caseFile/amounts";
import type { CaseFile, Slot, SlotFact } from "../caseFile/caseFile";
import { slotStatus } from "../caseFile/factStatus";
import { offeredOtherParty, readingFactsOf, type ReadingFact } from "../caseFile/storyOffers";
import { quotesOf, statedInStory } from "../intakeReview";
import { CLAIM_TYPES, type ClaimType } from "../intake/claimTypes";
import { kindsOfClaim } from "../intake/claimKind";
import { endsWithCompanyAbbreviation, sentences } from "../sentences";
import { PARTY_READ_FACTS } from "../caseFile/partyReadFacts";
import { EVIDENCE_JOIN, PARTY_IS_MINOR_OFFER, checkedPeople, checkedStated, heldValueOf, namedAsBusiness, readFactIds, statesAnOutcome, type StatedEntry } from "../caseFile/readingStated";
import { isAdviceId } from "../results/lawAdvice";
import { onlyAPerson, personNotAPaper } from "../results/evidenceCovers";
import { contextOfFile, factApplies, wantsFactOf } from "../caseFile/factRegistry";
import { checkedEvents, withStoryDates } from "../caseFile/storyEvents";
import { earlierClaimEvent, limitationEventOf, heldWordsOfEvent } from "../caseFile/limitationStart";

/** The facts the Understood step can hold from the story, in the order it shows them. */
// "defenceFiled" (site owner, 1 Dec 2026, finding 4): a story that says no defence was filed, or the other side was noted in
// default, is never asked whether a defence was filed.
// "conferenceDate" (round of 10 Dec 2026, Part 2.1; T2's "settlement conference for February 9 2027 at 1:30" was asked
// again on page 1): read by the checked reading only (READING_ONLY_FACTS; owner: Part 2 facts come from the reading, no new
// story patterns), held with its time (readingStated.ts heldValueOf), and from the story until the person confirms it.
export const STATED_FACTS = ["claimKind", "amount", "whenHappened", "wants", "otherParty", "agreementTerms", "evidence", "defenceFiled", "claimAgainstYouServedDate", "conferenceDate"] as const satisfies readonly SlotFact[];
/** Facts with no slot of their own the Understood step also offers from the story (the kitchen story's deposit and demand
 * letter, 26 Nov 2026), held as the person's answer under the fact's own id (caseFile.ts file.answers). */
// "responseFacts" (3 Dec 2026, story 17): the person being sued's own side ("the money was a gift for my birthday") was
// filed under "What was agreed" and the question asked cold; offered from the story for the person being sued only.
// "contractPrice", "amountPaid" (B0, site owner's answer 4, 8 Dec 2026): the agreed price and the money paid as figures,
// each with its quote (story b0: contract $6,000, deposit $2,000 paid); held as "$6,000" (withStoryStated).
// "defenceFiledDate" (round of 10 Dec 2026, Part 2.1; T2 "I filed my defence on December 2." was asked again): held under its
// date question (sc-date-defence-filed), so page 1 does not ask it; from the story until confirmed, it counts no deadline.
// "interestFrom", "interestUnder" (site owner, 21 Dec 2026, Form 7A's interest boxes: "Yes, fill from the story"): the day
// the interest claimed runs from, as the story writes it, and the law it is claimed under, only the Courts of Justice Act.
// "interestRate" and "an agreement" as what it is claimed under (site owner, 22 Dec 2026, decision 1; F-1's 5% from the note).
// Held from the story until "Yes, this is right"; Forms 7A and 10A read them only then (mapHelpers.ts interestBoxes).
export const STATED_EXTRAS = ["paymentHistory", "settlementEfforts", "completionDate", "responseFacts", "claimAgainst", "contractPrice", "amountPaid", "defenceFiledDate", "interestFrom", "interestUnder", "interestRate"] as const;
/** The stated extras that are days: a day is not a sentence, so it never shares or loses one (sentenceHeldElsewhere). */
const DAY_EXTRAS: ReadonlySet<string> = new Set(["defenceFiledDate", "interestFrom"]);
/** The stated extras that are figures, held as money ("$6,000"), never as the words the reading wrote ("6000"). */
const FIGURE_EXTRAS: ReadonlySet<string> = new Set(["contractPrice", "amountPaid"]);
/** The id an extra's answer is kept under: its question's when a question asks it, else the fact's own. */
export const extraAnswerId = (fact: (typeof STATED_EXTRAS)[number]) => (fact === "completionDate" ? "sc-contractor-completion-date" : fact === "responseFacts" ? "sc-defendant-response-facts" : fact === "defenceFiledDate" ? "sc-date-defence-filed" : fact);
export const extraAnswerOf = (record: Pick<CaseFile, "answers">, fact: (typeof STATED_EXTRAS)[number]) => record.answers?.[extraAnswerId(fact)]?.trim() ?? "";
/**
 * The facts only the checked reading may fill, never the pattern reader (measured on all 25 acceptance stories, 3 Dec
 * 2026): it filed a loan as what was paid (stories 2, 8b, 23) and an invoice as what was paid (15), wrong in 4 of the 11
 * stories it read it in; the other side's demand letter as the person's own effort to settle (20, 1 of 2); named the other
 * side "Your friend" or "Your ex". Its own-claim values are offered only to a person being sued who said Yes. It read the amount, the
 * dates, what the person wants, their evidence, a defence not filed, telling a contractor first (asked only for a
 * contractor's case) and what was agreed (6 of 7) right, so those stay with it where the checked reading gives nothing.
 * The defence's day and the conference's day (round of 10 Dec 2026, Part 2.1) are the reading's only too: the site owner's
 * design for Part 2 is the reading checked by code, never a new story pattern.
 */
export const READING_ONLY_FACTS: ReadonlySet<string> = new Set(["otherParty", "paymentHistory", "settlementEfforts", "responseFacts", "contractPrice", "amountPaid", "otherPartyDescribed", "otherPartyStreet", "otherPartyCity", "whereHappened", "defenceFiledDate", "interestFrom", "interestUnder", "interestRate", "conferenceDate", "ownClaimParty", ...PARTY_READ_FACTS]);

/** A sentence in which the person says what they want ("I want the claim dismissed.", "We would like ..."), first person. */
const STATES_A_WISH = /\b(?:i|we)(?:\s+(?:just|only|really|also))?\s+(?:want|would like|'d like|wish|ask|am asking|are asking|seek|am seeking|are seeking|hope)\b/i;

/**
 * WHAT THE STORY STATES, THE ONE READING FOR EVERY PAGE (3 Dec 2026), read from the case record: the checked AI reading's
 * facts (record.readStated, each kept by readingStated.ts checkedStated), then the one story reader (intakeReview.ts
 * statedInStory) for the facts it reads right. Page 1 (missingFacts.ts), page 2 and the case page (withStoryStated) all
 * read through this, so a fact never comes from one reader on one page and another on the next. It takes the record, not
 * loose words: it is the merge of the record's two readings, not a second story reader (test:one-decider).
 */
export function storyReadOf(record: CaseFile | null | undefined): Record<string, { value: string | string[]; quote: string } | undefined> {
  const story = (record?.storyText || record?.savedStory || "").trim();
  if (!story) return {};
  // The reading first, the rules reader second (site owner, 8 Dec 2026, answer 1): the reading's value wins wherever it kept
  // one; the rules reader fills only what the reading did not keep, never replacing it. Removed here (site owner, 9 Dec
  // 2026: code checks the reading, never replaces it): the regex that replaced the reading's amount with another figure
  // (audit of 9 Dec 2026, storyStated.ts:82-86).
  // The court office the story names is read by code from the official list (build spec s. 3: court office names are read
  // by code first; caseFile/courtCity.ts withCourtOfficeNamed): "I want to file at the Small Claims Court in Kingston" is the office page 1
  // asked for again (T4, T5, F-1, S1, S2, S4). Part of the rules layer, so a court office the reading kept wins over it.
  // The claim number the story writes, the same way (caseFile/claimNumber.ts withClaimNumberNamed; S3).
  const patterns = withClaimNumberNamed(withCourtOfficeNamed(Object.fromEntries(Object.entries(quotesOf(statedInStory(story, [], "small-claims"))).filter(([fact]) => !READING_ONLY_FACTS.has(fact))), story), story);
  const merged = { ...patterns, ...(record?.readStated ?? {}) } as Record<string, { value: string | string[]; quote: string } | undefined>;
  // A check on the reading, not a replacement: when the story states the person's own claim AND a claim against them, a
  // reading amount equal to the claim against them is rejected (story 26: the reading said $1,800, the claim against
  // them), and the person's own claim from the story fills the gap, rules second (caseFile/amounts.ts claimsOfStory).
  const claims = claimsOfStory(story);
  const amount = merged.amount;
  if (claims.own && claims.against && amount && typeof amount.value === "string" && (amountNumber(amount.value) ?? Number.NaN) === (amountNumber(claims.against.value) ?? Number.NaN)) merged.amount = { value: claims.own.value, quote: claims.own.quote };
  // The claim against the person, beside their own claim: offered once as a story fact (caseFile/amounts.ts), never asked.
  if (claims.own && claims.against) merged.claimAgainst = { value: claims.against.value, quote: claims.against.quote };
  // What the person being sued says they want is their outcome (factRegistry.ts wantsFactOf), the answer to page 1's
  // question "What do you want to happen with the claim against you?" (site owner, 20 Dec 2026, A5: it "comes only from
  // their answer"), filled from their own words like every page-1 answer the story gives (pageOneReading.ts; build spec
  // s. 3, S3: "I want the claim dismissed."). Never the sentence that states the claim against them, nor its figure, and
  // only a sentence in which they say what they want (STATES_A_WISH): paid run 51358604576, T2 desktop, the reading kept
  // "I think if anyone owes her it's Stoneline, not me." as wants, page 1 never asked, and the Your story draft printed it
  // under "What you want".
  const wanted = merged.wants;
  if (record && wantsFactOf(contextOfFile(record)) === "outcome" && !merged.outcome && wanted && words(wanted.value)
    && STATES_A_WISH.test(wanted.quote)
    // Only a sentence naming an outcome (the claim dismissed, to pay less, time to pay), never a denial (statesAnOutcome; site
    // owner, 24 Dec 2026).
    && statesAnOutcome(wanted.quote)
    && !claimSentenceOf(story, wanted.quote, [merged.amount?.quote, claims.against?.quote])
    && !namesClaimFigure(words(wanted.value), [merged.amount?.value, claims.against?.value])) merged.outcome = wanted;
  // A name with a business ending is a company by its own name, with the name's quote, when the reading left the kind
  // open (site owner, 9 Dec 2026, item 3: story 1's "TEST Fakebuild Contracting Inc." in all three readings).
  const named = merged.otherParty;
  if (!merged.otherPartyKind && named && typeof named.value === "string" && namedAsBusiness(named.value)) merged.otherPartyKind = { value: "company", quote: named.quote };
  return merged;
}
export type StatedFact = (typeof STATED_FACTS)[number] | (typeof STATED_EXTRAS)[number];

/** The key the Understood step keeps a person's "No, that's not right" or "I'm not sure" under (caseFile/offerChoice.ts). */
export const understoodOfferKey = (fact: StatedFact) => `understood:${fact}`;

/** What the home page's AI reading gave (signed in only): its facts and its matters' titles. */
export type FlowReading = { facts: readonly ReadingFact[]; matterTitles: readonly string[]; /** The Small Claims kinds the reading named as fitting (H). */ kinds?: readonly string[]; /** The facts it stated, as it wrote them (checked here before use). */ stated?: readonly unknown[]; /** The fact ids it said are missing or unclear. */ missing?: readonly unknown[]; /** The dated events it gave, as it wrote them (checked here before use: storyEvents.ts). */ events?: readonly unknown[]; /** The people it named who are not parties, as it wrote them (checked here before use: readingStated.ts checkedPeople). */ people?: readonly unknown[]; /** The law-list ids it picked (lawAdvice.ts). */ advice?: readonly string[] };

/** The Small Claims kinds of claim (the kinds a person may hold: claimKind.ts kindsOfClaim). */
export function smallClaimsKinds(): ClaimType[] {
  return kindsOfClaim(CLAIM_TYPES.filter((type) => type.courtArea === "small-claims"));
}

/**
 * The kinds the Questions page offers (site owner, 30 Nov 2026, H): the kinds the reading named as fitting the story,
 * best first, when it named any; every kind when it named none, or when the person pressed "Show all kinds". Only kinds
 * the list holds. The person picks (s. 4).
 */
export function kindChoices(record: CaseFile | null | undefined, showAll: boolean): ClaimType[] {
  const all = smallClaimsKinds();
  if (showAll) return all;
  const fit = (record?.kindsThatFit ?? []).flatMap((id) => all.filter((kind) => kind.id === id));
  return fit.length ? fit : all;
}

/** A slot the story may fill: nothing the person said is there (no answer, no "not sure", not removed, not "not right"). */
function open(slot: Slot | undefined): boolean {
  return !slot || (slotStatus(slot) === "ask" && !slot.declined && slot.state === "not-asked");
}

const words = (value: string | string[]) => (Array.isArray(value) ? value.join(", ") : value).trim();
/** The story's sentence holding the most dollar amounts: where a total made of parts is written ("$5,000 ..., $450 ... and $18.45"). */
function sentenceOfAmounts(story: string): string {
  const count = (sentence: string) => (sentence.match(/\$\s?\d/g) ?? []).length;
  return sentences(story).map((item) => item.trim()).filter((item) => count(item) > 0).sort((a, b) => count(b) - count(a))[0] ?? "";
}


/**
 * The story's own words for a value: the reader's quote when the story holds it; else (a date the story writes its own way,
 * "sept 14 2025", read as 2025-09-14) the story's sentence that holds the value's year; an amount, the sentence that holds
 * its figure. Never a sentence that does not hold the value: a signed-in reading's amount carries the reading's own label
 * ("Amount claimed: $12,500") and was shown as quoted from the story's first sentence (28 Nov 2026). "" when none does.
 */
/** The pieces of evidence in the order the story names them (by where each one's sentence is), the reading's order kept for
 *  pieces in one sentence (fix list of 22 Dec 2026, item 6c). */
function evidenceInStoryOrder(pieces: readonly StatedEntry[], story: string): StatedEntry[] {
  const plain = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
  const whole = plain(story);
  return pieces.map((entry, index) => ({ entry, index, at: whole.indexOf(plain(entry.quote)) })).sort((a, b) => a.at - b.at || a.index - b.index).map(({ entry }) => entry);
}

function storyWords(story: string, quote: string, value: string): string {
  if (quote && story.includes(quote)) return quote;
  // The story's words with its line breaks read as spaces: a quote over two paragraphs is still the story's (F-1's settlement
  // quote runs from one line to the next, and the year rule below put the March 2 sentence in its place: test:story-proof).
  // And a quote of whole story sentences from several places (a words fact's figures and days, readingStated.ts
  // quoteHoldingValues; every piece of evidence): the story's words, each sentence in it.
  const spaced = (text: string) => text.replace(/\s+/g, " ").trim();
  const flat = spaced(story);
  if (quote.trim() && flat.includes(spaced(quote))) return quote;
  const parts = sentences(quote).map(spaced).filter(Boolean);
  if (parts.length > 1 && parts.every((part) => flat.includes(part))) return quote;
  const year = /(?:^|\D)(\d{4})(?:\D|$)/.exec(value)?.[1];
  const all = sentences(story).map((item) => item.trim()).filter(Boolean);
  if (year) { const held = all.find((sentence) => sentence.includes(year)); if (held) return held; }
  const figure = /^\$?\s?([\d,]+)(?:\.00)?$/.exec(value.trim())?.[1]?.replace(/,/g, "");
  if (figure) return all.find((sentence) => (sentence.match(/\d[\d,]*/g) ?? []).some((number) => number.replace(/,/g, "") === figure)) ?? "";
  return all.find((sentence) => sentence.toLowerCase().includes(value.trim().toLowerCase())) ?? (year ? all[0] ?? story : "");
}


/**
 * ONE SENTENCE, ONE STORY FACT (site owner, 8 Dec 2026, decision 3; places list fix-story-sentence-once.md). The story's facts
 * with no slot (STATED_EXTRAS) whose words are held, whole, in another such fact's words: the reading read one sentence into
 * two facts (story 12, every run since 3 Dec: "What was paid: I already paid her $600 in June" and "The facts you disagree
 * with: I already paid her $600 in June, and the fridge I bought for us cost $900"). The fact holding the larger part keeps the
 * sentence, so none of the person's words are lost; with the same words, the first in STATED_EXTRAS' order keeps it. Only
 * facts that apply to this person count (a fact never offered takes nothing away). Returns the facts NOT to offer.
 */
/** Whether some words name one of the claim's figures ("to be paid $1,800" names the $1,800 claimed against the person). */
function namesClaimFigure(text: string, claimValues: (string | string[] | undefined)[]): boolean {
  const figures = claimValues.map((value) => amountNumber(Array.isArray(value) ? value.join(" ") : value ?? "")).filter((each): each is number => typeof each === "number" && each > 0);
  const named = [...text.matchAll(/\$?\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g)].map((found) => amountNumber(found[1])).filter((each): each is number => typeof each === "number");
  return figures.some((figure) => named.includes(figure));
}

/** Whether a quote is in the same story sentence as any of the claim's quotes (the amount claimed against the person). */
function claimSentenceOf(story: string, quote: string, claimQuotes: (string | undefined)[]): boolean {
  const plain = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
  const sentenceOf = (text: string) => sentences(story).map(plain).find((sentence) => sentence.includes(plain(text).slice(0, 40)));
  const own = sentenceOf(quote);
  return Boolean(own) && claimQuotes.some((claim) => Boolean(claim) && sentenceOf(claim!) === own);
}

export function sentenceHeldElsewhere(read: Partial<Record<string, { value: string | string[]; quote: string }>>, context: ReturnType<typeof contextOfFile>): Set<string> {
  const normal = (value: string) => value.toLowerCase().replace(/[‘’]/g, "'").replace(/[.,;:!?\s]+/g, " ").trim();
  // A figure is not a sentence ("Amount paid: $2,000"): it never shares or loses a sentence (everywhere review of #713:
  // "2000" was dropped as held in "she gave me 2000 ...", and "500" would match any sentence with "1500" in it).
  // Nor is a law's name ("Courts of Justice Act", the interest claimed under it, 21 Dec 2026): it never shares or loses one.
  const candidates = STATED_EXTRAS.flatMap((fact) => { const found = read[fact]; const said = found && !FIGURE_EXTRAS.has(fact) && !DAY_EXTRAS.has(fact) && fact !== "interestUnder" && fact !== "interestRate" ? normal(words(found.value)) : ""; return said && factApplies(fact, context) ? [{ fact, said }] : []; });
  const dropped = new Set<string>();
  for (const [index, one] of candidates.entries()) {
    for (const [other, two] of candidates.entries()) {
      if (one === two || dropped.has(two.fact) || !two.said.includes(one.said)) continue;
      // Larger words keep the sentence; the same words, the first in order keeps it.
      if (two.said.length > one.said.length || other < index) { dropped.add(one.fact); break; }
    }
  }
  return dropped;
}

/**
 * The record with the story's facts added as stated in the story (offers), where the record holds nothing from the person.
 * `signedIn`: whether the AI reading may be used (never for a guest).
 */
export function withStoryStated(record: CaseFile, input: { story: string; reading?: FlowReading | null; signedIn: boolean; choices?: Readonly<Record<string, string>> }): CaseFile {
  const story = input.story.trim();
  if (!story) return record;
  const reading = input.signedIn ? input.reading ?? null : null;
  const next: CaseFile = { ...record };
  // "No, that's not right" on the Understood step: the story's value is never offered again; the Questions page asks it.
  const saidNo = new Set(STATED_FACTS.filter((fact) => input.choices?.[understoodOfferKey(fact)] === "no"));
  for (const fact of saidNo) if (open(record[fact])) next[fact] = { ...(record[fact] ?? { state: "not-asked", confirmed: false }), declined: true };
  // The facts the AI reading stated, kept only when checkedStated finds the quote in the story and the value in the quote
  // (design step 5): they win over the rules reader's; the rules reader reads the rest.
  // "No, that's not right" or "I'm not sure" on the story's "under 18" (the Parties step's offer; site owner, 15 Dec 2026):
  // the story's words are not kept, so the child items and the parent's name are not shown on any page. (This function is
  // the only one that sets the reading's kept facts, so leaving it out here leaves it out everywhere.)
  const minorChoice = input.choices?.[PARTY_IS_MINOR_OFFER];
  const minorSetAside = minorChoice === "no" || minorChoice === "unsure";
  const checked = (reading?.stated?.length ? checkedStated(reading.stated, story).kept : []).filter((entry) => !(minorSetAside && entry.fact === "partyIsMinor"));
  // Each fact the reading kept, in its own words with its quote as the source (heldValueOf).
  // The pieces of evidence, one entry each (fix list of 22 Dec 2026, item 6c), are held as the one "Evidence you have" value,
  // in the story's order, with the first piece's quote as its source: one fact, stored once.
  const pieces = evidenceInStoryOrder(checked.filter((entry) => entry.fact === "evidence"), story);
  // One value for each fact: the first the reading kept. The other side's facts may come once for each party
  // (readingStated.ts EACH_OTHER_PARTY_FACTS): the first party's are held here, and every party's below (readOthers).
  const firstOfFact = checked.filter((entry, at) => entry.fact !== "evidence" && checked.findIndex((other) => other.fact === entry.fact) === at);
  const kept = Object.fromEntries(firstOfFact.map((entry) => [entry.fact, { value: heldValueOf(entry, story), quote: entry.quote }]));
  // Every other party the reading named, each with their own details (caseFile/otherPartiesRead.ts; build spec s. 3, F-1's
  // two defendants): offered on the Parties step and page 2, one party each (otherPartySuggestion.ts readPartyDetails).
  const others = otherPartiesRead(checked);
  if (others.length) next.readOthers = others;
  else delete next.readOthers;
  // Every party on the person's own side, each with their own details (S1's two plaintiffs): the first is the person.
  const yours = ownPartiesRead(checked);
  if (yours.length) next.readYours = yours;
  else delete next.readYours;
  // The witnesses, experts and contact people the story names (T4 round, item 1b), each checked (checkedPeople).
  const partyNames = [kept.yourName?.value, kept.yourOtherName?.value, kept.otherParty?.value, kept.otherPartyBusinessName?.value, ...others.map((party) => party.name), ...yours.map((party) => party.name)].filter((name): name is string => typeof name === "string" && Boolean(name.trim()));
  const named = checkedPeople(reading?.people, story, partyNames);
  // People are never documents (the owner's Chrome test of M-1, 28 Dec 2026, item F): a piece of evidence that only names a
  // person the reading kept, with no paper, picture or recording (results/evidenceCovers.ts onlyAPerson; M-1's "Crew lead
  // TEST Kevin Marsh."), is that person, not a document. The reading gave them as evidence of what happened, so a contact
  // or someone involved is held as a witness; a witness or an expert keeps their role.
  // And a piece naming a witness or expert with no paper, picture or recording (personNotAPaper, the rule every upload list
  // reads): T5's "Passenger witness TEST Natalie Gagnon, who saw the engine seize" is Natalie, never also evidence (R11).
  const personPieces = pieces.filter((entry) => personNotAPaper(heldValueOf(entry, story), named));
  const people = named.map((person) => (personPieces.some((entry) => onlyAPerson(heldValueOf(entry, story), [person.details])) && (person.role === "contact" || person.role === "involved") ? { ...person, role: "witness" as const } : person));
  if (people.length) next.readPeople = people;
  const documents = pieces.filter((entry) => !personPieces.includes(entry));
  // A piece's own full stop is not kept before the next piece: the pages showed "... a fine transmission.; Bill of sale ..."
  // (paid run 51358604576, T1, T3 and others). A company's abbreviation keeps its period ("Capital Towing Inc."), by the
  // sentence splitter's own list.
  const evidence = documents.map((entry) => heldValueOf(entry, story));
  // Its quote is every piece's sentences, once each, in the story's order (site owner, 31 Dec 2026, story-proof rule 1): with
  // the first piece's quote alone, the line showed the other pieces' figures and days with no words of the story holding them
  // (test:story-proof check 4, every story's evidence line).
  const told = sentences(story).map((sentence) => sentence.trim());
  const pieceSentences = new Set(documents.flatMap((entry) => sentences(entry.quote).map((sentence) => sentence.trim())).filter(Boolean));
  const inOrder = [...told.filter((sentence) => pieceSentences.has(sentence)), ...[...pieceSentences].filter((sentence) => !told.includes(sentence))];
  if (documents.length) kept.evidence = { value: evidence.map((value, index) => (index < evidence.length - 1 && !endsWithCompanyAbbreviation(value) ? value.replace(/\s*\.+\s*$/, "") : value)).join(EVIDENCE_JOIN), quote: inOrder.join(" ") || documents[0].quote };
  // The story's dated events the reading gave, kept only when checkedEvents finds each quote in the story, its date in or
  // worked out from the quote, and its label in the quote's words (C4; caseFile/storyEvents.ts). Page 2 offers them once.
  // Then every other full day the story writes, read by code (storyEvents.ts withStoryDates; build spec s. 3, F-1's July 31
  // and August 4): never lost because the reading gave no event for it.
  // The days the story says something was due are marked by code first (caseFile/obligationDates.ts; site owner, 23 Dec
  // 2026): F-1's "promising to repay ... by Friday, July 31, 2026" is "Payment due", the day the limitation counts from.
  const events = withStoryDates(withObligationDates(checkedEvents(reading?.events, story), story), story);
  if (events.length) next.readEvents = events;
  // "When it happened" never later than the act or omission the claim is based on (site owner, 16 Dec 2026; T1 on main run
  // 49915045826 read the breakdown, September 5, not the sale, August 15): when an earlier event the reading marked as the
  // claim's basis is in the events, its day and its story words are held with the kept facts, so every reader (storyReadOf,
  // the slot, the deadline) has the one day. The day only moves earlier (limitationStart.ts earlierClaimEvent). Worked out
  // before the kept facts are set, so they are set once.
  //
  // Since 20 Dec 2026 (site owner, T4 round item 5: one rule for every story), the reading marks what each event is to the
  // claim (`act`) and the day is the act's by the owner's rule (limitationStart.ts limitationEventOf: the sale, the work
  // finished, the earliest exact day unfinished work was due or stopped, the damage, the payment due; the earlier of two),
  // whichever day the reading gave: T4's reading of August 3 (the day the fence fell) holds May 14, 2026, the day it was
  // finished. A reading that marks no act keeps the earlier-only rule on claimBasis.
  const heldWhen = storyReadOf({ ...next, ...(checked.length ? { readStated: kept } : {}), storyText: story }).whenHappened;
  const moment = limitationEventOf(events);
  const earlier = moment ?? (heldWhen ? earlierClaimEvent(words(heldWhen.value), events) : null);
  if (checked.length || earlier) next.readStated = earlier ? { ...kept, whenHappened: { value: heldWordsOfEvent(earlier), quote: earlier.quote } } : kept;
  // The facts it said are missing or unclear, kept by id. A fact the story states is never asked (owner): the list never
  // removes a value a reader found in the story (a live run showed the reading calling a stated $950 unclear).
  const unclear = readFactIds(reading?.missing);
  if (unclear.length) next.readUnclear = unclear;
  // The total the reading adds up (its "Total sought" line), kept only where the story writes it or the story's own amounts
  // add up to it (storyOffers.ts offeredAmount, inTheStory): "I want to claim $5,000 ..., $450 ... and $18.45" states
  // $5,468.45. It is kept in the record (readStated), quoted in the story's own sentence, so every page reads the same
  // amount (ask-once sc-chrome3-s1-fall, #644: asked on page 1 and "Not known yet" on the case page when it was dropped).
  if (reading?.facts?.length && !storyReadOf({ ...next, storyText: story }).amount) {
    const total = quotesOf(statedInStory(story, reading.facts, "small-claims")).amount;
    const value = total ? words(total.value) : "";
    if (total && value) next.readStated = { ...(next.readStated ?? {}), amount: { value, quote: storyWords(story, total.quote, value) || sentenceOfAmounts(story) } };
  }
  // The one reading for every page (storyReadOf): the checked reading first, the pattern reader only where it is right
  // (READING_ONLY_FACTS; review causes B2, D1 to D3). The other side is the parties record's, by name (the Parties step
  // offers it). The reading's label lines give only the checked total above, nothing else.
  const read = storyReadOf({ ...next, storyText: story }) as Partial<Record<SlotFact, { value: string | string[]; quote: string }>>;
  for (const fact of ["amount", "whenHappened", "wants", "agreementTerms", "evidence", "defenceFiled", "claimAgainstYouServedDate", "conferenceDate"] as const) {
    // The story's ONE served day goes to the slot of the document the person's step asks about (the stage map, stepAsks.ts): the day the claim against them
    // was served when their step counts from it, else the day the case's first papers were served. Offered with its quote, confirmed once.
    // Whose it is, by the one rule (factRegistry.ts claimAgainstYouServedDate: the step counts from it, or the papers the person
    // got are a Defendant's Claim, Form 10A), so the story's day is held and never asked on page 1 (site owner, 29 Dec 2026, R56).
    if (fact === "claimAgainstYouServedDate" && !factApplies("claimAgainstYouServedDate", contextOfFile(record))) continue;
    // "What you want" is never held from the story for a person it does not apply to (factRegistry.ts wantsFactOf): for the
    // person being sued in Small Claims it is their outcome, which "comes only from their answer" (site owner, 20 Dec 2026,
    // A5). S3's "I want the claim dismissed." was held as `wants`: page 2 listed it as read, every other page hid it.
    if (fact === "wants" && !factApplies("wants", contextOfFile(record))) continue;
    const found = fact === "claimAgainstYouServedDate" ? read.servedDate : read[fact];
    if (!found || !words(found.value) || !open(record[fact]) || saidNo.has(fact)) continue;
    // The person being sued: what they want is never the sentence that states the claim against them (site owner, 8 Dec
    // 2026, B0 answer 3's rule for "wants"; everywhere review of #713, 9 Dec 2026: "They say I owe them 1800 for a TV I
    // broke." was shown as what they want once the words gate kept the model's own wording).
    // Nor a value naming that claim's figure (everywhere review of #715: "to be paid $1,800 for the TV", quoting another
    // sentence, was held as the person sued's outcome).
    if (fact === "wants" && contextOfFile(record).side === "responding" && (claimSentenceOf(story, found.quote, [read.amount?.quote, claimsOfStory(story).against?.quote]) || namesClaimFigure(words(found.value), [read.amount?.value, claimsOfStory(story).against?.value]))) continue;
    // An amount is held as its number, as every other amount is (caseFile.ts give, fitsFactType), so every screen writes it
    // "$4,200" and the money limits read it (judge readers on c967e204: the reading's figure "4200" was held as text and
    // shown "4200" on page 2, the case page and the forms page).
    const sum = fact === "amount" ? parseRecordedAmount(words(found.value)) : null;
    next[fact] = { state: "answered", value: sum ?? words(found.value), source: { kind: "story", quote: storyWords(story, found.quote, words(found.value)) }, confirmed: false };
  }
  // The facts with no slot: offered until the person answers, says "not sure" or says it is not right (any choice made).
  const extras: NonNullable<CaseFile["storyStated"]> = {};
  const sharing = sentenceHeldElsewhere(read as Partial<Record<string, { value: string | string[]; quote: string }>>, contextOfFile(record));
  for (const fact of STATED_EXTRAS) {
    const found = (read as Partial<Record<string, { value: string | string[]; quote: string }>>)[fact];
    if (!found || !words(found.value) || extraAnswerOf(record, fact) || record.unknownQuestions?.includes(extraAnswerId(fact)) || input.choices?.[understoodOfferKey(fact)]) continue;
    // Its words are held, whole, in another story fact's words: the sentence lands in that fact only (sentenceHeldElsewhere).
    if (sharing.has(fact)) continue;
    // A fact only one side gives (the facts the person being sued disagrees with) is never offered to the other side.
    if (!factApplies(fact, contextOfFile(record))) continue;
    const figure = FIGURE_EXTRAS.has(fact) ? parseRecordedAmount(words(found.value)) : null;
    if (FIGURE_EXTRAS.has(fact) && figure === null) continue;
    const value = figure !== null ? formatAmount(figure) : words(found.value);
    extras[fact] = { value, quote: figure !== null ? found.quote : storyWords(story, found.quote, value) };
  }
  // Always set in the flow (even empty): a file with no storyStated is not a flow file (caseFile/amounts.ts claimsOf).
  next.storyStated = extras;
  // Who the other side is when the story gives no name ("a client" -> "your client"; B0, site owner's answer 3, 8 Dec
  // 2026). Held on the record only; otherParty.ts otherPartyOf shows it while no name is held, and no form box takes it.
  // Never when any reader finds a name (the reading's, or the rules reader's: that name is offered as the suggestion
  // instead, otherPartySuggestion.ts; everywhere review of #713, 9 Dec 2026: "my landlord Jordan Testfield" showed "your
  // landlord (name not given)" beside the suggestion "Jordan Testfield"). The reading's own words, written in the story
  // word for word, never a sentence put in their place (heldValueOf substitutes a sentence: "your it was my boss").
  const describedEntry = checked.find((entry) => entry.fact === "otherPartyDescribed");
  const keptName = next.readStated?.otherParty;
  const nameFound = offeredOtherParty(story, reading?.facts ?? [], { court: record.area ?? "small-claims", stated: keptName ? { value: words(keptName.value), quote: keptName.quote } : null });
  const writtenInStory = describedEntry ? story.toLowerCase().replace(/\s+/g, " ").includes(describedEntry.value.trim().toLowerCase().replace(/\s+/g, " ")) : false;
  const described = describedEntry && writtenInStory && !nameFound ? describedAsYours(describedEntry.value) : null;
  if (described && describedEntry) next.otherPartyDescribed = { value: described, quote: describedEntry.quote };
  // The kinds the reading named as fitting the story (H): what the Questions page offers first. Never a kind answer.
  if (reading?.kinds?.length) next.kindsThatFit = [...reading.kinds];
  // The law-list ids the reading picked (site owner, 2 Dec 2026): ids only, checked on page 2 before any is shown.
  if (reading?.advice?.length) next.adviceIds = [...reading.advice];
  // The kind of claim is never offered from the story here (site owner, 29 Nov 2026, finding E): the Understood step's
  // "Kind of claim" line shows the kind the person picked or "not chosen yet" (flow/understoodLines.ts), and the person
  // picks it on the Questions page. It was offered when exactly one kind's first word was in the AI's matter title, so
  // two readings of one story showed different lines.
  return next;
}

/**
 * The home page's AI reading kept with the case (home.understood), only when it is the reading of this story (the same
 * rule as storyOffers.ts readingFactsOf: home.readFrom is the story the person wrote). Null otherwise.
 */
export function readingOfSections(sections: Record<string, unknown> | undefined, story: string): FlowReading | null {
  const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
  const facts = readingFactsOf(sections, story);
  const home = object(object(sections).home);
  const readFrom = typeof home.readFrom === "string" ? home.readFrom.trim() : "";
  if (!readFrom || !story.trim().startsWith(readFrom)) return null;
  const matters = object(object(home.understood).understanding).matters;
  const matterTitles = (Array.isArray(matters) ? matters : []).flatMap((matter) => { const title = object(matter).title; return typeof title === "string" ? [title] : []; });
  const named = object(object(home.understood).understanding).kinds;
  const known = new Set(smallClaimsKinds().map((kind) => kind.id));
  const kinds = (Array.isArray(named) ? named : []).filter((id): id is string => typeof id === "string" && known.has(id));
  const stated = object(object(home.understood).understanding).stated;
  const missing = object(object(home.understood).understanding).missing;
  const events = object(object(home.understood).understanding).events;
  const people = object(object(home.understood).understanding).people;
  const picked = object(object(home.understood).understanding).advice;
  const advice = (Array.isArray(picked) ? picked : []).filter((id): id is string => isAdviceId(id));
  return { facts, matterTitles, kinds, advice, stated: Array.isArray(stated) ? stated : [], missing: Array.isArray(missing) ? missing : [], events: Array.isArray(events) ? events : [], people: Array.isArray(people) ? people : [] };
}
