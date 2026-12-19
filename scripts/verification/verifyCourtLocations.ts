/**
 * Every courthouse address and contact shown is on the court's own page.
 *
 * COSTS NOTHING. Reads src/lib/content-library/courts/courtLocations.json and
 * the saved page text in docs/sources/court-locations/.
 *
 * WHAT FAILURE THIS CATCHES:
 *   - a name, address line, email, phone number or event label that is not
 *     on the saved text of that location's page (a typo, a stale value, or a
 *     value copied from the wrong location);
 *   - a location with no address, or a court listed with no contact;
 *   - a location whose saved page text is missing;
 *   - a shown value that differs from its page other than by a recorded correction (recordedCorrections.ts, E12: the
 *     Walkerton postal code "N0G 2VO" on both official pages, shown "N0G 2V0"), or a recorded correction no page needs;
 *   - a URL that is not the court's own ontariocourts.ca location page;
 *   - an Ontario Court of Justice city or email that is not on the court's
 *     courthouse email page as saved, or a courthouse with no email.
 *
 * Run: node --import tsx scripts/verification/verifyCourtLocations.ts
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { COURT_LOCATIONS, OCJ_COURTHOUSES } from "../../src/lib/content-library/courts/courtLocations";
import { RECORDED_CORRECTIONS } from "../../src/lib/content-library/courts/recordedCorrections";

/** The value as its page writes it: each recorded correction undone. */
const asOnPage = (value: string) => RECORDED_CORRECTIONS.reduce((text, row) => text.split(row.shown).join(row.source), value);

let failures = 0;
function check(name: string, ok: boolean, detail?: string): void {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

const norm = (text: string) => text.replace(/\s+/g, " ").trim();
let problems = 0;
for (const location of COURT_LOCATIONS) {
  const file = path.join(process.cwd(), "docs/sources/court-locations", `${location.slug}.txt`);
  if (!existsSync(file)) {
    problems += 1;
    console.log(`      ${location.slug}: saved page text missing`);
    continue;
  }
  const page = norm(readFileSync(file, "utf8"));
  const values = [
    location.name,
    ...location.address,
    ...location.services.flatMap((service) => [
      ...service.address,
      ...service.contacts.flatMap((contact) => [contact.event, contact.email, contact.phone]),
    ]),
  ].filter((value): value is string => Boolean(value));
  for (const value of values) {
    if (!page.includes(norm(value)) && !page.includes(norm(asOnPage(value)))) {
      problems += 1;
      console.log(`      ${location.slug}: not on its page — "${value}"`);
    }
  }
  if (location.address.length === 0) {
    problems += 1;
    console.log(`      ${location.slug}: no address`);
  }
  for (const service of location.services) {
    if (service.contacts.length === 0) {
      problems += 1;
      console.log(`      ${location.slug}: ${service.court} listed with no contact`);
    }
  }
  if (location.url !== `https://www.ontariocourts.ca/scj/locations/${location.slug}/`) {
    problems += 1;
    console.log(`      ${location.slug}: unexpected URL ${location.url}`);
  }
}
check(`every value for ${COURT_LOCATIONS.length} courthouses is on the court's own page`, problems === 0, `${problems} problem(s)`);
const ocjPage = norm(readFileSync(path.join(process.cwd(), "docs/sources/court-locations/ocj-courthouse-email-addresses.txt"), "utf8"));
const ocjProblems = OCJ_COURTHOUSES.flatMap((c) =>
  [c.region, c.city, ...c.emails].filter((value) => !ocjPage.includes(norm(value))).map((value) => `${c.city}: "${value}"`),
).concat(OCJ_COURTHOUSES.filter((c) => c.emails.length === 0).map((c) => `${c.city}: no email`));
for (const problem of ocjProblems) console.log(`      OCJ ${problem}`);
check(`every value for ${OCJ_COURTHOUSES.length} Ontario Court of Justice courthouses is on the court's page`, ocjProblems.length === 0 && OCJ_COURTHOUSES.length > 0);
check("at least one location per court type", ["small-claims", "civil", "family"].every((court) =>
  COURT_LOCATIONS.some((location) => location.services.some((service) => service.court === court))));

console.log("");
// E12: every recorded correction is written on each page it names (so it is needed), and its shown text is what the site
// shows for that place (the loader applies it).
const unneeded = RECORDED_CORRECTIONS.flatMap((row) => row.pages.filter((page) => !existsSync(page) || !norm(readFileSync(page, "utf8")).includes(norm(row.source))).map((page) => `"${row.source}" is not on ${page}`));
check("every recorded correction is on each official page it names", unneeded.length === 0, unneeded.join("; "));
const walkerton = COURT_LOCATIONS.find((location) => location.slug === "walkerton");
check("the Walkerton courthouse shows its postal code as N0G 2V0, never N0G 2VO", Boolean(walkerton) && walkerton!.address.some((line) => line.includes("N0G 2V0")) && !JSON.stringify(walkerton).includes("N0G 2VO"));
console.log(failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`);
process.exitCode = failures === 0 ? 0 : 1;
