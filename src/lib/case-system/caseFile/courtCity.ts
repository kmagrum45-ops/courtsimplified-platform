/**
 * WHERE THE CLAIM IS: THE ONE SOURCE OF THE COURT OFFICE (site owner, 1 Dec 2026, finding 5: stories 5 and 6 showed a
 * Kingston courthouse for a claim filed in Ottawa, because the office list was read from the city the person gave on the
 * home page, which is where they live).
 *
 * The court office of a case already started is the office the claim was filed at. It comes from one answer only: the
 * Questions page's "Which court office is the claim filed at?" (questionBank.ts sc-court-office, fact
 * courtLocation), which the story answers when it says where the claim was filed ("I filed a claim ... in Ottawa";
 * flow/storyAnswers.ts holds it), and the person answers otherwise. Never the city where the person lives: the person's own
 * address keeps that city (parties.ts withStartLocation), and the two are never mixed.
 *
 * Only cities with a Small Claims office in the courts' own saved location pages (courts/courtLocations.ts) are read, so a
 * word that is not a court's city is never taken for one. Pure. States no law.
 */
import { COURT_LOCATIONS } from "../../content-library/courts/courtLocations";
import { isUnsureAnswer } from "./unsureAnswer";
import type { CaseFile } from "./caseFile";
import { storyReadOf } from "../flow/storyStated";
import { sentences } from "../sentences";
import { choosesOfficeToFile, contextOfFile } from "./factRegistry";

/** The Questions page's question for the court office (its answer is the one source). */
export const COURT_OFFICE_QUESTION = "sc-court-office";

/**
 * A Small Claims office in the courts' own saved location pages (courts/courtLocations.ts, the 59 Small Claims locations,
 * each in a city of its own): the city (what the court office answer keeps), the location's name, the Small Claims
 * service's address (the building's when the service gives none) and its General Inquiries phone, or null when the page
 * lists none. Round of 10 Dec 2026, Part 4.6: the list page 1 offers, and the court boxes of every Small Claims form.
 */
export type SmallClaimsOffice = { city: string; name: string; address: string[]; phone: string | null; url: string; slug: string };

const cityOfAddress = (lines: readonly string[]) => lines.map((line) => /^([^,]+),\s*Ontario\b/i.exec(line)?.[1]?.trim() ?? "").find(Boolean) ?? "";

/** Every saved Small Claims office, by city (A to Z). */
export const SMALL_CLAIMS_OFFICES: readonly SmallClaimsOffice[] = COURT_LOCATIONS.flatMap((location) => {
  const service = location.services.find((each) => each.court === "small-claims");
  const city = cityOfAddress(location.address);
  if (!service || !city) return [];
  const phone = service.contacts.find((contact) => contact.event === "General Inquiries" && contact.phone)?.phone ?? service.contacts.find((contact) => contact.phone)?.phone ?? null;
  return [{ city, name: location.name, address: service.address.length ? service.address : location.address, phone, url: location.url, slug: location.slug }];
}).sort((a, b) => a.city.localeCompare(b.city));

/** The city of each saved Small Claims office, longest first (so "St. Catharines" is found before a shorter name in it). */
export const SMALL_CLAIMS_CITIES: readonly string[] = [...new Set(SMALL_CLAIMS_OFFICES.map((office) => office.city))].sort((a, b) => b.length - a.length);

const sameCity = (a: string, b: string) => a.trim().toLowerCase().replace(/’/g, "'") === b.trim().toLowerCase().replace(/’/g, "'");

/** The saved Small Claims office of a city ("Hamilton"), or null when the city has none of its own (never a guessed one). */
export function smallClaimsOfficeOf(city: string): SmallClaimsOffice | null {
  if (!city?.trim()) return null;
  return SMALL_CLAIMS_OFFICES.find((office) => sameCity(office.city, city)) ?? null;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/’/g, "['’]");
/** Any saved Small Claims city, as a whole word. */
export const COURT_CITY_WORDS = SMALL_CLAIMS_CITIES.map(escape).join("|");
const CITY = new RegExp(`(?<![\\p{L}])(${COURT_CITY_WORDS})(?![\\p{L}])`, "iu");

/** The saved court city named in some words ("Ottawa", "the Ottawa Small Claims Court, 161 Elgin St."), or null. */
export function courtCityIn(words: string): string | null {
  const found = CITY.exec(words ?? "");
  if (!found) return null;
  return SMALL_CLAIMS_CITIES.find((city) => city.toLowerCase().replace(/’/g, "'") === found[1].toLowerCase().replace(/’/g, "'")) ?? null;
}

/**
 * THE COURT OFFICE THE STORY NAMES, READ BY CODE FROM THE OFFICIAL LIST (build spec s. 3, site owner, 22 Dec 2026: "Code
 * first, instantly: ... court office names from the official list"). T4, T5 and F-1 write "I want to file at the Small Claims
 * Court in Barrie / Ottawa / Kingston", S1, S2 and S4 "I want to file in Oshawa / Toronto / London", S3 "a Plaintiff's Claim
 * ... from the Small Claims Court in Hamilton"; page 1 asked every one of them which office. A saved Small Claims city is the
 * court's when its sentence writes it right after a court ("the Small Claims Court in Kingston", "the court in Ottawa", "the
 * courthouse at Barrie") or just before one ("the Ottawa Small Claims Court"), or right after filing or starting the claim
 * "in" or "at" it ("file in Oshawa", "filed it at the Toronto ..."). A street named Court ("12 Oak Court, Ottawa") is not a
 * court: "Court" counts only lower case, as "courthouse", or after "Claims", "Superior", "Justice", "Family" or "the".
 * The quote is the whole sentence, taken by code. Two different cities named so: null (never chosen between). States no law.
 */
const COURT_NAMED = String.raw`(?:(?<![\p{L}])(?:court(?:house)?|courthouse)|(?:Claims|Superior|Justice|Family|the|The)\s+Court(?:house)?)(?![\p{L}])`;
const COURT_THEN_CITY = new RegExp(String.raw`${COURT_NAMED}(?:\s+(?:office|location))?\s+(?:in|at|of)\s+(?:the\s+)?(${COURT_CITY_WORDS})(?![\p{L}])`, "u");
const CITY_THEN_COURT = new RegExp(String.raw`(?<![\p{L}])(${COURT_CITY_WORDS})\s+(?:Small\s+Claims\s+Court(?:house)?|court(?:house)?|Courthouse)(?![\p{L}])`, "u");
const FILE_THEN_CITY = new RegExp(String.raw`(?<![\p{L}])(?:file|filed|filing|start|started|starting|issue|issued)(?![\p{L}])(?:\s+(?:it|my|our|the|a|this|claim|case))*\s+(?:in|at)\s+(?:the\s+)?(${COURT_CITY_WORDS})(?![\p{L}])`, "iu");

function courtOfficeNamedIn(story: string): { city: string; quote: string } | null {
  const found: { city: string; quote: string }[] = [];
  for (const sentence of sentences(story ?? "")) {
    // Every court city the sentence names so ("I filed a claim in Ottawa and the clerk told me it should have been filed in
    // Kingston" names two: neither is held).
    for (const pattern of [COURT_THEN_CITY, CITY_THEN_COURT, FILE_THEN_CITY]) {
      for (const match of sentence.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))) {
        const city = courtCityIn(match[1]);
        if (city) found.push({ city, quote: sentence.trim() });
      }
    }
  }
  const cities = new Set(found.map((item) => item.city));
  return cities.size === 1 ? found[0] : null;
}

/** The rules layer's facts with the court office the story names added where they hold none (courtOfficeNamedIn). Called
 *  only by flow/storyStated.ts storyReadOf, the one place (the reading's court office wins over it there). */
export function withCourtOfficeNamed<T extends Record<string, unknown>>(facts: T, story: string): T & { courtLocation?: { value: string; quote: string } } {
  if (facts.courtLocation) return facts;
  const office = courtOfficeNamedIn(story);
  return office ? { ...facts, courtLocation: { value: office.city, quote: office.quote } } : facts;
}

/** The step of a claim filed in the wrong place (stageMap.ts), where the office list is where the claim belongs. */
export const WRONG_PLACE_STEP = "both:filed-in-wrong-place";

/** Where the claim belongs, when the story says it was filed in the wrong place: the city the AI reading stated
 *  (rightCourtLocation, kept by readingStated.ts only as a saved court city written in its quote), or "". */
export function rightCourtCityOf(file: { readStated?: Partial<Record<string, { value: string }>>; storyText?: string; savedStory?: string } | null | undefined): string {
  // Through the one owner of what the story states (flow/storyStated.ts storyReadOf: the reading first, the rules second),
  // never the reading's facts read here directly (site owner, 8 Dec 2026, answer 1; test:one-decider source-read).
  const said = storyReadOf(file as CaseFile | null | undefined)?.rightCourtLocation?.value;
  return typeof said === "string" ? courtCityIn(said) ?? "" : "";
}

/** Whether some words write this city as a whole word (anywhere: a sentence may name two cities). */
export function writesCity(words: string, city: string): boolean {
  if (!city) return false;
  return new RegExp(`(?<![\\p{L}])${escape(city)}(?![\\p{L}])`, "iu").test(words ?? "");
}

/**
 * THE ONE READING OF THE COURT OFFICE THE CASE HOLDS (Round 20, fact "court office"; places list
 * docs/status/places/fix-court-office-one-owner.md). Every page, form box, PDF and AI fact list reads the office here:
 *  - `held`: the record holds an answer to the court office question (words, or "not sure");
 *  - `notKnown`: the person said they are not sure (or emptied the answer);
 *  - `city`: the saved Small Claims city the answer names, or "" (the office list's key; never the person's home city);
 *  - `words`: what every page shows for the office: the city when the answer names one, else the person's own words.
 */
export type CourtOfficeHeld = { held: boolean; notKnown: boolean; city: string; words: string };

type OfficeFile = Pick<CaseFile, "answers" | "unknownQuestions">;

export function courtOfficeOf(file: OfficeFile | null | undefined): CourtOfficeHeld {
  const answer = file?.answers?.[COURT_OFFICE_QUESTION];
  const unsure = file?.unknownQuestions?.includes(COURT_OFFICE_QUESTION) ?? false;
  if (!file || (answer === undefined && !unsure)) return { held: false, notKnown: false, city: "", words: "" };
  const typed = typeof answer === "string" ? answer.trim() : "";
  if (unsure || !typed || isUnsureAnswer(typed)) return { held: true, notKnown: true, city: "", words: "" };
  const city = courtCityIn(typed) ?? "";
  return { held: true, notKnown: false, city, words: city || typed };
}

/** The court office's city for this case: the owner's city (courtOfficeOf), "" when the answer names no saved court city. */
export function courtCityOf(file: OfficeFile | null | undefined): string {
  return courtOfficeOf(file).city;
}

/**
 * The Small Claims office the case holds, with its address and phone from the courts' own location list; null while no saved
 * office is named. The one place: the forms' court office boxes (forms/mapHelpers.ts) and the case file's "Court office
 * address" line (storyLines.ts heldExtraLines; owner's round of 18 Dec 2026, E7).
 */
export function heldSmallClaimsOffice(file: OfficeFile | null | undefined): SmallClaimsOffice | null {
  return smallClaimsOfficeOf(courtCityOf(file));
}

/**
 * The office the next-step card shows for a step: on the filed-in-the-wrong-place step, where the claim belongs when the
 * reading stated it (`belongs`); otherwise, and on that step when no belongs-in city was stated, where it was filed. So the
 * card never says "not recorded" while the case page names the recorded office. `willFile`: nothing is filed yet and the person
 * is bringing the case (factRegistry.ts choosesOfficeToFile, the one owner), so the card says where they will file, never
 * "the claim is filed in" (owner's fix list of 22 Dec 2026, item 8).
 */
export function stepOfficeOf(file: (OfficeFile & { readStated?: Partial<Record<string, { value: string }>> }) | null | undefined, stepId: string): { city: string; belongs: boolean; willFile: boolean } {
  const belongs = stepId === WRONG_PLACE_STEP ? rightCourtCityOf(file) : "";
  return belongs ? { city: belongs, belongs: true, willFile: false } : { city: courtCityOf(file), belongs: false, willFile: stepId !== WRONG_PLACE_STEP && choosesOfficeToFile(contextOfFile(file)) };
}
