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
 *   7. The wiring, read from the source: the reading asks for `events`; page 2 shows StoryEvents after "What we have" and
 *      saves only on a click through savedEventRequest; the set-aside list is a registered field; the words are by id.
 *
 * WHAT FAILURE THIS CATCHES: a story event on the Timeline taken on the model's word (a day the story never gives, a quote
 * the person never wrote), an event saved without the person's click or twice, a story sentence asked again on the
 * Timeline after its event was confirmed on page 2, and T1's September 5 missing from the Timeline and the Chronology
 * (the owner's Chrome test of 15 Dec 2026).
 */
import { readFileSync } from "node:fs";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { checkedEvents, eventAlreadySaved, eventDateShown, savedEventRequest } from "../../src/lib/case-system/caseFile/storyEvents";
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
check("3. a guest's reading gives no events", !recordOf(T1, T1_EVENTS, false).readEvents);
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
check("6. the Chronology keeps a court day held with its time beside an added event on that day", /recordDates\(ctx\)\.filter\(\(entry\) => entry\.time \|\| !listed\.some/.test(readFileSync("src/lib/case-system/drafts/recordDrafts.ts", "utf8")));
check("6. the drafts read the saved events oldest first (the route lists the newest first)", /\.order\("created_at", \{ ascending: false \}\)/.test(readFileSync("app/api/cases/events/route.ts", "utf8")) && /\(events\?\.events \?\? \[\]\) as Array<Record<string, unknown>>\)\]\.reverse\(\)/.test(readFileSync("app/cases/[id]/drafts/page.tsx", "utf8")));

// 7: the wiring.
const read = (path: string) => readFileSync(path, "utf8");
const prompt = read("src/lib/case-system/understanding/understandCase.ts");
check("7. the reading asks for dated events with their story words", /"events": \[\{"date": string, "label": string, "quote": string\}\]/.test(prompt) && /^events: /m.test(prompt));
const page = read("app/builder/page.tsx");
const together = read("app/builder/_flow/CaseTogether.tsx");
const surface = read("app/builder/_flow/StoryEvents.tsx");
check("7. page 2 shows \"What happened, in order\" after \"What we have\", given the court", /<WhatWeHave courtPath=\{courtPath\} \/>/.test(page) && !/<StoryEvents/.test(page) && /<\/section>\s*\{\/\*[^]*?\*\/\}\s*\{courtPath && record\?\.readEvents\?\.length \? <StoryEvents courtPath=\{courtPath\} quotes=\{record\.readEvents\.map\(\(event\) => notes\.quote\(event\.quote\)\)\} \/> : null\}/.test(together));
// 8: each story sentence quoted once on page 2 (rules (f) and (p); the first live run of C4 quoted T1's first sentence on
// its "When it happened" line and again on its event, and "On September 5 ..." on two events read from it).
const notes = storyNotesForPage();
notes.pending({ quote: keptT1[0].quote });
const quoted = keptT1.map((event) => notes.quote(event.quote));
const towed = notes.quote(T1_EVENTS[1].quote);
check("8. an event's sentence already quoted above is not quoted again", quoted[0] === "", JSON.stringify(quoted[0]));
check("8. a sentence not yet quoted is quoted once: a second event from it is not", quoted[1] !== "" && towed === "", JSON.stringify([quoted[1], towed]));
check("8. the event list quotes only what the notes give it", /quotes\[events\.indexOf\(event\)\] \?/.test(surface) && !/event\.quote\}/.test(surface));
check("7. events are saved only through savedEventRequest, on a click", /savedEventRequest\(caseId, event\)/.test(surface) && !/useEffect\([^)]*add\(/.test(surface) && /onClick=\{\(\) => void add\(/.test(surface));
check("7. its words are by id (flowCopy STORY_EVENTS_COPY), with the owner's heading", /STORY_EVENTS_COPY\.heading/.test(surface) && read("src/lib/case-system/copy/flowCopy.ts").includes('heading: "What happened, in order"'));
check("7. the set-aside list is a registered field", read("src/lib/case-system/caseFile/fieldFacts.ts").includes('none("builder", "storyEventsSetAside"'));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll story event checks passed.");
