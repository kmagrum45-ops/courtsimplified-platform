/**
 * THE KIND THE RESULTS STEP SHOWS, FOR THE PERSON'S SIDE (moved here from scResults.ts on 14 Dec 2026 so the story fit,
 * results/storyFit.ts, reads the same kind and the same side's view as the results step, without a second copy).
 *
 * confirmedKindOf: the confirmed catalogue kind, or null (a proposal or a "not sure" shows nothing). viewForSide: the kind's
 * content for the person's side (intake/roleView.ts, the one place), and the record its conditions are read against: a
 * defence view's items wait on that view being the kind, which it is for the person being sued. Until 28 Nov 2026 the
 * results step drew the plaintiff's kind to both sides (196 of 196 kinds the same).
 */
import { confirmedKind } from "../applicability/catalogueConditions";
import { respondsToTheCase, type CaseFile } from "../caseFile/caseFile";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { claimTypeForSide } from "../intake/roleView";

export function confirmedKindOf(record: CaseFile | null | undefined): string | null {
  const id = confirmedKind(record ?? null);
  return id && CLAIM_TYPES.some((type) => type.id === id && type.courtArea === "small-claims") ? id : null;
}

export function viewForSide(record: CaseFile, type: (typeof CLAIM_TYPES)[number]) {
  const responding = respondsToTheCase(record);
  const shown = claimTypeForSide(type, responding);
  return { responding, shown, against: shown.id === type.id ? record : { ...record, claimKind: { ...record.claimKind, value: shown.id } } };
}
