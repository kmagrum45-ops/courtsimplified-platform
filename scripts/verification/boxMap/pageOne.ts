/**
 * PAGE 1 AS IT DRAWS ITSELF, for the box map and its check (scripts/verification/buildBoxMap.ts, verifyBoxMapStories.ts).
 *
 * scripts/verification/savedReadings/pages.ts (test:saved-readings, Lane A's) gives page 1's view as the parties' offers, the
 * people, the questions AND the review lines of the page 1 file. Page 1 draws no review lines (page 2 does), so the box map
 * keeps only what page 1 draws:
 *   - the parties' entries, the people and the questions still missing (fields.ts PAGE_ONE_DRAWS);
 *   - the story's answers waiting for page 2's confirmation that say which case it is: the claim number and the court office,
 *     as CaseQuestions.tsx draws them ("case-questions-story-line"), from the same function, caseFile/flowAnswers.ts
 *     pageOneStoryLines (site owner, 27 Dec 2026: "Page 1 shows who and which case (parties, claim number, court office);
 *     the money is shown and confirmed on page 2, so it isn't shown twice").
 * When Lane A's pages.ts draws page 1 the same way, this file goes and both checks read the one view.
 */
import { pageOneStoryLines } from "../../../src/lib/case-system/caseFile/flowAnswers";
import { pageViews } from "../savedReadings/pages";
import type { SavedReading, SavedStory } from "../savedReadings/savedCase";
import { PAGE_ONE_DRAWS } from "./fields";

type Views = ReturnType<typeof pageViews>;

/** pageViews with page 1 cut to what page 1 draws, plus page 1's story lines ("<label>: <words>", as the page writes them). */
export function boxMapViews(story: SavedStory, reading: SavedReading | null): Views {
  const { built, views } = pageViews(story, reading);
  const drawn = views.page1.split("\n").filter((line) => {
    const at = line.indexOf(": ");
    return at > 0 && PAGE_ONE_DRAWS.test(line.slice(0, at));
  });
  const storyLines = pageOneStoryLines(built.pageOne).map((line) => `${line.label}: ${line.words}`);
  return { built, views: { ...views, page1: [...drawn, ...storyLines].join("\n") } };
}
