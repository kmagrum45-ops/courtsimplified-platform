/**
 * THE PARTIES ARE ONE RECORD, READ ONE WAY (site owner, 14 Nov 2026, rules 1 and 2; Chrome forms test on #550: Form 7A
 * said "Plaintiff name not entered" and "Defendant name not entered", the site never asked the person's name, address,
 * phone or email or the defendant's address, details typed in the story became numbered facts, and a second defendant
 * was merged into the first: "Circle K Convenience Stores Ltd. (Test Manager)").
 *
 * What it asserts, with no browser, model or database:
 *   1. the record's shape is checked: a well-formed record reads back as written; a malformed or oversized one is
 *      refused (nothing half-read);
 *   2. caseFileOf reads the parties from the case record (sections.caseFile.parties): the person and every other party,
 *      each separate, in order; the other party's name (the otherParty fact every screen reads) is the first other
 *      party's own name, never two names merged into one;
 *   3. an older case with no parties record still opens and reads its parties from what it holds (the other party's
 *      name, and the person's own details from the whole Small Claims form); nothing is written back;
 *   4. a detail marked "I'm not sure" is settled: never asked again; a detail given is known; only the rest is asked,
 *      and the optional ones (the other side's phone, email and representative) are never asked, only accepted;
 *   5. the details Chrome typed in its story are read as offers, once each, for the right party: the person's name,
 *      street, city, province, postal code, phone and email; Circle K as a company with its address; Test Manager as a
 *      second, separate person at the same address; nothing is offered twice or after a No, or for a detail already
 *      held;
 *   6. a sentence that only gives party details is not one of the story's facts (it is offered, not numbered);
 *   7. an older case whose other party the person removed (the box emptied) names no other party, though an older
 *      saved copy (the whole form's box, the saved intake) still holds the name: the fact's status is the gate (carry,
 *      14 Nov: "Jordan Testwood" shown again on the review after removal and reload, in 10 of 12 runs).
 *
 * WHAT FAILURE THIS CATCHES: a second copy of a party, a merged party, a detail asked after "I'm not sure", or a party
 * detail left in the story's facts.
 *
 * Run: npm run test:parties-record
 */
import assert from "node:assert/strict";
import { caseFileOf, followAnswer, CASE_FILE_SECTION, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { readParties, detailStatus, detailsToAsk, partyName, peopleOf, personAbout, personAddress, personName, personTitleLine, storyPartyOffers, storyWithoutPartyDetails, startConflicts, withoutStartHeld, type CasePerson, type PartiesRecord } from "../../src/lib/case-system/parties/parties";
import { partiesRecordOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { readFileSync } from "node:fs";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

const ID = "00000000-0000-4000-8000-000000000611";
const checkpoint = (sections: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } as never });
const BRINGING = { situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } } };

/** Chrome's forms test story (#550, 14 Nov), the two sentences it added word for word. */
export const CHROME_FORMS_STORY =
  "On October 4, 2026 I slipped on a wet floor at the Circle K on Sample Road in Ottawa and fell. I want to claim $5,000 for pain and suffering, $450 in lost wages and $18.45 for medicine. " +
  "My name is Test Plaintiff, 12 Example Street, Ottawa ON K1A 0A1, phone 613-555-0100, email test.plaintiff@example.com. " +
  "I am suing Circle K Convenience Stores Ltd., 100 Sample Road, Ottawa ON K1B 0B1, and also the store manager, Test Manager, at the same address.";

const RECORD: PartiesRecord = {
  version: 1,
  declined: [],
  list: [
    { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Plaintiff", street: "12 Example Street", city: "Ottawa", province: "ON", postalCode: "K1A 0A1", phone: "613-555-0100", email: "test.plaintiff@example.com" }, unsure: [] },
    { id: "p-circlek", side: "other", kind: "company", details: { companyName: "Circle K Convenience Stores Ltd.", street: "100 Sample Road", city: "Ottawa", province: "ON", postalCode: "K1B 0B1" }, unsure: [] },
    { id: "p-manager", side: "other", kind: "person", details: { firstName: "Test", lastName: "Manager", street: "100 Sample Road", city: "Ottawa", province: "ON", postalCode: "K1B 0B1" }, unsure: ["phone"] },
  ],
};

let failed = 0;
const check = (name: string, run: () => void) => { try { run(); console.log(`PASS  ${name}`); } catch (error) { failed++; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n")[0]}`); } };

check("1. a well-formed record reads back as written; malformed or oversized ones are refused", () => {
  assert.deepEqual(readParties(JSON.parse(JSON.stringify(RECORD))), RECORD);
  assert.equal(readParties({ version: 1, list: [{ id: "x", side: "nowhere", details: {}, unsure: [] }], declined: [] }), null, "a party on no side was read");
  assert.equal(readParties({ version: 1, list: [{ id: "x", side: "other", details: { street: "x".repeat(5_000) }, unsure: [] }], declined: [] }), null, "an oversized detail was read");
  assert.equal(readParties({ version: 1, list: Array.from({ length: 41 }, (_, i) => ({ id: `p${i}`, side: "other", details: {}, unsure: [] })), declined: [] }), null, "41 parties were read");
  assert.equal(readParties({ version: 1, list: [{ id: "x", side: "other", details: { nickname: "y" }, unsure: [] }], declined: [] }), null, "an unknown detail was read");
  assert.equal(readParties("nothing"), null);
});

check("2. caseFileOf reads every party from the record, each separate; the other party is the first one's own name", () => {
  const file = caseFileOf(checkpoint({ ...BRINGING, caseFile: { parties: RECORD } }));
  assert.equal(file.parties.recorded, true);
  assert.deepEqual(file.parties.list.map((party) => partyName(party)), ["Test Plaintiff", "Circle K Convenience Stores Ltd.", "Test Manager"]);
  assert.equal(file.otherParty.state, "answered");
  assert.equal(file.otherParty.value, "Circle K Convenience Stores Ltd.", `other party: ${JSON.stringify(file.otherParty.value)}`);
  assert.ok(!/\(Test Manager\)/.test(String(file.otherParty.value)), "the second defendant was merged into the first");
});

check("3. an older case with no parties record opens and reads its parties from what it holds; nothing written back", () => {
  const sections = { ...BRINGING, "small-claims": { input: { yourName: "Old Person", yourAddress: "5 Old Lane", yourCity: "Kingston", yourEmail: "old@example.com", defendantAddress: "9 Shop Road, Kingston ON K7L 1A1", otherParty: "Oldshop Inc." } } };
  const before = JSON.stringify(sections);
  const file = caseFileOf(checkpoint(sections));
  assert.equal(JSON.stringify(sections), before, "the saved case was changed while read");
  assert.equal(file.parties.recorded, false);
  const you = file.parties.list.find((party) => party.you);
  assert.ok(you, "the person is not among the parties");
  assert.equal(you!.details.fullName, "Old Person");
  assert.equal(you!.details.street, "5 Old Lane");
  assert.equal(you!.details.city, "Kingston");
  assert.equal(you!.details.email, "old@example.com");
  const other = file.parties.list.find((party) => party.side === "other");
  assert.ok(other, "the other party is not among the parties");
  assert.equal(partyName(other!), "Oldshop Inc.");
  assert.equal(other!.kind, "company");
  assert.equal(other!.details.street, "9 Shop Road, Kingston ON K7L 1A1", "an address given whole is kept whole, as given");
});

check("4. \"I'm not sure\" is settled and never asked; a given detail is known; optional details are never asked", () => {
  const manager = RECORD.list[2];
  assert.equal(detailStatus(manager, "phone"), "settled");
  assert.equal(detailStatus(manager, "street"), "known");
  assert.equal(detailStatus(manager, "email"), "ask");
  const asked = detailsToAsk(manager);
  assert.ok(!asked.includes("phone") && !asked.includes("email") && !asked.some((detail) => detail.startsWith("rep")), `optional details asked of the other side: ${asked.join(", ")}`);
  const you = { ...RECORD.list[0], details: { firstName: "Test" }, unsure: ["email" as const] };
  const askedOfYou = detailsToAsk(you);
  assert.ok(askedOfYou.includes("lastName") && askedOfYou.includes("street") && askedOfYou.includes("phone"), `not asked: ${askedOfYou.join(", ")}`);
  assert.ok(!askedOfYou.includes("firstName") && !askedOfYou.includes("email"), `asked again: ${askedOfYou.join(", ")}`);
});

check("5. Chrome's story: each party detail is offered once, for the right party; Test Manager is a second party", () => {
  const offers = storyPartyOffers(CHROME_FORMS_STORY, { version: 1, list: [], declined: [] });
  const of = (who: string) => offers.filter((offer) => offer.party === who).map((offer) => `${offer.detail}=${offer.value}`).sort();
  assert.deepEqual(of("you"), ["city=Ottawa", "email=test.plaintiff@example.com", "fullName=Test Plaintiff", "phone=613-555-0100", "postalCode=K1A 0A1", "province=ON", "street=12 Example Street"].sort());
  assert.deepEqual(of("other:1"), ["city=Ottawa", "companyName=Circle K Convenience Stores Ltd.", "postalCode=K1B 0B1", "province=ON", "street=100 Sample Road"].sort());
  assert.deepEqual(of("other:2"), ["city=Ottawa", "fullName=Test Manager", "postalCode=K1B 0B1", "province=ON", "street=100 Sample Road"].sort());
  assert.equal(new Set(offers.map((offer) => offer.key)).size, offers.length, "an offer is made twice");
  for (const offer of offers) assert.ok(CHROME_FORMS_STORY.includes(offer.quote), `the quote is not the story's words: ${offer.quote}`);
  // Declined, or already held: not offered again.
  const declined = storyPartyOffers(CHROME_FORMS_STORY, { version: 1, list: [], declined: [offers[0].key] });
  assert.ok(!declined.some((offer) => offer.key === offers[0].key), "offered again after No");
  const held = storyPartyOffers(CHROME_FORMS_STORY, RECORD);
  assert.deepEqual(held, [], `offered though held: ${held.map((offer) => offer.key).join(", ")}`);
});

check("6. a sentence that only gives party details is not one of the story's facts", () => {
  const facts = storyWithoutPartyDetails(CHROME_FORMS_STORY);
  assert.ok(!/My name is|613-555-0100|test\.plaintiff@example\.com|I am suing/.test(facts), `party details left in the facts: ${facts}`);
  assert.ok(/slipped on a wet floor/.test(facts) && /\$450 in lost wages/.test(facts), `the story's own facts were lost: ${facts}`);
});

check("7. the other party removed: no other party is named from an older copy of the name", () => {
  type Sections = Record<string, Record<string, unknown>>;
  const follow = followAnswer as unknown as (sections: Sections, section: string, key: string, before: unknown, after: unknown, now?: Date, held?: CaseFile) => Record<string, unknown> | null;
  const write = (sections: Sections, after: Record<string, unknown>, now: Date): Sections => {
    const before = sections["small-claims"]?.input;
    const change = follow(sections, "small-claims", "input", before, after, now, caseFileOf(checkpoint(sections)));
    const next: Sections = { ...sections, "small-claims": { ...(sections["small-claims"] ?? {}), input: after } };
    return change ? { ...next, [CASE_FILE_SECTION]: { ...(next[CASE_FILE_SECTION] ?? {}), changes: change } } : next;
  };
  let s: Sections = { ...(BRINGING as unknown as Sections) };
  s = write(s, { otherParty: "Jordan Testwood", defendantName: "Jordan Testwood" }, new Date("2026-11-14T10:00:00Z"));
  s = write(s, { otherParty: "", defendantName: "Jordan Testwood" }, new Date("2026-11-14T10:05:00Z"));
  const master = { intakeData: { otherParty: "Jordan Testwood", defendantName: "Jordan Testwood" } };
  const file = caseFileOf(checkpoint(s), master);
  assert.notEqual(file.otherParty.state, "answered", `the removal itself was not read: ${JSON.stringify(file.otherParty)}`);
  const named = file.parties.list.filter((party) => party.side === "other").map((party) => partyName(party));
  assert.ok(!named.some((name) => /Testwood/.test(name)), `the removed other party is named again: ${JSON.stringify(named)}`);
});

check("8. witnesses, experts and contact people (BIG TEST 1, item 6): read back, checked, read once by caseFileOf, carried by every builder", () => {
  const people: CasePerson[] = [
    // Saved as the code, so it reads back as written; a saved "Ontario" reading back as "ON" is test:one-province (fix list 22 Dec, item 7).
    { id: "w1", role: "witness", details: { fullName: "TEST Martin Okafor", street: "50 TEST Maple Crescent", city: "Ottawa", province: "ON", postalCode: "K2C 3J7", phone: "613-555-0177" } },
    { id: "e1", role: "expert", details: { fullName: "TEST Alan Ferreira", organisation: "TEST Ridgeback Contracting Ltd.", title: "General Contractor", phone: "613-555-0123" } },
    { id: "c1", role: "contact", details: { fullName: "Derek Holloway", title: "President", phone: "613-555-0188" } },
  ];
  const withPeople: PartiesRecord = { ...RECORD, people };
  assert.deepEqual(readParties(JSON.parse(JSON.stringify(withPeople))), withPeople, "the people do not read back as written");
  assert.equal(readParties(JSON.parse(JSON.stringify(RECORD)))?.people, undefined, "a record saved before has no people, and gains none");
  assert.equal(readParties({ ...withPeople, people: [{ id: "x", role: "judge", details: {} }] }), null, "an unknown role was read");
  assert.equal(readParties({ ...withPeople, people: [{ id: "x", role: "witness", details: {} }, { id: "x", role: "expert", details: {} }] }), null, "two people with one id were read");
  assert.equal(readParties({ ...withPeople, people: [{ id: "x", role: "witness", details: { nickname: "y" } }] }), null, "an unknown detail was read");
  assert.equal(readParties({ ...withPeople, people: "nobody" }), null, "people that are not a list were read");
  const file = caseFileOf(checkpoint({ ...BRINGING, caseFile: { parties: withPeople } }));
  assert.deepEqual(file.parties.people?.map(personName), ["TEST Martin Okafor", "TEST Alan Ferreira", "Derek Holloway"]);
  assert.deepEqual(peopleOf(file.parties.people, ["witness", "expert"]).map((person) => person.id), ["w1", "e1"], "a contact person is not a witness");
  // One wording of a person, shared by the Form 13A draft and Lane B's map (forms/maps/form13A.ts).
  assert.equal(personTitleLine(people[1]), "TEST Alan Ferreira (General Contractor, TEST Ridgeback Contracting Ltd.)");
  assert.equal(personTitleLine(people[0]), "TEST Martin Okafor", "a person with no title or organisation gained brackets");
  assert.equal(personAbout(people[1]), "General Contractor, TEST Ridgeback Contracting Ltd.");
  assert.equal(personAbout(people[0]), "", "a person with no title or organisation was given one");
  // The province printed as its code (parties/province.ts; owner fix list 22 Dec 2026, item 7: one province, printed one way).
  assert.equal(personAddress(people[0]), "50 TEST Maple Crescent, Ottawa, ON K2C 3J7");
  assert.equal(personAddress(people[1]), "", "a person with no address was given one");
  assert.equal(personAddress({ id: "p", role: "witness", details: { city: " Ottawa ", postalCode: "K1S 3W4" } }), "Ottawa, K1S 3W4", "a partial address is not joined from what is given");
  // The other-party suggestion builds the record by hand: a change made there must keep the people (otherwise a Yes erases them).
  const rebuilt = partiesRecordOf(file, { caseFile: { parties: withPeople } });
  assert.deepEqual(rebuilt.people, people, "partiesRecordOf dropped the people");
  // Every hand-built record in app/ and src/ carries them (PartiesStep.tsx startingRecord, otherPartySuggestion.ts): a new one
  // that builds { version: 1, list, declined } without them would erase the list on its next save.
  const builders = ["app/_components/PartiesStep.tsx", "src/lib/case-system/parties/otherPartySuggestion.ts"].map((file) => readFileSync(file, "utf8"));
  for (const [index, text] of builders.entries()) assert.ok(/version: 1, list[^\n]*people/.test(text), `builder ${index} does not carry the people`);
});

// T4, the owner's live story of 20 Dec 2026: the person's own address in "I live at ..." is read by code, so page 2 asks the
// story's city against the start's with no AI reading at all (live runs of 21 Dec 2026: page 2 never asked, Form 7A said
// "Ottawa"). Then: an address after "I am suing" stays the other side's.
check("the person's own address in \"I live at ...\" is read, and page 2 asks its city against the start's", () => {
  const story = "My name is TEST Marcus Bell. I live at 27 TEST Cedar Lane, Barrie, Ontario L4N 2K9. I am suing TEST Daniel Kovac.";
  const record = { version: 1, list: [{ id: "you", you: true, side: "yours", details: { city: "ottawa", province: "ON" }, unsure: [], heldElsewhere: ["city", "province"] }], declined: [] } as unknown as PartiesRecord;
  const yours = (offers: readonly { party: string; detail: string; value: string }[]) => Object.fromEntries(offers.filter((offer) => offer.party === "you").map((offer) => [offer.detail, offer.value]));
  const offered = yours(storyPartyOffers(story, withoutStartHeld(record)));
  assert.equal(offered.street, "27 TEST Cedar Lane", JSON.stringify(offered));
  assert.equal(offered.city, "Barrie", JSON.stringify(offered));
  assert.equal(offered.postalCode, "L4N 2K9", JSON.stringify(offered));
  const conflicts = startConflicts(record, storyPartyOffers(story, withoutStartHeld(record)));
  assert.deepEqual(conflicts.map((conflict) => [conflict.detail, conflict.story.value, conflict.start]), [["city", "Barrie", "ottawa"]]);
  assert.equal(yours(storyPartyOffers("My address is 12 TEST Elm Street, Kingston, Ontario K7L 1A1.", withoutStartHeld(record))).city, "Kingston", "\"My address is\" was not read");
  const both = storyPartyOffers("I live at 27 TEST Cedar Lane, Barrie, Ontario L4N 2K9 and I am suing TEST Dana Roe, 4 TEST Oak Road, Orillia, Ontario L3V 1A1.", withoutStartHeld(record));
  assert.equal(yours(both).city, "Barrie", "the person's address before \"I am suing\" was not read");
  assert.ok(!both.some((offer) => offer.party === "you" && offer.value === "Orillia"), "the other side's city was offered as the person's");
  assert.ok(!yours(storyPartyOffers("He lives at 4 TEST Oak Road, Orillia, Ontario L3V 1A1.", withoutStartHeld(record))).city, "the other side's \"He lives at\" was read as the person's");
});

// Build spec Appendix A (23 Dec 2026): the person's own contact sentence, read by code.
check("the person's own address sentence gives their phone and email, one of each (S2), never two people's (S1)", () => {
  const empty = { version: 1, list: [], declined: [] } as unknown as PartiesRecord;
  const yours = (offers: readonly { party: string; detail: string; value: string }[]) => Object.fromEntries(offers.filter((offer) => offer.party === "you").map((offer) => [offer.detail, offer.value]));
  const s2 = yours(storyPartyOffers("My business address is 75 TEST Dundas Street West, Unit 5, Toronto, Ontario M5G 1Z8, phone 416-555-0140, email maria@greenleaf-test.example.", empty));
  assert.equal(s2.street, "75 TEST Dundas Street West, Unit 5", JSON.stringify(s2));
  assert.equal(s2.phone, "416-555-0140", JSON.stringify(s2));
  assert.equal(s2.email, "maria@greenleaf-test.example", JSON.stringify(s2));
  const s1 = yours(storyPartyOffers("We are TEST James Porter and TEST Linda Porter, a married couple living at 22 TEST Maple Drive, Oshawa, Ontario L1G 3T4 (James 905-555-0131, james.porter@test-mail.example; Linda 905-555-0132, linda.porter@test-mail.example).", empty));
  assert.equal(s1.street, "22 TEST Maple Drive", JSON.stringify(s1));
  assert.ok(!s1.phone && !s1.email, `two people's phones or emails were given to one: ${JSON.stringify(s1)}`);
});

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
