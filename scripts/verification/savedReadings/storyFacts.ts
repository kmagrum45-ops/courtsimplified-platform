/**
 * WHAT EACH STORY STATES, AND WHERE THE READING MUST PUT IT (site owner, 29 Dec 2026, step A of the memory work: "the map
 * shows facts that were found but lost; it can't show facts the story GAVE but the reading never captured (M-1: the
 * company's address and email). Add a free check over the saved readings: for every fixture ... a committed list of the
 * facts the story states (parties and their details, amounts and parts, dates and events, contacts), and the check
 * confirms the reading captured each one into the right fact. Report misses under goal 3").
 *
 * ONE LIST PER STORY, NEVER TWO: the parties, their details, the people and the amount of the stories the box map already
 * lists (scripts/verification/boxMap/storyFacts.ts, Lane B, 27 Dec 2026: F-1, S1 to S4, T5, L-1, M-1) are read from that list
 * (boxMapFacts below; a value it marks `notInStory` is not the story's and is left out). This file holds only what no list
 * held: the stories the box map does not list (T1 to T4), the amount's parts, the dates and events, and the contacts.
 *
 * Written from each story's own words (scripts/verification/fixtures/saved-readings/<id>.json "story"), never from what a
 * reading returned: a list copied from the output would only ever agree with it. One row per thing the story states, with
 * the case-record fact it belongs in (`at`) and the value the story gives (`value`):
 *
 *   you.<detail>                 the person's own party entry (parties.list, you: true)
 *   yours:<name>.<detail>        another party on the person's side, found by name
 *   other:<name>.<detail>        a party on the other side, found by name
 *   person:<role>                a witness, expert or contact person (parties.people) by role; value = their name
 *   person:<name>.<detail>       a detail of that person
 *   amount.own / amount.against  the claim's total (amounts.ts claimsOf)
 *   amount.part                  one part of the total (amounts.ts amountBreakdownOf); value = its figure
 *   event:<YYYY-MM-DD>           an event on that day in the case's events (the bodies POST /api/cases/events stores)
 *   contact:<sent|received>:<YYYY-MM-DD>  a contact with the other side on that day (the body's contact.direction, stored as
 *                                contact_direction, which the Communication log reads); value = how (email, text, mail ...)
 *
 * <detail> is a parties.ts PartyDetail or PersonDetail, or `name` (whichever name the entry holds). Names and values match
 * case-insensitively on whole words; a figure matches by its amount ("$4,500" = "4500.00"); "Ontario" matches "ON". A name
 * may hold dots ("Ltd."): the detail is after the last dot.
 *
 * The five new claims stories get their lists when their fixtures exist. Read by verifySavedReadings.ts check 12. States no
 * law.
 */

import { STORY_FACTS as BOX_MAP_STORIES, type StoryFacts as BoxMapStory, type StoryParty } from "../boxMap/storyFacts";

export type StoryFact = { what: string; at: string; value: string };

const f = (what: string, at: string, value: string): StoryFact => ({ what, at, value });

const PARTY_DETAILS = ["street", "city", "province", "postalCode", "phone", "email", "alsoKnownAs"] as const;
/** The box map's list of one story, as fact rows: each party's name and details, each person, the amount. */
export function boxMapFacts(story: BoxMapStory): StoryFact[] {
  const party = (who: string, at: string, entry: StoryParty): StoryFact[] => [
    f(`${who}'s name`, `${at}.name`, entry.name),
    ...PARTY_DETAILS.filter((detail) => entry[detail] && !(entry.notInStory ?? []).includes(detail)).map((detail) => f(`${who}'s ${detail}`, `${at}.${detail}`, entry[detail]!)),
  ];
  return [
    ...party("your", "you", story.you),
    ...story.yours.flatMap((entry) => party(entry.name, `yours:${entry.name}`, entry)),
    ...story.others.flatMap((entry) => party(entry.name, `other:${entry.name}`, entry)),
    ...story.people.flatMap((person) => [
      f(`the ${person.role} ${person.name}`, `person:${person.role}`, person.name),
      ...(["street", "phone"] as const).filter((detail) => person[detail]).map((detail) => f(`${person.name}'s ${detail}`, `person:${person.name}.${detail}`, person[detail]!)),
    ]),
    ...(story.amount && !(story.askedOnPageOne ?? []).includes("amount") ? [f(`the ${story.amount} claimed${story.side === "responding" ? " against you" : ""}`, story.side === "responding" ? "amount.against" : "amount.own", story.amount)] : []),
  ];
}

/** What only this file holds (see the header). */
const MORE_FACTS: Record<string, StoryFact[]> = {
  T1: [
    f("the other party's name", "other:Pell.name", "Jordan Pell"),
    f("the other party's street", "other:Pell.street", "88 Barton Street East"),
    f("the other party's city", "other:Pell.city", "Hamilton"),
    f("your city", "you.city", "Hamilton"),
    f("the $4,500 claimed", "amount.own", "$4,500"),
    f("the sale on August 15, 2026", "event:2026-08-15", ""),
    f("the transmission failure on September 5", "event:2026-09-05", ""),
    f("the transmission replaced on September 9", "event:2026-09-09", ""),
    f("the demand letter on September 20", "event:2026-09-20", ""),
    f("the demand letter sent to him on September 20", "contact:sent:2026-09-20", "letter"),
    f("Bayview Auto, who replaced the transmission", "person:expert", "Bayview Auto"),
  ],
  T2: [
    f("your business name", "you.alsoKnownAs", "Ruiz Landscaping"),
    f("the plaintiff's name", "other:Whitfield.name", "Grace Whitfield"),
    f("the $12,000 claimed against you", "amount.against", "$12,000"),
    f("served on November 13, 2026", "event:2026-11-13", ""),
    f("the defence filed on December 2", "event:2026-12-02", ""),
    f("the settlement conference on February 9, 2027", "event:2027-02-09", ""),
    f("Stoneline Concrete Ltd., the subcontractor", "person:contact", "Stoneline"),
  ],
  T3: [
    f("the other party's name", "other:Brightline.name", "Brightline Renovations"),
    f("your city", "you.city", "Ottawa"),
    f("the $9,700 claimed", "amount.own", "$9,700"),
    f("the contract on March 3", "event:2026-03-03", ""),
    f("the payment on April 14", "event:2026-04-14", ""),
    f("the finish date May 29", "event:2026-05-29", ""),
    f("the crew took the tools on June 12", "event:2026-06-12", ""),
    f("his email on June 18", "event:2026-06-18", ""),
    f("his email received on June 18", "contact:received:2026-06-18", "email"),
    f("the demand letter on July 2", "event:2026-07-02", ""),
    f("the demand letter sent on July 2", "contact:sent:2026-07-02", "registered mail"),
    f("the letter delivered on July 6", "event:2026-07-06", ""),
    f("the inspection on July 22", "event:2026-07-22", ""),
    f("Ridgeback Contracting, who inspected", "person:expert", "Ridgeback Contracting"),
    f("the neighbour who saw the crew", "person:witness", "neighbour"),
  ],
  T4: [
    f("your name", "you.name", "Marcus Bell"),
    f("your street", "you.street", "27 TEST Cedar Lane"),
    f("your city", "you.city", "Barrie"),
    f("your postal code", "you.postalCode", "L4N 2K9"),
    f("your phone", "you.phone", "705-555-0134"),
    f("your email", "you.email", "marcus.bell@test-mail.example"),
    f("the other party's name", "other:Kovac.name", "Daniel Kovac"),
    f("his business name", "other:Kovac.alsoKnownAs", "Kovac Fencing"),
    f("his street", "other:Kovac.street", "112 TEST Bayfield Street"),
    f("his city", "other:Kovac.city", "Barrie"),
    f("his postal code", "other:Kovac.postalCode", "L4M 3B5"),
    f("his phone", "other:Kovac.phone", "705-555-0187"),
    f("his email", "other:Kovac.email", "dan@kovacfencing-test.example"),
    f("the $7,150 claimed", "amount.own", "$7,150"),
    f("part: $6,900 to rebuild", "amount.part", "$6,900"),
    f("part: $250 for the removal", "amount.part", "$250"),
    f("the quote signed on April 6", "event:2026-04-06", ""),
    f("the fence finished on May 14", "event:2026-05-14", ""),
    f("the second payment on May 15", "event:2026-05-15", ""),
    f("the fence fell on August 3", "event:2026-08-03", ""),
    f("your text to Daniel on August 3", "contact:sent:2026-08-03", "text"),
    f("the removal paid on August 5", "event:2026-08-05", ""),
    f("his email on August 10", "event:2026-08-10", ""),
    f("his email received on August 10", "contact:received:2026-08-10", "email"),
    f("the inspection on August 20", "event:2026-08-20", ""),
    f("the demand letter on September 1", "event:2026-09-01", ""),
    f("the demand letter sent on September 1", "contact:sent:2026-09-01", "registered mail"),
    f("the letter delivered on September 4", "event:2026-09-04", ""),
    f("your call on September 21", "contact:sent:2026-09-21", "phone"),
    f("the inspector Laura Chen", "person:expert", "Laura Chen"),
    f("the neighbour Ravi Mehta", "person:witness", "Ravi Mehta"),
    f("Ravi Mehta's street", "person:Ravi Mehta.street", "29 TEST Cedar Lane"),
    f("Ravi Mehta's phone", "person:Ravi Mehta.phone", "705-555-0162"),
  ],
  T5: [
    f("part: $1,460 for work never agreed", "amount.part", "$1,460"),
    f("part: $6,850 for the engine", "amount.part", "$6,850"),
    f("part: $165 for the tow", "amount.part", "$165"),
    f("part: $420 for the rental", "amount.part", "$420"),
    f("the car brought in on September 14", "event:2026-09-14", ""),
    f("charged on September 16", "event:2026-09-16", ""),
    f("the engine seized on September 30", "event:2026-09-30", ""),
    f("the diagnosis on October 6", "event:2026-10-06", ""),
    f("the engine replaced on October 14", "event:2026-10-14", ""),
    f("the demand letter on October 20", "event:2026-10-20", ""),
    f("the demand letter sent on October 20", "contact:sent:2026-10-20", "registered mail"),
    f("the letter delivered on October 23", "event:2026-10-23", ""),
    f("Kevin O'Brien's email on October 26", "event:2026-10-26", ""),
    f("his email received on October 26", "contact:received:2026-10-26", "email"),
  ],
  "F-1": [
    f("the first e-transfer on March 2", "event:2026-03-02", ""),
    f("the second e-transfer on March 20", "event:2026-03-20", ""),
    f("the $1,000 repaid on May 15", "event:2026-05-15", ""),
    f("the due day July 31", "event:2026-07-31", ""),
    f("Brandon's text on August 4", "event:2026-08-04", ""),
    f("Brandon's text received on August 4", "contact:received:2026-08-04", "text"),
    f("the demand letter on September 8", "event:2026-09-08", ""),
    f("the demand letter sent on September 8", "contact:sent:2026-09-08", "registered mail"),
    f("the letter delivered on September 11", "event:2026-09-11", ""),
  ],
  S1: [
    f("the contract on March 9", "event:2026-03-09", ""),
    f("the start date May 15", "event:2026-05-15", ""),
    f("your email on June 1", "event:2026-06-01", ""),
    f("your email sent on June 1", "contact:sent:2026-06-01", "email"),
    f("Gary's reply on June 3", "event:2026-06-03", ""),
    f("Gary's reply received on June 3", "contact:received:2026-06-03", ""),
    f("the demand letter on July 6", "event:2026-07-06", ""),
    f("the demand letter sent on July 6", "contact:sent:2026-07-06", "registered mail"),
    f("the letter delivered on July 8", "event:2026-07-08", ""),
  ],
  S2: [
    f("part: invoice 1041, $2,400", "amount.part", "$2,400"),
    f("part: invoice 1052, $1,850", "amount.part", "$1,850"),
    f("the agreement dated January 5", "event:2026-01-05", ""),
    f("invoice 1041 due April 30", "event:2026-04-30", ""),
    f("invoice 1052 due May 31", "event:2026-05-31", ""),
    f("Alex's email on June 10", "event:2026-06-10", ""),
    f("Alex's email received on June 10", "contact:received:2026-06-10", "email"),
    f("the demand letter on July 2", "event:2026-07-02", ""),
    f("the demand letter sent on July 2", "contact:sent:2026-07-02", "registered mail"),
    f("the letter delivered on July 6", "event:2026-07-06", ""),
  ],
  S3: [
    f("served on November 2, 2026", "event:2026-11-02", ""),
    f("the branch fell on August 14", "event:2026-08-14", ""),
    f("the arborist's inspection on June 2", "event:2026-06-02", ""),
  ],
  S4: [
    f("part: the $5,000 deposit", "amount.part", "$5,000"),
    f("part: the $1,200 extra", "amount.part", "$1,200"),
    f("the booking on February 10", "event:2026-02-10", ""),
    f("the cancellation email on August 1", "event:2026-08-01", ""),
    f("Rachel's email received on August 1", "contact:received:2026-08-01", "email"),
    f("the demand letter on August 20", "event:2026-08-20", ""),
    f("the demand letter sent on August 20", "contact:sent:2026-08-20", "registered mail"),
    f("the letter delivered on August 24", "event:2026-08-24", ""),
  ],
  "L-1": [
    f("the job agreed on September 3", "event:2026-09-03", ""),
    f("the deposit on September 5", "event:2026-09-05", ""),
    f("the start date October 1", "event:2026-10-01", ""),
    f("your texts on October 2", "contact:sent:2026-10-02", "text"),
    f("your texts on October 15", "contact:sent:2026-10-15", "text"),
    f("his reply on October 8", "event:2026-10-08", ""),
    f("his reply received on October 8", "contact:received:2026-10-08", "text"),
    f("your letter on November 10", "event:2026-11-10", ""),
    f("your letter emailed on November 10", "contact:sent:2026-11-10", "email"),
  ],
  "M-1": [
    f("part: $640.00 for the overcharge", "amount.part", "$640.00"),
    f("part: $420.00 for the dresser", "amount.part", "$420.00"),
    f("part: $899.99 for the TV", "amount.part", "$899.99"),
    f("the estimate on August 20", "event:2026-08-20", ""),
    f("the move on September 12", "event:2026-09-12", ""),
    f("the damage found on September 13", "event:2026-09-13", ""),
    f("your email on September 14", "event:2026-09-14", ""),
    f("your email sent on September 14", "contact:sent:2026-09-14", "email"),
    f("Dana's reply on September 21", "event:2026-09-21", ""),
    f("Dana's reply received on September 21", "contact:received:2026-09-21", ""),
    f("your email back on September 22", "contact:sent:2026-09-22", "email"),
    f("the repair quote on September 25", "event:2026-09-25", ""),
    f("the TV bought on October 2", "event:2026-10-02", ""),
    f("the demand letter on November 2", "event:2026-11-02", ""),
    f("the demand letter sent on November 2", "contact:sent:2026-11-02", "registered mail"),
    f("the letter delivered on November 4", "event:2026-11-04", ""),
  ],
};

/** Each story's whole list: the box map's rows for the stories it lists, then this file's. */
export const STORY_FACTS: Record<string, StoryFact[]> = Object.fromEntries(
  [...new Set([...BOX_MAP_STORIES.map((story) => story.id), ...Object.keys(MORE_FACTS)])].map((id) => {
    const box = BOX_MAP_STORIES.find((story) => story.id === id);
    return [id, [...(box ? boxMapFacts(box) : []), ...(MORE_FACTS[id] ?? [])]];
  }),
);
