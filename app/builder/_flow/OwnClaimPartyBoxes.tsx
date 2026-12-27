"use client";

/**
 * THE SOMEONE ELSE THE OWN CLAIM IS AGAINST (round of 10 Dec 2026, Part 3.7; site owner, 11 Dec 2026).
 *
 * Shown on page 1 under the question bank's whom-is-it-against question (sc-own-claim-against) once the person being
 * sued answers someone else, or both (factRegistry.ts OWN_CLAIM_AGAINST_OTHER, the one reader of that answer's words):
 * person or company, the name, another name it uses, the address, the phone and the email (round of 15 Dec 2026, B6). Each is saved as a page 1 answer under the ids Form 10A reads
 * (form10A.ts OWN_CLAIM_PARTY_ID, the one owner of the ids), so it fills the form's "Defendant by Defendant's Claim" boxes
 * with no reader of its own. None is required: an empty box stays blank on the form and says to fill it in by hand.
 * A name the story gives is offered above the boxes first (ownClaimPartyFromStory), saved only on Yes.
 *
 * This party is not a party to the case (it is not sued in it), so it is not in the Parties step's record; the labels are
 * the Parties step's own (flowCopy.ts PARTY_DETAIL_LABELS). No model is involved. States no law.
 */
import { useState } from "react";
import { ALSO_KNOWN_AS_LABEL, OWN_CLAIM_PARTY_HEADING, OWN_CLAIM_PARTY_HINT, PARTY_DETAIL_LABELS, PARTY_KIND_WORDS, PERSON_OR_COMPANY, OWN_CLAIM_PARTY_OFFER } from "../../../src/lib/case-system/copy/flowCopy";
import { storyNoteWithoutQuote } from "../../../src/lib/case-system/flow/storyNotes";
import type { OwnClaimPartyOffer } from "../../../src/lib/case-system/parties/ownClaimParty";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { OWN_CLAIM_PARTY_ID } from "../../../src/lib/case-system/forms/maps/form10A";
import { afterPointer } from "../../_components/afterPointer";
import { ProvincePicker } from "../../_components/ProvincePicker";

type Detail = "companyName" | "firstName" | "lastName" | "alsoKnownAs" | "street" | "city" | "province" | "postalCode" | "phone" | "email";
const ADDRESS: readonly Detail[] = ["street", "city", "province", "postalCode"];
/** Optional, as on the Parties step (round of 15 Dec 2026, B5 and B6: the other name, then the phone and email). */
const CONTACT: readonly Detail[] = ["phone", "email"];
/** The answer id one detail is saved under. */
export const ownClaimPartyId = (detail: Detail | "kind") => `${OWN_CLAIM_PARTY_ID}${detail}`;

export function OwnClaimPartyBoxes({ valueOf, type, box, fromStory }: {
  /** What the box holds now: the person's typing, else the saved answer. */
  valueOf: (id: string) => string;
  /** Page 1's one way to save an answer (CaseQuestions.tsx type): now, or after a pause in typing. */
  type: (id: string, words: string, now?: boolean) => void;
  box: string;
  /**
   * The name the story gives (parties/ownClaimParty.ts ownClaimPartyFromStory, the one reader; Part 3.7, T2: Stoneline
   * Concrete Ltd.), offered with Yes / No / I'm not sure while no name is held. Yes saves it as the person's answers; No
   * and Not sure are recorded by the shared offer and never offered again. Nothing is saved before Yes (check 21).
   */
  fromStory?: OwnClaimPartyOffer | null;
}) {
  const kind = valueOf(ownClaimPartyId("kind"));
  // Another name, as a link until it is wanted (the owner's live test of S3, 27 Dec 2026, item 5 (e)); the box when one is held.
  const [otherNameOpen, setOtherNameOpen] = useState(false);
  const names: readonly Detail[] = kind === "company" ? ["companyName"] : kind === "person" ? ["firstName", "lastName"] : [];
  const input = (detail: Detail) => {
    const id = ownClaimPartyId(detail);
    const value = valueOf(id);
    return (
      <label key={detail} className="mt-2 block text-sm">
        <span className="text-[#16302b]">{detail === "alsoKnownAs" ? ALSO_KNOWN_AS_LABEL.other : PARTY_DETAIL_LABELS[detail]}</span>{detail === "alsoKnownAs" ? <span className="text-[#4d675f]">{ALSO_KNOWN_AS_LABEL.ifAny}</span> : CONTACT.includes(detail) ? <span className="text-[#4d675f]"> (if you have it)</span> : null}
        {/* A province is chosen from the one picker (owner fix list 22 Dec 2026, item 7): a choice is saved at once. */}
        {detail === "province"
          ? <ProvincePicker testId={`own-claim-party-${detail}`} label={PARTY_DETAIL_LABELS[detail]} className={box} value={value} onValue={(chosen) => type(id, chosen, true)} onDone={() => type(id, value, true)} />
          : <input type={detail === "email" ? "email" : "text"} data-testid={`own-claim-party-${detail}`} value={value} onChange={(event) => type(id, event.target.value)} onBlur={() => afterPointer(() => type(id, value, true))} className={box} />}
      </label>
    );
  };
  return (
    <div data-testid="own-claim-party" className="mt-3 rounded-xl border border-[#d8e6df] p-3">
      <p className="text-sm font-semibold text-[#16302b]">{OWN_CLAIM_PARTY_HEADING}</p>
      <p className="mt-1 text-xs text-[#4d675f]">{OWN_CLAIM_PARTY_HINT}</p>
      {fromStory ? (
        <div className="mt-2 text-sm">
          {/* The story is in its box on this page: no quote under it (CaseQuestions.tsx's own offers do the same). */}
          <UseSuggestion offer={{ key: fromStory.offerKey, fact: null }} testId="own-claim-party-from-story" what={OWN_CLAIM_PARTY_OFFER(fromStory.name, PARTY_KIND_WORDS[fromStory.kind])} whatAttrs={{ "data-fact": "ownClaimParty" }} note={storyNoteWithoutQuote({ quote: fromStory.quote })}
            onUse={() => { for (const [id, value] of Object.entries(fromStory.answers)) type(id, value, true); }} />
        </div>
      ) : null}
      <div role="group" aria-label={PERSON_OR_COMPANY(OWN_CLAIM_PARTY_HEADING)} className="mt-2 flex flex-wrap gap-2 text-sm">
        {(["person", "company"] as const).map((choice) => (
          <button key={choice} type="button" data-testid={`own-claim-party-kind-${choice}`} aria-pressed={kind === choice} onClick={() => type(ownClaimPartyId("kind"), choice, true)} className="rounded-xl border border-[#2f7d67] px-3 py-1 font-semibold text-[#2f7d67] aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{PARTY_KIND_WORDS[choice]}</button>
        ))}
      </div>
      {names.map(input)}
      {kind ? (valueOf(ownClaimPartyId("alsoKnownAs")) || otherNameOpen ? input("alsoKnownAs") : <button type="button" data-testid="own-claim-party-also-known-as-open" className="mt-2 block text-left text-sm text-[#2f7d67] underline" onClick={() => setOtherNameOpen(true)}>{ALSO_KNOWN_AS_LABEL.add}</button>) : null}
      {ADDRESS.map(input)}
      {CONTACT.map(input)}
    </div>
  );
}
