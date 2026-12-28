/**
 * THE OTHER PARTY'S ADDRESS ON PAGE 2 AND THE CASE PAGE: HELD, OR THE STORY'S AS A SUGGESTION (owner, 14 Dec 2026, item 2;
 * places list docs/status/places/fix-other-party-address-shown.md).
 *
 * Live run 49201553087, T1, row TT1-06: the key /88 Barton Street East/ was not on "Your case, together". #779 offered the
 * address on page 1's Parties step only; page 2's other party line showed the name and nothing else, held or suggested.
 *
 * What it checks (no build, no browser, no model), on a T1-like story read by the checked reading (signed in):
 *   1. the name held, the address not: the suggestion is the story's street and city, in that order, for that party, and
 *      the province of that Ontario city, "ON" (round of 15 Dec 2026, E6: "Province isn't asked when the city is in Ontario");
 *   2. the name not yet held: no address is suggested (a Yes on an address never confirms the name, section 4);
 *   3. the street held: the city and province; street and city held: the province; all three held, or turned down: nothing;
 *   4. one Yes accepts each offer with the Parties step's own change (withOfferAccepted), so the address is held and the
 *      suggestion is gone;
 *   5. a guest's case (no reading): nothing;
 *   7. the province is offered only for an Ontario city on the site's list (isOntarioCity): never for Gatineau, never over a
 *      province the story writes, and with the city's own quote;
 *   6. reading the source: page 2 and the case page draw the suggestion through the one hook, and page 2 shows a held
 *      address with addressLine.
 *
 * What failure it catches: page 2 or the case page losing the address again, an address offered before the name is
 * confirmed, a held or turned-down detail offered again, or a page reading the address its own way.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { otherPartyAddressSuggestionOf, partiesRecordOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { storyPartyOffers, withOfferAccepted } from "../../src/lib/case-system/parties/parties";
import { isOntarioCity } from "../../src/lib/case-system/caseFile/factTypes";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? ` -- ${detail}` : ""}`);
}

const ID = "00000000-0000-4000-8000-000000000796";
const NAMED = "I bought a used car from Jordan Pell on August 15, 2026.";
const LIVES = "He lives at 88 Barton Street East in Hamilton.";
const STORY = `${NAMED} ${LIVES} The transmission failed and he owes me $4,500.`;
const STATED = [
  { fact: "otherParty", value: "Jordan Pell", quote: NAMED },
  { fact: "otherPartyStreet", value: "88 Barton Street East", quote: LIVES },
  { fact: "otherPartyCity", value: "Hamilton", quote: LIVES },
];
type Parties = { version: 1; list: Record<string, unknown>[]; declined: string[] };
const you = { id: "you", you: true, side: "yours", details: { firstName: "Test", lastName: "Person" }, unsure: [] };
const other = (details: Record<string, string>) => ({ id: "o1", side: "other", details: { fullName: "Jordan Pell", ...details }, unsure: [] });

function caseOf(parties: Parties) {
  const sections = { story: { text: STORY }, home: { readFrom: STORY, understood: { understanding: { stated: STATED, missing: [], kinds: [] } } }, "small-claims": { input: { yourRole: "plaintiff" } }, caseFile: { parties } };
  const file = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections } as unknown as Checkpoint }, "small-claims");
  return { file, sections: sections as Record<string, unknown> };
}
const suggested = (parties: Parties, signedIn = true) => { const { file, sections } = caseOf(parties); return otherPartyAddressSuggestionOf(file, sections, signedIn); };
const show = (offers: { detail: string; value: string }[]) => JSON.stringify(offers.map((offer) => `${offer.detail}=${offer.value}`));

// 1. The name held: the street and city, in order, for that party.
const nameHeld: Parties = { version: 1, list: [you, other({})], declined: [] };
const offers = suggested(nameHeld);
check("1. the name held: the story's street, city and the Ontario city's province are suggested, in that order", offers.length === 3 && offers[0].detail === "street" && offers[0].value === "88 Barton Street East" && offers[1].detail === "city" && offers[1].value === "Hamilton" && offers[2].detail === "province" && offers[2].value === "ON", show(offers));
check("1. each carries the story's sentence", offers.every((offer) => offer.quote === LIVES), JSON.stringify(offers.map((offer) => offer.quote)));

// 2. The name not held: nothing.
check("2. the name not yet held: no address is suggested", suggested({ version: 1, list: [you], declined: [] }).length === 0);

// 3. Held or turned down: not suggested again.
const streetHeld = suggested({ version: 1, list: [you, other({ street: "88 Barton Street East" })], declined: [] });
check("3. the street held: the city and its province are suggested, never the street", show(streetHeld) === JSON.stringify(["city=Hamilton", "province=ON"]), show(streetHeld));
const bothHeld = suggested({ version: 1, list: [you, other({ street: "88 Barton Street East", city: "Hamilton" })], declined: [] });
check("3. street and city held: only the province is suggested", show(bothHeld) === JSON.stringify(["province=ON"]), show(bothHeld));
check("3. all three held: nothing", suggested({ version: 1, list: [you, other({ street: "88 Barton Street East", city: "Hamilton", province: "ON" })], declined: [] }).length === 0);
check("3. both turned down: nothing", suggested({ ...nameHeld, declined: offers.map((offer) => offer.key) }).length === 0);

// 4. One Yes: each accepted with the Parties step's change; then nothing is suggested.
{
  const { file, sections } = caseOf(nameHeld);
  const accepted = offers.reduce((record, offer) => withOfferAccepted(record, offer, () => "new"), partiesRecordOf(file, sections));
  const held = accepted.list.find((party) => party.id === "o1");
  check("4. one Yes holds the street, city and province on the same party (no new party)", held?.details.street === "88 Barton Street East" && held.details.city === "Hamilton" && held.details.province === "ON" && accepted.list.filter((party) => party.side === "other").length === 1, JSON.stringify(accepted.list));
  check("4. after it, nothing is suggested", suggested({ version: 1, list: accepted.list as unknown as Record<string, unknown>[], declined: accepted.declined }).length === 0);
}

// 5. A guest: nothing.
check("5. a guest's case (no reading): nothing is suggested", suggested(nameHeld, false).length === 0);

// 6. The pages read it through the one hook.
{
  const code = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
  const together = code("app/builder/_flow/CaseTogether.tsx");
  const casePage = code("app/cases/_components/CaseFilePanel.tsx");
  const control = code("app/_components/OtherPartySuggestion.tsx");
  // One fact per line (owner, 15 Dec 2026): the address is its own line under the name, one component on both pages; no
  // page draws the address inside the name's line (T1's page 2 read "Jordan Pell Is this right? 88 Barton ..." as the name).
  // Page 2 reads its waiting offers through the one hook of the one confirmation (usePartiesToConfirm; T4 items 2 and 3, 20 Dec 2026).
  check("6. page 2 draws the address on its own line, through the one hook", /usePartiesToConfirm\(record\)/.test(together) && /<OtherPartyAddressLine key="address" file=\{record\} address=\{otherAddress\}/.test(together) && !/<OtherPartySuggestion address=/.test(together) && !/data-party-detail/.test(together));
  check("6. the case page draws the same line, through the same hook, and never repeats the name for it", /useOtherPartyAddressSuggestion\(file\)/.test(casePage) && /<OtherPartyAddressLine file=\{file\} address=\{addressSuggested\}/.test(casePage) && !/<OtherPartySuggestion address=/.test(casePage) && !/address-suggested/.test(casePage));
  // The held address comes from the one reader (storyLines.ts heldOtherAddresses, which writes it with the one address line;
  // the owner's batch of 28 Dec 2026, item 5): its values for one and for several parties are checked in test:case-file-details 7.
  check("6. the line shows a held address with the one address line, and the story's as the suggestion, under its own label", /export function OtherPartyAddressLine[\s\S]*heldOtherAddresses\(file\)[\s\S]*<OtherPartySuggestion address=\{address\}[\s\S]*OTHER_PARTY_ADDRESS_LABEL/.test(control) && /export function heldOtherAddresses[\s\S]*?addressLine\((?:own\()?other\.list\[0\]\)?\)/.test(code("src/lib/case-system/caseFile/storyLines.ts")));
  check("6. the address puts its question after the value; the name keeps it above", /askAfter=\{Boolean\(address\?\.length\)\}/.test(control));
  check("6. the hook reads the one owner", /otherPartyAddressSuggestionOf\(/.test(control));
}

// 7. The province: only an Ontario city's, never over one the story writes.
{
  check("7. Hamilton, London and \"London, ON\" are Ontario cities; Gatineau and Paris are not", isOntarioCity("Hamilton") && isOntarioCity("London") && isOntarioCity("London, ON") && !isOntarioCity("Gatineau") && !isOntarioCity("Paris") && !isOntarioCity(""));
  const record = { version: 1 as const, list: [], declined: [] };
  const read = (city: string, quote: string) => storyPartyOffers("", record as never, { value: "Jordan Pell", quote: NAMED }, { readDetails: { other: { city: { value: city, quote } } } });
  const gatineau = read("Gatineau", "He lives at 12 Rue Main in Gatineau.");
  check("7. a city outside Ontario: no province is offered", !gatineau.some((offer) => offer.detail === "province"), show(gatineau));
  const hamilton = read("Hamilton", LIVES);
  const province = hamilton.find((offer) => offer.detail === "province");
  check("7. an Ontario city: \"ON\" is offered for the same party, with the city's quote", province?.value === "ON" && province.quote === LIVES && province.party === hamilton.find((offer) => offer.detail === "city")?.party, show(hamilton));
  const written = storyPartyOffers("I am Test Person from Hamilton and I am suing Jordan Pell who lives at 88 Barton Street East, Gatineau, QC J8X 1A1.", record as never);
  check("7. a province the story writes is never replaced by ON", !written.some((offer) => offer.detail === "province" && offer.value === "ON" && offer.party !== "you"), show(written));
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nThe other party's address is shown on page 2 and the case page, held or suggested: every check passed.");
process.exit(failed ? 1 : 0);
