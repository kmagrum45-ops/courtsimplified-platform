/**
 * Each box's section: the words printed above or beside it on its official PDF page, for a box whose label the form
 * shares with another box (site owner, 16 Dec 2026: 129 labels were shared, such as Small Claims 15A's three "Signature
 * of Deponent"). The label is shown with its section ("Signature of Deponent - Complete if affidavit is being
 * sworn or affirmed in person"), so each box reads differently. forms/boxLabel.ts does the joining.
 *
 * A section is the form's own words. The only words that are not printed are the owner's plain positions (16 Dec 2026):
 * "(line 1 of 3)" where the form prints identical lines or blocks, and "(tick box)" where a checkbox and its own text
 * line share a label. Labels show only on the site, never on the printed form. test:form-maps checks every other word of
 * a section is printed on the box's page.
 */
import type { BoxEntry } from "../formMap";

/** The boxes, each named in `sections` given its section: as a copy, so an entry shared by two boxes is never changed. */
export function withSections(sections: Readonly<Record<string, string>>, boxes: Record<string, BoxEntry>): Record<string, BoxEntry> {
  const unknown = Object.keys(sections).filter((box) => !(box in boxes));
  if (unknown.length) throw new Error(`a section for a box the map does not have: ${unknown.join(", ")}`);
  return Object.fromEntries(Object.entries(boxes).map(([box, entry]) => [box, box in sections ? { ...entry, section: sections[box] } : entry]));
}
