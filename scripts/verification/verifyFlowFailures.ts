/**
 * THE NEW SMALL CLAIMS FLOW UNDER FAILURE, WITHOUT A BROWSER (site owner, 30 Nov 2026: "failure tests: failed save,
 * double click, back button, two tabs, reload mid-step"). A SIZING suite: written to state each property, run against
 * the code as it is, and every failure reported; nothing in the site was changed to make it pass.
 *
 * The flow (app/builder/_flow/, behind SC_FLOW_V2) saves every answer through the one writer (caseWrite.ts writeAnswer)
 * into the tab's checkpoint; IntakeRecovery.tsx keeps the checkpoint in sessionStorage (intakeCheckpoint.ts
 * writeIntakeSession), sends the fact edits to POST /api/cases/facts (factSave.ts / factRecord.ts applyFactWrites, numbered
 * by the server, a stale edit refused as a conflict and held as "Not saved yet": pendingFacts.ts afterSend), saves the
 * whole checkpoint with a revision check (intakeCheckpoint.ts saveCheckpoint) and confirms through saveReviewTransition.
 * Those pieces are pure or take a database client, so they run here on a stand-in database. The store itself lives inside
 * a React effect (IntakeRecovery.tsx RecoveryProvider) and cannot be run without a browser: its `put` is stood in for by a
 * plain tab (`tabOf`, which, as the real put does, changes nothing for a value it already holds), and the Questions page's
 * saves (CaseQuestions.tsx `save`, `notSure`) are copied as `pressQuestionsSave`. Each is named where it is used.
 *
 * Properties, one group per behaviour:
 *   FAILED SAVE  a save the database refuses or loses leaves the saved case as it was (no half-written record); the retry
 *                saves the same answers; a save that landed but answered an error is not saved twice nor taken for
 *                another tab; the unsent facts wait for the retry; a signed-in person is told in plain words.
 *   DOUBLE CLICK pressing Save twice records each answer once; the same facts sent twice are numbered once; creating the
 *                case twice makes one case; Confirm pressed twice ends confirmed and is never undone in between.
 *   BACK BUTTON  going back to the Questions page asks nothing already answered; the Understood step offers nothing
 *                already confirmed; going forward the review shows each answer.
 *   TWO TABS     a checkpoint save from a tab that had not seen the other tab's save is refused, and the other tab's
 *                answer is kept; a fact edit made against an older view is refused and held as "Not saved yet"; a
 *                Parties save made without seeing the newest saved Parties record is not applied silently.
 *   RELOAD       answers saved on the Questions page come back from the tab's storage, and from the account with the
 *                tab's storage gone; a reload before the save reached the account keeps the newer answers; unsent fact
 *                edits survive the reload; words typed on the Questions page before Save reach somewhere a reload reads.
 *   BROWSER NEEDED items are printed as such, never silently skipped: each says what a browser test must assert.
 * Self-tests feed each property's predicate a broken outcome, so every check is shown able to fail.
 *
 * Failure it exists to catch: an answer lost or counted twice when a save fails, a button is pressed twice, the person
 * goes Back, works in two tabs, or reloads part way through a step.
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { withoutComments } from "./verifyOneWriter";
import type { SupabaseClient } from "@supabase/supabase-js";
import { writeAnswer, type CaseWriteRecovery } from "../../app/_components/caseWrite";
import { caseFileOf, CASE_FILE_SECTION, changesOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { missingFacts, FLOW_QUESTIONS } from "../../src/lib/case-system/caseFile/missingFacts";
import { offerChoicesOf } from "../../src/lib/case-system/caseFile/offerChoice";
import { readingOfSections, withStoryStated, kindChoices, smallClaimsKinds } from "../../src/lib/case-system/flow/storyStated";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { storyAnswers } from "../../src/lib/case-system/flow/storyAnswers";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import { FLOW_YES_NO } from "../../src/lib/case-system/copy/flowCopy";
import { canonicalJson } from "../../src/lib/case-system/canonicalJson";
import { createCheckpointCase, readCheckpoint, readIntakeSession, saveCheckpoint, saveReviewTransition, writeIntakeSession, type Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { inputRevision, remainingEssentialQuestions, reviewPhase } from "../../src/lib/case-system/intakeReview";
import { applyFactWrites, factRecordsOf, highestSeq } from "../../src/lib/case-system/caseFile/factRecord";
import { afterSend, notSavedYet, pendingWrites, type SendResponse } from "../../src/lib/case-system/caseFile/pendingFacts";
import { sectionWithSavedParties, withStoredFacts, PARTIES_SEQ } from "../../src/lib/case-system/caseFile/serverFacts";
import { MATRIX_STORIES } from "../../tests/browser/matrix/matrixStories";

const ROOT = process.cwd();
const started = performance.now();
let failures = 0;
const failed: string[] = [];
/**
 * The checks that fail today, by cause (the sizing run of 30 Nov 2026, site owner's step A), keyed by the check's id (its
 * first word). Only shrinks: a failure not listed fails the suite; a listed check that passes fails until its entry is
 * deleted (the fix PR deletes it).
 */
const KNOWN: Record<string, string> = {
  FS4a: "site wrong: IntakeRecovery.tsx's \"Your intake has not been saved…\" is not mapped by failureWords, so a signed-in person reads \"intake\"",
  DC3b: "site wrong: a second Confirm on an unchanged confirmed case writes \"review\" first (intakeReview.ts transitionReview), unconfirming it until the second write lands",
  TT3: "not yet decided: Parties saves are last-write-wins by the owner's choice of 24 Nov 2026 (serverFacts.ts); a second tab replaces the first silently",
};
const knownSeen = new Set<string>();
const check = (name: string, ok: boolean, detail = "") => {
  const id = name.split(" ")[0];
  const known = !ok && KNOWN[id];
  if (known) knownSeen.add(id);
  console.log(`${ok ? "pass" : known ? "KNOWN" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}${known ? `\n      known: ${known}` : ""}`);
  if (!ok && !known) { failures += 1; failed.push(name); }
};
const browserNeeded: string[] = [];
const needsBrowser = (name: string, assert: string) => { browserNeeded.push(name); console.log(`BROWSER NEEDED  ${name}\n      a browser test must assert: ${assert}`); };

const OWNER = "11111111-1111-4111-8111-111111111111";
const ID = "22222222-2222-4222-8222-222222222222";
const COURT = "small-claims" as const;
const KIND_QUESTION = "sc-orient-dispute-category";
const STORY = MATRIX_STORIES.find((story) => story.id === "chrome-kitchen") ?? MATRIX_STORIES.find((story) => story.court === "small-claims")!;
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/** A Small Claims checkpoint after the start and the story, with nothing answered yet. */
function startCheckpoint(story: typeof STORY = STORY): Checkpoint {
  return { version: 1, flowId: ID, courtPath: COURT, revision: randomUUID(), sections: { story: { text: story.text, location: { province: "Ontario", city: story.city } }, situation: { record: { ...story.situation, courtFrom: "choice" } } } } as unknown as Checkpoint;
}

/** The record each flow step reads, built exactly as useFlowRecord.ts builds it. */
function flowRecord(checkpoint: Checkpoint, savedMaster: Record<string, unknown> | null, signedIn: boolean): CaseFile {
  const sections = checkpoint.sections as Record<string, unknown>;
  const base = caseFileOf(checkpoint, savedMaster ?? undefined);
  const story = base.storyText ?? "";
  return withStoryStated(base, { story, reading: readingOfSections(sections, story), signedIn, choices: offerChoicesOf(sections) });
}

/** STAND-IN for the tab's store (IntakeRecovery.tsx put): sets the value, renews the revision, and, as the real put does,
 * changes nothing for a value it already holds (canonicalJson). Counts the puts that changed something. */
function tabOf(checkpoint: Checkpoint, savedMaster: Record<string, unknown> | null = null) {
  const state = { checkpoint: clone(checkpoint), changedPuts: 0, savedMaster };
  const recovery: CaseWriteRecovery = {
    read: (section, key) => state.checkpoint.sections[section]?.[key],
    put: (section, key, value) => {
      const encoded: unknown = JSON.parse(JSON.stringify(value instanceof Set ? [...value] : value ?? null));
      if (canonicalJson(state.checkpoint.sections[section]?.[key]) === canonicalJson(encoded)) return;
      state.changedPuts += 1;
      state.checkpoint = { ...state.checkpoint, revision: randomUUID(), sections: { ...state.checkpoint.sections, [section]: { ...state.checkpoint.sections[section], [key]: encoded } } };
    },
    getReview: () => ({ checkpoint: state.checkpoint }),
    getSavedMaster: () => state.savedMaster,
  };
  return { recovery, state, record: (signedIn = false) => flowRecord(state.checkpoint, state.savedMaster, signedIn) };
}

/** A plausible answer of the right kind for a Questions page item. */
function answerFor(item: ReturnType<typeof missingFacts>[number], record: CaseFile): string {
  const bank = QUESTION_BANK.find((question) => question.id === item.field);
  if (item.field === KIND_QUESTION) return kindChoices(record, false)[0]?.id ?? smallClaimsKinds()[0].id;
  if (bank?.answerType === "yes-no") return FLOW_YES_NO[0];
  if (bank?.answerType === "date") return "2026-03-02";
  if (item.facts.includes("amount" as never)) return "1500";
  return "Synthetic answer words";
}
/** A different answer of the same kind (a second tab's). */
function otherAnswerFor(item: ReturnType<typeof missingFacts>[number], first: string): string {
  const bank = QUESTION_BANK.find((question) => question.id === item.field);
  if (item.field === KIND_QUESTION) return smallClaimsKinds().find((kind) => kind.id !== first)!.id;
  if (bank?.answerType === "yes-no") return first === FLOW_YES_NO[0] ? FLOW_YES_NO[1] : FLOW_YES_NO[0];
  if (bank?.answerType === "date") return "2026-04-05";
  if (item.facts.includes("amount" as never)) return "2500";
  return "Other words from another tab";
}
const questionsOf = (record: CaseFile) => missingFacts(record, "questions").filter((item) => QUESTION_BANK.some((question) => question.id === item.field));

/** COPY of page 1's saves (CaseQuestions.tsx `save` and `notSure`; the component's own functions cannot run without
 * React): each typed answer for a question still on the page merged over the saved answers; "I'm not sure" added to the
 * unknowns, once each. (Two pages, 1 Dec 2026; it was QuestionsStep.tsx `save`.) */
function pressQuestionsSave(recovery: CaseWriteRecovery, record: CaseFile, drafts: Record<string, string>, unsure: string[] = []) {
  const questions = missingFacts(record, "questions");
  const typed = Object.fromEntries(Object.entries(drafts).filter(([id, words]) => words.trim() && questions.some((item) => item.field === id)));
  if (Object.keys(typed).length) writeAnswer(recovery, "builder", "initialAnswers", { ...object(recovery.read("builder", "initialAnswers")), ...typed });
  const listOf = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);
  if (unsure.length) writeAnswer(recovery, "builder", "initialUnknowns", [...new Set([...listOf(recovery.read("builder", "initialUnknowns")), ...unsure])]);
}

/** What the story states, held as the person's answers when page 1 reads it: the real function (flow/storyAnswers.ts), as
 * CaseQuestions.tsx writes it. (Two pages, 1 Dec 2026; it was a copy of the Understood step's "Yes, all".) */
function pressYesAll(recovery: CaseWriteRecovery, record: CaseFile) {
  const held = object(recovery.read("builder", "initialAnswers")) as Record<string, string>;
  const fromStory = storyAnswers(record, held);
  if (!Object.keys(fromStory).length) return;
  writeAnswer(recovery, "builder", "initialAnswers", { ...held, ...fromStory });
}

/** A stand-in database (the cases table, one row) with failures on demand. Every write stamps a new updated_at. */
function fakeDb() {
  const state = { row: null as Record<string, unknown> | null, writes: 0, failWrite: null as null | "error" | "lost-reply", failRead: false, clock: 0 };
  const db = {
    from() {
      let values: Record<string, unknown> | undefined;
      let inserting: Record<string, unknown> | undefined;
      const filters: Record<string, unknown> = {};
      const matches = () => state.row !== null && Object.entries(filters).every(([key, value]) => state.row![key] === value);
      const write = () => {
        if (state.failWrite === "error") { state.failWrite = null; return { data: null, error: { message: "synthetic network failure" } }; }
        if (!matches()) return { data: [], error: null };
        state.row = { ...state.row!, ...clone(values!), updated_at: `t${++state.clock}` };
        state.writes += 1;
        if (state.failWrite === "lost-reply") { state.failWrite = null; return { data: null, error: { message: "synthetic lost reply" } }; }
        return { data: [{ id: state.row.id }], error: null };
      };
      const insert = () => {
        if (state.row && state.row.id === inserting!.id) return { data: null, error: { message: "duplicate key value violates unique constraint" } };
        state.row = { ...clone(inserting!), updated_at: `t${++state.clock}` };
        state.writes += 1;
        return { data: { id: state.row.id }, error: null };
      };
      const chain: Record<string, unknown> = {
        eq(key: string, value: unknown) { filters[key] = value; return chain; },
        abortSignal() { return chain; },
        select() { return values ? Promise.resolve(write()) : chain; },
        maybeSingle() { return Promise.resolve(state.failRead ? { data: null, error: { message: "synthetic read failure" } } : { data: matches() ? clone(state.row) : null, error: null }); },
        single() { return Promise.resolve(insert()); },
      };
      return {
        select() { return chain; },
        update(next: Record<string, unknown>) { values = next; return chain; },
        insert(next: Record<string, unknown>) { inserting = next; return chain; },
      };
    },
  } as unknown as Pick<SupabaseClient, "from">;
  const saved = () => readCheckpoint(object(state.row?.master_result).intakeCheckpoint, COURT, ID);
  return { db, state, saved, master: () => object(state.row?.master_result) };
}

/** A sessionStorage stand-in. */
function fakeStorage() {
  const items = new Map<string, string>();
  return { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => { items.set(key, value); }, removeItem: (key: string) => { items.delete(key); }, clear: () => items.clear() };
}

/** The questions answered in a checkpoint's builder answers that the Questions page lists again. */
const askedAgain = (record: CaseFile, answered: string[]) => questionsOf(record).map((item) => item.field).filter((field) => answered.includes(field));

// ---------------------------------------------------------------------------------------------------------------------
// Predicates (each property's test of an outcome), shared by the checks and the self-tests.
const P = {
  noHalfWrite: (ok: boolean, before: unknown, after: unknown) => ok || canonicalJson(before) === canonicalJson(after),
  holdsAnswers: (checkpoint: Checkpoint | null, answers: Record<string, string>) => Boolean(checkpoint) && Object.entries(answers).every(([id, words]) => object(checkpoint!.sections.builder?.initialAnswers)[id] === words),
  sameAfterRepeat: (once: unknown, twice: unknown) => canonicalJson(once) === canonicalJson(twice),
  numberedOnce: (firstSeq: number, secondSeq: number, conflicts: number) => firstSeq === secondSeq && conflicts === 0,
  notSilentlyReplaced: (refused: boolean, kept: boolean) => refused && kept,
  plainWords: (words: string) => !/\bintake\b|pending text/i.test(words) && /try again|retry/i.test(words),
};

async function main() {
  // ===== FAILED SAVE ===================================================================================================
  {
    const store = fakeDb();
    const start = startCheckpoint();
    await createCheckpointCase(store.db, OWNER, start);
    const tab = tabOf(start);
    const first = questionsOf(tab.record());
    const drafts = Object.fromEntries(first.slice(0, 2).map((item) => [item.field, answerFor(item, tab.record())]));
    pressQuestionsSave(tab.recovery, tab.record(), drafts);
    const before = store.master();
    store.state.failWrite = "error";
    const refused = await saveCheckpoint(store.db, OWNER, ID, tab.state.checkpoint, start.revision, () => true, true);
    check("FS1 failed save: a write the database refuses leaves the saved case exactly as it was (no half-written record)", !refused.ok && P.noHalfWrite(refused.ok, before, store.master()), JSON.stringify(refused));
    const retried = await saveCheckpoint(store.db, OWNER, ID, tab.state.checkpoint, start.revision, () => true, true);
    check("FS2 failed save: the retry saves the same answers", retried.ok && P.holdsAnswers(store.saved(), drafts), JSON.stringify({ ok: retried.ok, saved: store.saved()?.sections.builder }));

    store.state.failRead = true;
    const unread = await saveCheckpoint(store.db, OWNER, ID, { ...tab.state.checkpoint, revision: randomUUID() }, tab.state.checkpoint.revision, () => true, true);
    store.state.failRead = false;
    check("FS1b failed save: a save whose read fails writes nothing", !unread.ok && P.holdsAnswers(store.saved(), drafts));

    // A save that LANDED but whose reply was lost: the retry (same snapshot, same expected revision) must not save twice
    // nor be called "another tab".
    const lostTab = tabOf(store.saved()!);
    const more = questionsOf(lostTab.record());
    const moreDrafts = Object.fromEntries(more.slice(0, 1).map((item) => [item.field, answerFor(item, lostTab.record())]));
    pressQuestionsSave(lostTab.recovery, lostTab.record(), moreDrafts);
    const serverRevision = store.saved()!.revision;
    store.state.failWrite = "lost-reply";
    const lost = await saveCheckpoint(store.db, OWNER, ID, lostTab.state.checkpoint, serverRevision, () => true, true);
    const writesAfterLost = store.state.writes;
    const again = await saveCheckpoint(store.db, OWNER, ID, lostTab.state.checkpoint, serverRevision, () => true, true);
    // IntakeRecovery.tsx flush treats {rejected, intake-unchanged} as saved; "intake-conflict" says "Another tab changed this intake".
    const takenAsSaved = again.ok || (!again.ok && again.reason === "rejected" && again.error === "intake-unchanged");
    check("FS5 failed save: a save that landed but answered an error is, on retry, taken as saved: not written twice, not called another tab", !lost.ok && takenAsSaved && store.state.writes === writesAfterLost, JSON.stringify({ lost, again, writes: [writesAfterLost, store.state.writes] }));

    // The fact edits wait in the tab's buffer until the server accepts them.
    const changes = tab.state.checkpoint.sections[CASE_FILE_SECTION]?.changes;
    const writes = pendingWrites(changes);
    check("FS3a failed save: answers the Questions page saved leave fact edits waiting to be sent (a failed send keeps them for the retry)", writes.length > 0, `pendingWrites=${writes.length}; answered ${Object.keys(drafts).join(", ")}`);
    if (writes.length) {
      const applied = applyFactWrites(store.master(), COURT, ID, writes, new Date());
      if (applied.ok) {
        const after = afterSend(tab.state.checkpoint.sections, changes, { saved: applied.saved, conflicts: applied.conflicts, facts: applied.facts } as SendResponse);
        const left = pendingWrites(after[CASE_FILE_SECTION]?.changes);
        check("FS3b failed save: once the retry is accepted, nothing is left waiting and every fact is in the saved record", left.length === 0 && writes.every((write) => Boolean(factRecordsOf(after)[write.fact])), JSON.stringify({ left }));
      } else check("FS3b failed save: once the retry is accepted, nothing is left waiting and every fact is in the saved record", false, `applyFactWrites refused: ${applied.reject}`);
    }

    // Told plainly: every "not saved" message the store can show a signed-in person, through its own wording rule.
    // Comments blanked (verifyOneWriter.ts withoutComments): a message named only in a comment is not one the store shows.
    const source = withoutComments(readFileSync(path.join(ROOT, "app/_components/IntakeRecovery.tsx"), "utf8"));
    const messages = [...new Set([...source.matchAll(/"((?:Your|Review)[^"]*(?:could not be saved|has not been saved|was not saved)[^"]*)"/g)].map((match) => match[1]))];
    let failureWords: ((notice: string, signedIn: boolean) => string) | null = null;
    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL ||= "http://database.invalid";
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= "synthetic-not-a-key";
      failureWords = (await import("../../app/_components/IntakeRecovery")).failureWords;
    } catch (error) {
      check("FS4 failed save: the store's wording rule could be loaded offline", false, `import failed: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
    }
    if (failureWords) {
      const unplain = messages.filter((message) => !P.plainWords(failureWords!(message, true)));
      check(`FS4a failed save: each of the store's ${messages.length} "not saved" notices reaches a signed-in person in plain words (no "intake", says try again)`, unplain.length === 0, unplain.map((message) => `"${message}" -> "${failureWords!(message, true)}"`).join("\n      "));
    }
    // Page 1 shows a refused Confirm's error itself ("Show me my case", CaseQuestions.tsx; two pages, 1 Dec 2026, it was the
    // Review step), and page 2 any save it reports (CaseTogether.tsx): each through the plain-words rule. Asserted of every
    // save-failure alert the two pages have (each SAVE_FAILED( holds failureWords(), and at least one exists), never of a
    // count: page 2's re-confirm, one of them, was deleted with the old stamp (round 0.3, 10 Dec 2026).
    const review = readFileSync(path.join(ROOT, "app/builder/_flow/CaseQuestions.tsx"), "utf8") + readFileSync(path.join(ROOT, "app/builder/_flow/CaseTogether.tsx"), "utf8");
    const saveFailedCalls = review.split("SAVE_FAILED(").slice(1);
    const rawError = /\b(?:setError|onError)\((?:SAVE_FAILED\()?problem instanceof Error \? problem\.message/.test(review) || saveFailedCalls.length === 0 || saveFailedCalls.some((call) => !call.trimStart().startsWith("failureWords("));
    check("FS4b failed save (static, source read): the Review step's alert puts a save failure through the plain-words rule, not the store's raw error", !rawError, "app/builder/_flow/CaseQuestions.tsx confirm(): setError(problem.message) shows e.g. \"Your intake could not be saved. Your pending text remains in this tab. Please retry before continuing.\" or \"Review was not saved. Please retry.\" as thrown");
  }

  // ===== DOUBLE CLICK ==================================================================================================
  {
    const tab = tabOf(startCheckpoint());
    const list = questionsOf(tab.record());
    // Some answered, the last one "I'm not sure" (the story leaves only a few questions, so the split is by count).
    const drafts = Object.fromEntries(list.slice(0, Math.max(0, list.length - 1)).slice(0, 3).map((item) => [item.field, answerFor(item, tab.record())]));
    const unsure = list.slice(-1).map((item) => item.field);
    const record = tab.record();
    pressQuestionsSave(tab.recovery, record, drafts, unsure);
    const once = clone(tab.state.checkpoint.sections);
    const putsOnce = tab.state.changedPuts;
    // The second press of the same click: the component's drafts are not cleared until React renders again, so it sends the same drafts.
    pressQuestionsSave(tab.recovery, record, drafts, unsure);
    const twice = tab.state.checkpoint.sections;
    check("DC1a double click: Save pressed twice saves the answers once (the saved answers are the same as after one press)", P.sameAfterRepeat(once.builder, twice.builder), JSON.stringify({ once: once.builder, twice: twice.builder }));
    check("DC1b double click: Save pressed twice records each fact change once (nothing counted twice, no second write)", P.sameAfterRepeat(once[CASE_FILE_SECTION]?.changes, twice[CASE_FILE_SECTION]?.changes) && tab.state.changedPuts === putsOnce, `changed puts ${putsOnce} -> ${tab.state.changedPuts}; facts ${Object.keys(changesOf(once)).join(",")} -> ${Object.keys(changesOf(twice)).join(",")}`);
    const unknowns = twice.builder?.initialUnknowns;
    check("DC1c double click: \"I'm not sure\" pressed twice lists the question once", unsure.length === 1 && Array.isArray(unknowns) && unknowns.length === new Set(unknowns).size && unknowns.includes(unsure[0]), JSON.stringify({ questions: list.length, unsure, unknowns }));

    const store = fakeDb();
    const start = startCheckpoint();
    await createCheckpointCase(store.db, OWNER, start);
    let createdTwice: string | null = null;
    try { await createCheckpointCase(store.db, OWNER, start); } catch (error) { createdTwice = error instanceof Error ? error.message : String(error); }
    check("DC4 double click: starting the case twice makes one case and no error", createdTwice === null && store.state.writes === 1 && store.saved()?.revision === start.revision, JSON.stringify({ createdTwice, writes: store.state.writes }));

    // The same fact edits sent twice (a double press, or a resend after a timeout, before the first reply came back).
    const factTab = tabOf(start);
    pressQuestionsSave(factTab.recovery, factTab.record(), Object.fromEntries(questionsOf(factTab.record()).slice(0, 3).map((item) => [item.field, answerFor(item, factTab.record())])));
    const writes = pendingWrites(factTab.state.checkpoint.sections[CASE_FILE_SECTION]?.changes);
    const sent1 = applyFactWrites(store.master(), COURT, ID, writes, new Date());
    const sent2 = sent1.ok ? applyFactWrites(sent1.master, COURT, ID, writes, new Date()) : sent1;
    check("DC2 double click: the same facts sent twice are numbered once, with no conflict", writes.length > 0 && sent1.ok && sent2.ok && P.numberedOnce(highestSeq(sent1.facts), highestSeq(sent2.facts), sent2.conflicts.length), JSON.stringify({ writes: writes.length, sent1: sent1.ok && highestSeq(sent1.facts), sent2: sent2.ok && { seq: highestSeq(sent2.facts), conflicts: sent2.conflicts.length } }));

    // Confirm pressed twice (page 1's "Show me my case", CaseQuestions.tsx: transition("review") then transition("confirm"), each saved).
    const confirmStore = fakeDb();
    const ready = tabOf(startCheckpoint());
    pressYesAll(ready.recovery, ready.record());
    pressQuestionsSave(ready.recovery, ready.record(), {}, questionsOf(ready.record()).map((item) => item.field));
    const cp = ready.state.checkpoint;
    await createCheckpointCase(confirmStore.db, OWNER, cp);
    const remaining = remainingEssentialQuestions(cp, confirmStore.master()).map((question) => question.id);
    const press = async () => {
      const revision = inputRevision(cp);
      const reviewed = await saveReviewTransition(confirmStore.db, OWNER, ID, cp, "review", revision, () => true);
      const phaseBetween = reviewPhase(object(confirmStore.master().workflowStatus), cp);
      const confirmed = await saveReviewTransition(confirmStore.db, OWNER, ID, cp, "confirm", revision, () => true);
      return { reviewed: reviewed.ok || reviewed.error, confirmed: confirmed.ok || confirmed.error, phaseBetween, phase: reviewPhase(object(confirmStore.master().workflowStatus), cp) };
    };
    const firstPress = await press();
    const secondPress = await press();
    check("DC3a double click: Confirm pressed twice ends confirmed", firstPress.phase === "user-confirmed" && secondPress.phase === "user-confirmed", JSON.stringify({ remaining, firstPress, secondPress }));
    check("DC3b double click: a second Confirm on unchanged answers never undoes the confirmation on the way (a failed second write would leave the case unconfirmed)", firstPress.phase === "user-confirmed" && secondPress.phaseBetween === "user-confirmed", JSON.stringify({ firstPress, secondPress }));
  }

  // ===== BACK BUTTON ===================================================================================================
  {
    const tab = tabOf(startCheckpoint());
    const offered = missingFacts(tab.record(), "reading").map((item) => item.field);
    pressYesAll(tab.recovery, tab.record());
    check("BK2 back button: back on the Understood step, nothing already confirmed is offered again", missingFacts(tab.record(), "reading").length === 0, `offered before: ${offered.join(",")}; after: ${missingFacts(tab.record(), "reading").map((item) => item.field).join(",")}`);
    const list = questionsOf(tab.record());
    const drafts = Object.fromEntries(list.slice(0, 3).map((item) => [item.field, answerFor(item, tab.record())]));
    pressQuestionsSave(tab.recovery, tab.record(), drafts);
    // Back from the Review to the Questions page: the page is drawn again from the same record (SmallClaimsFlow.tsx popstate).
    const again = askedAgain(tab.record(), Object.keys(drafts));
    check("BK1 back button: back on the Questions page, no saved answer is asked again", again.length === 0, `asked again: ${again.join(", ")} (answered ${JSON.stringify(drafts)})`);
    const lines = reviewLines(tab.record());
    const factsAnswered = list.slice(0, 3).flatMap((item) => item.facts as string[]);
    const missingOnReview = factsAnswered.filter((fact) => lines.some((line) => line.fact === fact && "notAnswered" in line && line.notAnswered));
    check("BK3 back button: forward again, the review shows each saved answer (never \"Not answered yet\")", missingOnReview.length === 0, `shown as not answered: ${missingOnReview.join(", ")}`);
  }

  // ===== TWO TABS ======================================================================================================
  {
    const store = fakeDb();
    // Two tabs each answer a different question: a Small Claims story that leaves at least two open (the kitchen story's
    // demand letter is now read as its evidence, leaving one; live run of #644, story 15). A story's count is not pinned.
    const twoOpen = MATRIX_STORIES.filter((story) => story.court === "small-claims").find((story) => questionsOf(tabOf(startCheckpoint(story)).record()).length >= 2) ?? STORY;
    const start = startCheckpoint(twoOpen);
    await createCheckpointCase(store.db, OWNER, start);
    const tabA = tabOf(start);
    const tabB = tabOf(start);
    const list = questionsOf(tabA.record());
    check("two tabs: a Small Claims test story leaves two questions open to answer", list.length >= 2, twoOpen.id);
    const [qa, qb] = list;
    const answerA = { [qa.field]: answerFor(qa, tabA.record()) };
    const answerB = { [qb.field]: answerFor(qb, tabB.record()) };
    pressQuestionsSave(tabA.recovery, tabA.record(), answerA);
    pressQuestionsSave(tabB.recovery, tabB.record(), answerB);
    const savedA = await saveCheckpoint(store.db, OWNER, ID, tabA.state.checkpoint, start.revision, () => true, true);
    const savedB = await saveCheckpoint(store.db, OWNER, ID, tabB.state.checkpoint, start.revision, () => true, true);
    const refused = !savedB.ok && savedB.reason === "rejected" && savedB.error === "intake-conflict";
    check("TT1 two tabs: a save from a tab that had not seen the other tab's save is refused as a conflict, and the first tab's answer is kept", savedA.ok && P.notSilentlyReplaced(refused, P.holdsAnswers(store.saved(), answerA)), JSON.stringify({ savedA: savedA.ok, savedB }));

    // Facts: tab C (opened before A's save, as B was) answers A's question in other words, through the same write path.
    // Both saw no number for the fact; A's is numbered first, and C's, made against the older view, must not replace it silently.
    const writesA = pendingWrites(tabA.state.checkpoint.sections[CASE_FILE_SECTION]?.changes);
    const tabC = tabOf(start);
    pressQuestionsSave(tabC.recovery, tabC.record(), { [qa.field]: otherAnswerFor(qa, answerA[qa.field]) });
    const changesC = tabC.state.checkpoint.sections[CASE_FILE_SECTION]?.changes;
    const writesC = pendingWrites(changesC);
    const shared = writesA.map((write) => write.fact).filter((fact) => writesC.some((write) => write.fact === fact));
    const TT2 = "TT2 two tabs: a fact edit made against an older view is refused and held as \"Not saved yet\", the first tab's answer kept";
    if (!shared.length) check(TT2, false, `tabs A and C produced no fact edit on the same fact (A: ${writesA.map((write) => write.fact).join(",")}; C: ${writesC.map((write) => write.fact).join(",")})`);
    else {
      const sentA = applyFactWrites(store.master(), COURT, ID, writesA, new Date());
      const sentC = sentA.ok ? applyFactWrites(sentA.master, COURT, ID, writesC, new Date()) : sentA;
      const heldC = sentC.ok ? notSavedYet(afterSend(tabC.state.checkpoint.sections, changesC, { saved: sentC.saved, conflicts: sentC.conflicts, facts: sentC.facts } as SendResponse)[CASE_FILE_SECTION]?.changes).map((entry) => entry.fact as string) : [];
      const keptA = sentA.ok && sentC.ok && shared.every((fact) => canonicalJson(sentC.facts[fact]?.value) === canonicalJson(sentA.facts[fact]?.value));
      check(TT2, P.notSilentlyReplaced(sentC.ok && shared.every((fact) => heldC.includes(fact)), keptA), JSON.stringify({ shared, conflicts: sentC.ok && sentC.conflicts.map((conflict) => conflict.fact), heldC, a: sentA.ok && shared.map((fact) => sentA.facts[fact]?.value), c: sentC.ok && shared.map((fact) => sentC.facts[fact]?.value) }));
    }

    // Parties: the tab sends only the record (IntakeRecovery.tsx sendFacts body `parties`), with no number it saw.
    const party = (name: string) => ({ version: 1, list: [{ id: "other-1", side: "other", details: { fullName: name } }], declined: [] });
    const savedByA = sectionWithSavedParties({}, party("Alex Synthetic-A"));
    const savedByB = sectionWithSavedParties(savedByA, party("Blair Synthetic-B"));
    const bSawA = false; // tab B never read A's record: nothing in the send says so, so the server cannot tell
    const silentlyReplaced = !bSawA && canonicalJson(object(savedByB.parties)) !== canonicalJson(object(savedByA.parties)) && savedByB[PARTIES_SEQ] === (savedByA[PARTIES_SEQ] as number) + 1;
    check("TT3 two tabs: a Parties save made without seeing the newest saved Parties record is not applied silently", !silentlyReplaced, "serverFacts.ts sectionWithSavedParties numbers and keeps whatever record arrives last; POST /api/cases/facts takes no seen number for `parties`, so tab B's record replaced tab A's with no conflict and no \"Not saved yet\"");
  }

  // ===== RELOAD MID-STEP ===============================================================================================
  {
    const storage = fakeStorage();
    const tab = tabOf(startCheckpoint());
    pressYesAll(tab.recovery, tab.record());
    const list = questionsOf(tab.record());
    const drafts = Object.fromEntries(list.slice(0, 2).map((item) => [item.field, answerFor(item, tab.record())]));
    pressQuestionsSave(tab.recovery, tab.record(), drafts);
    const leftBefore = questionsOf(tab.record()).map((item) => item.field);
    // Guest: the tab's storage is the whole record.
    writeIntakeSession(storage, { version: 2, ownerId: null, caseId: null, serverRevision: null, checkpoint: tab.state.checkpoint });
    const back = readIntakeSession(storage, ID, null, COURT);
    const leftAfter = back ? questionsOf(flowRecord(back.checkpoint, null, false)).map((item) => item.field) : null;
    check("RL1 reload: answers saved on the Questions page come back after a reload, and the same questions are left", Boolean(back) && P.holdsAnswers(back!.checkpoint, drafts) && canonicalJson(leftAfter) === canonicalJson(leftBefore), JSON.stringify({ leftBefore, leftAfter }));

    // Signed in, reloaded before the save reached the account: the tab's newer copy is read back with the older server revision.
    const store = fakeDb();
    const start = startCheckpoint();
    await createCheckpointCase(store.db, OWNER, start);
    const signedTab = tabOf(start);
    const signedDrafts = Object.fromEntries(questionsOf(signedTab.record()).slice(0, 2).map((item) => [item.field, answerFor(item, signedTab.record())]));
    pressQuestionsSave(signedTab.recovery, signedTab.record(), signedDrafts);
    const signedStorage = fakeStorage();
    writeIntakeSession(signedStorage, { version: 2, ownerId: OWNER, caseId: ID, serverRevision: start.revision, checkpoint: signedTab.state.checkpoint, pending: true });
    const reread = readIntakeSession(signedStorage, ID, OWNER, COURT);
    // IntakeRecovery.tsx initialize: dirty when the tab's revision differs from the server's, so it is sent again; withStoredFacts keeps the tab's unsent edits.
    const resumed = reread ? { ...reread.checkpoint, sections: withStoredFacts(reread.checkpoint.sections, store.saved()!.sections) } : null;
    const willResend = Boolean(reread && reread.serverRevision === store.saved()!.revision && reread.checkpoint.revision !== reread.serverRevision);
    check("RL2 reload: a reload before the save reached the account keeps the newer answers and sends them again", Boolean(resumed) && P.holdsAnswers(resumed, signedDrafts) && willResend, JSON.stringify({ serverRevision: reread?.serverRevision, revision: reread?.checkpoint.revision }));
    const unsentBefore = pendingWrites(signedTab.state.checkpoint.sections[CASE_FILE_SECTION]?.changes).map((write) => write.fact);
    const unsentAfter = resumed ? pendingWrites(resumed.sections[CASE_FILE_SECTION]?.changes).map((write) => write.fact) : [];
    check("RL3 reload: fact edits not yet sent survive the reload over the saved case", unsentBefore.length > 0 && canonicalJson(unsentAfter) === canonicalJson(unsentBefore), JSON.stringify({ unsentBefore, unsentAfter }));

    // Storage gone (a new tab on the same address): the account's copy, once saved, has the answers.
    const savedNow = await saveCheckpoint(store.db, OWNER, ID, signedTab.state.checkpoint, start.revision, () => true, true);
    const fromAccount = store.saved();
    const askedFromAccount = fromAccount ? askedAgain(flowRecord(fromAccount, store.master(), true), Object.keys(signedDrafts)) : null;
    check("RL4 reload: with the tab's storage gone, the saved case has the answers and asks none of them again", savedNow.ok && P.holdsAnswers(fromAccount, signedDrafts) && askedFromAccount?.length === 0, JSON.stringify({ saved: savedNow.ok, askedFromAccount }));

    // Typed and not saved: page 1 (two pages, 1 Dec 2026; it was the Questions page, QuestionsStep.tsx `drafts`) saves as
    // typed (site owner, decision of 1 Dec 2026: "Answers save as typed (autosave)"). The typing handler must lead to the one
    // writer: it schedules `save` (or saves at once), and `save` writes through writeAnswer.
    const questionsSource = readFileSync(path.join(ROOT, "app/builder/_flow/CaseQuestions.tsx"), "utf8");
    const lines = questionsSource.split("\n");
    const typingLine = lines.findIndex((line) => /const type = \(field: string, words: string/.test(line));
    const block = (from: number) => (from >= 0 ? lines.slice(from, lines.findIndex((line, index) => index > from && /^\s{2}};\s*$/.test(line)) + 1).join("\n") : "");
    const typingHandler = block(typingLine);
    const saveBody = block(lines.findIndex((line) => /const save = \(field: string, words: string\)/.test(line)));
    const persisted = /setTimeout\(\(\) => save\(field, words\)/.test(typingHandler) && /if \(now\) save\(field, words\)/.test(typingHandler) && /writeAnswer\(recovery, "builder", "initialAnswers"/.test(saveBody);
    check("RL5 reload (static, source read): words typed on the Questions page before Save reach somewhere a reload reads, or the page is held before leaving", typingLine >= 0 && persisted, typingLine < 0 ? "test wrong: could not find the typing handler in CaseQuestions.tsx" : `app/builder/_flow/CaseQuestions.tsx:${typingLine + 1} -- the typing handler does not lead to a save through writeAnswer`);
  }

  // ===== BROWSER NEEDED ================================================================================================
  needsBrowser("failed save: the answer is not shown as saved", "with POST /api/cases/facts and the cases update answering 500, after \"Save my answers\" the page shows the failure notice (role=status line in IntakeRecovery) and \"Retry saving intake\", the leave guard holds, and Continue to the review does not drop the answer; after the route recovers, Retry clears the notice and a reload shows the answer");
  needsBrowser("double click: \"Show me my case\" pressed twice", "one confirm and one navigation to page 2 (the button is a WorkingButton held while it saves), one history entry, and page 2 shows the case confirmed");
  needsBrowser("double click: \"See your next step\" / Continue pressed twice", "one navigation, one history entry, no second save of the case");
  needsBrowser("back button: browser Back and Forward between the two pages", "Back from page 2 opens page 1 of the same case with nothing already answered listed as open, Forward opens page 2 with the same lines, and no tab shows \"Another tab changed this intake\"");
  needsBrowser("two tabs: the second tab is told", "two pages on the same case, answer in each, the second tab shows \"Another tab changed this intake\" and keeps its typed words on screen; the first tab's answer is on the saved case");
  needsBrowser("reload mid-step: reload on ?step=questions after saving some answers", "the same step opens (?step kept), the saved answers are not asked again, and the count of questions left is the same as before the reload");

  // ===== SELF-TESTS: each predicate fails on a broken outcome ===========================================================
  const selfTests: [string, boolean][] = [
    ["a failed write that changed the record is a half-write", !P.noHalfWrite(false, { a: 1 }, { a: 2 })],
    ["a saved record without the answer does not hold it", !P.holdsAnswers({ version: 1, flowId: ID, courtPath: COURT, revision: ID, sections: { builder: { initialAnswers: {} } } } as Checkpoint, { q: "x" })],
    ["a second press that adds a change is not the same", !P.sameAfterRepeat({ amount: { seq: 1 } }, { amount: { seq: 2 } })],
    ["a resend given a new number is numbered twice", !P.numberedOnce(1, 2, 0)],
    ["a resend reported as a conflict is not numbered once", !P.numberedOnce(1, 1, 1)],
    ["a stale save applied without refusal is a silent replace", !P.notSilentlyReplaced(false, true)],
    ["a refused save that lost the first answer is not kept", !P.notSilentlyReplaced(true, false)],
    ["\"Your intake could not be saved\" is not plain", !P.plainWords("Your intake could not be saved. Your pending text remains in this tab.")],
    ["a plain notice with no next action is not enough", !P.plainWords("Your case could not be saved just now.")],
  ];
  for (const [name, ok] of selfTests) check(`self-test: ${name}`, ok);

  // The known list only shrinks: a listed check that now passes must be deleted from KNOWN.
  const fixed = Object.keys(KNOWN).filter((id) => !knownSeen.has(id));
  check("the known list only shrinks: every listed check still fails (delete a fixed one)", fixed.length === 0, fixed.join(" | "));
  console.log(`Known failures left: ${knownSeen.size} (by cause, in KNOWN).`);
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  console.log(`\n${failures ? `${failures} failure(s): ${failed.join(" | ")}` : "all checks passed"}; ${browserNeeded.length} item(s) need a browser; ${seconds}s`);
  process.exit(failures ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
