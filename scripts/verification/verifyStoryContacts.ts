/**
 * A STORY EVENT THAT IS A CONTACT WITH THE OTHER SIDE IS PRE-TICKED ON PAGE 2 AND SAVED AS A COMMUNICATION LOG ENTRY
 * (site owner, 27 Dec 2026, late night, story contacts, option A: "code pre-tick on plain wording, visible and untickable;
 * ticked events saved as log entries on 'Yes, this is right'; no AI change").
 *
 * What it asserts, with no browser, model, database or network:
 *   1. The saved stories' contacts (scripts/verification/savedReadings): each contact the story's own words state plainly
 *      is found by caseFile/storyContacts.ts storyContactOf with its direction and how it happened (L-1's three texts on
 *      October 2, 8 and 15; T4's email received on August 10 and the unanswered call on September 21; T5's demand by email
 *      and registered mail; ...). The other side's reply is received (site owner, 28 Dec 2026, decision (b)), by the method of
 *      the message it answers when its sentence names none: L-1's October 8 reply by text message, S1's June 3 by email.
 *   2. Never a contact, on every saved event: a court step (a claim, defence, conference, service), a delivery, a day
 *      something was due or asked for, money sent. Each saved event that is a contact names a method (the log needs one).
 *   3. Written sentences, both ways: a reply with no message before it to answer, a reply said not to have come, the
 *      person's own reply, someone else's report, "by September 18",
 *      "I sent them $4,000 by e-transfer", a letter delivered: none is a contact; "Daniel emailed me", "I phoned him ...
 *      with no answer", "I wrote to the landlord by email": each is, the right way round.
 *   4. The save: contactRequestOf gives the events route the shape it takes; parseEventRequest of a saved story event with
 *      it keeps the direction, the methods and "no answer"; without a contact the event saves as before. contactSaveOf adds
 *      what the contact was about (the event's own label) as its description, which the log and the Timeline show under
 *      the headline (item I of the owner's Chrome test of M-1, 28 Dec 2026).
 *   5. The wiring, read from the source: page 2's StoryEvents.tsx takes the contact only from storyContactOf (through
 *      contactOfEventAsLeft), sends the one saved body storyEventSaveBody, which the saved-readings model also builds
 *      (savedCase.ts; memory fix 3 of 29 Dec 2026: it built savedEventRequest alone and missed 50 contacts), shows the
 *      tick only on an event not yet saved, pre-ticked unless the person unticked it, keeps the unticked ones in
 *      builder.storyEventsNotContact (registered in fieldFacts.ts), and sends contactSaveOf with the event; the tick's
 *      words use the log's one name and its one headline; storyContacts.ts calls no model and fetches nothing.
 *
 * WHAT FAILURE THIS CATCHES: a contact the story states missing from the Communication log after "Yes, this is right"; a
 * court step, a delivery, a due day or a payment logged as a contact; a reply with no method ticked; the other side's reply missing from the log (L-1, 28 Dec); "no answer" lost on
 * the way to the route (it travels as noAnswer); an untick that does not hold; a second reader of contacts, or the AI
 * deciding them.
 */
import { readFileSync } from "node:fs";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { contactRequestOf, contactSaveOf, storyContactOf, storyEventSaveBody, trackingNumberIn } from "../../src/lib/case-system/caseFile/storyContacts";
import { savedEventRequest } from "../../src/lib/case-system/caseFile/storyEvents";
import { parseEventRequest } from "../../src/lib/case-system/events/caseEventRequest";
import { communicationTimeline, contactHeadline, contactRowOf, toEntry, trackingLineOf } from "../../src/lib/case-workspace/communicationLog";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

type Ev = { date: string; label: string; quote: string };
const events: Array<{ story: string; event: Ev }> = [];
for (const story of savedStories()) {
  const reading = story.readings[0];
  if (!reading) continue;
  for (const event of buildSavedCase(story, reading).shown.readEvents ?? []) events.push({ story: story.id, event });
}
const contactOn = (story: string, date: string) => {
  const found = events.filter((each) => each.story === story && each.event.date === date);
  return found.map((each) => storyContactOf(each.event, eventsOf(story))).find(Boolean) ?? null;
};
/** The story's events, for the message a reply answers (storyContacts.ts replyContactOf). */
const eventsOf = (story: string) => events.filter((each) => each.story === story).map((each) => each.event);
/** The contact of the story's event with this label word on this day, read with the story's other events. */
const contactOfLabel = (story: string, date: string, label: RegExp) => {
  const event = events.find((each) => each.story === story && each.event.date === date && label.test(each.event.label))?.event;
  return event ? storyContactOf(event, eventsOf(story).filter((each) => each !== event)) : undefined;
};

// 1. What each story's own words say plainly (the story texts in docs/acceptance/small-claims-journeys.md).
const STATED: Array<[string, string, string]> = [
  ["L-1", "2026-10-02", "Sent by text message"],
  ["L-1", "2026-10-08", "Sent by text message"],
  ["L-1", "2026-10-15", "Sent by text message"],
  ["T4", "2026-08-10", "Received by email"],
  ["T4", "2026-09-01", "Sent by registered mail"],
  ["T4", "2026-09-21", "Phoned. No answer."],
  ["T5", "2026-10-20", "Sent by email and registered mail"],
  ["T5", "2026-10-26", "Received by email"],
  ["T3", "2026-07-02", "Sent by registered mail"],
  ["S1", "2026-06-01", "Sent by email"],
  ["S2", "2026-06-10", "Received by email"],
  ["S4", "2026-08-01", "Received by email"],
];
check("1. the saved stories carry dated events to read", events.length > 40, String(events.length));
// The other side's reply (site owner, 28 Dec 2026, decision (b)): received, by the method of the message it answers.
const REPLIES: Array<[string, string, RegExp, string]> = [
  ["L-1", "2026-10-08", /repl/i, "Received by text message"],
  ["S1", "2026-06-03", /repl/i, "Received by email"],
];
for (const [story, date, label, headline] of REPLIES) {
  const contact = contactOfLabel(story, date, label);
  check(`1. ${story} ${date}, the other side's reply: ${headline}`, Boolean(contact) && contactHeadline(contact!) === headline, contact ? contactHeadline(contact) : String(contact));
}
// L-1's own text that day stays the person's.
check("1. L-1 2026-10-08, the person's text that day: Sent by text message", contactHeadline(contactOfLabel("L-1", "2026-10-08", /^(?!.*repl)/i) ?? ({} as never)) === "Sent by text message");
for (const [story, date, headline] of STATED) {
  const contact = contactOn(story, date);
  check(`1. ${story} ${date}: ${headline}`, Boolean(contact) && contactHeadline(contact!) === headline, contact ? contactHeadline(contact) : "not found");
}

// 2. Never a contact, on every saved event; a contact always names how.
const NEVER = /\bplaintiff'?s claim\b|\bdefen[cs]e\b|\bconference\b|\bserved\b|\bdeliver(?:ed|y)\b|\bdue\b|\bdeadline\b|\bpaid\b|\bpayment\b|\be-?transfer\b/i;
const wrongly = events.filter(({ story, event }) => NEVER.test(event.label) && storyContactOf(event, eventsOf(story).filter((each) => each !== event)));
check("2. no court step, delivery, due day or payment is a contact", !wrongly.length, wrongly.map((each) => `${each.story} ${each.event.date} ${each.event.label}`).join("; "));
const noMethod = events.filter(({ story, event }) => { const contact = storyContactOf(event, eventsOf(story).filter((each) => each !== event)); return contact && !contact.methods.length; });
check("2. every contact names how it happened", !noMethod.length, noMethod.map((each) => `${each.story} ${each.event.date}`).join("; "));

// 3. Written sentences.
const one = (date: string, label: string, quote: string) => storyContactOf({ date, label, quote });
const NOT: Array<[string, string, string]> = [
  ["2026-10-08", "He replied", "I texted him on October 2. He replied once, on October 8, saying he was busy."],
  ["2026-07-03", "Arborist's report", "On July 3, 2026, the arborist inspected the fence and wrote that the posts had rotted."],
  ["2026-09-18", "Payment asked for", "I emailed them asking them to pay by September 18, 2026."],
  ["2026-08-04", "Money sent", "On August 4, 2026, I sent them $4,000 by e-transfer."],
  ["2026-07-06", "Letter delivered", "I sent the letter by registered mail and it was delivered on July 6, 2026."],
  ["2026-11-02", "Claim served", "I served the plaintiff's claim on him by email on November 2, 2026."],
];
for (const [date, label, quote] of NOT) check(`3. not a contact: "${quote}"`, one(date, label, quote) === null, JSON.stringify(one(date, label, quote)));
// A reply, with the message before it as another event: received by its method; said not to have come, or the person's
// own, it is not this rule's.
const texted = { date: "2026-10-02", label: "Texted him", quote: "I texted him on October 2, 2026." };
const replyTo = (date: string, label: string, quote: string) => storyContactOf({ date, label, quote }, [texted]);
const replied = replyTo("2026-10-03", "He replied", "He replied on October 3, 2026, saying he was busy.");
check("3. a reply after a text: Received by text message", Boolean(replied) && contactHeadline(replied!) === "Received by text message", JSON.stringify(replied));
const byEmail = replyTo("2026-10-03", "He replied", "He replied by email on October 3, 2026.");
check("3. a reply that says how it came keeps its own method: Received by email", Boolean(byEmail) && contactHeadline(byEmail!) === "Received by email", JSON.stringify(byEmail));
check("3. not a contact: a reply said never to have come", replyTo("2026-10-03", "No reply", "He never replied on October 3, 2026.") === null);
check("3. not a contact: the person's own reply", replyTo("2026-10-03", "I replied", "I replied on October 3, 2026.") === null);
check("3. not a contact: a reply before any message the person sent", storyContactOf({ date: "2026-10-01", label: "He replied", quote: "He replied on October 1, 2026." }, [texted]) === null);
const IS: Array<[string, string, string, string]> = [
  ["2026-08-10", "Email refusing", "On August 10, 2026, Daniel emailed me saying he would not fix it.", "Received by email"],
  ["2026-09-21", "Phoned", "I phoned him on September 21, 2026 with no answer.", "Phoned. No answer."],
  ["2026-05-03", "Wrote to landlord", "On May 3, 2026, I wrote to the landlord by email asking for the deposit.", "Sent by email"],
];
for (const [date, label, quote, headline] of IS) {
  const contact = one(date, label, quote);
  check(`3. a contact: "${quote}"`, Boolean(contact) && contactHeadline(contact!) === headline, contact ? contactHeadline(contact) : "null");
}

// 4. The save.
const t4Call = events.find((each) => each.story === "T4" && each.event.date === "2026-09-21")?.event;
const t4Contact = t4Call ? storyContactOf(t4Call) : null;
const parsed = t4Call && t4Contact ? parseEventRequest({ ...savedEventRequest("case-1", t4Call), contact: contactRequestOf(t4Contact) }) : null;
check("4. the route keeps a story contact's direction, methods and no answer", Boolean(parsed?.contact) && parsed!.contact!.direction === "sent" && parsed!.contact!.methods.join() === "phone" && parsed!.contact!.answered === false, JSON.stringify(parsed?.contact));
const l1Text = events.find((each) => each.story === "L-1" && each.event.date === "2026-10-08")?.event;
const l1Contact = l1Text ? storyContactOf(l1Text) : null;
const parsedText = l1Text && l1Contact ? parseEventRequest({ ...savedEventRequest("case-1", l1Text), contact: contactRequestOf(l1Contact) }) : null;
check("4. a sent text keeps its title and has no answer mark", Boolean(parsedText?.contact) && parsedText!.contact!.methods.join() === "text-message" && parsedText!.contact!.answered === null && parsedText!.title === l1Text!.label, JSON.stringify(parsedText?.contact));
const plain = l1Text ? parseEventRequest(savedEventRequest("case-1", l1Text)) : null;
check("4. without a contact the event saves as before", Boolean(plain) && plain!.contact === null);
// Contacts keep what was said (the owner's Chrome test of M-1, 28 Dec 2026, item I): the event's own summary is saved as the
// contact's description, and the log, the Timeline and the Case file show it under the headline, not only "Sent by ...".
const saved = l1Text && l1Contact ? parseEventRequest({ ...savedEventRequest("case-1", l1Text), ...contactSaveOf(l1Text, l1Contact) }) : null;
check("4. a story contact is saved with what it was about (the event's own label)", Boolean(saved?.contact) && saved!.description === l1Text!.label, JSON.stringify(saved?.description));
const row = saved ? contactRowOf({ id: "e1", occurred_at_normalized: "2026-10-08", contact_direction: saved.contact!.direction, contact_methods: saved.contact!.methods, description: saved.description, related_document_id: null } as never) : null;
const line = row ? communicationTimeline([toEntry(row)])[0] : null;
check("4. the log and Timeline show it under the headline", Boolean(line) && line!.detail === l1Text!.label && /^Sent/.test(line!.title), JSON.stringify(line));
check("4. an event with no label of its own adds no empty summary", !("description" in contactSaveOf({ label: "  " }, l1Contact ?? { direction: "sent", person: null, methods: ["email"], details: null, trackingNumber: null, answered: null })));

// 5. The wiring.
const page = readFileSync("app/builder/_flow/StoryEvents.tsx", "utf8");
const reader = readFileSync("src/lib/case-system/caseFile/storyContacts.ts", "utf8");
const facts = readFileSync("src/lib/case-system/caseFile/fieldFacts.ts", "utf8");
const copy = readFileSync("src/lib/case-system/copy/flowCopy.ts", "utf8");
check("5. page 2 reads contacts only from storyContactOf", page.includes('from "../../../src/lib/case-system/caseFile/storyContacts"') && page.includes("contactOfEventAsLeft(event, asLeftNow())") && /export function contactOfEventAsLeft[^]*?return storyContactOf\(/.test(reader) && !/\b(?:texted|emailed|phoned)\b.*\/[gi]*\.test/.test(page));
check("5. the tick shows only on an event not yet saved", /const contact = confirmed \? null : state\.contactOf\(event\)/.test(page));
check("5. pre-ticked unless the person unticked it, kept in builder.storyEventsNotContact", page.includes('const NOT_CONTACT = "storyEventsNotContact"') && /contactTicked = \(event: EventAsLeft\) => Boolean\(contactAsRead\(event\)\) && !unticked\(\)\.includes\(event\.key\)/.test(page) && page.includes("checked={state.contactTicked(event)}"));
check("5. builder.storyEventsNotContact is registered", facts.includes('none("builder", "storyEventsNotContact"'));
check("5. the event is saved with its contact and what it was about (contactSaveOf) when ticked: one body, page 2's and the saved-readings model's", page.includes("JSON.stringify(storyEventSaveBody(caseId, event, asLeftNow(), unticked()))") && /export function storyEventSaveBody[^]*?unticked\.includes\(event\.key\) \? null : contactOfEventAsLeft\(event, all\)[^]*?savedEventRequest\(caseId, event\)[^]*?contactSaveOf\(event, contact\)/.test(reader) && readFileSync("scripts/verification/savedReadings/savedCase.ts", "utf8").includes("storyEventSaveBody(ID, event, asLeft, unticked)") && !/savedEventRequest\(/.test(page));
{
  // The body itself: a ticked contact goes with the event; unticked, the event alone (as savedEventRequest gives it).
  const sent = { key: "2026-08-10|Email refusing to fix", date: "2026-08-10", label: "Email refusing to fix", quote: "On August 10, 2026, Daniel emailed me saying he would not fix it." };
  const ticked = storyEventSaveBody("c1", sent, [sent], []);
  const off = storyEventSaveBody("c1", sent, [sent], [sent.key]);
  check("5. the saved body: a ticked contact goes with its event, received by email; unticked, the event alone", (ticked.contact as { direction?: string; methods?: string[] } | undefined)?.direction === "received" && ((ticked.contact as { methods?: string[] }).methods ?? []).includes("email") && JSON.stringify(off) === JSON.stringify(savedEventRequest("c1", sent)), JSON.stringify({ ticked, off }));
}
check("5. the tick's words use the log's one name and headline", page.includes("STORY_EVENTS_COPY.contact(contactHeadline(contact), COMMUNICATION_LOG_NAME)") && /contact: \(headline: string, logName: string\) =>/.test(copy));
check("5. the reader calls no model and fetches nothing", !/openai|fetch\(|aiModels|from "react"/i.test(reader));

// 6. The tracking number the story writes goes into the contact (the owner's live Chrome test of 29 Dec 2026, item 5: "RN
// 123 456 789 CA" was not in the Communication log).
{
  const LETTER = "On November 2, 2026, I sent the company a demand letter by registered mail, tracking number RN 123 456 789 CA, asking them to pay within 15 days.";
  const letter = { date: "2026-11-02", label: "Sent demand letter by registered mail", quote: LETTER };
  const read = storyContactOf(letter);
  check("6. M-1 29 Dec: the registered letter's tracking number is read as written", read?.direction === "sent" && read.methods.includes("registered-mail") && read.trackingNumber === "RN 123 456 789 CA", JSON.stringify(read));
  const asLeft = { key: `${letter.date}|${letter.label}`, ...letter };
  const body = storyEventSaveBody("c1", asLeft, [asLeft], []);
  check("6. the saved body carries it, so the Communication log shows it", (body.contact as { trackingNumber?: string } | undefined)?.trackingNumber === "RN 123 456 789 CA", JSON.stringify(body));
  check("6. written together or as digits, it is read too", trackingNumberIn("by registered mail, tracking no. RN123456789CA.") === "RN123456789CA" && trackingNumberIn("tracking # 1234 5678 9012 3456") === "1234 5678 9012 3456");
  check("6. negative control: a number with no \"tracking\" word, or a phone number, is never read", trackingNumberIn("I sent a letter by registered mail, RN 123 456 789 CA.") === null && trackingNumberIn("tracking number: call 613-555-0151") === null);
  const phoned = storyContactOf({ date: "2026-11-02", label: "Letter by registered mail from them", quote: "On November 2, 2026, they sent me a letter by registered mail, tracking number RN 123 456 789 CA." });
  check("6. a letter received carries no tracking number (only the person's own sent letter is theirs to log)", !phoned?.trackingNumber, JSON.stringify(phoned));
  // R81 (Lane B's regression of 30 Dec 2026, M-1): the Case file's own Communication log row drew no number. Every log draws
  // the one line (trackingLineOf); no log writes its own.
  check("6b. R81: the tracking line reads \"Tracking number: RN 123 456 789 CA\", and none for no number", trackingLineOf("RN 123 456 789 CA") === "Tracking number: RN 123 456 789 CA" && trackingLineOf(null) === null && trackingLineOf("  ") === null);
  const logs = ["app/cases/[id]/case-file/page.tsx", "app/cases/_components/CaseWorkspace.tsx", "app/cases/_components/CaseTimeline.tsx"].map((file) => [file, readFileSync(file, "utf8")] as const);
  check("6b. R81: the Case file's, the workspace's and the Timeline's logs each draw trackingLineOf, and none builds its own line", logs.every(([, text]) => /trackingLineOf\((?:entry\.trackingNumber|event\.contact_tracking_number)\)/.test(text) && !/CONTACT_WORDS\.trackingNumber\.replace/.test(text)), logs.filter(([, text]) => !/trackingLineOf\(/.test(text)).map(([file]) => file).join(", "));
}

console.log(failed ? `\n${failed} check(s) failed` : "\nAll story-contact checks pass");
process.exit(failed ? 1 : 0);
