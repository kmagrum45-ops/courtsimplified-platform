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
 *   9. one row per party, whatever the order (the owner's live test of L-1, 27 Dec 2026, item 1): L-1's saved reading through
 *      page 1's starting record, its saves and page 2's Yes; a story name's Change opens the boxes of the row's kind; "Same
 *      address as Defendant 1" copies the address and phone; the title and the Forms header name every other party; and (item 2)
 *      "Who are you making the claim against?" is asked once, each answer ends in its own rows, and a business's "I don't
 *      know" whether it is incorporated is kept on its row, with no full legal name asked; and the question is asked even
 *      when the reading gives no business name (9g; Lane B's regression of 30 Dec 2026, R57).
 *  10. every offer from the story quotes the sentence that holds it, never only its own value (R27, reg7 of 1 Jan 2027:
 *      T4's other party shown with no words of the story).
 *
 * WHAT FAILURE THIS CATCHES: a second copy of a party, a merged party, a detail asked after "I'm not sure", or a party
 * detail left in the story's facts.
 *
 * Run: npm run test:parties-record
 */
import assert from "node:assert/strict";
import { otherPartyOf } from "../../src/lib/case-system/caseFile/otherParty";
import { answeredInIntake, caseFileOf, followAnswer, heldOtherName, CASE_FILE_SECTION, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { withoutContactBlocks, againstQuestionOf, withAgainstChosen, asksIncorporated, businessNameOnly, type AgainstQuestion, type AgainstChoice, readParties, detailStatus, detailsToAsk, partyName, peopleOf, personAbout, personAddress, personName, personTitleLine, storyPartyOffers, storyWithoutPartyDetails, startConflicts, withoutStartHeld, nameBoxesOfOffer, offersOfParty, withAllConfirmed, withHeldOtherName, withHeldYourName, withNameParts, withSameAddressAs, withStartLocation, type CasePerson, type PartiesRecord, type PartyOffer, withOfferDeclined, withSentenceQuote, withStoryPartiesHeld, withTypedUnmarked } from "../../src/lib/case-system/parties/parties";
import { partiesToConfirmOf, storyPartyOffersOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { pageTwoConfirmOffers } from "../../src/lib/case-system/flow/pageTwoParties";
import { writeParties, type CaseWriteRecovery } from "../../app/_components/caseWrite";
import { locationOf } from "../../src/lib/case-system/intakeStory";
import { namesTogether } from "../../src/lib/case-system/caseFile/otherParty";
import { caseTitleOf, partiesTitle } from "../../src/lib/case-system/caseFile/caseTitleOf";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import path from "node:path";
import { R_5_06_BUSINESS_NAME } from "../../src/lib/case-system/stage-map/citations";
import { partiesRecordOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { readFileSync, readdirSync } from "node:fs";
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

// 9. One row per party, whatever the order (the owner's live test of L-1, 27 Dec 2026, item 1: "Adding, changing or confirming
// a party never splits a row, blanks a name, copies a person into a new row, or moves an address or business name to another
// row"). L-1's saved real reading, through the site's own pieces: page 1's starting record (an empty Defendant 1), its saves
// (caseWrite.ts writeParties), the offers each entry shows (parties.ts offersOfParty) and page 2's one "Yes, this is right"
// (partiesToConfirmOf, pageTwoConfirmOffers, withAllConfirmed). Each order of "type the address in Defendant 1's boxes", "Add
// another defendant" and "Yes" ends with Mike's name, business name and address in one row, and no other row holding any.
{
  const l1Story = savedStories().find((story) => story.id === "L-1");
  const asked: (AgainstQuestion | null)[] = [];
  const runOrder = (order: readonly ("address" | "add" | "yes" | "same" | AgainstChoice | "unknown" | "against-unknown")[]) => {
    // Page 1's starting record: the saved reading without the owner's own Parties step answers (its "parties" given entries,
    // which savedCase.ts applies), since each order below types those answers itself.
    const reading = l1Story!.readings[0];
    const built = buildSavedCase(l1Story!, { ...reading, given: reading.given.filter((given) => given.where !== "parties") }, { confirm: false });
    const master = built.master as Record<string, any>;
    const cp = master.intakeCheckpoint;
    const sections = cp.sections as Record<string, any>;
    const recovery = { read: (s: string, k: string) => sections[s]?.[k], put: (s: string, k: string, v: unknown) => { sections[s] = { ...(sections[s] ?? {}), [k]: v }; }, getReview: () => ({ checkpoint: cp }), getSavedMaster: () => master } as unknown as CaseWriteRecovery;
    let n = 0;
    const newId = () => `n${++n}`;
    const latest = (): PartiesRecord => {
      const now = caseFileOf(cp, master as never);
      const list = now.parties.list.map((party) => ({ ...party, details: { ...party.details }, unsure: [...party.unsure] }));
      if (!list.some((party) => party.you)) list.unshift({ id: "you", you: true, side: "yours", details: {}, unsure: [] });
      if (!list.some((party) => party.side === "other")) list.push({ id: "d1", side: "other", details: {}, unsure: [] });
      return { version: 1, list: withNameParts(withHeldYourName(withHeldOtherName(withStartLocation(list, { location: locationOf(sections), answered: answeredInIntake(sections) }), heldOtherName(now)), null)), declined: sections.caseFile?.parties?.declined ?? [] };
    };
    const save = (change: (record: PartiesRecord) => PartiesRecord) => writeParties(recovery, change(latest()));
    save((record) => ({ ...record, list: record.list.map((party) => (party.id === "d1" ? { ...party, kind: "person", kindFrom: "story" } : party)) }));
    const shown: string[] = [];
    for (const step of order) {
      if (step === "address") save((record) => ({ ...record, list: record.list.map((party) => (party.id === "d1" ? { ...party, details: { ...party.details, street: "310 TEST Industrial Avenue, Unit 4", city: "Ottawa", province: "ON", postalCode: "K1G 0Z4" } } : party)) }));
      if (step === "add") {
        save((record) => ({ ...record, list: [...record.list, { id: "d2", side: "other", details: {}, unsure: [] }] }));
        const record = latest();
        const offers = storyPartyOffersOf(caseFileOf(cp, master as never), sections, true, "small-claims", record);
        const second = record.list.find((party) => party.id === "d2")!;
        shown.push(...offersOfParty(record, offers, second).map((offer) => `${offer.detail}:${offer.value}`));
      }
      if (step === "person" || step === "business" || step === "both" || step === "against-unknown") {
        const record = latest();
        const question = againstQuestionOf(record, storyPartyOffersOf(caseFileOf(cp, master as never), sections, true, "small-claims", record));
        asked.push(question);
        if (question) save((current) => withAgainstChosen(current, question, step === "against-unknown" ? "unknown" : step, newId));
      }
      if (step === "same") save((record) => { const others = record.list.filter((party) => party.side === "other"); return others.length > 1 ? withSameAddressAs(record, others[1].id, others[0].id) : record; });
      if (step === "unknown") save((record) => ({ ...record, list: record.list.map((party) => (asksIncorporated(party) ? { ...party, incorporated: "unknown" as const } : party)) }));
      if (step === "yes") {
        const file = caseFileOf(cp, master as never);
        const toConfirm = partiesToConfirmOf(file, sections, true, "small-claims");
        writeParties(recovery, withAllConfirmed(toConfirm.record, pageTwoConfirmOffers(file, toConfirm), toConfirm.people, newId));
      }
    }
    const record = latest();
    return { others: record.list.filter((party) => party.side === "other"), shown, after: againstQuestionOf(record, storyPartyOffersOf(caseFileOf(cp, master as never), sections, true, "small-claims", record)), saved: sections.caseFile?.parties };
  };
  check("9. L-1, every order of typing the address, adding a defendant and Yes: one row holds Mike's name, business name and address; no row is split, blanked or copied", () => {
    assert.ok(l1Story, "L-1 is not saved");
    for (const order of [["address", "yes"], ["address", "add", "yes"], ["add", "address", "yes"], ["yes", "address"], ["yes", "add", "address"]] as const) {
      const { others, shown } = runOrder(order);
      const said = `${order.join(" > ")}: ${JSON.stringify(others.map((party) => ({ name: partyName(party), ...party.details })))}`;
      const mike = others.filter((party) => partyName(party) === "TEST Mike Doyle");
      assert.equal(mike.length, 1, `Mike in ${mike.length} rows; ${said}`);
      assert.equal(mike[0].details.street, "310 TEST Industrial Avenue, Unit 4", `Mike has no address; ${said}`);
      assert.equal(mike[0].details.alsoKnownAs, "TEST Brightline Renovations", `Mike's business name left his row; ${said}`);
      assert.ok(others.every((party) => party === mike[0] || (!partyName(party) && !Object.values(party.details).some(Boolean))), `another row holds a name or a detail; ${said}`);
      assert.deepEqual(shown, [], `Defendant 2 was offered Mike's details: ${shown.join(", ")}`);
    }
  });

// 9d. "X of Y" (the owner's live test of L-1, 27 Dec 2026, item 2): page 1 asks once whom the claim is against (the person,
  // using the business name too; the business; both), and a business is asked whether it is incorporated, with "I don't know".
  check("9d. L-1: \"Who are you making the claim against?\" is asked once; each answer, in each order, ends in its rows; a business's \"I don't know\" asks no full legal name", () => {
    assert.ok(l1Story, "L-1 is not saved");
    const each: [readonly ("address" | "add" | "yes" | "same" | AgainstChoice | "unknown" | "against-unknown")[], string[]][] = [
      [["both", "address", "same", "unknown", "yes"], ["TEST Mike Doyle", "TEST Brightline Renovations"]],
      [["address", "both", "same", "unknown", "yes"], ["TEST Mike Doyle", "TEST Brightline Renovations"]],
      [["add", "both", "address", "same", "unknown", "yes"], ["TEST Mike Doyle", "TEST Brightline Renovations"]],
      [["address", "person", "yes"], ["TEST Mike Doyle"]],
      // "I don't know" (R84, owner 29 Dec 2026): accepted, the business name kept on Mike's entry (owner, 27 Dec 2026 night).
      [["address", "against-unknown", "yes"], ["TEST Mike Doyle"]],
      [["against-unknown", "address", "yes"], ["TEST Mike Doyle"]],
      [["address", "business", "unknown", "yes"], ["TEST Brightline Renovations"]],
      [["business", "address", "yes"], ["TEST Brightline Renovations"]],
    ];
    for (const [order, names] of each) {
      asked.length = 0;
      const { others, after, saved } = runOrder(order);
      const said = `${order.join(" > ")}: ${JSON.stringify(others.map((party) => ({ name: partyName(party), kind: party.kind, incorporated: party.incorporated, ...party.details })))}`;
      const first = asked[0];
      assert.ok(first && first.name.value === "TEST Mike Doyle" && first.business.value === "TEST Brightline Renovations", `not asked on page 1; ${said}`);
      assert.equal(after, null, `asked again after the answer; ${said}`);
      assert.deepEqual(others.map((party) => partyName(party)), names, `the rows; ${said}`);
      for (const party of others) assert.equal(party.details.street, "310 TEST Industrial Avenue, Unit 4", `${partyName(party)} has no address; ${said}`);
      const mike = others.find((party) => partyName(party) === "TEST Mike Doyle");
      if (mike) assert.ok(mike.kind === "person" && mike.details.alsoKnownAs === "TEST Brightline Renovations", `Mike is not the person using the business name; ${said}`);
      const business = others.find((party) => partyName(party) === "TEST Brightline Renovations");
      if (business) {
        assert.ok(business.kind === "company" && !business.details.alsoKnownAs, `Brightline is not its own business row; ${said}`);
        if (order.includes("unknown")) {
          assert.ok(business.incorporated === "unknown" && businessNameOnly(business) && !asksIncorporated(business), `"I don't know" was not kept on Brightline's row; ${said}`);
          assert.equal(readParties(saved)?.list.find((party) => party.id === business.id)?.incorporated, "unknown", "the saved record lost \"I don't know\"");
        } else assert.ok(asksIncorporated(business), `Brightline is not asked whether it is incorporated; ${said}`);
      }
    }
    // A business whose name says it is a company is not asked ("Inc."), nor is a business the record already holds.
    const offer = (detail: PartyOffer["detail"], value: string): PartyOffer => ({ key: `other:1:${detail}`, party: "other:1", partyName: "TEST Mike Doyle", detail, value, quote: "", kind: "person" });
    const blank: PartiesRecord = { version: 1, declined: [], list: [{ id: "d1", side: "other", details: {}, unsure: [] }] };
    assert.equal(againstQuestionOf(blank, [offer("fullName", "TEST Mike Doyle"), offer("alsoKnownAs", "TEST Brightline Renovations Inc.")]), null, "asked for an Inc.");
    assert.ok(againstQuestionOf(blank, [offer("fullName", "TEST Mike Doyle"), offer("alsoKnownAs", "TEST Brightline Renovations")]));
    assert.ok(!asksIncorporated({ id: "x", side: "other", kind: "company", details: { companyName: "TEST Brightline Renovations Ltd." }, unsure: [] }), "asked whether a Ltd. is incorporated");
    assert.equal(readParties({ version: 1, declined: [], list: [{ id: "x", side: "other", kind: "company", details: {}, unsure: [], incorporated: "maybe" }] }), null, "an unknown answer was read");
    // The rule shown with the question is the regulation's own words (test:citations reads it back out of the saved text).
    assert.equal(R_5_06_BUSINESS_NAME.pinpoint, "r. 5.06 (1)");
    const step = readFileSync(path.join(process.cwd(), "app/_components/PartiesStep.tsx"), "utf8");
    assert.ok(/againstQuestionOf\(record, offers\)/.test(step) && /withAgainstChosen\(current, against, choice, newId\)/.test(step) && /R_5_06_BUSINESS_NAME\.quote/.test(step), "page 1 does not ask the question through the one owner");
    // R84: the four answers are drawn, "I don't know" among them, each through withAgainstChosen.
    for (const choice of ["person", "business", "both", "unknown"]) assert.ok(new RegExp(`data-testid="parties-against-${choice}"[^>]*onClick=\\{\\(\\) => chooseAgainst\\("${choice}"\\)\\}`).test(step), `page 1 draws no "${choice}" answer`);
  });
  // 9g. The business name does not hang on the reading's chance (Lane B's 96-line regression of 30 Dec 2026, R57, production
  // 53f99672c: one reading of L-1 gave "TEST Brightline Renovations" as Mike's business name, the next did not, and page 1
  // never asked whom the claim is against, so Brightline was never a defendant). L-1's saved reading WITHOUT its business
  // name, through the site's own pieces and the owner's own Parties step answers (sue both): the question is still asked
  // (readingStated.ts businessNamesAfterOf reads "TEST Mike Doyle of TEST Brightline Renovations") and both are defendants.
  check("9g. L-1 with no business name in the reading: page 1 still asks whom the claim is against, and the owner's \"both\" makes two defendants", () => {
    assert.ok(l1Story, "L-1 is not saved");
    const reading = l1Story!.readings[0];
    const stated = (reading.stated as { fact: string }[]).filter((entry) => entry.fact !== "otherPartyBusinessName");
    assert.ok(stated.length < (reading.stated as unknown[]).length, "the saved L-1 reading has no business name to take out");
    const built = buildSavedCase(l1Story!, { ...reading, stated } as typeof reading);
    assert.deepEqual(built.refused, [], "a Parties step answer could not be applied");
    const others = built.own.parties.list.filter((party) => party.side === "other");
    assert.deepEqual(others.map((party) => partyName(party)), ["TEST Mike Doyle", "TEST Brightline Renovations"], "the defendants");
    assert.equal(others[0].details.alsoKnownAs, "TEST Brightline Renovations", "Mike's business name");
  });
}

check("9a. a story name's Change opens the boxes of the row's kind (item 1 of L-1: a company row's name box, never a person's it does not draw)", () => {
  const offer = { key: "k", party: "other:1", detail: "fullName", value: "TEST Mike Doyle", quote: "", kind: "person" } as PartyOffer;
  assert.deepEqual(nameBoxesOfOffer(offer, "company"), { companyName: "TEST Mike Doyle" });
  assert.deepEqual(nameBoxesOfOffer(offer, "person"), { firstName: "TEST Mike", lastName: "Doyle" });
  assert.deepEqual(nameBoxesOfOffer({ ...offer, detail: "companyName", value: "Stoneline Concrete Ltd.", kind: "company" }), { companyName: "Stoneline Concrete Ltd." }, "without a row kind, a company's name stays its company box");
});

check("9b. \"Same address as Defendant 1\" copies the address and the phone, each its own after that (item 3 of L-1)", () => {
  const record: PartiesRecord = { version: 1, declined: [], list: [
    { id: "a", side: "other", kind: "person", details: { fullName: "TEST Mike Doyle", street: "310 TEST Industrial Avenue, Unit 4", city: "Ottawa", province: "ON", postalCode: "K1G 0Z4", phone: "613-555-0193", email: "mike@test-mail.example" }, unsure: [] },
    { id: "b", side: "other", kind: "company", details: { companyName: "TEST Brightline Renovations" }, unsure: ["phone"] },
  ] };
  const after = withSameAddressAs(record, "b", "a").list.find((party) => party.id === "b")!;
  assert.deepEqual({ street: after.details.street, city: after.details.city, province: after.details.province, postalCode: after.details.postalCode, phone: after.details.phone }, { street: "310 TEST Industrial Avenue, Unit 4", city: "Ottawa", province: "ON", postalCode: "K1G 0Z4", phone: "613-555-0193" });
  assert.equal(after.details.companyName, "TEST Brightline Renovations", "the name changed");
  assert.equal(after.details.email, undefined, "more than the address and phone was copied");
  assert.deepEqual(after.unsure, [], "a copied detail stayed \"not sure\"");
  assert.deepEqual(withSameAddressAs(record, "a", "a"), record);
});

check("9c. every page names every other party as a sentence says them (item 4 of L-1): the Forms header and the case title", () => {
  assert.equal(namesTogether(["A"]), "A");
  assert.equal(namesTogether(["TEST Mike Doyle", "TEST Brightline Renovations"]), "TEST Mike Doyle and TEST Brightline Renovations");
  assert.equal(namesTogether(["A", "B", "C"]), "A, B and C");
  const parties = { version: 1, declined: [], list: [
    { id: "a", side: "other", kind: "person", details: { fullName: "TEST Mike Doyle" }, unsure: [] },
    { id: "b", side: "other", kind: "company", details: { companyName: "TEST Brightline Renovations" }, unsure: [] },
  ] };
  assert.equal(partiesTitle(parties, "small-claims"), "Your case with TEST Mike Doyle and TEST Brightline Renovations");
  const page = readFileSync(path.join(process.cwd(), "app/_components/OtherPartySuggestion.tsx"), "utf8");
  // "Their address" reads the one reader, which lists every other party's address by name (storyLines.ts heldOtherAddresses;
  // the owner's batch of 28 Dec 2026, item 5; its values for L-1 are checked in test:case-file-details 7).
  const lines = readFileSync(path.join(process.cwd(), "src/lib/case-system/caseFile/storyLines.ts"), "utf8");
  assert.ok(/heldOtherAddresses\(file\)/.test(page) && /export function heldOtherAddresses[\s\S]*?other\.list\.flatMap\(\(party\) => \(addressLine\((?:own\()?party\)?\) \? \[\{ name: partyName\(party\)/.test(lines), "\"Their address\" no longer lists every other party's address");
});

// The owner's top priority of 28 Dec 2026: one entry per party from the moment the story is read, the story's name and details
// on it marked "from your story, not yet confirmed" (Party.fromStory) until page 2's Yes; a detail typed goes on the same entry.
check("9f. the story's party is held on its one entry from the first reading, marked the story's until Yes or the person's own typing", () => {
  let n = 0;
  const ids = () => `t-${++n}`;
  const quote = "TEST Acme Inc., email desk@acme-test.example, sold me";
  const offers: PartyOffer[] = [
    { key: "other:1:companyName", party: "other:1", kind: "company", detail: "companyName", value: "TEST Acme Inc.", quote },
    { key: "other:1:email", party: "other:1", partyName: "TEST Acme Inc.", detail: "email", value: "desk@acme-test.example", quote },
  ];
  const start: PartiesRecord = { version: 1, declined: [], list: [{ id: "you", you: true, side: "yours", details: {}, unsure: [] }] };
  const held = withStoryPartiesHeld(start, offers, ids);
  const theirs = held.list.filter((party) => party.side === "other");
  assert.equal(theirs.length, 1, "one entry for the one party");
  assert.equal(theirs[0].details.companyName, "TEST Acme Inc.");
  assert.equal(theirs[0].details.email, "desk@acme-test.example");
  assert.deepEqual([...(theirs[0].fromStory ?? [])].sort(), ["companyName", "email"], "both marked the story's");
  assert.deepEqual(withStoryPartiesHeld(held, offers, ids), held, "held once: a second reading adds nothing");
  assert.deepEqual(readParties(JSON.parse(JSON.stringify(held)))?.list.find((party) => party.side === "other")?.fromStory?.sort(), ["companyName", "email"], "the saved record keeps the marks");
  // A detail typed on page 1 goes on the same entry, the person's own.
  const typedPhone = { ...held, list: held.list.map((party) => (party.side === "other" ? { ...party, details: { ...party.details, phone: "613-555-0100" } } : party)) };
  assert.ok(!withTypedUnmarked(held, typedPhone).list.find((party) => party.side === "other")?.fromStory?.includes("phone"), "a typed detail is never the story's");
  // Typed over, the story's email is the person's; the name stays the story's.
  const typedEmail = { ...held, list: held.list.map((party) => (party.side === "other" ? { ...party, details: { ...party.details, email: "office@acme-test.example" } } : party)) };
  assert.deepEqual(withTypedUnmarked(held, typedEmail).list.find((party) => party.side === "other")?.fromStory, ["companyName"]);
  // Yes clears every mark and keeps every value; No takes the story's value off the entry.
  const confirmed = withAllConfirmed(held, offers, [], ids);
  assert.ok(confirmed.list.every((party) => !party.fromStory), "Yes leaves a mark");
  assert.equal(confirmed.list.find((party) => party.side === "other")?.details.email, "desk@acme-test.example");
  assert.equal(withOfferDeclined(held, offers[1]).list.find((party) => party.side === "other")?.details.email, undefined, "No leaves the story's email on the entry");
  // While the entry's name is the story's, the case holds no confirmed other party: the entry is listed, waiting.
  const file = { parties: { list: held.list }, otherParty: { state: "ask" } } as unknown as Parameters<typeof otherPartyOf>[0];
  const other = otherPartyOf(file);
  assert.equal(other.held, false, "a name the story gave is not the person's yet");
  assert.equal(other.list.length, 1, "the waiting entry is listed, so its typed details show");
});

// The owner, 27 Dec 2026, night, item 3: live L-1's case page said "Your case with TEST Mike Doyle" (CaseHomeContext.tsx caseTitle
// read the first name, otherPartyOfMaster), and the dashboard's saved title (factRecord.ts) took names[0]. Every title made from
// who the case is with goes through the one rule (titleNamesOf), on every page that shows it. Since 31 Dec 2026 the one
// title builder (caseFile/caseTitleOf.ts caseTitleOf) takes the owner's answer itself, never a name in words, so it applies
// that rule to every title; no other file words a title.
check("9d. no case title is made from the first other party alone: the one title builder names every other party that fits", () => {
  const two = { settled: false, names: ["TEST Mike Doyle", "TEST Brightline Renovations"], together: "TEST Mike Doyle and TEST Brightline Renovations" };
  assert.equal(caseTitleOf(two, "small-claims"), "Your case with TEST Mike Doyle and TEST Brightline Renovations");
  const builders = (dir: string): string[] => readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : builders(file);
    return /\.(ts|tsx)$/.test(entry.name) && /`Your case with \$\{/.test(readFileSync(path.join(process.cwd(), file), "utf8")) ? [file] : [];
  });
  assert.deepEqual([...builders("app"), ...builders("src")], ["src/lib/case-system/caseFile/caseTitleOf.ts"], "a second place words the case title");
});

// The owner's Chrome test of 28 Dec 2026, item E: M-1's company address block, written inside the sentence that tells the
// estimate, printed its postal code and email in Form 7A's reasons. The block goes; the story's own facts stay.
check("9e. a party's address block inside a sentence is taken out of the reasons; a street told as part of what happened stays", () => {
  assert.equal(withoutContactBlocks("On August 20, 2026, TEST Rideau Movers Inc., 2250 TEST Walkley Road, Unit 6, Ottawa, Ontario K1G 3T4, email bookings@rideaumovers-test.example, gave me a written estimate, number E-4471, of $1,850.00 including HST to move me from 77 TEST Bank Street, Unit 3, to my new home."),
    "On August 20, 2026, TEST Rideau Movers Inc. gave me a written estimate, number E-4471, of $1,850.00 including HST to move me from 77 TEST Bank Street, Unit 3, to my new home.");
  // A short company name reads like a place: the block never starts at the name.
  assert.equal(withoutContactBlocks("On May 3, 2026, Acme Inc., 12 TEST Main Street, Toronto, Ontario M5V 1A1, sold me a sofa for $900."), "On May 3, 2026, Acme Inc. sold me a sofa for $900.");
  assert.equal(withoutContactBlocks("I paid TEST Bob Smith, phone 613-555-0100, $200 on June 1, 2026."), "I paid TEST Bob Smith $200 on June 1, 2026.");
  // Negative control: no postal code, phone or email, so nothing is taken out.
  const moved = "On June 1, 2026, I moved from 12 TEST Elm Street, Ottawa, to Kingston.";
  assert.equal(withoutContactBlocks(moved), moved);
  assert.ok(!/K1G 3T4|bookings@/.test(storyWithoutPartyDetails("On August 20, 2026, TEST Rideau Movers Inc., 2250 TEST Walkley Road, Ottawa, Ontario K1G 3T4, email bookings@rideaumovers-test.example, gave me a quote for $1,850.")), "the reasons' one reader keeps the block");
});

// 10. R27 (regression run reg7, 1 Jan 2027): T4's page 2 showed "THE OTHER PARTY TEST Daniel Kovac (from your story, not yet
// confirmed)" with no words of the story: the name's offer carried only the name as its quote, which page 2 counts as already
// on the line. Every offer from the story quotes the sentence that holds it, never only its own value; an offer from the
// start or an answer keeps its own words.
check("10. R27: every story offer quotes its sentence, never only its own value (names, phones, emails, the reading's name)", () => {
  const bare = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const onlyValue = (offer: PartyOffer) => (!offer.from || offer.from === "story") && ` ${bare(offer.value)} `.includes(` ${bare(offer.quote)} `);
  const chrome = storyPartyOffers(CHROME_FORMS_STORY, { version: 1, list: [], declined: [] });
  assert.ok(chrome.length > 0, "the Chrome story gives offers");
  assert.deepEqual(chrome.filter(onlyValue).map((offer) => `${offer.detail}: ${offer.quote}`), []);
  const T4_LINE = "I am suing TEST Daniel Kovac, who runs a fencing business under the name TEST Kovac Fencing.";
  const named = storyPartyOffers(`The fence fell down in July. ${T4_LINE}`, { version: 1, list: [], declined: [] }, { value: "TEST Daniel Kovac", quote: "TEST Daniel Kovac" });
  const name = named.find((offer) => offer.party === "other:1" && offer.detail === "fullName");
  assert.ok(name, "the reading's name is offered");
  assert.equal(name!.quote, T4_LINE, "the name quotes the sentence that names him");
  // Negative controls: a quote that is already a sentence is kept as it is; an answer's own words are kept.
  const withSentence: PartyOffer = { key: "k", party: "other:1", detail: "fullName", value: "TEST Daniel Kovac", quote: "Daniel built the fence in May." };
  assert.equal(withSentenceQuote(withSentence, `Daniel built the fence in May. ${T4_LINE}`).quote, withSentence.quote, "a quote that is a sentence is kept");
  const typed: PartyOffer = { key: "k", party: "other:1", detail: "city", value: "Barrie", quote: "Barrie", from: "answer" };
  assert.equal(withSentenceQuote(typed, "He lives in Barrie.").quote, "Barrie", "an answer's own words are kept");
  assert.ok(onlyValue({ key: "k", party: "other:1", detail: "phone", value: "613-555-0100", quote: "613-555-0100" }), "the check sees a bare quote");
  assert.ok(!onlyValue({ key: "k", party: "other:1", detail: "city", value: "Ottawa", quote: "Ottawa", from: "answer" }), "an answer's own words are not a story quote");
});

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
