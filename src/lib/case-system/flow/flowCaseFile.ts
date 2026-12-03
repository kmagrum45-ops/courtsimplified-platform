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
import { offerChoicesOf } from "../caseFile/offerChoice";
import { readingOfSections, withStoryStated } from "./storyStated";

type Checkpoint = Parameters<typeof caseFileOf>[0];
type Master = Parameters<typeof caseFileOf>[1];

export function flowCaseFileOf(checkpoint: Checkpoint, master: Master, signedIn: boolean): CaseFile {
  const base = caseFileOf(checkpoint, master);
  const sections = ((checkpoint as { sections?: Record<string, unknown> } | null)?.sections ?? {}) as Record<string, unknown>;
  const story = base.storyText ?? "";
  return withStoryStated(base, { story, reading: readingOfSections(sections, story), signedIn, choices: offerChoicesOf(sections) });
}
