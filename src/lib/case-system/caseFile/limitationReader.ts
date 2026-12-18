/**
 * WHAT THE LIMITATION TEXT'S CHOICE READS ABOUT THE PERSON (site owner, 17 Dec 2026, F4): the kind they hold (the case
 * file's one kind reader, caseFile.ts claimKindOf) and whether the checked AI reading found a bankruptcy in their story
 * (readingStated.ts READ_FACTS.bankruptcy, through readingAnswersOf; never a story pattern: site owner, 10 Dec 2026).
 * The step page sends it with its request; stage-map/limitationSentences.ts chooses the sentences. Pure. No AI.
 */
import { claimKindOf, type CaseFile } from "./caseFile";
import { readingAnswersOf } from "./readingStated";
import { NO_READER, type LimitationReader } from "../stage-map/limitationSentences";

export function limitationReaderOf(file: CaseFile | null | undefined): LimitationReader {
  if (!file) return NO_READER;
  return { kindId: claimKindOf(file).claimTypeId, bankruptcy: readingAnswersOf(file).bankruptcy === true };
}
