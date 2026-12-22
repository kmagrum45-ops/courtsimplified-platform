/**
 * A PARTY'S PROVINCE: ONE STORED VALUE, PRINTED ONE WAY (site owner's fix list of 22 Dec 2026, item 7: "one picker, one
 * stored value, printed the same way for every party on every form"; places list docs/status/places/fix-one-province.md).
 * T5's run 50957001914 printed the person's province "ON" and Natalie's "Ontario" on the same Form 7A: the code reader
 * stored the code, the story reading kept the words as written.
 *
 * The one value is the two-letter code an address in Canada is written with ("ON", "QC", "BC"), for the 13 provinces and
 * territories, from any way an address writes one ("Ontario", "Ont.", "Que.", "Québec", "B.C."). A place outside Canada
 * is kept as written. Every reader, offer, form box and address line calls provinceCode; the picker
 * (app/_components/ProvincePicker.tsx) lists PROVINCES. npm run test:one-province.
 *
 * About a party's address only: the case's court location (`location.province`) is where the case is heard, not this.
 * Pure. States no law.
 */

/** The 13 provinces and territories: the code stored, the name the picker shows. */
export const PROVINCES: readonly { code: string; name: string }[] = [
  { code: "AB", name: "Alberta" },
  { code: "BC", name: "British Columbia" },
  { code: "MB", name: "Manitoba" },
  { code: "NB", name: "New Brunswick" },
  { code: "NL", name: "Newfoundland and Labrador" },
  { code: "NT", name: "Northwest Territories" },
  { code: "NS", name: "Nova Scotia" },
  { code: "NU", name: "Nunavut" },
  { code: "ON", name: "Ontario" },
  { code: "PE", name: "Prince Edward Island" },
  { code: "QC", name: "Quebec" },
  { code: "SK", name: "Saskatchewan" },
  { code: "YT", name: "Yukon" },
];

/** Other ways an address writes a province, beyond its code and its name. */
const ALSO: Readonly<Record<string, readonly string[]>> = {
  AB: ["alta"], BC: ["b.c"], MB: ["man"], NL: ["newfoundland", "nfld"], NT: ["n.w.t", "nwt"], ON: ["ont"],
  PE: ["pei", "p.e.i"], QC: ["que", "québec", "pq"], SK: ["sask"], YT: ["yukon territory"],
};

const WRITTEN = new Map<string, string>(PROVINCES.flatMap(({ code, name }) => [code, name, ...(ALSO[code] ?? [])].map((word) => [word.toLowerCase(), code] as [string, string])));

/** The words as an address writes them, matched: case, spaces and a final full stop do not count. */
const key = (written: string) => written.replace(/\s+/g, " ").trim().replace(/\.$/, "").toLowerCase();

/** The province's code ("Ontario", "Ont.", "on" are ON); a place outside Canada as written; "" for nothing. */
export function provinceCode(written: string | null | undefined): string {
  const words = (written ?? "").replace(/\s+/g, " ").trim();
  return WRITTEN.get(key(words)) ?? words;
}

/**
 * The ways a province is written inside an address in a story, as a regular-expression alternation: codes in capitals
 * and names capitalised only, so "Ottawa, on Monday" is never read as a province (parties.ts reads "street, city,
 * PROVINCE postal code" with it; moved here word for word from parties.ts, 22 Dec 2026).
 */
export const PROVINCE_IN_ADDRESS = String.raw`ON|Ont\.?|Ontario|QC|Qc|Que\.?|Québec|Quebec|AB|Alta\.?|Alberta|BC|B\.C\.|British Columbia|MB|Man\.?|Manitoba|NB|New Brunswick|NL|Newfoundland and Labrador|NS|Nova Scotia|PE|PEI|Prince Edward Island|SK|Sask\.?|Saskatchewan|NT|Northwest Territories|NU|Nunavut|YT|Yukon`;
const WHOLE_PROVINCE = new RegExp(`^(?:${PROVINCE_IN_ADDRESS})$`);

/** True when the words, as written, are a province (the story reading's check that a value it read is one). */
export const isProvinceWord = (written: string | null | undefined): boolean => WHOLE_PROVINCE.test((written ?? "").trim());

/** A place's name without an Ontario word after it ("Ottawa, ON", "Ottawa Ontario", "Ottawa,Ont." are "Ottawa"). */
export const withoutOntario = (place: string): string => place.replace(/(?:\s*,\s*|\s+)(?:on|ont\.?|ontario)$/i, "").trim();

/** True when the words name Ontario. */
export const isOntario = (written: string | null | undefined): boolean => provinceCode(written) === "ON";

/** The name the picker shows for a stored code; a place outside Canada as written. */
export const provinceName = (code: string | null | undefined): string => PROVINCES.find((item) => item.code === provinceCode(code))?.name ?? (code ?? "").trim();

