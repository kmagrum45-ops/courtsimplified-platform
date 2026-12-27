/**
 * WHETHER THE PAPERS WERE HANDED TO THE PERSON (the owner's live test of S3, 27 Dec 2026, item 5 (a): "guidance filtered by
 * how they were served (handed personally -> no envelope/postmark or '20th day calendar note' items)").
 *
 * From the confirmed record only, never a new reading of the story: the method the step page or another place holds
 * (serviceMethod; the step page's own label for personal service is "Handed to me in person", deadlines/
 * serviceEffectiveDate.ts), else the events the person confirmed on page 2, whose label or quote says the claim or the papers
 * were handed to them (S3: "Handed a Plaintiff's Claim"), else the person's own story sentence that writes the served day they
 * confirmed (S3's saved case holds the day, November 2, 2026, and no events: "On November 2, 2026, I was handed a Plaintiff's
 * Claim ...").
 *
 * What it changes: the kind's evidence examples about how papers came by mail or courier (the envelope, its postmark, the
 * registered mail or courier slip) and the calendar note of the 20th day are not offered to a person who was handed the
 * papers (results/scResults.ts). It states no law and changes no deadline: the deadline engine counts from the served day.
 * Pure.
 */
import type { CaseFile } from "./caseFile";
import { findDates, isRealIsoDate } from "../dates";
import { sentences } from "../sentences";

type ServiceFile = Pick<CaseFile, "serviceMethod" | "readEvents" | "servedDate" | "claimAgainstYouServedDate" | "storyText">;

/** Handed over in person: the step page's "Handed to me in person", "handed", "personally served", "in person". */
const HANDED = /\b(?:handed|hand-delivered|personally served|served (?:on )?me (?:in person|personally)|in person|personal(?:ly)? service)\b/i;
/** The papers of a case: the claim, the court papers. */
const PAPERS = /\b(?:claim|papers|court documents?|summons|application|statement of claim)\b/i;

export function servedPersonallyOf(file: ServiceFile | null | undefined): boolean {
  if (!file) return false;
  const slot = file.serviceMethod;
  if (slot && slot.state === "answered" && !slot.removed && typeof slot.value === "string") return HANDED.test(slot.value) || slot.value === "personal";
  const handed = (words: unknown) => typeof words === "string" && HANDED.test(words) && PAPERS.test(words);
  if ((file.readEvents ?? []).some((event) => handed(event.label) || handed(event.quote))) return true;
  const days = [file.servedDate, file.claimAgainstYouServedDate].filter((slot) => slot?.state === "answered" && !slot.removed && typeof slot.value === "string" && isRealIsoDate(slot.value)).map((slot) => String(slot?.value));
  return days.length > 0 && sentences(file.storyText ?? "").some((sentence) => handed(sentence) && findDates(sentence).some((date) => date.precision === "day" && days.includes(date.iso)));
}

/**
 * An example that is about papers that came by mail or courier, or a note of the 20th day: not offered to a person who was
 * handed the papers (servedPersonallyOf). The library's own words (sc-defendant-side-1.ts "How the papers arrived": "The
 * envelope, with any postmark", "Registered mail or courier slip"; "Your dates": "A calendar note of the 20th day").
 */
const NOT_FOR_HANDED = /\b(?:envelope|postmark|registered mail|courier|delivery record|calendar note of the 20th day)\b/i;

export function exampleFitsService(file: ServiceFile | null | undefined, example: string): boolean {
  return !(NOT_FOR_HANDED.test(example) && servedPersonallyOf(file));
}
