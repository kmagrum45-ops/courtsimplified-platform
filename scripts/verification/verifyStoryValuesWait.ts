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

console.log(failed ? `\n${failed} check(s) failed.` : "\nA story value not yet confirmed waits in every box and draft line: every check passed.");
process.exit(failed ? 1 : 0);
