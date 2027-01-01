/**
 * EVERY STORY'S EXPECTED VALUES AND WHERE EACH MUST APPEAR (build spec s. 13 and Appendix A; T1 to T5 from
 * docs/acceptance/small-claims-journeys.md, the owner's expected values recorded there). Used by verifySavedReadings.ts.
 *
 * A place is one of:
 *   page1      page 1 shows the value as a line read from the story;
 *   notAsked   page 1 never asks for it (the pattern is matched against what page 1 asks);
 *   page2      "Your case, together" shows it;
 *   overview   the case's Overview shows it after "Yes, this is right";
 *   events     the case's events list holds it (dates written YYYY-MM-DD);
 *   deadline   the deadline shown holds it (dates written YYYY-MM-DD; a limitation row names the day it is counted from,
 *              "from <day>", so a last day moved off a weekend does not change the row);
 *   form:<N>   a box of Form N, filled for the saved case, holds it (form:1A = any copy of Form 1A);
 *   step       the step the case is at.
 * `reading: true`: only the AI reading can give it, so checked with no reading (every story is, as well as with its saved
 * readings) the row is "for the paid run", never PASS or FAIL. Every other value is one the code reads itself (spec s. 3, order of reading, 1).
 * `absent: true`: the place must NOT hold it (no line, no box): a value the story never gives, which a page once invented.
 */
export type Expect = { what: string; pattern: string; places: string[]; reading?: true; absent?: true };

const P = ["page1", "page2", "overview"];
const ALL_FORM = (form: string) => [...P, `form:${form}`];

export const EXPECTED: Record<string, Expect[]> = {
  T1: [
    { what: "the other party Jordan Pell", pattern: "Jordan Pell", places: [...P, "form:7A"], reading: true },
    { what: "their address 88 Barton Street East", pattern: "88 Barton Street East", places: [...P, "form:7A"] },
    { what: "the $4,500 claimed", pattern: "\\$?4,?500", places: ["page2", "overview", "form:7A"] },
    { what: "the $4,500 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "\\$?4,?500", places: ["page1"], absent: true },
    { what: "the sale on August 15, 2026", pattern: "2026-08-15", places: ["events"] },
    { what: "the transmission failure on September 5", pattern: "2026-09-05", places: ["events"] },
    { what: "the demand letter on September 20", pattern: "2026-09-20", places: ["events"] },
    { what: "the limitation counted from August 15, 2026 (last day August 15, 2028)", pattern: "from 2026-08-15", places: ["deadline"] },
    { what: "the court office Hamilton", pattern: "^Court office (?:you will file at|where the claim is filed): Hamilton$", places: ["page2", "overview"] },
    { what: "the court office Hamilton: its address from the courts' list", pattern: "^Court office address: .*Hamilton, Ontario", places: ["overview"] },
    { what: "the court office Hamilton", pattern: "^Hamilton$", places: ["form:7A:Small Claims Court"] },
    { what: "the step: starting the claim (Form 7A)", pattern: "plaintiff:", places: ["step"] },
  ],
  T2: [
    { what: "the plaintiff Grace Whitfield", pattern: "Grace Whitfield|Whitfield", places: [...P, "form:13A"], reading: true },
    { what: "your business name Ruiz Landscaping", pattern: "Ruiz Landscaping", places: ["page1", "page2", "overview"], reading: true },
    { what: "served November 13, 2026", pattern: "November 13, 2026|2026-11-13", places: ["page2", "overview"] },
    { what: "the defence filed December 2, 2026", pattern: "December 2, 2026|2026-12-02", places: ["page2", "overview"] },
    { what: "the settlement conference February 9, 2027 at 1:30", pattern: "February 9, 2027", places: ["page2", "overview"] },
    { what: "the $12,000 claimed against you", pattern: "12,?000", places: ["page2", "overview"] },
    { what: "when it happened: July 2026 (the patio, never the service day)", pattern: "July 2026", places: ["page2", "overview"], reading: true },
    { what: "Stoneline Concrete Ltd. named", pattern: "Stoneline", places: ["page2", "overview"], reading: true },
    { what: "the court office London (from the claim)", pattern: "^Court office (?:you will file at|where the claim is filed): London$", places: ["page2", "overview"] },
    { what: "the court office London (from the claim): its address from the courts' list", pattern: "^Court office address: .*London, Ontario", places: ["overview"] },
    { what: "the step: awaiting the settlement conference", pattern: "defendant:awaiting-settlement-conference", places: ["step"] },
  ],
  T3: [
    { what: "the other party Brightline Renovations", pattern: "Brightline Renovations", places: [...P, "form:7A"], reading: true },
    { what: "the $9,700 claimed", pattern: "9,?700", places: ["page2", "overview", "form:7A"] },
    { what: "the $9,700 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "9,?700", places: ["page1"], absent: true },
    { what: "the expert Ridgeback Contracting", pattern: "Ridgeback", places: ["page2", "overview"], reading: true },
    { what: "the contract on March 3, 2026", pattern: "2026-03-03", places: ["events"] },
    { what: "the payment on April 14", pattern: "2026-04-14", places: ["events"] },
    { what: "the finish date May 29", pattern: "2026-05-29", places: ["events"] },
    { what: "the crew took the tools on June 12", pattern: "2026-06-12", places: ["events"] },
    { what: "the email on June 18", pattern: "2026-06-18", places: ["events"] },
    { what: "the demand letter on July 2", pattern: "2026-07-02", places: ["events"] },
    { what: "the delivery on July 6", pattern: "2026-07-06", places: ["events"] },
    { what: "the inspection on July 22", pattern: "2026-07-22", places: ["events"] },
    { what: "the finish date is never asked (the story gives May 29)", pattern: "finished\\?|completion", places: ["notAsked"] },
    { what: "the limitation counted from May 29, 2026 (last day May 29, 2028)", pattern: "from 2026-05-29", places: ["deadline"] },
    { what: "May 29, 2026 is a day the work was due (the reading's own mark, or code's)", pattern: "2026-05-29: (?:Work to be finished|Work was supposed to be finished)", places: ["events"] },
    { what: "the court office Ottawa", pattern: "^Court office (?:you will file at|where the claim is filed): Ottawa$", places: ["page2", "overview"] },
    { what: "the court office Ottawa: its address from the courts' list", pattern: "^Court office address: .*Ottawa, Ontario", places: ["overview"] },
    { what: "the court office Ottawa", pattern: "^Ottawa$", places: ["form:7A:Small Claims Court"] },
  ],
  T4: [
    { what: "your name TEST Marcus Bell", pattern: "Marcus Bell|Bell", places: ALL_FORM("7A"), reading: true },
    { what: "your address 27 TEST Cedar Lane", pattern: "27 TEST Cedar Lane", places: ALL_FORM("7A") },
    { what: "your postal code L4N 2K9", pattern: "L4N 2K9", places: ALL_FORM("7A") },
    { what: "your phone 705-555-0134", pattern: "705-555-0134", places: ALL_FORM("7A") },
    { what: "your email marcus.bell@test-mail.example", pattern: "marcus\\.bell@test-mail\\.example", places: ALL_FORM("7A") },
    { what: "the other party TEST Daniel Kovac", pattern: "Kovac", places: ALL_FORM("7A"), reading: true },
    { what: "his business name TEST Kovac Fencing (also known as)", pattern: "Kovac Fencing", places: ALL_FORM("7A"), reading: true },
    { what: "his address 112 TEST Bayfield Street", pattern: "112 TEST Bayfield Street", places: ALL_FORM("7A") },
    { what: "his postal code L4M 3B5", pattern: "L4M 3B5", places: ALL_FORM("7A") },
    { what: "his phone 705-555-0187", pattern: "705-555-0187", places: ALL_FORM("7A") },
    { what: "his email dan@kovacfencing-test.example", pattern: "dan@kovacfencing-test\\.example", places: ALL_FORM("7A") },
    { what: "the witness TEST Ravi Mehta with his phone", pattern: "Ravi Mehta.*705-555-0162", places: ["page2", "overview"], reading: true },
    { what: "the expert TEST Laura Chen of TEST Simcoe Fence & Deck Ltd.", pattern: "Laura Chen", places: ["page2", "overview"], reading: true },
    { what: "the $7,150 claimed", pattern: "7,?150", places: ["page2", "overview", "form:7A"] },
    { what: "the $7,150 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "7,?150", places: ["page1"], absent: true },
    { what: "interest under the Courts of Justice Act from August 3, 2026", pattern: "^Interest claimed from: (?:[A-Z][a-z]+day, )?August 3, 2026$", places: ["page2", "overview"] },
    { what: "interest under the Courts of Justice Act from August 3, 2026", pattern: "^August 3, 2026$", places: ["form:7A:Start date for accruing prejudgement interest"] },
    { what: "interest under the Courts of Justice Act from August 3, 2026: under the Courts of Justice Act", pattern: "^Interest claimed under: Courts of Justice Act$", places: ["page2", "overview"] },
    { what: "interest under the Courts of Justice Act from August 3, 2026: its box ticked", pattern: "^true$", places: ["form:7A:the Courts of Justice Act"] },
    ...["2026-04-06", "2026-05-14", "2026-05-15", "2026-08-03", "2026-08-05", "2026-08-10", "2026-08-20", "2026-09-01", "2026-09-04", "2026-09-21"].map((day) => ({ what: `the event on ${day}`, pattern: day, places: ["events"] })),
    { what: "the court office is never asked (the story says Barrie)", pattern: "court office", places: ["notAsked"] },
    { what: "the limitation counted from May 14, 2026 (two years end on Sunday, May 14, 2028: last day Monday, May 15, 2028)", pattern: "from 2026-05-14", places: ["deadline"] },
    { what: "the court office Barrie", pattern: "^Court office (?:you will file at|where the claim is filed): Barrie$", places: ["page2", "overview"] },
    { what: "the court office Barrie: its address from the courts' list", pattern: "^Court office address: .*Barrie, Ontario", places: ["overview"] },
    { what: "the court office Barrie", pattern: "^Barrie$", places: ["form:7A:Small Claims Court"] },
  ],
  T5: [
    { what: "your name TEST Sophie Tremblay", pattern: "Tremblay", places: ALL_FORM("7A"), reading: true },
    { what: "your other name TEST Sophie Roy", pattern: "Sophie Roy", places: ALL_FORM("7A"), reading: true },
    { what: "your address 85 TEST Holland Avenue, Apartment 304", pattern: "85 TEST Holland Avenue, Apartment 304", places: ALL_FORM("7A") },
    { what: "your postal code K1Y 0Y3", pattern: "K1Y 0Y3", places: ALL_FORM("7A") },
    { what: "your phone 613-555-0148", pattern: "613-555-0148", places: ALL_FORM("7A") },
    { what: "your email sophie.tremblay@test-mail.example", pattern: "sophie\\.tremblay@test-mail\\.example", places: ALL_FORM("7A") },
    { what: "the other party TEST Rideau Auto Care Inc.", pattern: "Rideau Auto Care Inc", places: ALL_FORM("7A"), reading: true },
    { what: "its business name Rideau Auto Care (also known as)", pattern: "Rideau Auto Care(?! Inc)", places: ["page2", "overview"], reading: true },
    { what: "its address 1450 TEST Carling Avenue", pattern: "1450 TEST Carling Avenue", places: ALL_FORM("7A") },
    { what: "its postal code K1Z 7L9", pattern: "K1Z 7L9", places: ALL_FORM("7A") },
    { what: "its phone 613-555-0193", pattern: "613-555-0193", places: ALL_FORM("7A") },
    { what: "its email service@rideauauto-test.example", pattern: "service@rideauauto-test\\.example", places: ALL_FORM("7A") },
    { what: "the contact TEST Kevin O'Brien", pattern: "Kevin O'Brien", places: ["page2", "overview"], reading: true },
    { what: "the witness TEST Natalie Gagnon with her address and phone", pattern: "Natalie Gagnon.*212 TEST Bank Street.*613-555-0171", places: ["page2", "overview"], reading: true },
    { what: "the expert TEST Priya Shah", pattern: "Priya Shah", places: ["page2", "overview"], reading: true },
    { what: "the $8,895 claimed", pattern: "8,?895", places: ["page2", "overview", "form:7A"] },
    { what: "the $8,895 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "8,?895", places: ["page1"], absent: true },
    { what: "interest under the Courts of Justice Act from September 30, 2026", pattern: "^Interest claimed from: (?:[A-Z][a-z]+day, )?September 30, 2026$", places: ["page2", "overview"] },
    { what: "interest under the Courts of Justice Act from September 30, 2026", pattern: "^September 30, 2026$", places: ["form:7A:Start date for accruing prejudgement interest"] },
    { what: "interest under the Courts of Justice Act from September 30, 2026: under the Courts of Justice Act", pattern: "^Interest claimed under: Courts of Justice Act$", places: ["page2", "overview"] },
    { what: "interest under the Courts of Justice Act from September 30, 2026: its box ticked", pattern: "^true$", places: ["form:7A:the Courts of Justice Act"] },
    { what: "the court office is never asked (the story says Ottawa)", pattern: "court office", places: ["notAsked"] },
    { what: "the limitation counted from September 16, 2026 (last day September 16, 2028)", pattern: "from 2026-09-16", places: ["deadline"] },
    { what: "the court office Ottawa", pattern: "^Court office (?:you will file at|where the claim is filed): Ottawa$", places: ["page2", "overview"] },
    { what: "the court office Ottawa: its address from the courts' list", pattern: "^Court office address: .*Ottawa, Ontario", places: ["overview"] },
    { what: "the court office Ottawa", pattern: "^Ottawa$", places: ["form:7A:Small Claims Court"] },
    // The owner's live test of T5 on 07c79c0 (24 Dec 2026). Item 2: the engine seizing is the possible later start, beside the deadline.
    { what: "item 2: the possible later start, the engine seized on September 30, 2026", pattern: "2026-09-30 Oil light came on; engine seized", places: ["deadline"], reading: true },
    // Item 4: one Money group, each value once; the claim's parts as separate lines. With no reading, code alone reads the
    // amount as $420 (the last figure; the form row above fails there too), so these wait for the reading.
    { what: "item 4: the amount and what you want on one line", pattern: "^amount · wants: \\$8,895$", places: ["page2", "overview"], reading: true },
    { what: "item 4: the part $1,460", pattern: "^part: \\$1,460 for the work I never agreed to$", places: ["page2", "overview"], reading: true },
    { what: "item 4: the part $6,850", pattern: "^part: \\$6,850 for the replacement engine$", places: ["page2", "overview"], reading: true },
    { what: "item 4: the part $165", pattern: "^part: \\$165 for the tow$", places: ["page2", "overview"], reading: true },
    { what: "item 4: the part $420", pattern: "^part: \\$420 for the rental car$", places: ["page2", "overview"], reading: true },
    { what: "item 4: what you want is never its own line beside the amount", pattern: "^(?:wants|What you want): ", places: ["page2", "overview"], absent: true, reading: true },
    { what: "item 4: the contract price is never its own line beside what was agreed", pattern: "^Contract price: ", places: ["page2", "overview"], absent: true, reading: true },
    { what: "item 4: \"Paid by you\" is never its own line beside what was paid", pattern: "^(?:Amount paid|Paid by you): ", places: ["page2", "overview"], absent: true, reading: true },
    // The owner's fixes of 25 Dec 2026. Fix 1: "which I paid that day" is the day of the event told just before it (September
    // 30, 2026), so the tow payment is an event again. Readings r1 and r2 were recorded before the screen showed quotes: their
    // tow events carry the recorder's stand-in quote (the seizing sentence), which shares no word with the label, so they stay
    // dropped there (the row fails on those two readings, as it did before).
    { what: "fix 1: the $165 tow payment on September 30, 2026 (\"which I paid that day\")", pattern: "^2026-09-30: .*\\$165", places: ["page2"], reading: true },
    // The owner's fix 2 of 25 Dec 2026: what you want asks for court costs: its own line under the amount; the interest lines are held, so no second one.
    { what: "fix 2: court costs asked for, under the amount", pattern: "^Court costs: asked for$", places: ["page2", "overview"], reading: true },
    { what: "fix 2: interest said once (its own lines are held)", pattern: "^Interest: asked for$", places: ["page2", "overview"], absent: true },
    // Item 5: no event the story did not state (a worked-out day, a label saying more than its quote).
    { what: "item 5: no worked-out \"payment deadline passed\" event", pattern: "passed|not paid|unpaid", places: ["events"], absent: true },
    { what: "item 5: no worked-out \"payment deadline passed\" event, on page 2", pattern: "^\\d{4}-\\d{2}-\\d{2}: .*(?:passed|not paid|unpaid)", places: ["page2"], absent: true },
    // Item 6: the listed evidence is shown with each checklist item it covers; the owner's L-1 round of 27 Dec 2026, item 7,
    // replaced "answered 'I have this'" with "never pressed for the person": the item stays not answered until they press it.
    { what: "item 6: the written estimate listed with the estimate item, not pressed for them (L-1 item 7)", pattern: "^checklist estimate-or-max-agreed: not answered \\(from the evidence you listed: Written estimate", places: ["documents"], reading: true },
    { what: "item 6: the payment record listed with the charged item, not pressed for them (L-1 item 7)", pattern: "^checklist charged-over-permitted-limit: not answered \\(from the evidence you listed: ", places: ["documents"], reading: true },
    { what: "item 6: the Documents page lists the tow receipt", pattern: "^evidence you (?:said you have|listed): Tow receipt for \\$165$", places: ["documents"], reading: true },
    { what: "item 6: the Documents page lists the diagnosis", pattern: "^evidence you (?:said you have|listed): Written diagnosis.*TEST Priya Shah", places: ["documents"], reading: true },
    // Round of 25 Dec 2026, item 4: each piece of evidence linked to the item it proves, by what it is.
    { what: "round item 4: the $2,140 payment record shows \"charged more than the estimate\"", pattern: "^evidence link: Credit card payment record for \\$2,140.* -> charged-over-permitted-limit$", places: ["documents"], reading: true },
    { what: "round item 4: the diagnosis shows the careless-work item", pattern: "^evidence link: Written diagnosis.* -> repair-work-quality$", places: ["documents"], reading: true },
    { what: "round item 4: the $6,850 engine quote shows the careless-work item", pattern: "^evidence link: Engine replacement quote for \\$6,850.* -> repair-work-quality$", places: ["documents"], reading: true },
    { what: "round item 4: the tow receipt supports the amount claimed", pattern: "^evidence link: Tow receipt for \\$165 -> amount-claimed-repair$", places: ["documents"], reading: true },
    { what: "round item 4: the estimate is never linked to the engine damage", pattern: "^evidence link: Engine replacement .* -> estimate-or-max-agreed$", places: ["documents"], absent: true, reading: true },
    // Round of 25 Dec 2026, item 1: the "Your story" draft holds the person's story, every sentence, from "My name is".
    { what: "round item 1: Your story starts with \"My name is\"", pattern: "^your-story: My name is TEST Sophie Tremblay\\.", places: ["drafts"], reading: true },
    { what: "round item 1: Your story keeps \"I am suing\"", pattern: "^your-story: I am suing TEST Rideau Auto Care Inc\\.", places: ["drafts"], reading: true },
    { what: "round item 1: no paragraph of Your story opens with \"Its address is\" (nothing for \"Its\" to point to)", pattern: "^your-story: Its address is", places: ["drafts"], absent: true, reading: true },
    // Round of 25 Dec 2026, item 8: the affidavit outline writes a statement's day once; its documents list the evidence said held.
    { what: "round item 8: \"September 14, 2026: I brought\", never the day twice", pattern: "^affidavit-outline: 1\\. September 14, 2026: I brought my 2019 Honda Civic", places: ["drafts"], reading: true },
    { what: "round item 8: no statement opens with the day its line starts with", pattern: "^affidavit-outline: \\d+\\. ([A-Z][a-z]+ \\d{1,2}, \\d{4}): On (?:[A-Z][a-z]+, )?\\1", places: ["drafts"], absent: true, reading: true },
    { what: "round item 8: the tow receipt among the documents, not uploaded yet", pattern: "^affidavit-outline: Tow receipt for \\$165 \\(not uploaded yet\\)$", places: ["drafts"], reading: true },
    { what: "round item 8: the witness is not listed as a document", pattern: "^affidavit-outline: .*Natalie.*\\(not uploaded yet\\)$", places: ["drafts"], absent: true, reading: true },
    // Round of 25 Dec 2026, item 9: each fact once on "Your case, together" and the Overview.
    { what: "round item 9: the expert with her business", pattern: "^[Ee]xpert: TEST Priya Shah, TEST Barrhaven Honda", places: ["page2", "overview"], reading: true },
    { what: "round item 9: the expert's business is never a person of its own", pattern: "^(?:[Ee]xpert|[Ii]nvolved): TEST Barrhaven Honda$", places: ["page2", "overview"], absent: true, reading: true },
    { what: "round item 9: the demand letter in the events", pattern: "^2026-10-20: Demand letter", places: ["page2"], reading: true },
    { what: "round item 9: the demand letter not told again under \"What you have tried to settle it\"", pattern: "^What you have tried to settle it: ", places: ["page2", "overview"], absent: true, reading: true },
    // Round of 25 Dec 2026, item 3: each amount line of the claim sits under a checklist item.
    { what: "round item 3: the $1,460 overcharge under \"charged more than the estimate\"", pattern: "^checklist charged-over-permitted-limit amount claimed: .*\\$1,460", places: ["documents"], reading: true },
    { what: "round item 3: the $6,850 engine under the careless-work item", pattern: "^checklist repair-work-quality amount claimed: .*\\$6,850", places: ["documents"], reading: true },
    { what: "round item 3: the $165 tow under the amount claimed", pattern: "^checklist amount-claimed-repair amount claimed: .*\\$165", places: ["documents"], reading: true },
    { what: "round item 3: the $420 rental under the amount claimed", pattern: "^checklist amount-claimed-repair amount claimed: .*\\$420", places: ["documents"], reading: true },
  ],
  "F-1": [
    { what: "the plaintiff TEST Omar Haddad", pattern: "Haddad", places: ALL_FORM("7A"), reading: true },
    { what: "his address 47 TEST Princess Street, Unit 2", pattern: "47 TEST Princess Street, Unit 2", places: ALL_FORM("7A") },
    { what: "his postal code K7L 1A8", pattern: "K7L 1A8", places: ALL_FORM("7A") },
    { what: "his phone 613-555-0144", pattern: "613-555-0144", places: ALL_FORM("7A") },
    { what: "his email omar.haddad@test-mail.example", pattern: "omar\\.haddad@test-mail\\.example", places: ALL_FORM("7A") },
    { what: "the first defendant TEST Brandon Hughes", pattern: "Brandon", places: ALL_FORM("7A"), reading: true },
    { what: "Brandon's phone 613-555-0156", pattern: "613-555-0156", places: ALL_FORM("7A") },
    { what: "Brandon's email brandon.hughes@test-mail.example", pattern: "brandon\\.hughes@test-mail\\.example", places: ALL_FORM("7A") },
    { what: "the second defendant TEST Kayla Hughes", pattern: "Kayla", places: [...P, "form:1A"], reading: true },
    { what: "Kayla's phone 613-555-0157", pattern: "613-555-0157", places: [...P, "form:1A"] },
    { what: "Kayla's email kayla.hughes@test-mail.example", pattern: "kayla\\.hughes@test-mail\\.example", places: [...P, "form:1A"] },
    { what: "their address 310 TEST Bath Road", pattern: "310 TEST Bath Road", places: [...P, "form:7A", "form:1A"] },
    { what: "Form 7A says further defendants are on Form 1A", pattern: "^true$", places: ["form:7A:Additional defendant\\(s\\) listed on attached Form 1A"] },
    { what: "the witness TEST Leah Haddad with her address and phone", pattern: "Leah Haddad.*15 TEST Union Street.*613-555-0182", places: ["page2", "overview"], reading: true },
    { what: "the $5,500 claimed", pattern: "5,?500", places: ["page2", "overview", "form:7A"] },
    { what: "the $5,500 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "5,?500", places: ["page1"], absent: true },
    ...["2026-03-02", "2026-03-20", "2026-05-15", "2026-07-31", "2026-08-04", "2026-09-08", "2026-09-11"].map((day) => ({ what: `the event on ${day}`, pattern: day, places: ["events"] })),
    // 2026-09-25 was a worked-out "Demand deadline passed; nothing more paid", quoting "They never replied and have paid nothing
    // more.", which writes no day: never an event (the owner's live test of T5, 24 Dec 2026, item 5).
    { what: "no worked-out \"demand deadline passed\" event on 2026-09-25", pattern: "2026-09-25.*passed", places: ["events"], absent: true },
    { what: "interest under the agreement from July 31, 2026", pattern: "^Interest claimed from: (?:[A-Z][a-z]+day, )?July 31, 2026$", places: ["page2", "overview"] },
    { what: "interest under the agreement from July 31, 2026", pattern: "^July 31, 2026$", places: ["form:7A:Start date for accruing prejudgement interest"] },
    { what: "interest under the agreement from July 31, 2026: under an agreement", pattern: "^Interest claimed under: An agreement$", places: ["page2", "overview"] },
    { what: "interest under the agreement from July 31, 2026: its box ticked", pattern: "^true$", places: ["form:7A:an agreement at the rate of"] },
    { what: "the agreed rate 5% in Form 7A", pattern: "^5", places: ["form:7A:Percentage"] },
    { what: "the court office is never asked (the story says Kingston)", pattern: "court office", places: ["notAsked"] },
    { what: "the court office Kingston", pattern: "^Court office (?:you will file at|where the claim is filed): Kingston$", places: ["page2", "overview"] },
    { what: "the court office Kingston: its address from the courts' list", pattern: "^Court office address: .*Kingston, Ontario", places: ["overview"] },
    { what: "the court office Kingston", pattern: "^Kingston$", places: ["form:7A:Small Claims Court"] },
    { what: "the limitation counted from July 31, 2026 (last day July 31, 2028)", pattern: "from 2026-07-31", places: ["deadline"] },
    { what: "July 31, 2026 marked by code as the note's payment due", pattern: "2026-07-31: Payment due \\(handwritten note\\)", places: ["events"] },
  ],
  S1: [
    { what: "the first plaintiff TEST James Porter", pattern: "James Porter", places: P, reading: true },
    { what: "the second plaintiff TEST Linda Porter", pattern: "Linda Porter", places: P, reading: true },
    // Each plaintiff's own phone and email are written in one sentence for both ("(James 905-555-0131, ...; Linda
    // 905-555-0132, ...)"): whose each is follows the names, which only the reading gives, so code offers neither
    // (parties.ts allStoryOffers: one phone and one email in the person's own sentence are theirs, two are not).
    { what: "James's phone 905-555-0131", pattern: "905-555-0131", places: P, reading: true },
    { what: "Linda's phone 905-555-0132", pattern: "905-555-0132", places: P, reading: true },
    { what: "James's email", pattern: "james\\.porter@test-mail\\.example", places: P, reading: true },
    { what: "Linda's email", pattern: "linda\\.porter@test-mail\\.example", places: P, reading: true },
    { what: "their address 22 TEST Maple Drive", pattern: "22 TEST Maple Drive", places: P },
    { what: "the corporation TEST Northwood Pools Ltd.", pattern: "Northwood Pools", places: P, reading: true },
    { what: "its phone 905-555-0190", pattern: "905-555-0190", places: P },
    { what: "its email", pattern: "sales@northwoodpools-test\\.example", places: P },
    { what: "its address 400 TEST Simcoe Street North", pattern: "400 TEST Simcoe Street North", places: P },
    { what: "the second defendant TEST Gary Northwood", pattern: "Gary Northwood", places: P, reading: true },
    { what: "Gary's address 18 TEST Lakeview Road", pattern: "18 TEST Lakeview Road", places: P },
    { what: "Gary's phone 905-555-0191", pattern: "905-555-0191", places: P },
    { what: "the $9,000 claimed", pattern: "9,?000", places: ["page2", "overview"] },
    { what: "the $9,000 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "9,?000", places: ["page1"], absent: true },
    ...["2026-03-09", "2026-05-15", "2026-06-01", "2026-06-03", "2026-07-06", "2026-07-08"].map((day) => ({ what: `the event on ${day}`, pattern: day, places: ["events"] })),
    { what: "the court office is never asked (the story says Oshawa)", pattern: "court office", places: ["notAsked"] },
    { what: "the court office Oshawa", pattern: "^Court office (?:you will file at|where the claim is filed): Oshawa$", places: ["page2", "overview"] },
    { what: "the court office Oshawa: its address from the courts' list", pattern: "^Court office address: .*Oshawa, Ontario", places: ["overview"] },
    { what: "the court office Oshawa", pattern: "^Oshawa$", places: ["form:7A:Small Claims Court"] },
    // The interest start and what it is claimed under are reading facts (readingStated.ts interestFrom, interestUnder): the paid run.
    { what: "interest under the Courts of Justice Act from May 15, 2026", pattern: "^Interest claimed from: (?:[A-Z][a-z]+day, )?May 15, 2026$", places: ["page2", "overview"], reading: true },
    { what: "interest under the Courts of Justice Act from May 15, 2026", pattern: "^May 15, 2026$", places: ["form:7A:Start date for accruing prejudgement interest"], reading: true },
    { what: "interest under the Courts of Justice Act from May 15, 2026: under the Courts of Justice Act", pattern: "^Interest claimed under: Courts of Justice Act$", places: ["page2", "overview"], reading: true },
    { what: "interest under the Courts of Justice Act from May 15, 2026: its box ticked", pattern: "^true$", places: ["form:7A:the Courts of Justice Act"], reading: true },
    { what: "the limitation counted from May 15, 2026 (last day May 15, 2028)", pattern: "from 2026-05-15", places: ["deadline"] },
    // The property, not code's label: May 15 is held as the day work was to start, in code's words or the reading's own (paid run 51358604576: "Work was to start; nobody came").
    { what: "May 15, 2026 held as the day work was to start (the contract)", pattern: "2026-05-15: (?:Work to start \\(contract\\)|.*\\bto start\\b)", places: ["events"] },
  ],
  S2: [
    { what: "the plaintiff TEST Maria Lopez", pattern: "Maria Lopez", places: P, reading: true },
    { what: "her business name TEST Greenleaf Cleaning (also known as)", pattern: "Greenleaf Cleaning", places: P, reading: true },
    { what: "her address 75 TEST Dundas Street West, Unit 5", pattern: "75 TEST Dundas Street West, Unit 5", places: P },
    { what: "her phone 416-555-0140", pattern: "416-555-0140", places: P },
    { what: "her email", pattern: "maria@greenleaf-test\\.example", places: P },
    { what: "the corporation TEST Carter Property Management Inc.", pattern: "Carter Property Management", places: P, reading: true },
    { what: "its address 1200 TEST Bay Street, Suite 900", pattern: "1200 TEST Bay Street, Suite 900", places: P },
    { what: "its phone 416-555-0195", pattern: "416-555-0195", places: P },
    { what: "its email", pattern: "accounts@carterpm-test\\.example", places: P },
    { what: "the contact TEST Alex Carter", pattern: "Alex Carter", places: ["page2", "overview"], reading: true },
    { what: "the $4,250 claimed", pattern: "4,?250", places: ["page2", "overview"] },
    { what: "the $4,250 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "4,?250", places: ["page1"], absent: true },
    ...["2026-01-05", "2026-04-30", "2026-05-31", "2026-06-10", "2026-07-02", "2026-07-06"].map((day) => ({ what: `the event on ${day}`, pattern: day, places: ["events"] })),
    { what: "the court office is never asked (the story says Toronto)", pattern: "court office", places: ["notAsked"] },
    { what: "the court office Toronto", pattern: "^Court office (?:you will file at|where the claim is filed): Toronto$", places: ["page2", "overview"] },
    { what: "the court office Toronto: its address from the courts' list", pattern: "^Court office address: .*Toronto, Ontario", places: ["overview"] },
    { what: "the court office Toronto", pattern: "^Toronto$", places: ["form:7A:Small Claims Court"] },
    { what: "interest under the Courts of Justice Act from April 30, 2026", pattern: "^Interest claimed from: (?:[A-Z][a-z]+day, )?April 30, 2026$", places: ["page2", "overview"], reading: true },
    { what: "interest under the Courts of Justice Act from April 30, 2026", pattern: "^April 30, 2026$", places: ["form:7A:Start date for accruing prejudgement interest"], reading: true },
    { what: "interest under the Courts of Justice Act from April 30, 2026: under the Courts of Justice Act", pattern: "^Interest claimed under: Courts of Justice Act$", places: ["page2", "overview"], reading: true },
    { what: "interest under the Courts of Justice Act from April 30, 2026: its box ticked", pattern: "^true$", places: ["form:7A:the Courts of Justice Act"], reading: true },
    { what: "the limitation counted from April 30, 2026 (two years end on Sunday, April 30, 2028: last day Monday, May 1, 2028)", pattern: "from 2026-04-30", places: ["deadline"] },
    // The property, not code's label: April 30 is held as invoice 1041's due day, in code's words or the reading's own (paid run 51358604576: "Invoice 1041 for $2,400 due, unpaid").
    { what: "April 30, 2026 held as invoice 1041's payment due", pattern: "2026-04-30: (?:Payment due \\(invoice 1041\\)|.*\\b1041\\b.*\\bdue\\b)", places: ["events"] },
    { what: "May 31, 2026 held as invoice 1052's payment due", pattern: "2026-05-31: (?:Payment due \\(invoice 1052\\)|.*\\b1052\\b.*\\bdue\\b)", places: ["events"] },
  ],
  S3: [
    { what: "you TEST Daniel Wong", pattern: "Daniel Wong", places: P, reading: true },
    { what: "your address 9 TEST Oak Crescent", pattern: "9 TEST Oak Crescent", places: P },
    { what: "your phone 905-555-0161", pattern: "905-555-0161", places: P },
    { what: "your email", pattern: "daniel\\.wong@test-mail\\.example", places: P },
    { what: "the plaintiff TEST Paula Grant", pattern: "Paula Grant", places: P, reading: true },
    // "The plaintiff is my neighbour, TEST Paula Grant, of 11 TEST Oak Crescent, ..., phone 905-555-0162.": she is named by
    // her role in the case, and a role word is read only by the side's one owner (test:side-one-owner), so whose these are
    // is the reading's to say.
    { what: "her address 11 TEST Oak Crescent", pattern: "11 TEST Oak Crescent", places: P, reading: true },
    { what: "her phone 905-555-0162", pattern: "905-555-0162", places: P, reading: true },
    { what: "the claim number SC-26-00412", pattern: "SC-26-00412", places: P },
    { what: "served November 2, 2026", pattern: "November 2, 2026|2026-11-02", places: ["page2", "overview"] },
    { what: "the $3,200 claimed against you", pattern: "3,?200", places: ["page2", "overview"] },
    { what: "the expert TEST Sam Patel of TEST Hamilton Tree Care", pattern: "Sam Patel", places: ["page2", "overview"], reading: true },
    // What the person being sued wants "comes only from their answer" (site owner, 20 Dec 2026, A5): page 1's outcome
    // question, its answer filled from their own words (storyStated.ts storyReadOf: their "I want ..." is their outcome).
    { what: "what you want: the claim dismissed", pattern: "^outcome: .*claim dismissed", places: ["page2", "overview"] },
    // Item 8 of the owner's live tests of 27 Dec 2026 (approved the same day): a person being sued over a neighbour's tree
    // sees the view written for them (sc-defence-sued-over-a-fallen-tree), not the generic served view; the arborist's report
    // and the wind warning each show the part they answer, never pressed "I have this" for the person (L-1 round, item 7).
    { what: "item 8: the arborist's inspection listed with the tree-care part, not pressed for them (L-1 item 7)", pattern: "^checklist care-with-the-tree-tf: not answered \\(from the evidence you listed: .*Arborist", places: ["documents"], reading: true },
    { what: "item 8: the wind warning listed with the cause part, not pressed for them (L-1 item 7)", pattern: "^checklist fall-caused-the-damage-tf: not answered \\(from the evidence you listed: .*wind warning", places: ["documents"], reading: true },
    { what: "item 8: not the generic served view", pattern: "^checklist [a-z-]+-confused:", places: ["documents"], reading: true, absent: true },
    ...["2026-06-02", "2026-08-14", "2026-11-02"].map((day) => ({ what: `the event on ${day}`, pattern: day, places: ["events"] })),
    { what: "the court office is never asked (the claim says Hamilton)", pattern: "court office", places: ["notAsked"] },
    { what: "the court office Hamilton (from the claim)", pattern: "^Court office (?:you will file at|where the claim is filed): Hamilton$", places: ["page2", "overview"] },
    { what: "the court office Hamilton (from the claim): its address from the courts' list", pattern: "^Court office address: .*Hamilton, Ontario", places: ["overview"] },
    { what: "the step: the Defence (Form 9A)", pattern: "defendant:", places: ["step"] },
    { what: "the defence deadline counted from November 2, 2026", pattern: "2026-11-2[0-9]", places: ["deadline"] },
  ],
  S4: [
    { what: "the plaintiff TEST Aisha Khan", pattern: "Aisha Khan", places: P, reading: true },
    { what: "her address 300 TEST Richmond Street, Apartment 12", pattern: "300 TEST Richmond Street, Apartment 12", places: P },
    { what: "her phone 519-555-0145", pattern: "519-555-0145", places: P },
    { what: "her email", pattern: "aisha\\.khan@test-mail\\.example", places: P },
    { what: "the corporation TEST Lakeshore Event Hall Inc.", pattern: "Lakeshore Event Hall", places: P, reading: true },
    { what: "its address 880 TEST Wellington Road", pattern: "880 TEST Wellington Road", places: P },
    { what: "its phone 519-555-0196", pattern: "519-555-0196", places: P },
    { what: "its email", pattern: "bookings@lakeshorehall-test\\.example", places: P },
    { what: "the contact TEST Rachel Moore", pattern: "Rachel Moore", places: ["page2", "overview"], reading: true },
    { what: "the $6,200 claimed", pattern: "6,?200", places: ["page2", "overview"] },
    { what: "the $6,200 claimed: never on page 1 (site owner, 27 Dec 2026: \"the money is shown and confirmed on page 2, so it isn't shown twice\")", pattern: "6,?200", places: ["page1"], absent: true },
    ...["2026-02-10", "2026-08-01", "2026-08-20", "2026-08-24", "2026-09-12"].map((day) => ({ what: `the event on ${day}`, pattern: day, places: ["events"] })),
    { what: "the court office is never asked (the story says London)", pattern: "court office", places: ["notAsked"] },
    { what: "the court office London", pattern: "^Court office (?:you will file at|where the claim is filed): London$", places: ["page2", "overview"] },
    { what: "the court office London: its address from the courts' list", pattern: "^Court office address: .*London, Ontario", places: ["overview"] },
    { what: "the court office London", pattern: "^London$", places: ["form:7A:Small Claims Court"] },
    { what: "interest under the Courts of Justice Act from August 1, 2026", pattern: "^Interest claimed from: (?:[A-Z][a-z]+day, )?August 1, 2026$", places: ["page2", "overview"], reading: true },
    { what: "interest under the Courts of Justice Act from August 1, 2026", pattern: "^August 1, 2026$", places: ["form:7A:Start date for accruing prejudgement interest"], reading: true },
    { what: "interest under the Courts of Justice Act from August 1, 2026: under the Courts of Justice Act", pattern: "^Interest claimed under: Courts of Justice Act$", places: ["page2", "overview"], reading: true },
    { what: "interest under the Courts of Justice Act from August 1, 2026: its box ticked", pattern: "^true$", places: ["form:7A:the Courts of Justice Act"], reading: true },
    { what: "the limitation counted from August 1, 2026 (last day August 1, 2028)", pattern: "from 2026-08-01", places: ["deadline"], reading: true },
  ],
};

/**
 * THE DRAFTS PAGE (owner, 23 Dec 2026: "add the Case file and Drafts pages to the free check"): each line is
 * "<draft kind>: <line>" (pages.ts), from the drafts the page offers (draftsOffered.ts, a copy of the page's rules). The parties,
 * court office and amount each draft is made from, as the case holds them. A row that fails today is a fault found, kept in
 * the report until it passes (paid run 51358604576: S3's Defence draft said "Not entered yet" under what they ask the court
 * to do, though their story says "I want the claim dismissed.").
 */
const DRAFT_ROWS: Record<string, Expect[]> = {
  T1: [
    { what: "Drafts: the claim draft names the defendant Jordan Pell", pattern: "^starting-document: Defendant 1: Jordan Pell$", places: ["drafts"] },
    { what: "Drafts: the claim draft's court office Hamilton", pattern: "^starting-document: Hamilton$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $4,500", pattern: "^starting-document: \\$4,500$", places: ["drafts"] },
    { what: "Drafts: Your story names Jordan Pell", pattern: "^your-story: Defendant 1: Jordan Pell$", places: ["drafts"] },
  ],
  T2: [
    { what: "Drafts: Your story names the plaintiff Grace Whitfield", pattern: "^your-story: Plaintiff 1: Grace Whitfield$", places: ["drafts"] },
    { what: "Drafts: the witness list (Form 13A) names Grace Whitfield", pattern: "^witness-list: Plaintiff 1: Grace Whitfield$", places: ["drafts"] },
  ],
  T3: [
    { what: "Drafts: the claim draft names Brightline Renovations", pattern: "^starting-document: Defendant 1: Brightline Renovations$", places: ["drafts"] },
    { what: "Drafts: the claim draft's court office Ottawa", pattern: "^starting-document: Ottawa$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $9,700", pattern: "^starting-document: \\$9,700$", places: ["drafts"] },
  ],
  T4: [
    { what: "Drafts: the claim draft names the plaintiff TEST Marcus Bell", pattern: "^starting-document: Plaintiff 1 \\(you\\): TEST Marcus Bell$", places: ["drafts"] },
    { what: "Drafts: the claim draft names TEST Daniel Kovac", pattern: "^starting-document: Defendant 1: TEST Daniel Kovac$", places: ["drafts"] },
    { what: "Drafts: the claim draft's court office Barrie", pattern: "^starting-document: Barrie$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $7,150", pattern: "^starting-document: \\$7,150$", places: ["drafts"] },
  ],
  T5: [
    { what: "Drafts: the claim draft names the plaintiff TEST Sophie Tremblay", pattern: "^starting-document: Plaintiff 1 \\(you\\): TEST Sophie Tremblay$", places: ["drafts"] },
    { what: "Drafts: the claim draft names TEST Rideau Auto Care Inc.", pattern: "^starting-document: Defendant 1: TEST Rideau Auto Care Inc\\.$", places: ["drafts"] },
    { what: "Drafts: the claim draft's court office Ottawa", pattern: "^starting-document: Ottawa$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $8,895", pattern: "^starting-document: \\$8,895$", places: ["drafts"] },
    // The owner's live test of T5 on 07c79c0 (24 Dec 2026), item 7: the Form 7A draft includes both other names; the
    // defendant's "Also known as" note on the defendant's line; no "under 18" note for a company.
    { what: "item 7: the claim draft names your other name", pattern: "^starting-document: Also known as: TEST Sophie Roy$", places: ["drafts"], reading: true },
    { what: "item 7: the claim draft names the defendant's other name", pattern: "^starting-document: Also known as: Rideau Auto Care$", places: ["drafts"], reading: true },
    { what: "item 7: the defendant's other name to write by hand, on the defendant's line", pattern: "Write 'Rideau Auto Care' by hand in the defendant's 'Also known as' box", places: ["form:7A:Defendant's last name or company's name \\(note\\)"], reading: true },
    { what: "item 7: the defendant's other name is not on the plaintiff's line", pattern: "defendant's 'Also known as'", places: ["form:7A:Any other names the plaintiff is known by \\(by hand\\)"], absent: true },
    { what: "item 7: no \"under 18\" note for the company", pattern: "under 18", places: ["form:7A:Defendant under 18 years of age \\(by hand\\)"], absent: true },
  ],
  "F-1": [
    { what: "Drafts: the claim draft names the plaintiff TEST Omar Haddad", pattern: "^starting-document: Plaintiff 1 \\(you\\): TEST Omar Haddad$", places: ["drafts"] },
    { what: "Drafts: the claim draft names both defendants", pattern: "^starting-document: Defendant 2: TEST Kayla Hughes$", places: ["drafts"] },
    { what: "Drafts: the claim draft's court office Kingston", pattern: "^starting-document: Kingston$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $5,500", pattern: "^starting-document: \\$5,500$", places: ["drafts"] },
  ],
  S1: [
    { what: "Drafts: the claim draft names TEST Northwood Pools Ltd.", pattern: "^starting-document: Defendant 1: TEST Northwood Pools Ltd\\.$", places: ["drafts"] },
    { what: "Drafts: the claim draft names TEST Gary Northwood", pattern: "^starting-document: Defendant 2: TEST Gary Northwood$", places: ["drafts"] },
    { what: "Drafts: the claim draft names the second plaintiff TEST Linda Porter", pattern: "^starting-document: Plaintiff 2: TEST Linda Porter$", places: ["drafts"], reading: true },
    { what: "Drafts: the claim draft's court office Oshawa", pattern: "^starting-document: Oshawa$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $9,000", pattern: "^starting-document: \\$9,000$", places: ["drafts"] },
  ],
  S2: [
    { what: "Drafts: the claim draft names TEST Carter Property Management Inc.", pattern: "^starting-document: Defendant 1: TEST Carter Property Management Inc\\.$", places: ["drafts"] },
    { what: "Drafts: the claim draft names the plaintiff TEST Maria Lopez", pattern: "^starting-document: Plaintiff 1 \\(you\\): TEST Maria Lopez$", places: ["drafts"], reading: true },
    { what: "Drafts: the claim draft's court office Toronto", pattern: "^starting-document: Toronto$", places: ["drafts"] },
    { what: "Drafts: the claim draft's amount $4,250", pattern: "^starting-document: \\$4,250$", places: ["drafts"], reading: true },
  ],
  S3: [
    { what: "Drafts: the Defence draft names the defendant TEST Daniel Wong", pattern: "^responding-document: Defendant(?: 1)? \\(you\\): TEST Daniel Wong$", places: ["drafts"] },
    // The plaintiff's name is the reading's (the row above is reading-only too): the draft, built from the record, holds what the record holds.
    { what: "Drafts: the Defence draft names the plaintiff TEST Paula Grant", pattern: "^responding-document: Plaintiff(?: 1)?: TEST Paula Grant$", places: ["drafts"], reading: true },
    { what: "Drafts: the Defence draft asks the court to dismiss the claim (their story: \"I want the claim dismissed.\")", pattern: "responding-document: WHAT YOU ARE ASKING THE COURT TO DO\\nresponding-document: [^\\n]*dismiss", places: ["drafts"] },
  ],
  S4: [
    { what: "Drafts: the claim draft names the plaintiff TEST Aisha Khan", pattern: "^starting-document: Plaintiff 1 \\(you\\): TEST Aisha Khan$", places: ["drafts"] },
    { what: "Drafts: the claim draft names TEST Lakeshore Event Hall Inc.", pattern: "^starting-document: Defendant 1: TEST Lakeshore Event Hall Inc\\.$", places: ["drafts"] },
    { what: "Drafts: the claim draft's court office London", pattern: "^starting-document: London$", places: ["drafts"] },
  ],
};
for (const [story, rows] of Object.entries(DRAFT_ROWS)) EXPECTED[story] = [...(EXPECTED[story] ?? []), ...rows];

/**
 * NOTHING INVENTED: NO PARTY NAMED FROM A CLAUSE THE PERSON SPEAKS (build spec s. 3: "Every value must appear in the person's
 * own words, or it is dropped. Nothing invented."). Paid run 51358604576 (23 Dec 2026): S4's "... bookings@...; I dealt with
 * their manager, TEST Rachel Moore." gave a second defendant named "I dealt with their manager" on page 2, the Overview, Form
 * 7A (Form 1A ticked), the Case file and the drafts (parties.ts allStoryOffers read each ";" part of "I am suing ..." as a
 * party). A party's name never starts "I ", "We ", "He ", "She ", "They " or "It ", in any story, on any page.
 */
const SPEAKER = "(?:I|We|He|She|They|It)\\s";
const NO_SPOKEN_PARTY: Expect[] = [
  { what: "no party is named from a clause the person speaks", pattern: `^\\S+ (?:fullName|companyName): ${SPEAKER}`, places: ["page1"], absent: true },
  { what: "no party is named from a clause the person speaks", pattern: `^(?:The other party|Also named): ${SPEAKER}`, places: ["page2"], absent: true },
  { what: "no party is named from a clause the person speaks", pattern: `^(?:other|yours?): (?:[^\\n]*, )?${SPEAKER}`, places: ["overview", "caseFile"], absent: true },
  { what: "no party is named from a clause the person speaks", pattern: `^[a-z-]+: (?:Plaintiff|Defendant) \\d+(?: \\(you\\))?: ${SPEAKER}`, places: ["drafts"], absent: true },
];
for (const story of Object.keys(EXPECTED)) EXPECTED[story] = [...EXPECTED[story], ...NO_SPOKEN_PARTY];

/**
 * ONE MARK BETWEEN TWO ITEMS: never a full stop then a semicolon. Paid run 51358604576 (23 Dec 2026): "Evidence you have"
 * showed "... a fine transmission.; Bill of sale ..." on page 1, page 2, the Overview, the Case file and the drafts (T1, T3,
 * T5, F-1 and others), each piece's own full stop kept before the join (flow/storyStated.ts). A company's abbreviation keeps
 * its period ("TEST Northwood Pools Ltd.; TEST Gary Northwood"), by the sentence splitter's list (sentences.ts COMPANY).
 */
const NO_STOP_BEFORE_JOIN: Expect[] = [
  { what: "no full stop before the semicolon between two items", pattern: "(?<!\\b(?:[Ll]td|[Ii]nc|[Cc]orp|[Cc]o|LLC|LLP|[Ee]tc|[Aa]pprox|[Aa]pt))\\.; ", places: ["page1", "page2", "overview", "caseFile", "drafts"], absent: true },
];
for (const story of Object.keys(EXPECTED)) EXPECTED[story] = [...EXPECTED[story], ...NO_STOP_BEFORE_JOIN];

/**
 * EACH SENTENCE ONCE IN THE AFFIDAVIT OUTLINE. Paid run 51358604576 (23 Dec 2026), T1: one sentence that gives two events
 * ("On September 5 the transmission died on the 403 and I had to get it towed, that was $150.") was paragraphs 2 and 3, and
 * "I sent him a demand letter on September 20 asking for $4,500 by September 30" was written again under September 30
 * (drafts/caseDrafts.ts affidavitOutlineDraft). No paragraph repeats an earlier paragraph's sentence, in any story.
 */
const NO_REPEATED_STATEMENT: Expect[] = [
  { what: "no affidavit paragraph repeats an earlier one's sentence", pattern: "affidavit-outline: \\d+\\. [^:\\n]+: ([^\\n]+)\\n(?:[^\\n]*\\n)*?affidavit-outline: \\d+\\. [^:\\n]+: \\1(?:\\n|$)", places: ["drafts"], absent: true },
];
for (const story of Object.keys(EXPECTED)) EXPECTED[story] = [...EXPECTED[story], ...NO_REPEATED_STATEMENT];
EXPECTED.S4 = [
  ...EXPECTED.S4,
  { what: "S4 has one defendant: no Form 1A party from \"I dealt with their manager\"", pattern: "manager", places: ["form:1A"], absent: true },
  { what: "S4 has one defendant: Form 7A's \"Additional defendant(s) listed on attached Form 1A\" not ticked", pattern: "^false$", places: ["form:7A:Additional defendant\\(s\\) listed on attached Form 1A"] },
];
