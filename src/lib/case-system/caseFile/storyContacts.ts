/**
 * A STORY EVENT THAT IS A CONTACT WITH THE OTHER SIDE: THE ONE OWNER (site owner, 27 Dec 2026, late night, story contacts,
 * option A: "code pre-tick on plain wording, visible and untickable; ticked events saved as log entries on 'Yes, this is
 * right'; no AI change").
 *
 * Read by code from the event's own sentence (the checked reading's quote, storyEvents.ts), never by the AI: the contact verb
 * nearest the event's day in that sentence, who did it (I or we: sent; the other side, or "... me": received), and how (text,
 * email, phone, letter, registered mail, in person). An event is a contact only when the wording says both plainly:
 *
 *   - "I texted him on October 2, October 8 and October 15." (L-1): each of the three days, sent by text message;
 *   - "On August 10, 2026, Daniel emailed me saying ..." (T4): received by email;
 *   - "I sent Rideau Auto Care a demand letter by email and by registered mail" (T5): sent by email and registered mail;
 *   - "I phoned him on September 21, 2026 with no answer." (T4): phoned, no answer.
 *
 * Never a contact: court papers (a claim handed over, a defence filed, a notice of a conference: service is not a log entry);
 * a letter delivered (the sending is the contact); a day something was asked to be paid by ("by September 18"); money sent
 * ("I sent them $4,000 by e-transfer", F-1: a payment); someone else's report ("the arborist ... wrote that").
 *
 * The other side's reply is a contact, received (site owner, 28 Dec 2026, decision (b)): by the method its sentence states,
 * else by the method of the message it answers ("He replied once, on October 8", L-1: received by text message); with
 * neither it is not ticked, since the log needs a method (replyContactOf).
 *
 * Pure: no React, no network, no AI. States no law.
 */
import type { ContactFields, CommunicationMethod } from "../../case-workspace/communicationLog";
import { MONTH_WORDS_EN } from "../dates";
import { savedEventRequest, type EventAsLeft } from "./storyEvents";

type EventLike = { date: string; label: string; quote: string };

/**
 * Court papers and their steps: never a contact with the other side. "claim" covers the claim and its number; the side's
 * role words stay with their one reader (test:side-one-owner), so none is named here.
 */
const COURT_PAPERS = /\bclaim\b|\bdefen[cs]e\b|\bnotice of\b|\bconference\b|\bserved\b|\bcourt\b/i;
/** Labels of what is not a contact: a delivery, a day asked for or due. */
const NOT_A_CONTACT_LABEL = /\bdeliver(?:ed|y)\b|\bdeadline\b|\bdue\b|\brequested\b|\bpassed\b/i;
/** A day written as a limit ("by September 18", "until May 29"): not when anything was sent. */
const DAY_AS_LIMIT = /\b(?:by|until|before|due(?:\s+on)?)\s+$/i;
/** The contact verbs. "sent", "called" and "wrote" count only with what makes them a contact (checked in verbAt). */
const CONTACT_VERB = /\b(texted|text-messaged|emailed|e-mailed|phoned|called|messaged|sent|wrote)\b/gi;

/** Where the event's day is written in its sentence ("October 8", not "October 18"), or -1. */
function dayAt(quote: string, date: string): number {
  const [, month, day] = date.match(/^\d{4}-(\d{2})-(\d{2})$/) ?? [];
  if (!month || !day) return -1;
  const found = new RegExp(`\\b${MONTH_WORDS_EN[Number(month) - 1]}\\s+${Number(day)}(?!\\d)`).exec(quote);
  return found ? found.index : -1;
}

/** The sentence of `quote` that holds position `at` (cut at a full stop followed by a capital, or a semicolon). */
function sentenceAround(quote: string, at: number): { text: string; start: number } {
  const cuts = [...quote.matchAll(/(?:[.!?]["'’”]?\s+(?=[A-Z])|;\s*)/g)].map((cut) => cut.index! + cut[0].length);
  const start = Math.max(0, ...cuts.filter((cut) => cut <= at));
  const end = Math.min(quote.length, ...cuts.filter((cut) => cut > at));
  return { text: quote.slice(start, end), start };
}

/** Whether the verb at `at` in `sentence` is a contact: "sent" a letter or message (never money), "called" someone, "wrote" to someone. */
function isContactVerb(verb: string, after: string): boolean {
  const lower = verb.toLowerCase();
  if (lower === "sent") return /^[^.$]{0,60}?\b(?:letter|e-?mail|text|message|note)\b/i.test(after) && !/^\s+(?:\w+\s+){0,3}\$/.test(after);
  if (lower === "called") return /^\s+(?:him|her|them|me|us|the\s+\w+|[A-Z]\w+)/.test(after);
  if (lower === "wrote") return /^\s+(?:to\s|me\b|us\b|him\b|her\b|them\b)/i.test(after);
  return true;
}

/** How it happened, from the sentence: each method once, in the log's order. */
function methodsIn(sentence: string): CommunicationMethod[] {
  const out: CommunicationMethod[] = [];
  if (/\be-?mail(?:ed|s)?\b/i.test(sentence)) out.push("email");
  if (/\btext(?:ed|s|-messaged)?\b|\btext message\b/i.test(sentence)) out.push("text-message");
  if (/\bphon(?:ed|e call)\b|\bcalled\b/i.test(sentence)) out.push("phone");
  if (/\bregistered mail\b/i.test(sentence)) out.push("registered-mail");
  else if (/\bletter\b/i.test(sentence) && !out.length) out.push("letter");
  if (/\bin person\b/i.test(sentence)) out.push("in-person");
  return out;
}

/** The other side's reply. "answering" and "reply" (the noun) are not: "stopped answering", "no reply". */
const REPLY_VERB = /\b(replied|answered|responded|wrote back|got back to (?:me|us))\b/gi;
/** A reply said not to have come ("never replied", "did not answer", "hasn't responded"). */
const NOT_BEFORE = /\b(?:never|not|no|n't)\s+(?:\w+\s+)?$/i;

const nearest = <T extends RegExpMatchArray>(found: T[], at: number): T | null => (found.length ? found.reduce((best, each) => (Math.abs(each.index! - at) < Math.abs(best.index! - at) ? each : best)) : null);

/**
 * THE OTHER SIDE'S REPLY IS A CONTACT (site owner, 28 Dec 2026, decision (b): "a reply from the other side is a contact,
 * direction 'received', with the same method as the message it answers unless the story says otherwise (L-1: Oct 8,
 * received by text message)"). How it came: what its own sentence says, else the method of the latest message the person
 * sent on or before its day, read from the other events ("I texted him on October 2, October 8 and October 15. He replied
 * once, on October 8, ..."; S1's "we emailed ...; Gary replied on June 3"), else it is not a contact (the log needs a method).
 */
function replyContactOf(event: EventLike, sentence: string, reply: RegExpMatchArray, events: readonly EventLike[]): ContactFields | null {
  const before = sentence.slice(0, reply.index!);
  // The person's own reply is not this rule's (the owner named the other side's); a reply said not to have come is none.
  if (/\b(?:I|we)\s+(?:\w+\s+)?$/i.test(before) || NOT_BEFORE.test(before)) return null;
  const stated = methodsIn(sentence.replace(REPLY_VERB, " "));
  const answered = stated.length ? null : events
    .filter((each) => each !== event && each.date <= event.date)
    .map((each) => ({ each, contact: storyContactOf(each) }))
    .filter((found) => found.contact?.direction === "sent")
    // The latest one: kept in the case's order (oldest first, test:oldest-first), the last one on or before its day.
    .reduce<{ date: string; contact: ContactFields | null } | null>((latest, found) => (!latest || found.each.date >= latest.date ? { date: found.each.date, contact: found.contact } : latest), null)?.contact;
  const methods = stated.length ? stated : answered?.methods ?? [];
  return methods.length ? { direction: "received", person: null, methods, details: null, trackingNumber: null, answered: null } : null;
}

/**
 * The contact an event's own wording plainly states, or null. `events`: the story's other events, read only to find the
 * message a reply answers (replyContactOf).
 */
export function storyContactOf(event: EventLike, events: readonly EventLike[] = []): ContactFields | null {
  if (NOT_A_CONTACT_LABEL.test(event.label) || COURT_PAPERS.test(event.label)) return null;
  const quote = event.quote ?? "";
  const day = dayAt(quote, event.date);
  if (day < 0) return null;
  if (DAY_AS_LIMIT.test(quote.slice(Math.max(0, day - 12), day))) return null;
  const { text: sentence, start } = sentenceAround(quote, day);
  if (COURT_PAPERS.test(sentence)) return null;
  const at = day - start;
  // The contact verb nearest the day, in its sentence; the other side's reply when it is nearer still.
  const verb = nearest([...sentence.matchAll(CONTACT_VERB)].filter((found) => isContactVerb(found[1], sentence.slice(found.index! + found[0].length))), at);
  const reply = nearest([...sentence.matchAll(REPLY_VERB)], at);
  if (reply && (!verb || Math.abs(reply.index! - at) < Math.abs(verb.index! - at))) return replyContactOf(event, sentence, reply, events);
  if (!verb) return null;
  // A delivery between the verb and the day ("sent ... on July 2 and it was delivered on July 6"): the day is the delivery's.
  const between = verb.index! < at ? sentence.slice(verb.index!, at) : sentence.slice(at, verb.index!);
  if (/\bdeliver(?:ed|y)\b|\breceived\b/i.test(between)) return null;
  const before = sentence.slice(0, verb.index!);
  const after = sentence.slice(verb.index! + verb[0].length);
  const byMe = /\b(?:I|we)\s+(?:\w+\s+)?$/i.test(before);
  const toMe = /^\s+(?:me|us)\b/i.test(after);
  const direction = byMe && !toMe ? "sent" : !byMe && (toMe || /[A-Za-z]/.test(before.trim().slice(-1))) ? "received" : null;
  if (!direction) return null;
  const methods = methodsIn(sentence);
  if (!methods.length) return null;
  const noAnswer = /\bno answer\b|\bdid(?:n't| not) answer\b/i.test(sentence) && methods.includes("phone");
  const sentLetter = direction === "sent" && (methods.includes("registered-mail") || methods.includes("letter"));
  return { direction, person: null, methods, details: null, trackingNumber: sentLetter ? trackingNumberIn(sentence) : null, answered: noAnswer ? false : null };
}

/**
 * THE TRACKING NUMBER THE SENTENCE WRITES (the owner's live Chrome test of 29 Dec 2026, item 5: "the story's registered mail
 * tracking number (RN 123 456 789 CA) goes into the contact's tracking-number field and shows in the log"). Only after the
 * words "tracking number", "tracking no." or "tracking #", and only in a shape a tracking number has: Canada Post's two
 * letters, nine digits, two letters ("RN 123 456 789 CA", spaced or not), or a run of 10 to 22 digits. As written, else null.
 */
const TRACKING_NUMBER = /\btracking\s+(?:number|no\.?|#)\s*(?:is\s+|:\s*)?([A-Z]{2}\s?\d{3}\s?\d{3}\s?\d{3}\s?[A-Z]{2}|\d(?:[\d ]{8,20})\d)\b/i;
export function trackingNumberIn(sentence: string): string | null {
  const found = TRACKING_NUMBER.exec(sentence);
  return found ? found[1].trim() : null;
}

/**
 * The contact as the events route takes it (caseEventRequest.ts parseEventRequest, communicationLog.ts parseContact, the
 * same shape the Timeline's own form sends): "no answer" travels as `noAnswer`, never as `answered`, or it is lost.
 */
export function contactRequestOf(contact: ContactFields): Record<string, unknown> {
  return { direction: contact.direction, methods: contact.methods, ...(contact.trackingNumber ? { trackingNumber: contact.trackingNumber } : {}), ...(contact.answered === false ? { noAnswer: true } : {}) };
}

/**
 * What a ticked story contact adds to its event as saved: the contact, and what it was about (the owner's Chrome test of M-1,
 * 28 Dec 2026, item I: "Contacts keep what was said. The Timeline and Case file show the contact's own summary, not only
 * 'Sent by email'"). What it was about is the event's own label as the person left it on page 2 (theirs if they changed
 * it), saved as its description, which the Communication log reads as the entry's summary (communicationLog.ts
 * contactRowOf).
 */
export function contactSaveOf(event: Pick<EventLike, "label">, contact: ContactFields): { contact: Record<string, unknown>; description?: string } {
  const about = event.label.trim();
  return { contact: contactRequestOf(contact), ...(about ? { description: about } : {}) };
}

/** An event as page 2 left it, read AS READ (its key's date and label), so a day the person changed still finds its sentence. */
const asRead = (event: Pick<EventAsLeft, "key" | "quote">): EventLike => {
  const [date, ...label] = event.key.split("|");
  return { date, label: label.join("|"), quote: event.quote };
};

/**
 * The contact an event's own words state, read from the event as read (story contacts, option A, site owner, 27 Dec 2026).
 * `all`: every event as left, read for the message a reply answers (replyContactOf; site owner, 28 Dec 2026, (b)).
 */
export function contactOfEventAsLeft(event: EventAsLeft, all: readonly EventAsLeft[]): ContactFields | null {
  return storyContactOf(asRead(event), all.filter((each) => each.key !== event.key).map(asRead));
}

/**
 * ONE STORY EVENT AS PAGE 2'S "YES, THIS IS RIGHT" SAVES IT: the event (storyEvents.ts savedEventRequest) and, when its words
 * state a contact the person did not untick (`unticked`, builder.storyEventsNotContact), the contact and what it was about
 * (contactSaveOf), so the Communication log lists it. The one body: page 2 (StoryEvents.tsx) sends it and the saved-readings
 * check builds the saved case with it (savedCase.ts). Memory fix 3, 29 Dec 2026: the check built `savedEventRequest` alone,
 * so it listed 50 contacts as missed that the site keeps (live M-1, TM-1-17's Communication log).
 */
export function storyEventSaveBody(caseId: string, event: EventAsLeft, all: readonly EventAsLeft[], unticked: readonly string[]): Record<string, unknown> {
  const contact = unticked.includes(event.key) ? null : contactOfEventAsLeft(event, all);
  return { ...savedEventRequest(caseId, event), ...(contact ? contactSaveOf(event, contact) : {}) };
}
