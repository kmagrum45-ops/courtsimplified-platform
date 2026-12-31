/**
 * THE FREE REGRESSION CHECK: EVERY PAGE REBUILT FROM SAVED REAL READINGS, NO AI CALL (build spec s. 12; site owner,
 * 22 Dec 2026: "on every change, rebuild every page from saved readings with no AI calls; fail if anything that passed
 * before now fails").
 *
 * For each story of the set (scripts/verification/fixtures/saved-readings: T1 to T5 and F-1 with the real readings of the
 * paid run of 22 Dec 2026, S1 to S4 with those of 23 Dec 2026, desktop and phone; and every story with no reading too), the
 * case is saved the way the browser saves it
 * (savedReadings/savedCase.ts: the home page's save, page 1's writes through the one writer, "Show me my case", page 2's one
 * "Yes, this is right"), and each page's values are built by the same shared functions the page renders from
 * (savedReadings/pages.ts). Each expected value of the story (savedReadings/expected.ts) is looked for in each place it must
 * appear: one row per value and place, PASS or FAIL.
 *
 *   1. A row that passed before must still pass. The rows that pass are kept in fixtures/saved-readings/baseline.json; a row
 *      in it that now fails fails this suite. A row that passes and is not in it yet is reported as new and fails nothing
 *      (run with --update to keep it). Improvements never fail; only a lost pass does.
 *   2. Every page is drawn and holds something, and no press is refused (a refused "Show me my case" is a FAIL row).
 *      The Case file prints the case page's fact lines (app/cases/[id]/case-file/page.tsx, CaseFactsPanel): every value
 *      expected on the Overview is looked for on the Case file too (place "caseFile"). The Drafts page (place "drafts")
 *      holds each draft the page offers, made from the case (savedReadings/draftsOffered.ts, a copy of the page's rules), with the rows
 *      expected.ts gives it (owner, 23 Dec 2026: "add the Case file and Drafts pages to the free check").
 *   3. Self-test: a baseline naming a row that fails today is caught (negative control), so the comparison is real.
 *  11. Page 1's Parties step draws each held detail once (owner's order of 29 Dec 2026, item 2: the story line and a held
 *      line beside it; and the first and last name split from the story's whole name, M-1 live run on 2082f9ff): its story
 *      line, else its box (parties.ts heldBoxDrawnByStoryLine); 11a its edges; 11b box() asks it.
 *  12. What each story states (savedReadings/storyFacts.ts: parties and their details, amounts and parts, dates and events,
 *      contacts) is captured into its fact after page 2's Yes, or is on the shrink-only list of known misses
 *      (savedReadings/storyFactsMisses.json; site owner, 29 Dec 2026, step A, goal 3); 12a every story has a list;
 *      12b a planted fact is a miss.
 *  13. No list holds the same fact twice (site owner, 30 Dec 2026, R11: once in each role is right, twice in one list never):
 *      page 2's events and the saved events by storyEvents.ts sameEventFact (S3's windstorm and wind warning, one day and one
 *      sentence, were two events), the evidence items, the people and the parties by their words, every story and reading;
 *      13a plants S3's two wind events; 13b keeps the work and the payment for it (T5) two events.
 *  14. Every page 2 fact read from the story shows its quote (R27, site owner 24 Dec 2026), and no note quotes a 60+ character
 *      sentence another quoted (rule (f)): a fact whose sentence is quoted above quotes the words holding it (storyNotes.ts
 *      pieceHolding), and one held with no quote (the kind of claim) says it is worked out; 14a S3's phone after its address sentence.
 *  10. The case page draws each line once: the Overview and the Case file, built from the rows the panel draws
 *      (caseFile/caseFilePanelLines.ts), show no line twice for any story or reading; 10a plants a second copy and requires it
 *      to be named (review of 28 Dec 2026: the copy built from reviewLines and heldExtraLines counted every answer twice).
 *   4. The due days are code's own (site owner, 23 Dec 2026): with no AI reading at all, code alone marks F-1's July 31,
 *      S1's May 15, S2's April 30 and May 31 and T3's May 29 (caseFile/obligationDates.ts), and the limitation rule counts
 *      from the earliest; and code marks none in T1, T2, T4, T5, S3 and S4, whose only "by <day>" is the person's own demand.
 *   5. The affidavit outline says each sentence once, for every story and reading (the owner's live test of T5, 24 Dec 2026,
 *      item 8: items 1/2, 3/4 and 5/6 repeated live).
 *   6. Each sentence under the day it is told (the owner's live tests of 27 Dec 2026, item 1; caseFile/eventSentences.ts), for
 *      every story and reading: no saved event's words add to their own a sentence reporting what was said ("It says ...", "She
 *      claims ...") that is told on another day (an event read from that one sentence stays as read: every dated event the
 *      story gives is in the events list, the owner's retest of test B, 27 Dec 2026, item 4), and no affidavit statement
 *      starts with a sentence opening with It, They, He, She or This whose sentence before it in the story is in an earlier
 *      statement. 6a plants S3's "She claims ..." in another August 14 event's words.
 *   8. "Yes, this is right" confirms every event (the owner's retest of test B, 27 Dec 2026, items 1 and 4): every event as
 *      left, saved as the press saves it and read back through GET /api/cases/events's own filter (eventsForStory), reads as
 *      saved, for every story and reading (live S3's "Handed a Plaintiff's Claim" stayed "not yet confirmed" after three
 *      presses: its words were two story sentences joined); 8a no event the reading kept is removed or joined; 8b live S3
 *      keeps the branch falling on August 14, 2026; 8c the joined quote and a curly apostrophe read as saved.
 *   7. A person or a company from the story's own words (site owner, 27 Dec 2026, decision 2): every story giving the
 *      person's own name or saying "I am over 18" offers their name as a person, so page 1 never asks them "a person or a
 *      company?" (live S3 did); 7a checks the rule's edges (never over a company word, nothing when the story says nothing).
 * The rows of the owner's T5 list of 24 Dec 2026 (items 2, 4, 5, 6, 7) are in expected.ts, each named "item N: ...", on the
 * pages they name, including the "documents" view (the checklist and the Documents page's evidence list; pages.ts).
 * With no reading, a value only the AI reading gives is "for the paid run", never PASS or FAIL.
 * A row marked `absent` (expected.ts) passes only when its place does NOT hold the value: what the story never gives and a page
 * once invented (S4's second defendant "I dealt with their manager", paid run 51358604576), checked for every story.
 *
 * WHAT FAILURE THIS CATCHES: a change that makes any page worse for a story the site already handles: a lost step (the paid
 * run of 22 Dec 2026 on 821f422eb: no step for any case starting a claim), a lost party detail, a box no longer filled, a
 * question asked again, a deadline counted from another day. With no browser and no AI: seconds, free, on every change.
 *
 * Run: npm run test:saved-readings [-- --update] [-- --report <file.md>]
 */
import fs from "node:fs";
import path from "node:path";
import { savedStories, buildSavedCase, SAVED_READINGS_DIR } from "./savedReadings/savedCase";
import { partiesRecordOf, storyPartyOffersOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { boxesOfOffer, heldBoxDrawnByStoryLine, offersOfParty, storyLineDraws, storyPartyOffers, type PartiesRecord, type Party, type PartyDetail, type PartyOffer } from "../../src/lib/case-system/parties/parties";
import { pageViews, type PageViews } from "./savedReadings/pages";
import { EXPECTED, type Expect } from "./savedReadings/expected";
import { withObligationDates } from "../../src/lib/case-system/caseFile/obligationDates";
import { limitationEventOf } from "../../src/lib/case-system/caseFile/limitationStart";
import { sentences } from "../../src/lib/case-system/sentences";
import { eventsBySentence, opensWithPronoun, reportsWhatWasSaid, sentenceDays } from "../../src/lib/case-system/caseFile/eventSentences";
import { eventAlreadySaved, eventsAsLeft, checkedEvents, sameEventFact, type StoryEvent } from "../../src/lib/case-system/caseFile/storyEvents";
import { confirmedEvidenceItems } from "../../src/lib/case-system/results/evidenceCovers";
import { partyName, personName } from "../../src/lib/case-system/parties/parties";
import { eventsForStory, liveCaseEvents, type CaseEventRow } from "../../src/lib/case-system/events/caseEventAdapter";
import { STORY_FACTS, type StoryFact } from "./savedReadings/storyFacts";
import { pieceHolding, storyNotesForPage } from "../../src/lib/case-system/flow/storyNotes";
import { WORKED_OUT_NOT_CONFIRMED } from "../../src/lib/case-system/copy/flowCopy";
import { reviewLineFact, reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { missedFacts } from "./savedReadings/storyFactsFound";

/**
 * Check 6 (item 1 of 27 Dec 2026): the sentences put under a day they are not told on. Each saved event's words, and each
 * affidavit statement's first sentence (the Drafts page's "affidavit-outline: N. <day>: <words>" lines).
 */
export function sentencesOffTheirDay(story: string, events: readonly Record<string, unknown>[], drafts: string): string[] {
  const told = sentenceDays(story);
  const key = (text: string) => text.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
  const placeOf = (piece: string) => told.find((each) => each.key === key(piece) || each.key.includes(key(piece)) || key(piece).includes(each.key));
  const off: string[] = [];
  for (const event of events) {
    const day = typeof event.occurredAtNormalized === "string" ? event.occurredAtNormalized : "";
    // A day the story writes only in a report stays an event, as read (the owner's retest of test B, 27 Dec 2026, item 4:
    // S3's branch falling on August 14, 2026; eventSentences.ts): only a day the story tells in a sentence of its own is held.
    if (!told.some((each) => each.day === day && !reportsWhatWasSaid(each.words))) continue;
    for (const piece of sentences(String(event.narrativeBasis ?? ""))) {
      const place = placeOf(piece);
      if (day && place?.day && place.day !== day && reportsWhatWasSaid(place.words)) off.push(`event ${day} "${event.title}" holds "${piece.trim().slice(0, 80)}" (told on ${place.day})`);
    }
  }
  const statements = drafts.split("\n").map((line) => /^affidavit-outline: \d+\. [^:]+: (.*)$/.exec(line)?.[1]).filter((each): each is string => Boolean(each));
  const where = (piece: string) => statements.findIndex((statement) => sentences(statement).some((each) => placeOf(each)?.at === placeOf(piece)?.at));
  statements.forEach((statement, index) => {
    const first = sentences(statement)[0]?.trim() ?? "";
    const place = placeOf(first);
    if (!place || !opensWithPronoun(place.words) || place.at === 0 || told[place.at - 1].paragraph !== place.paragraph) return;
    const home = where(told[place.at - 1].words);
    if (home >= 0 && home < index) off.push(`affidavit statement ${index + 1} starts with "${first.slice(0, 60)}", told after statement ${home + 1}'s sentence`);
  });
  return off;
}
const OFF_THEIR_DAY = "each sentence is under the day it is told";

/**
 * The page-2 events that would still read "not yet confirmed" after "Yes, this is right": each event as left (storyEvents.ts
 * eventsAsLeft), saved as the press saves it (built.events, the POST bodies), read back the way GET /api/cases/events reads
 * the list (eventsForStory against the saved story, then liveCaseEvents), and looked for as the page looks (eventAlreadySaved).
 */
export function eventsStillPending(story: string, built: { events: readonly Record<string, unknown>[]; pageTwo: { readEvents?: StoryEvent[] } }): string[] {
  const rows = built.events.map((body, index) => ({ id: `row-${index}`, source: body.source, title: body.title, narrative_basis: body.narrativeBasis, retracted_at: null, supersedes_event_id: null })) as unknown as CaseEventRow[];
  const read = liveCaseEvents(eventsForStory(rows, story));
  return eventsAsLeft(built.pageTwo.readEvents, undefined, undefined).filter((event) => !eventAlreadySaved(event, read)).map((event) => `${event.date} "${event.label}" (${event.quote.slice(0, 80)})`);
}
const YES_CONFIRMS = "\"Yes, this is right\" confirms every event";

/** The affidavit outline's statements (the Drafts page's "affidavit-outline: N. <day>: <words>" lines): each sentence said twice. */
export function affidavitRepeats(drafts: string): string[] {
  const seen = new Set<string>();
  const again: string[] = [];
  for (const line of drafts.split("\n")) {
    const statement = /^affidavit-outline: \d+\. [^:]+: (.*)$/.exec(line)?.[1];
    if (!statement) continue;
    for (const each of sentences(statement).map((one) => one.replace(/\s+/g, " ").trim().toLowerCase()).filter(Boolean)) {
      if (seen.has(each)) again.push(each);
      seen.add(each);
    }
  }
  return again;
}
const AFFIDAVIT_ONCE = "the affidavit outline says each sentence once";

type Row = { key: string; story: string; reading: string; what: string; place: string; status: "PASS" | "FAIL" | "PAID RUN"; seen: string };
const BASELINE = path.join(SAVED_READINGS_DIR, "baseline.json");
const args = process.argv.slice(2);
const update = args.includes("--update");
const reportAt = args.indexOf("--report") >= 0 ? args[args.indexOf("--report") + 1] : null;

function placeHolds(views: PageViews, place: string, pattern: string): { ok: boolean; seen: string } {
  const re = new RegExp(pattern, "is");
  if (place === "notAsked") {
    const asked = views.page1.split("\n").filter((line) => line.startsWith("asks: "));
    const hit = asked.find((line) => re.test(line));
    return { ok: !hit, seen: hit ?? "not asked" };
  }
  if (place === "step") return { ok: re.test(views.step), seen: views.step || "(no step)" };
  if (place.startsWith("form:")) {
    const [, form, box] = place.split(":");
    // A row naming no box is about the form's own boxes: never the reasons boxes, which print the person's story as they
    // wrote it until the A1 frames are built (39 rows passed on the story's words there, T4's phone with no reading among
    // them, though no box of the form held it). A row naming a reasons box still reads it.
    const entries = Object.entries(views.forms).filter(([key]) => (form === "1A" ? key.startsWith("1A-") : key.startsWith(`${form}:`)) && (box ? new RegExp(`^${form}:${box}$`).test(key) : !/^[^:]+:Reasons for /.test(key)));
    // A person's name as the form holds it, in its first-name and last-name boxes read together ("Jordan" and "Pell" are
    // "Jordan Pell"), for a row naming no box.
    const wholeNames: [string, string][] = box ? [] : entries.flatMap(([key, first]): [string, string][] => {
      const who = /^(.+?)first name$/.exec(key)?.[1];
      const last = who ? entries.find(([other]) => other.startsWith(who) && /last name/.test(other))?.[1] : undefined;
      return who && last && !key.endsWith(" (by hand)") ? [[`${who}first and last name`, `${first} ${last}`]] : [];
    });
    const hit = [...entries, ...wholeNames].find(([, value]) => re.test(value));
    // A blank box's "write it by hand" line (pages.ts, key ending "(by hand)") holds a value too, but is not a filled box.
    const filled = entries.filter(([key]) => !key.endsWith(" (by hand)")).length;
    return { ok: Boolean(hit), seen: hit ? `${hit[0]} = ${hit[1].slice(0, 80)}` : filled ? `no box holds it (${filled} boxes filled)` : "no box of this form filled" };
  }
  const text = views[place as "page1" | "page2" | "overview" | "events" | "deadline" | "caseFile" | "drafts" | "documents"] ?? "";
  const line = text.split("\n").find((each) => re.test(each));
  return { ok: Boolean(line) || re.test(text), seen: line ? line.slice(0, 120) : text ? "not on this page" : "(the page is empty)" };
}

export function savedReadingRows(): Row[] {
  const rows: Row[] = [];
  for (const story of savedStories()) {
    const expected: Expect[] = EXPECTED[story.id] ?? [];
    // Each saved reading, and no reading at all: "If the AI is slow or fails, code-found values stay on the page" (build spec
    // s. 3), so a story's code-read rows are checked with no reading too (S1 to S4's were, before their readings were saved).
    const readings = [...story.readings, null];
    for (const reading of readings) {
      const name = reading?.reading ?? "none";
      const { views, built } = pageViews(story, reading);
      const row = (what: string, place: string, status: Row["status"], seen: string) => rows.push({ key: `${story.id}|${name}|${what}|${place}`, story: story.id, reading: name, what, place, status, seen });
      for (const page of ["page1", "page2", "overview", "caseFile", "drafts"] as const) row(`${page} is drawn and holds the story's facts`, page, views[page].trim() ? "PASS" : "FAIL", views[page].trim() ? "drawn" : "(empty)");
      // A story checked with no reading has none of the paid run's page-1 answers either, so "Show me my case" is
      // refused for the questions still unanswered: for the paid run. Any other refusal fails, as it does with a reading.
      const waitsForAnswers = !reading && views.refused.length > 0 && views.refused.every((why) => /Answer the remaining initial questions/.test(why));
      row("every press goes through (Show me my case, Yes)", "presses", waitsForAnswers ? "PAID RUN" : views.refused.length ? "FAIL" : "PASS", views.refused.join("; ") || "ok");
      // The affidavit outline says each sentence once (the owner's live test of T5, 24 Dec 2026, item 8: items 1/2, 3/4 and 5/6
      // repeated). A property of every story and reading, so it is also check 5 below, never only a kept pass.
      const repeated = affidavitRepeats(views.drafts);
      row(AFFIDAVIT_ONCE, "drafts", repeated.length ? "FAIL" : "PASS", repeated.length ? `said again: ${repeated.join(" | ").slice(0, 300)}` : "each sentence once");
      // Each sentence under the day it is told (item 1 of 27 Dec 2026): a property of every story and reading, check 6 below.
      const offDay = sentencesOffTheirDay(story.story, built.events, views.drafts);
      row(OFF_THEIR_DAY, "events", offDay.length ? "FAIL" : "PASS", offDay.length ? offDay.join(" | ").slice(0, 300) : "each sentence on its own day");
      // "Yes, this is right" confirms every line (the owner's retest of test B, 27 Dec 2026, item 1): each event as left, saved
      // the way the press saves it and read back through GET /api/cases/events's own filter, reads as saved. Check 8 below.
      const stuck = eventsStillPending(story.story, built);
      row(YES_CONFIRMS, "events", stuck.length ? "FAIL" : "PASS", stuck.length ? `still "not yet confirmed" after Yes: ${stuck.join(" | ").slice(0, 300)}` : "every event confirmed");
      // The Case file prints the Overview's fact lines: each value expected there is expected on the Case file too.
      for (const item of expected) for (const place of item.places.includes("overview") && !item.places.includes("caseFile") ? [...item.places, "caseFile"] : item.places) {
        if (item.reading && !reading) { row(item.what, place, "PAID RUN", "needs the AI reading"); continue; }
        const { ok, seen } = placeHolds(views, place, item.pattern);
        // An `absent` row passes only when the place does not hold it (expected.ts): what it shows is what it found.
        if (item.absent) row(item.what, place, ok ? "FAIL" : "PASS", ok ? `holds it: ${seen}` : "absent");
        else row(item.what, place, ok ? "PASS" : "FAIL", seen);
      }
    }
  }
  return rows;
}

function main() {
  const rows = savedReadingRows();
  const baseline: string[] = fs.existsSync(BASELINE) ? (JSON.parse(fs.readFileSync(BASELINE, "utf8")) as { passing: string[] }).passing : [];
  const now = new Map(rows.map((row) => [row.key, row]));
  const lostOf = (kept: readonly string[]) => kept.filter((key) => now.get(key)?.status === "FAIL");
  const lost = lostOf(baseline);
  const gone = baseline.filter((key) => !now.has(key));
  const fresh = rows.filter((row) => row.status === "PASS" && !baseline.includes(row.key));
  let failures = 0;
  const say = (ok: boolean, name: string, detail = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`); if (!ok) failures += 1; };

  // Per story, the count.
  for (const story of [...new Set(rows.map((row) => row.story))]) {
    const mine = rows.filter((row) => row.story === story);
    console.log(`      ${story}: ${mine.filter((r) => r.status === "PASS").length} PASS, ${mine.filter((r) => r.status === "FAIL").length} FAIL, ${mine.filter((r) => r.status === "PAID RUN").length} for the paid run`);
  }
  say(lost.length === 0, `1. every row that passed before still passes (${baseline.length} kept passes)`, lost.map((key) => `${key} -> ${now.get(key)?.seen}`).join("\n      "));
  if (gone.length) console.log(`      note: ${gone.length} kept passes name a row no longer checked (dropped on --update): ${gone.slice(0, 5).join("; ")}`);
  if (fresh.length) console.log(`      ${fresh.length} rows pass that are not kept yet (run with --update to keep them)`);
  say(rows.some((row) => row.story === "F-1"), "2. the set includes every story with a saved reading (F-1 present)");

  // 3. Self-test: a kept pass that fails today is caught.
  // With no row failing today (every story passing), the planted failure is a row built the same way whose value no page can
  // hold (the pattern "(?!)" never matches), so the self-test always runs rather than quietly skipping once all is green.
  const failingToday = rows.find((row) => row.status === "FAIL") ?? (() => {
    const story = savedStories()[0];
    const { ok, seen } = placeHolds(pageViews(story, story.readings[0] ?? null).views, "page1", "(?!)");
    const planted: Row = { key: `${story.id}|self-test|a value no page holds|page1`, story: story.id, reading: "self-test", what: "a value no page holds", place: "page1", status: ok ? "PASS" : "FAIL", seen };
    now.set(planted.key, planted);
    return planted;
  })();
  const passingToday = rows.find((row) => row.status === "PASS");
  say(Boolean(passingToday) && failingToday.status === "FAIL", "3a. the self-test has a passing row and a failing row to plant");
  if (failingToday && passingToday) say(lostOf([passingToday.key, failingToday.key]).join() === failingToday.key, "3. negative control: a planted kept pass that fails today is named, and one that passes is not", failingToday.key);

  // 4. The due days, marked by code alone (no reading): the owner's four stories, and no false due day in the other six.
  const dueWanted: Record<string, string[]> = { "F-1": ["2026-07-31"], S1: ["2026-05-15"], S2: ["2026-04-30", "2026-05-31"], T3: ["2026-05-29"], "L-1": ["2026-10-01"] };
  const countedWanted: Record<string, string> = { "F-1": "2026-07-31", S1: "2026-05-15", S2: "2026-04-30", T3: "2026-05-29" };
  const dueProblems: string[] = [];
  for (const story of savedStories()) {
    const due = withObligationDates([], story.story);
    const days = due.map((event) => event.date).join(",");
    const wanted = (dueWanted[story.id] ?? []).join(",");
    if (days !== wanted) dueProblems.push(`${story.id}: due days ${days || "none"}, wanted ${wanted || "none"}`);
    const counted = limitationEventOf(withObligationDates([], story.story))?.date ?? "";
    if ((countedWanted[story.id] ?? "") !== counted && countedWanted[story.id]) dueProblems.push(`${story.id}: counted from ${counted || "nothing"}, wanted ${countedWanted[story.id]}`);
  }
  say(dueProblems.length === 0, "4. with no AI reading, code marks every due day the owner listed (F-1, S1, S2, T3), the limitation counts from the earliest, and no demand day is marked", dueProblems.join("\n      "));

  // 4b. A due day once, with no source the story does not give (the owner's live test of L-1, 27 Dec 2026, item 5: "October 1,
  // 2026 once. Never add a source the story doesn't give"): the code's due day joins the reading's event whose quote holds its
  // sentence, and an earlier sentence's agreement names it only when its own sentence gives no source of its own.
  {
    const l1 = savedStories().find((story) => story.id === "L-1");
    const problems: string[] = [];
    if (!l1) problems.push("L-1 is not saved");
    else for (const reading of l1.readings) {
      const days = withObligationDates(checkedEvents(reading.events, l1.story), l1.story).filter((event) => event.date === "2026-10-01");
      if (days.length !== 1) problems.push(`${reading.reading}: October 1 ${days.length} times (${days.map((event) => event.label).join(" | ")})`);
      if (days.some((event) => /written quote/i.test(event.label))) problems.push(`${reading.reading}: "written quote" in the label`);
      if (!days.some((event) => event.act === "work-due")) problems.push(`${reading.reading}: October 1 lost its due mark`);
    }
    const alone = l1 ? withObligationDates([], l1.story) : [];
    if (alone.some((event) => /written quote/i.test(event.label))) problems.push(`no reading: "${alone.map((event) => event.label).join(" | ")}"`);
    const contract = withObligationDates([], "We signed a contract on May 1, 2026. Work was to start by May 15, 2026.");
    if (!contract.some((event) => event.date === "2026-05-15" && /\(contract\)/.test(event.label))) problems.push(`an earlier contract is no longer named: ${contract.map((event) => event.label).join(" | ")}`);
    say(problems.length === 0, "4b. a due day once, joined to the reading's event that holds its sentence; no agreement the day's own sentence does not give (L-1), an earlier contract still named", problems.join("\n      "));
  }

  // 5. The affidavit outline's sentences once, for every story and reading (item 8, 24 Dec 2026): absolute, not a kept pass.
  const outlineRows = rows.filter((row) => row.what === AFFIDAVIT_ONCE);
  const outlineFails = outlineRows.filter((row) => row.status === "FAIL");
  say(outlineRows.length > 0 && outlineFails.length === 0, `5. the affidavit outline says each sentence once, every story and reading (${outlineRows.length} outlines)`, outlineFails.map((row) => `${row.story} ${row.reading}: ${row.seen}`).join("\n      "));

  // 6. Each sentence under the day it is told, every story and reading (item 1 of 27 Dec 2026): absolute, not a kept pass.
  const dayRows = rows.filter((row) => row.what === OFF_THEIR_DAY);
  const dayFails = dayRows.filter((row) => row.status === "FAIL");
  say(dayRows.length > 0 && dayFails.length === 0, `6. each sentence is under the day it is told (events and affidavit), every story and reading (${dayRows.length} cases)`, dayFails.map((row) => `${row.story} ${row.reading}: ${row.seen}`).join("\n      "));
  // 6a. Negative control: the live T5 reading's own events, as read, fail it.
  {
    const t5 = savedStories().find((each) => each.id === "T5");
    const live = t5?.readings.find((each) => each.reading === "live-A");
    const asRead = (live?.events ?? []).map((event) => ({ occurredAtNormalized: event.date, title: event.label, narrativeBasis: event.quote }));
    say(Boolean(t5 && live) && sentencesOffTheirDay(t5!.story, asRead, "").length > 0, "6a. negative control: the live T5 reading's events as read (September 16 holding \"It says ...\") fail check 6");
  }

  // 8. "Yes, this is right" confirms every event, and every dated event stays (the owner's retest of test B, 27 Dec 2026, items
  // 1 and 4): absolute, every story and reading.
  {
    const pendingRows = rows.filter((row) => row.what === YES_CONFIRMS);
    const pendingFails = pendingRows.filter((row) => row.status === "FAIL");
    say(pendingRows.length > 0 && pendingFails.length === 0, `8. "Yes, this is right" confirms every event, every story and reading (${pendingRows.length} cases)`, pendingFails.map((row) => `${row.story} ${row.reading}: ${row.seen}`).join("\n      "));
    // 8a. An event is taken away only when it is a report on a day the story tells in a sentence of its own: every reading's
    // events, the reading's checked list against what every screen gets (eventsBySentence).
    const dropped: string[] = [];
    for (const story of savedStories()) for (const reading of story.readings) {
      const told = sentenceDays(story.story);
      const kept = checkedEvents(reading.events as StoryEvent[], story.story);
      const after = eventsBySentence(kept, story.story);
      for (const event of kept.filter((each) => !after.some((other) => other.date === each.date && other.label === each.label))) {
        if (!told.some((each) => each.day === event.date && !reportsWhatWasSaid(each.words))) dropped.push(`${story.id} ${reading.reading}: ${event.date} "${event.label}" removed, and the story writes that day only in a report`);
      }
    }
    say(dropped.length === 0, "8a. no event is removed whose day the story writes only in a report (every dated event the story gives stays)", dropped.join("\n      "));
    const pageTwoOf = (id: string, name: string) => {
      const story = savedStories().find((each) => each.id === id);
      const reading = story?.readings.find((each) => each.reading === name);
      return story && reading ? buildSavedCase(story, reading, { confirm: true }).pageTwo.readEvents ?? [] : null;
    };
    const s3 = pageTwoOf("S3", "live-B");
    say(Boolean(s3?.some((event) => event.date === "2026-08-14" && /branch/i.test(event.label) && event.act === "damage")), "8b. live S3: the branch falling on August 14, 2026 is in page 2's events list, with its damage mark");
    const t5 = pageTwoOf("T5", "live-A");
    say(Boolean(t5) && !t5!.some((event) => /drain plug/i.test(event.label)), "8b'. live T5: \"Oil change with drain plug left loose\" is still not an event of September 16 (the owner's item 1 of 27 Dec 2026)");
    // 8c. Negative control: the quote #954 wrote (two story sentences that are not next to each other, as one) stays pending
    // under a whole-quote filter, and the curly apostrophe a phone types matches the straight one.
    const story = "On November 2, 2026, I was handed a Plaintiff’s Claim. The plaintiff is my neighbour. She claims $3,200.";
    const joined = { date: "2026-11-02", label: "Handed a Plaintiff's Claim", quote: "On November 2, 2026, I was handed a Plaintiff's Claim. She claims $3,200." } as StoryEvent;
    const asRow = [{ id: "a", source: "confirmed-from-narrative", title: joined.label, narrative_basis: joined.quote, retracted_at: null, supersedes_event_id: null }] as unknown as CaseEventRow[];
    const wholeQuote = asRow.filter((row) => story.toLowerCase().includes(String(row.narrative_basis).toLowerCase()));
    say(eventAlreadySaved(joined, liveCaseEvents(eventsForStory(asRow, story))) && !eventAlreadySaved(joined, wholeQuote) && eventsForStory(asRow, "A different story.").length === 0,
      "8c. a quote of story sentences not next to each other, with a straight apostrophe where the story has a curly one, reads as saved (and a whole-quote filter, the old one, would not); a story without it drops it");
  }

  // 7. A person or a company, from the story's own words when the reading kept no kind (site owner, 27 Dec 2026, decision 2;
  // parties.ts storyPartyOffers, the one place a story party offer gets its kind). Every story and reading whose story gives the person's own first and last name ("My name
  // is ...", "We are ...") or says "I am over 18" / "I am an individual" offers their name with a kind, so page 1 never asks
  // them "a person or a company?" (PartiesStep: the question is hidden once their name offer brings a kind). Live S3 (case
  // 5cd2d7a9, Daniel Wong) asked it; its reading is in the set. Absolute, not a kept pass.
  {
    const problems: string[] = [];
    const checked: string[] = [];
    for (const story of savedStories()) {
      const saysPerson = /\b(?:I am|We are) over 18\b|\bI am an individual\b|\b(?:My name is|We are) [A-Z]/.test(story.story);
      if (!saysPerson) continue;
      for (const [at, reading] of (story.readings.length ? story.readings : [null]).entries()) {
        const built = buildSavedCase(story, reading, { confirm: false });
        const own = storyPartyOffersOf(built.pageOne, built.checkpoint.sections as Record<string, unknown>, true, "small-claims").find((offer) => offer.party === "you" && (offer.detail === "fullName" || offer.detail === "firstName" || offer.detail === "companyName"));
        if (own) checked.push(story.id);
        if (own && own.kind !== "person") problems.push(`${story.id} reading ${at}: "${own.value}" offered with kind ${own.kind ?? "none"}`);
      }
    }
    say(problems.length === 0 && ["S1", "S3", "S4"].every((id) => checked.includes(id)), "7. the person telling the story is offered as a person when the story gives their own name or says \"I am over 18\" (S1, S3, S4 included)", problems.join("\n      "));
    // 7a. The rule's edges, through the one place (storyPartyOffers, a blank record): only ever a person, never over a company
    // word, and nothing when the story says nothing.
    const blank: PartiesRecord = { version: 1, list: [], declined: [] };
    const named = (value: string) => ({ fullName: { value, quote: value } });
    const kindOf = (story: string, party: "you" | "other:1", read?: { you?: ReturnType<typeof named>; other?: ReturnType<typeof named> }) =>
      storyPartyOffers(story, blank, null, { readDetails: read }).find((offer) => offer.party === party && (offer.detail === "fullName" || offer.detail === "firstName" || offer.detail === "companyName"))?.kind;
    const edges: [string, boolean][] = [
      ["\"My name is TEST Daniel Wong\" gives a person", kindOf("My name is TEST Daniel Wong, 9 Oak Crescent.", "you", { you: named("TEST Daniel Wong") }) === "person"],
      ["\"I am over 18\" gives a person", kindOf("My name is Sam. I am over 18 and have no lawyer.", "you", { you: named("Sam") }) === "person"],
      ["a one-word name and nothing else gives nothing", kindOf("My name is Sam.", "you", { you: named("Sam") }) === undefined],
      ["a company's own name is never a person", kindOf("We are TEST Acme Renovations Inc.", "you", { you: named("TEST Acme Renovations Inc.") }) === undefined],
      ["a name the story only mentions is not given as their own", kindOf("I paid TEST Daniel Wong.", "you", { you: named("TEST Daniel Wong") }) === undefined],
      ["\"my neighbour, TEST Paula Grant\" is a person", kindOf("The plaintiff is my neighbour, TEST Paula Grant, of 11 Oak Crescent.", "other:1", { other: named("TEST Paula Grant") }) === "person"],
      ["\"my landlord, Carter Property Management Inc.\" is not read as a person", kindOf("My landlord, Carter Property Management Inc., kept my deposit.", "other:1", { other: named("Carter Property Management Inc.") }) === undefined],
      ["a named party the story does not call a neighbour, friend or the like gets nothing", kindOf("Then TEST Paula Grant sent a letter.", "other:1", { other: named("TEST Paula Grant") }) === undefined],
    ];
    say(edges.every(([, ok]) => ok), "7a. the story rule's edges (negative controls)", edges.filter(([, ok]) => !ok).map(([what]) => what).join("\n      "));
  }

  // 9. The Parties step's own answers reach the saved case through the step's changes (the owner's live test of L-1, 27 Dec
  // 2026, items 2 and 3: sue both, "I don't know" if incorporated, "Same address as Defendant 1"). Fails if a "parties" answer
  // in a saved reading is not applied, or L-1 does not end with the person and the business each their own defendant.
  {
    const l1 = savedStories().find((story) => story.id === "L-1");
    const built = l1 ? buildSavedCase(l1, l1.readings[0] ?? null) : null;
    const others = built ? built.shown.parties.list.filter((party) => party.side === "other") : [];
    const mike = others.find((party) => party.kind === "person");
    const business = others.find((party) => party.kind === "company");
    const notApplied = savedStories().flatMap((story) => story.readings.flatMap((reading) => buildSavedCase(story, reading).refused.filter((line) => line.startsWith("page 1 parties answer not applied")).map((line) => `${story.id}|${reading.reading}: ${line}`)));
    say(notApplied.length === 0, "9. every Parties step answer in a saved reading is applied", notApplied.join("\n      "));
    say(others.length === 2 && Boolean(mike && business) && business?.incorporated === "unknown" && Boolean(business?.details.street) && business?.details.street === mike?.details.street && business?.details.phone === mike?.details.phone,
      "9. L-1: TEST Mike Doyle (a person) and TEST Brightline Renovations (a business, incorporated \"I don't know\", Mike's address and phone) are each a defendant",
      JSON.stringify(others.map((party) => ({ kind: party.kind, incorporated: party.incorporated, street: party.details.street }))));
  }

  // 10. The case page draws each line once (review of 28 Dec 2026): the Overview and the Case file are built from the rows the
  // panel draws (caseFile/caseFilePanelLines.ts), so a line seen twice is one the page draws twice. Fails if any story, with any
  // reading or none, shows one line twice on either page; 10a plants a second copy of a line and requires it to be named.
  {
    const twiceOn = (views: Record<string, string>) => (["overview", "caseFile"] as const).flatMap((page) => {
      const seen = new Map<string, number>();
      for (const line of String(views[page] ?? "").split("\n").map((each) => each.trim()).filter(Boolean)) seen.set(line, (seen.get(line) ?? 0) + 1);
      return [...seen].filter(([, count]) => count > 1).map(([line, count]) => `${page}: "${line.slice(0, 120)}" x${count}`);
    });
    const found = savedStories().flatMap((story) => [...story.readings, null].flatMap((reading) => twiceOn(pageViews(story, reading).views as unknown as Record<string, string>).map((line) => `${story.id} (${reading?.reading ?? "none"}) ${line}`)));
    say(found.length === 0, "10. the Overview and the Case file draw each line once, for every story and reading", found.join("\n      "));
    const s3 = savedStories().find((story) => story.id === "S3");
    const views = s3 ? (pageViews(s3, s3.readings[0] ?? null).views as unknown as Record<string, string>) : {};
    const first = String(views.overview ?? "").split("\n").find((line) => line.trim()) ?? "";
    say(Boolean(first) && twiceOn({ ...views, overview: `${views.overview}\n${first}` }).some((line) => line.startsWith("overview:")), "10a. negative control: a line planted twice on S3's Overview is named");
  }

  // 11. Page 1's Parties step draws each detail once (the owner's order of 29 Dec 2026, item 2): a story line per offer that
  // fills the detail, plus the entry's own box unless a story line already draws it (parties.ts heldBoxDrawnByStoryLine,
  // which box() in PartiesStep.tsx asks). Every detail the page draws a box for, held or not, marked or not: the first version
  // of this check looped over the story-marked details only and so missed the first and last name split from the story's
  // whole name (withNameParts, never marked), which Lane B's M-1 live run on production 2082f9ff found drawn twice (29 Dec
  // 2026, TM-1-05). For every story with every reading, page 1's record and offers, as page 1 has them; 11a its edges.
  {
    const drawnTwice: string[] = [];
    const twiceBefore: string[] = [];
    let held = 0;
    // The boxes box() is called for (PartiesStep.tsx): the name by the entry's kind, then the address, phone, email and the
    // optional groups (drawn once one of them is held). The whole name is never a box of its own.
    const drawsBox = (party: Party, detail: PartyDetail) =>
      detail !== "fullName" && (detail === "companyName" ? party.kind === "company" : detail === "firstName" || detail === "lastName" ? party.kind === "person" : true);
    for (const story of savedStories()) for (const reading of story.readings) {
      const built = buildSavedCase(story, reading, { confirm: false });
      const sections = built.checkpoint.sections as Record<string, unknown>;
      const record = partiesRecordOf(built.pageOne, sections);
      const offers = storyPartyOffersOf(built.pageOne, sections, true, "small-claims", record);
      for (const party of record.list) {
        const own = offersOfParty(record, offers, party);
        for (const detail of Object.keys(party.details) as PartyDetail[]) {
          if (!(party.details[detail] ?? "").trim() || !drawsBox(party, detail)) continue;
          held += 1;
          const storyLines = own.filter((offer) => Object.keys(boxesOfOffer(offer, party)).includes(detail)).length;
          const where = `${story.id} (${reading.reading}) ${party.side}${party.you ? " (you)" : ""} ${detail}`;
          const lines = storyLines + (heldBoxDrawnByStoryLine(party, own, detail) ? 0 : 1);
          if (lines > 1) drawnTwice.push(`${where}: drawn ${lines} times`);
          // The rule of #1005, which hid only a story-marked detail's box.
          if (storyLines + (party.fromStory?.includes(detail) && storyLineDraws(party, own, detail) ? 0 : 1) > 1) twiceBefore.push(where);
        }
      }
    }
    say(held > 0 && drawnTwice.length === 0, `11. page 1's Parties step draws each held detail once (${held} held details, every story and reading; under #1005's rule ${twiceBefore.length} were still drawn twice, the name parts split from the story's whole name)`, drawnTwice.join("\n      "));
    // 11b: the page asks the owner, for every held box.
    const page = fs.readFileSync(path.join(process.cwd(), "app/_components/PartiesStep.tsx"), "utf8");
    say(/if \(status === "known" && storyBoxes\[key\] === undefined && !typedHere\[key\] && heldBoxDrawnByStoryLine\(party, offersFor\(party\), detail\)\) return null;/.test(page) && !/const boxesOfOffer = /.test(page),
      "11b. PartiesStep.tsx box() draws no held line a story line already draws (parties.ts heldBoxDrawnByStoryLine), and keeps no copy of boxesOfOffer");
    const lone: Party = { id: "p", side: "other", details: { street: "1 Test Street" }, unsure: [], fromStory: ["street"] };
    const streetLine = { key: "k", party: "other:1", detail: "street", value: "1 Test Street", quote: "1 Test Street" } as PartyOffer;
    const nameLine = { key: "n", party: "you", detail: "fullName", value: "Test Priya Nair", quote: "Test Priya Nair" } as PartyOffer;
    const split: Party = { id: "you", you: true, side: "yours", kind: "person", details: { fullName: "Test Priya Nair", firstName: "Test Priya", lastName: "Nair" }, unsure: [], fromStory: ["fullName"], heldElsewhere: ["firstName", "lastName"] };
    const typed: Party = { ...split, details: { ...split.details, firstName: "Priya" }, heldElsewhere: ["lastName"] };
    say(!heldBoxDrawnByStoryLine(lone, [], "street") && heldBoxDrawnByStoryLine(lone, [streetLine], "street")
      && heldBoxDrawnByStoryLine(split, [nameLine], "firstName") && heldBoxDrawnByStoryLine(split, [nameLine], "lastName") && !heldBoxDrawnByStoryLine(split, [], "firstName")
      && !heldBoxDrawnByStoryLine(typed, [nameLine], "firstName") && heldBoxDrawnByStoryLine(typed, [nameLine], "lastName"),
      "11a. a marked detail no story line draws keeps its box; a name part split from the story's whole name is drawn by that line only; a part the person typed keeps its box");
  }

  // 12. What the story states is captured into its fact (site owner, 29 Dec 2026, step A of the memory work, goal 3: "for every
  // fixture ... a committed list of the facts the story states ... and the check confirms the reading captured each one into the
  // right fact"). savedReadings/storyFacts.ts holds each story's list, written from its words; storyFactsFound.ts reads the
  // case after page 2's Yes (the record form boxes read, and the events stored). Today's misses are on a list that only
  // shrinks (savedReadings/storyFactsMisses.json): a new miss fails; a listed miss now captured fails until its
  // line is deleted (--update deletes it). 12a: every story of the set has a list; 12b: a planted fact no case holds is a miss.
  {
    const knownFile = path.join(path.dirname(SAVED_READINGS_DIR), "..", "savedReadings", "storyFactsMisses.json");
    const known = JSON.parse(fs.readFileSync(knownFile, "utf8")) as { note: string; misses: string[] };
    const keyOf = (story: string, reading: string, fact: StoryFact) => `${story} | ${reading} | ${fact.at} | ${fact.value}`;
    const now: string[] = [];
    const notes: string[] = [];
    let stated = 0;
    for (const story of savedStories()) for (const reading of story.readings) {
      const built = buildSavedCase(story, reading, { confirm: true });
      const facts = STORY_FACTS[story.id] ?? [];
      stated += facts.length;
      for (const fact of missedFacts(built.own, built.events, facts)) {
        now.push(keyOf(story.id, reading.reading, fact));
        // Found but not kept: the pages show it (the shown case file), the record the forms read does not hold it.
        const shown = missedFacts(built.shown, built.events, [fact]).length === 0;
        notes.push(`${story.id} (${reading.reading}) ${fact.what}: ${shown ? "shown on the pages, not kept in the case record" : "not captured"}`);
      }
    }
    const fresh = now.filter((key) => !known.misses.includes(key));
    const fixed = known.misses.filter((key) => !now.includes(key));
    say(fresh.length === 0, `12. every fact the stories state is captured into its fact, or is a known miss (${stated - now.length} of ${stated} captured, ${now.length} known misses)`, fresh.map((key) => `new miss: ${key}`).join("\n      "));
    if (update && fixed.length) {
      fs.writeFileSync(knownFile, `${JSON.stringify({ ...known, misses: known.misses.filter((key) => now.includes(key)) }, null, 2)}\n`);
      console.log(`      --update: ${fixed.length} misses now captured, deleted from storyFactsMisses.json`);
    } else say(fixed.length === 0, "12. a known miss now captured comes off the list (run with --update, or delete its line)", fixed.map((key) => `now captured: ${key}`).join("\n      "));
    if (reportAt) fs.writeFileSync(reportAt.replace(/(\.md)?$/, ".story-facts.md"), `${["# Story facts not captured (goal 3)", "", ...notes.map((line) => `- ${line}`)].join("\n")}\n`);
    say(savedStories().every((story) => (STORY_FACTS[story.id] ?? []).length > 0), "12a. every story of the set has its list of stated facts", savedStories().filter((story) => !(STORY_FACTS[story.id] ?? []).length).map((story) => story.id).join(", "));
    const t1 = savedStories().find((story) => story.id === "T1");
    const planted = t1 ? missedFacts(buildSavedCase(t1, t1.readings[0], { confirm: true }).own, [], [{ what: "planted", at: "other:Pell.email", value: "nobody@planted.example" }]) : [];
    say(planted.length === 1, "12b. negative control: a planted fact the case does not hold is a miss");
  }

  // 13. No list holds the same fact twice (site owner, 30 Dec 2026, R11: "a fact may appear once in each role ... It must never
  // appear twice in the same list ... Add a check on every fixture"). For every story with every reading and with none: page 2's
  // "What happened, in order" (eventsAsLeft) and the case's events list after Yes, by the one test of one fact
  // (storyEvents.ts sameEventFact: S3's windstorm and wind warning were two events, the same day and words); the evidence items
  // (confirmedEvidenceItems), the witnesses, experts and contacts, and the parties, by the same words. 13a plants S3's two wind
  // events as page 2 had them and requires them named.
  {
    const plainOf = (text: string) => text.replace(/[\s.]+$/, "").replace(/\s+/g, " ").trim().toLowerCase();
    const twiceIn = (list: string, items: readonly string[]) => {
      const seen = new Map<string, number>();
      for (const item of items.map(plainOf).filter(Boolean)) seen.set(item, (seen.get(item) ?? 0) + 1);
      return [...seen].filter(([, count]) => count > 1).map(([item, count]) => `${list}: "${item.slice(0, 100)}" x${count}`);
    };
    const eventsTwice = (list: string, events: readonly Pick<StoryEvent, "date" | "label" | "quote">[]) =>
      events.flatMap((event, at) => events.slice(at + 1).filter((other) => sameEventFact(event, other)).map((other) => `${list}: ${event.date} "${event.label}" and "${other.label}"`));
    const savedEventsOf = (rows: readonly Record<string, unknown>[]) => rows.map((row) => ({
      date: String(row.occurredAtNormalized ?? row.occurredAtRaw ?? ""), label: String(row.title ?? ""), quote: String(row.narrativeBasis ?? ""),
    }));
    const repeats = (built: ReturnType<typeof buildSavedCase>) => [
      ...eventsTwice("page 2 events", eventsAsLeft(built.pageTwo.readEvents, undefined, undefined)),
      ...eventsTwice("saved events", savedEventsOf(built.events)),
      ...twiceIn("evidence", confirmedEvidenceItems(built.own)),
      ...twiceIn("people", (built.own.parties.people ?? []).map(personName)),
      ...twiceIn("parties", built.own.parties.list.map(partyName)),
    ];
    const found = savedStories().flatMap((story) => [...story.readings, null].flatMap((reading) =>
      repeats(buildSavedCase(story, reading, { confirm: true })).map((line) => `${story.id} (${reading?.reading ?? "no reading"}) ${line}`)));
    say(found.length === 0, "13. no list holds the same fact twice (events, evidence, people, parties), for every story and reading", found.join("\n      "));
    const s3 = savedStories().find((story) => story.id === "S3");
    const told = "That night there was a severe windstorm; Environment Canada issued a wind warning that day.";
    const plantedWind = [{ date: "2026-08-14", label: "Severe windstorm", quote: told }, { date: "2026-08-14", label: "Environment Canada issued a wind warning", quote: told }];
    const keptOnce = s3 ? checkedEvents(plantedWind, s3.story).filter((event) => event.date === "2026-08-14") : [];
    say(eventsTwice("planted", plantedWind).length === 1 && keptOnce.length === 1 && keptOnce[0].label === "Severe windstorm; Environment Canada issued a wind warning",
      "13a. negative control: S3's windstorm and wind warning, planted as two events, are named; checkedEvents keeps them as one",
      JSON.stringify(keptOnce.map((event) => event.label)));
    const t5 = savedStories().find((story) => story.id === "T5");
    const work = "They quoted $6,850 including HST to replace the engine, and I paid them that amount when the work was done on October 14, 2026.";
    const workAndPay = [{ date: "2026-10-14", label: "Engine replacement completed", quote: work }, { date: "2026-10-14", label: "Paid $6,850 for replacement engine", quote: work }];
    say(eventsTwice("t5", workAndPay).length === 0 && (!t5 || !t5.story.includes(work) || checkedEvents(workAndPay, t5.story).length === 2),
      "13b. the work and the payment for it stay two events (T5's engine replacement and the $6,850 paid)");
  }

  // 14. Every read fact shows its quote (R27; site owner, 24 Dec 2026: "a read fact never shows without its quote"), and no
  // sentence is quoted twice (rule (f), the shown-once rule). Page 2's review lines held from the story, in the page's order,
  // through the one note maker (flow/storyNotes.ts, as CaseTogether.tsx calls it), for every story with every reading: each
  // note quotes something, unless the line's own words already hold its sentence; no note quotes a 60+ character sentence
  // another note on the page quoted. 14a: S3's phone after its address sentence quotes "phone 905-555-0162".
  {
    const QUOTED = /“([^”]*)”/;
    const bare: string[] = [];
    const twice: string[] = [];
    let notesSeen = 0;
    for (const story of savedStories()) for (const reading of story.readings) {
      const notes = storyNotesForPage();
      const shownQuotes = new Map<string, number>();
      for (const line of reviewLines(buildSavedCase(story, reading, { confirm: false }).pageTwo)) {
        if (!line.pending) continue;
        const shown = line.kind === "slot" && line.notAnswered ? "" : line.words;
        const note = notes.pending(line.pending, shown);
        notesSeen += 1;
        // Held with no words of the story to quote (the kind of claim): said to be worked out, never "from your story" bare.
        if (!line.pending.quote?.trim()) { if (note !== WORKED_OUT_NOT_CONFIRMED) bare.push(`${story.id} (${reading.reading}) ${reviewLineFact(line)}: no quote held, note ${note}`); continue; }
        const quoted = QUOTED.exec(note)?.[1] ?? "";
        const sayItself = pieceHolding(line.pending.quote, shown) === "" && shown.trim() !== "";
        if (!quoted && !sayItself) bare.push(`${story.id} (${reading.reading}) ${reviewLineFact(line)}: "${shown.slice(0, 60)}" ${note}`);
        if (quoted.length >= 60) shownQuotes.set(quoted, (shownQuotes.get(quoted) ?? 0) + 1);
      }
      for (const [quote, count] of shownQuotes) if (count > 1) twice.push(`${story.id} (${reading.reading}) x${count}: "${quote.slice(0, 80)}"`);
    }
    say(bare.length === 0 && notesSeen > 0, `14. every page 2 fact read from the story shows its quote, every story and reading (${notesSeen} notes)`, bare.join("\n      "));
    say(twice.length === 0, "14. no page 2 note quotes a sentence of 60+ characters another note quoted", twice.join("\n      "));
    const address = "The plaintiff is my neighbour, TEST Paula Grant, of 11 TEST Oak Crescent, Hamilton, Ontario L8S 2B7, phone 905-555-0162.";
    const page = storyNotesForPage();
    const first = page.pending({ quote: address }, "11 TEST Oak Crescent, Hamilton, ON, L8S 2B7");
    const phone = page.pending({ quote: address }, "905-555-0162");
    say(first.includes(address.replace(/\.$/, "")) && /“phone 905-555-0162”/.test(phone) && !phone.includes("Paula"),
      "14a. S3: the address line quotes its sentence; the phone line after it quotes only \"phone 905-555-0162\"", `${first} | ${phone}`);
  }

  if (update) {
    const keep = [...new Set([...baseline.filter((key) => now.get(key)?.status === "PASS"), ...fresh.map((row) => row.key)])].sort();
    if (lost.length) console.log(`      --update: ${lost.length} lost passes are NOT dropped silently; fix them, or remove them by hand with the reason in the commit`);
    fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Rows of test:saved-readings that pass. A row here that fails fails the suite. Written by npm run test:saved-readings -- --update (adds passes; never drops a lost one).", passing: [...new Set([...keep, ...lost])].sort() }, null, 2)}\n`);
    console.log(`      baseline written: ${keep.length + lost.length} rows`);
  }
  if (reportAt) {
    const table = ["| Story | Reading | Value | Place | Result | Seen |", "|---|---|---|---|---|---|", ...rows.map((row) => `| ${row.story} | ${row.reading} | ${row.what.replace(/\|/g, "/")} | ${row.place} | ${row.status} | ${row.seen.replace(/\|/g, "/").replace(/\n/g, " ")} |`)];
    fs.writeFileSync(reportAt, `${table.join("\n")}\n`);
    console.log(`      report: ${reportAt}`);
  }
  console.log(failures ? `\n${failures} check(s) failed.` : "\nAll saved-readings checks passed.");
  process.exit(failures ? 1 : 0);
}

if (process.argv[1] && /verifySavedReadings\.ts$/.test(process.argv[1])) main();
