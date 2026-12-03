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
export function rightCourtCityOf(file: { readStated?: Partial<Record<string, { value: string }>> } | null | undefined): string {
  const said = file?.readStated?.rightCourtLocation?.value;
  return said ? courtCityIn(said) ?? "" : "";
}

/** Whether some words write this city as a whole word (anywhere: a sentence may name two cities). */
export function writesCity(words: string, city: string): boolean {
  if (!city) return false;
  return new RegExp(`(?<![\\p{L}])${escape(city)}(?![\\p{L}])`, "iu").test(words ?? "");
}

/** The court office's city for this case: the answer to the court office question, when it names a saved court city. */
export function courtCityOf(file: Pick<CaseFile, "answers" | "unknownQuestions"> | null | undefined): string {
  if (!file || file.unknownQuestions?.includes(COURT_OFFICE_QUESTION)) return "";
  const answer = file.answers?.[COURT_OFFICE_QUESTION]?.trim() ?? "";
  if (!answer || isUnsureAnswer(answer)) return "";
  return courtCityIn(answer) ?? "";
}
