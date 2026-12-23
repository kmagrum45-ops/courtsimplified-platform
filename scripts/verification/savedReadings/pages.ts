/**
 * EACH PAGE'S FACTS, FROM THE SAME SHARED FUNCTIONS THE PAGE RENDERS FROM (build spec s. 4 and s. 12). Used by
 * scripts/verification/verifySavedReadings.ts. A page here is the text of the values it shows, never its layout:
 *   page1     page 1: what it asks (missingFacts "questions") and each value read from the story, as the Parties step and the
 *             people list offer them (partiesToConfirmOf) and the story's held answers (builder.initialAnswers with its marks);
 *   page2     "Your case, together" before Yes: the parties' lines (flow/pageTwoParties.ts, CaseTogether's own), the people, every
 *             review line (flow/reviewLines.ts) and the story's events (eventsAsLeft);
 *   overview  the case after Yes: the parties held (otherPartyOf, the parties record), people, the case facts (reviewLines,
 *             heldExtraLines, claimsOf), the step (caseStep.ts stepOfCase), its forms and fees (nextStepPractical.ts) and the
 *             deadlines shown (stepDeadlines.ts caseDeadlinesShown);
 *   forms     each form of the step, filled for the saved case as the filled-form route fills it (formContextOf, fillForm; Form 1A
 *             copies for further parties);
 *   events    the case's events list after Yes;
 *   deadline  the deadlines shown, with their counted-from day.
 */
import { buildSavedCase, type BuiltCase, type SavedReading, type SavedStory } from "./savedCase";
import { stepOfCase } from "../../../src/lib/case-system/caseStep";
import { otherPartyOf } from "../../../src/lib/case-system/caseFile/otherParty";
import { partiesToConfirmOf } from "../../../src/lib/case-system/parties/otherPartySuggestion";
import { pageTwoParties } from "../../../src/lib/case-system/flow/pageTwoParties";
import { reviewLines } from "../../../src/lib/case-system/flow/reviewLines";
import { heldExtraLines } from "../../../src/lib/case-system/caseFile/storyLines";
import { claimsOf } from "../../../src/lib/case-system/caseFile/amounts";
import { eventsAsLeft } from "../../../src/lib/case-system/caseFile/storyEvents";
import { caseDeadlinesShown } from "../../../src/lib/case-system/caseFile/stepDeadlines";
import { STEP_PRACTICAL } from "../../../src/lib/content-library/nextStepPractical";
import { findStage } from "../../../src/lib/case-system/stage-map/stageMap";
import { formContextOf } from "../../../src/lib/case-system/forms/formContext";
import { FORM_MAPS } from "../../../src/lib/case-system/forms/maps";
import { fillForm } from "../../../src/lib/case-system/forms/formMap";
import { additionalParties, form1ACopies } from "../../../src/lib/case-system/forms/maps/form1A";
import { readCheckpoint } from "../../../src/lib/case-system/intakeCheckpoint";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";

export const PAGES = ["page1", "page2", "overview", "forms", "events", "deadline"] as const;
export type PageName = (typeof PAGES)[number];
export type PageViews = Record<Exclude<PageName, "forms">, string> & {
  /** "<form>:<box>" -> value, for every box filled. */
  forms: Record<string, string>;
  step: string;
  asked: string[];
  refused: string[];
};

/** A fixed today for the deadlines (the paid run's day), so a saved check does not move with the calendar. */
export const CHECK_TODAY = "2026-12-22";

const valuesOf = (value: unknown): string[] => {
  if (value === null || value === undefined) return [];
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(valuesOf);
  if (typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(valuesOf);
  return [];
};
const linesOf = (...parts: unknown[]) => parts.flatMap(valuesOf).map((line) => line.trim()).filter(Boolean).join("\n");

const reviewWords = (file: CaseFile) => reviewLines(file).map((line) => `${line.kind === "slot" ? line.fact : line.label}: ${line.words}`);
const peopleWords = (people: readonly { role: string; details: Record<string, string | undefined> }[]) => people.map((person) => `${person.role}: ${Object.values(person.details).filter(Boolean).join(", ")}`);

export function pageViews(story: SavedStory, reading: SavedReading | null): { built: BuiltCase; views: PageViews } {
  const built = buildSavedCase(story, reading);
  const sections = built.checkpoint.sections as Record<string, unknown>;

  // Page 1.
  const one = partiesToConfirmOf(built.pageOne, sections, true, "small-claims");
  const page1 = linesOf(
    built.pageOneAsked.map((item) => `asks: ${item.words}`),
    one.offers.map((offer) => `${offer.party} ${offer.detail}: ${offer.value}`),
    peopleWords(one.people),
    reviewWords(built.pageOne),
  );

  // Page 2, before Yes.
  const two = partiesToConfirmOf(built.pageTwo, sections, true, "small-claims");
  const shownParties = pageTwoParties(built.pageTwo, two);
  const page2 = linesOf(
    [...shownParties.ownLines, ...shownParties.contactLines].map((line) => `${line.label}: ${line.value}`),
    shownParties.otherNameOffer ? `The other party: ${shownParties.otherNameOffer.value}` : "",
    otherPartyOf(built.pageTwo).list.map((party) => Object.values(party.details).join(", ")),
    shownParties.otherAddress.map((offer) => `Their address: ${offer.value}`),
    shownParties.moreYours.map((offer) => `Also on your side: ${[offer.value, ...(shownParties.moreOtherDetails[offer.key] ?? []).map((detail) => detail.value)].join(", ")}`),
    shownParties.moreOthers.map((offer) => `Also named: ${[offer.value, ...(shownParties.moreOtherDetails[offer.key] ?? []).map((detail) => detail.value)].join(", ")}`),
    peopleWords(two.people),
    reviewWords(built.pageTwo),
    eventsAsLeft(built.pageTwo.readEvents, undefined, undefined).map((event) => `${event.date}: ${event.label}`),
  );

  // The case after Yes.
  const step = stepOfCase(built.master, "small-claims");
  const deadlines = step ? caseDeadlinesShown(built.master, "small-claims", step, CHECK_TODAY) : [];
  const practical = step ? STEP_PRACTICAL[step] : undefined;
  const others = otherPartyOf(built.shown);
  const overview = linesOf(
    `step: ${step ? findStage(step)?.title ?? step : "(none)"}`,
    built.shown.parties?.list?.map((party) => `${party.side}: ${Object.values(party.details).join(", ")}`),
    others.list.map((party) => `other: ${Object.values(party.details).join(", ")}`),
    peopleWords(built.shown.parties?.people ?? []),
    reviewWords(built.shown),
    heldExtraLines(built.shown).map((line) => `${line.label}: ${line.value}`),
    Object.entries(claimsOf(built.shown)).map(([key, value]) => `${key}: ${valuesOf(value).join(" ")}`),
    practical ? [`forms: ${practical.forms.join(", ")}`, `fees: ${practical.fees.join(", ")}`] : "",
    deadlines.map((item) => `deadline: ${item.what} ${item.date}`),
  );

  // Forms of the step, as the filled-form route fills them.
  const forms: Record<string, string> = {};
  const ctx = formContextOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims"), built.master);
  for (const number of practical?.forms ?? []) {
    const map = FORM_MAPS.find((item) => item.id === `small-claims/${number}`);
    if (!map) continue;
    for (const box of fillForm(map, ctx)) if (box.state === "filled" && box.value !== undefined) forms[`${number}:${box.box}`] = String(box.value);
    // A box the form leaves blank says what to write in it by hand (Form 7A's "Also known as": owner's live test, T3, 19 Dec
    // 2026); the box list shows that line, so a value it names is on the form's page.
    for (const box of fillForm(map, ctx)) if (box.state === "blank" && box.why) forms[`${number}:${box.box} (by hand)`] = box.why;
    if (number === "7A") {
      const form1A = FORM_MAPS.find((item) => item.id === "small-claims/1A");
      form1ACopies(additionalParties(ctx.plaintiffs, ctx.defendants)).forEach((copy, index) => {
        if (!form1A) return;
        for (const box of fillForm(form1A, { ...ctx, additional: copy })) if (box.state === "filled" && box.value !== undefined) forms[`1A-${index + 1}:${box.box}`] = String(box.value);
      });
    }
  }

  const events = linesOf(built.events.map((event) => `${event.occurredAtNormalized ?? event.occurredAtRaw}: ${event.title}`));
  const deadline = linesOf(deadlines.map((item) => `${item.what} ${item.date}${item.countedFrom ? ` counted from ${valuesOf(item.countedFrom).join(" ")}` : ""}${item.fromDay ? ` from ${item.fromDay}` : ""}`));
  return { built, views: { page1, page2, overview, forms, events, deadline, step, asked: built.pageOneAsked.map((item) => item.field), refused: built.refused } };
}
