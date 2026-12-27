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
 *   4. The wiring, read from the source: the drafts page hands each contact event to communicationTimeline; the Timeline
 *      shows a contact event by its log headline; the Case file's Communication log section shows each entry by
 *      communicationWhen and its headline; no screen words a time its own way; the log's name is one constant.
 *   5. Oldest first (BIG TEST 1, item 4): eventsOldestFirst (by day, then time, then the order saved; undated last), given
 *      by the events route to every screen; the log oldest first with an undated entry last; no screen re-sorts.
 *   6. The attached document shows on the saved entry (G5): toEntry's one line, "Document: <its name>", on the
 *      Documents tab's log, the Timeline and the Case file; the route names the document from the person's own rows.
 *   7. One record of events (BIG TEST 1, item 4): an unanswered call reads "Phoned Derek Holloway (613-555-0188). No
 *      answer."; several methods are named together; contactRowOf makes a log row only of a contact; parseContact keeps
 *      the person's words and refuses what the table refuses; a contact's title is its log line; a court step is never a
 *      contact; the Timeline, the drafts and the Case file list each event once; the log's own form and route are gone
 *      and the log reads the case's events; the seven methods match the table.
 *   8. Change (a correction, supersedesEventId) and Remove (PATCH: retracted_at and its reason only, on a live event).
 *   9. "When, in your words" shown with the event when the person's words add to the picked day.
 *
 * WHAT FAILURE THIS CATCHES: a contact recorded and then missing from the Timeline, the Chronology, the Affidavit outline
 * or the Case file, or listed twice; a screen that words an entry's day or time its own way; the log's name copied into a
 * screen; a list newest first or out of date order; an unanswered call worded as "Sent to ... by phone call"; a second
 * store or form for the log coming back.
 */
import { existsSync, readFileSync } from "node:fs";
import { COMMUNICATION_METHODS, CONTACT_WORDS, buildCommunicationLog, communicationTimeline, communicationWhen, contactRowOf, firstPersonLine, parseContact, toEntry, type CommunicationRow } from "../../src/lib/case-workspace/communicationLog";
import { CONTACT_METHODS, eventsOldestFirst, whenInYourWords, type CaseEventRow } from "../../src/lib/case-system/events/caseEventAdapter";
import { parseEventRequest, parseRemoval } from "../../src/lib/case-system/events/caseEventRequest";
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
check("4. the drafts page hands the drafts each contact event through communicationTimeline", /view=communications/.test(drafts) && /entries\.push\(\.\.\.communicationTimeline\(\[/.test(drafts) && drafts.indexOf("communicationTimeline(") < drafts.indexOf("setTimeline(entries)"));
check("4. the Timeline shows a contact event by its log headline", /view=communications/.test(timelineTab) && /logged\?\.headline \?\? event\.title/.test(timelineTab));
check("4. the Case file's Communication log section shows each entry by communicationWhen and its headline", /view=communications/.test(caseFile) && /communicationWhen\(entry\)/.test(caseFile) && /entry\.headline/.test(caseFile));
check("4. no screen words a time its own way (communicationTime is the one owner)", ![drafts, timelineTab, caseFile, workspace].some((code) => /formatTimeForCourt/.test(code)));
check("4. the log's name is one constant", [timelineTab, workspace].every((code) => /COMMUNICATION_LOG_NAME/.test(code)) && ![timelineTab, workspace, caseFile, drafts].some((code) => /["'>]Communication log["'<]/.test(code)));

// 5. Oldest first (site owner, BIG TEST 1, item 4: "Every list on every page is oldest first").
type Ev = { id: string; occurred_at_normalized: string | null; created_at: string; occurred_at_time?: string | null };
const EVENTS: Ev[] = [
  { id: "sept20", occurred_at_normalized: "2026-09-20", created_at: "2026-12-01T10:00:00Z" },
  { id: "aug15", occurred_at_normalized: "2026-08-15", created_at: "2026-12-01T10:00:01Z" },
  { id: "undated", occurred_at_normalized: null, created_at: "2026-12-01T09:00:00Z" },
  { id: "sept20-later-saved", occurred_at_normalized: "2026-09-20", created_at: "2026-12-01T10:00:02Z" },
  { id: "sept20-morning", occurred_at_normalized: "2026-09-20", created_at: "2026-12-02T10:00:00Z", occurred_at_time: "09:15" },
];
const order = eventsOldestFirst(EVENTS).map((event) => event.id);
check("5. events oldest day first, a timed one first in its day, ties in the order saved, undated last", JSON.stringify(order) === JSON.stringify(["aug15", "sept20-morning", "sept20", "sept20-later-saved", "undated"]), JSON.stringify(order));
const eventsRoute = read("app/api/cases/events/route.ts");
check("5. the events route gives every screen that order", /events: eventsOldestFirst\(liveCaseEvents\(rows\)\)/.test(eventsRoute));
const UNDATED = buildCommunicationLog([...ROWS, { id: "c3", occurredOn: null, occurredAtTime: null, direction: "sent", otherParty: null, method: "letter", summary: "No day given.", documentId: null }]).entries;
check("5. the log is oldest first too, an entry with no day last, said as \"No date recorded\"", UNDATED.map((entry) => entry.id).join(",") === "c2,c1,c3" && UNDATED[2].displayDate === "No date recorded", UNDATED.map((entry) => entry.id).join(","));
check("5. no screen re-sorts the events or reverses them", ![timelineTab, caseFile, drafts].some((code) => /\.reverse\(\)|recordedSteps\(/.test(code)));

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
check("6. every screen that shows an entry draws its document line", [/entry\.documentLine/.test(workspace), /logged\?\.documentLine/.test(timelineTab), /entry\.documentLine/.test(caseFile)].every(Boolean));
const route = read("app/api/workspace/organisation/route.ts");
// By exhibit and its one name ("Exhibit 3: Emails with Grace"; round of 18 Dec 2026, D5), from the person's own rows only,
// the name the one among ALL the case's documents (shownDocuments, from evidenceRecordOf; BIG TEST 1, Part 2, item 2).
check("6. the route names each attached document from the person's own rows, by exhibit and its one name", /contactRowOf\(event, event\.related_document_id \? names\.get\(event\.related_document_id\)/.test(route) && /\.from\("workspace_documents"\)\s*\.select\("id,user_label,user_type,notes,exhibit_number,exhibit_suffix"\)\s*\.eq\("user_id", user\.id\)/.test(route) && /names\.set\(document\.id, documentName\(shownDocuments\.get\(document\.id\) \?\? document\)\)/.test(route) && /const shownDocuments = new Map\(evidenceRecordOf\(null, documents\.map\(evidenceDocumentOfRow\)/.test(route));

// 7. ONE RECORD OF EVENTS (site owner, BIG TEST 1, item 4): a contact with the other side is an event; the log is the events
// where contact_direction is set; Chronology and Affidavit list each event once.
const event = (over: Partial<CaseEventRow>): CaseEventRow => ({ id: "e1", case_id: "k", event_type: "other-user-described", court_path: "small-claims", title: "t", description: "They did not pick up.", occurred_at_raw: "March 3, 2026", occurred_at_normalized: "2026-03-03", date_certainty: "exact", scheduled_for_raw: null, scheduled_for_normalized: null, scheduled_for_certainty: "unknown", source: "user-stated", narrative_basis: null, related_document_id: null, supersedes_event_id: null, retracted_at: null, created_at: "2026-03-03T12:00:00Z", ...over });
const call = contactRowOf(event({ contact_direction: "sent", contact_person: "Derek Holloway", contact_methods: ["phone"], contact_details: "613-555-0188", contact_answered: false }));
check("7. an unanswered call reads in the owner's words", call !== null && toEntry(call).headline === "Phoned Derek Holloway (613-555-0188). No answer.", call ? toEntry(call).headline : "null");
check("7. an answered call still reads as a call", toEntry(contactRowOf(event({ contact_direction: "sent", contact_person: "Derek Holloway", contact_methods: ["phone"] }))!).headline === "Sent to Derek Holloway by phone call");
check("7. several methods are named together", toEntry(contactRowOf(event({ contact_direction: "sent", contact_person: "Stoneline", contact_methods: ["letter", "registered-mail"] }))!).headline === "Sent to Stoneline by letter and registered mail");
check("7. an event that is not a contact is not a log row", contactRowOf(event({})) === null && contactRowOf(event({ contact_direction: "sent", contact_methods: [] })) === null);
check("7. the affidavit outline says an unanswered call in the first person", firstPersonLine({ direction: "sent", method: "phone", otherParty: "Derek Holloway", summary: "", answered: false, details: "613-555-0188" }) === "I phoned Derek Holloway (613-555-0188). No answer.");
const parsed = parseContact({ direction: "sent", person: " Derek Holloway ", methods: ["phone"], details: "613-555-0188", noAnswer: true });
check("7. the contact check keeps the person's words and the unanswered call", parsed.ok && parsed.contact?.person === "Derek Holloway" && parsed.contact.answered === false && parsed.contact.methods.join() === "phone");
check("7. \"Nobody answered\" counts only with a phone call", (() => { const letter = parseContact({ direction: "sent", methods: ["letter"], noAnswer: true }); return letter.ok && letter.contact?.answered === null; })());
check("7. the contact check refuses no method, a repeated method, a method not in the list and a direction not in the list",
  [{ direction: "sent", methods: [] }, { direction: "sent", methods: ["email", "email"] }, { direction: "sent", methods: ["fax"] }, { direction: "forwarded", methods: ["email"] }].every((input) => !parseContact(input).ok));
check("7. no contact at all is not a contact", (() => { const none = parseContact(undefined); return none.ok && none.contact === null; })());
const base = { caseId: "00000000-0000-4000-8000-000000000001", eventType: "other-user-described", source: "user-stated" };
const withContact = parseEventRequest({ ...base, contact: { direction: "received", person: "Grace", methods: ["email"] } });
check("7. a contact with no title is titled by its log line", withContact?.title === "Received from Grace by email" && withContact.contact?.direction === "received", JSON.stringify(withContact?.title));
check("7. a court step cannot be a contact", parseEventRequest({ ...base, eventType: "claim-served", title: "Served", contact: { direction: "sent", methods: ["email"] } }) === null);
check("7. a time is HH:MM or nothing", parseEventRequest({ ...base, title: "x", occurredAtTime: "2pm" }) === null && parseEventRequest({ ...base, title: "x", occurredAtTime: "14:30" })?.occurredAtTime === "14:30");
check("7. the Timeline lists each event once, contacts included (no second list of log entries)", !/recorded-communication/.test(timelineTab) && /events\.map\(\(event\) =>/.test(timelineTab));
check("7. the Chronology and Affidavit list each event once (no matching of two stores)", !/sameCommunication|joined/.test(drafts) && /loggedById\.get\(event\.id\)/.test(drafts));
check("7. the Case file lists a contact once, in its Communication log section", /events\.filter\(\(event\) => !event\.contact_direction\)/.test(caseFile));
check("7. the log's own form and route are gone; the log points to the one form", !existsSync("app/api/workspace/communications/route.ts") && !/workspace\/communications|communication-form/.test(workspace) && /CONTACT_WORDS\.addOnTimeline/.test(workspace));
check("7. the log reads the case's events, not its old table", /getAuthenticatedOwnedCaseEvents\(req, user, caseId\)\)\.filter\(\(event\) => event\.contact_direction\)/.test(route) && !/\.from\("workspace_communications"\)/.test(route));
check("7. the one form has the contact section in the owner's words", /CONTACT_WORDS\.section/.test(timelineTab) && CONTACT_WORDS.section === "This was a contact with the other side" && /COMMUNICATION_METHODS\.map/.test(timelineTab));
check("7. the methods are the owner's seven, registered mail included, and match the table", COMMUNICATION_METHODS.map((method) => method.id).join() === CONTACT_METHODS.join() && COMMUNICATION_METHODS.map((method) => method.label).join(", ") === "Email, Text message, Phone call, Letter, Registered mail, In person, Something else");

// 8. Change and Remove on each entry (BIG TEST 1, item 4).
check("8. each entry has Change and Remove", /data-testid="recorded-event-change"/.test(timelineTab) && /data-testid="recorded-event-remove"/.test(timelineTab));
check("8. Change is a correction (supersedesEventId), Remove a withdrawal through PATCH", /supersedesEventId: changing/.test(timelineTab) && /method: "PATCH"/.test(timelineTab) && /action: "remove"/.test(timelineTab));
check("8. the route's Remove sets only retracted_at and its reason, on a live event of this case", /\.update\(\{ retracted_at: new Date\(\)\.toISOString\(\), retraction_reason: REMOVED_BY_PERSON \}\)/.test(eventsRoute) && /liveCaseEvents\(\(rows \|\| \[\]\) as unknown as CaseEventRow\[\]\)\.some\(\(row\) => row\.id === removal\.eventId\)/.test(eventsRoute));
check("8. a removal names the case and the event and nothing else", parseRemoval({ caseId: base.caseId, eventId: base.caseId, action: "remove" }) !== null && parseRemoval({ caseId: base.caseId, eventId: base.caseId, action: "remove", title: "x" }) === null && parseRemoval({ caseId: base.caseId, eventId: "nope", action: "remove" }) === null);

// 9. "When, in your words" is shown with the event when given (BIG TEST 1, item 4).
check("9. the person's own words are shown when they add to the picked day", whenInYourWords(event({ occurred_at_raw: "the week after Easter" })) === "the week after Easter");
check("9. words that only write the picked day again are not repeated", whenInYourWords(event({ occurred_at_raw: "March 3, 2026" })) === null);
check("9. a story event says its story's words on its own line instead", whenInYourWords(event({ source: "confirmed-from-narrative", narrative_basis: "on Easter", occurred_at_raw: "the week after Easter" })) === null);
check("9. the Timeline and the Case file show them under the form's own label", /WHEN_IN_YOUR_WORDS_LABEL\}: \{words\}/.test(timelineTab) && /WHEN_IN_YOUR_WORDS_LABEL\}: \{whenInYourWords\(event\)\}/.test(caseFile));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll communication log checks passed.");
