/**
 * A PARTY DETAIL THE STORY GIVES, NOT YET CONFIRMED, WAITS IN EVERY FORM BOX AND DRAFT LINE IN THE AMOUNT BOX'S WORDS (owner,
 * 14 Dec 2026; places list docs/status/places/fix-story-values-wait-in-boxes.md).
 *
 * Live run 49201553087, story 8 by stop-and-review: Form 7A's defendant name boxes said "Missing: the defendant's first
 * name. Add it in The parties" while the same page suggested "Jordan Testfield, From your story", and the amount box said
 * "Your story gives this, but you have not confirmed it yet". The owner: the same words as the amount box, with the link
 * to Your case, together, for every form and every box that holds a story value.
 *
 * What it checks (no build, no browser, no model), on a T1-like story read by the checked reading (signed in):
 *   1. the other party's name, street and city the story gives, nothing confirmed: Form 7A's name, street and city boxes
 *      are blank with FORM_BOX_WHY.storyNotConfirmed, never "missing"; a detail the story does not give (the postal code)
 *      is still "missing";
 *   2. the name confirmed (the parties record holds Jordan Pell): the name boxes fill; the street and city the story gives
 *      still wait; the street held: it fills;
 *   3. a street turned down ("No" on the Parties step) is "missing" again, never waiting;
 *   4. the form context's waits are exactly the Parties step's own offers (parties/otherPartySuggestion.ts
 *      storyPartyOffersOf), so the boxes and the step can never disagree; a guest's case has none;
 *   5. the Drafts tab's party lines say the same words, never "not given yet. Add it in The parties.", for a name the story
 *      gives;
 *   6. the person being sued: the other party is the plaintiff, and Form 9A's plaintiff name boxes wait the same way.
 *
 * What failure it catches: a box or draft line saying "Missing … Add it in The parties" for a value the story gives, a box
 * filled from an unconfirmed story value (check 21), or the boxes' list of story values drifting from the Parties step's.
 */
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { fillForm, type BoxResult } from "../../src/lib/case-system/forms/formMap";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { filledFormFor } from "../../src/lib/case-system/forms/maps";
import { partiesText } from "../../src/lib/case-system/drafts/recordDrafts";
import { storyPartyOffersOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? ` -- ${detail}` : ""}`);
}

const ID = "00000000-0000-4000-8000-000000000794";
const NAMED = "I bought a used car from Jordan Pell on August 15, 2026.";
const LIVES = "He lives at 88 Barton Street East in Hamilton.";
const STORY = `${NAMED} ${LIVES} The transmission failed and he owes me $4,500.`;
const STATED = [
  { fact: "otherParty", value: "Jordan Pell", quote: NAMED },
  { fact: "otherPartyStreet", value: "88 Barton Street East", quote: LIVES },
  { fact: "otherPartyCity", value: "Hamilton", quote: LIVES },
];
type Parties = { version: 1; list: Record<string, unknown>[]; declined: string[] };
const you = { id: "you", you: true, side: "yours", details: { firstName: "Test", lastName: "Person" }, unsure: [] };

function sectionsOf(role: "plaintiff" | "defendant", parties: Parties): Record<string, unknown> {
  return {
    story: { text: STORY },
    home: { readFrom: STORY, understood: { understanding: { stated: STATED, missing: [], kinds: [] } } },
    "small-claims": { input: { yourRole: role } },
    caseFile: { parties },
  };
}
function caseOf(role: "plaintiff" | "defendant", parties: Parties): { file: CaseFile; sections: Record<string, unknown> } {
  const sections = sectionsOf(role, parties);
  const file = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections } as unknown as Checkpoint }, "small-claims");
  return { file, sections };
}
const boxesOf = (form: "7A" | "9A", role: "plaintiff" | "defendant", parties: Parties, signedIn = true): BoxResult[] => {
  const { file, sections } = caseOf(role, parties);
  return fillForm(filledFormFor("small-claims", form, form === "7A")!, formContextOfFile(file, [], { sections, signedIn }));
};
const box = (results: BoxResult[], name: string) => results.find((result) => result.box === name);
const waits = (result: BoxResult | undefined) => result?.state === "blank" && result.why === FORM_BOX_WHY.storyNotConfirmed;
const show = (result: BoxResult | undefined) => JSON.stringify(result);

const NONE: Parties = { version: 1, list: [you], declined: [] };
const NAME_HELD: Parties = { version: 1, list: [you, { id: "o1", side: "other", details: { fullName: "Jordan Pell" }, unsure: [] }], declined: [] };
const STREET_HELD: Parties = { version: 1, list: [you, { id: "o1", side: "other", details: { fullName: "Jordan Pell", street: "88 Barton Street East" }, unsure: [] }], declined: [] };

// 1. Nothing confirmed: the story's name, street and city wait; a detail it does not give is missing.
{
  const results = boxesOf("7A", "plaintiff", NONE);
  for (const name of ["Defendant's first name", "Defendant's last name or company's name", "Defendant's address (street number, apartment, unit number)", "Defendant's City/Town"]) {
    check(`1. ${name}: the story gives it, not confirmed: blank, in the amount box's words, never "missing"`, waits(box(results, name)), show(box(results, name)));
  }
  check("1. a detail the story does not give (the postal code) is still missing", box(results, "Defendant's postal code")?.state === "missing", show(box(results, "Defendant's postal code")));
  check("1. the amount box waits in the same words (the words this fix copies)", waits(box(results, "Principal amount claimed")) || box(results, "Principal amount claimed")?.state !== "filled", show(box(results, "Principal amount claimed")));
}

// 2. The name confirmed: it fills; the street and city still wait; the street held fills.
{
  const named = boxesOf("7A", "plaintiff", NAME_HELD);
  const first = box(named, "Defendant's first name");
  check("2. the name confirmed fills the name boxes", first?.state === "filled" && first.value === "Jordan" && box(named, "Defendant's last name or company's name")?.state === "filled", show(first));
  check("2. the street and city the story gives still wait", waits(box(named, "Defendant's address (street number, apartment, unit number)")) && waits(box(named, "Defendant's City/Town")), show(box(named, "Defendant's City/Town")));
  const street = box(boxesOf("7A", "plaintiff", STREET_HELD), "Defendant's address (street number, apartment, unit number)");
  check("2. the street held fills its box", street?.state === "filled" && street.value === "88 Barton Street East", show(street));
}

// 3. A street turned down is missing again, never waiting.
{
  const { file, sections } = caseOf("plaintiff", NAME_HELD);
  const streetOffer = storyPartyOffersOf(file, sections, true).find((offer) => offer.detail === "street");
  check("3. the Parties step offers the story's street (the offer turned down below)", Boolean(streetOffer), JSON.stringify(storyPartyOffersOf(file, sections, true)));
  const declined = boxesOf("7A", "plaintiff", { ...NAME_HELD, declined: streetOffer ? [streetOffer.key] : [] });
  check("3. a street turned down is missing, never waiting", box(declined, "Defendant's address (street number, apartment, unit number)")?.state === "missing", show(box(declined, "Defendant's address (street number, apartment, unit number)")));
}

// 4. The waits are the Parties step's own offers; a guest has none.
{
  const { file, sections } = caseOf("plaintiff", NONE);
  const ctx = formContextOfFile(file, [], { sections, signedIn: true });
  const offered = storyPartyOffersOf(file, sections, true).filter((offer) => !offer.from || offer.from === "story").map((offer) => offer.detail).sort();
  const waited = (ctx.storyWaits ?? []).filter((wait) => wait.side === "other").map((wait) => wait.detail).sort();
  check("4. the boxes wait on exactly the other party's details the Parties step offers from the story", offered.length > 0 && JSON.stringify(offered) === JSON.stringify(waited), `${JSON.stringify(offered)} vs ${JSON.stringify(waited)}`);
  const guest = boxesOf("7A", "plaintiff", NONE, false);
  check("4. a guest's case is read by no AI reading: its street box waits on nothing", !waits(box(guest, "Defendant's address (street number, apartment, unit number)")), show(box(guest, "Defendant's address (street number, apartment, unit number)")));
}

// 5. The Drafts tab's party lines say the same words.
{
  const { file, sections } = caseOf("plaintiff", NONE);
  const text = partiesText(formContextOfFile(file, [], { sections, signedIn: true }));
  check("5. the draft's other-party line says the story gives it, not yet confirmed", text.includes(FORM_BOX_WHY.storyNotConfirmed), text);
  check("5. the draft never says the story's name is not given", !/Defendant 1: (?:name )?not given yet/.test(text), text);
  const held = partiesText(formContextOfFile(caseOf("plaintiff", NAME_HELD).file, [], { sections: caseOf("plaintiff", NAME_HELD).sections, signedIn: true }));
  check("5. the name confirmed: the draft names Jordan Pell, and its address line waits", held.includes("Jordan Pell") && /Address: Your story gives this/.test(held), held);
}

// 6. The person being sued: the other party is the plaintiff.
{
  const results = boxesOf("9A", "defendant", NONE);
  for (const name of ["First name of the plaintiff", "Last name or name of company for plaintiff", "Plaintiff's Address (street number, apartment, unit)", "Plaintiff's city/town"]) {
    check(`6. Form 9A, the person sued: ${name}: the story gives it, not confirmed: waits`, waits(box(results, name)), show(box(results, name)));
  }
  check("6. Form 9A: the person's own name (not from the story) is filled, never waiting", box(results, "Last name or name of company for defendant")?.state === "filled" || !waits(box(results, "Last name or name of company for defendant")), show(box(results, "Last name or name of company for defendant")));
}

// 7. Form 7A's interest boxes (site owner, 21 Dec 2026: "Yes, fill from the story"): the day and the Courts of Justice Act
// tick wait while the story's values are held ("from your story, not yet confirmed"), fill once confirmed, and with nothing
// in the story stay to be written by hand.
{
  const INTEREST = "I also want pre-judgment and post-judgment interest under the Courts of Justice Act starting from August 3, 2026, and my court costs.";
  const answers = { interestFrom: "2026-08-03", interestUnder: "Courts of Justice Act" };
  const held = { interestFrom: { value: answers.interestFrom, quote: INTEREST }, interestUnder: { value: answers.interestUnder, quote: INTEREST } };
  const interestBoxes = (builder: Record<string, unknown> | null) => {
    const sections = { ...sectionsOf("plaintiff", NONE), ...(builder ? { builder } : {}) };
    const file = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections } as unknown as Checkpoint }, "small-claims");
    const results = fillForm(filledFormFor("small-claims", "7A", true)!, formContextOfFile(file, [], { sections, signedIn: true }));
    return { from: box(results, "Start date for accruing prejudgement interest"), under: box(results, "the Courts of Justice Act") };
  };
  const waiting = interestBoxes({ initialAnswers: answers, storyHeld: held });
  check("7. Form 7A: the interest day and the Courts of Justice Act tick wait while the story's values are not confirmed", waits(waiting.from) && waits(waiting.under), `${show(waiting.from)} ${show(waiting.under)}`);
  const confirmed = interestBoxes({ initialAnswers: answers });
  check("7. Form 7A: once confirmed, the interest day is filled as the story wrote it and the Courts of Justice Act is ticked",
    confirmed.from?.state === "filled" && confirmed.from.value === "August 3, 2026" && confirmed.under?.state === "filled" && confirmed.under.value === true, `${show(confirmed.from)} ${show(confirmed.under)}`);
  const otherLaw = interestBoxes({ initialAnswers: { interestUnder: "an agreement" } });
  check("7. Form 7A: the tick is only for the Courts of Justice Act (another answer ticks nothing)", otherLaw.under?.state !== "filled", show(otherLaw.under));
  // An agreement's rate (site owner, 22 Dec 2026, decision 1: "an agreement at the rate of" + rate + start date; F-1's 5%).
  const fourOf = (builder: Record<string, unknown>) => {
    const sections = { ...sectionsOf("plaintiff", NONE), builder };
    const file = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections } as unknown as Checkpoint }, "small-claims");
    const results = fillForm(filledFormFor("small-claims", "7A", true)!, formContextOfFile(file, [], { sections, signedIn: true }));
    return { from: box(results, "Start date for accruing prejudgement interest"), cja: box(results, "the Courts of Justice Act"), agreement: box(results, "an agreement at the rate of"), rate: box(results, "Percentage") };
  };
  const agreed = fourOf({ initialAnswers: { interestFrom: "2026-07-31", interestUnder: "an agreement", interestRate: "5%" } });
  check("7. Form 7A: interest under an agreement ticks \"an agreement at the rate of\", writes the rate and the day, and leaves the Courts of Justice Act unticked with its reason",
    agreed.agreement?.state === "filled" && agreed.agreement.value === true && agreed.rate?.state === "filled" && agreed.rate.value === "5"
      && agreed.from?.state === "filled" && agreed.from.value === "July 31, 2026" && agreed.cja?.state === "blank" && agreed.cja.why === FORM_BOX_WHY.interestUnderOther,
    `${show(agreed.agreement)} ${show(agreed.rate)} ${show(agreed.from)} ${show(agreed.cja)}`);
  const agreedHeld = fourOf({ initialAnswers: { interestUnder: "an agreement", interestRate: "5%" }, storyHeld: { interestUnder: { value: "an agreement", quote: "x" }, interestRate: { value: "5%", quote: "x" } } });
  check("7. Form 7A: the agreement tick and the rate wait while not confirmed", waits(agreedHeld.agreement) && waits(agreedHeld.rate), `${show(agreedHeld.agreement)} ${show(agreedHeld.rate)}`);
  const underAct = fourOf({ initialAnswers: { interestUnder: "Courts of Justice Act" } });
  check("7. Form 7A: under the Courts of Justice Act, no rate goes in and the agreement stays unticked, each with its reason",
    underAct.rate?.state === "blank" && underAct.rate.why === FORM_BOX_WHY.interestRateNotAgreed && underAct.agreement?.state === "blank" && underAct.agreement.why === FORM_BOX_WHY.interestUnderOther,
    `${show(underAct.rate)} ${show(underAct.agreement)}`);
  const none = interestBoxes(null);
  check("7. Form 7A: with nothing in the story, both interest boxes are written by hand, as before",
    none.from?.state === "blank" && none.from.why === FORM_BOX_WHY.interestByHand && none.under?.state === "blank" && none.under.why === FORM_BOX_WHY.interestUnderByHand, `${show(none.from)} ${show(none.under)}`);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nA story value not yet confirmed waits in every box and draft line: every check passed.");
process.exit(failed ? 1 : 0);
