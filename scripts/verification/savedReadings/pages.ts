/**
 * EACH PAGE'S FACTS, FROM THE SAME SHARED FUNCTIONS THE PAGE RENDERS FROM (build spec s. 4 and s. 12). Used by
 * scripts/verification/verifySavedReadings.ts. A page here is the text of the values it shows, never its layout:
 *   page1     page 1: what it asks (missingFacts "questions") and each value read from the story, as the Parties step and the
 *             people list offer them (partiesToConfirmOf) and the story's claim number and court office as page 1 draws them (pageOneStoryLines);
 *   page2     "Your case, together" before Yes: the parties' lines (flow/pageTwoParties.ts, CaseTogether's own), the people, every
 *             review line (flow/reviewLines.ts) and the story's events (eventsAsLeft);
 *   overview  the case after Yes: the case page's own lines, from the function the page draws them from
 *             (caseFile/caseFilePanelLines.ts caseFilePanelText, CaseFilePanel.tsx's rows: an answer the page draws once is
 *             counted once), the address line under the other party (heldOtherAddresses), claimsOf, the step (caseStep.ts
 *             stepOfCase), its forms and fees (nextStepPractical.ts) and the deadlines shown (stepDeadlines.ts caseDeadlinesShown);
 *   forms     each form of the step, filled for the saved case as the filled-form route fills it (formContextOf, fillForm; Form 1A
 *             copies for further parties);
 *   events    the case's events list after Yes;
 *   deadline  the deadlines shown, with their counted-from day;
 *   caseFile  the Case file page (app/cases/[id]/case-file/page.tsx): the case page's own fact lines (the panel printed), the
 *             step's fees (casePractical.ts casePracticalOf), the key dates (keyDateLines), the deadlines with the day each
 *             is counted from, the story (storyWordsOfFile) and the steps recorded (caseEventAdapter.ts eventsOldestFirst, as the events route gives them);
 *   drafts    the Drafts page (app/cases/[id]/drafts/page.tsx): each draft the page offers, made from the case
 *             (draftsOffered.ts, a stand-in: a copy of the page's own offering rules and builders), over the drafts' timeline
 *             (draftsOffered.ts draftTimelineOf, a copy of the page's), as plain text, each line "<draft>: <line>".
 *   documents the evidence checklist's items as the results draw them (results/scResults.ts, each with what is recorded and the
 *             listed evidence that answers it, evidenceCovers.ts) and the Documents page's list of the evidence the person said
 *             they have (app/cases/[id]/documents/page.tsx, confirmedEvidenceItems), each line "evidence you said you have: <item>" when the story
 *             says they have it (evidenceCovers.ts storySaysHeld), else "evidence you listed: <item>" (the page's two groups).
 * Stand-in: the events route's row for each saved event (eventRowOf, the route's own insert, camel case to its columns).
 */
import { buildSavedCase, type BuiltCase, type SavedReading, type SavedStory } from "./savedCase";
import { stepOfCase } from "../../../src/lib/case-system/caseStep";
import { otherPartyOf } from "../../../src/lib/case-system/caseFile/otherParty";
import { partiesToConfirmOf } from "../../../src/lib/case-system/parties/otherPartySuggestion";
import { pageTwoParties } from "../../../src/lib/case-system/flow/pageTwoParties";
import { reviewLines } from "../../../src/lib/case-system/flow/reviewLines";
import { heldOtherAddresses } from "../../../src/lib/case-system/caseFile/storyLines";
import { claimsOf } from "../../../src/lib/case-system/caseFile/amounts";
import { eventsAsLeft } from "../../../src/lib/case-system/caseFile/storyEvents";
import { caseDeadlinesShown, caseStageLine } from "../../../src/lib/case-system/caseFile/stepDeadlines";
import { caseFilePanelLines, caseFilePanelText } from "../../../src/lib/case-system/caseFile/caseFilePanelLines";
import { STEP_PRACTICAL } from "../../../src/lib/content-library/nextStepPractical";
import { findStage } from "../../../src/lib/case-system/stage-map/stageMap";
import { formContextOf } from "../../../src/lib/case-system/forms/formContext";
import { FORM_MAPS } from "../../../src/lib/case-system/forms/maps";
import { fillForm } from "../../../src/lib/case-system/forms/formMap";
import { additionalParties, form1ACopies } from "../../../src/lib/case-system/forms/maps/form1A";
import { readCheckpoint } from "../../../src/lib/case-system/intakeCheckpoint";
import { storyWordsOfFile, type CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import { casePracticalOf } from "../../../app/cases/_components/casePractical";
import { keyDateLines } from "../../../app/cases/_components/keyDateLines";
import { readCaseRecord } from "../../../src/lib/case-system/caseRecord";
import { eventsOldestFirst } from "../../../src/lib/case-system/events/caseEventAdapter";
import { draftTimelineOf, offeredDraftsOfCase } from "./draftsOffered";
import { readCasePosition } from "../../../src/lib/case-system/casePosition";
import { respondsToTheCase } from "../../../src/lib/case-system/caseFile/caseFile";
import { caseFileOfMaster } from "../../../src/lib/case-system/caseFile/caseFileOfMaster";
import { draftAsPlainText } from "../../../src/lib/case-system/drafts/caseDrafts";
import { scResults } from "../../../src/lib/case-system/results/scResults";
import { confirmedEvidenceItems, storySaysHeld } from "../../../src/lib/case-system/results/evidenceCovers";
import { MONEY_ASKED_FOR } from "../../../src/lib/case-system/copy/flowCopy";
import { pageOneStoryLines } from "../../../src/lib/case-system/caseFile/flowAnswers";

export const PAGES = ["page1", "page2", "overview", "forms", "events", "deadline", "caseFile", "drafts", "documents"] as const;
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

/** The events route's row for a saved event body (app/api/cases/events/route.ts insert): its columns, as the pages read them. */
const eventRowOf = (body: Record<string, unknown>): Record<string, unknown> => ({ title: body.title, description: body.description ?? null, occurred_at_raw: body.occurredAtRaw ?? null, occurred_at_normalized: body.occurredAtNormalized ?? null, date_certainty: body.dateCertainty, source: body.source, narrative_basis: body.narrativeBasis ?? null });

const valuesOf = (value: unknown): string[] => {
  if (value === null || value === undefined) return [];
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(valuesOf);
  if (typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(valuesOf);
  return [];
};
const linesOf = (...parts: unknown[]) => parts.flatMap(valuesOf).map((line) => line.trim()).filter(Boolean).join("\n");

// As CaseTogether.tsx draws them: a folded money line (shownWith) on its partner's line, its label beside the partner's;
// the claim's parts each on its own line under the amount (caseFile/moneyOnce.ts; the owner's live test of T5, item 4),
// then court costs and interest when "What you want" asks for them (fix 2 of 25 Dec 2026).
const reviewWords = (file: CaseFile) => {
  const lines = reviewLines(file);
  const label = (line: (typeof lines)[number]) => (line.kind === "slot" ? line.fact : line.label);
  return lines.filter((line) => !line.shownWith).flatMap((line) => [
    `${[label(line), ...lines.filter((other) => other.shownWith === line.fact).map(label)].join(" · ")}: ${line.words}`,
    ...(line.parts ?? []).map((part) => `  part: ${part.figure} ${part.words}`),
    // What "What you want" asks for besides the money, under the amount when folded there (fix 2 of 25 Dec 2026).
    ...(line.asked ?? []).map((each) => `  ${MONEY_ASKED_FOR[each]}`),
  ]);
};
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
    // Page 1 draws only which case it is, from the story (CaseQuestions.tsx, caseFile/flowAnswers.ts pageOneStoryLines; site
    // owner, 27 Dec 2026): never page 2's lines, which page 1 does not show.
    pageOneStoryLines(built.pageOne).map((line) => `${line.label}: ${line.words}`),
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
  const stageLine = (id: string) => caseStageLine(built.master, "small-claims", id);
  const panel = caseFilePanelLines(built.shown, "small-claims", stageLine);
  const panelPart = [
    others.held && !panel.rows.some((row) => row.kind === "fact" && row.facts.includes("otherParty")) ? `otherParty: ${others.words}` : "",
    ...caseFilePanelText(built.shown, "small-claims", { byKey: true, stageLine, step }),
    ...heldOtherAddresses(built.shown).map((one) => `Their address: ${one.name ? `${one.name}: ` : ""}${one.line}`),
    ...Object.entries(claimsOf(built.shown)).map(([key, value]) => `${key}: ${valuesOf(value).join(" ")}`),
  ];
  const overview = linesOf(
    `step: ${step ? findStage(step)?.title ?? step : "(none)"}`,
    // The case page's lines, from the rows the panel draws (caseFile/caseFilePanelLines.ts; CaseFilePanel.tsx): each slot by its
    // id, joined labels with " · ", a held extra line once (review of 28 Dec 2026: the copy built from reviewLines and
    // heldExtraLines counted every answer twice). The other party's held name when no row lists it (the panel's own line at
    // the top), and "Their address" as the page draws it (OtherPartyAddressLine, storyLines.ts heldOtherAddresses).
    panelPart,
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
    // A box's note, on its own line (formMap.ts noteWhen; FilledForm.tsx draws it under the box).
    for (const box of fillForm(map, ctx)) if (box.note) forms[`${number}:${box.box} (note)`] = box.note;
    if (number === "7A") {
      const form1A = FORM_MAPS.find((item) => item.id === "small-claims/1A");
      form1ACopies(additionalParties(ctx.plaintiffs, ctx.defendants)).forEach((copy, index) => {
        if (!form1A) return;
        for (const box of fillForm(form1A, { ...ctx, additional: copy })) if (box.state === "filled" && box.value !== undefined) forms[`1A-${index + 1}:${box.box}`] = String(box.value);
      });
    }
  }

  // The Case file page.
  const record = readCaseRecord(built.master, "small-claims");
  const responding = built.shown.side?.state === "answered" && built.shown.side.value === "responding";
  const fees = casePracticalOf({ master: built.master, courtPath: "small-claims", stepId: step, city: record.city, responding }).practical?.fees ?? [];
  // Saved in this order: created_at keeps it, as the route's column does (two on one day stay in the order saved).
  const rows = eventsOldestFirst(built.events.map(eventRowOf).map((row, index) => ({ ...row, occurred_at_normalized: typeof row.occurred_at_normalized === "string" ? row.occurred_at_normalized : null, created_at: String(index).padStart(6, "0") })));
  // The panel printed (CaseFactsPanel printed: the same rows, no deadlines of its own), then the page's own sections; never the
  // Overview's step, forms and deadline lines, which this page does not draw (S3's deadline was counted twice: the Overview's
  // line and the page's own, which match when no counted-from day is known).
  const caseFile = linesOf(
    panelPart,
    fees.map((fee) => `fee: ${fee.label}: ${fee.amount}`),
    keyDateLines(record).map((line) => `key date: ${line.shown}: ${line.label}`),
    deadlines.map((item) => `deadline: ${item.what} ${item.date}${item.countedFrom ? ` counted from ${valuesOf(item.countedFrom).join(" ")}` : ""}`),
    `story: ${storyWordsOfFile(built.shown)}`,
    rows.map(({ created_at: _saved, ...row }) => `step recorded: ${valuesOf(row).join(" ")}`),
  );

  // The Drafts page: each draft made from the case, over the drafts' timeline (the route lists events newest saved first).
  const given = { timeline: draftTimelineOf(rows, []), intake: ((built.master.intakeData ?? {}) as Record<string, unknown>), now: new Date(`${CHECK_TODAY}T12:00:00`), documents: [] };
  // What the case layout gives the page (app/cases/[id]/layout.tsx): the position's confirmed stage and the case file's side.
  const offeredTo = { courtPath: "small-claims" as const, master: built.master, confirmedStage: readCasePosition(built.master, "small-claims").confirmedStage, responding: respondsToTheCase(caseFileOfMaster(built.master, "small-claims")), stepId: step };
  const drafts = linesOf(
    offeredDraftsOfCase(offeredTo, ctx, given).flatMap((draft) => draftAsPlainText(draft).split("\n").map((line) => `${draft.kind}: ${line}`)),
  );

  const events = linesOf(built.events.map((event) => `${event.occurredAtNormalized ?? event.occurredAtRaw}: ${event.title}`));
  const deadline = linesOf(deadlines.map((item) => `${item.what} ${item.date}${item.countedFrom ? ` counted from ${valuesOf(item.countedFrom).join(" ")}` : ""}${item.fromDay ? ` from ${item.fromDay}` : ""}`));
  // The checklist (ResultsBlocks.tsx) and the Documents page's evidence list (EvidenceItems.tsx; item 6 of 24 Dec 2026).
  const documents = linesOf(
    scResults(built.shown).elements.flatMap((line) => [
      `checklist ${line.elementId}: ${line.recorded ?? "not answered"}${line.covered?.length ? ` (from the evidence you listed: ${line.covered.join("; ")})` : ""}`,
      ...(line.amountsClaimed ?? []).map((part) => `checklist ${line.elementId} amount claimed: ${part.words ? `${part.words}: ` : ""}${part.figure}`),
    ]),
    // The Documents page's list, each with the checklist item it shows (scResults evidenceLinks; item 4 of 25 Dec 2026).
    (() => { const own = caseFileOfMaster(built.master, "small-claims"); const results = scResults(own); const said = (item: string) => `${storySaysHeld(item, own.storyText || own.savedStory || "") ? "evidence you said you have" : "evidence you listed"}: ${item}`; return results.evidenceLinks.length ? results.evidenceLinks.flatMap(({ item, elementId }) => [said(item), `evidence link: ${item} -> ${elementId ?? "not linked"}`]) : confirmedEvidenceItems(own).map(said); })(),
  );
  return { built, views: { page1, page2, overview, forms, events, deadline, caseFile, drafts, documents, step, asked: built.pageOneAsked.map((item) => item.field), refused: built.refused } };
}
