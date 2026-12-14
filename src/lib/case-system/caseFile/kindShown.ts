/**
 * THE KIND OF CLAIM'S SHOWN NAME, THE ONE OWNER (site owner, 10 Dec 2026, round 3.5). Every screen that shows the kind the
 * case holds reads it here: the Case file and the Overview (caseFile.ts claimKindOf), the confirmed kind on the Case file
 * (storyLines.ts caseFileKindWords), the review page (flow/reviewLines.ts) and the Overview's chosen kind
 * (IntelligenceOverviewPanel.tsx). Lists to choose a kind from keep every kind's full library name.
 *
 * In order: the kind as this side reads it (roleView.ts kindForSide); a combined kind (copy/kindNames.ts) by the part the
 * story fit named for the kind the case holds and its story now (results/storyFit.ts storyFitParts, from the one small AI
 * call after the kind is set; site owner, 14 Dec 2026, round 3.5: until then the main reading's kindPart fact, which is
 * deleted), checked by kindPart.ts when the fit was made; a
 * side-chosen kind by the person's side (the construction lien and relocation kinds: Civil and Family library kinds no case can
 * hold yet, so not covered yet on any screen; site owner's answer 3, 11 Dec 2026: their own later PR), and before the side is
 * known its approved neutral name; else the approved neutral name (copy/kindNames.ts KIND_NEUTRAL_NAMES, approved 12 Dec 2026);
 * else the library name, unchanged. Display only: `neutral` false leaves the neutral name out, for the words sent to the
 * AI (caseFile.ts ClaimKindHeld.aiWords; separate review of #771, 13 Dec 2026: the AI had been sent "A card refused" for
 * the gift-card kind and lost the detail it searches the law with);
 * the kind id and the library entry are never changed.
 */
import { CLAIM_TYPES } from "../intake/claimTypes";
import { kindForSide } from "../intake/roleView";
import { KIND_NEUTRAL_NAMES, KIND_PARTS, type KindParts } from "../copy/kindNames";
import { storyFitParts } from "../results/storyFit";
import { bringsTheCase, respondsToTheCase, type CaseFile } from "./caseFile";

const libraryName = (id: string) => CLAIM_TYPES.find((claimType) => claimType.id === id)?.name ?? null;

/** A side-chosen kind by the side the case holds: the first part for the person bringing the case, the second for the
 * person responding; null while the side is not known. */
export function partForSide(entry: KindParts, file: CaseFile | null | undefined): string | null {
  if (!file) return null;
  return respondsToTheCase(file) ? entry.parts[1] ?? null : bringsTheCase(file) ? entry.parts[0] ?? null : null;
}

/**
 * One named part is shown by its approved name; two parts or more by the library name. A joined line ("A flight delayed or a
 * flight cancelled") is wording the site owner never approved (the approved draft names each part alone), so it is never
 * made here (separate review of the kind short names, 11 Dec 2026).
 */
function partsLine(names: string[], library: string): string {
  return names.length === 1 ? names[0] : library;
}

/**
 * The name shown for a kind this case holds or is offered. `asSide` false keeps the kind the person picked (a confirmed
 * kind is shown by its own name, never the other side's view: storyLines.ts caseFileKindWords). Null for an unknown id.
 */
export function kindShownName(file: CaseFile | null | undefined, kindId: string, asSide = true, neutral = true): string | null {
  const responding = file ? respondsToTheCase(file) : false;
  const sideId = asSide ? kindForSide(kindId, responding).kindId ?? kindId : kindId;
  const shownId = libraryName(sideId) ? sideId : kindId;
  const library = libraryName(shownId);
  if (!library) return null;
  const entry = KIND_PARTS[shownId];
  if (!entry) return library;
  // A side-chosen kind: the part for the side; before the side is known, the approved neutral name (owner, 12 Dec 2026).
  if (entry.bySide) return partForSide(entry, file) ?? (neutral ? KIND_NEUTRAL_NAMES[shownId] : undefined) ?? library;
  const parts = storyFitParts(file, shownId);
  if (parts) return partsLine(parts.map((part) => entry.parts[part - 1]), library);
  return (neutral ? KIND_NEUTRAL_NAMES[shownId] : undefined) ?? library;
}
