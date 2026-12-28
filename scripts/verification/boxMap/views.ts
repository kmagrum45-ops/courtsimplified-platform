/**
 * THE PAGES AS THE BOX MAP READS THEM (scripts/verification/buildBoxMap.ts, verifyBoxMapStories.ts): the shared page views of
 * scripts/verification/savedReadings/pages.ts (test:saved-readings, Lane A's), which since #969 give page 1 as it draws itself
 * (the parties' entries, the people, the questions, and the claim number and court office through pageOneStoryLines), with
 * two kinds of line given a label, so each can be matched to its box:
 *   - page 1, "against: <person> | <business>": the Parties step's "X of Y" question (parties.ts againstQuestionOf, #967),
 *     asked when the story names a person with a business name. Page 1 here is page 1 as first drawn, before the person adds
 *     any party row (savedCase.ts), so the question is asked of the story's offers with no row yet.
 *   - page 2, "Other party listed: <its details>": each other-side party the parties record already holds, the very line
 *     pages.ts draws for it with no label (otherPartyOf(built.pageTwo).list, every detail joined by ", ", the name first).
 * Page 1's "against" line is the only line added; nothing is removed.
 */
import { otherPartyOf } from "../../../src/lib/case-system/caseFile/otherParty";
import { partiesToConfirmOf } from "../../../src/lib/case-system/parties/otherPartySuggestion";
import { againstQuestionOf } from "../../../src/lib/case-system/parties/parties";
import { pageViews } from "../savedReadings/pages";
import type { SavedReading, SavedStory } from "../savedReadings/savedCase";

type Views = ReturnType<typeof pageViews>;

export const AGAINST_LABEL = "against";
export const LISTED_LABEL = "Other party listed";

export function boxMapViews(story: SavedStory, reading: SavedReading | null): Views {
  const { built, views } = pageViews(story, reading);
  const sections = built.checkpoint.sections as Record<string, unknown>;
  const offers = partiesToConfirmOf(built.pageOne, sections, true, "small-claims").offers;
  const against = againstQuestionOf({ list: [] }, offers);
  const page1 = against ? `${views.page1}\n${AGAINST_LABEL}: ${against.name.value} | ${against.business.value}` : views.page1;
  // pages.ts draws each held party as its details joined by ", " with no label; that same line gets the label here.
  const listed = new Set(otherPartyOf(built.pageTwo).list.map((party) => Object.values(party.details).join(", ").trim()));
  const page2 = views.page2.split("\n").map((line) => (listed.has(line.trim()) ? `${LISTED_LABEL}: ${line.trim()}` : line)).join("\n");
  return { built, views: { ...views, page1, page2 } };
}
