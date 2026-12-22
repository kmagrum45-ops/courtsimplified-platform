/**
 * WHAT AN "ADD …" LINK MAY OFFER (site owner's fix list of 22 Dec 2026, item 10: ""Add a phone number or email" never shows
 * when both are held; show "Add …" only for what's missing"; places list docs/status/places/fix-add-only-missing.md).
 * T5's page 1 showed the other side's phone and email from the story and, under them, "Add a phone number or email".
 *
 * A detail is missing when it is neither held (parties.ts detailStatus, the one owner: "known") nor given by the story
 * (one of the party's offers, waiting for page 2's confirmation). The Parties step draws a group's link only while this
 * gives something, and its words name only what it gives (flowCopy.ts PARTY_MORE_LINKS). npm run test:add-only-missing.
 *
 * Pure. States no law.
 */
import { detailStatus, type Party, type PartyDetail } from "./parties";

export function missingForLink(party: Party, details: readonly PartyDetail[], fromStory: readonly string[]): PartyDetail[] {
  return details.filter((detail) => detailStatus(party, detail) !== "known" && !fromStory.includes(detail));
}
