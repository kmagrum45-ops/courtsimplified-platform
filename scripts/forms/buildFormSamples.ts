/**
 * THE FILLED-FORM SAMPLES (Lane B, 10 Dec 2026; site owner's brief, step 4): each official form the site fills, filled by
 * the real filler (officialPdf.ts filledFormPdf, what POST /api/cases/forms/filled sends) from a test case, saved as a
 * PDF and one PNG per page under docs/forms/samples/, with a box-by-box summary for docs/forms/samples/INDEX.md.
 *
 * The test cases are the acceptance stories (docs/acceptance/small-claims-journeys.md, answer-key.json): T1 Hamilton used
 * car, T2 London patio, B1 baseball. Each holds only what the story and its answer key give, as the person would have it
 * after confirming it on "Your case, together" (so it is held as the person's own, not as "from your story, not yet
 * confirmed"). Nothing is added: a fact the story does not give (an address the story does not state, the claim number,
 * the court office named on the claim) is left out, so its box shows what a real person would still have to add. The
 * names are the stories' TEST names.
 *
 * No network, no model, no database. PNGs are drawn by MuPDF when MUPDF_MODULE points at a copy outside the project (as for
 * npm run forms:font-maps; AGPL, build-time only), otherwise by pdf.js with @napi-rs/canvas. MuPDF is preferred because
 * pdf.js here has no check-mark font and none of the court files' unembedded fonts: a ticked box drew as an empty glyph
 * and 11B's and 18A's words drew letter-spaced in the pictures, though the PDFs themselves are right (checked in MuPDF,
 * 11 Dec 2026).
 *
 * Run: node --import tsx scripts/forms/buildFormSamples.ts [form ...]   (e.g. 13A 15A 15B; no argument: every sample)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { fillForm, type BoxResult, type FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { filledFormPdf } from "../../src/lib/case-system/forms/officialPdf";
import { additionalParties, form1ACopies } from "../../src/lib/case-system/forms/maps/form1A";
import { ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { pdfjsServer } from "../../src/lib/pdf/pdfjsServer";
import type { PartiesRecord } from "../../src/lib/case-system/parties/parties";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

const OUT = "docs/forms/samples";
const ID = "00000000-0000-4000-8000-00000000b001";

/** The story's words, exactly as in docs/acceptance/small-claims-journeys.md. */
const STORIES = {
  T1: "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800. His online ad and the bill of sale both said it was never in an accident and the transmission was fine, and when I texted him before buying he said \"nope never\". On September 5 the transmission died on the 403 and I had to get it towed, that was $150. Bayview Auto replaced the transmission for $4,350 on September 9 and the mechanic found an old frame repair from an accident. Jordan says sold as is and told me not to contact him again. I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid. I want my $4,500. I live in Hamilton and he lives at 88 Barton Street East in Hamilton.",
  T2: "I run a small landscaping business, Ruiz Landscaping, it's just me. I was handed a plaintiff's claim in person on November 13 2026. Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September. I told her in writing not to skip the second gravel layer and she emailed me to confirm to skip it anyway. The gravel base and the concrete were done by my subcontractor Stoneline Concrete Ltd., who gave a two year warranty on their work. I filed my defence on December 2. Now I got a notice of settlement conference for February 9 2027 at 1:30. I think if anyone owes her it's Stoneline, not me. What do I do now?",
  B1: "my neighbor son was playing baseball in hi backyard and he hit the ball and it shatter my car window. i got an estimate and it will cost 400. this happened on july 13 2026. i want him to cover the cost of the window which is 400",
} as const;
/**
 * The Family samples' stories (tests/browser/storyPackMore.ts): w6-family-children (the person starting, never married,
 * child support and parenting time) and m14-served-divorce (the person served with an application for divorce). Their
 * texts are not held in the sample case: no box of Family Forms 8, 10, 13 or 13.1 prints the story, and the site owner
 * gave TEST names and details for these samples (11 Dec 2026) in place of the names the stories use.
 */
type StoryId = keyof typeof STORIES | "w6" | "m14";

/**
 * Samples use TEST names only (site owner's brief). The parties already carry them (TEST Alex Moreau, TEST Jordan Pell,
 * TEST Dana Ruiz, TEST Grace Whitfield); Forms 7A and 9A also print the person's own words in their reasons box, so the
 * story held in the sample case names the same people, and the businesses it names, with TEST as well (11 Dec 2026).
 * Nothing else in the story changes.
 */
const TEST_NAMES: [string, string][] = [
  ["Jordan Pell", "TEST Jordan Pell"],
  ["Jordan says", "TEST Jordan says"],
  ["Bayview Auto", "TEST Bayview Auto"],
  ["Ruiz Landscaping", "TEST Ruiz Landscaping"],
  ["Grace Whitfield", "TEST Grace Whitfield"],
  ["Stoneline Concrete Ltd.", "TEST Stoneline Concrete Ltd."],
  ["Stoneline,", "TEST Stoneline,"],
];
const withTestNames = (text: string) => TEST_NAMES.reduce((out, [name, test]) => out.split(name).join(test), text);

const parties = (list: PartiesRecord["list"]): PartiesRecord => ({ version: 1, declined: [], list });
const checkpoint = (sections: Record<string, unknown>, courtPath: "small-claims" | "family" = "small-claims"): Checkpoint => ({ version: 1, flowId: ID, courtPath, revision: ID, sections: sections as never });
/** Answers the person gave to named questions, held where the guided questions keep them (caseFile.ts reads them into answers). */
const answered = (answers: Record<string, string>) => ({ earlierAnswers: Object.entries(answers).map(([questionId, answerText]) => ({ questionId, answerText })) });

const T1_PARTIES: PartiesRecord["list"] = [
  { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Alex", lastName: "Moreau", city: "Hamilton", province: "ON" }, unsure: [] },
  { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Jordan", lastName: "Pell", street: "88 Barton Street East", city: "Hamilton", province: "ON" }, unsure: [] },
];
const T1_SECTIONS = {
  situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } },
  story: { text: withTestNames(STORIES.T1) },
  "small-claims": { input: { amountClaimed: "4500" } },
};

/**
 * Each story as a case record holds it once the person has confirmed it. Only the story's and the answer key's facts:
 *   T1: the person suing (TEST Alex Moreau, the owner's round of 10 Dec 2026), Hamilton; the other party TEST Jordan Pell at
 *       "88 Barton Street East in Hamilton" (the story's words); $4,500.
 *   T2: the person sued (TEST Dana Ruiz, the owner's round), Grace Whitfield suing (TEST Grace Whitfield); $12,000; no address
 *       for either is in the story (17 Oakridge Crescent is where the patio was built, not said to be anyone's address).
 *       Their own claim is against the subcontractor (site owner, 11 Dec 2026): "Someone else (for example a subcontractor)", TEST Stoneline Concrete
 *       Ltd., a company, no address (the story gives none). The name is held under the answer ids form10A.ts proposes
 *       (ownClaimPartyOf), the one stand-in here: the site does not ask it yet (Lane A, Part 3.7).
 *   B1: the person suing, Ottawa; the other party is "my neighbor son", unnamed: no other party is held; $400.
 * Site owner, 11 Dec 2026, for the samples no story reaches:
 *   T1-two-defendants (Form 1A): T1 with a second defendant, TEST Pell Auto Sales Inc., a company, no address.
 *   w6 (Family Forms 8 and 13): the person starting, TEST Maya Chen; the respondent TEST Daniel Okafor; never married; a
 *       child, TEST Lily Okafor-Chen, born March 4, 2019. No city for either is given.
 *   m14 (Family Forms 10 and 13.1): the person served, TEST Robert Lindqvist; the applicant TEST Sarah Lindqvist; married
 *       June 18, 2011; separated September 1, 2025. No city for either is given.
 *   w6-accented (Family Form 14, site owner, 12 Dec 2026: "rebuild Form 14's sample with an accented TEST name, check
 *       every box prints"): w6 with the accented TEST names test:form-accented-names uses, TEST Hélène Côté-Séguin
 *       (address for service 123 rue Saint-Évariste, Sudbury ON P3A 1A1, 705-555-0101) and TEST Zoë Bélanger
 *       (45 côte du Château, Hearst ON P0L 1N0).
 *   The child's name and birthdate and the marriage and separation dates are not held: the case record has no place for
 *   them yet, and the Family maps leave those boxes for the person to fill in by hand (each map's own reason). Only
 *   "married" (yes or no) is held, which Form 8's "Married on" tick reads.
 */
const CASES: Record<StoryId | "T1-two-defendants" | "m14-applicant" | "w6-accented", Checkpoint> = {
  T1: checkpoint({ ...T1_SECTIONS, caseFile: { parties: parties(T1_PARTIES) } }),
  "T1-two-defendants": checkpoint({ ...T1_SECTIONS, caseFile: { parties: parties([
    ...T1_PARTIES,
    { id: "o2", side: "other", kind: "company", details: { companyName: "TEST Pell Auto Sales Inc." }, unsure: [] },
  ]) } }),
  T2: checkpoint({
    situation: { record: { where: "served", court: "small-claims" } },
    story: { text: withTestNames(STORIES.T2) },
    "small-claims": { input: { amountClaimed: "12000" } },
    guided: answered({ "sc-own-claim-against": ownClaimChoice("someone-else"), "sc-own-claim-against:kind": "company", "sc-own-claim-against:companyName": "TEST Stoneline Concrete Ltd." }),
    caseFile: { parties: parties([
      { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Dana", lastName: "Ruiz", city: "London", province: "ON" }, unsure: [] },
      { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Grace", lastName: "Whitfield" }, unsure: [] },
    ]) },
  }),
  B1: checkpoint({
    situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } },
    story: { text: STORIES.B1 },
    "small-claims": { input: { amountClaimed: "400" } },
    caseFile: { parties: parties([
      { id: "you", you: true, side: "yours", kind: "person", details: { city: "Ottawa", province: "ON" }, unsure: [] },
    ]) },
  }),
  w6: checkpoint({
    situation: { record: { where: "starting", filed: "nothing", court: "family" } },
    family: { married: "no" },
    caseFile: { parties: parties([
      { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Maya", lastName: "Chen" }, unsure: [] },
      { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Daniel", lastName: "Okafor" }, unsure: [] },
    ]) },
  }, "family"),
  m14: checkpoint({
    situation: { record: { where: "served", court: "family" } },
    family: { married: "yes" },
    caseFile: { parties: parties([
      { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Robert", lastName: "Lindqvist" }, unsure: [] },
      { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Sarah", lastName: "Lindqvist" }, unsure: [] },
    ]) },
  }, "family"),
  // m14 from the other side (Lane B, 11 Dec 2026, for Form 8A, which no story reaches): the person using the site is TEST
  // Sarah Lindqvist, who starts the case with an Application for divorce, as m14's story says she did. The same TEST names
  // and "married" as m14; nothing else.
  "m14-applicant": checkpoint({
    situation: { record: { where: "starting", filed: "nothing", court: "family" } },
    family: { married: "yes" },
    caseFile: { parties: parties([
      { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Sarah", lastName: "Lindqvist" }, unsure: [] },
      { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Robert", lastName: "Lindqvist" }, unsure: [] },
    ]) },
  }, "family"),
  "w6-accented": checkpoint({
    situation: { record: { where: "starting", filed: "nothing", court: "family" } },
    family: { married: "no" },
    caseFile: { parties: parties([
      { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "TEST Hélène", lastName: "Côté-Séguin", street: "123 rue Saint-Évariste", city: "Sudbury", province: "ON", postalCode: "P3A 1A1", phone: "705-555-0101" }, unsure: [] },
      { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Zoë", lastName: "Bélanger", street: "45 côte du Château", city: "Hearst", province: "ON", postalCode: "P0L 1N0" }, unsure: [] },
    ]) },
  }, "family"),
};

/**
 * Which story each form's sample is filled from, and why (the step that reaches the form, or the closest story when
 * none does). The forms of this file's PRs; the already-mapped forms are added in their own PR.
 */
export const SAMPLES: { form: string; story: StoryId; caseId?: keyof typeof CASES; why: string }[] = [
  { form: "small-claims/13A", story: "T2", why: "T2 reaches it: defendant:awaiting-settlement-conference lists Form 13A (r. 13.03 (2))." },
  { form: "small-claims/15A", story: "T1", why: "No test story reaches a motion. Closest: T1, the person suing, whose later steps (service failed, noted in default, assessment of damages) list Form 15A." },
  { form: "small-claims/15B", story: "T2", why: "No test story reaches a motion. Closest: T2, the person sued, who would answer the other side's motion with Form 15B (both:responding-to-a-motion)." },
  { form: "small-claims/9B", story: "T1", why: "Closest: T1, the person suing. Its later steps list Form 9B (plaintiff:served-awaiting-defence, plaintiff:defence-period-expired-no-defence: noting the defendant in default, r. 11.01 (1) (a))." },
  { form: "small-claims/11A", story: "T1", why: "Closest: T1, the person suing. plaintiff:defence-period-expired-no-defence lists Form 11A (r. 11.01 (3), when every defendant was served outside the court's territorial division)." },
  { form: "small-claims/11B", story: "T1", why: "Closest: T1, the person suing one defendant. plaintiff:defence-period-expired-no-defence and plaintiff:defendant-noted-in-default list Form 11B (r. 11.02 (1))." },
  { form: "small-claims/18A", story: "T2", why: "Closest: T2, the person sued. defendant:trial-date-set lists Form 18A (r. 18.03 (1); served r. 8.01 (7))." },
  { form: "small-claims/14A", story: "T2", why: "Closest: T2, the person sued, settlement conference set. both:offer-to-settle lists Forms 14A, 14B and 14C (r. 14.01)." },
  { form: "small-claims/14B", story: "T2", why: "Closest: T2, as for 14A (both:offer-to-settle)." },
  { form: "small-claims/14C", story: "T2", why: "Closest: T2, as for 14A (both:offer-to-settle)." },
  { form: "small-claims/14D", story: "T1", why: "Closest: T1, the person suing. plaintiff:settlement-conference-held lists Form 14D." },
  { form: "small-claims/1B", story: "T1", why: "Closest: T1, the person suing. plaintiff:awaiting-settlement-conference lists Form 1B (r. 1.07 (4))." },
  { form: "small-claims/1C", story: "T2", why: "No step lists Form 1C yet. Closest: T2, the person sued, who would object to the other side's Form 1B (r. 1.07 (5))." },
  { form: "small-claims/11.2A", story: "T2", why: "Closest: T2, the person sued. defendant:noted-in-default and defendant:default-judgment-against-me list Form 11.2A (r. 11.2.01 (1))." },
  { form: "small-claims/11.3A", story: "T1", why: "Closest: T1, the person suing. plaintiff:wants-to-discontinue lists Form 11.3A (r. 11.3.01 (1))." },
  { form: "small-claims/20C", story: "T1", why: "Closest: T1, the person suing one defendant, once judgment is given and unpaid. plaintiff:default-judgment-signed and plaintiff:judgment-in-my-favour-unpaid list Form 20C (r. 20.06 (1))." },
  { form: "small-claims/20D", story: "T1", why: "Closest: T1, the person suing one defendant, once judgment is given and unpaid. plaintiff:default-judgment-signed and plaintiff:judgment-in-my-favour-unpaid list Form 20D (r. 20.07 (1))." },
  { form: "small-claims/20E", story: "T1", why: "Closest: T1, the person suing one defendant, once judgment is given and unpaid. plaintiff:default-judgment-signed and plaintiff:judgment-in-my-favour-unpaid list Form 20E (r. 20.08 (4))." },
  { form: "small-claims/20P", story: "T1", why: "Closest: T1, the person suing one defendant, once judgment is given and unpaid. plaintiff:default-judgment-signed and plaintiff:judgment-in-my-favour-unpaid list Form 20P (r. 20.06 (1))." },
  { form: "small-claims/20H", story: "T1", why: "Closest: T1, the person suing one defendant, once judgment is given and unpaid. plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid and plaintiff:debtor-examination list Form 20H (r. 20.10 (1))." },
  { form: "small-claims/20I", story: "T2", why: "Closest: T2, the person sued (an individual), if judgment is given against them and they are examined. defendant:judgment-against-me lists Form 20I (r. 20.10 (4.1))." },
  { form: "small-claims/20L", story: "T1", why: "Closest: T1, the person suing one defendant, if the defendant proposes terms of payment and then misses a payment. plaintiff:defence-filed lists Form 20L (r. 9.03 (2), 20.02 (3))." },
  { form: "small-claims/20M", story: "T1", why: "Closest: T1, as for 20L. plaintiff:defence-filed lists Form 20M (r. 9.03 (2), 20.02 (3))." },
  { form: "small-claims/20R", story: "T1", why: "Closest: T1, the person suing one defendant, once a garnishment has been paid in full. plaintiff:judgment-in-my-favour-unpaid lists Form 20R (r. 20.08 (20.2))." },
  // The forms mapped before 10 Dec 2026, as the stories reach them.
  { form: "small-claims/7A", story: "T1", why: "T1 reaches it: the person suing, nothing filed yet. plaintiff:claim-drafted-not-filed lists Form 7A (r. 7.01 (1))." },
  { form: "small-claims/8A", story: "T1", why: "Closest: T1, the person suing, once the claim is issued and served. plaintiff:claim-issued-not-served and plaintiff:served-awaiting-defence list Form 8A (r. 8.09.1 (2))." },
  { form: "small-claims/9A", story: "T2", why: "T2 reaches it: the person sued, served in person on November 13, 2026. defendant:served-defence-period-running lists Form 9A (r. 9.01)." },
  { form: "small-claims/10A", story: "T2", why: "T2 reaches it: the person sued, who says the subcontractor, not they, owes the plaintiff. defendant:considering-defendants-claim lists Form 10A (r. 10.01 (2)). Their own claim is against \"Someone else (for example a subcontractor)\", TEST Stoneline Concrete Ltd. (site owner, 11 Dec 2026)." },
  // The samples no story reached until the site owner's TEST names and stories of 11 Dec 2026.
  { form: "small-claims/1A", story: "T1", caseId: "T1-two-defendants", why: "T1 with a second defendant, TEST Pell Auto Sales Inc. (site owner, 11 Dec 2026): Form 7A holds TEST Jordan Pell as Defendant No. 1 and ticks \"Additional defendant(s) listed on attached Form 1A\"; this Form 1A holds the company as Defendant No. 2." },
  { form: "family/8", story: "w6", why: "w6 starts the case, nothing filed yet (tests/browser/storyPackMore.ts w6-family-children). family:applicant:application-filed-not-served cites r. 8 (1), which names Form 8." },
  { form: "family/13", story: "w6", why: "The site owner's choice of story (11 Dec 2026). w6's story asks for child support. family:applicant:application-filed-not-served cites r. 13 (1), which names the financial statement (Form 13 or 13.1)." },
  { form: "family/10", story: "m14", why: "m14 was served with an application for divorce (tests/browser/storyPackMore.ts m14-served-divorce). family:respondent:served-time-to-answer-running cites r. 10 (1), which names Form 10." },
  { form: "family/13.1", story: "m14", why: "The site owner's choice of story (11 Dec 2026). m14's story: the applicant asks for spousal support and to sell the house. family:respondent:served-time-to-answer-running cites r. 13 (1), which names the financial statement (Form 13 or 13.1)." },
  // Family Forms 8A, 10A and 12 (Lane B, 11 Dec 2026).
  { form: "family/8A", story: "m14", caseId: "m14-applicant", why: "No test story starts a divorce. Closest: m14 from the other side, TEST Sarah Lindqvist, who starts the case with an application for divorce, as m14's story says she did (m14-served-divorce). family:before-filing:deciding-where-to-start lists Form 8A." },
  { form: "family/10A", story: "w6", why: "Closest: w6, the person starting, once the respondent's answer is received. family:applicant:answer-received lists Form 10A (r. 10 (6))." },
  { form: "family/12", story: "m14", why: "Closest: m14, the person served, if they withdraw their answer or part of it. family:both:withdrawing-a-claim lists Form 12 (r. 12 (1))." },
  { form: "family/14A", story: "w6", why: "Closest: w6, the person starting, with the affidavit for their motion. family:both:bringing-a-motion lists Form 14A (r. 14 (9))." },
  { form: "family/14C", story: "w6", why: "Closest: w6, the person starting, confirming their motion. family:both:bringing-a-motion lists Form 14C (r. 14 (11) (e))." },
  { form: "family/35.1", story: "w6", why: "w6, the person starting, asks for parenting orders, so the affidavit goes with the application (r. 35.1 (1)). family:respondent:served-time-to-answer-running lists Form 35.1 for the other side's answer." },
  { form: "family/6", story: "w6", why: "w6 starts the case, filed and not yet served: family:applicant:application-filed-not-served lists Form 6, the return card mailed with the documents (r. 6 (3) (c)). The site fills only the back's \"To\" (the sender), and w6 holds no street, so it shows as missing." },
  { form: "family/13A", story: "w6", why: "Closest: w6, the person starting, before a case conference. family:both:case-conference-scheduled lists Form 13A (r. 13 (13.1) names it)." },
  { form: "family/15", story: "w6", why: "No test story asks to change a final order. Closest: w6, the person starting, as the requesting party. family:both:asking-to-change-final-order lists Form 15 (r. 15 (5))." },
  // Family Forms 14, 15B and 15C, held until the filler drew accented names (#755) (Lane B, 12 Dec 2026).
  { form: "family/14", story: "w6", caseId: "w6-accented", why: "Closest: w6, the person starting, if they bring a motion; with accented TEST names and addresses (site owner, 12 Dec 2026), to show every box prints them. family:both:bringing-a-motion lists Form 14 (r. 14 (9))." },
  { form: "family/15B", story: "m14", why: "No test story is served with a motion to change. Closest: m14, the person served. family:both:served-with-motion-to-change lists Form 15B (r. 15 (9))." },
  { form: "family/15C", story: "w6", why: "No test story asks to change a final order. Closest: w6, with the other party consenting. family:both:asking-to-change-final-order lists Form 15C (r. 15 (17) (a))." },
  // Family Forms 17, 17A, 17C, 17E and 17F (Lane B, 12 Dec 2026).
  { form: "family/17", story: "w6", why: "Closest: w6, the person starting, asking for a case conference once the answer is received. family:applicant:answer-received lists Form 17 (r. 17 (4.1): the party who asks for a case conference serves and files it)." },
  { form: "family/17A", story: "w6", why: "Closest: w6, the person starting, before the case conference. family:both:case-conference-scheduled lists Form 17A (r. 17 (13), para. 1)." },
  { form: "family/17C", story: "m14", why: "Closest: m14, the person served, before a settlement conference. family:both:settlement-conference-scheduled lists Form 17C (r. 17 (13), para. 2)." },
  { form: "family/17E", story: "m14", why: "Closest: m14, the person served, before a trial management conference. family:both:trial-management-conference-scheduled lists Form 17E (r. 17 (13), paras. 3 and 5)." },
  { form: "family/17F", story: "w6", why: "Closest: w6, the person starting, confirming the case conference. family:both:case-conference-scheduled lists Form 17F (r. 17 (14) (c))." },
  // Family Forms 13B, 22A, 23 and 23C (Lane B, 12 Dec 2026). Form 13C has no PDF on the official list, so no sample.
  { form: "family/13B", story: "m14", why: "Closest: m14, the person served, married, before the trial. family:both:trial-scheduled lists Form 13B (r. 13 (14): each party to a property claim under Part I of the Family Law Act, before a settlement conference or trial)." },
  { form: "family/22A", story: "m14", why: "No test story is served with a request to admit. Closest: m14, the person served. family:both:served-with-request-to-admit lists Form 22A (r. 22 (4))." },
  { form: "family/23", story: "w6", caseId: "w6-accented", why: "Closest: w6, the person starting, summoning a witness for the trial; with the accented TEST names and addresses of Form 14's sample, so the one-box parties and page 2's contact boxes show. family:both:trial-scheduled lists Form 23 (r. 23 (3))." },
  { form: "family/23C", story: "w6", caseId: "w6-accented", why: "No test story goes to an uncontested trial. Closest: w6, the person starting; with the accented TEST names and addresses of Form 14's sample, so the one-box parties show. family:applicant:no-answer-filed lists Form 23C (r. 23 (22))." },
  // Family Forms 29E, 30B and 36 (Lane B, 12 Dec 2026). Forms 38, 43B and 43C have no PDF on the official list.
  { form: "family/29E", story: "w6", caseId: "w6-accented", why: "No test story has a garnishment. Closest: w6, the person as the payor (the form's paragraph 1), with Form 14's accented TEST names and addresses. family:both:served-with-notice-of-garnishment lists Form 29E (r. 29 (16))." },
  { form: "family/30B", story: "w6", caseId: "w6-accented", why: "No test story has a default hearing. Closest: w6, the person as the payor (the form's paragraph 1), with Form 14's accented TEST names and addresses. family:both:served-with-notice-of-default-hearing lists Form 30B (r. 30 (3))." },
  { form: "family/36", story: "w6", caseId: "w6-accented", why: "Closest: w6, the person starting, for an uncontested divorce, with Form 14's accented TEST names and addresses. family:applicant:uncontested-or-joint-divorce lists Form 36 (r. 36 (5), (5.1))." },
];

/** Each page of a PDF as a PNG (pdf.js draws the boxes' saved appearances, as a viewer shows the filled form). */
async function pagesAsPng(bytes: Uint8Array, scale = 1.5): Promise<Buffer[]> {
  if (process.env.MUPDF_MODULE) {
    const mupdf = await import(pathToFileURL(process.env.MUPDF_MODULE).href);
    const doc = mupdf.Document.openDocument(Buffer.from(bytes), "application/pdf");
    const out: Buffer[] = [];
    for (let n = 0; n < doc.countPages(); n++) {
      const pixmap = doc.loadPage(n).toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true);
      out.push(Buffer.from(pixmap.asPNG()));
    }
    return out;
  }
  const lib = await pdfjsServer();
  const task = lib.getDocument({ data: bytes.slice(), verbosity: lib.VerbosityLevel.ERRORS });
  const doc = await task.promise;
  const { createCanvas } = await import("@napi-rs/canvas");
  const out: Buffer[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas: canvas as never, canvasContext: context as never, viewport, annotationMode: lib.AnnotationMode.ENABLE_STORAGE }).promise;
    out.push(canvas.toBuffer("image/png"));
  }
  await task.destroy();
  return out;
}

/** The box-by-box summary: filled boxes with their values, blank and missing boxes grouped by their reason. */
function summary(results: readonly BoxResult[]): string {
  const filled = results.filter((result) => result.state === "filled");
  const groups = new Map<string, string[]>();
  for (const result of results) {
    if (result.state === "filled") continue;
    // An optional box with no "what" is a continuation box (the reasons "continued"): used only when the text runs over.
    const reason = result.state === "blank" ? result.why : result.state === "missing" ? `Missing: ${result.what} (added at: ${result.addAt})` : result.what ? `Not given: ${result.what}` : "Used only when the text above runs past its box";
    groups.set(reason, [...(groups.get(reason) ?? []), result.box]);
  }
  const lines = [`Boxes: ${results.length}; filled ${filled.length}; blank or missing ${results.length - filled.length}.`, "", "Filled:"];
  for (const result of filled) if (result.state === "filled") lines.push(`- "${result.box}": ${JSON.stringify(result.value)}`);
  lines.push("", "Blank, by reason:");
  for (const [reason, boxes] of groups) lines.push(`- ${reason} (${boxes.length}): ${boxes.map((box) => `"${box}"`).join(", ")}`);
  return lines.join("\n");
}

async function main() {
  const wanted = process.argv.slice(2).map((arg) => arg.toUpperCase());
  mkdirSync(OUT, { recursive: true });
  // A form by its number (13A: Small Claims) or by its id (family/8), so a Family or Civil number never picks a Small Claims form.
  const picked = (form: string) => wanted.includes(form.toUpperCase()) || (form.startsWith("small-claims/") && wanted.includes(form.split("/")[1].toUpperCase()));
  for (const sample of SAMPLES.filter((item) => !wanted.length || picked(item.form))) {
    const map = FORM_MAPS.find((item) => item.id === sample.form) as FormMapDefinition;
    const held = formContextOf(CASES[sample.caseId ?? sample.story]);
    if (!held.sideKnown) throw new Error(`${sample.story}: the side is not known, so the download would refuse to fill ${map.id}`);
    // Form 1A: the first copy, with the parties after the first on each side, as the download builds it (POST /api/cases/forms/filled).
    const ctx = map.id === "small-claims/1A" ? { ...held, additional: form1ACopies(additionalParties(held.plaintiffs, held.defendants))[0] } : held;
    if (map.id === "small-claims/1A" && !ctx.additional) throw new Error(`${sample.story}: no party after the first on either side, so there is no Form 1A`);
    // Small Claims samples keep their names (7A-T1); other courts carry the court, as their numbers repeat (family-8-w6).
    const base = `${map.court === "small-claims" ? "" : `${map.court}-`}${map.number}-${sample.story}`;
    const bytes = await filledFormPdf(map, ctx);
    writeFileSync(path.join(OUT, `${base}.pdf`), bytes);
    const pngs = await pagesAsPng(bytes);
    pngs.forEach((png, index) => writeFileSync(path.join(OUT, `${base}-p${index + 1}.png`), png));
    writeFileSync(path.join(OUT, `${base}.summary.txt`), `${map.id} filled from story ${sample.story}. ${sample.why}\n\n${summary(fillForm(map, ctx))}\n`);
    console.log(`${base}: ${bytes.length} bytes, ${pngs.length} page(s)`);
  }
}

void main();
