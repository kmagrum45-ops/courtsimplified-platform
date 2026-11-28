/**
 * HOW STORED TEXT IS DRAWN (site owner, 28 Nov 2026: " -- " drawn as a dash; acceptance rule (c), 33 rows, every court).
 *
 * The catalogue, the stage map's cards and the library write a dash as " -- ". That text is matched word for word to its
 * sources, so it is not edited: it is drawn with a dash. One place does it for every screen (app/_components/DrawnDashes.tsx,
 * in the root layout), so no screen or court is missed. Pure. States no law.
 */
export const drawnDash = (text: string): string => text.replace(/(\S) -- (?=\S)/g, "$1 — ").replace(/ -- /g, " — ");

/** A neutral citation ("2009 SCC 61"), with the commas that set it off. */
const NEUTRAL = /(,? ?)\b(\d{4} (?:SCC|ONCA|ONSC) \d+)\b(,?)/g;

/**
 * A decision's neutral citation once per page (acceptance rule (f), stories 3 and 7: "2009 SCC 61" five times). The first
 * item that cites it keeps it whole; a later one keeps the decision's name ("Grant v. Torstar Corp.") without repeating the
 * citation. Only a citation set off after the name is left out; nothing else is reworded. `shown` carries across items.
 */
export function citationOnce(text: string, shown: Set<string>): string {
  return text.replace(NEUTRAL, (whole, before: string, citation: string, after: string, at: number) => {
    if (!shown.has(citation)) { shown.add(citation); return whole; }
    if (!before.startsWith(",")) return whole;
    // "In Grant v. Torstar Corp., 2009 SCC 61, the Supreme Court" keeps the comma that closes "In ...".
    const opening = /(?:^|[.!?] )In [A-Z][^,]{0,120}$/.test(text.slice(Math.max(0, at - 140), at));
    return after && opening ? "," : "";
  });
}
