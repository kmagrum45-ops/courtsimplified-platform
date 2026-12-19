/**
 * THE STORY FIT'S ONE SMALL AI CALL (site owner, 14 Dec 2026, round 3.5). Server only. Given the person's story and the
 * numbered list of the kind's filterable items (storyFit.ts storyFitList), it returns which numbers fit the story and
 * which part(s) of the kind's name the story names, with the story's words naming them. It writes no text of its own:
 * everything it returns goes through storyFit.ts checkedStoryFit, which drops any number or part not in the list.
 *
 * Standard tier at low effort (owner, rule 4), JSON, with a time limit: a call that fails or runs out of time returns
 * null and the page shows the full list (rule 3). Names in the story reach the model as labels: the route runs inside
 * the case's names (withConfirmedGuidance, privacy/modelNameContext.ts), like every AI route.
 *
 * Audited under the case reader's call type ("case-reader"): the database's CHECK list fixes the call types, and a new
 * one needs a migration (never applied without the owner). Told apart by its prompt.
 */
import { createOpenAIClient } from "../openaiClient";
import { modelParams } from "../aiModels";
import { withAiCallContext } from "../../audit/aiCallLog";
import { checkedStoryFit, type StoryFit, type StoryFitList } from "./storyFit";

/** How long the call may take before the page keeps the full list (rule 3). */
export const STORY_FIT_TIME_MS = 30_000;

export const STORY_FIT_SYSTEM_PROMPT = `You help an Ontario court self-help site show a person only the parts of a checklist that fit their own story. You never give advice, never judge the case and never write any words of your own.

You are given the person's story, the kind of claim the case is, whether the person is bringing the claim or being sued, and a numbered list of checklist items for that kind: kinds of evidence, examples of each, and topics that come up in some cases of this kind.

Return the numbers of the items that FIT the story.

Kinds of evidence and their examples (items marked [evidence] or [example ...]): an item fits unless the story plainly shows it is about something else: a different thing (a drone when the story is about a baseball) or a different place (a roof when a car window was hit). When you are not sure, the item fits. An example fits only if its evidence item fits.

Topics (items marked [topic]) are different: each one comes up only in some cases, and says when. Do NOT put topic numbers in "fit". Instead, go through EVERY topic, one by one, and return it in "topics" with "quote": words copied exactly, character for character, from the story, at most 30 words, that raise that topic, or "" when the story says nothing about it.

The story raises a topic when it says that situation, or says something that comes to the same thing in other words: it happened, or someone in the story says or claims it (a seller who "said sold as is" raises a topic about a private sale carrying no promise about condition; a seller who had several cars for sale raises a topic about a seller who sells vehicles regularly; a child who did it raises a topic about a child). This is the same whether the person is bringing the claim (a topic is a point the other side may raise) or being sued (a topic is a point they may raise themselves). A topic whose subject the story never mentions gets "" (a topic about an estimate, when the story says nothing about an estimate).

If the kind's name has numbered PARTS, also return the part number or numbers the story names, and "partQuote": words copied exactly, character for character, from the story, at most 30 words, that name it. If the story names no part, return an empty list and an empty quote.

Return JSON only: {"fit": [numbers], "topics": [{"n": number, "quote": "..."}], "parts": [numbers], "partQuote": "..."}`;

/** The message: the story, the kind, the person's side (F3), the numbered items and the parts, nothing else. */
export function storyFitUserPrompt(list: StoryFitList, story: string): string {
  return [
    `THE KIND OF CLAIM: ${list.kindName}`,
    `THE PERSON: ${list.responding ? "is being sued (topics are points they may raise)" : "is bringing the claim (topics are points the other side may raise)"}`,
    `CHECKLIST ITEMS:\n${list.items.map((item, index) => `${index + 1}. ${item.line}`).join("\n")}`,
    list.parts.length ? `PARTS OF THE KIND'S NAME:\n${list.parts.map((part, index) => `${index + 1}. ${part}`).join("\n")}` : "PARTS OF THE KIND'S NAME: none",
    `THE PERSON'S STORY:\n"""\n${story.slice(0, 12_000)}\n"""`,
  ].join("\n\n");
}

/** The call, checked; null when it fails, runs out of time or returns no number in the list (the full list shows). */
export async function readStoryFit(story: string, list: StoryFitList, options: { caseId?: string | null; apiKey?: string } = {}): Promise<StoryFit | null> {
  if (!story.trim() || !list.items.length) return null;
  try {
    return await withAiCallContext({ callType: "case-reader", caseId: options.caseId ?? null }, async () => {
      const client = createOpenAIClient(options.apiKey);
      const response = await client.chat.completions.create(
        {
          ...modelParams("standard", { effort: "low", temperature: 0 }),
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: STORY_FIT_SYSTEM_PROMPT },
            { role: "user", content: storyFitUserPrompt(list, story) },
          ],
        },
        { signal: AbortSignal.timeout(STORY_FIT_TIME_MS) },
      );
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(response.choices[0]?.message?.content ?? "null");
      } catch {
        parsed = null;
      }
      return checkedStoryFit(parsed, list, story);
    });
  } catch {
    return null;
  }
}
