/**
 * THE CASE FILE WITH WHAT THE STORY STATES, FOR EVERY SCREEN (2 Dec 2026). The case file (caseFile.ts caseFileOf) plus the
 * story's facts as stated in the story (flow/storyStated.ts withStoryStated: the rules reader, and for a signed-in person the
 * AI reading's checked facts) and the person's choices on the story's offers. Page 1 (useFlowRecord), page 2's next-step
 * card (app/builder/page.tsx) and the case page (app/cases/[id]/page.tsx) all read the case through this one function.
 *
 * WHY: page 2's next-step card was given caseFileOf alone, so nothing the reading stated reached it. The live run of #623
 * (2 Dec 2026, filed in wrong place): the reading stated "should have been filed in Kingston", kept by the checks, and the
 * card said "Which one it is is not recorded yet".
 */
import { caseFileOf, type CaseFile } from "../caseFile/caseFile";
import { areaOfMaster } from "../caseFile/caseFileOfMaster";
import { offerChoicesOf } from "../caseFile/offerChoice";
import { readCheckpoint } from "../intakeCheckpoint";
import { readingOfSections, withStoryStated } from "./storyStated";
import { eventsBySentence } from "../caseFile/eventSentences";

type Checkpoint = Parameters<typeof caseFileOf>[0];
type Master = Parameters<typeof caseFileOf>[1];

export function flowCaseFileOf(checkpoint: Checkpoint, master: Master, signedIn: boolean): CaseFile {
  const base = caseFileOf(checkpoint, master);
  const sections = ((checkpoint as { sections?: Record<string, unknown> } | null)?.sections ?? {}) as Record<string, unknown>;
  const story = base.storyText ?? "";
  const stated = withStoryStated(base, { story, reading: readingOfSections(sections, story), signedIn, choices: offerChoicesOf(sections) });
  // Each sentence under the event it belongs to (caseFile/eventSentences.ts; the owner's live tests of 27 Dec 2026, item 1),
  // after "When it happened" is set: no day an act mark gives moves.
  if (stated.readEvents?.length) stated.readEvents = eventsBySentence(stated.readEvents, story);
  return stated;
}

/**
 * THE CASE FILE OF A SAVED CASE, AS EVERY SCREEN SHOWS IT (Part 1.4, round of 10 Dec 2026: "Read the one case record").
 * flowCaseFileOf over the saved case's own checkpoint (caseFileOfMaster.ts areaOfMaster, readCheckpoint), signed in: a saved
 * case belongs to a signed-in person (guests have no saved cases). The case page, its layout, the case facts panel and the
 * Case file page each built this with their own copy of the call; the Case file page joined it with caseFileOfMaster for
 * one fact only, so its amount and story missed what the Overview showed.
 *
 * For SHOWING only. A form box, a deadline and a save read caseFileOfMaster (the person's own record, through
 * confirmedOnly where they need it): the reading's values here are offers ("from your story, not yet confirmed",
 * source "story", confirmed false) that confirmedOnly does not take out, so they must never fill a box (check 21).
 */
export function shownCaseFileOfMaster(master: unknown, courtPath?: string | null): CaseFile {
  const area = areaOfMaster(master, courtPath);
  const stored = master && typeof master === "object" ? (master as Record<string, unknown>).intakeCheckpoint : undefined;
  const file = flowCaseFileOf(area ? readCheckpoint(stored, area) : null, master as Master, true);
  file.area ??= area ?? undefined;
  return file;
}
