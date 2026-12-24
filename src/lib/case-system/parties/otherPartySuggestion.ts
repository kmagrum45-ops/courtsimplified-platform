/**
 * THE OTHER PARTY THE STORY NAMES, NOT YET CONFIRMED: ONE SUGGESTION FOR EVERY PAGE (site owner, 8 Dec 2026, decision 2;
 * places list docs/status/places/fix-other-party-suggestion.md).
 *
 * When the person skips page 1's Parties offer and goes straight to their case, every page shows the story's name as a
 * suggestion, with its source and "Is this right?", in the same words: page 2, the case page and the Forms page
 * (app/_components/OtherPartySuggestion.tsx draws it). One confirmation anywhere is the same change to the parties record
 * page 1's offer makes (parties.ts withOfferAccepted / withOfferDeclined / withOfferUnsure), so every page reads it at once.
 * A suggestion is never a held name: otherParty.ts otherPartyOf, which every form box reads, holds only what was confirmed,
 * so no box is filled from a suggestion (CLAUDE.md s. 4).
 *
 * Live run 48076228529: stories 8 and 8b (stop-and-review) said "Not known yet" on page 2 and nothing on the case page and
 * the Forms page, while page 1 offered "Name: Jordan Testfield / From your story".
 *
 * Pure: no React, no network. States no law.
 */
import { answeredInIntake, heldOtherName, storyOfFile, type CaseFile } from "../caseFile/caseFile";
import { locationOf } from "../intakeStory";
import { otherPartyOf } from "../caseFile/otherParty";
import { offeredOtherParty, readingFactsOf } from "../caseFile/storyOffers";
import { readingOfSections, storyReadOf, withStoryStated } from "../flow/storyStated";
import { READ_FACT_DETAILS } from "../caseFile/partyReadFacts";
import { provinceCode } from "./province";
import { heldOwnClaimPartyName, sameParty } from "./ownClaimParty";
import { partyOfOffer, startConflicts, withoutStartHeld, storyPartyOffers, withStartLocation, type ReadPerson, type StartConflict, type GivenElsewhere, type Party, type PartiesRecord, type PartyDetail, type PartyKind, type PartyOffer, type ReadDetails } from "./parties";

const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const NAME_DETAILS: ReadonlySet<PartyDetail> = new Set<PartyDetail>(["fullName", "companyName", "firstName"]);

/**
 * The other party's name the story gives (page 1 offers it; every other page suggests it): the answer the case holds from
 * another place, else the checked AI reading's name (signed in only; checkedStated keeps it only when the story writes the
 * name), else the reading's, else, in Small Claims, the story's own words read with no AI (storyOffers.ts offeredOtherParty).
 */
export function namedOtherParty(file: CaseFile, sections: Record<string, unknown> | undefined, signedIn: boolean, court: string | null | undefined = file.area): { value: string; quote: string } | null {
  const held = heldOtherName(file);
  if (held) return { value: held, quote: held };
  const story = storyOfFile(file);
  // The reading's checked name through the one owner of what the story states (flow/storyStated.ts storyReadOf over the
  // record withStoryStated builds), never the reading read here directly (site owner, 8 Dec 2026, answer 1;
  // test:one-decider source-read). otherParty is the reading's only (READING_ONLY_FACTS): no rules reader under it.
  const readAll = signedIn ? storyReadOf(withStoryStated(file, { story, reading: readingOfSections(sections, story), signedIn })) : undefined;
  const read = readAll?.otherParty;
  const stated = read && typeof read.value === "string" ? { value: read.value, quote: read.quote } : null;
  const offered = offeredOtherParty(story, readingFactsOf(sections, story), { court, stated });
  // Never the someone else of the person's own claim, saved on page 1 or read from the story (site owner, 16 Dec 2026: T2's
  // concrete supplier, "TEST Stoneline Concrete Ltd.", was offered as Plaintiff 1). That party is only ever the someone
  // else; the Parties step then asks for the other side's name.
  const someoneElse = [heldOwnClaimPartyName(file), typeof readAll?.ownClaimParty?.value === "string" ? readAll.ownClaimParty.value : null].filter((name): name is string => Boolean(name && name.trim()));
  return offered && someoneElse.some((name) => sameParty(name, offered.value)) ? null : offered;
}

type Read = { value: string; quote: string };
/**
 * Every party detail the story gives (T4 round of 20 Dec 2026, item 1b; before it, only the other side's street and city,
 * round of 10 Dec 2026, Part 2.1: T1's "he lives at 88 Barton Street East in Hamilton"), as the checked AI reading read them
 * (readingStated.ts PARTY_READ_FACTS, otherPartyStreet, otherPartyCity), through the one owner of what the story states:
 * the person's own name, kind, address, phone, email and representative, and the other side's address, phone, email,
 * business name and representative. The other side's name is read by namedOtherParty. A representative read as "none" fills
 * no box. Signed in only, like the name. Offered on the Parties step (storyPartyOffers), never put in a box until the person
 * says Yes.
 */
export function readPartyDetails(file: CaseFile, sections: Record<string, unknown> | undefined, signedIn: boolean): NonNullable<GivenElsewhere["readDetails"]> {
  if (!signedIn) return {};
  const story = storyOfFile(file);
  const stated = withStoryStated(file, { story, reading: readingOfSections(sections, story), signedIn });
  const read = storyReadOf(stated);
  const one = (fact: string): Read | undefined => {
    const entry = read[fact];
    return entry && typeof entry.value === "string" && entry.value.trim() && !/^none$/i.test(entry.value.trim()) ? { value: entry.value.trim(), quote: entry.quote } : undefined;
  };
  const details = (facts: Partial<Record<string, PartyDetail>>): ReadDetails => Object.fromEntries(Object.entries(facts).flatMap(([fact, detail]) => { const value = one(fact); return value && detail ? [[detail, detail === "province" ? { ...value, value: provinceCode(value.value) } : value]] : []; }));
  const kindRead = one("yourKind")?.value.toLowerCase();
  const yourKind: PartyKind | undefined = kindRead === "person" || kindRead === "company" ? kindRead : undefined;
  // The other party's kind, as the checks kept it (readingStated.ts kindShownBy: the story's own words say it), for one other
  // party: "a company called Brightline Renovations" is a company (paid run 51358604576, T3: Form 7A split it as first name
  // "Brightline", last name "Renovations"). With two or more, each one's own kind comes with them (partyOf below).
  const otherKindRead = one("otherPartyKind")?.value.toLowerCase();
  const otherKind: PartyKind | undefined = otherKindRead === "person" || otherKindRead === "company" ? otherKindRead : undefined;
  const you = details(READ_FACT_DETAILS.you);
  const name = one("yourName");
  if (name) you[yourKind === "company" ? "companyName" : name.value.includes(" ") ? "fullName" : "firstName"] = name;
  const other = details(READ_FACT_DETAILS.other);
  // Every other party the reading named, each with their own details, when it named two or more (caseFile/otherPartiesRead.ts;
  // build spec s. 3, F-1's two defendants). Each is offered under their own name, so a detail is never offered for the wrong one.
  const partyOf = (party: { name: string; quote: string; facts: Partial<Record<string, { value: string; quote: string }>> }, facts: Partial<Record<string, PartyDetail>>, kindFact: string) => {
    const own = (fact: string): Read | undefined => { const entry = party.facts[fact]; return entry && entry.value.trim() && !/^none$/i.test(entry.value.trim()) ? { value: entry.value.trim(), quote: entry.quote } : undefined; };
    const kindOf = own(kindFact)?.value.toLowerCase();
    const partyDetails: ReadDetails = Object.fromEntries(Object.entries(facts).flatMap(([fact, detail]) => { const value = own(fact); return value && detail ? [[detail, detail === "province" ? { ...value, value: provinceCode(value.value) } : value]] : []; }));
    return { name: party.name.trim(), quote: party.quote, ...(kindOf === "person" || kindOf === "company" ? { kind: kindOf as PartyKind } : {}), details: partyDetails };
  };
  // Every party on the person's own side the reading named, when two or more (S1): the first is the person, whose details are
  // then their own share of what the reading read (not the first value of each fact, which may be the second plaintiff's).
  const yours = (stated.readYours ?? []).map((party) => partyOf(party, READ_FACT_DETAILS.you, "yourKind"));
  if (yours.length > 1) {
    for (const detail of Object.keys(you) as PartyDetail[]) if (!["fullName", "companyName", "firstName"].includes(detail)) delete you[detail];
    Object.assign(you, yours[0].details);
  }
  const others = (stated.readOthers ?? []).map((party) => {
    const own = (fact: string): Read | undefined => { const entry = party.facts[fact]; return entry && entry.value.trim() && !/^none$/i.test(entry.value.trim()) ? { value: entry.value.trim(), quote: entry.quote } : undefined; };
    const kindOf = own("otherPartyKind")?.value.toLowerCase();
    const partyDetails: ReadDetails = Object.fromEntries(Object.entries(READ_FACT_DETAILS.other).flatMap(([fact, detail]) => { const value = own(fact); return value && detail ? [[detail, detail === "province" ? { ...value, value: provinceCode(value.value) } : value]] : []; }));
    return { name: party.name.trim(), quote: party.quote, ...(kindOf === "person" || kindOf === "company" ? { kind: kindOf as PartyKind } : {}), details: partyDetails };
  });
  return { ...(Object.keys(you).length ? { you } : {}), ...(yourKind ? { yourKind } : {}), ...(Object.keys(other).length ? { other } : {}), ...(otherKind ? { otherKind } : {}), ...(others.length > 1 ? { others } : {}), ...(yours.length > 1 ? { yours: yours.slice(1) } : {}) };
}

/**
 * EVERY PARTY DETAIL OFFERED TO THE PERSON, NOT YET CONFIRMED (owner, 14 Dec 2026; places list
 * docs/status/places/fix-story-values-wait-in-boxes.md): the offers the Parties step shows ("From your story: Yes / No"):
 * the other party's name, their street and city, the start's city, an address typed as an answer. The Parties step shows
 * them; every form box and draft line that would hold one from the story says it waits for confirmation
 * (forms/formContext.ts storyWaits), so the two never disagree. `record` is the parties record the offers are matched
 * against: the Parties step's own (with what it holds from elsewhere), else the case's.
 */
export function storyPartyOffersOf(file: CaseFile, sections: Record<string, unknown> | undefined, signedIn: boolean, court: string | null | undefined = file.area, record: PartiesRecord = partiesRecordOf(file, sections)): PartyOffer[] {
  return storyPartyOffers(storyOfFile(file), record, namedOtherParty(file, sections, signedIn, court), givenOf(file, sections, signedIn));
}

/** What the person gave outside the story (the start's city, answers) and what the checked reading read, for the offers. */
function givenOf(file: CaseFile, sections: Record<string, unknown> | undefined, signedIn: boolean): GivenElsewhere {
  return { location: locationOf((sections ?? {}) as never), answered: answeredInIntake(sections), readDetails: readPartyDetails(file, sections, signedIn) };
}

/** The key a person the reading read is turned down under (Remove on page 2): never offered again. */
export const readPersonKey = (person: ReadPerson): string => `person:${person.role}:${(person.details.fullName ?? "").trim().toLowerCase()}`;

/**
 * WHAT PAGE 2'S ONE "YES, THIS IS RIGHT" CONFIRMS FOR THE PARTIES (site owner's live test of 20 Dec 2026, T4, items 2 and 3).
 * Page 1 no longer offers what the story gives with Yes / No / I'm not sure, one line at a time; page 2 shows it all, grouped,
 * and one Yes makes it the person's (parties.ts withAllConfirmed). The same offers the Parties step and the form boxes read
 * (storyPartyOffersOf: never a second reader), the start's city or province where the story says another one (parties.ts
 * startConflicts: the person chooses, Yes never does), and each person the checked reading kept (caseFile.ts readPeople,
 * signed in only, like every detail the reading reads) that the case does not hold and the person has not removed. Pure.
 */
export type PartiesToConfirm = { offers: PartyOffer[]; conflicts: StartConflict[]; people: ReadPerson[]; /** The parties record they are read against (what page 2 shows as held). */ record: PartiesRecord };
export function partiesToConfirmOf(file: CaseFile, sections: Record<string, unknown> | undefined, signedIn: boolean, court: string | null | undefined = file.area): PartiesToConfirm {
  const record = partiesRecordOf(file, sections);
  const story = storyOfFile(file);
  const named = namedOtherParty(file, sections, signedIn, court);
  const given = givenOf(file, sections, signedIn);
  const declined = new Set(record.declined);
  const held = new Set((record.people ?? []).map((person) => (person.details.fullName ?? "").trim().toLowerCase()));
  // The people the checked reading kept, through the same merged record the party details come from (readPartyDetails).
  const read = signedIn ? withStoryStated(file, { story, reading: readingOfSections(sections, story), signedIn }).readPeople ?? [] : [];
  const people = read.filter((person) => !declined.has(readPersonKey(person)) && !held.has((person.details.fullName ?? "").trim().toLowerCase()));
  return { offers: storyPartyOffers(story, record, named, given), conflicts: startConflicts(record, storyPartyOffers(story, withoutStartHeld(record), named, given)), people, record };
}

/** The parties record a case holds, to change with one choice: its parties (the person first) and the offers turned down. */
export function partiesRecordOf(file: CaseFile, sections: Record<string, unknown> | undefined): PartiesRecord {
  const saved = object(object(object(sections).caseFile).parties);
  const declined = Array.isArray(saved.declined) ? saved.declined.filter((key): key is string => typeof key === "string") : [];
  const list: Party[] = file.parties.list.map((party) => ({ ...party, details: { ...party.details }, unsure: [...party.unsure] }));
  // A case with no party saved yet (a new case, the story's details still waiting) holds the person's own city and province
  // from the start, as the Parties step's own record does (withStartLocation; T4 round of 20 Dec 2026, item 3: page 2 showed
  // no city for the person and never asked the story's "Barrie" against the start's "Ottawa").
  if (!list.some((party) => party.you)) list.unshift(...withStartLocation([{ id: "you", you: true, side: "yours", details: {}, unsure: [] }], { location: locationOf((sections ?? {}) as never), answered: answeredInIntake(sections) }));
  // The people the case holds are carried, so a change made here never drops them (BIG TEST 1, item 6).
  return { version: 1, list, declined, ...(file.parties.people?.length ? { people: file.parties.people.map((person) => ({ ...person, details: { ...person.details } })) } : {}) };
}

/**
 * The other party's name to suggest, or null: only while the case holds no other party's name and the person has not settled
 * it ("not sure" or removed), and only the name page 1 would offer (storyPartyOffers: never one turned down, never one held).
 */
export function otherPartySuggestionOf(file: CaseFile | null | undefined, sections: Record<string, unknown> | undefined, signedIn: boolean, court: string | null | undefined = file?.area): PartyOffer | null {
  if (!file) return null;
  const other = otherPartyOf(file);
  if (other.held || other.settled) return null;
  const named = namedOtherParty(file, sections, signedIn, court);
  return storyPartyOffers(storyOfFile(file), partiesRecordOf(file, sections), named).find((offer) => offer.party.startsWith("other") && NAME_DETAILS.has(offer.detail)) ?? null;
}

const ADDRESS_DETAILS: ReadonlySet<PartyDetail> = new Set<PartyDetail>(["street", "city", "province", "postalCode"]);

/**
 * THE OTHER PARTY'S ADDRESS THE STORY GIVES, NOT YET CONFIRMED (owner, 14 Dec 2026, item 2; places list
 * docs/status/places/fix-other-party-address-shown.md): the Parties step's own offers for the first other party's street,
 * city, province and postal code (storyPartyOffersOf), from the story only, in that order. Page 2 and the case page show
 * them as one suggestion beside the other party (T1: "88 Barton Street East", "Hamilton"); one Yes or No answers them all,
 * with the Parties step's own changes. Only once the other party is held in the parties record, as one party: a Yes on an
 * address is never what confirms the name (section 4), so the name is answered first. Empty when the story gives none,
 * once each is held, turned down or not sure.
 */
export function otherPartyAddressSuggestionOf(file: CaseFile | null | undefined, sections: Record<string, unknown> | undefined, signedIn: boolean, court: string | null | undefined = file?.area): PartyOffer[] {
  if (!file) return [];
  const other = otherPartyOf(file);
  if (other.source !== "record" || other.list.length !== 1) return [];
  const record = partiesRecordOf(file, sections);
  const order = ["street", "city", "province", "postalCode"];
  return storyPartyOffersOf(file, sections, signedIn, court, record)
    .filter((offer) => offer.party === "other:1" && ADDRESS_DETAILS.has(offer.detail) && (!offer.from || offer.from === "story") && partyOfOffer(record, offer)?.id === other.list[0].id)
    .sort((a, b) => order.indexOf(a.detail) - order.indexOf(b.detail));
}
