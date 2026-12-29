/**
 * WHETHER A SAVED READING PUT EACH STATED FACT INTO ITS FACT (step A of the memory work, goal 3; storyFacts.ts holds the
 * lists). Reads the case as the browser saved it after page 2's one "Yes, this is right" (savedCase.ts buildSavedCase: the
 * case file every form box and page reads, and the events the events route stores), through the same owners the pages read:
 * the parties record (file.parties), the amounts (amounts.ts claimsOf, amountBreakdownOf), the events list. Pure.
 */
import { amountBreakdownOf, amountShownOf, claimsOf } from "../../../src/lib/case-system/caseFile/amounts";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import type { StoryFact } from "./storyFacts";

type Entry = { side?: string; you?: boolean; details: Record<string, string | undefined> };
type EventBody = Record<string, unknown>;

const words = (value: string) => value.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
const figure = (value: string): number | null => {
  const match = value.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
};
/** A held value matches the story's: a figure by its amount, anything else as the same words inside it. */
export function sameValue(held: string | undefined | null, stated: string): boolean {
  if (!held) return false;
  if (/^\$/.test(stated)) {
    const want = figure(stated);
    return want !== null && figure(held) === want;
  }
  if (/^ontario$/i.test(stated.trim())) return /^(on|ontario)$/i.test(held.trim());
  return !stated || words(held).includes(words(stated));
}

const nameOf = (details: Record<string, string | undefined>): string[] =>
  [details.fullName, details.companyName, [details.firstName, details.lastName].filter(Boolean).join(" "), details.alsoKnownAs].filter((name): name is string => Boolean(name && name.trim()));
const detailValues = (details: Record<string, string | undefined>, detail: string): string[] =>
  detail === "name" ? nameOf(details) : [details[detail]].filter((value): value is string => Boolean(value));

/** The values the case holds at a fact address (storyFacts.ts), for a reading's saved case. */
export function valuesAt(file: CaseFile, events: readonly EventBody[], at: string): string[] {
  const list = ((file.parties?.list ?? []) as Entry[]);
  const people = ((file.parties?.people ?? []) as Entry[]);
  const named = (entries: Entry[], name: string) => entries.filter((entry) => nameOf(entry.details).some((held) => words(held).includes(words(name))));
  let match = /^you\.(\w+)$/.exec(at);
  if (match) return list.filter((entry) => entry.you).flatMap((entry) => detailValues(entry.details, match![1]));
  match = /^(yours|other):(.+)\.(\w+)$/.exec(at);
  if (match) return named(list.filter((entry) => entry.side === match![1] && !entry.you), match[2]).flatMap((entry) => detailValues(entry.details, match![3]));
  match = /^person:(witness|expert|contact)$/.exec(at);
  // A person the story names is kept as a person, or as a party (a company the story names can be either: T2's Stoneline).
  if (match) return [...people, ...list.filter((entry) => !entry.you)].flatMap((entry) => nameOf(entry.details));
  match = /^person:(.+)\.(\w+)$/.exec(at);
  if (match) return named(people, match[1]).flatMap((entry) => detailValues(entry.details, match![2]));
  if (at === "amount.own") return [claimsOf(file).own].filter((value): value is string => Boolean(value));
  // The person being sued: the claim against them is the case's amount as held or shown as read (amounts.ts amountShownOf).
  if (at === "amount.against") return [claimsOf(file).against, file.side?.state === "answered" && file.side.value === "responding" ? amountShownOf(file) : null].filter((value): value is string => Boolean(value));
  if (at === "amount.part") return amountBreakdownOf(file).map((part) => String(part.amount));
  match = /^event:(\d{4}-\d{2}-\d{2})$/.exec(at);
  if (match) return events.filter((event) => event.occurredAtNormalized === match![1]).map((event) => `${String(event.title ?? "")} ${String(event.narrativeBasis ?? "")}`);
  match = /^contact:(sent|received):(\d{4}-\d{2}-\d{2})$/.exec(at);
  // The events route's body: `contact: { direction, methods, ... }` (app/api/cases/events/route.ts, contact_direction).
  const contactOf = (event: EventBody) => (event.contact && typeof event.contact === "object" ? event.contact as { direction?: unknown; methods?: unknown } : null);
  if (match) return events.filter((event) => event.occurredAtNormalized === match![2] && contactOf(event)?.direction === match![1]).map((event) => `${String(event.title ?? "")} ${[contactOf(event)?.methods].flat().filter(Boolean).join(" ")} ${String(event.narrativeBasis ?? "")}`);
  throw new Error(`storyFacts.ts: no reader for the fact address "${at}"`);
}

/** The goal-3 misses for one saved case: each stated fact whose fact does not hold the story's value. */
export function missedFacts(file: CaseFile, events: readonly EventBody[], facts: readonly StoryFact[]): StoryFact[] {
  return facts.filter((fact) => !valuesAt(file, events, fact.at).some((held) => sameValue(held, fact.value)));
}
