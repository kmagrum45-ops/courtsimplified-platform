/**
 * A SAVED CASE FROM A SAVED READING, BY THE SITE'S OWN SAVE PATH (build spec s. 12, "free regression check on every change":
 * every page rebuilt from saved real readings, no AI call). Used by scripts/verification/verifySavedReadings.ts.
 *
 * The case is made the way the browser makes it, through the same shared functions, in the same order:
 *   1. the home page's first save (HomeLocationGate.tsx): the story, the city, the start answers (situation.ts situationSection)
 *      and the reading kept as home.understood with home.readFrom = the story;
 *   2. page 1 (CaseQuestions.tsx): the record read through flowCaseFileOf (useFlowRecord), the story's answers and their marks
 *      written through the one writer (caseWrite.ts writeAnswer: builder.storyHeld, then builder.initialAnswers), the element map
 *      (flow.elementStates), then each question the run answered by hand, by its words, and "I do not know yet" as an unknown,
 *      then the run's answers on the Parties step ("parties" given entries: whom the claim is against, "Is it incorporated?", a
 *      detail typed, "Same address as Defendant 1"), each through the change PartiesStep.tsx saves. `pageOne` is page 1 as
 *      first drawn, before those answers;
 *   3. "Show me my case": the review and the confirmation (intakeReview.ts transitionReview "review" then "confirm");
 *   4. page 2's one "Yes, this is right" (CaseTogether.tsx confirmStory): the marks cleared except a day with two readings, the
 *      parties through pageTwoConfirmOffers + withAllConfirmed + writeParties, and the story's events as left
 *      (storyEvents.ts eventsAsLeft, storyContacts.ts storyEventSaveBody: what POST /api/cases/events stores).
 * Stand-ins (no browser, no database): the intake recovery is a plain object store (as test:reading-stated's realWrite); the
 * case_events table is the list of storyEventSaveBody bodies; a press that the browser would refuse (an unanswered essential
 * question) is reported, never forced.
 */
import fs from "node:fs";
import path from "node:path";
import { writeAnswer, writeParties, type CaseWriteRecovery } from "../../../app/_components/caseWrite";
import { caseFileOfMaster } from "../../../src/lib/case-system/caseFile/caseFileOfMaster";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import { missingFacts } from "../../../src/lib/case-system/caseFile/missingFacts";
import { eventsAsLeft } from "../../../src/lib/case-system/caseFile/storyEvents";
import { storyEventSaveBody } from "../../../src/lib/case-system/caseFile/storyContacts";
import { elementMapForKind } from "../../../src/lib/case-system/flow/elementMapForKind";
import { flowCaseFileOf, shownCaseFileOfMaster } from "../../../src/lib/case-system/flow/flowCaseFile";
import { storyAnswers, storyHeldOf } from "../../../src/lib/case-system/flow/storyAnswers";
import { smallClaimsKinds } from "../../../src/lib/case-system/flow/storyStated";
import { kindShownName } from "../../../src/lib/case-system/caseFile/kindShown";
import { transitionReview, inputRevision } from "../../../src/lib/case-system/intakeReview";
import type { Checkpoint } from "../../../src/lib/case-system/intakeCheckpoint";
import { QUESTION_BANK } from "../../../src/lib/case-system/intake/questionBank";
import { partiesRecordOf, partiesToConfirmOf, storyPartyOffersOf } from "../../../src/lib/case-system/parties/otherPartySuggestion";
import { againstQuestionOf, asksIncorporated, withAgainstChosen, withAllConfirmed, withSameAddressAs, withStartChoice, withStoryPartiesHeld, type AgainstChoice, type Incorporated, type Party, type PartiesRecord, type PartyDetail } from "../../../src/lib/case-system/parties/parties";
import { pageTwoConfirmOffers } from "../../../src/lib/case-system/flow/pageTwoParties";
import { JUST_SERVED, situationSection, type Situation } from "../../../src/lib/case-system/situation/situation";

export type SavedReading = {
  reading: string;
  run: string;
  platform: string;
  commit: string;
  readSeconds: number | null;
  given: { what: string; value: string; where: string; facts?: string[] }[];
  stated: { fact: string; value: string; quote: string }[];
  missing: string[];
  events: { date: string; label: string; quote: string; act?: string }[];
  people: Record<string, string>[];
  kindShown?: string;
  /** The reading's own kinds, when the run kept the whole reading (T5's r3 and r4, 24 Dec 2026): used as they are. */
  kinds?: string[];
};
export type ExpectedValue = { what: string; value: string; pattern?: string; places: string[]; codeRead?: true; never?: true };
export type SavedStory = { id: string; name: string; city: string; start: string; story: string; note?: string; readings: SavedReading[]; expected?: ExpectedValue[] };

export const SAVED_READINGS_DIR = path.join("scripts", "verification", "fixtures", "saved-readings");
export function savedStories(): SavedStory[] {
  const order = ["T1", "T2", "T3", "T4", "T5", "F-1", "S1", "S2", "S3", "S4", "L-1", "M-1"];
  return fs.readdirSync(SAVED_READINGS_DIR).filter((name) => name.endsWith(".json") && name !== "baseline.json")
    .map((name) => JSON.parse(fs.readFileSync(path.join(SAVED_READINGS_DIR, name), "utf8")) as SavedStory)
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

/** The start answers a journey's `start` names (the acceptance harness's startAnswersOf, as the record keeps them). */
export function situationOfStart(start: string): Situation {
  const [where, papers, receivedOn, ...rest] = start.split(":");
  // A person served is always asked what has happened since (situation.ts nextSituationQuestion, "stage"); the live script
  // answers "Nothing else yet. I was just served" unless the journey names a step (tests/browser/harness/situation.ts). Left
  // out, page 1 asked S3 "Have you filed a Defence (Form 9A) with the court yet?", which the live page never asks, and the
  // free check's "Show me my case" was refused on both S3 readings.
  // No day in the start ("served:small-claims-7A:"): none asked there, as the live start asks none since R56 (site owner,
  // 29 Dec 2026, item 9: the story comes first); page 1 reads it from the story or asks it (test:served-papers item 5).
  if (where === "served") return { where: "served", court: "small-claims", courtFrom: "papers", papers, ...(receivedOn ? { receivedOn } : {}), stage: rest.length ? rest.join(":") : JUST_SERVED } as Situation;
  if (where === "going") return { where: "going", started: "me", court: "small-claims", courtFrom: "choice", stage: [papers, receivedOn].filter(Boolean).join(":") } as Situation;
  return { where: "starting", filed: "nothing", court: "small-claims", courtFrom: "choice" } as Situation;
}

/** The reading as /api/case/understand returns it, from what the run saved (the parts the run did not save are empty). */
function understandingOf(story: SavedStory, reading: SavedReading | null, situation: Situation): Record<string, unknown> | null {
  if (!reading) return null;
  // The kind page 2 showed, by its shown name (caseFile/kindShown.ts kindShownName) or its list name.
  const namesOf = (id: string, name: string) => [name, kindShownName(null, id), kindShownName(null, id, false), kindShownName(null, id, true, false)].filter((each): each is string => Boolean(each));
  const exact = reading.kindShown ? smallClaimsKinds().find((item) => namesOf(item.id, item.name).includes(reading.kindShown!))?.id : undefined;
  // Else the kind whose name, without its leading "A " or "An ", ends what page 2 showed: the story fit's own words are put
  // before it and were not saved (S4, paid run 51358604576: "A wedding supplier who let you down" is "A supplier who let you
  // down"). The longest such name, so a short shared ending never wins over a fuller one.
  const bare = (name: string) => name.replace(/^(?:A|An)\s+/, "").toLowerCase();
  const shownBare = reading.kindShown ? reading.kindShown.toLowerCase() : "";
  const endings = exact || !shownBare ? [] : smallClaimsKinds().flatMap((item) => namesOf(item.id, item.name).map((name) => ({ id: item.id, end: bare(name) }))).filter(({ end }) => end.length > 0 && shownBare.endsWith(` ${end}`));
  const kind = exact ?? endings.sort((a, b) => b.end.length - a.end.length)[0]?.id;
  return {
    summary: "", facts: [], matters: [{ title: "", court: "small-claims" }], mainCourt: "small-claims",
    side: situation.where === "served" ? "responding" : "starting", suggestedSide: null, stage: "", questions: [], asksForPrediction: false,
    step: null, kinds: reading.kinds ?? (kind ? [kind] : []), stated: reading.stated, missing: reading.missing,
    events: reading.events.map(({ date, label, quote, act }) => ({ date, label, quote, ...(act ? { act } : {}) })),
    people: reading.people.map(({ line: _line, quoteFrom: _from, ...person }) => { void _line; void _from; return person; }),
    regime: null,
  };
}

export type BuiltCase = {
  master: Record<string, unknown>;
  checkpoint: Checkpoint;
  /** What every page shows (flowCaseFile.ts shownCaseFileOfMaster). */
  shown: CaseFile;
  /** What a form box and a deadline read (caseFileOfMaster). */
  own: CaseFile;
  /** Page 1's questions as first shown, before any hand answer: field ids and words. */
  pageOneAsked: { field: string; words: string }[];
  /** The page-1 record (flowCaseFileOf) as page 1 drew it. */
  pageOne: CaseFile;
  /** The page-2 record, before Yes (as page 2 drew it). */
  pageTwo: CaseFile;
  /** The case's events list after Yes (the bodies POST /api/cases/events stores). */
  events: Record<string, unknown>[];
  /** What the browser would have refused, in plain words (empty when every press went through). */
  refused: string[];
};

const ID = "00000000-0000-4000-8000-0000000005a1";
const objectOf = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

export function buildSavedCase(story: SavedStory, reading: SavedReading | null, options: { confirm: boolean } = { confirm: true }): BuiltCase {
  const situation = situationOfStart(story.start);
  const understanding = understandingOf(story, reading, situation);
  const checkpoint = {
    version: 1, flowId: ID, courtPath: "small-claims", revision: "00000000-0000-4000-8000-0000000005a2",
    sections: {
      story: { text: story.story, location: { province: "Ontario", city: story.city } },
      ...situationSection(situation),
      ...(understanding ? { home: { understood: { understanding }, readFrom: story.story } } : {}),
    },
  } as unknown as Checkpoint;
  const sections = checkpoint.sections as unknown as Record<string, Record<string, unknown>>;
  const master: Record<string, unknown> = { source: "builder-created-shell", lifecycleStage: "intake-started", workflowStatus: { intakeCompleted: false, intakeReview: { version: 1 } }, intakeCheckpoint: checkpoint };
  const recovery: CaseWriteRecovery = {
    read: (section, key) => sections[section]?.[key],
    put: (section, key, value) => { sections[section] = { ...(sections[section] ?? {}), [key]: value }; },
    getReview: () => ({ checkpoint }),
    getSavedMaster: () => master,
  };
  const signedIn = true;
  const record = () => flowCaseFileOf(checkpoint, master as never, signedIn);
  const refused: string[] = [];

  // Page 1.
  // The page's two effects (the story's answers and marks; the element map) run again each time the record changes, until
  // nothing new is written, as React re-runs them on every new record.
  let storyIds = 0;
  for (let pass = 0; pass < 5; pass += 1) {
    const before = JSON.stringify(checkpoint.sections);
    const now = record();
    const answers = storyAnswers(now, objectOf(recovery.read("builder", "initialAnswers")));
    if (Object.keys(answers).length) {
      writeAnswer(recovery, "builder", "storyHeld", { ...objectOf(recovery.read("builder", "storyHeld")), ...storyHeldOf(now, answers) }, { touched: false });
      writeAnswer(recovery, "builder", "initialAnswers", { ...objectOf(recovery.read("builder", "initialAnswers")), ...answers });
    }
    // The story's parties, each on its one entry from the first reading, marked the story's until page 2's Yes (CaseQuestions.tsx,
    // parties.ts withStoryPartiesHeld; owner, 28 Dec 2026).
    const file = record();
    const parties = partiesRecordOf(file, checkpoint.sections as Record<string, unknown>);
    const held = withStoryPartiesHeld(parties, storyPartyOffersOf(file, checkpoint.sections as Record<string, unknown>, signedIn, "small-claims", parties), () => `story-party-${++storyIds}`);
    if (JSON.stringify(held) !== JSON.stringify(parties)) writeParties(recovery, held);
    const elements = elementMapForKind(record());
    if (elements && JSON.stringify(elements) !== JSON.stringify(recovery.read("flow", "elementStates") ?? null)) writeAnswer(recovery, "flow", "elementStates", JSON.parse(JSON.stringify(elements)));
    if (JSON.stringify(checkpoint.sections) === before) break;
  }
  const pageOne = record();
  const wordsOf = (field: string, words?: string) => words || (QUESTION_BANK.find((question) => question.id === field)?.text ?? field);
  const pageOneAsked = missingFacts(pageOne, "questions").map((item) => ({ field: item.field, words: wordsOf(item.field, item.words) }));
  // The run's own hand answers, each to the question it answered (matched by the words the run saw, cut at 80 letters).
  for (const given of reading?.given ?? []) {
    if (!["choice", "unsure", "typed"].includes(given.where)) continue;
    const asked = missingFacts(record(), "questions").map((item) => ({ field: item.field, words: wordsOf(item.field, item.words) }));
    const hit = asked.find((item) => item.words.startsWith(given.what.slice(0, 60)) || given.what.startsWith(item.words.slice(0, 60)));
    if (!hit) continue;
    if (given.where === "unsure") {
      const unsure = (recovery.read("builder", "initialUnknowns") as string[] | undefined) ?? [];
      writeAnswer(recovery, "builder", "initialUnknowns", [...unsure, hit.field]);
    } else {
      writeAnswer(recovery, "builder", "initialAnswers", { ...objectOf(recovery.read("builder", "initialAnswers")), [hit.field]: given.value });
    }
  }
  // The run's own answers on page 1's Parties step, in the order given, each through the change PartiesStep.tsx saves
  // (writeParties): facts ["against"] is "Who are you making the claim against?" (withAgainstChosen, the offers from
  // storyPartyOffersOf as the step reads them); ["incorporated"] the business's "Is it incorporated?"; ["detail", <who>,
  // <detail>] a detail typed in an entry; ["same-address"] "Same address as Defendant 1" on the next defendant
  // (withSameAddressAs). <who> is "you" or "Defendant <n>" (the other side's entries in order). The owner's live test of
  // L-1, 27 Dec 2026, items 2 and 3.
  for (const given of reading?.given ?? []) {
    if (given.where !== "parties") continue;
    const file = record();
    const parties = partiesRecordOf(file, checkpoint.sections as Record<string, unknown>);
    const others = parties.list.filter((party) => party.side === "other" && !party.you);
    const who = (name: string): Party | undefined => (name === "you" ? parties.list.find((party) => party.you) : others[Number(/^Defendant (\d+)$/.exec(name)?.[1] ?? 0) - 1]);
    const save = (change: PartiesRecord | null) => { if (change) writeParties(recovery, change); else refused.push(`page 1 parties answer not applied: ${JSON.stringify(given.facts)}`); };
    const [kind, name, detail] = given.facts ?? [];
    let n = 0;
    if (kind === "against") {
      const question = againstQuestionOf(parties, storyPartyOffersOf(file, checkpoint.sections as Record<string, unknown>, signedIn, "small-claims", parties));
      save(question ? withAgainstChosen(parties, question, given.value as AgainstChoice, () => `saved-party-${++n}`) : null);
    } else if (kind === "incorporated") {
      const business = others.find(asksIncorporated);
      save(business ? { ...parties, list: parties.list.map((party) => (party.id === business.id ? { ...party, incorporated: given.value as Incorporated } : party)) } : null);
    } else if (kind === "detail") {
      const party = name ? who(name) : undefined;
      save(party && detail ? { ...parties, list: parties.list.map((each) => (each.id === party.id ? { ...each, details: { ...each.details, [detail as PartyDetail]: given.value.trim() }, unsure: each.unsure.filter((item) => item !== detail) } : each)) } : null);
    } else if (kind === "same-address") {
      const from = who(given.value);
      const to = others.find((party) => from && party.id !== from.id && !party.details.street?.trim());
      save(from && to ? withSameAddressAs(parties, to.id, from.id) : null);
    }
  }

  // "Show me my case".
  try {
    const now = "2026-12-22T12:00:00.000Z";
    const reviewed = transitionReview(objectOf(master.workflowStatus), checkpoint, "review", inputRevision(checkpoint), now, master);
    master.workflowStatus = transitionReview(reviewed, checkpoint, "confirm", inputRevision(checkpoint), now, master);
  } catch (error) {
    refused.push(`"Show me my case" refused: ${(error as Error).message}`);
  }

  // Page 2, then its one "Yes, this is right".
  const pageTwo = record();
  let events: Record<string, unknown>[] = [];
  if (options.confirm) {
    const held = objectOf(recovery.read("builder", "storyHeld")) as Record<string, { otherReading?: unknown }>;
    writeAnswer(recovery, "builder", "storyHeld", Object.fromEntries(Object.entries(held).filter(([, mark]) => typeof mark?.otherReading === "string")));
    // Where the story and the start disagree (T4: the city box "ottawa", the story Barrie), page 2 asks which is right; the
    // person presses the story's, as the live script does (row T4-3), through the page's own save (CaseTogether.tsx:
    // withStartChoice). Without it the saved case kept the start's city in Form 7A, the Overview and the drafts.
    for (const conflict of partiesToConfirmOf(pageTwo, checkpoint.sections as Record<string, unknown>, signedIn, "small-claims").conflicts) {
      writeParties(recovery, withStartChoice(partiesToConfirmOf(record(), checkpoint.sections as Record<string, unknown>, signedIn, "small-claims").record, conflict, "story"));
    }
    const chosen = record();
    const toConfirm = partiesToConfirmOf(chosen, checkpoint.sections as Record<string, unknown>, signedIn, "small-claims");
    const offers = pageTwoConfirmOffers(chosen, toConfirm);
    if (offers.length || toConfirm.people.length) {
      let n = 0;
      writeParties(recovery, withAllConfirmed(toConfirm.record, offers, toConfirm.people, () => `saved-${++n}`));
    }
    // Each event as page 2 saves it, with its contact unless unticked (storyContacts.ts storyEventSaveBody, the one body
    // StoryEvents.tsx sends): built with savedEventRequest alone, check 12 listed 50 contacts the site keeps as missed.
    const asLeft = eventsAsLeft(pageTwo.readEvents, recovery.read("builder", "storyEventsChanged"), recovery.read("builder", "storyEventsSetAside"));
    const unticked = (recovery.read("builder", "storyEventsNotContact") as string[] | undefined) ?? [];
    events = asLeft.map((event) => storyEventSaveBody(ID, event, asLeft, unticked));
  }
  return { master, checkpoint, shown: shownCaseFileOfMaster(master, "small-claims"), own: caseFileOfMaster(master, "small-claims"), pageOneAsked, pageOne, pageTwo, events, refused };
}
