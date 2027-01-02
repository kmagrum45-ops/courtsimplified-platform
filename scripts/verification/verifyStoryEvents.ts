/**
 * WHAT HAPPENED, IN ORDER: THE STORY'S DATED EVENTS (round of 15 Dec 2026, C4; caseFile/storyEvents.ts).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. checkedEvents keeps an event only when its quote is the story's own words, its date is written in or worked out
 *      from the quote (a year-less "September 20" or "in July" with the year the story writes), and its label shares a
 *      word with the quote; an invented quote, a date the quote does not give, a label from nowhere and a label that
 *      states law or fault are each refused. Kept events are in date order, once each.
 *   2. Over the owner's two stories (T1, T2): every dated thing the round names is kept (T1's September 5; T2's
 *      conference on February 9, 2027), and the same events with the day moved are refused.
 *   3. The page's record (withStoryStated over the saved reading): signed in, the checked events are record.readEvents;
 *      a guest's reading gives none; a refused event is never on the record.
 *   4. Each confirmed event is saved as a row the real request parser accepts (caseEventRequest.ts parseEventRequest):
 *      "other-user-described", source "confirmed-from-narrative", the quote as its basis, a day as a picked date and a
 *      month as approximate words. Saved once: eventAlreadySaved knows the row.
 *   5. Ask once: the Timeline's story-sentence candidates (caseEventCandidates.ts resolveCandidates) count a sentence as
 *      answered when an event confirmed from a clause of it is saved.
 *   6. Screen and court words: page 2 shows the day with its weekday (formatForPerson); the Chronology shows the saved row's
 *      day without one (caseDrafts.ts chronologyDraft).
 *      Every saved row meets the table's own rule, read from its migration: a picked day carries the words the quote
 *      writes it in (case_events_occurred_raw_present; the first live run saved no day without them).
 *   8. Each story sentence is quoted once on page 2: an event whose sentence "What we have" already quotes, or an earlier
 *      event quoted, shows no second quote (rules (f) and (p)); the list quotes only what page 2's notes give it.
 *      A saved (confirmed) event carries no story note (D1, round of 15 Dec 2026).
 *   7. The wiring, read from the source: the reading asks for `events`; page 2 shows the events inside "What we have",
 *      above "Yes, this is right", which is the one thing that saves them (site owner, 16 Dec 2026: one confirmation; no
 *      per-event add); an unsaved event keeps the button; each row has Change and Remove; the removed and changed lists
 *      are registered fields; the words are by id, the owner's.
 *  10. "That day", "the same day", "that afternoon" (storyEvents.ts sameDayOf; the owner's fix 1 of 25 Dec 2026): the day
 *      is the last full day the story writes before the words, in the same sentence or back through sentences that write
 *      no day, never past a paragraph break; none when the nearest day written has no year (never a guessed year). T5's
 *      "which I paid that day" is September 30, 2026, so "Paid $165 for tow" is kept on that day, and refused on any other.
 *      Since 1 Jan 2027 (R24, M-1): "the next day" is the day after, and the person's own act in a sentence writing no day,
 *      straight after a dated sentence, takes its day ("I took photos."), kept and added as an event; never "never"/"many times".
 *   9. The list as the person left it (storyEvents.ts eventsAsLeft): removals dropped, changes applied (a bad date or
 *      empty words ignored), date order; a changed day is saved in the court's words.
 *
 * WHAT FAILURE THIS CATCHES: a story event on the Timeline taken on the model's word (a day the story never gives, a quote
 * the person never wrote), an event saved by anything but "Yes, this is right" or saved twice, a second confirmation per
 * event (#826, the owner's review of 16 Dec 2026), a story sentence asked again on the Timeline after its event was
 * confirmed on page 2, T5's tow payment ("which I paid that day") dropped or put on another day, and T1's September 5 missing from the Timeline and the Chronology (the owner's Chrome test of
 * 15 Dec 2026).
 */
import { readFileSync } from "node:fs";
import { eventsOldestFirst } from "../../src/lib/case-system/events/caseEventAdapter";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { checkedEvents, dateWorkedOut, sameDayOf, withSameDayEvents, eventAlreadySaved, eventDateShown, eventsAsLeft, savedEventRequest, storyEventKey } from "../../src/lib/case-system/caseFile/storyEvents";
import { readingOfSections, withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { parseEventRequest } from "../../src/lib/case-system/events/caseEventRequest";
import { resolveCandidates } from "../../src/lib/case-system/events/caseEventCandidates";
import { chronologyDraft, orderTimeline } from "../../src/lib/case-system/drafts/caseDrafts";
import { eventEntries } from "../../src/lib/case-system/understanding/understandCase";
import { storyNotesForPage } from "../../src/lib/case-system/flow/storyNotes";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

const journeys = readFileSync("docs/acceptance/small-claims-journeys.md", "utf8");
const storyOf = (id: string): string => {
  const found = journeys.match(new RegExp(`"id": "${id}"[\\s\\S]*?"story": ("(?:[^"\\\\]|\\\\.)*")`));
  return found ? (JSON.parse(found[1]) as string) : "";
};
const T1 = storyOf("T1");
const T2 = storyOf("T2");
check("0. the owner's two stories are read from the journeys document", T1.includes("On September 5") && T2.includes("February 9 2027"));

// 1 and 2: T1.
const T1_EVENTS = [
  { date: "2026-08-15", label: "Bought the 2017 Honda Civic", quote: "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800." },
  { date: "2026-09-05", label: "Transmission died on the 403", quote: "On September 5 the transmission died on the 403 and I had to get it towed, that was $150." },
  { date: "2026-09-09", label: "Bayview Auto replaced the transmission", quote: "Bayview Auto replaced the transmission for $4,350 on September 9" },
  { date: "2026-09-20", label: "Demand letter sent", quote: "I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid." },
];
const keptT1 = checkedEvents(T1_EVENTS, T1);
check("2. T1: every dated event is kept, September 5 among them", keptT1.length === 4 && keptT1.some((event) => event.date === "2026-09-05"), JSON.stringify(keptT1.map((event) => event.date)));
check("1. kept events are in date order", keptT1.map((event) => event.date).join() === [...keptT1.map((event) => event.date)].sort().join());
const moved = T1_EVENTS.map((event) => ({ ...event, date: event.date.replace(/-(\d\d)$/, (_, day: string) => `-${String(Number(day) + 2).padStart(2, "0")}`) }));
const keptMoved = checkedEvents(moved, T1);
check("2. T1: the same events with the day moved two days are refused (a day the quote does not give)", keptMoved.length === 0, JSON.stringify(keptMoved));
check("1. a quote that is not the story's words is refused", checkedEvents([{ date: "2026-09-05", label: "Transmission died", quote: "On September 5 my transmission exploded on the highway." }], T1).length === 0);
check("1. a label that shares no word with its quote is refused", checkedEvents([{ date: "2026-09-05", label: "Engine fire reported", quote: T1_EVENTS[1].quote }], T1).length === 0);
check("1. a label that states law or fault is refused", checkedEvents([{ date: "2026-09-05", label: "Jordan breached the sale with transmission", quote: T1_EVENTS[1].quote }], T1).length === 0);
check("1. a year the story never writes is refused", checkedEvents([{ date: "2025-09-05", label: "Transmission died", quote: T1_EVENTS[1].quote }], T1).length === 0);
check("1. the same event twice is kept once", checkedEvents([T1_EVENTS[1], T1_EVENTS[1]], T1).length === 1);

// 2: T2, months without a year and the conference.
const T2_EVENTS = [
  { date: "2026-07", label: "Patio built", quote: "the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September" },
  { date: "2026-11-13", label: "Handed a plaintiff's claim", quote: "I was handed a plaintiff's claim in person on November 13 2026." },
  { date: "2026-12-02", label: "Filed my defence", quote: "I filed my defence on December 2." },
  { date: "2027-02-09", label: "Settlement conference", quote: "Now I got a notice of settlement conference for February 9 2027 at 1:30." },
];
const keptT2 = checkedEvents(T2_EVENTS, T2);
check("2. T2: every dated event is kept, the conference on February 9, 2027 among them", keptT2.length === 4 && keptT2.some((event) => event.date === "2027-02-09"), JSON.stringify(keptT2.map((event) => event.date)));
check("2. T2: a month the quote does not write is refused (August)", checkedEvents([{ ...T2_EVENTS[0], date: "2026-08" }], T2).length === 0);
check("1. \"may\" the verb is never the month of May", checkedEvents([{ date: "2026-05", label: "Patio built", quote: T2_EVENTS[0].quote.replace("in July", "and may") }], T2.replace("in July", "and may")).length === 0);

// 3: the page's record.
const recordOf = (story: string, events: unknown[], signedIn: boolean) => {
  const sections = { story: { text: story }, home: { readFrom: story, understood: { understanding: { stated: [], kinds: [], events } } } };
  const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000c44", courtPath: "small-claims", revision: "00000000-0000-4000-8000-000000000c45", sections } as unknown as Checkpoint);
  return withStoryStated(base, { story, reading: readingOfSections(sections, story), signedIn });
};
const invented = { date: "2026-10-01", label: "Transmission died again", quote: "The transmission died again on October 1." };
const signedIn = recordOf(T1, [...T1_EVENTS, invented], true);
check("3. signed in: the checked events are the record's readEvents", signedIn.readEvents?.length === 4 && signedIn.readEvents.some((event) => event.date === "2026-09-05"), JSON.stringify(signedIn.readEvents));
check("3. a refused event is never on the record", !signedIn.readEvents?.some((event) => event.date === "2026-10-01"));
// A guest gets no AI reading, so none of its events; the days the story writes are read by code for everyone (build spec s. 3,
// 22 Dec 2026: storyEvents.ts withStoryDates), each quoted from the story's own sentence.
const guestEvents = recordOf(T1, T1_EVENTS, false).readEvents ?? [];
check("3. a guest's record holds none of the reading's events, only days the story writes, each from its own sentence", guestEvents.every((event) => !T1_EVENTS.some((read: { label: string }) => read.label === event.label) && !event.act && T1.includes(event.quote)), JSON.stringify(guestEvents));
check("3. the reading's events are parsed as strings only, at most 20", eventEntries([{ date: 5, label: "x", quote: "y" }, ...Array.from({ length: 30 }, () => T1_EVENTS[1])]).length === 20);

// 4: saved as a row the real parser accepts, once.
const CASE = "00000000-0000-4000-8000-000000000c46";
const dayRow = parseEventRequest(savedEventRequest(CASE, keptT1[1]));
check("4. a day is saved as \"other-user-described\", confirmed from the story, its quote as basis, the day picked", dayRow?.eventType === "other-user-described" && dayRow.source === "confirmed-from-narrative" && dayRow.narrativeBasis === keptT1[1].quote && dayRow.occurredAtNormalized === "2026-09-05" && dayRow.dateCertainty === "exact" && dayRow.title === "Transmission died on the 403", JSON.stringify(dayRow));
const monthRow = parseEventRequest(savedEventRequest(CASE, keptT2[0]));
check("4. a month is saved as its words, approximate, with no picked day", monthRow?.occurredAtNormalized === null && monthRow.occurredAtRaw === "July 2026" && monthRow.dateCertainty === "approximate", JSON.stringify(monthRow));
// The table's own rule, read from its migration (the request parser does not hold it: the first live run of C4,
// 49852803678, saved no day at all): a picked date always carries the words it was written in.
const migration = readFileSync("supabase/migrations/20260913120000_add_case_events.sql", "utf8");
const rawRule = /case_events_occurred_raw_present"\s*CHECK \(\("occurred_at_normalized" IS NULL\) OR \("occurred_at_raw" IS NOT NULL\)\)/.test(migration);
const everyRow = [...keptT1, ...keptT2].map((event) => savedEventRequest(CASE, event));
const breaking = everyRow.filter((request) => request.occurredAtNormalized && !(typeof request.occurredAtRaw === "string" && request.occurredAtRaw.trim()));
check("4. every saved row meets the table's rule: a picked day carries its words (case_events_occurred_raw_present)", rawRule && breaking.length === 0, rawRule ? JSON.stringify(breaking) : "the migration's constraint was not found");
check("4. a day's words are the ones the quote writes", dayRow?.occurredAtRaw === "September 5" && parseEventRequest(savedEventRequest(CASE, keptT1[0]))?.occurredAtRaw === "August 15 2026", JSON.stringify(dayRow?.occurredAtRaw));
check("4. a saved row is known (never saved twice)", eventAlreadySaved(keptT1[1], [{ title: "Transmission died on the 403", narrative_basis: keptT1[1].quote }]) && !eventAlreadySaved(keptT1[1], [{ title: "Transmission died on the 403", narrative_basis: "Something else entirely." }]));

// 5: ask once on the Timeline.
const row = { id: "e1", source: "confirmed-from-narrative", narrative_basis: "On September 5 the transmission died on the 403" } as unknown as Parameters<typeof resolveCandidates>[1][number];
const resolved = resolveCandidates([{ transientId: "c1", title: "", narrativeBasis: T1_EVENTS[1].quote } as unknown as Parameters<typeof resolveCandidates>[0][number]], [row], []);
check("5. a story sentence holding a confirmed event's words is answered on the Timeline", resolved[0]?.state === "confirmed", JSON.stringify(resolved));
const other = resolveCandidates([{ transientId: "c2", title: "", narrativeBasis: "Jordan says sold as is and told me not to contact him again." } as unknown as Parameters<typeof resolveCandidates>[0][number]], [row], []);
check("5. a sentence with no confirmed event is still offered", other[0]?.state === "unanswered");

// 6: screen and court words.
check("6. page 2 shows the day with its weekday", eventDateShown(keptT1[1]) === "Saturday, September 5, 2026", eventDateShown(keptT1[1]));
check("6. a month shows as its month", eventDateShown(keptT2[0]) === "July 2026");
const chronology = chronologyDraft([{ date: "2026-09-05", when: null, title: "Transmission died on the 403", detail: null, source: "timeline" }], new Date("2026-12-16T12:00:00Z"));
const chronologyText = JSON.stringify(chronology.sections);
check("6. the Chronology lists the saved event on its day, without a weekday", chronologyText.includes("September 5, 2026") && chronologyText.includes("Transmission died on the 403") && !chronologyText.includes("Saturday"), chronologyText);

// 6: the Chronology in order (second live run of C4, 49856284977): a month-only event at the start of its month, never
// after the later days; a court day's time kept beside an added event on that day; same-day events in the order added.
const ordered = orderTimeline([
  { date: "2027-02-09", when: null, title: "Settlement conference scheduled", detail: null, source: "timeline" },
  { date: null, when: "July 2026", title: "Patio built", detail: null, source: "timeline" },
  { date: "2026-07-20", when: null, title: "A day in July", detail: null, source: "timeline" },
  { date: null, when: "some time ago", title: "Undated", detail: null, source: "timeline" },
]).map((entry) => entry.title);
check("6. the Chronology places a month-only event at the start of its month, undated ones last", JSON.stringify(ordered) === JSON.stringify(["Patio built", "A day in July", "Settlement conference scheduled", "Undated"]), JSON.stringify(ordered));
// A court day held with its time on the day of a confirmed event: one Chronology entry, the event's words with the time.
// Asserted by running draftEntries in test:drafts-from-record check 14 (it replaced a source check here, which pinned the
// old filter line and called the fix of live run 49900388546 a regression).
// Oldest first, from one place (BIG TEST 1, item 4: "Every list on every page is oldest first"): the events route answers in
// eventsOldestFirst's order, and the drafts read that order as given, with no turning round of their own.
{
  const row = (id: string, day: string | null, created: string, time: string | null = null) => ({ id, occurred_at_normalized: day, occurred_at_time: time, created_at: created });
  const sorted = eventsOldestFirst([
    row("undated", null, "2026-01-01T00:00:00Z"),
    row("later", "2026-07-02", "2026-01-01T00:00:00Z"),
    row("same-day-second", "2026-06-01", "2026-03-02T00:00:00Z"),
    row("same-day-first", "2026-06-01", "2026-03-01T00:00:00Z"),
  ]).map((event) => event.id);
  check("6. saved events are listed oldest first, one day in the order recorded, undated last", JSON.stringify(sorted) === JSON.stringify(["same-day-first", "same-day-second", "later", "undated"]), JSON.stringify(sorted));
  check("6. the drafts read the saved events in the route's order (eventsOldestFirst), never turned round",
    /events: eventsOldestFirst\(/.test(readFileSync("app/api/cases/events/route.ts", "utf8")) && !/events\?\.events[^\n]*\.reverse\(\)/.test(readFileSync("app/cases/[id]/drafts/page.tsx", "utf8")));
}

// 7: the wiring.
const read = (path: string) => readFileSync(path, "utf8");
const prompt = read("src/lib/case-system/understanding/understandCase.ts");
check("7. the reading asks for dated events with their story words", /"events": \[\{"date": string, "label": string, "quote": string[,}]/.test(prompt) && /^events: /m.test(prompt));
// Round of 18 Dec 2026, E5: "include the demand's payment deadline (T1 Sep 30: 'Deadline in the demand letter passed, not
// paid')". The reading is asked for a day given to do something by as its own event, and the check keeps one: T1's
// "by September 30", with the year its story writes, on the story's own words.
const eventsLine = prompt.split("\n").find((line) => line.startsWith("events: ")) ?? "";
check("7. the reading asks for a day given to do something by (a payment deadline) as its own event", /A day someone was given to do something by/.test(eventsLine) && /is its own event on that day/.test(eventsLine));
// T1's deadline was an event in 3 of the first 5 live runs after #894: one sentence gives the letter and the deadline, and the
// reading folded them into one. The instruction says a sentence can give two events and that such a day is never left out.
check("7. the reading is told one sentence can give two events, and never to leave out or fold in such a day", /One sentence can give two events/.test(eventsLine) && /Never leave such a day out/.test(eventsLine) && /never fold it into/.test(eventsLine));
// The first fix asked for "the words that write that day": a quote of "by September 30" shares no word with a label like
// "Demand letter deadline passed" and checkedEvents drops it (3 of 10 in CI 50552242614). The quote is the whole sentence.
check("7. the deadline's quote is its whole sentence, so its label shares the sentence's words", /its "quote" is the whole sentence that gives that day/.test(eventsLine) && !/the words that write that day/.test(eventsLine));
check("7. a deadline quoted by its day alone is dropped (why the whole sentence is asked for)", checkedEvents([{ date: "2026-09-30", label: "Demand letter deadline passed without payment", quote: "by September 30" }], T1).length === 0 && checkedEvents([{ date: "2026-09-30", label: "Demand letter deadline passed without payment", quote: "I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid" }], T1).length === 1);
// CI 50554528690: the reading gave the deadline in all 10 runs, and 3 were dropped because "payment" is not "paid" word for
// word. A label shares a word with its quote in another form of the same word (readingStated.ts wordFamily); a label that
// shares none is still dropped.
const T1_DEADLINE = "I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid.";
check("7. a label writing the quote's word in another form is kept (\"payment\" for \"paid\")", checkedEvents([{ date: "2026-09-30", label: "Requested payment date passed without payment", quote: T1_DEADLINE }], T1).length === 1);
check("7. a label sharing no word with its quote is still dropped", checkedEvents([{ date: "2026-09-30", label: "Car inspection booked at garage", quote: T1_DEADLINE }], T1).length === 0);
const deadline = checkedEvents([{ date: "2026-09-30", label: "Deadline in the demand letter passed, not paid", quote: "asking for $4,500 by September 30 and he never paid" }], T1);
check("7. T1's September 30 payment deadline, returned with the story's words, is kept", deadline.length === 1 && deadline[0].date === "2026-09-30", JSON.stringify(deadline));
const page = read("app/builder/page.tsx");
const together = read("app/builder/_flow/CaseTogether.tsx");
const surface = read("app/builder/_flow/StoryEvents.tsx");
check("7. page 2 gives \"What we have\" its court, and draws the events only there", /<WhatWeHave courtPath=\{courtPath\}[^>]*\/>/.test(page) && !/<StoryEvents/.test(page) && /const storyEvents = useStoryEvents\(courtPath\)/.test(together));
// 8: each story sentence quoted once on page 2 (rules (f) and (p); the first live run of C4 quoted T1's first sentence on
// its "When it happened" line and again on its event, and "On September 5 ..." on two events read from it). An event not
// yet saved is marked as every other line is ("from your story, not yet confirmed").
const notes = storyNotesForPage();
notes.pending({ quote: keptT1[0].quote });
const quoted = keptT1.map((event) => notes.pending({ quote: event.quote }, event.label));
const towed = notes.pending({ quote: T1_EVENTS[1].quote }, T1_EVENTS[1].label);
// Since R27 (site owner, 24 Dec 2026: "a read fact never shows without its quote") a note whose sentence is quoted above
// quotes the words of it that hold its own fact (storyNotes.ts pieceHolding), never the whole sentence again.
const NO_QUOTE = "(from your story, not yet confirmed)";
const wholeOf = (quote: string) => quote.trim().replace(/[.!?]+$/, "");
check("8. an event's sentence already quoted above is not quoted again whole, and its note still quotes the words holding it", quoted[0] !== NO_QUOTE && quoted[0].includes("“") && !quoted[0].includes(wholeOf(keptT1[0].quote)), JSON.stringify(quoted[0]));
check("8. a sentence not yet quoted is quoted once: a second event from it quotes only the words holding it", quoted[1].includes("September 5") && towed !== NO_QUOTE && towed.includes("“") && !towed.includes(wholeOf(T1_EVENTS[1].quote)), JSON.stringify([quoted[1], towed]));
check("8. the rows quote only what the page's notes give them", /notes\[index\]/.test(surface) && !/event\.quote\}/.test(surface) && /notes\.pending\(\{ quote: event\.quote \}, event\.label\)/.test(together));
// D1 (round of 15 Dec 2026): "After confirmation no line says 'story says' or 'not confirmed'": a saved event carries no note.
check("8. a saved (confirmed) event carries no story note", /storyEvents\.isSaved\(event\) \? "" :/.test(together) && /!confirmed && notes\[index\]/.test(surface) && !/notes\.says\(/.test(together));
// 7: one confirmation (site owner, 16 Dec 2026, review of #826): the events are saved by "Yes, this is right" and nothing
// else; no per-event add; each row has Change and Remove.
// The one body is storyContacts.ts storyEventSaveBody (the event's savedEventRequest, with its contact when ticked; memory fix
// 3, 29 Dec 2026), which the saved-readings model sends too.
check("7. events are saved only through the one saved body (storyEventSaveBody, built on savedEventRequest), inside the hook's one save", (surface.match(/storyEventSaveBody\(/g) ?? []).length === 1 && !/savedEventRequest\(/.test(surface) && /const save = async \(\): Promise<boolean> => \{[^]*?storyEventSaveBody\(caseId, event,/.test(surface) && /export function storyEventSaveBody[^]*?savedEventRequest\(caseId, event\)/.test(read("src/lib/case-system/caseFile/storyContacts.ts")));
check("7. \"Yes, this is right\" is the one caller of that save", /const confirmStory = async \(\) => \{[^]*?await storyEvents\.save\(\)/.test(together) && (together.match(/\.save\(\)/g) ?? []).length === 1 && !/\.save\(\)/.test(surface.replace(/const save = async[^]*?\n  \};/, "")));
check("7. no per-event add is left (#826's Add to my timeline, Add all, Not right)", !/story-event-add|story-events-add-all|story-event-not-right|STORY_EVENTS_COPY\.(add|addAll|notRight|added|adding)\b/.test(surface + together) && !/Add to my timeline|Add all to my timeline|On your timeline/.test(read("src/lib/case-system/copy/flowCopy.ts")));
check("7. an unsaved event keeps \"Yes, this is right\" showing", /\|\| Boolean\(storyEvents\?\.unsaved\.length\)/.test(together));
check("7. the events sit inside \"What we have\", above \"Yes, this is right\"", /<StoryEvents state=\{storyEvents\}[^]*?data-testid="story-confirm"[^]*?<\/section>/.test(together) && !/<\/section>\s*\{[^}]*<StoryEvents/.test(together));
check("7. each row has Change and Remove, by id", /STORY_EVENTS_COPY\.change/.test(surface) && /STORY_EVENTS_COPY\.remove/.test(surface));
check("7. its words are by id (flowCopy STORY_EVENTS_COPY), the owner's heading and intro", /STORY_EVENTS_COPY\.heading/.test(surface) && read("src/lib/case-system/copy/flowCopy.ts").includes('heading: "What happened, in order"') && read("src/lib/case-system/copy/flowCopy.ts").includes("Change or remove any that are wrong. When you press “${STORY_CONFIRM_YES}”, they go on your Timeline and into your Chronology and Affidavit outline."));
const fields = read("src/lib/case-system/caseFile/fieldFacts.ts");
check("7. the removed and changed lists are registered fields", fields.includes('none("builder", "storyEventsSetAside"') && fields.includes('none("builder", "storyEventsChanged"'));

// 9: the list as the person left it (eventsAsLeft): a removal drops the event; a change gives its date and words, and
// keeps its story words as the basis; a date that is no real day or month, or empty words, is ignored; date order.
const [bought, died] = keptT1;
const left = eventsAsLeft(keptT1, { [storyEventKey(died)]: { date: "2026-09-06", label: "Transmission failed" }, [storyEventKey(bought)]: { date: "2026-02-30", label: "  " } }, [storyEventKey(keptT1[2])]);
check("9. a removed event is not in the list", left.length === keptT1.length - 1 && !left.some((event) => event.key === storyEventKey(keptT1[2])), JSON.stringify(left.map((event) => event.key)));
const changedDied = left.find((event) => event.key === storyEventKey(died));
check("9. a change gives the person's date and words, the story's words kept as the basis", changedDied?.date === "2026-09-06" && changedDied.label === "Transmission failed" && changedDied.quote === died.quote, JSON.stringify(changedDied));
const keptBought = left.find((event) => event.key === storyEventKey(bought));
check("9. a date that is no real day, or empty words, is ignored", keptBought?.date === bought.date && keptBought.label === bought.label, JSON.stringify(keptBought));
check("9. the list is in date order", left.map((event) => event.date).join() === [...left.map((event) => event.date)].sort().join());
const changedRow = changedDied ? parseEventRequest(savedEventRequest(CASE, changedDied)) : null;
check("9. a changed day is saved as the person's day, in the court's words (the quote does not write it)", changedRow?.occurredAtNormalized === "2026-09-06" && changedRow.occurredAtRaw === "September 6, 2026" && changedRow.title === "Transmission failed", JSON.stringify(changedRow));
check("9. a month changed to another month stays a month", eventsAsLeft(keptT2, { [storyEventKey(keptT2[0])]: { date: "2026-06", label: keptT2[0].label } }, [])[0]?.date === "2026-06");
check("9. nothing changed or removed: the checked list as it is", JSON.stringify(eventsAsLeft(keptT1, undefined, undefined).map(({ date, label, quote }) => ({ date, label, quote }))) === JSON.stringify(keptT1));

// 10: "that day" takes the day of the event told just before it (the owner's fix 1 of 25 Dec 2026), over T5's own story.
const T5 = (JSON.parse(readFileSync("scripts/verification/fixtures/saved-readings/T5.json", "utf8")) as { story: string }).story;
const TOW = "TEST Capital Towing towed the car to TEST Barrhaven Honda for $165, which I paid that day.";
const PAID_2140 = "I said I had not agreed to it, but they would not give me my car back unless I paid, so I paid the full $2,140 by credit card that day under protest.";
check("10. T5: \"which I paid that day\" is September 30, 2026 (two sentences back; the one between writes no day)", sameDayOf(TOW, T5) === "2026-09-30", String(sameDayOf(TOW, T5)));
check("10. T5: \"I paid the full $2,140 by credit card that day\" is September 16, 2026", sameDayOf(PAID_2140, T5) === "2026-09-16", String(sameDayOf(PAID_2140, T5)));
check("10. T5: the tow payment is kept on September 30, 2026", checkedEvents([{ date: "2026-09-30", label: "Paid $165 for tow", quote: TOW }], T5).length === 1);
check("10. T5: the tow payment on any other day is refused", checkedEvents([{ date: "2026-10-01", label: "Paid $165 for tow", quote: TOW }], T5).length === 0 && checkedEvents([{ date: "2026-09-16", label: "Paid $165 for tow", quote: TOW }], T5).length === 0);
check("10. the same sentence's day comes first (\"the same day\", \"that afternoon\")", sameDayOf("I called them the same day.", "On March 3, 2026, the roof leaked and I called them the same day.") === "2026-03-03" && sameDayOf("He came back that afternoon.", "On June 2, 2026, he dropped off the parts. He came back that afternoon.") === "2026-06-02");
check("10. never past a paragraph break", sameDayOf("I paid him that day.", "On March 3, 2026, he finished.\nI paid him that day.") === null);
check("10. the nearest day written has no year: no day (never a guessed year)", sameDayOf("I paid him that day.", "On March 3, 2026, he started. He finished on March 9. I paid him that day.") === null);
check("10. the last day before the words, not an earlier one", sameDayOf("I paid that day.", "On March 3, 2026, he started, and on March 9, 2026, he finished. I paid that day.") === "2026-03-09");
// Since 1 Jan 2027 (site owner, items 5 and B3; reg7 R24, M-1): "the next day" is the day after, and the person's own act in a
// sentence that writes no day, straight after a dated sentence, is that sentence's day; the reading's event is kept on it, and
// added when the reading missed it. This replaces the check "no 'that day' words: no day", the rule the owner changed.
const M1 = (JSON.parse(readFileSync("scripts/verification/fixtures/saved-readings/M-1.json", "utf8")) as { story: string }).story;
const PAID_CARD = "I paid by credit card and wrote on the invoice that I paid under protest.";
check("10. M-1: \"I paid by credit card ...\" after \"That day they charged me\" is September 12, 2026", sameDayOf(PAID_CARD, M1) === "2026-09-12", String(sameDayOf(PAID_CARD, M1)));
check("10. M-1: \"I took photos.\" after \"On September 13, 2026, I unpacked ...\" is September 13, 2026", sameDayOf("I took photos.", M1) === "2026-09-13", String(sameDayOf("I took photos.", M1)));
const m1Added = withSameDayEvents([], M1);
check("10. M-1: both become events when the reading missed them, labelled by the sentence's own words", m1Added.some((e) => e.date === "2026-09-12" && e.label === "Paid by credit card" && e.quote === PAID_CARD) && m1Added.some((e) => e.date === "2026-09-13" && e.label === "Took photos"), JSON.stringify(m1Added));
check("10. M-1: a reading's event for the card payment on September 12 is kept", checkedEvents([{ date: "2026-09-12", label: "Paid by credit card under protest", quote: PAID_CARD }], M1).length === 1);
check("10. M-1: not a wish or a state (\"I want ...\", \"I am over 18 ...\")", sameDayOf("I want $1,959.99: $640.00 for the overcharge, $420.00 for the dresser and $899.99 for the TV.", M1) === null && sameDayOf("I am over 18 and have no lawyer.", M1) === null);
check("10. the person's own act straight after a dated sentence takes its day", sameDayOf("I paid him in cash.", "On March 3, 2026, he finished. I paid him in cash.") === "2026-03-03");
check("10. only straight after: a sentence between that writes no day gives none", sameDayOf("I paid him in cash.", "On March 3, 2026, he finished. It took a while. I paid him in cash.") === null);
check("10. never an act that did not happen or happened again and again", sameDayOf("I never heard back.", "On March 3, 2026, I emailed him. I never heard back.") === null && sameDayOf("I asked him many times.", "On March 3, 2026, he left. I asked him many times.") === null);
check("10. \"the next day\" is the day after the last day written before it", sameDayOf("I went back the next day.", "On March 3, 2026, it broke. I went back the next day.") === "2026-03-04" && sameDayOf("The following day I called.", "On December 31, 2026, it broke. The following day I called.") === "2027-01-01");
check("10. a sentence that sums up others is no act on a day (T4: \"I paid $8,400 in total.\" after the May 15 payment)", sameDayOf("I paid $8,400 in total.", (JSON.parse(readFileSync("scripts/verification/fixtures/saved-readings/T4.json", "utf8")) as { story: string }).story) === null);
check("10. \"the day after\" a named thing is not a day (\"the day after the move\")", sameDayOf("I called the day after the move.", "On March 3, 2026, I moved. I called the day after the move.") === null);

// 11. A date worked out, never written (the owner's live Chrome test of 29 Dec 2026, item 7): "November 2026: Requested
// payment period passed without payment", placed before November 2, from a story giving "within 15 days" and two November
// days. Exact or omitted: no day is computed (sent or received is not said), so it is left out.
{
  const M1 = "On November 2, 2026, I sent the company a demand letter by registered mail, tracking number RN 123 456 789 CA, asking them to pay within 15 days. It was signed for on November 4. They never replied and have paid nothing.";
  const quote = "asking them to pay within 15 days. It was signed for on November 4. They never replied and have paid nothing.";
  const kept = checkedEvents([
    { date: "2026-11", label: "Requested payment period passed without payment", quote },
    { date: "2026-11-02", label: "Sent demand letter by registered mail", quote: M1.split(". It was")[0] + "." },
    { date: "2026-11-04", label: "Demand letter signed for", quote: "It was signed for on November 4." },
  ], M1);
  check("11. M-1: the worked-out \"November 2026\" payment period event is left out", !kept.some((event) => /period passed/i.test(event.label)), JSON.stringify(kept));
  check("11. M-1: the November 2 and November 4 events the story writes stay, in order", kept.map((event) => event.date).join(",") === "2026-11-02,2026-11-04", JSON.stringify(kept));
  check("11. a time-ran-out label on a month is left out even when its quote names the month", dateWorkedOut("2026-11", "Payment period expired", "They never paid in November.", true));
  check("11. a month-only event whose quote writes a day of that month is left out", dateWorkedOut("2026-11", "Letter signed for", "It was signed for on November 4.", true));
  check("11. negative control: a time-ran-out label on a day its quote writes is kept (T1's September 30)", !dateWorkedOut("2026-09-30", "Deadline in the demand letter passed, not paid", "asking for $4,500 by September 30 and he never paid", true));
  check("11. negative control: a month-only event whose quote writes no day of that month is kept", !dateWorkedOut("2026-07", "Patio work started", "In July 2026 they started the patio.", true));
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll story event checks passed.");
