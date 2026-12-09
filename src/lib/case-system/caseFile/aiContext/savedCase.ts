/**
 * THE BUILDER'S WAY IN FOR A SAVED CASE, ON THE SERVER (owner's Round 20, rule R5, 7 Dec 2026; stream (b)).
 *
 * An AI route that has the saved case row (its master_result and court_path) gets everything the AI is told about the case here, and
 * nowhere else: the case file of the row (caseFileOfMaster), the nine facts from the one builder (caseContextForAi, index.ts), and the
 * person's own words the row holds besides the story (their city, their answers to the home page's questions). Never a fact the browser
 * sends: a route reads the row by its id and builds from it.
 *
 * `factLinesForAi` words the nine facts for a prompt, the same way for every AI site: a fact whose module carries it (CARRIES true) and
 * holds a value is given as that value; every other fact is "not known yet". The site never works a fact out here from words of its own;
 * when a fact's job wires its module, its value reaches every AI site through this one place with no change here.
 *
 * Failure it exists to stop: 5 Dec 2026, 20 of 21 AI call sites built their own context, 10 of 17 routes took the facts the browser sent,
 * so the AI and the pages could hold two different stories, sides or dates for the same case.
 */
import { readCheckpoint } from "../../intakeCheckpoint";
import { heldLocation } from "../caseFile";
import { areaOfMaster, caseFileOfMaster } from "../caseFileOfMaster";
import { sideWordOf, type Side } from "../side";
import { BUILDER_FACTS, caseContextForAi, type CaseContextForAi } from "./index";
import { FROM_STORY_NOT_CONFIRMED } from "../../copy/flowCopy";

export type HomeAnswerForAi = { question: string; answer: string };

export type SavedCaseContextForAi = {
  /** The court area the saved case is in (its column, else its checkpoint's), or null. */
  area: "small-claims" | "civil" | "family" | null;
  /** The nine facts and the story, from the one builder. */
  context: CaseContextForAi;
  /** The person's own city, as the case holds it (heldLocation), or "". */
  city: string;
  /** The person's answers to the home page's questions, as the saved case holds them: the answers read with the story, then the ones typed since. */
  homeAnswers: HomeAnswerForAi[];
};

const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

function answersIn(list: unknown): HomeAnswerForAi[] {
  return (Array.isArray(list) ? list : [])
    .map((item) => object(item))
    .filter((item) => typeof item.question === "string" && typeof item.answer === "string" && item.answer.trim())
    .map((item) => ({ question: (item.question as string).trim(), answer: (item.answer as string).trim() }));
}

/** The saved case's context for an AI call: the one builder over the row's case file, and the person's own words beside the story. */
export function savedCaseContextForAi(master: unknown, courtPath?: string | null): SavedCaseContextForAi {
  const area = areaOfMaster(master, courtPath);
  const file = caseFileOfMaster(master, courtPath);
  const checkpoint = area ? readCheckpoint(object(master).intakeCheckpoint, area) : null;
  const home = object(object(checkpoint?.sections).home);
  // The page's own rule for which answers go with the reading (HomeLocationGate): the answers read before, less any question answered
  // again since, then the answers typed since (saved before the reading is asked for: the page saves first, useBeforeIntakeAI).
  const typed = answersIn(home.draftAnswers);
  const homeAnswers = [...answersIn(home.understoodAnswers).filter((old) => !typed.some((item) => item.question === old.question)), ...typed];
  return { area, context: caseContextForAi(file), city: heldLocation(file)?.city ?? "", homeAnswers };
}

/** One carried value in plain words. A fact module's shape is its own; strings, numbers and `words` fields are said as they are. */
function wordsOf(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(wordsOf).filter(Boolean).join("; ");
  const record = object(value);
  if (typeof record.words === "string") return record.words.trim();
  const text = JSON.stringify(value);
  return text === "{}" ? "" : text.slice(0, 300);
}

const NOT_KNOWN = "not known yet";


/** How the prompt words each of the owner's two sides (keyed by side.ts `Side`, so no side is worked out here). */
const SIDE_IN_PROMPT: Record<Side, string> = {
  bringing: "bringing the case",
  responding: "responding to the case (the other side started it)",
};

/** What one fact is worth telling the AI, from the builder only: its value when carried, else "not known yet". */
function factWords(fact: (typeof BUILDER_FACTS)[number]["fact"], context: CaseContextForAi): string {
  switch (fact) {
    case "side":
    {
      // The builder's side word read through the owner (side.ts sideWordOf), never compared here.
      const side = sideWordOf(context.side);
      return side ? SIDE_IN_PROMPT[side] : NOT_KNOWN;
    }
    case "kind of claim":
      // Only the kind the person gave or confirmed; a suggestion the site made is not a fact of their case.
      if (context.kindOfClaim.confirmed?.words.trim()) return `${context.kindOfClaim.confirmed.words.trim()} (their own answer)`;
      return context.kindOfClaim.fromStory?.words.trim() ? `${context.kindOfClaim.fromStory.words.trim()} (${FROM_STORY_NOT_CONFIRMED})` : NOT_KNOWN;
    case "dates": return wordsOf(context.dates) || NOT_KNOWN;
    case "step": return wordsOf(context.step) || NOT_KNOWN;
    case "other party": return wordsOf(context.otherParty) || NOT_KNOWN;
    case "court office": {
      const office = context.courtOffice;
      if (office && !office.notKnown && office.fromStory) return `${office.words} (${FROM_STORY_NOT_CONFIRMED})`;
      return wordsOf(office) || NOT_KNOWN;
    }
    case "amount": {
      const { own, ownFromStory, against } = context.amount;
      if (!ownFromStory && !(against && !against.confirmed)) return wordsOf(context.amount) || NOT_KNOWN;
      const lines = [own ? `their own claim: ${own}${ownFromStory ? ` (${FROM_STORY_NOT_CONFIRMED})` : ""}` : "", against ? `the claim against them: ${against.value}${against.confirmed ? "" : ` (${FROM_STORY_NOT_CONFIRMED})`}` : ""];
      return lines.filter(Boolean).join("; ") || NOT_KNOWN;
    }
    case "form": return wordsOf(context.form) || NOT_KNOWN;
    case "fee": return wordsOf(context.fee) || NOT_KNOWN;
  }
}

/** The nine facts as prompt lines, in the owner's order: a fact not carried by its module is "not known yet", whatever it holds. */
export function factLinesForAi(context: CaseContextForAi): string[] {
  return BUILDER_FACTS.map(({ fact, carries }) => `- ${fact}: ${carries ? factWords(fact, context) : NOT_KNOWN}`);
}
