/**
 * THE COMMUNICATION LOG ON THE TIMELINE, IN THE DRAFTS AND THE CASE FILE (round of 15 Dec 2026, C4 part 3; site owner's
 * design, 15 Dec 2026: "What you have recorded", the Chronology, the Affidavit outline and the Case file read the events
 * list "+ Communication log entries").
 *
 * What it asserts, with no browser, model, database or network:
 *   1. communicationTimeline (src/lib/case-workspace/communicationLog.ts), the one way a log entry becomes a timeline entry:
 *      its day, its time in the court's words ("14:30:00" -> "2:30 p.m."), its headline and the person's words; an entry
 *      with no time has none. Every entry is listed (the unused `timelineWorthy` filter is gone).
 *   2. communicationWhen: a screen's words, the day with its weekday, and the time when there is one.
 *   3. The Chronology lists a log entry on its day in the court's words, with its time and no weekday (C2).
 *   4. The wiring, read from the source: the drafts page adds communicationTimeline to the timeline it hands the drafts;
 *      the Timeline's "What you have recorded" and the Case file's Communication log section fetch the log and show each entry by
 *      communicationWhen and its headline; the log's name is one constant (COMMUNICATION_LOG_NAME), never a copy.
 *   5. recordedSteps, the one order of events and log entries: by the day each happened, oldest first (owner fix list 22 Dec,
 *      item 12), undated last, ties
 *      in the order given (the events route returns rows newest SAVED first; #829 listed T1's September 21 entry below
 *      August 15). Both screens list through it.
 *   6. The attached document shows on the saved entry (G5): toEntry's one line, "Document: <its name>", on the
 *      Documents tab's log, the Timeline and the Case file; the route names the document from the person's own rows.
 *   7. One entry when a story event and a log entry are the same thing on the same day (E5, 18 Dec 2026): sameCommunication
 *      (the same day, way and direction, the event from the story), recordedSteps' "both" step, and the Timeline and the
 *      Chronology each listing it once, naming both.
 *
 * WHAT FAILURE THIS CATCHES: a log entry recorded and then missing from the Timeline, the Chronology, the Affidavit outline
 * or the Case file; a screen that words an entry's day or time its own way; the log's name copied into a screen; a log
 * entry listed out of date order among the events.
 */
import { readFileSync } from "node:fs";
import { buildCommunicationLog, communicationTimeline, communicationWhen, eventDayOf, recordedSteps, sameCommunication, toEntry, type CommunicationRow } from "../../src/lib/case-workspace/communicationLog";
import { chronologyDraft } from "../../src/lib/case-system/drafts/caseDrafts";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

const ROWS: CommunicationRow[] = [
  { id: "c1", occurredOn: "2026-12-02", occurredAtTime: "14:30:00", direction: "sent", otherParty: "Ms Tremblay", method: "email", summary: "I asked for the invoice again.", documentId: null },
  { id: "c2", occurredOn: "2026-11-20", occurredAtTime: null, direction: "received", otherParty: null, method: "phone", summary: "They said they would call back.", documentId: null },
];
const log = buildCommunicationLog(ROWS);
const timeline = communicationTimeline(log.entries);

// 1.
check("1. every entry is listed, in the log's order (a phone call with no document too)", timeline.length === 2 && timeline[0].date === "2026-11-20" && timeline[1].date === "2026-12-02", JSON.stringify(timeline.map((entry) => entry.date)));
check("1. an entry's time is in the court's words", timeline[1].time === "2:30 p.m.", String(timeline[1].time));
check("1. an entry with no time has none", timeline[0].time === null, String(timeline[0].time));
check("1. its headline and the person's own words", timeline[1].title === "Sent to Ms Tremblay by email" && timeline[1].detail === "I asked for the invoice again." && timeline[0].title === "Received by phone call", JSON.stringify(timeline));
check("1. the unused timelineWorthy filter is gone", !("timelineWorthy" in toEntry(ROWS[0])));

// 2.
check("2. a screen says the day with its weekday, and the time when there is one", communicationWhen(log.entries[1]) === "Wednesday, December 2, 2026 at 2:30 p.m." && communicationWhen(log.entries[0]) === "Friday, November 20, 2026", JSON.stringify([communicationWhen(log.entries[1]), communicationWhen(log.entries[0])]));

// 3.
const headings = chronologyDraft(timeline, new Date("2026-12-16T12:00:00Z")).sections.map((section) => section.heading);
check("3. the Chronology lists each entry on its day in the court's words, the time kept, no weekday", headings.some((heading) => heading.includes("December 2, 2026 at 2:30 p.m.")) && headings.some((heading) => heading.includes("November 20, 2026")) && !headings.some((heading) => /day,/.test(heading)), JSON.stringify(headings));

// 4.
const read = (path: string) => readFileSync(path, "utf8");
const drafts = read("app/cases/[id]/drafts/page.tsx");
const timelineTab = read("app/cases/_components/CaseTimeline.tsx");
const caseFile = read("app/cases/[id]/case-file/page.tsx");
const workspace = read("app/cases/_components/CaseWorkspace.tsx");
check("4. the drafts page hands the drafts the log through communicationTimeline", /view=communications/.test(drafts) && /entries\.push\(\.\.\.communicationTimeline\(/.test(drafts) && drafts.indexOf("communicationTimeline(") < drafts.indexOf("setTimeline(entries)"));
check("4. the Timeline's \"What you have recorded\" shows each entry by communicationWhen and its headline", /view=communications/.test(timelineTab) && /data-testid="recorded-communication"/.test(timelineTab) && /communicationWhen\(entry\)/.test(timelineTab) && /entry\.headline/.test(timelineTab) && /events\.length === 0 && communications\.length === 0/.test(timelineTab));
check("4. the Case file's \"Steps you recorded\" shows each entry the same way", /view=communications/.test(caseFile) && /communicationWhen\(step\.entry\)/.test(caseFile) && /step\.entry\.headline/.test(caseFile));
check("4. no screen words an entry's time its own way", ![drafts, timelineTab, caseFile].some((code) => /occurredAtTime/.test(code)));
check("4. the log's name is one constant", [timelineTab, workspace].every((code) => /COMMUNICATION_LOG_NAME/.test(code)) && ![timelineTab, workspace, caseFile, drafts].some((code) => /["'>]Communication log["'<]/.test(code)));

// 5.
type Ev = { id: string; occurred_at_normalized: string | null };
const EVENTS: Ev[] = [
  { id: "sept20", occurred_at_normalized: "2026-09-20" },
  { id: "aug15", occurred_at_normalized: "2026-08-15" },
  { id: "undated", occurred_at_normalized: null },
  { id: "dec01", occurred_at_normalized: "2026-12-01T00:00:00+00:00" },
];
const LOGGED = buildCommunicationLog([{ id: "sept21", occurredOn: "2026-09-21", occurredAtTime: null, direction: "received", otherParty: null, method: "phone", summary: "They got my letter.", documentId: null }]).entries;
const order = recordedSteps(EVENTS, eventDayOf, LOGGED).map((step) => (step.kind === "event" ? step.event.id : step.entry.id));
check("5. events and log entries in one list, oldest day first, undated last", JSON.stringify(order) === JSON.stringify(["aug15", "sept20", "sept21", "dec01", "undated"]), JSON.stringify(order));
check("5. an event's day is its normalized date or month", eventDayOf({ occurred_at_normalized: "2026-09" }) === "2026-09" && eventDayOf({ occurred_at_normalized: "September" }) === null);
// The Case file prints the log as its own section, in the log's own name (round of 18 Dec 2026, E7: "a Communication log
// section"): its events and its log entries each go through recordedSteps, so both keep the one order.
check("5. both screens list events and log entries through recordedSteps", /recordedSteps\(events( \?\? \[\])?, eventDayOf, communications[,)]/.test(timelineTab) && /recordedSteps\(events, eventDayOf, \[\]\)/.test(caseFile) && /recordedSteps\(\[\], eventDayOf, communications\)/.test(caseFile) && ![timelineTab, caseFile].some((code) => /communications\.map\(/.test(code)));

// 6. The attached document shows on the saved entry (round of 15 Dec 2026, G5: "the attached document shows on the saved
// entry"). One line, written once (toEntry), on every screen that shows an entry.
const ATTACHED = buildCommunicationLog([
  { id: "with", occurredOn: "2026-09-21", occurredAtTime: null, direction: "sent", otherParty: "TEST Jordan Pell", method: "email", summary: "I sent the invoice.", documentId: "d1", documentName: "Mechanic's invoice" },
  { id: "without", occurredOn: "2026-09-22", occurredAtTime: null, direction: "received", otherParty: null, method: "phone", summary: "They called.", documentId: null },
]).entries;
const withDocument = ATTACHED.find((entry) => entry.id === "with")!;
const withoutDocument = ATTACHED.find((entry) => entry.id === "without")!;
check("6. an entry with a document names it, and has no 'no document' note", withDocument.documentLine === "Document: Mechanic's invoice" && withDocument.noDocumentNote === null, JSON.stringify(withDocument));
check("6. an entry with none has the note and no document line", withoutDocument.documentLine === null && withoutDocument.noDocumentNote !== null);
check("6. every screen that shows an entry draws its document line", [/entry\.documentLine/.test(workspace), /entry\.documentLine/.test(timelineTab), /step\.entry\.documentLine/.test(caseFile)].every(Boolean));
const route = read("app/api/workspace/organisation/route.ts");
// By exhibit and its one name ("Exhibit 3: Emails with Grace"; round of 18 Dec 2026, D5), from the person's own rows only,
// the name the one among ALL the case's documents (shownDocuments, from evidenceRecordOf; BIG TEST 1, Part 2, item 2).
check("6. the route names each attached document from the person's own rows, by exhibit and its one name", /documentName: row\.document_id \? names\.get\(row\.document_id\)/.test(route) && /\.from\("workspace_documents"\)\s*\.select\("id,user_label,user_type,notes,exhibit_number,exhibit_suffix"\)\s*\.eq\("user_id", user\.id\)/.test(route) && /names\.set\(document\.id, documentName\(shownDocuments\.get\(document\.id\) \?\? document\)\)/.test(route) && /const shownDocuments = new Map\(evidenceRecordOf\(null, documents\.map\(evidenceDocumentOfRow\)/.test(route));

// 7. One entry when a story event and a log entry are the same thing on the same day, naming both (round of 18 Dec 2026, E5:
// "(T1 Sep 20), naming both sources"): the rule, the merged order, and the two screens that list them together.
const T1_LETTER = buildCommunicationLog([{ id: "letter", occurredOn: "2026-09-20", occurredAtTime: null, direction: "sent", otherParty: "TEST Jordan Pell", method: "letter", summary: "Demand letter.", documentId: null }]).entries[0];
const story = (label: string, day = "2026-09-20") => ({ day, label, fromStory: true });
check("7. a story event and a log entry of the same way, direction and day are the same thing", sameCommunication(story("Demand letter sent for $4,500"), T1_LETTER));
check("7. anything else is not: another day, another way, another direction, an event not from the story, \"something else\"",
  !sameCommunication(story("Demand letter sent for $4,500", "2026-09-21"), T1_LETTER)
  && !sameCommunication(story("Email sent asking for payment"), T1_LETTER)
  && !sameCommunication(story("Letter received from the seller"), T1_LETTER)
  && !sameCommunication({ day: "2026-09-20", label: "Demand letter sent", fromStory: false }, T1_LETTER)
  && !sameCommunication(story("Letter sent"), { ...T1_LETTER, method: "other" })
  && !sameCommunication(story("Transmission replaced for $4,350"), T1_LETTER));
type StoryEv = Ev & { title: string; narrative_basis: string | null };
const T1_EVENTS: StoryEv[] = [
  { id: "sept20", occurred_at_normalized: "2026-09-20", title: "Demand letter sent for $4,500", narrative_basis: "I sent him a demand letter on September 20" },
  { id: "sept09", occurred_at_normalized: "2026-09-09", title: "Transmission replaced for $4,350", narrative_basis: "replaced the transmission for $4,350 on September 9" },
];
const merged = recordedSteps(T1_EVENTS, eventDayOf, [T1_LETTER, ...LOGGED], (event) => ({ label: event.title, fromStory: Boolean(event.narrative_basis) }));
check("7. recordedSteps lists them once, as one step with both, in the event's place", JSON.stringify(merged.map((step) => `${step.kind}:${step.kind === "communication" ? step.entry.id : step.event.id}`)) === JSON.stringify(["event:sept09", "both:sept20", "communication:sept21"]) /* oldest first: fix list 22 Dec, item 12 */ && merged.some((step) => step.kind === "both" && step.entry.id === "letter"), JSON.stringify(merged.map((step) => step.kind)));
check("7. without the events' labels nothing is merged (the Case file's separate sections)", recordedSteps(T1_EVENTS, eventDayOf, [T1_LETTER]).every((step) => step.kind !== "both"));
check("7. the Timeline draws one entry naming both, and the Chronology one line naming the log", /data-testid="recorded-event-logged"/.test(timelineTab) && /\{COMMUNICATION_LOG_NAME\}: \{logged\.headline\}/.test(timelineTab) && /step\.kind === "event" \|\| step\.kind === "both"/.test(timelineTab)
  && /sameCommunication\(/.test(drafts) && /communicationTimeline\(logged\.filter\(\(entry\) => !joined\.has\(entry\)\)\)/.test(drafts) && /`\$\{COMMUNICATION_LOG_NAME\}: \$\{same\.headline\}`/.test(drafts));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll communication log checks passed.");
