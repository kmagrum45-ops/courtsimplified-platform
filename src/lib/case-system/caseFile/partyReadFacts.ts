import type { PartyDetail } from "../parties/parties";

/**
 * The party details the story reading reads (site owner's live test of 20 Dec 2026, T4, item 1b), beside the other side's
 * name, kind, street and city: what each means and how each is checked are in readingStated.ts (READ_FACTS, checkedStated).
 * Its own module, with no runtime imports, so the reading's checks and the one merged reader (flow/storyStated.ts) can both read it
 * without an import cycle.
 */
export const PARTY_READ_FACTS = ["yourName", "yourOtherName", "yourKind", "yourStreet", "yourCity", "yourProvince", "yourPostalCode", "yourPhone", "yourEmail", "yourOver18", "yourRepresentative", "otherPartyBusinessName", "otherPartyProvince", "otherPartyPostalCode", "otherPartyPhone", "otherPartyEmail", "otherPartyOver18", "otherPartyRepresentative"] as const;
export type PartyReadFact = (typeof PARTY_READ_FACTS)[number];

/**
 * The party detail each read fact fills, for the person and for the other side (the other side's name and kind are read
 * apart: otherPartySuggestion.ts namedOtherParty). Read by the Parties step's offers (otherPartySuggestion.ts readPartyDetails).
 */
export const READ_FACT_DETAILS: { you: Partial<Record<string, PartyDetail>>; other: Partial<Record<string, PartyDetail>> } = {
  you: { yourOtherName: "alsoKnownAs", yourStreet: "street", yourCity: "city", yourProvince: "province", yourPostalCode: "postalCode", yourPhone: "phone", yourEmail: "email", yourRepresentative: "repName" },
  other: { otherPartyStreet: "street", otherPartyCity: "city", otherPartyProvince: "province", otherPartyPostalCode: "postalCode", otherPartyPhone: "phone", otherPartyEmail: "email", otherPartyBusinessName: "alsoKnownAs", otherPartyRepresentative: "repName" },
};
