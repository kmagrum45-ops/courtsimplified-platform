/**
 * THE KIND THE RESULTS STEP SHOWS, FOR THE PERSON'S SIDE (moved here from scResults.ts on 14 Dec 2026 so the story fit,
 * results/storyFit.ts, reads the same kind and the same side's view as the results step, without a second copy).
 *
 * confirmedKindOf: the confirmed catalogue kind, or null (a proposal or a "not sure" shows nothing). viewForSide: the kind's
 * content for the person's side (intake/roleView.ts, the one place), and the record its conditions are read against: a
 * defence view's items wait on that view being the kind, which it is for the person being sued. Until 28 Nov 2026 the
 * results step drew the plaintiff's kind to both sides (196 of 196 kinds the same).
 */
import { confirmedKind, itemKey } from "../applicability/catalogueConditions";
import { respondsToTheCase, type CaseFile } from "../caseFile/caseFile";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { claimTypeForSide, kindForSide } from "../intake/roleView";
import { DEADLINE_LINE_ITEMS } from "../applicability/catalogueConditions.generated";

export function confirmedKindOf(record: CaseFile | null | undefined): string | null {
  const id = confirmedKind(record ?? null);
  return id && CLAIM_TYPES.some((type) => type.id === id && type.courtArea === "small-claims") ? id : null;
}

export function viewForSide(record: CaseFile, type: (typeof CLAIM_TYPES)[number]) {
  const responding = respondsToTheCase(record);
  const shown = claimTypeForSide(type, responding);
  return { responding, shown, against: shown.id === type.id ? record : { ...record, claimKind: { ...record.claimKind, value: shown.id } } };
}

type Consideration = (typeof CLAIM_TYPES)[number]["defendantConsiderations"][number];

/**
 * THE CONSIDERATIONS FOR THE PERSON'S SIDE, ONE LIST (round of 15 Dec 2026, A4). The view's own considerations; and for a
 * person being sued whose kind has no view written for them (the generic served view, roleView.ts kindForSide), also the
 * kind's own: what the person suing reads as "What the other side may raise" is, for the person being sued, what they may
 * be able to raise (T2, sued over a patio, was shown the served view's two points and none of the contractor kind's). A
 * kind's item that is a notice or time limit (a deadline line, results/deadlineLines.ts) is the person suing's and is not
 * added; nor is one whose words say "you" (written to the person suing: "The Defence says you were not in the pool", 2 of
 * 302 on 15 Dec 2026), which the person being sued would read as about themselves: left out until a version for them is
 * approved, never reworded here. Each with the kind it belongs to, whose conditions it is read by. Page 2 (scResults.ts)
 * and the story-fit list (storyFit.ts) both read this, so the fit chooses from the list page 2 draws.
 */
export function considerationsForSide(record: CaseFile, type: (typeof CLAIM_TYPES)[number]): { kindId: string; item: Consideration }[] {
  const { responding, shown } = viewForSide(record, type);
  const own = shown.defendantConsiderations.map((item) => ({ kindId: shown.id, item }));
  if (!responding || shown.id === type.id || !kindForSide(type.id, true).plaintiffOnlyHidden) return own;
  const deadlines = new Set<string>(DEADLINE_LINE_ITEMS);
  const ids = new Set(own.map((each) => each.item.id));
  const kinds = type.defendantConsiderations.filter((item) => !ids.has(item.id) && !deadlines.has(itemKey(type.id, "consideration", item.id)) && !speaksToPersonSuing(item));
  return [...own, ...kinds.map((item) => ({ kindId: type.id, item }))];
}

/** A kind's point written to the person suing: its words say "you" (considerationsForSide). */
export const speaksToPersonSuing = (item: Consideration): boolean => /\byou(?:r|rs|rself)?\b/i.test(`${item.name} ${item.plainExplanation} ${item.whenThisComesUp}`);
