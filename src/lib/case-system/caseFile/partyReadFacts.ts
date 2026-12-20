/**
 * The party details the story reading reads (site owner's live test of 20 Dec 2026, T4, item 1b), beside the other side's
 * name, kind, street and city: what each means and how each is checked are in readingStated.ts (READ_FACTS, checkedStated).
 * Its own module, with no imports, so the reading's checks and the one merged reader (flow/storyStated.ts) can both read it
 * without an import cycle.
 */
export const PARTY_READ_FACTS = ["yourName", "yourKind", "yourStreet", "yourCity", "yourProvince", "yourPostalCode", "yourPhone", "yourEmail", "yourOver18", "yourRepresentative", "otherPartyBusinessName", "otherPartyProvince", "otherPartyPostalCode", "otherPartyPhone", "otherPartyEmail", "otherPartyOver18", "otherPartyRepresentative"] as const;
export type PartyReadFact = (typeof PARTY_READ_FACTS)[number];
