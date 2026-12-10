/**
 * WHERE THE CLAIM IS: THE ONE SOURCE OF THE COURT OFFICE (site owner, 1 Dec 2026, finding 5: stories 5 and 6 showed a
 * Kingston courthouse for a claim filed in Ottawa, because the office list was read from the city the person gave on the
 * home page, which is where they live).
 *
 * The court office of a case already started is the office the claim was filed at. It comes from one answer only: the
 * Questions page's "Which Small Claims court office is the claim filed at?" (questionBank.ts sc-court-office, fact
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

/** The Questions page's question for the court office (its answer is the one source). */
export const COURT_OFFICE_QUESTION = "sc-court-office";

/** The city of each saved Small Claims office, longest first (so "St. Catharines" is found before a shorter name in it). */
export const SMALL_CLAIMS_CITIES: readonly string[] = [
  ...new Set(
    COURT_LOCATIONS.filter((location) => location.services.some((service) => service.court === "small-claims"))
      .map((location) => location.address.map((line) => /^([^,]+),\s*Ontario\b/i.exec(line)?.[1]?.trim() ?? "").find(Boolean) ?? "")
      .filter(Boolean),
  ),
].sort((a, b) => b.length - a.length);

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
 * The office the next-step card shows for a step: on the filed-in-the-wrong-place step, where the claim belongs when the
 * reading stated it (`belongs`); otherwise, and on that step when no belongs-in city was stated, where it was filed. So the
 * card never says "not recorded" while the case page names the recorded office.
 */
export function stepOfficeOf(file: (OfficeFile & { readStated?: Partial<Record<string, { value: string }>> }) | null | undefined, stepId: string): { city: string; belongs: boolean } {
  const belongs = stepId === WRONG_PLACE_STEP ? rightCourtCityOf(file) : "";
  return belongs ? { city: belongs, belongs: true } : { city: courtCityOf(file), belongs: false };
}
