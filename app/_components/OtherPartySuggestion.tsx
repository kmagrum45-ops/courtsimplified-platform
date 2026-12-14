"use client";

/**
 * THE OTHER PARTY THE STORY NAMES, NOT YET CONFIRMED: ONE CONTROL, THE SAME WORDS ON EVERY PAGE (site owner, 8 Dec 2026,
 * decision 2; places list docs/status/places/fix-other-party-suggestion.md).
 *
 * Page 2, the case page and the Forms page draw the other party's line with this when the case holds no confirmed name:
 * the story's name (parties/otherPartySuggestion.ts otherPartySuggestionOf, the name page 1's Parties step offers), where it
 * came from, "Is this right?", and the three choices (UseSuggestion). Each choice makes the Parties step's own change to the
 * parties record (parties.ts withOfferAccepted / withOfferDeclined / withOfferUnsure): in the intake through the one writer
 * (caseWrite.ts writeParties), on a case page through POST /api/cases/facts `parties`. So one confirmation, anywhere, is what
 * every page reads (otherParty.ts otherPartyOf), and a form box fills only after it.
 *
 * The suggested name carries data-fact="otherParty": it is what the page shows for the other party until it is confirmed.
 */
import { useContext, useState } from "react";
import { useIntakeRecovery, useIntakeReviewView } from "./IntakeRecovery";
import { writeParties } from "./caseWrite";
import { UseSuggestion } from "./UseSuggestion";
import { authHeaders, CaseHomeContext } from "../cases/_components/CaseHomeContext";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { readCheckpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { otherPartyAddressSuggestionOf, otherPartySuggestionOf, partiesRecordOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { withOfferAccepted, withOfferDeclined, withOfferUnsure, type PartiesRecord, type PartyOffer } from "../../src/lib/case-system/parties/parties";
import { FROM_YOUR_STORY } from "../../src/lib/case-system/caseFile/storyOffers";
import { OTHER_PARTY_SUGGESTED_ASK } from "../../src/lib/case-system/copy/askCopy";
import { SAVE_FAILED } from "../../src/lib/case-system/copy/flowCopy";

const newId = () => `p-${Math.random().toString(36).slice(2, 10)}`;

/** The suggestion for this case file, as the page it is on reads it (the intake's checkpoint, or the open case's). */
export function useOtherPartySuggestion(file: CaseFile | null | undefined): PartyOffer | null {
  const recovery = useIntakeRecovery();
  const view = useIntakeReviewView();
  const home = useContext(CaseHomeContext);
  if (recovery) return otherPartySuggestionOf(file, view?.checkpoint.sections as Record<string, unknown> | undefined, Boolean(recovery.ownerId), view?.checkpoint.courtPath ?? file?.area);
  if (home && home.courtPath) {
    const master = (home.caseRecord.master_result ?? {}) as Record<string, unknown>;
    // A case page is only ever open signed in.
    return otherPartySuggestionOf(file, readCheckpoint(master.intakeCheckpoint, home.courtPath, home.caseRecord.id)?.sections as Record<string, unknown> | undefined, true, home.courtPath);
  }
  return null;
}

/**
 * The other party's address the story gives, not yet confirmed (owner, 14 Dec 2026, item 2), as the page it is on reads it:
 * parties/otherPartySuggestion.ts otherPartyAddressSuggestionOf, the Parties step's own offers.
 */
export function useOtherPartyAddressSuggestion(file: CaseFile | null | undefined): PartyOffer[] {
  const recovery = useIntakeRecovery();
  const view = useIntakeReviewView();
  const home = useContext(CaseHomeContext);
  if (recovery) return otherPartyAddressSuggestionOf(file, view?.checkpoint.sections as Record<string, unknown> | undefined, Boolean(recovery.ownerId), view?.checkpoint.courtPath ?? file?.area);
  if (home && home.courtPath) {
    const master = (home.caseRecord.master_result ?? {}) as Record<string, unknown>;
    return otherPartyAddressSuggestionOf(file, readCheckpoint(master.intakeCheckpoint, home.courtPath, home.caseRecord.id)?.sections as Record<string, unknown> | undefined, true, home.courtPath);
  }
  return [];
}

/**
 * The other party's name, or (`address`) their address, as a suggestion: one control, the same words. The address is its
 * offers' values on one line ("88 Barton Street East, Hamilton"); one Yes accepts each, one No turns each down, as the
 * Parties step's own choices. `quote`: the story's words the page has not quoted yet (flow/storyNotes.ts, rule (f)); ""
 * when it has, so the note says only where it came from. Left out: the offer's own sentence.
 */
export default function OtherPartySuggestion({ offer, address, quote }: { offer?: PartyOffer; address?: PartyOffer[]; quote?: string }) {
  const offers = address?.length ? address : offer ? [offer] : [];
  const first = offers[0];
  const quoted = quote ?? first?.quote ?? "";
  const recovery = useIntakeRecovery();
  const home = useContext(CaseHomeContext);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const save = async (change: (record: PartiesRecord) => PartiesRecord) => {
    setError("");
    if (recovery) {
      // The record as it is NOW (as the Parties step reads it), never the copy this line was drawn with.
      const checkpoint = recovery.getReview()?.checkpoint;
      if (!checkpoint) return;
      const latest = () => partiesRecordOf(caseFileOf(checkpoint, recovery.getSavedMaster() ?? undefined), checkpoint.sections as Record<string, unknown> | undefined);
      try { writeParties(recovery, change(latest())); } catch (problem) { setError((problem as Error).message); }
      return;
    }
    if (!home || !home.courtPath) return;
    setWorking(true);
    try {
      const master = (home.caseRecord.master_result ?? {}) as Record<string, unknown>;
      const checkpoint = readCheckpoint(master.intakeCheckpoint, home.courtPath, home.caseRecord.id);
      const sections = checkpoint?.sections as Record<string, unknown> | undefined;
      const headers = await authHeaders();
      if (!headers) { setError(SAVE_FAILED); return; }
      const response = await fetch("/api/cases/facts", { method: "POST", headers, body: JSON.stringify({ caseId: home.caseRecord.id, facts: [], parties: change(partiesRecordOf(caseFileOf(checkpoint, master), sections)) }) });
      if (!response.ok) { setError(SAVE_FAILED); return; }
      await home.reload();
    } catch {
      setError(SAVE_FAILED);
    } finally {
      setWorking(false);
    }
  };
  if (!first) return null;
  const id = address?.length ? "other-party-address-suggestion" : "other-party-suggestion";
  const each = (change: (record: PartiesRecord, item: PartyOffer) => PartiesRecord) => (record: PartiesRecord) => offers.reduce(change, record);
  return (
    <span className="block" data-testid={id}>
      <UseSuggestion
        offer={{ key: offers.map((item) => item.key).join("+"), fact: null, recordedBy: "screen" }}
        testId={`${id}-yes`}
        noTestId={`${id}-no`}
        unsureTestId={`${id}-unsure`}
        ask={OTHER_PARTY_SUGGESTED_ASK}
        what={offers.map((item) => item.value).join(", ")}
        // The name is what the page shows for the other party (data-fact); the address is a detail of that party, never read as the name.
        whatAttrs={address?.length ? { "data-party-detail": "address", "data-suggested": "yes" } : { "data-fact": "otherParty", "data-suggested": "yes" }}
        note={quoted ? `${FROM_YOUR_STORY} "${quoted}"` : FROM_YOUR_STORY.replace(/:$/, "")}
        working={working}
        onUse={() => void save(each((record, item) => withOfferAccepted(record, item, newId)))}
        onNo={() => void save(each((record, item) => withOfferDeclined(record, item)))}
        onUnsure={() => void save(each((record, item) => withOfferUnsure(record, item)))}
      />
      {error ? <span role="alert" data-testid={`${id}-error`} className="block text-sm text-red-800">{error}</span> : null}
    </span>
  );
}
