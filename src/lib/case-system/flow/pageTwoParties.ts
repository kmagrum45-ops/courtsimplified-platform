/**
 * WHAT PAGE 2 SHOWS FOR THE PARTIES, AND SO WHAT ITS ONE "YES, THIS IS RIGHT" ACCEPTS (build spec s. 2 and 4: one record, every
 * page reads it; s. 12: the free check rebuilds page 2 from saved readings with the same function). Moved out of
 * app/builder/_flow/CaseTogether.tsx unchanged (22 Dec 2026), so the page and scripts/verification/verifySavedReadings.ts read
 * one copy. Exactly what the page shows is what Yes accepts: never a detail no line shows. Pure.
 */
import type { CaseFile } from "../caseFile/caseFile";
import { otherPartyOf } from "../caseFile/otherParty";
import { otherPartyContactLines, ownPartyLines, type HeldExtraLine } from "../caseFile/storyLines";
import type { PartiesToConfirm } from "../parties/otherPartySuggestion";
import type { PartyOffer } from "../parties/parties";

export const isNameOffer = (offer: PartyOffer) => offer.detail === "fullName" || offer.detail === "companyName" || offer.detail === "firstName";
export const ADDRESS_ORDER: readonly string[] = ["street", "city", "province", "postalCode"];

export type PageTwoParties = {
  /** The person's own lines (the start's conflicts are asked on their own, so their facts are left out here). */
  ownLines: HeldExtraLine[];
  /** The other side's phone, email and the like. */
  contactLines: HeldExtraLine[];
  /** The other side's name, while the case holds none and the person has not settled it. */
  otherNameOffer: PartyOffer | undefined;
  /** The other side's address, in address order. */
  otherAddress: PartyOffer[];
  /** Another other party the story names, by name. */
  moreOthers: PartyOffer[];
  /** Another party on the person's own side the story names, by name (S1's second plaintiff). */
  moreYours: PartyOffer[];
  /** Each such party's own details (address, phone, email...), in the order a party's details are shown, by the name offer's
   *  key (build spec s. 3, F-1: the second defendant's phone and email were read and never shown, so never confirmed). Also
   *  each further party on the person's own side. */
  moreOtherDetails: Record<string, PartyOffer[]>;
  /** Every offer a line shows: what Yes accepts. */
  shownOffers: PartyOffer[];
};

export function pageTwoParties(record: CaseFile, toConfirm: PartiesToConfirm): PageTwoParties {
  const otherNow = otherPartyOf(record);
  const otherOffers = toConfirm.offers.filter((offer) => offer.party === "other:1");
  const otherNameOffer = !otherNow.held && !otherNow.settled ? otherOffers.find(isNameOffer) : undefined;
  const otherAddress = otherOffers.filter((offer) => ADDRESS_ORDER.includes(offer.detail)).sort((a, b) => ADDRESS_ORDER.indexOf(a.detail) - ADDRESS_ORDER.indexOf(b.detail));
  const moreOthers = toConfirm.offers.filter((offer) => offer.party.startsWith("other:") && offer.party !== "other:1" && isNameOffer(offer));
  const moreYours = toConfirm.offers.filter((offer) => offer.party.startsWith("yours:") && isNameOffer(offer));
  const DETAIL_ORDER = [...ADDRESS_ORDER, "alsoKnownAs", "phone", "email"];
  const moreOtherDetails: Record<string, PartyOffer[]> = Object.fromEntries([...moreYours, ...moreOthers].map((name) => [name.key, toConfirm.offers.filter((offer) => offer.party === name.party && !isNameOffer(offer) && DETAIL_ORDER.includes(offer.detail)).sort((a, b) => DETAIL_ORDER.indexOf(a.detail) - DETAIL_ORDER.indexOf(b.detail))]));
  const conflictFacts = new Set(toConfirm.conflicts.map((conflict) => `you:${conflict.detail}`));
  // The person's own lines from the record the offers are read against (it holds the start's city before any party is saved).
  const ownLines = ownPartyLines({ ...record, parties: { ...record.parties, list: toConfirm.record.list } }, { nameAlways: true, waiting: toConfirm.offers }).filter((line) => !conflictFacts.has(line.fact));
  const contactLines = otherPartyContactLines(record, toConfirm.offers);
  const shownOffers = [...ownLines, ...contactLines].flatMap((line) => (line.waits ? [line.waits] : [])).concat(otherNameOffer ? [otherNameOffer] : [], otherAddress, moreYours, moreOthers, ...Object.values(moreOtherDetails));
  return { ownLines, contactLines, otherNameOffer, otherAddress, moreOthers, moreYours, moreOtherDetails, shownOffers };
}

/** What page 2's one "Yes, this is right" accepts for the parties. */
export const pageTwoConfirmOffers = (record: CaseFile, toConfirm: PartiesToConfirm): PartyOffer[] => pageTwoParties(record, toConfirm).shownOffers;
