/**
 * RECORDED CORRECTIONS TO OFFICIAL TEXT (owner's round of 18 Dec 2026, E12). An official page can carry a plain typo. The
 * saved page text and the data copied from it keep the page's own words; what is SHOWN is corrected only by a row here,
 * which records the page's text beside the correction and why. The court-locations check (test:court-locations) allows a
 * shown value that differs from its page only through a row of this list, and fails on a row no page needs.
 */
export type RecordedCorrection = {
  /** Exactly as the official page writes it. */
  source: string;
  /** What the site shows instead. */
  shown: string;
  /** The saved page texts it was read on (docs/sources/...). */
  pages: string[];
  why: string;
};

export const RECORDED_CORRECTIONS: readonly RecordedCorrection[] = [
  {
    source: "N0G 2VO",
    shown: "N0G 2V0",
    pages: ["docs/sources/court-locations/walkerton.txt", "docs/sources/court-locations/ontario-ca/7019-walkerton-207-cayley-st-po-box-39.txt"],
    why: "A Canadian postal code is letter, digit, letter, then digit, letter, digit: its last character is the digit zero. Both official pages for the Walkerton courthouse write the letter O.",
  },
];

/** The text with every recorded correction applied (the page's own words otherwise). */
export function corrected(text: string): string {
  return RECORDED_CORRECTIONS.reduce((value, row) => value.split(row.source).join(row.shown), text);
}
