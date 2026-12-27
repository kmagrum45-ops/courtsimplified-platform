/**
 * THE FORMS AFTER 7A: SMALL CLAIMS 9A (DEFENCE), 10A (DEFENDANT'S CLAIM) AND 8A (AFFIDAVIT OF SERVICE), FAMILY 8 (APPLICATION), 10 (ANSWER), 13
 * AND 13.1 (FINANCIAL STATEMENTS), each filled from the case record and read back box by box (Lane B, 15 Nov 2026; the
 * same method and strength as Form 7A in verifyFormMaps.ts). Runs as the second half of test:form-maps.
 *
 * What it asserts, with no browser, model, database or network (the official PDFs are read from docs/sources/forms/):
 *   1. BUILD CHECK: every official PDF saved under docs/sources/forms/ has a map in FORM_MAPS (a form saved and not
 *      mapped fails here; verifyFormMaps.ts check 1 then fails on any box of a mapped form with no entry). Self-test: a
 *      map with one box taken out is reported as unmapped;
 *   2. each form, filled from a test record (a defence with two parties a side; a Family application and the answer to
 *      it, the person married and with children), written into the official PDF and EVERY box read back: a box listed
 *      in the hand-written table holds exactly that, every box not listed is empty (text "" or an unticked box). The
 *      tables are written out here by hand, not taken from the maps;
 *   3. NEGATIVE CONTROLS: one wrong value written into the filled 9A (a postal code) is caught by the read-back; a 9A
 *      map with the plaintiff and defendant name boxes swapped is caught; a Family 8 table missing one filled box is
 *      caught;
 *   4. every filled text value comes from the record: each piece of it is in the test record's own words (no site
 *      wording, no model); a box that needs wording or a fact the record lacks is blank, with a reason;
 *   5. with nothing recorded, every box to fill says what is missing and where to add it; none says "not entered";
 *   6. the defence's reasons are the person's own words: no site question, no party-detail sentence;
 *   10. Form 10A (26 Nov 2026): the person's own details only when the record says they are the defendant. The
 *      "Defendant by Defendant's Claim" boxes follow whom the person says their own claim is against (site owner, 11 Dec
 *      2026, replacing 7 Dec's a3): not answered, all 18 blank with "Whom your claim is against is not answered yet.";
 *      the person who sued them, the case's first other party (never the second); another person, the party they name and
 *      nothing of the case's other party; both, the other party and the Form 1A tick to attach by hand. Negative controls:
 *      a map that fills the name box from the second plaintiff, and one that ignores the answer, are each caught.
 *      Page 1's boxes for the someone else (OwnClaimPartyBoxes.tsx, Part 3.7) save under form10A.ts OWN_CLAIM_PARTY_ID and
 *      each detail they ask fills its Defendant box; a box saved under another id, or a detail the form does not read,
 *      is caught.
 *   11. Form 9A's three response boxes follow the person's own answer to "Is there any part of this claim you accept you
 *      owe?" (2 Dec 2026, finding 6): "no" ticks "Dispute the claim" on the official PDF and neither admit box; a part with
 *      its amount ticks "Admit part" with the amount beside it (owner, 27 Dec 2026, item 2); any other words tick nothing
 *      and quote them; "not sure" ticks nothing; not answered, the box is missing and links to that
 *      question;
 *   12. no box of any form gives a reason about the site ("the site", "not asked", "does not ask"), filled from full
 *      and empty records; a negative control shows the pattern catches it.
 *   13. Forms 13A (List of Proposed Witnesses), 15A (Notice of Motion and Supporting Affidavit) and 15B (Affidavit), added
 *      10 Dec 2026 (Lane B): each is in check 2's table; 13A's two signer boxes are left to fill by hand when the person
 *      has a representative recorded (who signs is their choice), with a negative control; no box of 15A or 15B holds the
 *      story's words (an affidavit is sworn evidence); with the side not known, none of the three places a party.
 *   14. Forms 9B (Request to Clerk), 11A (Affidavit for Jurisdiction), 11B (Default Judgment) and 18A (Summons to Witness),
 *      added 11 Dec 2026 (Lane B): each is in check 2's table (11A and 11B for a person who starts the case); 11B's debt
 *      box stays empty with the amount claimed held (the debt is the amount claimed minus payments since, not held);
 *      11B names the defendant judgment is given against only when the record holds exactly one, with a negative
 *      control; 9B's "My name is" is left to fill by hand with a representative recorded, with a negative control; with
 *      the side not known, none of the four places a party or the person's name; Civil Form 18A (a Civil step lists it)
 *      is never given Small Claims 18A's map.
 *   15. Forms 14A, 14B, 14C (offer, acceptance, withdrawal) and 14D (terms of settlement), added 11 Dec 2026 (Lane B):
 *      each is in check 2's table; with a representative recorded, 14A's name, "I am the" ticks and foot are left to
 *      fill by hand, with a negative control; no box of 14A or 14D holds the story's words or the amount claimed (the
 *      terms are the parties' decision); with the side not known, none of the four places a party or the person's name.
 *   16. Forms 1B and 1C (change of attendance method, and the objection), 11.2A (Request for Clerk's Order on Consent)
 *      and 11.3A (Notice of Discontinued Claim), added 11 Dec 2026 (Lane B): each is in check 2's table (11.3A for a
 *      person who starts the case); with a representative recorded, 1B's and 1C's "My name is" and "I am a" and 11.3A's
 *      name and address at the foot are left to fill by hand, with a negative control; 11.2A ticks no order and no
 *      statement, and 11.3A names no defendant it discontinues against, even with one defendant held (each is the
 *      parties' decision); with the side not known, none of the four places a party or the person's name, or ticks a box.
 *   17. Forms 20C and 20D (writs of seizure and sale), 20E (Notice of Garnishment) and 20P (Affidavit for Enforcement
 *      Request), added 11 Dec 2026 (Lane B): each is in check 2's table (the person who started the case is the
 *      creditor); with two defendants held, no box of 20C, 20D or 20E names a debtor (which of them the judgment is
 *      against is not held), with a negative control; no box of the four holds the amount claimed (the sums are the
 *      judgment's, not the claim's); 20P fills nothing below its heading (sworn evidence); with the side not known, none
 *      of the four places a party.
 *   18. Forms 20H (Notice of Examination), 20I (Financial Information Form), 20L (Notice of Default of Payment), 20M
 *      (Affidavit of Default of Payment) and 20R (Notice of Termination of Garnishment), added 11 Dec 2026 (Lane B): each
 *      is in check 2's table (20I for the person who is sued, the rest for the creditor); with two plaintiffs and two
 *      defendants held, no box names the one creditor or the one debtor, with a negative control; with a representative
 *      recorded, 20L's and 20R's signer boxes are left to fill by hand, with a negative control; 20I is offered only to
 *      the side that responds, fills only the debtor's name and never a company's; 20M fills nothing below its heading
 *      (sworn evidence); no box of the five holds the amount claimed; with the side not known, none places a party.
 *   19. Family Forms 8A (Application (Divorce)), 10A (Reply) and 12 (Notice of Withdrawal), added 11 Dec 2026 (Lane B):
 *      each is in check 2's table; with the side not known, none places a party or ticks a box; 8A is offered only to the
 *      person starting the case, 10A and 12 to either side; the older forms' one box for a side's name and address for
 *      service is left blank when a party has no address (it would look complete), with a negative control.
 *   20. Family Forms 14A (Affidavit (General)), 14C (Confirmation of Motion) and 35.1 (Affidavit (decision-making
 *      responsibility, parenting time, contact)), added 11 Dec 2026 (Lane B): each is in check 2's table; with the side
 *      not known, none places a party or ticks a box; all three are offered to either side; 14C's
 *      "My name is" and its applicant and respondent ticks are by hand when a lawyer is recorded for the person; 14A's
 *      deponent is never filled (a witness may swear it).
 *   21. Family Forms 6 (Acknowledgement of Service), 13A (Certificate of Financial Disclosure) and 15 (Motion to
 *      Change), added 12 Dec 2026 (Lane B): each is in check 2's table; with the side not known, none places a party or
 *      ticks a box; all three are offered to either side; Form 6 fills only the back's "To" (the person mailing the card,
 *      by hand when a lawyer is recorded), never what the person served writes; the "filed by" / "I am the" tick of 13A,
 *      13.1 and 14C follows the person's side, and has one copy (no map but signerBoxes.ts reads the side); Form 15's
 *      requesting party is the person and its responding party the other side, whichever side they are on; nothing in
 *      Form 15's affidavit is filled.
 *   22. every party detail a form box says to add in The parties is asked on the Parties step (B5, 15 Dec 2026).
 *   23. the "Needs review" note comes from the form map (`needsReview`; Form 10A's removed by the owner's C1) and is drawn by the fill button and the filled form
 *      only (B7, 15 Dec 2026).
 *   24. "Also known as" (the owner's live test, story T3, 19 Dec 2026: 20R filled the defendant's, 7A left it blank): with
 *      the plaintiff's and the defendant's other names held, every form with its own "Also known as" boxes fills them,
 *      each party's in its own box and never the other's; Form 7A, whose PDF gives the two boxes one name, leaves it
 *      blank with the exact words to write by hand ("Write '<name>' by hand in the defendant's 'Also known as' box.").
 *      Negative control: a 7A box filled with the defendant's other name is caught.
 *   25. Form 13A's witness rows (owner's BIG TEST 1 item 4b, 19 Dec 2026): story T3's witness and expert fill rows 1 and
 *      2 in the order entered (the expert's title and organisation start the address box; the name box holds the name
 *      alone), a detail not entered is "not given", rows 3 to 5 and the "other persons" rows stay blank, and a contact
 *      person entered first is never listed. With seven, the sixth and seventh go on the attached sheet, numbered on.
 *
 * WHAT FAILURE THIS CATCHES: a saved official form with no map, a box filled from anything but the record, a party on the
 * wrong side of a form, or a map whose box names drifted from the PDF.
 *
 * Run: npm run test:form-maps (this file runs after verifyFormMaps.ts)
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { FORM_MAPS, filledFormFor } from "../../src/lib/case-system/forms/maps";
import { FORM_9A } from "../../src/lib/case-system/forms/maps/form9A";
import { FORM_7A } from "../../src/lib/case-system/forms/maps/form7A";
import { FORM_10A, FORM_10A_DEFENDANT_BOXES, OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { FORM_8A } from "../../src/lib/case-system/forms/maps/form8A";
import { FORM_13A } from "../../src/lib/case-system/forms/maps/form13A";
import { FORM_15A } from "../../src/lib/case-system/forms/maps/form15A";
import { FORM_15B } from "../../src/lib/case-system/forms/maps/form15B";
import { FORM_9B } from "../../src/lib/case-system/forms/maps/form9B";
import { FORM_11A } from "../../src/lib/case-system/forms/maps/form11A";
import { FORM_11B } from "../../src/lib/case-system/forms/maps/form11B";
import { FORM_18A } from "../../src/lib/case-system/forms/maps/form18A";
import { FORM_14A } from "../../src/lib/case-system/forms/maps/form14A";
import { FORM_14B } from "../../src/lib/case-system/forms/maps/form14B";
import { FORM_14C } from "../../src/lib/case-system/forms/maps/form14C";
import { FORM_14D } from "../../src/lib/case-system/forms/maps/form14D";
import { FORM_1B } from "../../src/lib/case-system/forms/maps/form1B";
import { FORM_1C } from "../../src/lib/case-system/forms/maps/form1C";
import { FORM_11_2A } from "../../src/lib/case-system/forms/maps/form11_2A";
import { FORM_11_3A } from "../../src/lib/case-system/forms/maps/form11_3A";
import { FORM_20C } from "../../src/lib/case-system/forms/maps/form20C";
import { FORM_20D } from "../../src/lib/case-system/forms/maps/form20D";
import { FORM_20E } from "../../src/lib/case-system/forms/maps/form20E";
import { FORM_20P } from "../../src/lib/case-system/forms/maps/form20P";
import { FORM_20H } from "../../src/lib/case-system/forms/maps/form20H";
import { FORM_20I } from "../../src/lib/case-system/forms/maps/form20I";
import { FORM_20L } from "../../src/lib/case-system/forms/maps/form20L";
import { FORM_20M } from "../../src/lib/case-system/forms/maps/form20M";
import { FORM_20R } from "../../src/lib/case-system/forms/maps/form20R";
import { FORM_1A, additionalParties, form1ACopies } from "../../src/lib/case-system/forms/maps/form1A";
import { FAMILY_FORM_8 } from "../../src/lib/case-system/forms/maps/familyForm8";
import { FAMILY_FORM_10 } from "../../src/lib/case-system/forms/maps/familyForm10";
import { FAMILY_FORM_13 } from "../../src/lib/case-system/forms/maps/familyForm13";
import { FAMILY_FORM_13_1 } from "../../src/lib/case-system/forms/maps/familyForm13_1";
import { FAMILY_FORM_8A } from "../../src/lib/case-system/forms/maps/familyForm8A";
import { FAMILY_FORM_10A } from "../../src/lib/case-system/forms/maps/familyForm10A";
import { FAMILY_FORM_12 } from "../../src/lib/case-system/forms/maps/familyForm12";
import { FAMILY_FORM_14A } from "../../src/lib/case-system/forms/maps/familyForm14A";
import { FAMILY_FORM_14C } from "../../src/lib/case-system/forms/maps/familyForm14C";
import { FAMILY_FORM_35_1 } from "../../src/lib/case-system/forms/maps/familyForm35_1";
import { FAMILY_FORM_6 } from "../../src/lib/case-system/forms/maps/familyForm6";
import { FAMILY_FORM_13A } from "../../src/lib/case-system/forms/maps/familyForm13A";
import { FAMILY_FORM_15 } from "../../src/lib/case-system/forms/maps/familyForm15";
import { FAMILY_FORM_14 } from "../../src/lib/case-system/forms/maps/familyForm14";
import { FAMILY_FORM_15B } from "../../src/lib/case-system/forms/maps/familyForm15B";
import { FAMILY_FORM_15C } from "../../src/lib/case-system/forms/maps/familyForm15C";
import { FAMILY_FORM_17 } from "../../src/lib/case-system/forms/maps/familyForm17";
import { FAMILY_FORM_17A } from "../../src/lib/case-system/forms/maps/familyForm17A";
import { FAMILY_FORM_17C } from "../../src/lib/case-system/forms/maps/familyForm17C";
import { FAMILY_FORM_17E } from "../../src/lib/case-system/forms/maps/familyForm17E";
import { FAMILY_FORM_17F } from "../../src/lib/case-system/forms/maps/familyForm17F";
import { FAMILY_FORM_13B } from "../../src/lib/case-system/forms/maps/familyForm13B";
import { FAMILY_FORM_22A } from "../../src/lib/case-system/forms/maps/familyForm22A";
import { FAMILY_FORM_23 } from "../../src/lib/case-system/forms/maps/familyForm23";
import { FAMILY_FORM_23C } from "../../src/lib/case-system/forms/maps/familyForm23C";
import { FAMILY_FORM_29E } from "../../src/lib/case-system/forms/maps/familyForm29E";
import { FAMILY_FORM_30B } from "../../src/lib/case-system/forms/maps/familyForm30B";
import { FAMILY_FORM_36 } from "../../src/lib/case-system/forms/maps/familyForm36";
import { attachedSections, fillForm, pdfValues, type BoxValue, type FormMapDefinition, type FormContext } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { fitValue } from "../../src/lib/case-system/forms/textFit";
import { fillOfficialPdf, officialPdfBytes, pdfBoxes } from "../../src/lib/case-system/forms/officialPdf";
import { PARTY_DETAILS, type PartiesRecord } from "../../src/lib/case-system/parties/parties";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { siteQuestions } from "../../src/lib/case-system/siteQuestions";
import { sourcedAnswerListText } from "../../app/builder/_components/sourcedAnswers";
import { questionOfFormFact } from "../../src/lib/case-system/flow/pageAddress";

const ID = "00000000-0000-4000-8000-000000000613";
const checkpoint = (court: "small-claims" | "family", sections: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: ID, courtPath: court, revision: ID, sections: sections as never });
const at = (street: string, city: string, postalCode: string) => ({ street, city, province: "ON", postalCode });

// ---- The defence: the person is sued, with a second defendant; two plaintiffs, the first with a representative ----
const DEFENCE_STORY =
  "I hired Example Renovations Inc. in June 2026 to redo my kitchen. They left in August 2026 with the cabinets unfinished and the sink not connected. I paid $2,000 up front and I do not agree that I owe the $3,200 they claim.\n\n" +
  "What did you pay them with? An e-transfer on June 3, 2026.\n\n" +
  "My name is Test Avery Defendant, 7 Sample Crescent, Kingston ON K7L 1A1, phone 613-555-0142.";
const DEFENCE_PARTIES: PartiesRecord = {
  version: 1,
  declined: [],
  list: [
    { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", secondName: "Avery", lastName: "Defendant", alsoKnownAs: "T. A. Defendant", ...at("7 Sample Crescent", "Kingston", "K7L 1A1"), phone: "613-555-0142", email: "test.defendant@example.com" }, unsure: [] },
    { id: "d2", side: "yours", kind: "company", details: { companyName: "Second Defendant Ltd.", ...at("8 Sample Crescent", "Kingston", "K7L 1A2") }, unsure: [] },
    { id: "p1", side: "other", kind: "company", details: { companyName: "Example Renovations Inc.", ...at("50 Example Road", "Ottawa", "K2P 0A5"), phone: "613-555-0190", email: "office@example.com", repName: "Rowan Paralegal", repLso: "P99887", repStreet: "3 Rep Street", repCity: "Ottawa", repProvince: "ON", repPostalCode: "K2P 1B1", repPhone: "613-555-0191", repEmail: "rowan@example.com" }, unsure: [] },
    { id: "p2", side: "other", kind: "person", details: { firstName: "Pat", lastName: "Owner", ...at("50 Example Road", "Ottawa", "K2P 0A5") }, unsure: [] },
  ],
};
const DEFENCE = checkpoint("small-claims", {
  situation: { record: { where: "served", court: "small-claims" } },
  story: { text: DEFENCE_STORY },
  home: { understoodAnswers: [{ question: "What did you pay them with?", answer: "An e-transfer on June 3, 2026." }] },
  "small-claims": { input: { amountClaimed: "3200" } },
  caseFile: { parties: DEFENCE_PARTIES },
});
/** The same defence, with the person's answers to their own claim's questions (Form 10A; site owner, 11 Dec 2026). */
const withOwnClaim = (answers: Record<string, string>) => checkpoint("small-claims", { ...(DEFENCE.sections as Record<string, unknown>), builder: { initialAnswers: answers } });
/** Their own claim is against the person who sued them: the 10A table's case. */
const OWN_CLAIM_VS_PLAINTIFF = withOwnClaim({ "sc-own-claim-against": ownClaimChoice("other-party") });

// ---- The person starts the case against one company (Forms 11A and 11B are the plaintiff's) ----
const STARTER_PARTIES: PartiesRecord = { version: 1, declined: [], list: [DEFENCE_PARTIES.list[0], DEFENCE_PARTIES.list[2]] };
const DEFENCE_AS_STARTER = checkpoint("small-claims", {
  situation: { record: { where: "starting", court: "small-claims", filed: "nothing" } },
  caseFile: { parties: { ...DEFENCE_PARTIES, list: DEFENCE_PARTIES.list.filter((party) => party.id !== "d2") } },
});
const STARTER = checkpoint("small-claims", {
  situation: { record: { where: "starting", court: "small-claims", filed: "nothing" } },
  story: { text: DEFENCE_STORY },
  "small-claims": { input: { amountClaimed: "3200" } },
  caseFile: { parties: STARTER_PARTIES },
});

// ---- Family: the same two people; the person starts the case (Form 8) or answers it (Forms 10, 13, 13.1) ----
const FAMILY_PARTIES: PartiesRecord = {
  version: 1,
  declined: [],
  list: [
    { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Person", ...at("21 Example Avenue", "Sudbury", "P3A 1A1"), phone: "705-555-0101", email: "test.person@example.com" }, unsure: [] },
    { id: "o1", side: "other", kind: "person", details: { firstName: "Test", secondName: "Rae", lastName: "Other", ...at("44 Example Drive", "Sudbury", "P3B 2B2"), phone: "705-555-0144", repName: "Lee Counsel", repStreet: "9 Law Lane", repCity: "Sudbury", repProvince: "ON", repPostalCode: "P3C 3C3", repPhone: "705-555-0199", repEmail: "lee@example.com" }, unsure: [] },
  ],
};
const family = (where: "starting" | "served") => checkpoint("family", {
  situation: { record: { where, court: "family", ...(where === "starting" ? { filed: "nothing" } : {}) } },
  story: { text: "We separated on March 1, 2026. Our two children live with me." },
  builder: { triageState: { record: { marriedToOtherParty: "yes", caseInvolvesChildren: "yes" } } },
  caseFile: { parties: FAMILY_PARTIES },
});
const FAMILY_APPLICANT = family("starting");
const FAMILY_RESPONDENT = family("served");

// ---- The hand-written tables: every box that should hold something. Every other box must read back empty. ----
const EXPECTED_9A: Record<string, BoxValue> = {
  "Additional plaintiff(s) listed on attached Form 1A": true,
  "Last name or name of company for plaintiff": "Example Renovations Inc.",
  "Plaintiff's Address (street number, apartment, unit)": "50 Example Road", "Plaintiff's city/town": "Ottawa", "Plaintiff's province": "ON", "Plaintiff's Phone number": "613-555-0190", "Plaintiff's postal code": "K2P 0A5", "Plaintiff's email address": "office@example.com",
  "Plaintiff's representative's name": "Rowan Paralegal", "Plaintiff's representative's Law Society of Ontario number": "P99887", "Plaintiff's Representative's address (street number, apartment. unit)": "3 Rep Street", "Plaintiff's representative's city/town": "Ottawa", "Plaintiff's representative's province": "ON", "Plaintiff's representative's phone number": "613-555-0191", "Plaintiff's representative's postal code": "K2P 1B1", "Plaintiff's representative's email address": "rowan@example.com",
  "Additional defendant(s) listed on attached Form 1A": true,
  "Last name or name of company for defendant": "Defendant", "First name of defendant": "Test", "Second name of defendant": "Avery", "Defendant also known as": "T. A. Defendant",
  "Defendant's address (street number, apartment, unit)": "7 Sample Crescent", "Defendant's city/town": "Kingston", "Defendant's province": "ON", "Defendant's phone number": "613-555-0142", "Defendant's postal code": "K7L 1A1", "Defendant's email address": "test.defendant@example.com",
  "Name(s) of defendant(s)": "Test Avery Defendant; Second Defendant Ltd.",
  // Since 27 Dec 2026 Form 9A's reasons are numbered paragraphs from the confirmed record, as Form 7A's (the owner's live
  // tests, item 3; forms/claimReasons.ts defenceCodeParagraphsOf): the parties by their names, then the person's own words.
  "Reasons for disputing the claim and details": "1. We are Test Avery Defendant and Second Defendant Ltd., the defendants. The plaintiffs are Example Renovations Inc. and Pat Owner. 2. I hired Example Renovations Inc. in June 2026 to redo my kitchen. They left in August 2026 with the cabinets unfinished and the sink not connected. I paid $2,000 up front and I do not agree that I owe the $3,200 they claim.",
};
/**
 * Form 10A for the same defence, the person's own claim against the person who sued them (OWN_CLAIM_VS_PLAINTIFF): the
 * person's own details in the "Plaintiff by Defendant's Claim" boxes. The "Defendant" boxes hold the case's other party,
 * read from its one owner, because the person said their claim is against the person who sued them (site owner, 11 Dec
 * 2026, replacing 7 Dec's a3, when they held the other party with no answer). No reasons or amount for the person's own
 * claim (the story and amount are the plaintiff's claim). The Form 1A tick stays blank: two parties sued the person, and
 * which of them the claim is against is not held.
 */
const EXPECTED_10A: Record<string, BoxValue> = {
  // The Defendant by Defendant's Claim: the other party of the case (the first plaintiff), read from its one owner (caseFile/otherParty.ts).
  "Last name, or name of company - Defendant": "Example Renovations Inc.", "Address (street number, apt., unit) - Defendant": "50 Example Road", "City/Town - Defendant": "Ottawa", "Province - Defendant": "ON", "Phone Number - Defendant": "613-555-0190", "Postal code - Defendant": "K2P 0A5", "Email address - Defendant": "office@example.com",
  "Defendant's Representative": "Rowan Paralegal", "Defendant's Representative's Law Society of Ontario Number": "P99887", "Address (street number, apt., unit) - Defendant's Representative": "3 Rep Street", "City/Town - Defendant's Representative": "Ottawa", "Province - Defendant's Representative": "ON", "Phone number - Defendant's Representative": "613-555-0191", "Postal code - Defendant's Representative": "K2P 1B1", "Email address - Defendant's Representative": "rowan@example.com",
  "Last name, or name of company - Plaintiff": "Defendant", "First name - Plaintiff": "Test", "Second name - Plaintiff": "Avery", "Also known as - Plaintiff": "T. A. Defendant",
  "Address (street number, apt., unit) - Plaintiff": "7 Sample Crescent", "City/Town - Plaintiff": "Kingston", "Province - Paintiff": "ON", "Phone number - Plaintiff": "613-555-0142", "Postal code  - Plaintiff": "K7L 1A1", "Email address  - Plaintiff": "test.defendant@example.com",
};
/** Form 1A for the defence (one copy): entry 1 the plaintiffs' second party, entry 2 the person's co-defendant; entry 3 empty. */
const EXPECTED_1A_DEFENCE: Record<string, BoxValue> = {
  "Plaintiff 1": true, "Plaintiff number 1": "2",
  "Last name or name of company 1": "Owner", "First name 1": "Pat", "Address (street number, apartment, unit) 1": "50 Example Road", "City/Town 1": "Ottawa", "Province 1": "ON", "Postal code 1": "K2P 0A5",
  "Defendant 2": true, "Defendant number 2": "2",
  "Last name or name of company 2": "Second Defendant Ltd.", "Address (street number, apartment, unit) 2": "8 Sample Crescent", "City/Town 2": "Kingston", "Province 2": "ON", "Postal code 2": "K7L 1A2",
};
const EXPECTED_8A: Record<string, BoxValue> = {
  "Plaintiff(s)": "Example Renovations Inc.; Pat Owner",
  "Defendant(s)": "Test Avery Defendant; Second Defendant Ltd.",
};
/**
 * Forms 13A, 15A and 15B for the same defence (Lane B, 10 Dec 2026). Each holds only the court and the parties: 13A also
 * the person's own name and contact details at the foot (no representative is recorded for them). The witnesses, the
 * motion and every sworn box stay empty: the record does not hold them, and an affidavit is never filled from the story.
 */
const EXPECTED_13A: Record<string, BoxValue> = {
  "Plaintiff(s)": "Example Renovations Inc.; Pat Owner",
  "Defendant(s)": "Test Avery Defendant; Second Defendant Ltd.",
  "Name of party/representative": "Test Avery Defendant",
  "Name, address, email address and phone number of party or representative": "Test Avery Defendant, 7 Sample Crescent, Kingston ON, K7L 1A1, test.defendant@example.com, 613-555-0142",
};
const EXPECTED_15A: Record<string, BoxValue> = {
  "Additional plaintiff(s) listed on attached Form 1A": true,
  "Last name, or name of company for plantiff": "Example Renovations Inc.",
  "Plantiff's Address (street number, apartment., unit)": "50 Example Road", "City/Town for plantiff": "Ottawa", "Province for plantiff": "ON", "Plantiff's phone number": "613-555-0190", "Plantiff's postal code": "K2P 0A5", "Plantiff's email address": "office@example.com",
  "Plantiff's representative's name": "Rowan Paralegal", "Plantiff's representative's Law Society of Ontario number": "P99887", "Plantiff's representative's address (street number, apartment., unit)": "3 Rep Street", "City/Town for plantiff's representative": "Ottawa", "Province for plantiff's representative": "ON", "Plantiff's representative's phone number": "613-555-0191", "Plantiff's representative's postal code": "K2P 1B1", "Plantiff's representative's email address": "rowan@example.com",
  "Additional defendant(s) listed on attached Form 1A": true,
  "Last name or name of company for defendant": "Defendant", "First name for defendant": "Test", "Second name for defendant": "Avery", "Defendant also known as": "T. A. Defendant",
  "Defendant's address (street number, apartment., unit)": "7 Sample Crescent", "City/Town for defendant": "Kingston", "Province for defendant": "ON", "Defendant's phone number": "613-555-0142", "Defendant's postal code": "K7L 1A1", "Defendant's email address": "test.defendant@example.com",
};
const EXPECTED_15B: Record<string, BoxValue> = {
  // The court's own file ships this box holding one space (read from the unfilled PDF, 10 Dec 2026); with no court office
  // held, the site writes nothing into it, so the published value stays.
  "Name of Small Claims Court": " ",
  "Plaintiff(s)/Creditor(s)": "Example Renovations Inc.; Pat Owner",
  "Defendant(s)/Debtor(s)": "Test Avery Defendant; Second Defendant Ltd.",
};
/**
 * Forms 9B and 18A for the same defence, and 11A and 11B for the person who starts the case (Lane B, 11 Dec 2026). Each
 * holds the court and the parties, and the person's own name where the form asks it. The requests to the clerk, the sworn
 * boxes, the sums of a default judgment, the witness and the trial stay empty: the record does not hold them.
 */
const P9B = "form1[0].page1[0].body[0].";
const EXPECTED_9B: Record<string, BoxValue> = {
  [`${P9B}Between[0].plaintiff[0]`]: "Example Renovations Inc.; Pat Owner",
  [`${P9B}Between[0].defendants[0]`]: "Test Avery Defendant; Second Defendant Ltd.",
  [`${P9B}Between[0].requestingParty[0]`]: "Test Avery Defendant",
};
const EXPECTED_11A: Record<string, BoxValue> = {
  "Plaintiff(s)": "Test Avery Defendant",
  "Defendant(s)": "Example Renovations Inc.",
};
const EXPECTED_11B: Record<string, BoxValue> = {
  "Last name, or name of company - plaintiff": "Defendant", "First name - plaintiff": "Test", "Second name - plaintiff": "Avery", "Also known as - plaintiff": "T. A. Defendant",
  "Address (street number, apt., unit) - plaintiff": "7 Sample Crescent", "City/Town - plaintiff": "Kingston", "Province - plaintiff": "ON", "Phone number - plaintiff": "613-555-0142", "Postal code - plaintiff": "K7L 1A1", "Email address - plaintiff": "test.defendant@example.com",
  "Last name, or name of company - Defendant": "Example Renovations Inc.",
  "Address (street number, apt., unit) - Defendant": "50 Example Road", "City/Town - Defendant": "Ottawa", "Province - Defendant": "ON", "Phone number - Defendant": "613-555-0190", "Postal code - Defendant": "K2P 0A5", "Email address - Defendant": "office@example.com",
  "Defendant's Representative": "Rowan Paralegal", "Law Society of Ontario Number - Defendant's Representative": "P99887", "Address (street number, apt., unit) - Defendant's Representative": "3 Rep Street", "City/Town - Defendant's Representative": "Ottawa", "Province - Defendant's Representative": "ON", "Phone number - Defendant's Representative": "613-555-0191", "Postal code - Defendant's Representative": "K2P 1B1", "Email address - Defendant's Representative": "rowan@example.com",
  // "DEFAULT JUDGMENT IS GIVEN against": the record holds one defendant, so it is that one.
  "Last name or name of company - Defendant 1": "Example Renovations Inc.",
};
const EXPECTED_18A: Record<string, BoxValue> = {
  "Plaintiff(s)": "Example Renovations Inc.; Pat Owner",
  "Defendant(s)": "Test Avery Defendant; Second Defendant Ltd.",
  "Name of party": "Test Avery Defendant",
};
/**
 * Forms 14A, 14B and 14C for the same defence (Lane B, 11 Dec 2026): the court, the parties, "My name is", the
 * "Defendant" tick, and the person's name, address and phone at the foot; 14D the parties only. The offer, its terms,
 * the settlement and every signature stay empty.
 */
const offerExpected = (foot: string, address: string): Record<string, BoxValue> => ({
  [`${P9B}Between[0].plaintiff[0]`]: "Example Renovations Inc.; Pat Owner",
  [`${P9B}Between[0].defendants[0]`]: "Test Avery Defendant; Second Defendant Ltd.",
  [`${P9B}Between[0].nameOfsmallclaims[0]`]: "Test Avery Defendant",
  [`${P9B}#subform[2].#subform[3].settlement2[0]`]: true,
  [`${P9B}#subform[2].pag2[0].${foot}con[0]`]: "Test Avery Defendant",
  [`${P9B}#subform[2].pag2[0].${foot}${address}.address[0].address1[0]`]: "7 Sample Crescent, Kingston ON, K7L 1A1, 613-555-0142",
});
const EXPECTED_14A = offerExpected("#subform[4].", "#subform[5]");
const EXPECTED_14B = offerExpected("#subform[1].", "#subform[2]");
const EXPECTED_14C = offerExpected("#subform[1].", "#subform[2]");
const EXPECTED_14D: Record<string, BoxValue> = {
  [`${P9B}#subform[2].plaintiff[0]`]: "Example Renovations Inc.; Pat Owner",
  [`${P9B}#subform[2].defendants[0]`]: "Test Avery Defendant; Second Defendant Ltd.",
};
/**
 * Forms 1B and 1C for the same defence, 11.2A for the same case, and 11.3A for the person who starts the case (Lane B,
 * 11 Dec 2026). Each holds the court and the parties, and the person's own name (and side, address and phone) where the
 * form asks it. The hearing, the method asked for, the orders consented to, the defendants discontinued against, the
 * reasons and every signature stay empty: they are the person's to decide and write.
 */
const EXPECTED_1B: Record<string, BoxValue> = {
  "Plaintiff(s)": "Example Renovations Inc.; Pat Owner",
  "Defendant(s)": "Test Avery Defendant; Second Defendant Ltd.",
  "Name of requesting person": "Test Avery Defendant",
  "Indicate plaintiff, defendant, or representative": "defendant",
};
const EXPECTED_1C: Record<string, BoxValue> = { ...EXPECTED_1B };
const EXPECTED_11_2A: Record<string, BoxValue> = {
  "Additional plaintiff(s) listed on attached Form 1A": true,
  "Last name or name of company - Plaintiff": "Example Renovations Inc.",
  "Address (street number, apt., unit) - Plaintiff": "50 Example Road", "City/Town - Plaintiff": "Ottawa", "Province - Plaintiff": "ON", "Phone number - Plaintiff": "613-555-0190", "Postal code - Plaintiff": "K2P 0A5", "Email address - Plaintiff": "office@example.com",
  "Plaintiff's Representative": "Rowan Paralegal", "Law Society of Ontario Number - Plaintiff's Representative": "P99887", "Address (street number, apt., unit) - Plaintiff's Representative": "3 Rep Street", "City/Town - Plaintiff's Representative": "Ottawa", "Province - Plaintiff's Representative": "ON", "Phone number - Plaintiff's Representative": "613-555-0191", "Postal code - Plaintiff's Representative": "K2P 1B1", "Email address - Plaintiff's Representative": "rowan@example.com",
  "Additional defendant(s) listed on attached Form 1A": true,
  "Last name or name of company - Defendant": "Defendant", "First name - Defendant": "Test", "Second name - Defendant": "Avery", "Also known as - Defendant": "T. A. Defendant",
  "Address (street number, apt., unit) - Defendant": "7 Sample Crescent", "City/Town  - Defendant": "Kingston", "Province - Defendant": "ON", "Phone number - Defendant": "613-555-0142", "Postal code  - Defendant": "K7L 1A1", "Email address - Defendant": "test.defendant@example.com",
  "Name of party": "Test Avery Defendant",
};
const EXPECTED_11_3A: Record<string, BoxValue> = {
  [`${P9B}pg1[0].plaintiff[0]`]: "Test Avery Defendant",
  [`${P9B}pg1[0].defendants[0]`]: "Example Renovations Inc.",
  [`${P9B}pg1[0].secondName[0]`]: "Test Avery Defendant",
  [`${P9B}pg1[0].addr[0].addrlines[0]`]: "7 Sample Crescent, Kingston ON, K7L 1A1, 613-555-0142",
};
/**
 * Forms 20C, 20D, 20E and 20P for the person who starts the case against one company (Lane B, 11 Dec 2026): the person is
 * the creditor, the one defendant the debtor. The order's date, the bailiff, sheriff or garnishee, the sums and the sworn
 * boxes of 20P stay empty.
 */
const CREDITOR = (box: (part: string) => string): Record<string, BoxValue> => ({
  [box("Last name, or name of company")]: "Defendant", [box("First name")]: "Test", [box("Second name")]: "Avery", [box("Also known as")]: "T. A. Defendant",
  [box("Address (street number, apt., unit)")]: "7 Sample Crescent", [box("City/Town")]: "Kingston", [box("Province")]: "ON", [box("Phone number")]: "613-555-0142", [box("Postal code")]: "K7L 1A1", [box("Email address")]: "test.defendant@example.com",
});
const DEBTOR = (box: (part: string) => string): Record<string, BoxValue> => ({
  [box("Last name, or name of company")]: "Example Renovations Inc.",
  [box("Address (street number, apt., unit)")]: "50 Example Road", [box("City/Town")]: "Ottawa", [box("Province")]: "ON", [box("Phone number")]: "613-555-0190", [box("Postal code")]: "K2P 0A5", [box("Email address")]: "office@example.com",
});
const DEBTOR_REP = (lso: string): Record<string, BoxValue> => ({
  "Debtor's Representative": "Rowan Paralegal", [`${lso} - Debtor's Representative`]: "P99887", "Address (street number, apt., unit) - Debtor's Representative": "3 Rep Street", "City/Town - Debtor's Representative": "Ottawa", "Province - Debtor's Representative": "ON", "Phone number - Debtor's Representative": "613-555-0191", "Postal code - Debtor's Representative": "K2P 1B1", "Email address - Debtor's Representative": "rowan@example.com",
});
const WRIT_PAGE_2: Record<string, BoxValue> = { "Name of creditor(s)": "Test Avery Defendant", "Last name, or name of company": "Example Renovations Inc." };
const EXPECTED_20C: Record<string, BoxValue> = { ...CREDITOR((part) => `${part} - creditor`), ...DEBTOR((part) => `${part} - debtor`), ...DEBTOR_REP("Law Society of Ontario Number"), ...WRIT_PAGE_2 };
// Form 20D's page-1 party boxes are one line high (11 to 13pt) but flagged multi-line, with a fitted size, in the court's
// file; textFit.ts held every multi-line box to 8pt, refusing each value, until 19 Dec 2026 (SHORT_VALUE_LINES: one or two
// lines are held to 6pt). The table holds the property, not an outcome: each value prints exactly when textFit says it
// fits, and the box is empty otherwise.
const printable = (pdfFile: string, table: Record<string, BoxValue>): Record<string, BoxValue> =>
  Object.fromEntries(Object.entries(table).filter(([box, value]) => typeof value !== "string" || fitValue(pdfFile, box, value)?.fits !== false));
const EXPECTED_20D: Record<string, BoxValue> = printable("docs/sources/forms/scr-20d-may25-en-fil.pdf", { ...CREDITOR((part) => `${part} - creditor`), ...DEBTOR((part) => `${part} - debtor`), ...DEBTOR_REP("Law Society of Ontario number"), ...WRIT_PAGE_2 });
const EXPECTED_20E: Record<string, BoxValue> = { ...CREDITOR((part) => `${part} - creditor`), ...DEBTOR((part) => `${part} - debtor`), "Name of Creditor": "Test Avery Defendant", "Name of Debtor": "Example Renovations Inc." };
const EXPECTED_20P: Record<string, BoxValue> = { "Plaintiff(s)/Creditor(s)": "Test Avery Defendant", "Defendant(s)/Debtor(s)": "Example Renovations Inc." };
/**
 * Forms 20H, 20L, 20M and 20R for the same creditor, and 20I for the person who is sued (the debtor completes it) (Lane
 * B, 11 Dec 2026). Who is to be examined, the judgment's date and court, the sums, the order or proposal defaulted on, the
 * garnishment being ended, the debtor's money on 20I and every sworn box of 20M stay empty.
 */
const OWN_ADDRESS = "7 Sample Crescent, Kingston ON, K7L 1A1";
const EXPECTED_20H: Record<string, BoxValue> = {
  "Creditor(s)": "Test Avery Defendant", "Debtor(s)": "Example Renovations Inc.",
  "Name of creditor": "Test Avery Defendant", "Address of creditor": OWN_ADDRESS, "Name of debtor": "Example Renovations Inc.",
};
const EXPECTED_20I: Record<string, BoxValue> = { "form1[0].page1[0].body[0].page2[0].name[0]": "Test Avery Defendant" };
const EXPECTED_20L: Record<string, BoxValue> = {
  "Plaintiff(s)/Creditor(s)": "Test Avery Defendant", "Defendant(s)/Debtor(s)": "Example Renovations Inc.",
  "Name of defendant(s)/debtor(s)": "Example Renovations Inc.", "Name of plaintiff(s)/creditor(s)": "Test Avery Defendant",
  "Name, address and phone number of plaintiff/creditor or representative": `Test Avery Defendant\n${OWN_ADDRESS}, 613-555-0142`,
};
const EXPECTED_20M: Record<string, BoxValue> = { ...EXPECTED_20P };
const R20 = "form1[0].page1[0].body[0].#subform[2].";
const EXPECTED_20R: Record<string, BoxValue> = {
  [`${R20}between[0].plaintiff[0]`]: "Test Avery Defendant", [`${R20}between[0].defendants[0]`]: "Example Renovations Inc.",
  [`${R20}sub1[0].debtor[0].lastName[0]`]: "Example Renovations Inc.", [`${R20}sub1[0].debtor[0].address[0]`]: "50 Example Road, Ottawa ON, K2P 0A5",
  [`${R20}end[0].secondName[0]`]: "Test Avery Defendant", [`${R20}end[0].addr[0].addrlines[0]`]: `${OWN_ADDRESS}, 613-555-0142`,
};
const EXPECTED_F8: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name": "Test Person", "Applicant(s) - Address": "21 Example Avenue, Sudbury ON, P3A 1A1", "Applicant(s) - Phone & fax": "705-555-0101", "Applicant(s) - Email": "test.person@example.com",
  "Respondent(s) - Full legal name": "Test Rae Other", "Respondent(s) - Address": "44 Example Drive, Sudbury ON, P3B 2B2", "Respondent(s) - Phone & fax": "705-555-0144",
  "Respondent(s) Lawyer - Full legal name": "Lee Counsel", "Respondent(s) Lawyer - Address": "9 Law Lane, Sudbury ON, P3C 3C3", "Respondent(s) Lawyer - Phone & fax": "705-555-0199", "Respondent(s) Lawyer - Email": "lee@example.com",
  "Municipality & province - applicant": "Sudbury, ON", "Municipality & province - respondent": "Sudbury, ON",
  "Married on": true,
};
const EXPECTED_F10: Record<string, BoxValue> = {
  // The applicant's address box on the official Form 10 is one line at a fixed 12pt, 200pt wide: this ordinary address
  // does not fit (pdf.js printed "44 Example Drive, Sudbury ON," and lost the postal code below the box, 15 Nov 2026).
  // It is left blank and the screen gives the whole address to write by hand (check 9).
  "Full legal name - Applicant(s)": "Test Rae Other", "Phone & fax - Applicant(s)": "705-555-0144",
  "Name - Applicant(s) Lawyer": "Lee Counsel", "Address - Applicant(s) Lawyer": "9 Law Lane, Sudbury ON, P3C 3C3", "Phone & fax - Applicant(s) Lawyer": "705-555-0199", "Email - Applicant(s) Lawyer": "lee@example.com",
  "Full legal name - Respondent(s)": "Test Person", "Address - Respondent(s)": "21 Example Avenue, Sudbury ON, P3A 1A1", "Phone & fax - Respondent(s)": "705-555-0101", "Email - Respondent(s)": "test.person@example.com",
  "Full legal name": "Test Person",
  // The official PDF itself starts this box with "1. " (its own numbering); the site leaves it as published.
  "Facts that form the legal basis for my position in paragraph 2": "1. ",
};
const EXPECTED_F13: Record<string, BoxValue> = {
  "Full legal name - Applicant(s)": "Test Rae Other", "Address - Applicant(s)": "44 Example Drive, Sudbury ON, P3B 2B2", "Phone & fax - Applicant(s)": "705-555-0144",
  "Full legal name - Applicant(s) Lawyer": "Lee Counsel", "Address - Applicant(s) Lawyer": "9 Law Lane, Sudbury ON, P3C 3C3", "Phone & fax - Applicant(s) Lawyer": "705-555-0199", "Email - Applicant(s) Lawyer": "lee@example.com",
  "Full legal name - Respondent(s)": "Test Person", "Address - Respondent(s)": "21 Example Avenue, Sudbury ON, P3A 1A1", "Phone & fax - Respondent(s)": "705-555-0101", "Email - Respondent(s)": "test.person@example.com",
  "Full legal name": "Test Person", "Municipality & province": "Sudbury, ON",
};
const EXPECTED_F13_1: Record<string, BoxValue> = {
  "Applicant(s) — Full legal name": "Test Rae Other", "Applicant(s) — Address": "44 Example Drive, Sudbury ON, P3B 2B2", "Applicant(s) — Phone & fax": "705-555-0144",
  "Applicant(s) — Lawyer Full legal name": "Lee Counsel", "Applicant(s) — Lawyer Address": "9 Law Lane, Sudbury ON, P3C 3C3", "Applicant(s) — Lawyer Phone & fax": "705-555-0199", "Applicant(s) — Lawyer Email": "lee@example.com",
  "Respondent(s) — Full legal name": "Test Person", "Respondent(s) — Address": "21 Example Avenue, Sudbury ON, P3A 1A1", "Respondent(s) — Phone & fax": "705-555-0101", "Respondent(s) — Email": "test.person@example.com",
  "This form is filed by the respondent": true,
  "full legal name": "Test Person", "municipality & province": "Sudbury, ON",
};
/** Family 8A for the person applying (Lane B, 11 Dec 2026): as Form 8, in 8A's own box names. */
const EXPECTED_F8A: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name": "Test Person", "Applicant(s) - Address": "21 Example Avenue, Sudbury ON, P3A 1A1", "Applicant(s) - Phone & fax": "705-555-0101", "Applicant(s) - Email": "test.person@example.com",
  "Respondent(s) - Full legal name": "Test Rae Other", "Respondent(s) - Address": "44 Example Drive, Sudbury ON, P3B 2B2", "Respondent(s) - Phone & fax": "705-555-0144",
  "Respondent(s) Lawyer - Full legal name": "Lee Counsel", "Respondent(s) Lawyer - Address": "9 Law Lane, Sudbury ON, P3C 3C3", "Respondent(s) Lawyer - Phone & fax": "705-555-0199", "Respondent(s) Lawyer - Email": "lee@example.com",
  "Applicant - Resident in (municipality & province)": "Sudbury, ON", "Respondent/Joint Applicant - Resident in (municipality & province)": "Sudbury, ON",
  "Married": true,
};
/** Family 10A, the person applying replies (Lane B, 11 Dec 2026): each side's names on its first line, the rest on its second. */
const F10A = "form1[0].page1[0].body[0]";
const EXPECTED_F10A: Record<string, BoxValue> = {
  [`${F10A}.applicants[0].appliant[0].textfield[0]`]: "Test Person",
  [`${F10A}.applicants[0].appliant[0].textfield[1]`]: "21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  [`${F10A}.respondents[0].respondant[0].textfield[0]`]: "Test Rae Other",
  [`${F10A}.respondents[0].respondant[0].textfield[1]`]: "44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  [`${F10A}.respondents[0].respondantLawyer[0].textfield[0]`]: "Lee Counsel",
  [`${F10A}.respondents[0].respondantLawyer[0].textfield[1]`]: "9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
  [`${F10A}.instrunctionFinancial[0].applicant[0].q2[0].info[0]`]: "Test Person",
};
/** Family 12, the person answering withdraws (Lane B, 11 Dec 2026): each side in its one box, its lawyer in another. */
const EXPECTED_F12: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": "Test Rae Other, 44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  "Applicant(s) lawyer - Full legal name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": "Lee Counsel, 9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
  "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": "Test Person, 21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  "Full legal name": "Test Person",
};

// Family 14A, 14C and 35.1 (Lane B, 11 Dec 2026), the person applying, who brings a motion: each side's one box (name
// with a street address), the respondent's lawyer, and the person's own boxes.
const F14_SIDES = {
  applicant: "Test Person, 21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  respondent: "Test Rae Other, 44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  respondentLawyer: "Lee Counsel, 9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
};
const EXPECTED_F14A: Record<string, BoxValue> = {
  "Applicant(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent(s) — Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  // The PDF's own default, its first paragraph number; the map leaves the box to the deponent.
  "Set out the statements of fact in consecutively numbered paragraphs": "1.",
};
const EXPECTED_F14C: Record<string, BoxValue> = {
  "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Full legal name": "Test Person",
  "the applicant in this case": true,
};
const EXPECTED_F35_1: Record<string, BoxValue> = {
  "Applicant - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Full legal name": "Test Person",
  "Name of city, town or municipality and province, state or country if outside of Ontario": "Sudbury, ON",
  // The PDF's own default (a space); the map leaves the box to the person, by hand.
  "Name of child 1": " ",
};

// Family 6, 13A and 15 (Lane B, 12 Dec 2026). Form 6: the person mailing the card, whose name and address it comes back
// to. Form 13A: the person answering certifies their disclosure. Form 15: the person applying asks to change the order.
const EXPECTED_F6: Record<string, BoxValue> = {
  "form1[0].page2[0].body[0].objects[0].fullLegalName[1]": "Test Person\n21 Example Avenue, Sudbury ON, P3A 1A1",
};
const EXPECTED_F13A: Record<string, BoxValue> = {
  "Applicant(s) — Full legal name": "Test Rae Other", "Applicant(s) — Address": "44 Example Drive, Sudbury ON, P3B 2B2", "Applicant(s) — Phone & fax": "705-555-0144",
  "Applicant(s) — Lawyer's Full legal name": "Lee Counsel", "Applicant(s) — Lawyer's Address": "9 Law Lane, Sudbury ON, P3C 3C3", "Applicant(s) — Lawyer's Phone & fax": "705-555-0199", "Applicant(s) — Lawyer's Email": "lee@example.com",
  "Respondent(s) — Full legal name": "Test Person", "Respondent(s) — Address": "21 Example Avenue, Sudbury ON, P3A 1A1", "Respondent(s) — Phone & fax": "705-555-0101", "Respondent(s) — Email": "test.person@example.com",
  "respondent": true,
};
const EXPECTED_F15: Record<string, BoxValue> = {
  "Applicant(s) - full legal name": "Test Person", "Applicant(s) - address": "21 Example Avenue, Sudbury ON, P3A 1A1", "Applicant(s) - phone & fax": "705-555-0101", "Applicant(s) - email": "test.person@example.com",
  "Respondent(s) - full legal name": "Test Rae Other", "Respondent(s) - address": "44 Example Drive, Sudbury ON, P3B 2B2", "Respondent(s) - phone & fax": "705-555-0144",
  "Responndent(s) Lawyer - name": "Lee Counsel", "Responndent(s) Lawyer - address": "9 Law Lane, Sudbury ON, P3C 3C3", "Responndent(s) Lawyer - phone & fax": "705-555-0199", "Responndent(s) Lawyer - email": "lee@example.com",
  "Name of requesting party": "Test Person", "Name(s) of responding party(ies)": "Test Rae Other",
  "Municipality requesting party lives in": "Sudbury, ON", "Municipality responding party lives in": "Sudbury, ON",
};

// Family 14, 15B and 15C (Lane B, 12 Dec 2026; held until the filler drew accented names, #755). Form 14: the person
// applying brings the motion. Form 15B: the person answering responds to a motion to change. Form 15C: the person applying
// asks for the change with the other party's consent.
const EXPECTED_F14: Record<string, BoxValue> = {
  "Applicant's full legal name & address for servce ­­‑ street & number, municipality, postal code, telephone & fax numers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "name of person making the motion": "Test Person",
  "Typed or printed name of person or of persons lawyer address for service, telephone & fax numbers and e-mail address (if any)": "Test Person\n21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101",
};
// 15B and 15C print their address boxes at a fixed 12 points in about 200 points: a street address does not fit, so the
// filler leaves those boxes blank with the address to write by hand (textFit.ts fitBox), and they read back empty here.
const EXPECTED_F15B: Record<string, BoxValue> = {
  "Applicant's full legal name": "Test Rae Other", "Applicant's phone & fax": "705-555-0144",
  "Applicant lawyer's name": "Lee Counsel", "Applicant lawyer's address": "9 Law Lane, Sudbury ON, P3C 3C3", "Applicant lawyer's phone & fax": "705-555-0199", "Applicant lawyer's email": "lee@example.com",
  "Respondent's full legal name": "Test Person", "Respondent's phone & fax": "705-555-0101", "Respondent's email": "test.person@example.com",
  "full legal name": "Test Person", "municipality & province": "Sudbury, ON",
};
const EXPECTED_F15C: Record<string, BoxValue> = {
  "Applicant full legal name": "Test Person", "Applicant phone & fax": "705-555-0101", "Applicant email": "test.person@example.com",
  "Respondent full legal name": "Test Rae Other", "Respondent phone & fax": "705-555-0144",
  "Respondent lawyer name": "Lee Counsel", "Respondent lawyer address": "9 Law Lane, Sudbury ON, P3C 3C3", "Respondent lawyer phone & fax": "705-555-0199", "Respondent lawyer email": "lee@example.com",
  // The respondent's lawyer's certificate on the consent (the lawyer if given).
  "respondent's lawyer name": "Lee Counsel",
};

// Family 17, 17A, 17C, 17E and 17F (Lane B, 12 Dec 2026). Form 17: the person applying asks for the case conference.
// 17A, 17C and 17E: each party's brief, here the person answering (17A, 17E) and the person applying (17C). 17F: the
// person applying confirms the conference. Each side's one box as on Form 14 (F14_SIDES).
const F17_SIDES = {
  "Applicant's full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
};
const EXPECTED_F17: Record<string, BoxValue> = {
  ...F17_SIDES,
  "TO name of party or parties or lawyers": "Test Rae Other",
  "the applicant": true,
};
const EXPECTED_F17A: Record<string, BoxValue> = {
  "Applicant(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Applicant(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Respondent(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Name of party filing this brief": "Test Person",
  "Married on date": true,
};
const EXPECTED_F17C: Record<string, BoxValue> = {
  "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any) - Applicant(s)": F14_SIDES.applicant,
  "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any) - Respondent(s)": F14_SIDES.respondent,
  "Respondent(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Name of party filing this brief": "Test Person",
  "Married on": true,
};
const EXPECTED_F17E: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Applicant(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Name of party filing this brief": "Test Person",
};
const EXPECTED_F17F: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Full legal name": "Test Person",
  "I am the applicant": true,
};

// Family 13B, 22A, 23 and 23C (Lane B, 12 Dec 2026). 13B: the person answering files their net family property
// statement; 22A: the person answering responds to a request to admit (the other side is one party, so "TO" is filled);
// 23: the person applying summons a witness; 23C: the person applying, at an uncontested trial. 13B and 22A give each
// side two lines, as Form 10A does; 23 and 23C one box, as Form 14 does (F14_SIDES).
const F13B = "form1[0].page1[0].body[0].p1[0]";
const F22A = "form1[0].page1[0].body[0]";
const EXPECTED_F13B: Record<string, BoxValue> = {
  [`${F13B}.applicants[0].appliant[0].textfield[0]`]: "Test Rae Other",
  [`${F13B}.applicants[0].appliant[0].textfield[1]`]: "44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  [`${F13B}.applicants[0].applicantLawyer[0].textfield[0]`]: "Lee Counsel",
  [`${F13B}.applicants[0].applicantLawyer[0].textfield[1]`]: "9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
  [`${F13B}.respondents[0].respondant[0].textfield[0]`]: "Test Person",
  [`${F13B}.respondents[0].respondant[0].textfield[1]`]: "21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  [`${F13B}.text[0].name[0]`]: "Test Person",
};
const EXPECTED_F22A: Record<string, BoxValue> = {
  [`${F22A}.applicants[0].appliant[0].textfield[0]`]: "Test Rae Other",
  [`${F22A}.applicants[0].appliant[0].textfield[1]`]: "44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  [`${F22A}.applicants[0].applicantLawyer[0].textfield[0]`]: "Lee Counsel",
  [`${F22A}.applicants[0].applicantLawyer[0].textfield[1]`]: "9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
  [`${F22A}.respondents[0].respondant[0].textfield[0]`]: "Test Person",
  [`${F22A}.respondents[0].respondant[0].textfield[1]`]: "21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  [`${F22A}.four[0].liveIn[0]`]: "Test Rae Other",
};
const EXPECTED_F23: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Name, address, telephone number, and email address (if any) of the person to contact for more information about this summons": "Test Person\n21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101",
  "Name, address, telephone number, and email address (if any) of the lawyer or party acting in person who will be attending the hearing": "Test Person\n21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101",
};
const EXPECTED_F23C: Record<string, BoxValue> = {
  "Applicant's full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent's full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "full legal name": "Test Person",
  "municipality & province": "Sudbury, ON",
};

// Family 29E, 30B and 36 (Lane B, 12 Dec 2026). 29E and 30B: the person answering is the payor (each form's paragraph
// 1), so the payor's lines are theirs and the recipient's the other side's, two lines a side as on Form 10A. 36: the
// person applying, each side's one box as on Form 14 (F14_SIDES).
const F29E = "form1[0].page1[0].body[0]";
const EXPECTED_F29E: Record<string, BoxValue> = {
  [`${F29E}.recipient[0].persons[0].person1[0]`]: "Test Rae Other",
  [`${F29E}.recipient[0].persons[0].person2[0]`]: "44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  [`${F29E}.recipient[0].lawyers[0].laywer1[0]`]: "Lee Counsel",
  [`${F29E}.recipient[0].lawyers[0].laywer2[0]`]: "9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
  [`${F29E}.payor[0].persons[0].person1[0]`]: "Test Person",
  [`${F29E}.payor[0].persons[0].person2[0]`]: "21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  [`${F29E}.#subform[3].name[0]`]: "Test Person",
  [`${F29E}.#subform[4].munProvince[0]`]: "Sudbury, ON",
  // The PDF's own default, its first paragraph number; the map leaves the reasons to the person.
  [`${F29E}.#subform[10].date[1]`]: "1.",
};
const F30B = "form1[0].page1[0].body[0]";
const EXPECTED_F30B: Record<string, BoxValue> = {
  [`${F30B}.applicants[0].Recipient[0].textfield[0]`]: "Test Rae Other",
  [`${F30B}.applicants[0].Recipient[0].textfield[1]`]: "44 Example Drive, Sudbury ON, P3B 2B2, 705-555-0144",
  [`${F30B}.applicants[0].Lawyer[0].textfield[0]`]: "Lee Counsel",
  [`${F30B}.applicants[0].Lawyer[0].textfield[1]`]: "9 Law Lane, Sudbury ON, P3C 3C3, 705-555-0199, lee@example.com",
  [`${F30B}.Payor[0].Payor[0].textfield[0]`]: "Test Person",
  [`${F30B}.Payor[0].Payor[0].textfield[1]`]: "21 Example Avenue, Sudbury ON, P3A 1A1, 705-555-0101, test.person@example.com",
  [`${F30B}.childrensLawyer[0].Name[0]`]: "Test Person",
  [`${F30B}.childrensLawyer[0].Municipality[0]`]: "Sudbury, ON",
};
const EXPECTED_F36: Record<string, BoxValue> = {
  "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.applicant,
  "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondent,
  "Respondent(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)": F14_SIDES.respondentLawyer,
  "Full legal name": "Test Person",
  "Municipality & Province": "Sudbury, ON",
};

const CASES: { map: FormMapDefinition; record: Checkpoint; expected: Record<string, BoxValue>; label: string }[] = [
  { map: FORM_9A, record: DEFENCE, expected: EXPECTED_9A, label: "Small Claims 9A, the person defending (two parties a side)" },
  { map: FORM_10A, record: OWN_CLAIM_VS_PLAINTIFF, expected: EXPECTED_10A, label: "Small Claims 10A, the same defendant making their own claim against the person who sued them" },
  { map: FORM_8A, record: DEFENCE, expected: EXPECTED_8A, label: "Small Claims 8A, the same case" },
  { map: FORM_13A, record: DEFENCE, expected: EXPECTED_13A, label: "Small Claims 13A, the same case (the person's own list of witnesses)" },
  { map: FORM_15A, record: DEFENCE, expected: EXPECTED_15A, label: "Small Claims 15A, the same case" },
  { map: FORM_15B, record: DEFENCE, expected: EXPECTED_15B, label: "Small Claims 15B, the same case" },
  { map: FORM_9B, record: DEFENCE, expected: EXPECTED_9B, label: "Small Claims 9B, the same case" },
  { map: FORM_11A, record: STARTER, expected: EXPECTED_11A, label: "Small Claims 11A, the person starting the case against one company" },
  { map: FORM_11B, record: STARTER, expected: EXPECTED_11B, label: "Small Claims 11B, the same plaintiff (one defendant)" },
  { map: FORM_18A, record: DEFENCE, expected: EXPECTED_18A, label: "Small Claims 18A, the same defence" },
  { map: FORM_14A, record: DEFENCE, expected: EXPECTED_14A, label: "Small Claims 14A, the same defence (the person's own offer)" },
  { map: FORM_14B, record: DEFENCE, expected: EXPECTED_14B, label: "Small Claims 14B, the same defence" },
  { map: FORM_14C, record: DEFENCE, expected: EXPECTED_14C, label: "Small Claims 14C, the same defence" },
  { map: FORM_14D, record: DEFENCE, expected: EXPECTED_14D, label: "Small Claims 14D, the same case" },
  { map: FORM_1B, record: DEFENCE, expected: EXPECTED_1B, label: "Small Claims 1B, the same defence" },
  { map: FORM_1C, record: DEFENCE, expected: EXPECTED_1C, label: "Small Claims 1C, the same defence" },
  { map: FORM_11_2A, record: DEFENCE, expected: EXPECTED_11_2A, label: "Small Claims 11.2A, the same case (filed by the person defending)" },
  { map: FORM_11_3A, record: STARTER, expected: EXPECTED_11_3A, label: "Small Claims 11.3A, the person starting the case against one company" },
  { map: FORM_20C, record: STARTER, expected: EXPECTED_20C, label: "Small Claims 20C, the person who started the case, now the creditor (one defendant)" },
  { map: FORM_20D, record: STARTER, expected: EXPECTED_20D, label: "Small Claims 20D, the same creditor" },
  { map: FORM_20E, record: STARTER, expected: EXPECTED_20E, label: "Small Claims 20E, the same creditor" },
  { map: FORM_20P, record: STARTER, expected: EXPECTED_20P, label: "Small Claims 20P, the same creditor" },
  { map: FORM_20H, record: STARTER, expected: EXPECTED_20H, label: "Small Claims 20H, the same creditor" },
  { map: FORM_20L, record: STARTER, expected: EXPECTED_20L, label: "Small Claims 20L, the same creditor" },
  { map: FORM_20M, record: STARTER, expected: EXPECTED_20M, label: "Small Claims 20M, the same creditor" },
  { map: FORM_20R, record: STARTER, expected: EXPECTED_20R, label: "Small Claims 20R, the same creditor" },
  { map: FORM_20I, record: DEFENCE, expected: EXPECTED_20I, label: "Small Claims 20I, the person who is sued (the debtor)" },
  { map: FAMILY_FORM_8, record: FAMILY_APPLICANT, expected: EXPECTED_F8, label: "Family 8, the person applying (married, children)" },
  { map: FAMILY_FORM_10, record: FAMILY_RESPONDENT, expected: EXPECTED_F10, label: "Family 10, the person answering" },
  { map: FAMILY_FORM_13, record: FAMILY_RESPONDENT, expected: EXPECTED_F13, label: "Family 13, the person answering" },
  { map: FAMILY_FORM_13_1, record: FAMILY_RESPONDENT, expected: EXPECTED_F13_1, label: "Family 13.1, the person answering" },
  { map: FAMILY_FORM_8A, record: FAMILY_APPLICANT, expected: EXPECTED_F8A, label: "Family 8A, the person applying for a divorce (married)" },
  { map: FAMILY_FORM_10A, record: FAMILY_APPLICANT, expected: EXPECTED_F10A, label: "Family 10A, the person applying replies to the answer" },
  { map: FAMILY_FORM_12, record: FAMILY_RESPONDENT, expected: EXPECTED_F12, label: "Family 12, the person answering withdraws" },
  { map: FAMILY_FORM_14A, record: FAMILY_APPLICANT, expected: EXPECTED_F14A, label: "Family 14A, the same person's affidavit" },
  { map: FAMILY_FORM_14C, record: FAMILY_APPLICANT, expected: EXPECTED_F14C, label: "Family 14C, the same person confirms the motion" },
  { map: FAMILY_FORM_35_1, record: FAMILY_APPLICANT, expected: EXPECTED_F35_1, label: "Family 35.1, the person applying claims parenting orders" },
  { map: FAMILY_FORM_6, record: FAMILY_APPLICANT, expected: EXPECTED_F6, label: "Family 6, the person applying mails the card with the application" },
  { map: FAMILY_FORM_13A, record: FAMILY_RESPONDENT, expected: EXPECTED_F13A, label: "Family 13A, the person answering certifies their disclosure" },
  { map: FAMILY_FORM_15, record: FAMILY_APPLICANT, expected: EXPECTED_F15, label: "Family 15, the person applying asks to change the final order" },
  { map: FAMILY_FORM_14, record: FAMILY_APPLICANT, expected: EXPECTED_F14, label: "Family 14, the person applying brings a motion" },
  { map: FAMILY_FORM_15B, record: FAMILY_RESPONDENT, expected: EXPECTED_F15B, label: "Family 15B, the person answering responds to the motion to change" },
  { map: FAMILY_FORM_15C, record: FAMILY_APPLICANT, expected: EXPECTED_F15C, label: "Family 15C, the person applying asks for the change on consent" },
  { map: FAMILY_FORM_17, record: FAMILY_APPLICANT, expected: EXPECTED_F17, label: "Family 17, the person applying asks for a case conference" },
  { map: FAMILY_FORM_17A, record: FAMILY_RESPONDENT, expected: EXPECTED_F17A, label: "Family 17A, the person answering files their case conference brief" },
  { map: FAMILY_FORM_17C, record: FAMILY_APPLICANT, expected: EXPECTED_F17C, label: "Family 17C, the person applying files their settlement conference brief" },
  { map: FAMILY_FORM_17E, record: FAMILY_RESPONDENT, expected: EXPECTED_F17E, label: "Family 17E, the person answering files their trial management conference brief" },
  { map: FAMILY_FORM_17F, record: FAMILY_APPLICANT, expected: EXPECTED_F17F, label: "Family 17F, the person applying confirms the conference" },
  { map: FAMILY_FORM_13B, record: FAMILY_RESPONDENT, expected: EXPECTED_F13B, label: "Family 13B, the person answering files their net family property statement" },
  { map: FAMILY_FORM_22A, record: FAMILY_RESPONDENT, expected: EXPECTED_F22A, label: "Family 22A, the person answering responds to a request to admit" },
  { map: FAMILY_FORM_23, record: FAMILY_APPLICANT, expected: EXPECTED_F23, label: "Family 23, the person applying summons a witness" },
  { map: FAMILY_FORM_23C, record: FAMILY_APPLICANT, expected: EXPECTED_F23C, label: "Family 23C, the person applying at an uncontested trial" },
  { map: FAMILY_FORM_29E, record: FAMILY_RESPONDENT, expected: EXPECTED_F29E, label: "Family 29E, the person answering, the payor, disputes a garnishment" },
  { map: FAMILY_FORM_30B, record: FAMILY_RESPONDENT, expected: EXPECTED_F30B, label: "Family 30B, the person answering, the payor, disputes the default" },
  { map: FAMILY_FORM_36, record: FAMILY_APPLICANT, expected: EXPECTED_F36, label: "Family 36, the person applying for an uncontested divorce" },
];

let failed = 0;
const check = async (name: string, run: () => void | Promise<void>) => { try { await run(); console.log(`PASS  ${name}`); } catch (error) { failed++; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n").slice(0, 8).join("\n      ")}`); } };

/** What a saved PDF's box reads back as: a tick (check box or radio) as true/false, text as its words. */
async function readBack(bytes: Uint8Array): Promise<Map<string, BoxValue>> {
  const out = new Map<string, BoxValue>();
  for (const box of await pdfBoxes(bytes)) {
    const ticked = box.value !== undefined && box.value !== null && box.value !== "Off" && box.value !== "";
    const value: BoxValue = box.checkBox || box.radio ? ticked : typeof box.value === "string" ? box.value : "";
    if (!out.has(box.name) || value) out.set(box.name, value);
  }
  return out;
}

/** The boxes that differ from the table (a box not in the table must be empty). */
function differences(read: Map<string, BoxValue>, expected: Record<string, BoxValue>): string[] {
  const wrong: string[] = [];
  for (const [box, value] of read) {
    const want = box in expected ? expected[box] : typeof value === "boolean" ? false : "";
    // A box of several lines holds the line breaks the site puts in so pdf.js never breaks a line itself (textFit.ts):
    // where they fall is layout, checked by verifyFormTextFit.ts against pdf.js; here a line break reads as a space.
    const words = (item: string | boolean) => (typeof item === "string" ? item.replace(/[ \t]*\n[ \t]*/g, " ") : item);
    if (words(value) !== words(want)) wrong.push(`${box}: ${JSON.stringify(value)} (expected ${JSON.stringify(want)})`);
  }
  for (const box of Object.keys(expected)) if (!read.has(box)) wrong.push(`${box}: not a box of the PDF`);
  return wrong;
}

async function filledPdf(map: FormMapDefinition, ctx: FormContext): Promise<Uint8Array> {
  return fillOfficialPdf(officialPdfBytes(map.pdf.file), pdfValues(fillForm(map, ctx)));
}

/** Boxes of the PDF with no entry in the map (the build check verifyFormMaps.ts makes for every map). */
async function unmappedBoxes(map: FormMapDefinition): Promise<string[]> {
  const names = new Set((await pdfBoxes(officialPdfBytes(map.pdf.file))).map((box) => box.name));
  return [...names].filter((name) => !(name in map.boxes));
}

/**
 * The reasons' own frame (forms/claimReasons.ts: the paragraph numbers, defencePartiesSentence's "We are ..., the
 * defendants." / "I am ..., the defendant." / "The plaintiff(s) is/are ...", acceptedSentence's and askedSentence's fixed
 * sentences): the site's approved wording around the record's names and words, never a fact of its own. Taken out before
 * the pieces are compared, so a word the record does not hold is still caught.
 */
const REASONS_FRAME = [/(?:^|\n)\d+\. /g, /\bWe are /g, /\bI am /g, /, the defendants?\./g, /\bThe plaintiffs are /g, /\bThe plaintiff is /g, /\bI do not accept that I owe any of the amount claimed\./g, /\bI ask that the claim be dismissed\./g, / and /g];
const withoutFrame = (value: string) => REASONS_FRAME.reduce((text, frame) => text.replace(frame, "\n"), value);
/** Every piece of a filled value ("a; b", "Name: x", "street, city ON, postal") is in the record's own words. */
function piecesNotInRecord(value: string, record: string): string[] {
  value = withoutFrame(value);
  return value.split(/\n|;\s|:\s|,\s/).map((piece) => piece.trim().replace(/\.$/, "")).filter(Boolean).filter((piece) => !record.includes(piece) && !piece.split(/\s+/).every((word) => record.includes(word)));
}

async function main() {
  await check("1. build check: every official PDF saved under docs/sources/forms/ has a map", () => {
    const saved = readdirSync("docs/sources/forms").filter((file) => file.toLowerCase().endsWith(".pdf"));
    const mapped = new Set(FORM_MAPS.map((map) => map.pdf.file.replace(/^docs\/sources\/forms\//, "")));
    const without = saved.filter((file) => !mapped.has(file));
    assert.deepEqual(without, [], `official PDFs with no map: ${without.join(", ")}`);
  });
  await check("1. self-test: a map with one box taken out is reported as unmapped", async () => {
    const [first, ...rest] = Object.keys(FORM_9A.boxes);
    assert.ok(first, "Form 9A has no boxes mapped");
    const cut: FormMapDefinition = { ...FORM_9A, boxes: Object.fromEntries(rest.map((box) => [box, FORM_9A.boxes[box]])) };
    assert.deepEqual(await unmappedBoxes(cut), [first]);
  });

  for (const { map, record, expected, label } of CASES) {
    await check(`2. ${label}: every box mapped, and every box read back from the filled official PDF is as the table says`, async () => {
      const unmapped = await unmappedBoxes(map);
      assert.equal(unmapped.length, 0, `${unmapped.length} box(es) with no map entry, e.g. ${unmapped.slice(0, 5).join(" | ")}`);
      const wrong = differences(await readBack(await filledPdf(map, formContextOf(record))), expected);
      assert.equal(wrong.length, 0, `${wrong.length} box(es) wrong:\n${wrong.join("\n")}`);
    });
  }

  await check("3. negative control: one wrong value written into the filled 9A is caught", async () => {
    const values = { ...pdfValues(fillForm(FORM_9A, formContextOf(DEFENCE))), "Defendant's postal code": "K7L 9Z9" };
    const wrong = differences(await readBack(await fillOfficialPdf(officialPdfBytes(FORM_9A.pdf.file), values)), EXPECTED_9A);
    assert.deepEqual(wrong, [`Defendant's postal code: "K7L 9Z9" (expected "K7L 1A1")`]);
  });
  await check("3. negative control: a 9A map with the plaintiff and defendant name boxes swapped is caught", async () => {
    const plaintiff = "Last name or name of company for plaintiff";
    const defendant = "Last name or name of company for defendant";
    const swapped: FormMapDefinition = { ...FORM_9A, boxes: { ...FORM_9A.boxes, [plaintiff]: FORM_9A.boxes[defendant], [defendant]: FORM_9A.boxes[plaintiff] } };
    const wrong = differences(await readBack(await filledPdf(swapped, formContextOf(DEFENCE))), EXPECTED_9A);
    assert.equal(wrong.length, 2, wrong.join("\n"));
  });
  await check("3. negative control: a Family 8 table missing one filled box is caught", async () => {
    const { ["Respondent(s) - Full legal name"]: _dropped, ...short } = EXPECTED_F8;
    const wrong = differences(await readBack(await filledPdf(FAMILY_FORM_8, formContextOf(FAMILY_APPLICANT))), short);
    assert.equal(wrong.length, 1, wrong.join("\n"));
  });

  for (const { map, record, label } of CASES) {
    await check(`4. ${label}: every filled value comes from the record; every blank box says why`, () => {
      const words = JSON.stringify(record);
      for (const [box, value] of Object.entries(pdfValues(fillForm(map, formContextOf(record))))) {
        if (typeof value !== "string") continue;
        const foreign = piecesNotInRecord(value, words);
        assert.deepEqual(foreign, [], `${box}: ${JSON.stringify(value)} has words not in the record: ${foreign.join(" | ")}`);
      }
      for (const [box, entry] of Object.entries(map.boxes)) if (entry.kind === "blank") assert.ok(entry.why.trim(), `${box} is blank with no reason`);
    });
  }

  for (const { map, label } of CASES) {
    await check(`5. ${label}, nothing recorded: each box to fill says what is missing and where to add it; none says "not entered"`, () => {
      const empty = formContextOf(checkpoint(map.court === "family" ? "family" : "small-claims", { situation: { record: { where: "served", court: map.court } } }));
      const results = fillForm(map, empty);
      for (const result of results) {
        assert.ok(!/not entered/i.test(JSON.stringify(result)), `${result.box} says "not entered"`);
        if (result.state === "missing") assert.ok(result.what.trim() && result.addAt, `${result.box} does not say what is missing or where to add it`);
      }
      const fills = Object.values(map.boxes).filter((entry) => entry.kind === "fill" && !entry.optional).length;
      assert.ok(fills === 0 || results.some((result) => result.state === "missing"), "nothing is said to be missing");
    });
  }

  await check("6. the defence's reasons are the person's own words: no site question, no party-detail sentence", () => {
    const reasons = String(pdfValues(fillForm(FORM_9A, formContextOf(DEFENCE)))["Reasons for disputing the claim and details"] ?? "");
    assert.ok(reasons.includes("$3,200") && reasons.includes("$2,000"), `the person's amounts are missing: ${reasons}`);
    assert.ok(!/What did you pay them with\?/.test(reasons), `a site question is in the reasons: ${reasons}`);
    assert.ok(!/My name is|613-555-0142/.test(reasons), `a party-detail sentence is in the reasons: ${reasons}`);
  });

  // 6b. Round of 15 Dec 2026, B3: T2 answered page 1's "why you disagree" and 9A's box stayed blank, while the reasons box
  // held her raw story ending "What do I do now?". The box fills from her confirmed answer only; no reasons box holds a
  // question the person asked.
  const DISAGREE = "Reasons for disagreeing with all or part of the claim";
  const DISAGREE_WORDS = "The cabinets were never finished, so the last $1,200 was never owed.";
  const defenceWith = (builder: Record<string, unknown>) => ({ ...DEFENCE, sections: { ...DEFENCE.sections, builder } } as Checkpoint);
  await check("6b. 9A: why the person disagrees is their confirmed answer; from the story it waits; not sure or not answered, blank with a reason", () => {
    const box = (record: Checkpoint) => fillForm(FORM_9A, formContextOf(record)).find((result) => result.box === DISAGREE);
    const confirmed = box(defenceWith({ initialAnswers: { "sc-defendant-response-facts": DISAGREE_WORDS } }));
    assert.equal(confirmed?.state, "filled", JSON.stringify(confirmed));
    assert.equal(confirmed?.state === "filled" && confirmed.value, DISAGREE_WORDS);
    const fromStory = box(defenceWith({ initialAnswers: { "sc-defendant-response-facts": DISAGREE_WORDS }, storyHeld: { "sc-defendant-response-facts": { value: DISAGREE_WORDS, quote: DISAGREE_WORDS } } }));
    assert.deepEqual(fromStory && fromStory.state === "blank" ? fromStory.why : fromStory, FORM_BOX_WHY.storyNotConfirmed, "an answer still the story's filled the box");
    const notSure = box(defenceWith({ initialUnknowns: ["sc-defendant-response-facts"] }));
    assert.ok(notSure && notSure.state !== "filled", `"not sure" filled the box: ${JSON.stringify(notSure)}`);
    assert.ok(notSure?.state !== "missing", `"not sure" is shown as missing: ${JSON.stringify(notSure)}`);
    const none = box(DEFENCE);
    assert.ok(none?.state === "missing" && none.what.trim(), `not answered, the box does not say what is missing: ${JSON.stringify(none)}`);
  });
  await check("6b. no reasons box on 7A or 9A holds a question the person asked in their story (\"What do I do now?\")", () => {
    const asking = `${DEFENCE_STORY}\n\nThey have now sued me for $3,200. What do I do now?`;
    const values = [
      ...Object.values(pdfValues(fillForm(FORM_9A, formContextOf({ ...DEFENCE, sections: { ...DEFENCE.sections, story: { text: asking } } } as Checkpoint)))),
      ...Object.values(pdfValues(fillForm(FORM_7A, formContextOf({ ...STARTER, sections: { ...STARTER.sections, story: { text: asking } } } as Checkpoint)))),
    ].filter((value): value is string => typeof value === "string");
    // The story's last statement, in the person's words or, on Form 9A, as the plaintiff's claim (the owner's retest of test B,
    // 27 Dec 2026, item 2: "They have now sued me for $3,200." is "The plaintiffs claim $3,200.").
    assert.ok(values.some((value) => /They have now sued me for \$3,200\.|The plaintiffs? claims? \$3,200\./.test(value)), "the story's last statement is missing: the check is not reading the reasons");
    assert.deepEqual(values.filter((value) => /What do I do now\?/.test(value)), [], "a question the person asked reached a form box");
  });

  // 7. The defence's reasons only when the record says the person is the defendant (site owner, 15 Nov 2026), and never
  // with site text in them: every fixed question the site asks (siteQuestions.ts) and its follow-up block are checked.
  const REASONS = ["Reasons for disputing the claim and details", "Reasons for disputing the claim and details, continued"];
  const withSide = (where: "starting" | null) => ({ ...DEFENCE, sections: { ...DEFENCE.sections, situation: { record: where ? { where, court: "small-claims", filed: "nothing" } : { court: "small-claims" } } } } as Checkpoint);
  for (const [label, record] of [["the person is bringing the case", withSide("starting")], ["the record does not say which side the person is on", withSide(null)]] as const) {
    await check(`7. 9A when ${label}: the reasons boxes stay empty (the story is not a defence unless the person is the defendant)`, () => {
      const values = pdfValues(fillForm(FORM_9A, formContextOf(record)));
      for (const box of REASONS) assert.ok(!(box in values), `${box} holds ${String(values[box]).slice(0, 80)}`);
    });
  }
  await check("7. 9A as the defendant, with every site question and the follow-up block in the saved story: none of the site's text reaches the reasons", () => {
    const questions = siteQuestions();
    assert.ok(questions.length > 20, `only ${questions.length} site questions found`);
    const story = [DEFENCE_STORY, ...questions.map((question, index) => `${question} My answer ${index + 1}.`), sourcedAnswerListText([{ question: questions[0], answer: "I kept every receipt for the deposit." }, { question: questions[1], answer: "We signed a written contract in June." }, { question: questions[2], answer: "$450 only" }])].join("\n\n");
    const record = { ...DEFENCE, sections: { ...DEFENCE.sections, story: { text: story } } } as Checkpoint;
    const values = pdfValues(fillForm(FORM_9A, formContextOf(record)));
    const text = REASONS.map((box) => String(values[box] ?? "")).join(" ");
    assert.ok(text.includes("I hired Example Renovations Inc."), `the person's story is missing: ${text.slice(0, 120)}`);
    // Changed 19 Nov 2026, second time (site owner, rule 0: the story field only; "not sure" and answers are never story
    // sentences): no answer reaches the reasons, a full sentence or a fragment, from the glued lines or the follow-up block.
    for (const answer of ["My answer 1.", "I kept every receipt for the deposit.", "We signed a written contract in June.", "$450 only"]) assert.ok(!text.includes(answer), `an answer reached the reasons: ${answer}`);
    const found = questions.filter((question) => text.includes(question));
    assert.deepEqual(found.slice(0, 5).map((question) => `${question} <<< ${text.slice(Math.max(0, text.indexOf(question) - 60), text.indexOf(question) + question.length + 30)}`), [], `${found.length} site question(s) in the reasons`);
    assert.ok(!/Answers to follow-up questions|(^|\s)Q:\s/.test(text), "the site's follow-up block is in the reasons");
  });

  // 8. Form 1A with a Defence: the other side's second plaintiff and the person's own second defendant, each its own
  // entry with its number on its side (the same way as with Form 7A), read back from the filled official PDF.
  const defenceCtx = formContextOf(DEFENCE);
  const defenceCopies = form1ACopies(additionalParties(defenceCtx.plaintiffs, defenceCtx.defendants));
  await check("8. Form 1A with 9A: one copy; every box read back as the table says (Plaintiff No. 2, then Defendant No. 2)", async () => {
    assert.equal(defenceCopies.length, 1, `copies: ${defenceCopies.length}`);
    const wrong = differences(await readBack(await filledPdf(FORM_1A, { ...defenceCtx, additional: defenceCopies[0] })), EXPECTED_1A_DEFENCE);
    assert.equal(wrong.length, 0, `${wrong.length} box(es) wrong:\n${wrong.join("\n")}`);
  });
  await check("8. Form 1A with 9A: 9A's two \"listed on attached Form 1A\" ticks match what Form 1A holds", () => {
    const values = pdfValues(fillForm(FORM_9A, defenceCtx));
    const sides = defenceCopies.flat().map((item) => item.side);
    assert.equal(values["Additional plaintiff(s) listed on attached Form 1A"], sides.includes("plaintiff"));
    assert.equal(values["Additional defendant(s) listed on attached Form 1A"], sides.includes("defendant"));
  });
  await check("8. negative control: Form 1A built with the sides swapped (the person taken as the plaintiff) is caught", async () => {
    const swapped = form1ACopies(additionalParties(defenceCtx.defendants, defenceCtx.plaintiffs));
    const wrong = differences(await readBack(await filledPdf(FORM_1A, { ...defenceCtx, additional: swapped[0] })), EXPECTED_1A_DEFENCE);
    assert.ok(wrong.length >= 8, `only ${wrong.length} difference(s): ${wrong.join(" | ")}`);
  });

  // 10. Form 10A: the person's details only when the record says they are the defendant; never the other side's, in
  // either of the form's parties, since the record does not say who the claim is against (site owner, 26 Nov 2026).
  for (const [label, record] of [["the person is bringing the case", withSide("starting")], ["the record does not say which side the person is on", withSide(null)]] as const) {
    await check(`10. 10A when ${label}: nothing is filled (the person is the plaintiff by defendant's claim only as the defendant)`, () => {
      assert.deepEqual(Object.keys(pdfValues(fillForm(FORM_10A, formContextOf(record)))), []);
    });
  }
  await check("10. 10A: only the first other party reaches the Defendant boxes; the second plaintiff's own details reach no box", () => {
    const values = Object.values(pdfValues(fillForm(FORM_10A, formContextOf(OWN_CLAIM_VS_PLAINTIFF)))).map(String);
    for (const theirs of ["Pat", "Owner", "Second Defendant"]) {
      assert.ok(!values.some((value) => value.includes(theirs)), `${theirs} is on Form 10A`);
    }
  });
  // The own claim's amount and reasons (site owner, 1 Dec 2026, correction to decision 2): after a yes, from the person's
  // own two answers, never the plaintiff's claim amount ($3,200 here) or story; with no answers, both stay blank.
  await check("10. 10A: the amount and reasons boxes fill from the person's own-claim answers, never the plaintiff's claim", () => {
    const own = checkpoint("small-claims", { ...(DEFENCE.sections as Record<string, unknown>), builder: { initialAnswers: { defendantsClaim: "Yes", "sc-own-claim-amount": "$1,200", "sc-own-claim-for": "I paid a $1,200 deposit for cabinets that were never installed." } } });
    const filled = pdfValues(fillForm(FORM_10A, formContextOf(own)));
    assert.equal(filled["Principal amount claimed (in dollars)"], "1,200.00");
    assert.equal(filled["Reasons for claims and details. What happened? Where? When?"], "I paid a $1,200 deposit for cabinets that were never installed.");
    const none = pdfValues(fillForm(FORM_10A, formContextOf(DEFENCE)));
    assert.equal(none["Principal amount claimed (in dollars)"], undefined);
    assert.equal(none["Reasons for claims and details. What happened? Where? When?"], undefined);
  });
  await check("10. negative control: a 10A map that fills the Defendant name box from the second plaintiff is caught by the table", async () => {
    const leaky: FormMapDefinition = { ...FORM_10A, boxes: { ...FORM_10A.boxes, "Last name, or name of company - Defendant": { kind: "fill", fact: "plaintiffs[1].lastName", read: (ctx) => ctx.plaintiffs[1]?.details.lastName, missing: { what: "x", addAt: "parties" } } } };
    const wrong = differences(await readBack(await filledPdf(leaky, formContextOf(OWN_CLAIM_VS_PLAINTIFF))), EXPECTED_10A);
    assert.deepEqual(wrong, [`Last name, or name of company - Defendant: "Owner" (expected "Example Renovations Inc.")`]);
  });

  // Whom the person's own claim is against (site owner, 11 Dec 2026, replacing 7 Dec's a3): the 18 "Defendant by
  // Defendant's Claim" boxes follow their answer to "Who is your own claim against?" (sc-own-claim-against). Not answered:
  // every one is blank and says "Whom your claim is against is not answered yet." Someone else: the person or company
  // they name (the answer ids form10A.ts proposes), never the case's other party; not named, every box says to fill it in
  // by hand. "Both": the case's other party, and the Form 1A tick says to attach Form 1A for the other.
  const DEFENDANT_BOXES_10A = FORM_10A_DEFENDANT_BOXES;
  assert.equal(DEFENDANT_BOXES_10A.length, 18, "Form 10A has 18 Defendant by Defendant's Claim boxes");
  const reasonsOf = (record: Checkpoint) => new Map(fillForm(FORM_10A, formContextOf(record)).map((result) => [result.box, result]));
  const theirs = ["Example Renovations", "50 Example Road", "613-555-0190", "office@example.com", "Rowan Paralegal", "P99887"];
  /** What is wrong with a 10A fill against someone else: a Defendant box holding the case's other party's details, or the named party missing. */
  const anotherPersonProblems = (map: FormMapDefinition, record: Checkpoint, named: string | null): string[] => {
    const results = fillForm(map, formContextOf(record));
    const problems = results.filter((result) => result.state === "filled" && theirs.some((value) => String(result.value).includes(value))).map((result) => `${result.box} holds the case's other party`);
    const name = results.find((result) => result.box === "Last name, or name of company - Defendant");
    if (named && !(name?.state === "filled" && name.value === named)) problems.push(`the Defendant name box is not "${named}"`);
    return problems;
  };
  await check("10. 10A, not answered whom the claim is against: every Defendant box is blank and says so", () => {
    const results = reasonsOf(DEFENCE);
    for (const box of DEFENDANT_BOXES_10A) assert.deepEqual([results.get(box)?.state, results.get(box)?.state === "blank" ? (results.get(box) as { why: string }).why : ""], ["blank", FORM_BOX_WHY.ownClaimAgainstNotAnswered], box);
    assert.equal((results.get("Additional defendant(s) listed on attached Form 1A") as { why?: string }).why, FORM_BOX_WHY.ownClaimAgainstNotAnswered);
  });
  await check("10. 10A, someone else, not named: no Defendant box holds the case's other party, and each says to fill it in by hand", () => {
    const record = withOwnClaim({ "sc-own-claim-against": ownClaimChoice("someone-else") });
    assert.deepEqual(anotherPersonProblems(FORM_10A, record, null), []);
    const results = reasonsOf(record);
    for (const box of DEFENDANT_BOXES_10A) assert.equal((results.get(box) as { why?: string }).why, FORM_BOX_WHY.ownClaimPartyNotHeld, box);
  });
  await check("10. 10A, someone else, a company named: the company in the name box, nothing of the case's other party, its address to fill in by hand; the 1A tick unticked", () => {
    const record = withOwnClaim({ "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "Named Supplier Ltd." });
    assert.deepEqual(anotherPersonProblems(FORM_10A, record, "Named Supplier Ltd."), []);
    const results = reasonsOf(record);
    assert.equal((results.get("Address (street number, apt., unit) - Defendant") as { why?: string }).why, FORM_BOX_WHY.fillByHand);
    assert.equal((results.get("First name - Defendant") as { why?: string }).why, "Not used for a company.");
    const tick = results.get("Additional defendant(s) listed on attached Form 1A");
    assert.deepEqual([tick?.state, tick?.state === "filled" ? tick.value : null], ["filled", false]);
  });
  await check("10. negative control: a 10A map whose Defendant boxes ignore the answer (the case's other party, as on 7 Dec) is caught", () => {
    const ignoring: FormMapDefinition = { ...FORM_10A, boxes: { ...FORM_10A.boxes, "Last name, or name of company - Defendant": { kind: "fill", fact: "plaintiffs[0].companyName", read: (ctx) => ctx.plaintiffs[0]?.details.companyName, missing: { what: "x", addAt: "parties" } } } };
    const record = withOwnClaim({ "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}companyName`]: "Named Supplier Ltd." });
    assert.deepEqual(anotherPersonProblems(ignoring, record, "Named Supplier Ltd."), ["Last name, or name of company - Defendant holds the case's other party", `the Defendant name box is not "Named Supplier Ltd."`]);
  });
  await check("10. 10A, \"Both\": the case's other party in the Defendant boxes, and the Form 1A tick says to attach Form 1A for the other", () => {
    const filled = pdfValues(fillForm(FORM_10A, formContextOf(withOwnClaim({ "sc-own-claim-against": ownClaimChoice("both") }))));
    assert.equal(filled["Last name, or name of company - Defendant"], "Example Renovations Inc.");
    assert.equal((reasonsOf(withOwnClaim({ "sc-own-claim-against": ownClaimChoice("both") })).get("Additional defendant(s) listed on attached Form 1A") as { why?: string }).why, FORM_BOX_WHY.ownClaimAlsoAgainstAnother);
  });

  // Page 1's boxes for the someone else (round of 10 Dec 2026, Part 3.7): every detail they ask is saved under the ids
  // Form 10A reads and fills its own Defendant box. Read from the component's source, so a detail renamed or added there
  // that the form does not read fails here, not on a printed form with a blank box.
  const BOX_OF_DETAIL: Record<string, string> = {
    companyName: "Last name, or name of company - Defendant", lastName: "Last name, or name of company - Defendant", firstName: "First name - Defendant",
    street: "Address (street number, apt., unit) - Defendant", city: "City/Town - Defendant", province: "Province - Defendant", postalCode: "Postal code - Defendant",
    // Round of 15 Dec 2026, B5 and B6: its other name, phone and email, like the other parties'.
    alsoKnownAs: "Also known as - Defendant", phone: "Phone Number - Defendant", email: "Email address - Defendant",
  };
  /** The details a component asks for the someone else, from its `type Detail = ...` line; [] when it does not save under OWN_CLAIM_PARTY_ID. */
  const askedDetails = (source: string): string[] => {
    if (!/import \{[^}]*\bOWN_CLAIM_PARTY_ID\b[^}]*\} from "[^"]*forms\/maps\/form10A"/.test(source)) return [];
    const union = /type Detail = ([^;]+);/.exec(source)?.[1] ?? "";
    return [...union.matchAll(/"([A-Za-z]+)"/g)].map((match) => match[1]);
  };
  /** What is wrong: a detail asked that fills no Defendant box with the value typed. */
  const partyBoxProblems = (details: readonly string[]): string[] => {
    if (!details.length) return ["no detail is saved under OWN_CLAIM_PARTY_ID"];
    return details.flatMap((detail) => {
      const box = BOX_OF_DETAIL[detail];
      if (!box) return [`${detail}: no Defendant box reads it`];
      const kind = detail === "companyName" ? "company" : "person";
      const value = `Typed ${detail}`;
      const filled = pdfValues(fillForm(FORM_10A, formContextOf(withOwnClaim({ "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: kind, [`${OWN_CLAIM_PARTY_ID}${kind === "company" ? "companyName" : "lastName"}`]: detail === "firstName" ? "Named" : value, [`${OWN_CLAIM_PARTY_ID}${detail}`]: value }))));
      return filled[box] === value ? [] : [`${detail}: ${box} holds ${JSON.stringify(filled[box])}`];
    });
  };
  const boxesSource = readFileSync("app/builder/_flow/OwnClaimPartyBoxes.tsx", "utf8");
  await check("10. page 1's someone-else boxes save under Form 10A's ids, and every detail they ask fills its Defendant box", () => {
    const details = askedDetails(boxesSource);
    for (const needed of ["companyName", "firstName", "lastName", "street", "city", "province", "postalCode", "alsoKnownAs", "phone", "email"]) assert.ok(details.includes(needed), `asks ${needed}`);
    // Drawn, not only declared (B6: the phone and email boxes, and the other name, are on the page).
    assert.match(boxesSource, /const CONTACT: readonly Detail\[\] = \["phone", "email"\];/, "the phone and email are the boxes' contact details");
    assert.match(boxesSource, /\{CONTACT\.map\(input\)\}/, "the phone and email boxes are drawn");
    assert.match(boxesSource, /input\("alsoKnownAs"\)/, "the other name box is drawn");
    assert.deepEqual(partyBoxProblems(details), []);
    assert.match(readFileSync("app/builder/_flow/CaseQuestions.tsx", "utf8"), /OWN_CLAIM_AGAINST_OTHER\.test\(value\) \? <OwnClaimPartyBoxes /, "page 1 shows the boxes after someone else or both");
  });
  await check("10. negative control: a box saved under another id, or a detail the form does not read, is caught", () => {
    assert.deepEqual(partyBoxProblems(askedDetails(boxesSource.replace(/OWN_CLAIM_PARTY_ID \}/, "OTHER_ID }"))), ["no detail is saved under OWN_CLAIM_PARTY_ID"]);
    assert.deepEqual(partyBoxProblems(askedDetails(boxesSource.replace(/"postalCode"/, "\"postcode\""))), ["postcode: no Defendant box reads it"]);
  });

  // What the person says to the claim (site owner, 1 Dec 2026, finding 6: the person said they dispute it, and Form 9A
  // printed "Left blank: The site does not ask yet..."). The answer is their own to "Is there any part of this claim you
  // accept you owe?" (sc-defendant-admission-payment); "no" is the whole claim disputed. Read back from the official PDF.
  const RESPONSE_BOXES = ["Dispute the claim made against me/us", "Admit the full claim and propose the following terms of payment", "Admit part of the claim in the amount of"] as const;
  const withAdmission = (answer: string | null, unsure = false) => checkpoint("small-claims", { ...(DEFENCE.sections as Record<string, unknown>), builder: { initialAnswers: answer === null ? {} : { "sc-defendant-admission-payment": answer }, ...(unsure ? { initialUnknowns: ["sc-defendant-admission-payment"] } : {}) } });
  const responseOf = (record: Checkpoint) => RESPONSE_BOXES.map((box) => fillForm(FORM_9A, formContextOf(record)).find((item) => item.box === box)!);
  for (const said of ["No", "none", "Nothing. I do not owe them anything.", "I don't owe any of it", "No part of it"]) {
    await check(`11. 9A: "${said}" to what you accept ticks "Dispute the claim" on the official PDF, and neither admit box`, async () => {
      const read = await readBack(await filledPdf(FORM_9A, formContextOf(withAdmission(said))));
      assert.deepEqual(RESPONSE_BOXES.map((box) => read.get(box)), [true, false, false]);
    });
  }
  // A part the record decides, with its amount, ticks "Admit part" and writes the amount (the owner's live tests of 27 Dec
  // 2026, item 2: "partial -> 'Admit part' with the amount"); before, every part ticked nothing.
  for (const said of ["I owe $500 of it", "No, but I accept the $500 for the sink"]) {
    await check(`11. 9A: "${said}" ticks "Admit part" on the official PDF with $500 beside it, and neither other box`, async () => {
      const record = withAdmission(said);
      const read = await readBack(await filledPdf(FORM_9A, formContextOf(record)));
      assert.deepEqual(RESPONSE_BOXES.map((box) => read.get(box)), [false, false, true]);
      const amount = fillForm(FORM_9A, formContextOf(record)).find((item) => item.box === "Amount 2");
      assert.ok(amount?.state === "filled" && /^500(?:\.00)?$/.test(String(amount.value).replace(/[$,\s]/g, "")), JSON.stringify(amount));
    });
  }
  // A part with no amount the record gives is the person's own words: nothing ticked, each box quotes them.
  for (const said of ["Some of it, I can't pay it all at once"]) {
    await check(`11. 9A: "${said}" ticks nothing; each box says to tick by hand, with the person's own words`, () => {
      const results = responseOf(withAdmission(said));
      assert.ok(results.every((item) => item.state === "blank" && item.why.includes(said)), JSON.stringify(results));
    });
  }
  await check("11. 9A: \"I'm not sure\" ticks nothing, and each box says to tick by hand the one that matches (not asked again)", () => {
    const results = responseOf(withAdmission(null, true));
    assert.ok(results.every((item) => item.state === "blank" && /tick by hand/i.test(item.why)), JSON.stringify(results));
  });
  await check("11. 9A: not answered, \"Dispute the claim\" is missing and its Add link goes to the question it names", () => {
    const [dispute] = responseOf(withAdmission(null));
    assert.ok(dispute.state === "missing", JSON.stringify(dispute));
    assert.equal(questionOfFormFact(dispute.addAt, dispute.fact), "sc-defendant-admission-payment");
  });
  // No reason anywhere says what the site does or asks (finding 6: "never print 'The site does not ask yet' to a person;
  // every blank box gets a plain reason for the person"): every form, filled from a full record and from an empty one.
  await check("12. no box of any form gives a reason about the site (\"the site\", \"not asked\", \"does not ask\")", () => {
    const empty = { "small-claims": checkpoint("small-claims", {}), family: checkpoint("family", {}) };
    const records = [DEFENCE, FAMILY_APPLICANT, FAMILY_RESPONDENT, withAdmission(null), withAdmission("Some of it"), withAdmission(null, true)];
    const bad = new Set<string>();
    for (const map of FORM_MAPS) {
      for (const record of [...records.filter((item) => item.courtPath === map.court), empty[map.court as keyof typeof empty]].filter(Boolean)) {
        for (const item of fillForm(map, formContextOf(record))) {
          const words = item.state === "blank" ? item.why : item.state === "missing" || item.state === "not-given" ? item.what : "";
          if (/\bthe site\b|\bnot asked\b|\bdoes not ask\b|\bdoesn't ask\b/i.test(words)) bad.add(`${map.id} "${item.box}": ${words}`);
        }
      }
    }
    assert.deepEqual([...bad], []);
  });
  await check("12. negative control: a box whose reason says \"The site does not ask\" is caught", () => {
    const item = fillForm({ ...FORM_9A, boxes: { "Signature of defendant or representative": { kind: "blank", why: "The site does not ask yet. Tick by hand." } } }, formContextOf(DEFENCE))[0];
    assert.ok(item.state === "blank" && /\bdoes not ask\b/i.test(item.why));
  });

  await check("9. Family 10: an address too long for the one-line applicant box is left blank, and the screen gives the whole address to write by hand", () => {
    const result = fillForm(FAMILY_FORM_10, formContextOf(FAMILY_RESPONDENT)).find((item) => item.box === "Address - Applicant(s)");
    assert.ok(result?.state === "blank" && /too long/i.test(result.why) && result.why.includes("44 Example Drive, Sudbury ON, P3B 2B2"), JSON.stringify(result));
  });

  // 13. Forms 13A, 15A and 15B (Lane B, 10 Dec 2026): who signs 13A is the person's choice when a representative is recorded;
  // an affidavit (15A, 15B) is sworn evidence, never filled from the story; with the side not known, no party is placed.
  const SIGNER = ["Name of party/representative", "Name, address, email address and phone number of party or representative"];
  const withRep = { ...DEFENCE, sections: { ...DEFENCE.sections, caseFile: { parties: { ...DEFENCE_PARTIES, list: DEFENCE_PARTIES.list.map((party) => (party.you ? { ...party, details: { ...party.details, repName: "Robin Agent" } } : party)) } } } } as Checkpoint;
  await check("13. 13A: with a representative recorded for the person, the two signer boxes are left to fill by hand (who signs is their choice)", () => {
    const values = pdfValues(fillForm(FORM_13A, formContextOf(withRep)));
    for (const box of SIGNER) assert.ok(!(box in values), `${box} holds ${String(values[box])}`);
    assert.equal(values["Plaintiff(s)"], EXPECTED_13A["Plaintiff(s)"]);
  });
  await check("13. negative control: without the representative, the same boxes fill (the check above is not passing by accident)", () => {
    const values = pdfValues(fillForm(FORM_13A, formContextOf(DEFENCE)));
    for (const box of SIGNER) assert.ok(box in values, `${box} is empty`);
  });
  await check("13. 13A: with only a city held for the person, the foot's name-and-address box is missing (never a city printed as the whole address)", () => {
    const cityOnly = { ...DEFENCE, sections: { ...DEFENCE.sections, caseFile: { parties: { ...DEFENCE_PARTIES, list: DEFENCE_PARTIES.list.map((party) => (party.you ? { ...party, details: { firstName: "Test", lastName: "Defendant", city: "Kingston", province: "ON" } } : party)) } } } } as Checkpoint;
    const result = fillForm(FORM_13A, formContextOf(cityOnly)).find((item) => item.box === SIGNER[1]);
    assert.ok(result?.state === "missing" && result.addAt === "parties", JSON.stringify(result));
  });
  await check("13. 15A and 15B: no box holds any of the story's words (an affidavit is sworn evidence, never filled from the story)", () => {
    const storyWords = ["kitchen", "cabinets", "sink", "$2,000", "e-transfer"];
    for (const map of [FORM_15A, FORM_15B]) {
      const values = Object.values(pdfValues(fillForm(map, formContextOf(DEFENCE)))).filter((value): value is string => typeof value === "string");
      for (const word of storyWords) assert.ok(!values.some((value) => value.includes(word)), `${map.id}: a box holds "${word}" from the story`);
    }
  });
  await check("13. 13A, 15A, 15B with the side not known: no plaintiff or defendant is filled (nobody is the plaintiff by default)", () => {
    const unknown = { ...DEFENCE, sections: { ...DEFENCE.sections, situation: { record: { court: "small-claims" } } } } as Checkpoint;
    for (const map of [FORM_13A, FORM_15A, FORM_15B]) {
      const values = pdfValues(fillForm(map, formContextOf(unknown)));
      for (const name of ["Example Renovations Inc.", "Test Avery Defendant"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
    }
  });

  // 14. Forms 9B, 11A, 11B and 18A (Lane B, 11 Dec 2026).
  const DEBTOR_1 = "Last name or name of company - Defendant 1";
  await check("14. 11B: the debt box stays empty with the amount claimed held (the debt is the amount claimed minus payments since the claim was issued), and no box holds the amount", () => {
    const values = pdfValues(fillForm(FORM_11B, formContextOf(STARTER)));
    assert.ok(!("Debt (0.00)" in values), `Debt holds ${String(values["Debt (0.00)"])}`);
    for (const value of Object.values(values)) assert.ok(typeof value !== "string" || !/3,?200/.test(value), `a box holds the amount: ${value}`);
  });
  await check("14. 11B: with two defendants in the record, who the judgment is given against is left to fill by hand (which were noted in default is not held)", () => {
    const result = fillForm(FORM_11B, formContextOf(DEFENCE_AS_STARTER)).find((item) => item.box === DEBTOR_1);
    assert.ok(result?.state === "blank", JSON.stringify(result));
  });
  await check("14. negative control: with one defendant, the same box fills (the check above is not passing by accident)", () => {
    const result = fillForm(FORM_11B, formContextOf(STARTER)).find((item) => item.box === DEBTOR_1);
    assert.ok(result?.state === "filled", JSON.stringify(result));
  });
  const MY_NAME = `${P9B}Between[0].requestingParty[0]`;
  await check("14. 9B: with a representative recorded for the person, \"My name is\" is left to fill by hand (who signs is their choice)", () => {
    assert.ok(!(MY_NAME in pdfValues(fillForm(FORM_9B, formContextOf(withRep)))));
  });
  await check("14. negative control: without the representative, \"My name is\" fills", () => {
    assert.equal(pdfValues(fillForm(FORM_9B, formContextOf(DEFENCE)))[MY_NAME], "Test Avery Defendant");
  });
  await check("14. Civil Form 18A (Statement of Defence, on a Civil step) is not given Small Claims 18A: the map is found by court and number", () => {
    assert.equal(filledFormFor("civil", "18A", null), null);
    assert.equal(filledFormFor("small-claims", "18A", null)?.id, "small-claims/18A");
  });
  await check("14. 9B, 11A, 11B, 18A with the side not known: no party and not the person's name is filled", () => {
    for (const record of [DEFENCE, STARTER]) {
      const unknown = { ...record, sections: { ...record.sections, situation: { record: { court: "small-claims" } } } } as Checkpoint;
      for (const map of [FORM_9B, FORM_11A, FORM_11B, FORM_18A]) {
        const values = pdfValues(fillForm(map, formContextOf(unknown)));
        for (const name of ["Example Renovations Inc.", "Test Avery Defendant", "Defendant"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
      }
    }
  });

  // 15. Forms 14A, 14B, 14C and 14D (Lane B, 11 Dec 2026).
  const SIGNER_14A = Object.keys(EXPECTED_14A).filter((box) => !/Between\[0\]\.(plaintiff|defendants)\[0\]$/.test(box));
  await check("15. 14A: with a representative recorded for the person, the name, the \"I am the\" tick and the foot are left to fill by hand (who signs is their choice)", () => {
    const values = pdfValues(fillForm(FORM_14A, formContextOf(withRep)));
    for (const box of SIGNER_14A) assert.ok(!(box in values), `${box} holds ${String(values[box])}`);
  });
  await check("15. negative control: without the representative, the same boxes fill", () => {
    const values = pdfValues(fillForm(FORM_14A, formContextOf(DEFENCE)));
    for (const box of SIGNER_14A) assert.ok(box in values, `${box} is empty`);
  });
  await check("15. 14A and 14D: no box holds the story's words or the amount claimed (the terms are the parties' decision)", () => {
    for (const map of [FORM_14A, FORM_14D]) {
      const values = Object.values(pdfValues(fillForm(map, formContextOf(DEFENCE)))).filter((value): value is string => typeof value === "string");
      for (const word of ["kitchen", "cabinets", "sink", "$2,000", "e-transfer", "3200", "3,200"]) assert.ok(!values.some((value) => value.includes(word)), `${map.id}: a box holds "${word}"`);
    }
  });
  await check("15. 14A, 14B, 14C, 14D with the side not known: no party and not the person's name is filled, and nothing is ticked", () => {
    const unknown = { ...DEFENCE, sections: { ...DEFENCE.sections, situation: { record: { court: "small-claims" } } } } as Checkpoint;
    for (const map of [FORM_14A, FORM_14B, FORM_14C, FORM_14D]) {
      const values = pdfValues(fillForm(map, formContextOf(unknown)));
      for (const name of ["Example Renovations Inc.", "Test Avery Defendant", "Sample Crescent"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
      assert.ok(!Object.values(values).some((value) => value === true), `${map.id} ticks a box with the side not known`);
    }
  });

  // 16. Forms 1B, 1C, 11.2A and 11.3A (Lane B, 11 Dec 2026).
  const SIGNER_1B = ["Name of requesting person", "Indicate plaintiff, defendant, or representative"];
  const SIGNER_11_3A = [`${P9B}pg1[0].secondName[0]`, `${P9B}pg1[0].addr[0].addrlines[0]`];
  const starterWithRep = { ...STARTER, sections: { ...STARTER.sections, caseFile: { parties: { ...STARTER_PARTIES, list: STARTER_PARTIES.list.map((party) => (party.you ? { ...party, details: { ...party.details, repName: "Robin Agent" } } : party)) } } } } as Checkpoint;
  await check("16. 1B, 1C and 11.3A: with a representative recorded for the person, \"My name is\", \"I am a\" and 11.3A's name and address at the foot are left to fill by hand (who signs is their choice)", () => {
    for (const map of [FORM_1B, FORM_1C]) { const values = pdfValues(fillForm(map, formContextOf(withRep))); for (const box of SIGNER_1B) assert.ok(!(box in values), `${map.id} ${box} holds ${String(values[box])}`); }
    const values = pdfValues(fillForm(FORM_11_3A, formContextOf(starterWithRep)));
    for (const box of SIGNER_11_3A) assert.ok(!(box in values), `11.3A ${box} holds ${String(values[box])}`);
  });
  await check("16. negative control: without the representative, the same boxes fill", () => {
    for (const map of [FORM_1B, FORM_1C]) { const values = pdfValues(fillForm(map, formContextOf(DEFENCE))); for (const box of SIGNER_1B) assert.ok(box in values, `${map.id} ${box} is empty`); }
    const values = pdfValues(fillForm(FORM_11_3A, formContextOf(STARTER)));
    for (const box of SIGNER_11_3A) assert.ok(box in values, `11.3A ${box} is empty`);
  });
  await check("16. 11.2A ticks no order and no statement (only the Form 1A ticks), and 11.3A names no defendant to discontinue against, with one defendant held (the parties' decision)", () => {
    const ticked = Object.entries(pdfValues(fillForm(FORM_11_2A, formContextOf(DEFENCE)))).filter(([, value]) => value === true).map(([box]) => box);
    assert.deepEqual(ticked.sort(), ["Additional defendant(s) listed on attached Form 1A", "Additional plaintiff(s) listed on attached Form 1A"]);
    assert.equal(formContextOf(STARTER).defendants.length, 1);
    const values = pdfValues(fillForm(FORM_11_3A, formContextOf(STARTER)));
    const discontinued = Object.keys(values).filter((box) => box.includes("defendantList[0]") || box.endsWith("ck4[0]"));
    assert.deepEqual(discontinued, []);
  });
  await check("16. 1B, 1C, 11.2A, 11.3A with the side not known: no party and not the person's name is filled, and nothing is ticked", () => {
    for (const record of [DEFENCE, STARTER]) {
      const unknown = { ...record, sections: { ...record.sections, situation: { record: { court: "small-claims" } } } } as Checkpoint;
      for (const map of [FORM_1B, FORM_1C, FORM_11_2A, FORM_11_3A]) {
        const values = pdfValues(fillForm(map, formContextOf(unknown)));
        for (const name of ["Example Renovations Inc.", "Test Avery Defendant", "Sample Crescent", "defendant"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
        assert.ok(!Object.values(values).some((value) => value === true), `${map.id} ticks a box with the side not known`);
      }
    }
  });

  // 17. Forms 20C, 20D, 20E and 20P (Lane B, 11 Dec 2026).
  const DEBTOR_WORDS = ["Example Renovations Inc.", "Owner", "50 Example Road", "Rowan Paralegal"];
  const holdsDebtor = (values: Record<string, BoxValue>) => Object.entries(values).filter(([, value]) => typeof value === "string" && DEBTOR_WORDS.some((word) => value.includes(word)));
  await check("17. 20C, 20D, 20E with two defendants held: no box names a debtor (which of them the judgment is against is not held)", () => {
    assert.equal(formContextOf(DEFENCE_AS_STARTER).defendants.length, 2);
    for (const map of [FORM_20C, FORM_20D, FORM_20E]) {
      const found = holdsDebtor(pdfValues(fillForm(map, formContextOf(DEFENCE_AS_STARTER))));
      assert.deepEqual(found, [], `${map.id}: ${JSON.stringify(found)}`);
    }
  });
  await check("17. negative control: with one defendant, the same forms name the debtor", () => {
    for (const map of [FORM_20C, FORM_20D, FORM_20E]) assert.ok(holdsDebtor(pdfValues(fillForm(map, formContextOf(STARTER)))).length > 0, `${map.id} names no debtor`);
  });
  await check("17. 20C, 20D, 20E, 20P: no box holds the amount claimed (the sums are the judgment's)", () => {
    for (const map of [FORM_20C, FORM_20D, FORM_20E, FORM_20P]) {
      for (const value of Object.values(pdfValues(fillForm(map, formContextOf(STARTER))))) assert.ok(typeof value !== "string" || !/3,?200/.test(value), `${map.id}: a box holds the amount: ${value}`);
    }
  });
  await check("17. 20P fills nothing below its heading (sworn evidence)", () => {
    const filled = Object.keys(pdfValues(fillForm(FORM_20P, formContextOf(STARTER))));
    assert.deepEqual(filled.sort(), ["Defendant(s)/Debtor(s)", "Plaintiff(s)/Creditor(s)"]);
  });
  await check("17. 20C, 20D, 20E, 20P with the side not known: no party and not the person's name is filled, and nothing is ticked", () => {
    const unknown = { ...STARTER, sections: { ...STARTER.sections, situation: { record: { court: "small-claims" } } } } as Checkpoint;
    for (const map of [FORM_20C, FORM_20D, FORM_20E, FORM_20P]) {
      const values = pdfValues(fillForm(map, formContextOf(unknown)));
      for (const name of ["Example Renovations Inc.", "Test Avery Defendant", "Defendant", "Sample Crescent"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
      assert.ok(!Object.values(values).some((value) => value === true), `${map.id} ticks a box with the side not known`);
    }
  });

  // 18. Forms 20H, 20I, 20L, 20M and 20R (Lane B, 11 Dec 2026).
  const TWO_EACH = checkpoint("small-claims", { situation: { record: { where: "starting", court: "small-claims", filed: "nothing" } }, caseFile: { parties: DEFENCE_PARTIES } });
  const ONLY_ONE: { map: FormMapDefinition; boxes: string[] }[] = [
    { map: FORM_20H, boxes: ["Name of creditor", "Address of creditor", "Name of debtor"] },
    { map: FORM_20L, boxes: ["Name of defendant(s)/debtor(s)"] },
    { map: FORM_20R, boxes: [`${R20}sub1[0].debtor[0].lastName[0]`, `${R20}sub1[0].debtor[0].address[0]`] },
  ];
  await check("18. 20H, 20L, 20R with two plaintiffs and two defendants held: no box names the one creditor or the one debtor (which of them is not held)", () => {
    const ctx = formContextOf(TWO_EACH);
    assert.deepEqual([ctx.plaintiffs.length, ctx.defendants.length], [2, 2]);
    for (const { map, boxes } of ONLY_ONE) { const values = pdfValues(fillForm(map, ctx)); for (const box of boxes) assert.ok(!(box in values), `${map.id} ${box} holds ${String(values[box])}`); }
  });
  await check("18. negative control: with one of each, the same boxes fill", () => {
    for (const { map, boxes } of ONLY_ONE) { const values = pdfValues(fillForm(map, formContextOf(STARTER))); for (const box of boxes) assert.ok(box in values, `${map.id} ${box} is empty`); }
  });
  const SIGNER_20: { map: FormMapDefinition; boxes: string[] }[] = [
    { map: FORM_20L, boxes: ["Name, address and phone number of plaintiff/creditor or representative"] },
    { map: FORM_20R, boxes: [`${R20}end[0].secondName[0]`, `${R20}end[0].addr[0].addrlines[0]`] },
  ];
  await check("18. 20L and 20R: with a representative recorded for the person, who signs is left to fill by hand (their choice)", () => {
    for (const { map, boxes } of SIGNER_20) { const values = pdfValues(fillForm(map, formContextOf(starterWithRep))); for (const box of boxes) assert.ok(!(box in values), `${map.id} ${box} holds ${String(values[box])}`); }
  });
  await check("18. negative control: without the representative, the same boxes fill", () => {
    for (const { map, boxes } of SIGNER_20) { const values = pdfValues(fillForm(map, formContextOf(STARTER))); for (const box of boxes) assert.ok(box in values, `${map.id} ${box} is empty`); }
  });
  await check("18. 20I is the debtor's: offered only to the side that responds, it fills only the debtor's name, and never a company's", () => {
    assert.equal(filledFormFor("small-claims", "20I", true), null);
    assert.equal(filledFormFor("small-claims", "20I", false), FORM_20I);
    assert.deepEqual(Object.keys(pdfValues(fillForm(FORM_20I, formContextOf(DEFENCE)))), ["form1[0].page1[0].body[0].page2[0].name[0]"]);
    const asCompany = { ...DEFENCE, sections: { ...DEFENCE.sections, caseFile: { parties: { ...DEFENCE_PARTIES, list: DEFENCE_PARTIES.list.map((party) => (party.you ? { ...party, kind: "company", details: { companyName: "Test Company Ltd." } } : party)) } } } } as Checkpoint;
    assert.deepEqual(pdfValues(fillForm(FORM_20I, formContextOf(asCompany))), {});
  });
  await check("18. 20M fills nothing below its heading (sworn evidence)", () => {
    const filled = Object.keys(pdfValues(fillForm(FORM_20M, formContextOf(STARTER))));
    assert.deepEqual(filled.sort(), ["Defendant(s)/Debtor(s)", "Plaintiff(s)/Creditor(s)"]);
  });
  await check("18. 20H, 20I, 20L, 20M, 20R: no box holds the amount claimed (the sums are the judgment's or the debtor's)", () => {
    for (const [map, record] of [[FORM_20H, STARTER], [FORM_20L, STARTER], [FORM_20M, STARTER], [FORM_20R, STARTER], [FORM_20I, DEFENCE]] as const) {
      for (const value of Object.values(pdfValues(fillForm(map, formContextOf(record))))) assert.ok(typeof value !== "string" || !/3,?200/.test(value), `${map.id}: a box holds the amount: ${value}`);
    }
  });
  await check("18. 20H, 20I, 20L, 20M, 20R with the side not known: no party and not the person's name is filled, and nothing is ticked", () => {
    for (const record of [STARTER, DEFENCE]) {
      const unknown = { ...record, sections: { ...record.sections, situation: { record: { court: "small-claims" } } } } as Checkpoint;
      for (const map of [FORM_20H, FORM_20I, FORM_20L, FORM_20M, FORM_20R]) {
        const values = pdfValues(fillForm(map, formContextOf(unknown)));
        for (const name of ["Example Renovations Inc.", "Test Avery Defendant", "Defendant", "Sample Crescent"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
        assert.ok(!Object.values(values).some((value) => value === true), `${map.id} ticks a box with the side not known`);
      }
    }
  });

  // 19. Family 8A, 10A and 12 (Lane B, 11 Dec 2026).
  // 8A's "Married" tick is the one tick that does not depend on the side: whether the two were married is the same fact
  // whoever started the case (as Form 8's "Married on").
  await check("19. 8A, 10A, 12 with the side not known: no party and not the person's name is filled, and nothing but 8A's \"Married\" is ticked", () => {
    for (const record of [FAMILY_APPLICANT, FAMILY_RESPONDENT]) {
      const unknown = { ...record, sections: { ...record.sections, situation: { record: { court: "family" } } } } as Checkpoint;
      for (const map of [FAMILY_FORM_8A, FAMILY_FORM_10A, FAMILY_FORM_12]) {
        const values = pdfValues(fillForm(map, formContextOf(unknown)));
        for (const name of ["Test Person", "Test Rae Other", "Example Avenue", "Example Drive"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
        const ticked = Object.entries(values).filter(([, value]) => value === true).map(([box]) => box);
        assert.deepEqual(ticked.filter((box) => !(map.id === "family/8A" && box === "Married")), [], `${map.id} ticks a box with the side not known`);
      }
    }
  });
  await check("19. 8A is offered only to the person starting the case; 10A and 12 to either side", () => {
    assert.equal(filledFormFor("family", "8A", false), null);
    assert.equal(filledFormFor("family", "8A", true)?.id, "family/8A");
    for (const number of ["10A", "12"]) for (const starts of [true, false]) assert.equal(filledFormFor("family", number, starts)?.id, `family/${number}`);
  });
  // One box holds a side's name and its address for service (Forms 10A's second line and 12): a side whose party has no
  // address is not filled (it would look complete) and says what is missing; with the address held, it fills (the table).
  const noAddress = checkpoint("family", { ...(FAMILY_RESPONDENT.sections as Record<string, unknown>), caseFile: { parties: { ...FAMILY_PARTIES, list: FAMILY_PARTIES.list.map((party) => (party.id === "o1" ? { ...party, details: { firstName: "Test", lastName: "Other" } } : party)) } } });
  const sideBox12 = "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)";
  await check("19. 12: a side whose party has no address for service leaves its box blank and says what is missing", () => {
    const result = fillForm(FAMILY_FORM_12, formContextOf(noAddress)).find((item) => item.box === sideBox12);
    assert.deepEqual([result?.state, result?.state === "missing" ? result.what : ""], ["missing", "the applicant's full legal name and address for service"]);
  });
  await check("19. negative control: with the address held, the same box fills", () => {
    const result = fillForm(FAMILY_FORM_12, formContextOf(FAMILY_RESPONDENT)).find((item) => item.box === sideBox12);
    assert.equal(result?.state, "filled");
  });
  // A city alone is not an address for service: it would read as the whole address (signerBoxes.ts, the same rule).
  const cityOnly = checkpoint("family", { ...(FAMILY_RESPONDENT.sections as Record<string, unknown>), caseFile: { parties: { ...FAMILY_PARTIES, list: FAMILY_PARTIES.list.map((party) => (party.id === "o1" ? { ...party, details: { firstName: "Test", lastName: "Other", city: "Toronto", province: "ON" } } : party)) } } });
  await check("19. 12 and 10A: a party with a city but no street leaves the address boxes blank, as missing", () => {
    const box12 = fillForm(FAMILY_FORM_12, formContextOf(cityOnly)).find((item) => item.box === sideBox12);
    const box10A = fillForm(FAMILY_FORM_10A, formContextOf(cityOnly)).find((item) => item.box === "form1[0].page1[0].body[0].applicants[0].appliant[0].textfield[1]");
    assert.deepEqual([box12?.state, box10A?.state], ["missing", "missing"]);
  });

  // 20. Family 14A, 14C and 35.1 (Lane B, 11 Dec 2026).
  await check("20. 14A, 14C, 35.1 with the side not known: no party and not the person's name is filled, and nothing is ticked", () => {
    for (const record of [FAMILY_APPLICANT, FAMILY_RESPONDENT]) {
      const unknown = { ...record, sections: { ...record.sections, situation: { record: { court: "family" } } } } as Checkpoint;
      for (const map of [FAMILY_FORM_14A, FAMILY_FORM_14C, FAMILY_FORM_35_1]) {
        const values = pdfValues(fillForm(map, formContextOf(unknown)));
        for (const name of ["Test Person", "Test Rae Other", "Example Avenue", "Example Drive", "Sudbury"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
        assert.deepEqual(Object.entries(values).filter(([, value]) => value === true).map(([box]) => box), [], `${map.id} ticks a box with the side not known`);
      }
    }
  });
  await check("20. 14A, 14C and 35.1 are offered to either side", () => {
    for (const number of ["14A", "14C", "35.1"]) for (const starts of [true, false]) assert.equal(filledFormFor("family", number, starts)?.id, `family/${number}`);
  });
  // 14C's "My name is" and "I am the applicant / the respondent" are about who gives the confirmation: with a lawyer
  // recorded for the person, who gives it is their choice, so those boxes are filled by hand (signerBoxes.ts signerBlank).
  const withLawyer = checkpoint("family", { ...(FAMILY_APPLICANT.sections as Record<string, unknown>), caseFile: { parties: { ...FAMILY_PARTIES, list: FAMILY_PARTIES.list.map((party) => (party.id === "you" ? { ...party, details: { ...party.details, repName: "Pat Counsel" } } : party)) } } });
  await check("20. 14C: with a lawyer recorded for the person, \"My name is\" and the applicant and respondent ticks are by hand", () => {
    const results = fillForm(FAMILY_FORM_14C, formContextOf(withLawyer)).filter((item) => ["Full legal name", "the applicant in this case", "the respondent in this case"].includes(item.box));
    assert.deepEqual(results.map((item) => [item.box, item.state, item.state === "blank" ? item.why : ""]), [
      ["Full legal name", "blank", FORM_BOX_WHY.fillByHand], ["the applicant in this case", "blank", FORM_BOX_WHY.fillByHand], ["the respondent in this case", "blank", FORM_BOX_WHY.fillByHand],
    ]);
  });
  await check("20. 14A: who swears it is never filled, even with the person's name and city held (a witness may swear it)", () => {
    const results = fillForm(FAMILY_FORM_14A, formContextOf(FAMILY_APPLICANT)).filter((item) => ["full legal name", "municipality & province"].includes(item.box));
    assert.deepEqual(results.map((item) => item.state), ["blank", "blank"]);
  });

  // 21. Family 6, 13A and 15 (Lane B, 12 Dec 2026).
  await check("21. 6, 13A, 15 with the side not known: no party and not the person's name is filled, and nothing is ticked", () => {
    for (const record of [FAMILY_APPLICANT, FAMILY_RESPONDENT]) {
      const unknown = { ...record, sections: { ...record.sections, situation: { record: { court: "family" } } } } as Checkpoint;
      for (const map of [FAMILY_FORM_6, FAMILY_FORM_13A, FAMILY_FORM_15]) {
        const values = pdfValues(fillForm(map, formContextOf(unknown)));
        for (const name of ["Test Person", "Test Rae Other", "Example Avenue", "Example Drive", "Sudbury"]) assert.ok(!Object.values(values).some((value) => typeof value === "string" && value.includes(name)), `${map.id} holds ${name} with the side not known`);
        assert.deepEqual(Object.entries(values).filter(([, value]) => value === true).map(([box]) => box), [], `${map.id} ticks a box with the side not known`);
      }
    }
  });
  await check("21. 6, 13A and 15 are offered to either side", () => {
    for (const number of ["6", "13A", "15"]) for (const starts of [true, false]) assert.equal(filledFormFor("family", number, starts)?.id, `family/${number}`);
  });
  // Form 6's front, its "From" and its signature are written by the person served, about themselves: never filled, even
  // when the record holds every party's name and address.
  await check("21. 6: only the back's \"To\" (the person mailing the card) is filled; nothing the person served writes is", () => {
    for (const record of [FAMILY_APPLICANT, FAMILY_RESPONDENT]) {
      const filled = fillForm(FAMILY_FORM_6, formContextOf(record)).filter((item) => item.state === "filled").map((item) => item.box);
      assert.deepEqual(filled, ["form1[0].page2[0].body[0].objects[0].fullLegalName[1]"]);
    }
  });
  await check("21. 6: with a lawyer recorded for the person, the back's \"To\" is by hand (who mails the card is their choice)", () => {
    const result = fillForm(FAMILY_FORM_6, formContextOf(withLawyer)).find((item) => item.box === "form1[0].page2[0].body[0].objects[0].fullLegalName[1]");
    assert.deepEqual([result?.state, result?.state === "blank" ? result.why : ""], ["blank", FORM_BOX_WHY.fillByHand]);
  });
  // "This form is filed by" / "I am the": the tick follows the side the person answered, on every form that has one.
  await check("21. 13A, 13.1 and 14C: the side tick follows the person's side, for the person applying and the person answering", () => {
    const ticks = (record: Checkpoint) => [
      ...fillForm(FAMILY_FORM_13A, formContextOf(record)).filter((item) => ["applicant", "respondent"].includes(item.box)),
      ...fillForm(FAMILY_FORM_13_1, formContextOf(record)).filter((item) => item.box.startsWith("This form is filed by the ")),
      ...fillForm(FAMILY_FORM_14C, formContextOf(record)).filter((item) => ["the applicant in this case", "the respondent in this case"].includes(item.box)),
    ].map((item) => (item.state === "filled" ? item.value : item.state));
    assert.equal(JSON.stringify(ticks(FAMILY_APPLICANT)), JSON.stringify([true, false, true, false, true, false]));
    assert.equal(JSON.stringify(ticks(FAMILY_RESPONDENT)), JSON.stringify([false, true, false, true, false, true]));
  });
  await check("21. the side tick has one copy: no form map but signerBoxes.ts reads the side itself", () => {
    const dir = "src/lib/case-system/forms/maps";
    const readers = readdirSync(dir).filter((file) => file.endsWith(".ts") && file !== "signerBoxes.ts" && readFileSync(`${dir}/${file}`, "utf8").includes("bringsTheCase"));
    assert.deepEqual(readers, []);
  });
  await check("21. 15: the requesting party is the person and the responding party the other side, whichever side they are on", () => {
    for (const record of [FAMILY_APPLICANT, FAMILY_RESPONDENT]) {
      const values = pdfValues(fillForm(FAMILY_FORM_15, formContextOf(record)));
      assert.deepEqual([values["Name of requesting party"], values["Name(s) of responding party(ies)"]], ["Test Person", "Test Rae Other"]);
    }
  });
  await check("21. 15: nothing in the affidavit (pages 5 to 7) is filled, with every party's details held", () => {
    const sworn = ["Facts that show why the court should change the order/agreement", "Your circumstances and the childs circumstances that support this request", "Child support owed to recipient (0.00)", "Yes 1", "No 1", "Today", "Before today"];
    const results = fillForm(FAMILY_FORM_15, formContextOf(FAMILY_APPLICANT)).filter((item) => sworn.includes(item.box));
    assert.deepEqual([results.length, results.filter((item) => item.state === "filled").length], [sworn.length, 0]);
  });

  // 22. Round of 15 Dec 2026, B5: Form 10A said to add "Also known as" in The parties, and the Parties step had no such box.
  // Every party detail a form box sends the person to The parties for is a detail that step draws (PartiesStep.tsx: a
  // `box(party, "<detail>"` call, or a detail list mapped through `box(party, detail`, or the optional list).
  await check("22. every party detail a form box says to add in The parties is asked on the Parties step (\"Also known as\" included)", () => {
    const wanted = new Map<string, string[]>();
    for (const map of FORM_MAPS) for (const entry of Object.values(map.boxes)) {
      if (entry.kind !== "fill" || entry.missing.addAt !== "parties") continue;
      const detail = entry.fact.split("|")[0].trim().split(".").pop() ?? "";
      if ((PARTY_DETAILS as readonly string[]).includes(detail)) wanted.set(detail, [...(wanted.get(detail) ?? []), map.id]);
    }
    const step = readFileSync("app/_components/PartiesStep.tsx", "utf8");
    const drawn = new Set<string>([...step.matchAll(/box\(party, "(\w+)"/g)].map((found) => found[1]));
    for (const line of step.split("\n")) if (/box\(party, detail|const OPTIONAL\b/.test(line)) for (const found of line.matchAll(/"(\w+)"/g)) drawn.add(found[1]);
    // The optional boxes in their groups, each opened by its own link (round of 15 Dec 2026, E9: OPTIONAL_GROUPS).
    const groupsAt = step.indexOf("const OPTIONAL_GROUPS = {");
    if (groupsAt > -1) for (const found of step.slice(groupsAt, step.indexOf("} as const", groupsAt)).matchAll(/"(\w+)"/g)) drawn.add(found[1]);
    assert.ok(wanted.has("alsoKnownAs") && wanted.size >= 15, `only ${wanted.size} party details read from the maps`);
    assert.deepEqual([...wanted.keys()].filter((detail) => !drawn.has(detail)).map((detail) => `${detail} (${[...new Set(wanted.get(detail))].join(", ")})`), [], "a form says to add it in The parties, and the Parties step does not ask it");
  });

  // 23. Round of 15 Dec 2026, B7: Form 10A's "Needs review" note showed on page 2 and not on the Overview. The form map says
  // it (`needsReview`); the two components that offer or show a form draw it through FormNeedsReview; no other file does.
  await check("23. the \"Needs review\" note comes from the form map and is drawn by the fill button and the filled form only", () => {
    // Form 10A's was removed by the owner's C1 (round of 18 Dec 2026), once its labels were clean.
    assert.ok(!FORM_MAPS.some((map) => map.needsReview && map.id === FORM_10A.id), "Form 10A still carries the note the owner removed (C1)");
    const source = (file: string) => readFileSync(file, "utf8");
    assert.match(source("app/_components/FilledForm.tsx"), /\{reviewNote \? <FormNeedsReview map=\{map\} \/> : null\}/, "the filled form draws the note");
    assert.match(source("app/_components/FillFromCase.tsx"), /<FormNeedsReview map=\{map\} \/>/, "the fill button (Overview, Forms tab, own claim card) draws the note");
    const drawsItself = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const file = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return drawsItself(file);
      return /\.tsx?$/.test(entry.name) && file !== "app/_components/FormNeedsReview.tsx" && /FORM_NEEDS_REVIEW\(/.test(source(file)) ? [file] : [];
    });
    assert.deepEqual(drawsItself("app"), [], "a page draws the note itself");
  });

  // 24. The owner's live test of story T3 (19 Dec 2026): 20R filled the defendant's "Also known as", 7A left it blank
  // with no name to write. Every form gives each party's other name to its own box; 7A's one shared box is blank, naming it.
  await check("24. \"Also known as\": each party's other name fills its own box on every form; Form 7A's shared box is blank with the exact words to write by hand", () => {
    const PLAINTIFF_AKA = "TEST Priya Kitchens", DEFENDANT_AKA = "TEST Brightline Renovations";
    const readingAs = (role: "starting" | "sued"): FormContext => {
      const you = { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Priya", lastName: "Natarajan", alsoKnownAs: role === "starting" ? PLAINTIFF_AKA : DEFENDANT_AKA, ...at("88 Baseline Road", "Ottawa", "K2C 3J7") }, unsure: [] };
      const other = { id: "o1", side: "other", kind: "company", details: { companyName: "TEST Brightline Inc.", alsoKnownAs: role === "starting" ? DEFENDANT_AKA : PLAINTIFF_AKA, ...at("1500 Merivale Road", "Ottawa", "K2E 6Z5") }, unsure: [] };
      return formContextOf(checkpoint("small-claims", {
        situation: { record: role === "starting" ? { where: "starting", court: "small-claims", filed: "nothing" } : { where: "served", court: "small-claims" } },
        story: { text: "A short TEST story." },
        caseFile: { parties: { version: 1, declined: [], list: [you, other] } },
      }));
    };
    const AKA_BOX = /also known as|knownas/i;
    /** Forms whose "Also known as" boxes are not the case's two parties', with the reason. */
    const AKA_NOT_THE_PARTIES: Record<string, string> = {
      "small-claims/1A": "its boxes are for the parties added past the form's own (filled per copy, not from these two)",
      "small-claims/11.3A": "its boxes are the defendants the claim is discontinued against, the plaintiff's decision (left to fill by hand)",
    };
    const problems: string[] = [];
    for (const map of FORM_MAPS.filter((entry) => Object.keys(entry.boxes).some((box) => AKA_BOX.test(box)) && entry.id !== FORM_7A.id)) {
      const filledWith = new Map<string, string>();
      for (const role of ["starting", "sued"] as const) for (const [box, value] of Object.entries(pdfValues(fillForm(map, readingAs(role))))) {
        if (AKA_BOX.test(box) && typeof value === "string" && value.trim()) filledWith.set(`${box} (${role})`, value);
      }
      // On Form 10A the parties are the defendant's claim's: its "Plaintiff" is the person sued, its "Defendant" whom they claim against.
      const flipped = map.id === "small-claims/10A";
      for (const [box, value] of filledWith) {
        const forDefendant = /defendant|debtor/i.test(box) !== flipped, forPlaintiff = /plaintiff|plantiff|creditor/i.test(box) !== flipped;
        if ((forDefendant && value !== DEFENDANT_AKA) || (forPlaintiff && value !== PLAINTIFF_AKA)) problems.push(`${map.id}: "${box}" holds "${value}"`);
      }
      // A form whose "Also known as" boxes are for the case's parties fills at least one.
      if (!AKA_NOT_THE_PARTIES[map.id] && ![...filledWith.values()].some((value) => value === DEFENDANT_AKA || value === PLAINTIFF_AKA)) problems.push(`${map.id}: no "Also known as" box filled`);
    }
    assert.deepEqual(problems, []);
    // Form 7A: one name for both boxes, so blank, word for word: the plaintiff's line on the shared box, the defendant's line
    // as a note on the defendant's own name box (the owner's live test of T5, 24 Dec 2026, item 7: "the defendant's 'Also
    // known as' note on the defendant's line"). Both lines are said, each once, on its own party's line.
    const shared = "Any other names the plaintiff is known by";
    const sevenAResults = fillForm(FORM_7A, readingAs("starting"));
    const sevenA = sevenAResults.find((result) => result.box === shared);
    assert.deepEqual(sevenA, { box: shared, state: "blank", why: `Write '${PLAINTIFF_AKA}' by hand in the plaintiff's 'Also known as' box.`, needsWording: false });
    const defendantLine = `Write '${DEFENDANT_AKA}' by hand in the defendant's 'Also known as' box.`;
    assert.equal(sevenAResults.find((result) => result.box === "Defendant's last name or company's name")?.note, defendantLine);
    assert.equal(sevenAResults.filter((result) => JSON.stringify(result).includes(defendantLine)).length, 1, "the defendant's line is said once");
    // Negative control: a 7A map that fills the shared box with the defendant's other name is caught by the line above.
    const filling: FormMapDefinition = { ...FORM_7A, boxes: { ...FORM_7A.boxes, [shared]: { kind: "fill", fact: "defendants[0].alsoKnownAs", read: () => DEFENDANT_AKA, missing: { what: "", addAt: "parties" } } } };
    assert.notEqual(fillForm(filling, readingAs("starting")).find((result) => result.box === shared)?.state, "blank", "the negative control's 7A box should have filled");
  });

  await check("25. Form 13A's witness rows: the witnesses and experts the person added, in order, never a contact person; the sixth on on the attached sheet", () => {
    type Person = { id: string; role: "witness" | "expert" | "contact"; details: Record<string, string> };
    const okafor: Person = { id: "w1", role: "witness", details: { fullName: "TEST Martin Okafor", street: "50 TEST Maple Crescent", city: "Ottawa", province: "Ontario", postalCode: "K2C 3J7", phone: "613-555-0177" } };
    const ferreira: Person = { id: "e1", role: "expert", details: { fullName: "TEST Alan Ferreira", title: "General Contractor", organisation: "TEST Ridgeback Contracting Ltd.", street: "915 TEST Bank Street", city: "Ottawa", province: "Ontario", postalCode: "K1S 3W4", phone: "613-555-0123" } };
    // Story T3's contact person at the company sued: entered first, so a map that read every person would put him in row 1.
    const holloway: Person = { id: "c1", role: "contact", details: { fullName: "TEST Derek Holloway", title: "President", organisation: "TEST Brightline Renovations Inc." } };
    const withPeople = (people: Person[]): FormContext => formContextOf(checkpoint("small-claims", {
      situation: { record: { where: "starting", court: "small-claims", filed: "claim" } },
      story: { text: "A short TEST story." },
      caseFile: { parties: { version: 1, declined: [], list: [], people } },
    }));
    const shown = (ctx: FormContext) => Object.fromEntries(fillForm(FORM_13A, ctx).filter((result) => /Witness|Person \d/.test(result.box)).map((result) => [result.box, result.state === "filled" ? String(result.value).replace(/\s+/g, " ") : result.state]));
    const rows: Record<string, string> = {
      // Saved as "Ontario", printed as its code "ON" (parties/province.ts; owner fix list 22 Dec 2026, item 7: one province, printed one way).
      "Name of Witness 1": "TEST Martin Okafor", "Address - Witness 1": "50 TEST Maple Crescent, Ottawa, ON K2C 3J7", "Phone Number - Witness 1": "613-555-0177", "Email Address - Witness 1": "not-given",
      "Name of Witness 2": "TEST Alan Ferreira", "Address - Witness 2": "General Contractor, TEST Ridgeback Contracting Ltd., 915 TEST Bank Street, Ottawa, ON K1S 3W4", "Phone Number - Witness 2": "613-555-0123", "Email Address - Witness 2": "not-given",
    };
    for (const n of [3, 4, 5]) for (const box of [`Name of Witness ${n}`, `Address - Witness ${n}`, `Phone Number - Witness ${n}`, `Email Address - Witness ${n}`]) rows[box] = "blank";
    for (const n of [1, 2]) for (const box of [`Name of Person ${n}`, `Address - Person ${n}`, `Phone Number - Person ${n}`, `Email Address - Person ${n}`]) rows[box] = "blank";
    assert.deepEqual(shown(withPeople([holloway, okafor, ferreira])), rows);
    assert.deepEqual(attachedSections(FORM_13A, withPeople([holloway, okafor, ferreira])), [], "two witnesses need no attached sheet");
    // Seven: rows 1 to 5 hold the first five, the attached sheet the sixth and seventh, numbered on, in the form's format.
    const seven = [okafor, ferreira, ...[3, 4, 5, 6, 7].map((n): Person => ({ id: `w${n}`, role: "witness", details: { fullName: `TEST Witness ${n}`, phone: `613-555-010${n}` } }))];
    const many = shown(withPeople(seven));
    assert.equal(many["Name of Witness 5"], "TEST Witness 5");
    assert.equal(many["Address - Witness 5"], "not-given", "an address not entered is not given, never Missing");
    assert.deepEqual(attachedSections(FORM_13A, withPeople(seven)), [{ title: "Form 13A, List of Proposed Witnesses", heading: "The following is my list of proposed witnesses in this case (continued)", text: "6. TEST Witness 6\n613-555-0106\n\n7. TEST Witness 7\n613-555-0107" }]);
  });

  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed");
}

void main();
