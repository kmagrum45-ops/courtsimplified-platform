/**
 * WHAT THE STORY SAYS THAT NO ANSWER HOLDS YET, FOR "WHAT WE HAVE SO FAR" (#477 re-test, item 6).
 *
 * Chrome found "What we have so far" missing facts the person had written: where they
 * married, the threats and the police call, the claim against them and who is suing, the
 * other party's name. Each is shown in the person's own words, marked as from their story.
 *
 * Display only: a line here never fills a case-file slot, so it never stops a question
 * being asked (a story suggestion is never an answer until the person gives it, caseFile.ts).
 *
 * Pure: no React, no network. States no law.
 */
import { SHOWN_WITH_EVENTS, settlementToldByEvents } from "./settlementOnce";
import { sentences } from "../sentences";
import { DANGER_WORDS } from "../intake/dangerWords";
import { claimAmountFromStory, moneyMentions } from "../claimAmount";
import { acknowledgedIn, againstThemIn, complaintIn, costsIn, evidenceIn, injuryIn, lastPaymentIn, lostPayIn, otherSideIn, otherSideSaysIn, propertyIn, witnessIn, type StoryFact } from "./storyFacts";
import { otherPartyFromStory, otherPartyNameFromStory } from "../../../../app/builder/_components/storyAnswers";
import { kindShownName } from "./kindShown";
import { claimKindOf, knownSideOf, marriedWhereIn, SLOT_FACTS, type CaseFile, type SlotFact, type StoryPending } from "./caseFile";
import { partyLabelsOf } from "../parties/partyLabels";
import { factStatus } from "./factStatus";
import { contextOfFile, wantsFactOf } from "./factRegistry";
import { extraAnswerId, STATED_EXTRAS } from "../flow/storyStated";
import { sameSentence } from "../flow/oncePerScreen";
import { extraHeld, extraLabelOf, extraSourceOf, flowAnswerLines } from "./flowAnswers";
import { ALSO_KNOWN_AS_LABEL, CASE_FILE_DETAIL_LABELS, CASE_PEOPLE, OWN_DETAIL_LABELS, OWN_NAME_LABEL } from "../copy/flowCopy";
import { COURT_OFFICE_QUESTION, heldSmallClaimsOffice } from "./courtCity";
import { otherPartyOf } from "./otherParty";
import { heldOwnClaimPartyDetails, heldOwnClaimPartyName, ownClaimAgainstOf } from "../parties/ownClaimParty";
import { addressLine } from "../forms/formContext";
import { moneyFoldsOf } from "./moneyOnce";
import { partyName, storyMarked, type Party, type PartyDetail, type PartyOffer } from "../parties/parties";

export type StoryLine = { fact: "otherParty" | "marriedWhere" | "amountAgainst" | "amount" | "safety" | "injury" | "property" | "complaint" | "witness" | "lostPay" | "costs" | "evidence" | "lastPayment" | "acknowledged" | "otherSideSays"; label: string; value: string; quote: string };

/**
 * Each fact the story gives, in plain words, with the sentence it came from as its quote
 * (storyFacts.ts; Charter re-test 27 Oct, root cause 1: whole sentences were shown, "Witness" was
 * the list of evidence and "Lost pay" repeated the injury sentence).
 */
const FACT_LINES: [StoryLine["fact"], string, (story: string) => StoryFact | null][] = [
  ["lostPay", "Lost pay", lostPayIn],
  // What they paid out, beside lost pay, never inside it (Chrome milestone test of #550, row 22).
  ["costs", "Costs you paid", costsIn],
  ["injury", "Injury", injuryIn],
  ["property", "Property", propertyIn],
  ["complaint", "Complaint", complaintIn],
  ["witness", "Witness", witnessIn],
  ["evidence", "Evidence you have", evidenceIn],
  ["lastPayment", "Last payment", lastPaymentIn],
  ["acknowledged", "Debt acknowledged in writing since", acknowledgedIn],
  ["otherSideSays", "What the other side says", otherSideSaysIn],
];

export function storyLines(story: string, file: CaseFile, responding: boolean): StoryLine[] {
  const lines: StoryLine[] = [];
  if (!story.trim()) return lines;
  // A fact the person removed is never read back from the story (item 3, 6 Nov: Chrome check of #543, steps 5 and 6,
  // "Your neighbour (Paul Brown) (from your story)" after the name was removed). A removal leaves it unanswered, marked.
  const removed = (fact: string) => (file as unknown as Record<string, { removed?: true } | undefined>)[fact]?.removed === true;
  // Not answered, or answered "not sure" while the story says it (Charter case: "Not sure yet" beside a
  // story naming the police service and the badges): the story's words, marked as from the story.
  if (file.otherParty.state !== "answered" && !removed("otherParty")) {
    // A business and the person behind it, or who they are to the person (storyFacts.ts), else the
    // older readers' name or role (Charter re-test 27 Oct: the other side was never listed).
    const named = otherSideIn(story) ?? otherPartyNameFromStory(story) ?? otherPartyFromStory(story);
    if (named) lines.push({ fact: "otherParty", label: "The other party", value: named.value, quote: named.quote });
  }
  // The amount the story gives, when no answer holds one: every case lists its loss (root cause 1).
  if (!responding && file.amount.state !== "answered" && !removed("amount")) {
    const amount = claimAmountFromStory(story);
    if (amount) lines.push({ fact: "amount", label: "Amount", value: amount.value, quote: amount.quote });
  }
  if (file.marriedWhere.state === "not-asked" && !removed("marriedWhere")) {
    const said = marriedWhereIn(story);
    if (said) lines.push({ fact: "marriedWhere", label: "Where you married", value: said.place, quote: said.quote });
  }
  // The claim against them: the amount and who is suing, in their words (case 19).
  if (responding && file.amount.state !== "answered" && !removed("amount")) {
    const against = moneyMentions(story).filter((mention) => mention.kind === "against");
    if (against.length && new Set(against.map((mention) => mention.number)).size === 1) lines.push({ fact: "amountAgainst", label: "The claim against you", value: against[0].quote.trim(), quote: against[0].quote });
    else {
      // Read as the amount of the claim ("a Statement of Claim … for $11,400", case 11), from the
      // sentences about the claim against them only (reviewer, 26 Oct: the old side's $1,650 came back).
      const amount = claimAmountFromStory(againstThemIn(story));
      if (amount) lines.push({ fact: "amountAgainst", label: "The claim against you", value: amount.value, quote: amount.quote });
    }
  }
  for (const [fact, label, read] of FACT_LINES) {
    if (removed(fact)) continue;
    const found = read(story);
    // Already held in the same words (confirmed on Understood): listed once, as the person's answer.
    const held = (file as unknown as Record<string, { state?: string; value?: unknown } | undefined>)[fact];
    if (found && held?.state === "answered" && sameSentence(String(held.value ?? "")) === sameSentence(found.value)) continue;
    if (found) lines.push({ fact, label, value: found.value, quote: found.quote });
  }
  // Threats, fear for safety and a call to the police (case 16), each sentence as written.
  const safety = sentences(story).filter((sentence) => DANGER_WORDS.test(sentence) || /\b(?:called|phoned) (?:the )?police\b|\bpolice (?:came|were called)\b/i.test(sentence)).map((sentence) => sentence.trim());
  if (safety.length) lines.push({ fact: "safety", label: "Safety", value: safety.join(" "), quote: safety.join(" ") });
  return lines;
}

/**
 * The kind of claim as "What we have so far" names it (site owner, 28 Nov 2026): a kind the person CONFIRMED, by its own
 * name, as they picked it; anything else (a proposal, a category, nothing) in the words every screen shows for it
 * (caseFile.ts claimKindOf), unchanged. The side's view still decides what content shows (intake/roleView.ts); only the name
 * of the kind they confirmed is theirs.
 */
export function caseFileKindWords(file: CaseFile): string {
  const slot = file.claimKind;
  const own = slot.state === "answered" && slot.confirmed && typeof slot.value === "string" ? kindShownName(file, slot.value, false) ?? undefined : undefined;
  return own ?? claimKindOf(file).words ?? "";
}

/**
 * What the case holds with no slot of its own: what was paid and what was tried to settle it (confirmed on Understood,
 * kept in the answers), and the person's own address, phone and email (the Parties step). "What we have so far" listed
 * slot facts only, so these were saved and never shown there (acceptance run, 28 Nov 2026). A line whose words are the
 * same sentence as what was agreed, the evidence or what the person wants is `joinedTo` it: its label goes beside that one,
 * the sentence shows once (rule (f); 2 Dec 2026: with a words fact held as its story sentence, the evidence and what was tried
 * to settle it both held "I emailed them three times asking them to finish or refund me.").
 */
export type HeldExtraLine = { fact: string; label: string; value: string; joinedTo?: SlotFact; /** The story sentence beside it (extraSourceOf). */ source?: string; /** Read from the story, not yet the person's (caseFile.ts storyPending). */ pending?: StoryPending; /** A party detail the story gives, not yet the person's: the offer page 2's one "Yes, this is right" accepts (T4, item 3). */ waits?: PartyOffer; /** Every figure of it is shown on this other extra line (moneyOnce.ts): drawn there, never on its own. */ shownWith?: string };
export function heldExtraLines(file: CaseFile): HeldExtraLine[] {
  // The words slots an extra line may join, in this order (the first that holds the same sentence).
  const joinable = (["agreementTerms", "evidence", "wants"] as const).flatMap((slot) => {
    const held = file[slot];
    return held?.state === "answered" ? [{ slot, sentence: sameSentence(Array.isArray(held.value) ? held.value.join(", ") : String(held.value ?? "")) }] : [];
  }).filter((each) => each.sentence);
  // The same reading as the review (flowAnswers.ts extraHeld): "not sure" or "I do not know yet" is "Not known yet".
  // A money line another line already shows folds into it, as on page 2 (moneyOnce.ts; the owner's live test of T5, 24 Dec
  // 2026, item 4): into a words slot it joins that slot's line; into another extra it is drawn on that extra's line.
  const folds = moneyFoldsOf(file);
  // What the person tried to settle it, told by the events, is not drawn again (settlementOnce.ts; item 9 of 25 Dec 2026).
  const settled = settlementToldByEvents(file);
  const extras = STATED_EXTRAS.flatMap((fact): HeldExtraLine[] => {
    const held = extraHeld(file, fact);
    if (!held) return [];
    if (settled && fact === "settlementEfforts") return [{ fact, label: extraLabelOf(file, fact), value: held.words, shownWith: SHOWN_WITH_EVENTS }];
    const value = held.words;
    const into = held.notKnown ? undefined : folds.get(fact);
    if (into && (STATED_EXTRAS as readonly string[]).includes(into)) return [{ fact, label: extraLabelOf(file, fact), value, shownWith: into }];
    const joined = held.notKnown ? undefined : into === "agreementTerms" && file.agreementTerms.state === "answered" ? "agreementTerms" : joinable.find((each) => each.sentence === sameSentence(value))?.slot;
    // Never a sentence another line already shows (a slot this list joins, or another extra): everywhere review of #715.
    const found = held.notKnown ? null : extraSourceOf(file, fact);
    const source = found && !joinable.some((each) => each.sentence === sameSentence(found)) && !STATED_EXTRAS.some((other) => other !== fact && sameSentence(extraHeld(file, other)?.words ?? "") === sameSentence(found)) ? found : null;
    const pending = file.storyPendingAnswers?.[extraAnswerId(fact)];
    return [{ fact, label: extraLabelOf(file, fact), value, ...(joined ? { joinedTo: joined } : {}), ...(source ? { source } : {}), ...(pending ? { pending } : {}) }];
  });
  // The Questions page's answers with no slot of their own, from the one reader the review uses too (flowAnswers.ts;
  // site owner, 29 Nov 2026, finding A: typed there and shown nowhere).
  const answers = flowAnswerLines(file).map((line): HeldExtraLine => ({ fact: line.fact, label: line.label, value: line.words, ...(file.storyPendingAnswers?.[line.fact] ? { pending: file.storyPendingAnswers[line.fact] } : {}) }));
  // Under the court office, its address; under whom the own claim is against, that party's details (E7).
  const withDetails = answers.flatMap((line) => [line, ...(line.fact === COURT_OFFICE_QUESTION ? officeAddressLines(file) : line.fact === "sc-own-claim-against" ? ownClaimPartyLines(file) : [])]);
  return [...extras, ...ownPartyLines(file), ...otherPartyContactLines(file), ...morePartyLines(file), ...withDetails];
}

/** The court office's address, from the courts' own list, once a saved office is named (heldSmallClaimsOffice). */
function officeAddressLines(file: CaseFile): HeldExtraLine[] {
  const office = heldSmallClaimsOffice(file);
  const address = office?.address.join(", ").trim();
  return address ? [{ fact: "court-office:address", label: CASE_FILE_DETAIL_LABELS.officeAddress, value: address }] : [];
}

/**
 * The other party's business or other name, phone and email, each on its own line (their address is its own line already,
 * "Their address"). `waiting`: the story's offers for the first other party not yet confirmed (page 2, T4 round of 20 Dec
 * 2026, item 3), each shown on the line of its detail while the case holds none, the name too unconfirmed.
 *
 * Two or more other parties (the owner, 28 Dec 2026, items 4 to 6; live L-1, TEST Mike Doyle and TEST Brightline
 * Renovations): each one's, by name ("Business name or other name of TEST Mike Doyle", "Phone number of ..."), on page 2 and
 * the case page alike; their addresses are on "Their address", under each name, and nowhere else.
 */
export function otherPartyContactLines(file: CaseFile, waiting: readonly PartyOffer[] = []): HeldExtraLine[] {
  const other = otherPartyOf(file);
  // Each other party's one entry, its name confirmed or still the story's (the owner, 28 Dec 2026: one entry per party, so a
  // detail typed on it shows from the start); a value the story put there and the person has not confirmed is shown as the
  // story's offer, never as held.
  const typed = (party: Party, detail: "alsoKnownAs" | "phone" | "email") => (storyMarked(party, detail) ? "" : party.details[detail]?.trim() ?? "");
  if (other.list.length >= 2) {
    return other.list.flatMap((party): HeldExtraLine[] => {
      const name = partyName(party);
      const value = (detail: "alsoKnownAs" | "phone" | "email") => typed(party, detail);
      return [
        ...(name && value("alsoKnownAs") ? [{ fact: `party:${party.id}:alsoKnownAs`, label: CASE_FILE_DETAIL_LABELS.partyOtherName(name), value: value("alsoKnownAs") }] : []),
        ...(name && value("phone") ? [{ fact: `party:${party.id}:phone`, label: CASE_FILE_DETAIL_LABELS.partyPhone(name), value: value("phone") }] : []),
        ...(name && value("email") ? [{ fact: `party:${party.id}:email`, label: CASE_FILE_DETAIL_LABELS.partyEmail(name), value: value("email") }] : []),
      ];
    });
  }
  const one = other.list.length === 1 ? other.list[0] : null;
  if (!one && other.held) return [];
  const theirs = waiting.filter((offer) => offer.party === "other:1");
  const line = (detail: "alsoKnownAs" | "phone" | "email", fact: string, label: string): HeldExtraLine[] => {
    const value = one ? typed(one, detail) : "";
    if (value) return [{ fact, label, value }];
    const offer = theirs.find((item) => item.detail === detail);
    return offer ? [{ fact, label, value: offer.value, waits: offer }] : [];
  };
  return [
    ...line("alsoKnownAs", "otherParty:alsoKnownAs", ALSO_KNOWN_AS_LABEL.other),
    ...line("phone", "otherParty:phone", CASE_FILE_DETAIL_LABELS.otherPartyPhone),
    ...line("email", "otherParty:email", CASE_FILE_DETAIL_LABELS.otherPartyEmail),
  ];
}

/**
 * "Their address" as held (OtherPartySuggestion.tsx OtherPartyAddressLine, the one place an other party's address is shown;
 * page 2 and the case page): the one other party's address alone (name null), or, with more than one, each one's under their
 * name (the owner's live test of L-1, 27 Dec 2026, item 4: "every page shows every defendant with their address"). The
 * check's model of the page (scripts/verification/savedReadings/pages.ts) reads this same function.
 */
export function heldOtherAddresses(file: Pick<CaseFile, "parties" | "otherParty"> & Partial<Pick<CaseFile, "otherPartyDescribed">>): { name: string | null; line: string }[] {
  const other = otherPartyOf(file);
  // Each other party's one entry (owner, 28 Dec 2026), with only the address details the person gave or confirmed: a value the
  // story put there and the person has not confirmed is page 2's suggestion (OtherPartySuggestion.tsx), never shown twice.
  const own = (party: Party): Party => ({ ...party, details: Object.fromEntries(Object.entries(party.details).filter(([detail]) => !storyMarked(party, detail as PartyDetail))) });
  if (other.list.length === 1) {
    const line = addressLine(own(other.list[0]));
    return line ? [{ name: null, line }] : [];
  }
  return other.list.flatMap((party) => (addressLine(own(party)) ? [{ name: partyName(party), line: addressLine(own(party)) }] : []));
}

/** A person's line: their name, organisation and title, address, phone and email, as held or read (page 2 and the case page). */
export const personWords = (details: Partial<Record<string, string>>) => [details.fullName, details.organisation, details.title, addressLine({ details }), details.phone, details.email].map((part) => (part ?? "").trim()).filter(Boolean).join(", ");

/**
 * Every party and person the case holds that the lines above do not show, each fact on its own line (paid run 51358604576,
 * S1 and F-1: the case page and the Case file showed the second plaintiff's and the second defendant's details, and the
 * witnesses, nowhere; build spec: the Overview is "the one full list of case details", the Case file "the whole case"):
 * - a further party on the person's own side: its name, under the court's word for the side (partyLabelsOf, as page 2), then
 *   its address, phone and email;
 * - (the other parties are not here: their addresses are on "Their address" and their other names, phones and emails on
 *   otherPartyContactLines, by name; the owner, 28 Dec 2026, item 5: L-1's addresses were shown twice);
 * - each witness, expert, contact person and other person held, under page 2's word for their role, in page 2's words.
 */
export function morePartyLines(file: CaseFile): HeldExtraLine[] {
  const detailLines = (party: { id: string; details: Partial<Record<string, string>> }, name: string): HeldExtraLine[] => {
    const address = addressLine({ details: party.details });
    const phone = party.details.phone?.trim();
    const email = party.details.email?.trim();
    return [
      ...(address ? [{ fact: `party:${party.id}:address`, label: CASE_FILE_DETAIL_LABELS.partyAddress(name), value: address }] : []),
      ...(phone ? [{ fact: `party:${party.id}:phone`, label: CASE_FILE_DETAIL_LABELS.partyPhone(name), value: phone }] : []),
      ...(email ? [{ fact: `party:${party.id}:email`, label: CASE_FILE_DETAIL_LABELS.partyEmail(name), value: email }] : []),
    ];
  };
  const yoursLabel = partyLabelsOf(file.area, knownSideOf(file)).yours;
  const yours = file.parties.list.filter((party) => party.side === "yours" && !party.you && partyName(party)).flatMap((party) => [
    { fact: `party:${party.id}:name`, label: yoursLabel, value: partyName(party) },
    ...detailLines(party, partyName(party)),
  ]);
  const people = (file.parties.people ?? []).flatMap((person): HeldExtraLine[] => {
    const value = personWords(person.details);
    return value ? [{ fact: `person:${person.id}`, label: CASE_PEOPLE.role[person.role], value }] : [];
  });
  return [...yours, ...people];
}

/** The someone else the person's own claim is against: their address, phone and email as saved, each on its own line (Stoneline, T2). */
function ownClaimPartyLines(file: CaseFile): HeldExtraLine[] {
  const against = ownClaimAgainstOf(file);
  if (!against || against.against === "other-party") return [];
  // The someone else by the name saved for them (with "both", the other side's own details are their own lines above).
  const who = heldOwnClaimPartyName(file);
  if (!who) return [];
  const held = heldOwnClaimPartyDetails(file);
  const address = addressLine({ details: held });
  return [
    ...(address ? [{ fact: "ownClaimParty:address", label: CASE_FILE_DETAIL_LABELS.ownClaimPartyAddress(who), value: address }] : []),
    ...(held.phone ? [{ fact: "ownClaimParty:phone", label: CASE_FILE_DETAIL_LABELS.ownClaimPartyPhone(who), value: held.phone }] : []),
    ...(held.email ? [{ fact: "ownClaimParty:email", label: CASE_FILE_DETAIL_LABELS.ownClaimPartyEmail(who), value: held.email }] : []),
  ];
}

/**
 * The person's own lines, as the Parties step holds them: their name first (a person's name, or a company's), their business
 * or other name (E3), then their details (street, city, province, postal code, phone, email), each held one on its own line.
 * The one place they are built:
 * the case page (heldExtraLines) and page 2 (CaseTogether.tsx; round of 15 Dec 2026, E5: "shows both parties' names and
 * addresses (the person's own were missing in T1)"). `nameAlways`: the name line even when none is held, with `value` ""
 * (page 2 names both parties, saying "Not known yet" for the person's own). `waiting`: the story's offers for the person not
 * yet confirmed (page 2, T4 round of 20 Dec 2026, item 3), each on the line of its detail while the case holds none, marked
 * `waits`: the story's name, never "Your name: Not known yet" when the story gives it.
 */
export function ownPartyLines(file: CaseFile, { nameAlways = false, waiting = [] }: { nameAlways?: boolean; waiting?: readonly PartyOffer[] } = {}): HeldExtraLine[] {
  const you = file.parties.list.find((party) => party.you);
  const mine = waiting.filter((offer) => offer.party === "you");
  // A name or detail the story put on the person's own entry and they have not confirmed is the story's, waiting for Yes
  // (Party.fromStory; owner, 28 Dec 2026): shown with its value, as the offer it is.
  const NAME = ["fullName", "companyName", "firstName", "lastName"] as const;
  const ownName = you && !NAME.some((detail) => storyMarked(you, detail)) ? partyName(you) : "";
  const nameOffer = ownName ? undefined : mine.find((offer) => offer.detail === "fullName" || offer.detail === "companyName" || offer.detail === "firstName");
  const named: HeldExtraLine[] = ownName || nameOffer || nameAlways ? [{ fact: "you:name", label: OWN_NAME_LABEL, value: ownName || nameOffer?.value || "", ...(nameOffer ? { waits: nameOffer } : {}) }] : [];
  // A detail held, else the story's offer for it, waiting for page 2's one Yes.
  const heldOrWaiting = (detail: PartyDetail, fact: string, label: string): HeldExtraLine[] => {
    const value = you?.details[detail]?.trim();
    const offer = mine.find((item) => item.detail === detail);
    if (value && !(you && storyMarked(you, detail) && offer)) return [{ fact, label, value }];
    return offer ? [{ fact, label, value: offer.value, waits: offer }] : [];
  };
  // The business name or other name they use, right under their name (owner's round of 18 Dec 2026, E3: T2's "Ruiz
  // Landscaping" was held on the Parties step and shown on no page). The Parties step's own label for it.
  const alsoKnown = heldOrWaiting("alsoKnownAs", "you:alsoKnownAs", ALSO_KNOWN_AS_LABEL.you);
  const own = (Object.keys(OWN_DETAIL_LABELS) as (keyof typeof OWN_DETAIL_LABELS)[]).flatMap((detail) => heldOrWaiting(detail, `you:${detail}`, OWN_DETAIL_LABELS[detail]));
  return [...named, ...alsoKnown, ...own];
}

/**
 * The case file's facts "What we have so far" lists (CaseFilePanel.tsx), from the one function (factStatus.ts): known or
 * offered from the story is listed with its value; settled ("I'm not sure" confirmed) is the quiet line; one still to ask
 * is not listed (an unconfirmed "not sure" was shown as settled: Chrome milestone pass 2, S1 case page). A fact the story
 * tells (`toldInStory`) and settled "not sure" is listed once, in the story's words, never also as "Not sure yet".
 * `shown`: whether the panel has words for the fact's value; `sameDay`: the conference is the next court date, listed once
 * (caseFile.ts courtDateIsConference). Pure: test:story-facts runs it.
 */
export function listedSlotFacts(file: CaseFile, toldInStory: ReadonlySet<string>, shown: (fact: SlotFact) => boolean, sameDay: boolean): SlotFact[] {
  const status = (fact: SlotFact) => factStatus(file, fact);
  // What the person wants is one line: the fact that is theirs (factRegistry.ts wantsFactOf, A5), never both.
  const wantsFact = wantsFactOf(contextOfFile(file));
  const otherWants = (fact: SlotFact) => (fact === "wants" || fact === "outcome") && fact !== wantsFact;
  return SLOT_FACTS.filter((fact) => fact !== "story" && !otherWants(fact) && status(fact) !== "ask" && shown(fact) && !(fact === "courtDate" && sameDay) && !(status(fact) === "settled" && toldInStory.has(fact)));
}
