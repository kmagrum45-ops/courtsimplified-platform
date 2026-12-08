/**
 * THE AI'S STORY, FROM THE CASE FILE: the story as the case file holds it (storyOfFile). The story is the person's words, not one of the
 * nine facts, and is carried so an AI call reads it from the record and never from a screen.
 */
import { storyOfFile, type CaseFile } from "../caseFile";

export function storyForAi(file: CaseFile): string {
  return storyOfFile(file);
}
