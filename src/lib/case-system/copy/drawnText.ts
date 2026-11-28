/**
 * HOW STORED TEXT IS DRAWN (site owner, 28 Nov 2026: " -- " drawn as a dash; acceptance rule (c), 33 rows, every court).
 *
 * The catalogue, the stage map's cards and the library write a dash as " -- ". That text is matched word for word to its
 * sources, so it is not edited: it is drawn with a dash. One place does it for every screen (app/_components/DrawnDashes.tsx,
 * in the root layout), so no screen or court is missed. Pure. States no law.
 */
export const drawnDash = (text: string): string => text.replace(/(\S) -- (?=\S)/g, "$1 — ").replace(/ -- /g, " — ");
