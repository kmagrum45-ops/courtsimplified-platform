/**
 * THE FOUR DRAFTS READ THE PARTIES AND FACTS FROM THE CASE RECORD (site owner, 14 Nov 2026, rules 7 and 8; Chrome forms
 * test on #550, rows 5 and 11 to 13: the Plaintiff's Claim draft said "Plaintiff name not entered" and "Defendant name
 * not entered" and listed the site's questions as numbered facts; "Your story" held the site's questions; the affidavit
 * outline and the chronology said nothing was recorded, though October 4, 2026 was confirmed).
 *
 * The drafts as the Drafts tab makes them (drafts/recordDrafts.ts draftsOfRecord), from Chrome's story as the case
 * record holds it: the parties saved in the Parties step, the home page's questions recorded as asked, the amount, the
 * date and what the person wants. What it asserts, with no browser, model or database:
 *   1. the Plaintiff's Claim draft names every party from the record, each its own line, and says "not entered" for
 *      nothing the person gave; a second defendant is never merged into the first ("(Test Manager)");
 *   2. no draft holds one of the site's questions or an analysis note; no draft but "Your story" holds a sentence that only
 *      gives party details, and "Your story" holds the person's story as they wrote it, every sentence (the owner's round of
 *      25 Dec 2026, item 1: "never drop 'My name is…' or 'I am suing…'", which replaced the party-detail rule for that draft);
 *   3. no draft cuts the person's story into numbered sentences ("1. October 4, 2026"): "Your story" has no numbered line,
 *      and the Plaintiff's Claim draft's numbered lines are exactly Form 7A's numbered paragraphs (forms/claimReasons.ts;
 *      site owner, 23 Dec 2026: "proper numbered paragraphs like a lawyer would do"), 1, 2, 3 in order, never one a sentence;
 *   4. "Your story" lists who is involved from the record, the date the record holds and what the person wants;
 *   5. the affidavit outline says who the person is (their name and address from the record) and what happened in their
 *      own words, not "Nothing is recorded";
 *   6. the chronology holds the date the record holds (October 4, 2026), even with an empty Timeline tab;
 *   7. the amounts: $5,468.45, and $5,000, $450 and $18.45, the same in every draft that shows them.
 * Round of 15 Dec 2026, A2 (places list docs/status/places/fix-drafts-from-record.md):
 *   8. the Chronology's one list (recordDrafts.ts draftEntries): the timeline entries, each document of the evidence record
 *      whose date the person confirmed, by exhibit number, label and date or range in words, never a file name, and the
 *      record's dates on days no other entry has; the Drafts tab's count is that list's length, and the Chronology shows
 *      each entry, no more, no fewer;
 *   9. no record date is a line with nothing after its label; each is named by its label on every screen (factLabels.ts),
 *      never "Served on"; one read from the story carries the sentence;
 *  10. the Affidavit outline's "Documents you refer to" lists the record's documents;
 *  11. "What you want" in "Your story": the story's value marked "(from your story, not yet confirmed)" until confirmed;
 *      the Form 7A draft keeps the person's own answer only;
 *  12. "Who is involved" lists the party the person's own claim is against (saved on page 1);
 *  13. the Drafts page builds no entry from a document, hands the record a date only once the person confirmed it, and
 *      counts draftEntries.
 * Round of 15 Dec 2026, A3 (docs/status/places/fix-drafts-per-step.md; T2 had no draft for her step or her own claim):
 *  14. the drafts a step and side offer (recordDrafts.ts stepDraftsOf): the List of Proposed Witnesses (Form 13A) when
 *      the stage map lists it for the step, the Defendant's Claim (Form 10A) on the own-claim yes; Small Claims only;
 *  15. the witness list: the parties, then the form's two lists, nobody put on them for the person;
 *  16. the Defendant's Claim: whom it is against as answered (else the story's name, marked), the reasons and amount as
 *      the person answered them, never the defence's words;
 *  17. the Drafts page offers exactly stepDraftsOf and rebuilds both kinds from the case;
 *  18. "What you want" in "Your story" reads the fact that applies (the person being sued in Small Claims: their outcome),
 *      and says "Not given yet" when nothing is held, never an empty part (live run 49634758826: T2 empty).
 * Round of 18 Dec 2026, A4 (docs/status/places/fix-drafts-office-claim-number-a4.md):
 *  19. the Defendant's Claim draft gives the claim number (claimNumber.ts claimNumberOf) and the full details page 1 saved
 *      for the party of the person's own claim; the Plaintiff's Claim draft gives the court office (courtCity.ts), with the
 *      address and phone the courts' own list gives; none held, the form boxes' own words.
 * Round of 18 Dec 2026, A2 (docs/status/places/fix-affidavit-first-person-a2.md):
 *  20. the affidavit outline states each entry the Chronology lists (dated documents included) in the first person: a
 *      story event by the story's own sentence, a log entry as "I received this from ...: <their words>", a date the record
 *      holds by the story's sentence or its first-person words; a title and its detail are never run together.
 *
 * WHAT FAILURE THIS CATCHES: a draft built from its own copy of the answers instead of the case record; drafts that name
 * documents by file name ("Exhibit 1: A2-online-ad.pdf"), count one number and show another (T1: 6 and 5), leave "What you
 * want" empty beside the case page's own line, or leave out a party the person named (owner's Chrome tests, 15 Dec 2026).
 *
 * Run: npm run test:drafts-from-record
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { affidavitEntries, affidavitOutlineOfRecord, chronologyOfRecord, claimDraftOfRecord, draftEntries, draftsOfRecord, ownClaimDraftOfRecord, recordDates, stepDraftsOf, witnessListDraftOfRecord, yourStoryOfRecord } from "../../src/lib/case-system/drafts/recordDrafts";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { claimParagraphsOf } from "../../src/lib/case-system/forms/claimReasons";
import { affidavitStatement, type CaseDraft, type TimelineEntry } from "../../src/lib/case-system/drafts/caseDrafts";
import { documentLine, documentName, evidenceRecordOf, type EvidenceDocumentIn } from "../../src/lib/case-system/evidence/evidenceRecord";
import { OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { FACT_LABEL } from "../../src/lib/case-system/copy/factLabels";
import { AFFIDAVIT_SAYS, OWN_CLAIM_PARTY_HEADING } from "../../src/lib/case-system/copy/flowCopy";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { CLAIM_NUMBER_QUESTION, claimNumberOf } from "../../src/lib/case-system/caseFile/claimNumber";
import { COURT_OFFICE_QUESTION, courtOfficeOf, heldSmallClaimsOffice } from "../../src/lib/case-system/caseFile/courtCity";
import { communicationTimeline, firstPersonLine, methodLabel } from "../../src/lib/case-workspace/communicationLog";
import type { FormContext } from "../../src/lib/case-system/forms/formMap";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import type { PartiesRecord } from "../../src/lib/case-system/parties/parties";

const ID = "00000000-0000-4000-8000-000000000614";
const NOW = new Date("2026-11-14T12:00:00Z");
const STORY =
  "On October 4, 2026 I slipped on a wet floor at the Circle K on Sample Road in Ottawa and fell. I want to claim $5,000 for pain and suffering, $450 in lost wages and $18.45 for medicine.\n\n" +
  "What injuries did the fall cause? A bruised hip and a sore back.\n\n" +
  "Do you know what caused the floor to be wet? Water leaking from under the milk fridge.\n\n" +
  "My name is Test Plaintiff, 12 Example Street, Ottawa ON K1A 0A1, phone 613-555-0100, email test.plaintiff@example.com. " +
  "I am suing Circle K Convenience Stores Ltd., 100 Sample Road, Ottawa ON K1B 0B1, and also the store manager, Test Manager, at the same address.";
const ASKED = ["What injuries did the fall cause?", "Do you know what caused the floor to be wet?"];
const PARTIES: PartiesRecord = {
  version: 1, declined: [],
  list: [
    { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Plaintiff", street: "12 Example Street", city: "Ottawa", province: "ON", postalCode: "K1A 0A1", phone: "613-555-0100", email: "test.plaintiff@example.com" }, unsure: [] },
    { id: "d1", side: "other", kind: "company", details: { companyName: "Circle K Convenience Stores Ltd.", street: "100 Sample Road", city: "Ottawa", province: "ON", postalCode: "K1B 0B1" }, unsure: [] },
    { id: "d2", side: "other", kind: "person", details: { firstName: "Test", lastName: "Manager", street: "100 Sample Road", city: "Ottawa", province: "ON", postalCode: "K1B 0B1" }, unsure: [] },
  ],
};
const checkpoint: Checkpoint = {
  version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
  sections: {
    situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } },
    story: { text: STORY },
    home: { understoodAnswers: ASKED.map((question) => ({ question, answer: "(answered)" })) },
    "small-claims": { input: { amountClaimed: "5468.45", whenHappened: "October 4, 2026", goal: "Payment of $5,000 for pain and suffering, $450 for lost wages and $18.45 for medicine." } },
    caseFile: { parties: PARTIES },
  } as never,
};
// What the old saved intake held (the drafts must not read it for parties or facts): Chrome's case, as saved.
const OLD_INTAKE = { facts: STORY, yourName: "", otherParty: "Circle K Convenience Stores Ltd. (Test Manager)", evidence: "" };

const text = (draft: CaseDraft) => draft.sections.map((part) => `${part.heading}\n${part.text}`).join("\n\n");
const part = (draft: CaseDraft, heading: RegExp) => draft.sections.find((item) => heading.test(item.heading))?.text ?? "";

let failed = 0;
const check = (name: string, run: () => void) => { try { run(); console.log(`PASS  ${name}`); } catch (error) { failed++; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n")[0]}`); } };

const drafts = draftsOfRecord(formContextOf(checkpoint), { timeline: [], intake: OLD_INTAKE, now: NOW });
const all = [drafts.claim, drafts.story, drafts.affidavit, drafts.chronology] as const;

check("1. the Plaintiff's Claim draft names every party from the record, each its own line; nothing given says 'not entered'", () => {
  const parties = part(drafts.claim, /Parties/);
  for (const name of ["Test Plaintiff", "12 Example Street", "Circle K Convenience Stores Ltd.", "100 Sample Road", "Test Manager"]) assert.ok(parties.includes(name), `${name} is not in the parties: ${parties}`);
  assert.ok(!/not entered/i.test(text(drafts.claim)), `"not entered" in: ${text(drafts.claim).split("\n").find((line) => /not entered/i.test(line))}`);
  assert.ok(!/\(Test Manager\)/.test(text(drafts.claim)), "the second defendant is merged into the first");
  const lines = parties.split("\n");
  assert.ok(lines.some((line) => /Circle K/.test(line) && !/Test Manager/.test(line)) && lines.some((line) => /Test Manager/.test(line) && !/Circle K/.test(line)), `the two defendants share a line: ${parties}`);
});
check("2. no draft holds a site question or an analysis note; only 'Your story' holds the party-detail sentences, as the story writes them", () => {
  for (const draft of all) {
    const words = text(draft);
    for (const question of ASKED) assert.ok(!words.includes(question), `${draft.title}: "${question}"`);
    const banned = draft === drafts.story ? /appears to involve|Amount was captured/ : /My name is|I am suing|appears to involve|Amount was captured/;
    assert.ok(!banned.test(words), `${draft.title}: ${words.split("\n").find((line) => banned.test(line))}`);
  }
  // "Your story" gives the person's story as written: every sentence, the ones that only give party details included.
  const told = text(drafts.story).replace(/\s+/g, " ");
  // (A line that opens with one of the site's questions, with the answer joined to it, is the site's, not the story field's:
  // every draft takes it out, personWords.ts personWordsOnly, 19 Nov 2026.)
  const sentences = STORY.split(/\n+/).filter((line) => !ASKED.some((question) => line.trim().startsWith(question)))
    .flatMap((line) => line.split(/(?<=[.!])\s+/)).map((sentence) => sentence.trim()).filter(Boolean);
  for (const sentence of sentences) assert.ok(told.includes(sentence), `${drafts.story.title} drops: "${sentence}"`);
  assert.ok(sentences.some((sentence) => sentence.startsWith("My name is")) && sentences.some((sentence) => sentence.startsWith("I am suing")), "the suite's story lost its party-detail sentences");
});
check("3. no draft cuts the story into numbered sentences: 'Your story' is never numbered; the claim draft's numbers are Form 7A's paragraphs", () => {
  const numberedLines = (draft: CaseDraft) => text(draft).split("\n").map((line) => line.trim()).filter((line) => /^\d+\.\s/.test(line));
  assert.deepEqual(numberedLines(drafts.story), [], `${drafts.story.title}: ${numberedLines(drafts.story).join(" | ")}`);
  const paragraphs = claimParagraphsOf(formContextOf(checkpoint));
  assert.ok(paragraphs.length >= 2, "the claim has no paragraphs");
  assert.deepEqual(numberedLines(drafts.claim), paragraphs.map((paragraph, index) => `${index + 1}. ${paragraph}`), "the claim draft's numbered lines are not Form 7A's paragraphs, in order");
  // A paragraph holds whole sentences of the person's story: the number is a paragraph's, and the sentence "I slipped ...
  // and fell." and what follows it never stand numbered alone as "1. October 4, 2026".
  assert.ok(!numberedLines(drafts.claim).some((line) => /^\d+\.\s+(?:On\s+)?[A-Z][a-z]+ \d{1,2},? \d{4}\.?$/.test(line)), "a date stands numbered alone");
});
check("4. 'Your story': who is involved, the date and what the person wants, from the record", () => {
  const who = part(drafts.story, /Who is involved/);
  for (const name of ["Test Plaintiff", "Circle K Convenience Stores Ltd.", "Test Manager"]) assert.ok(who.includes(name), `${name} missing: ${who}`);
  assert.ok(part(drafts.story, /When/).includes("October 4, 2026"), `when: ${part(drafts.story, /When/)}`);
  assert.ok(/\$5,000.*\$450.*\$18\.45/.test(part(drafts.story, /What you want/)), `wants: ${part(drafts.story, /What you want/)}`);
  // The story field only (site owner, 19 Nov 2026): the person's story is there, and no answer glued onto an old story.
  const happened = part(drafts.story, /What happened/);
  assert.ok(happened.includes("I slipped on a wet floor at the Circle K"), `the person's story is lost: ${happened}`);
  for (const answer of ["A bruised hip and a sore back.", "Water leaking from under the milk fridge."]) assert.ok(!happened.includes(answer), `an answer glued onto the story reads as the story: ${answer}`);
});
check("5. the affidavit outline says who the person is and what happened, in their words", () => {
  assert.ok(/Test Plaintiff/.test(part(drafts.affidavit, /About you/)) && /12 Example Street/.test(part(drafts.affidavit, /About you/)), `about you: ${part(drafts.affidavit, /About you/)}`);
  const happened = part(drafts.affidavit, /What happened/);
  assert.ok(!/Nothing is recorded/.test(happened) && /slipped on a wet floor/.test(happened), `what happened: ${happened}`);
});
check("6. the chronology holds the date the record holds, with an empty Timeline tab", () => {
  assert.ok(text(drafts.chronology).includes("October 4, 2026"), text(drafts.chronology));
  assert.ok(!/Nothing is recorded on your timeline yet/.test(text(drafts.chronology)), "said nothing is recorded");
});
check("7. the amounts are the same in every draft that shows them", () => {
  assert.ok(text(drafts.claim).includes("$5,468.45"), "the total is not in the claim draft");
  for (const draft of [drafts.claim, drafts.story]) for (const amount of ["$5,000", "$450", "$18.45"]) assert.ok(text(draft).includes(amount), `${draft.title} lacks ${amount}`);
  for (const draft of all) assert.ok(!/\$5,468\.4(?!5)|\$5468|\$18\.4(?!5)/.test(text(draft)), `${draft.title} shows an amount another way`);
});

// Round of 15 Dec 2026, A2.
const DOCS: EvidenceDocumentIn[] = [
  { id: "e1", label: "Online ad", type: "photo-or-screenshot", date: "2026-08-10", datePrecision: "day", exhibitNumber: 1, exhibitSuffix: null },
  { id: "e2", label: "", type: "invoice-receipt", date: "2026-09-09", datePrecision: "day", exhibitNumber: 2, exhibitSuffix: null },
  { id: "e3", label: "Texts with the seller", type: "email-or-text-message", date: "2026-08-10", datePrecision: "day", dateRangeEnd: "2026-09-10", exhibitNumber: null, exhibitSuffix: null },
  // A date the person has not confirmed reaches the record as none (the Drafts page hands it over so; check 13).
  { id: "e4", label: "Read but not checked", type: "invoice-receipt", date: null, datePrecision: "day", exhibitNumber: null, exhibitSuffix: null },
  { id: "e5", label: "No date yet", type: "invoice-receipt", date: null, exhibitNumber: null, exhibitSuffix: null },
];
const EVENTS: TimelineEntry[] = [
  { date: "2026-09-05", when: null, title: "The transmission failed and the car was towed", detail: null, source: "timeline" },
  { date: "2026-09-20", when: null, title: "I sent a demand letter", detail: null, source: "timeline" },
];
const blank = formContextOf(null);
const slot = (value: string, extra: Record<string, unknown> = {}) => ({ state: "answered", value, confirmed: true, ...extra });
const ctxWith = (file: Record<string, unknown>, held?: Record<string, unknown>): FormContext => ({ ...blank, file: { ...blank.file, ...file } as FormContext["file"], held: { ...blank.file, ...(held ?? file) } as FormContext["file"] });
const withDocs = { timeline: EVENTS, intake: {}, now: NOW, documents: DOCS };
const LABELS = Object.values(FACT_LABEL);

check("8. the Chronology's one list: timeline entries, confirmed dated documents by exhibit and label, never a file name; the count is what it shows", () => {
  const ctx = ctxWith({ whenHappened: slot("2026-08-15", { source: { kind: "story", quote: "I bought it on August 15 2026." } }), servedDate: slot("2026-09-05") });
  const entries = draftEntries(ctx, withDocs);
  const titles = entries.map((entry) => entry.title);
  for (const title of ["Exhibit 1: Online ad", "Exhibit 2: Invoice or receipt", "Texts with the seller", EVENTS[0].title, EVENTS[1].title]) assert.ok(titles.includes(title), `${title} missing: ${titles.join(" | ")}`);
  assert.ok(entries.some((entry) => entry.title === "Texts with the seller" && /August 10, 2026 to September 10, 2026/.test(entry.shown ?? "")), "the range is not in words");
  assert.ok(!titles.some((title) => /Read but not checked|No date yet|\.(pdf|jpe?g|png|docx?)$/i.test(title)), titles.join(" | "));
  assert.ok(titles.includes(FACT_LABEL.whenHappened) && !titles.includes(FACT_LABEL.servedDate), `a record date on a day no entry has is listed, one on an entry's day is not: ${titles.join(" | ")}`);
  assert.equal(entries.map((entry) => entry.date).join(), [...entries.map((entry) => entry.date)].sort().join(), "not in date order");
  assert.equal(chronologyOfRecord(ctx, withDocs).sections.length, entries.length, "the Chronology does not show the list the count counts");
});
check("9. no record date is a label alone or a line with nothing after it; labels from the one table, the story's sentence beside", () => {
  const ctx = ctxWith({ whenHappened: slot("2026-08-15", { source: { kind: "story", quote: "I bought it on August 15 2026." } }), servedDate: slot("2026-11-13"), conferenceDate: slot("") });
  const dates = recordDates(ctx);
  assert.ok(!dates.some((entry) => entry.title === FACT_LABEL.conferenceDate), `a date with no words is a line: ${JSON.stringify(dates)}`);
  assert.ok(dates.some((entry) => entry.title === FACT_LABEL.whenHappened && entry.detail === "“I bought it on August 15 2026.”"), JSON.stringify(dates));
  const story = part(yourStoryOfRecord(ctx, withDocs), /When/);
  assert.ok(story.split("\n").every((line) => !/:\s*$/.test(line)) && !/Served on/.test(story), story);
  for (const section of chronologyOfRecord(ctx, withDocs).sections) assert.ok(section.text.trim(), `an empty Chronology entry: ${section.heading}`);
  assert.ok(LABELS.includes(FACT_LABEL.servedDate));
});
check("10. the Affidavit outline lists the documents it refers to, by the one evidence record", () => {
  const ctx = ctxWith({});
  const documents = part(affidavitOutlineOfRecord(ctx, withDocs), /Documents you refer to/);
  assert.equal(documents, evidenceRecordOf(ctx.file, DOCS).documents.map(documentLine).join("\n"));
  assert.ok(/Exhibit 1: Online ad/.test(documents) && !/\.pdf/.test(documents), documents);
  // (A2, round of 18 Dec 2026) One statement per entry the outline states (affidavitEntries: the Chronology's entries, the
  // dated documents among them), never the timeline alone.
  const statements = part(affidavitOutlineOfRecord(ctx, withDocs), /What happened/).split("\n").filter(Boolean);
  assert.equal(statements.length, affidavitEntries(ctx, withDocs).length, statements.join(" | "));
});
check("11. 'What you want': the story's value marked not yet confirmed; the Form 7A draft keeps the person's own answer only", () => {
  const pending = ctxWith({}, { wants: slot("Payment of $4,500 for the transmission and towing", { confirmed: false, storyPending: { quote: "I want my $4,500." } }) });
  assert.equal(part(yourStoryOfRecord(pending, withDocs), /What you want/), "Payment of $4,500 for the transmission and towing (from your story, not yet confirmed)");
  assert.equal(part(yourStoryOfRecord(ctxWith({ wants: slot("$4,500") }), withDocs), /What you want/), "$4,500");
  assert.ok(/^Not given yet/.test(part(claimDraftOfRecord(pending, withDocs), /What you are asking for/)), part(claimDraftOfRecord(pending, withDocs), /What you are asking for/));
});
check("12. 'Who is involved' lists the party the person's own claim is against", () => {
  const ctx = ctxWith({ answers: { [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "Test Concrete Ltd." } });
  assert.ok(part(yourStoryOfRecord(ctx, withDocs), /Who is involved/).includes(`${OWN_CLAIM_PARTY_HEADING}: Test Concrete Ltd.`), part(yourStoryOfRecord(ctx, withDocs), /Who is involved/));
  assert.ok(!part(drafts.story, /Who is involved/).includes(OWN_CLAIM_PARTY_HEADING), "a line with no such party");
});
check("14. each moment once: a confirmed story event and the record's date for it are one Chronology entry, the time kept", () => {
  // Live run 49900388546 on #827 (T2, after "Yes, this is right"): "Settlement conference scheduled" beside the record's
  // conference day on February 9, 2027, and "Patio built" (July 2026) beside the record's July 2026 (day not given yet).
  const events: TimelineEntry[] = [
    { date: null, when: "July 2026", title: "Patio built", detail: null, source: "timeline" },
    { date: "2027-02-09", when: null, title: "Settlement conference scheduled", detail: null, source: "timeline" },
  ];
  const ctx = ctxWith({ whenHappened: slot("July 2026"), conferenceDate: slot("February 9, 2027 at 1:30 p.m.") });
  const held = recordDates(ctx);
  assert.ok(held.some((entry) => entry.date === "2027-02-09" && entry.time) && held.some((entry) => !entry.date && entry.when), `the record holds the two dates: ${JSON.stringify(held)}`);
  const entries = draftEntries(ctx, { timeline: events, intake: {}, now: NOW });
  assert.equal(entries.length, 2, JSON.stringify(entries));
  const conference = entries.find((entry) => entry.date === "2027-02-09");
  assert.ok(conference?.title === "Settlement conference scheduled" && conference.time, `the event keeps its words and gets the time: ${JSON.stringify(conference)}`);
  assert.ok(entries.some((entry) => entry.title === "Patio built"), JSON.stringify(entries));
  // With no entry on its day, the court day and its time are an entry of their own; a document on that day does not take the time.
  const alone = draftEntries(ctx, { timeline: [], intake: {}, now: NOW });
  assert.ok(alone.some((entry) => entry.date === "2027-02-09" && entry.time) && alone.some((entry) => !entry.date && entry.when), JSON.stringify(alone));
  const onlyDocument = draftEntries(ctx, { timeline: [], intake: {}, now: NOW, documents: [{ ...DOCS[0], date: "2027-02-09" }] });
  assert.ok(onlyDocument.some((entry) => entry.source === "timeline" && entry.date === "2027-02-09" && entry.time), JSON.stringify(onlyDocument));
  // A month the record holds is not taken by an event with a day in that month.
  const dayInMonth = draftEntries(ctx, { timeline: [{ date: "2026-07-15", when: null, title: "Deposit paid", detail: null, source: "timeline" }], intake: {}, now: NOW });
  assert.ok(dayInMonth.some((entry) => !entry.date && entry.when), JSON.stringify(dayInMonth));
});
check("13. the Drafts page builds no entry from a document and counts draftEntries", () => {
  const code = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
  const page = code("app/cases/[id]/drafts/page.tsx");
  assert.ok(!/originalName/.test(page) && !/source: "document"/.test(page), "the page builds its own document entries");
  assert.ok(/draftEntries\(recordCtx, recordGiven\(timeline \?\? \[\]\)\)\.length/.test(page) && !/recordDates\(/.test(page), "the count is not draftEntries");
  assert.ok(/dateConfirmedByUser \? doc : \{ \.\.\.doc, date: null, dateRangeEnd: null \}/.test(page), "the page hands the record a date the person has not confirmed");
  const drafts = code("src/lib/case-system/drafts/recordDrafts.ts");
  assert.ok(/chronologyDraft\(draftEntries\(ctx, given\)/.test(drafts), "the Chronology does not read draftEntries");
  assert.ok(!/"Served on"|"When it happened"/.test(drafts), "the drafts keep their own label for a date fact");
});

// Round of 15 Dec 2026, A3: the drafts for the person's side and step (places list docs/status/places/fix-drafts-per-step.md).
const T2_STEP = "defendant:awaiting-settlement-conference";
// The person (PARTIES' "you") being sued by Circle K and its manager: the parties as the case record's FormContext holds them.
const [YOU, ...SUING] = PARTIES.list;
const beingSued = (file: Record<string, unknown> = {}): FormContext => ({
  ...ctxWith({ area: "small-claims", court: slot("small-claims"), side: slot("responding"), parties: { recorded: true, list: PARTIES.list }, ...file }),
  sideKnown: true, plaintiffs: SUING, defendants: [YOU], yours: [YOU], others: SUING,
});
const kinds = (ctx: FormContext, step: string | null) => stepDraftsOf(ctx, step).map((draft) => draft.kind).join();

check("14. the drafts a step and side offer: Form 13A when the step lists it, Form 10A on the own-claim yes; Small Claims only", () => {
  assert.equal(kinds(beingSued({ defendantsClaim: slot("Yes") }), T2_STEP), "witness-list,own-claim", "T2: her step's witness list and her own claim");
  assert.equal(kinds(beingSued(), T2_STEP), "witness-list", "no own claim answered: no Form 10A");
  assert.equal(kinds(beingSued({ defendantsClaim: slot("No") }), T2_STEP), "witness-list", "a No offers no Form 10A");
  assert.equal(kinds(beingSued({ defendantsClaim: slot("Yes") }), null), "own-claim", "no step: the own claim only");
  const bringing = { ...ctxWith({ area: "small-claims", side: slot("bringing"), defendantsClaim: slot("Yes") }), sideKnown: true };
  assert.equal(kinds(bringing, "plaintiff:claim-drafted-not-filed"), "", "T1's step lists no 13A, and the person suing has no own claim");
  assert.equal(kinds(bringing, "plaintiff:awaiting-settlement-conference"), "witness-list", "either side's step listing 13A");
  assert.equal(kinds({ ...beingSued({ area: "family", defendantsClaim: slot("Yes") }) }, "family:both:case-conference-scheduled"), "", "the Family 13A is another form");
});
check("15. the witness list (Form 13A): the parties, then the form's two lists, nobody put on them for the person", () => {
  const draft = witnessListDraftOfRecord(beingSued(), withDocs);
  assert.equal(draft.kind, "witness-list");
  assert.deepEqual(draft.sections.map((section) => section.heading), ["Parties", "Your proposed witnesses", "Other persons with knowledge of the matter in dispute"]);
  assert.ok(/Circle K Convenience Stores Ltd\./.test(part(draft, /Parties/)), part(draft, /Parties/));
  for (const list of [/Your proposed witnesses/, /Other persons/]) assert.ok(/^Not entered yet\. For each person/.test(part(draft, list)), part(draft, list));
  // The witnesses and experts the person added on the Parties step are listed (BIG TEST 1, item 6; T3's values); a contact
  // person at a company is not a witness and is not listed; one with no name yet is not listed.
  const people = [
    { id: "w1", role: "witness" as const, details: { fullName: "TEST Martin Okafor", street: "50 TEST Maple Crescent", city: "Ottawa", province: "Ontario", postalCode: "K2C 3J7", phone: "613-555-0177" } },
    { id: "e1", role: "expert" as const, details: { fullName: "TEST Alan Ferreira", organisation: "TEST Ridgeback Contracting Ltd.", title: "General Contractor", street: "915 TEST Bank Street", city: "Ottawa", province: "Ontario", postalCode: "K1S 3W4", phone: "613-555-0123" } },
    { id: "c1", role: "contact" as const, details: { fullName: "Derek Holloway", title: "President" } },
    { id: "w2", role: "witness" as const, details: {} },
  ];
  const listed = part(witnessListDraftOfRecord(beingSued({ parties: { recorded: true, list: PARTIES.list, people } }), withDocs), /Your proposed witnesses/);
  assert.equal(listed, [
    // Saved as "Ontario", printed as its code "ON" (parties/province.ts; owner fix list 22 Dec 2026, item 7: one province, printed one way).
    "TEST Martin Okafor\nAddress: 50 TEST Maple Crescent, Ottawa, ON K2C 3J7\nPhone: 613-555-0177",
    "TEST Alan Ferreira (General Contractor, TEST Ridgeback Contracting Ltd.)\nAddress: 915 TEST Bank Street, Ottawa, ON K1S 3W4\nPhone: 613-555-0123",
  ].join("\n\n"));
});
check("16. the Defendant's Claim (Form 10A): whom it is against, the reasons and amount as the person answered, never the defence's words", () => {
  const answered = ownClaimDraftOfRecord(beingSued({ defendantsClaim: slot("Yes"), answers: { "sc-own-claim-for": "The concrete Test Concrete Ltd. supplied cracked in September 2026.", "sc-own-claim-amount": "2000", "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "Test Concrete Ltd." } }), withDocs);
  assert.equal(answered.kind, "own-claim");
  assert.equal(part(answered, /Reasons/), "The concrete Test Concrete Ltd. supplied cracked in September 2026.");
  assert.equal(part(answered, /How much/), "$2,000", "the amount as every screen shows it (formatRecordedAmount)");
  assert.ok(part(answered, /Parties/).includes("You (making this claim): Test Plaintiff") && part(answered, /Parties/).includes(`${OWN_CLAIM_PARTY_HEADING}: Test Concrete Ltd.`), part(answered, /Parties/));
  assert.ok(!part(answered, /Parties/).includes("Circle K"), "someone else: the person suing is not who the claim is against");
  const suing = ownClaimDraftOfRecord(beingSued({ defendantsClaim: slot("Yes"), answers: { "sc-own-claim-against": ownClaimChoice("other-party") } }), withDocs);
  assert.ok(part(suing, /Parties/).includes(`${OWN_CLAIM_PARTY_HEADING}: Circle K Convenience Stores Ltd.`), part(suing, /Parties/));
  const empty = ownClaimDraftOfRecord({ ...beingSued({ defendantsClaim: slot("Yes") }), reasons: "The patio was built to the plans." }, withDocs);
  assert.equal(part(empty, /Reasons/), "Not given yet: what happened, where and when.", "the defence's words became the own claim's reasons");
  assert.equal(part(empty, /How much/), "Not given yet: the amount of your own claim.");
  assert.ok(part(empty, /Parties/).endsWith("Not given yet: who your own claim is against."), part(empty, /Parties/));
});
check("17. the Drafts page offers exactly stepDraftsOf, and rebuilds both kinds from the case", () => {
  const page = readFileSync(path.join(process.cwd(), "app/cases/[id]/drafts/page.tsx"), "utf8");
  assert.ok(/stepDraftsOf\(recordCtx, stepId\)/.test(page) && /stepDrafts\.map\(/.test(page), "the page does not offer the step's drafts");
  assert.ok(/kind === "witness-list"\) return witnessListDraftOfRecord\(recordCtx, given\)/.test(page) && /kind === "own-claim"\) return ownClaimDraftOfRecord\(recordCtx, given\)/.test(page), "a saved draft of either kind is not rebuilt from the case");
  assert.ok(!/"13A"|"10A"/.test(page), "the page decides a form itself");
});
check("18. 'What you want' reads the fact that applies: the person being sued in Small Claims, their outcome; nothing held says so", () => {
  const wants = (ctx: FormContext) => part(yourStoryOfRecord(ctx, withDocs), /What you want/);
  assert.equal(wants(beingSued({ outcome: slot("The claim dismissed"), wants: slot("Not hers: wants does not apply to her") })), "The claim dismissed");
  const pending = beingSued();
  assert.equal(wants({ ...pending, held: { ...pending.file, outcome: slot("The claim dismissed", { confirmed: false, storyPending: { quote: "if anyone owes her it's Stoneline, not me" } }) } as FormContext["file"] }), "The claim dismissed (from your story, not yet confirmed)");
  assert.equal(wants(beingSued()), "Not given yet: what you want to happen.", "an empty part (live run 49634758826, T2)");
  assert.equal(wants(ctxWith({ court: slot("small-claims"), side: slot("bringing"), wants: slot("$4,500") })), "$4,500", "the person suing: wants, as before");
});

check("19. A4 (owner's round of 18 Dec 2026): the 10A draft gives the claim number and the own claim's party's full details; the 7A draft its court office", () => {
  const stoneline = { "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "TEST Stoneline Concrete Ltd.", [`${OWN_CLAIM_PARTY_ID}street`]: "12 Quarry Road", [`${OWN_CLAIM_PARTY_ID}city`]: "London", [`${OWN_CLAIM_PARTY_ID}province`]: "ON", [`${OWN_CLAIM_PARTY_ID}postalCode`]: "N6A 1A1", [`${OWN_CLAIM_PARTY_ID}phone`]: "519-555-0177", [`${OWN_CLAIM_PARTY_ID}email`]: "claims@stoneline.example" };
  const numbered = beingSued({ defendantsClaim: slot("Yes"), answers: { ...stoneline, [CLAIM_NUMBER_QUESTION]: "SC-26-0822" } });
  const full = ownClaimDraftOfRecord(numbered, withDocs);
  const parties = part(full, /Parties/);
  assert.ok(parties.includes(`${OWN_CLAIM_PARTY_HEADING}: TEST Stoneline Concrete Ltd.`) && /Address: 12 Quarry Road/.test(parties) && parties.includes("Phone: 519-555-0177") && parties.includes("Email: claims@stoneline.example"), parties);
  assert.ok(claimNumberOf(numbered.file).words.length > 0 && part(full, /Claim number/) === claimNumberOf(numbered.file).words, `the claim number from its one owner: ${part(full, /Claim number/)}`);
  const noNumber = ownClaimDraftOfRecord(beingSued({ defendantsClaim: slot("Yes"), answers: stoneline }), withDocs);
  assert.equal(part(noNumber, /Claim number/), FORM_BOX_WHY.claimNumberNotHeld, "no number held: the form boxes' own words");
  const bringing = (answers: Record<string, string>) => ({ ...ctxWith({ area: "small-claims", side: slot("bringing"), answers }), sideKnown: true });
  const withOffice = bringing({ [COURT_OFFICE_QUESTION]: "Hamilton" });
  const office = heldSmallClaimsOffice(withOffice.file);
  const officePart = part(claimDraftOfRecord(withOffice, withDocs), /Court office/);
  assert.ok(courtOfficeOf(withOffice.file).words.length > 0 && officePart.startsWith(courtOfficeOf(withOffice.file).words), officePart);
  assert.ok(office !== null && officePart.includes(office.address.join(", ")) && (!office.phone || officePart.includes(office.phone)), `the office's address and phone from the courts' own list: ${officePart}`);
  assert.equal(part(claimDraftOfRecord(bringing({}), withDocs), /Court office/), FORM_BOX_WHY.courtOfficeNotChosen, "no office chosen: the form boxes' own words");
});

check("20. A2 (owner's round of 18 Dec 2026): the affidavit outline is in the first person, lists the dated documents, and never runs a title into its detail", () => {
  const handed: TimelineEntry = { date: "2026-11-13", when: null, title: "Claim handed to you", detail: null, source: "timeline", said: "I was handed a plaintiff's claim in person on November 13 2026" };
  const [logged] = communicationTimeline([{ occurredOn: "2026-06-21", occurredAtTime: null, headline: "Received from TEST Grace Whitfield by email", summary: "Grace emailed to confirm to skip the second gravel layer.", direction: "received", method: "email", otherParty: "TEST Grace Whitfield" }]);
  const typed: TimelineEntry = { date: "2026-07-01", when: null, title: "Patio finished", detail: "Grace walked it with me", source: "timeline" };
  // On a day no other entry has (the Chronology lists a moment once: draftEntries).
  const ctx = beingSued({ servedDate: slot("2026-11-12") });
  const outline = part(affidavitOutlineOfRecord(ctx, { ...withDocs, timeline: [handed, logged, typed] }), /What happened/);
  assert.ok(outline.includes("I was handed a plaintiff's claim in person on November 13 2026.") && !outline.includes("Claim handed to you"), outline);
  assert.ok(outline.includes("I received this from TEST Grace Whitfield by email: Grace emailed to confirm") && !/by email Grace/.test(outline), outline);
  // 8e (round "BIG TEST 1"): "<date>: <title>." then the details as a separate sentence.
  assert.ok(outline.includes("July 1, 2026: Patio finished. Grace walked it with me."), `a title, then its detail as a separate sentence: ${outline}`);
  assert.equal(affidavitStatement({ title: "Demand letter sent.", detail: "Asked for $4,500 by September 30!", said: null }), "Demand letter sent. Asked for $4,500 by September 30!", "a stop the person wrote is kept, never doubled");
  assert.equal(affidavitStatement({ title: "Transmission failed", detail: null, said: null }), "Transmission failed.", "a title alone is a sentence");
  assert.ok(outline.includes(AFFIDAVIT_SAYS.servedDate) && !outline.includes(FACT_LABEL.servedDate), "a date the record holds, in the first person when its label speaks to the person");
  for (const doc of evidenceRecordOf(ctx.file, DOCS).documents.filter((each) => each.date)) assert.ok(outline.includes(documentName(doc)), `the dated document "${documentName(doc)}" is not in What happened: ${outline}`);
  // A sent entry, and one with no other party, in the same voice.
  assert.equal(firstPersonLine({ direction: "sent", method: "letter", otherParty: "Jordan Pell", summary: "" }), `I sent this to Jordan Pell by ${methodLabel("letter").toLowerCase()}.`);
});

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
