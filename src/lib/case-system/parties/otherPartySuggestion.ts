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
import { heldOwnClaimPartyName, sameParty } from "./ownClaimParty";
import { partyOfOffer, storyPartyOffers, type Party, type PartiesRecord, type PartyDetail, type PartyOffer } from "./parties";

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
 * The other party's street and city the story gives (round of 10 Dec 2026, Part 2.1; T1: "he lives at 88 Barton Street
 * East in Hamilton"), as the checked AI reading read them (readingStated.ts otherPartyStreet / otherPartyCity), through
 * the one owner of what the story states. Signed in only, like the name. Offered on the Parties step (storyPartyOffers),
 * never put in a box until the person says Yes.
 */
export function readOtherPartyAddress(file: CaseFile, sections: Record<string, unknown> | undefined, signedIn: boolean): { street?: Read; city?: Read } {
  if (!signedIn) return {};
  const story = storyOfFile(file);
  const read = storyReadOf(withStoryStated(file, { story, reading: readingOfSections(sections, story), signedIn }));
  const one = (fact: "otherPartyStreet" | "otherPartyCity"): Read | undefined => {
    const entry = read[fact];
    return entry && typeof entry.value === "string" && entry.value.trim() ? { value: entry.value.trim(), quote: entry.quote } : undefined;
  };
  const street = one("otherPartyStreet");
  const city = one("otherPartyCity");
  return { ...(street ? { street } : {}), ...(city ? { city } : {}) };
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
  const named = namedOtherParty(file, sections, signedIn, court);
  const readAddress = readOtherPartyAddress(file, sections, signedIn);
  return storyPartyOffers(storyOfFile(file), record, named, { location: locationOf((sections ?? {}) as never), answered: answeredInIntake(sections), readAddress });
}

/** The parties record a case holds, to change with one choice: its parties (the person first) and the offers turned down. */
export function partiesRecordOf(file: CaseFile, sections: Record<string, unknown> | undefined): PartiesRecord {
  const saved = object(object(object(sections).caseFile).parties);
  const declined = Array.isArray(saved.declined) ? saved.declined.filter((key): key is string => typeof key === "string") : [];
  const list: Party[] = file.parties.list.map((party) => ({ ...party, details: { ...party.details }, unsure: [...party.unsure] }));
  if (!list.some((party) => party.you)) list.unshift({ id: "you", you: true, side: "yours", details: {}, unsure: [] });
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
