/**
 * THE NAME OF EACH KEY DATE ON A PAGE (dates job, 7 Dec 2026): a page that shows a date puts data-fact="dates" and data-slot=<this name> on
 * the element holding its words, so the agreement check can compare one date's words across pages. The slot names are the check's own:
 * "served" (the day papers were served), "happened" (when it happened), "issued" (the date on the issued claim). A deadline is "deadline".
 * One function reads the fact names, so no page keeps a list of its own. Pure; imports nothing.
 */
export type DateSlot = "served" | "happened" | "issued" | "deadline";

const BY_FACT: Readonly<Record<string, DateSlot>> = {
  servedDate: "served",
  defendantsClaimServedDate: "served",
  whenHappened: "happened",
  claimIssuedDate: "issued",
};

/** The date slot a case-file fact is shown as, or null when the fact is not one of the key dates. */
export function dateSlotOf(fact: string): DateSlot | null {
  return BY_FACT[fact] ?? null;
}
