/**
 * test:evidence-links — each piece of confirmed evidence is linked to the checklist item it proves, by what it is; the person
 * can move it; each amount claimed sits under a checklist item (the owner's round of 25 Dec 2026, items 3, 4 and 5).
 *
 * Asserts, each as a property, never a current value:
 *  12. (1 Jan 2027, B5; reg7 R79, R96) a demand letter links only to an item about the money asked for back, else to none.
 *   1. (item 4) a piece of evidence is linked by what it is: one that shares a word only one item uses goes to that item, a
 *      paper word alone ("receipt", "invoice") links nothing, and the story sentence that writes its dollar figure counts;
 *   2. (item 4) the person's move wins over the match, to another item or to none (""), and a move to an item the kind does
 *      not have is ignored;
 *   3. (item 4) the save format: readEvidenceItemChanges refuses what is not well formed (no item, a bad document id, a
 *      linkTo with neither a file nor a move, a move's linkTo that is not the item it moves to, a from without a move, too
 *      many), flowWithEvidenceItems keeps earlier files and moves, and elementLinksOf adds the file to the linked item's
 *      documents beside the ones it holds (item 5: uploaded and linked);
 *   3b. (the owner's decision 3 on #946) a move takes the files already uploaded for the piece of evidence with it: off the
 *      old item, onto the new one, the other files on both items kept; a move to none only takes them off; a piece with no
 *      file moves no file;
 *   4. (item 3) a part of the amount claimed goes under the item its evidence is linked to, else under the kind's amount item;
 *   5. (item 3) every Small Claims kind that claims an amount has an item for it (an element whose id begins "amount", or one
 *      flagged amountPart: the owner's decision 4 on #946; a defence kind is skipped unless it is the person's own claim
 *      back, owner 26 Dec 2026; so is a kind the Small Claims Court does not hear, while its own notes name the body that
 *      does, owner 26 Dec 2026, batch 4), so every
 *      amount line has a checklist item to sit under, or is on the shrink-only list `evidenceLinksNoAmountItem.json` (found,
 *      not fixed: a tailored item needs drafted words and the owner's approval); a listed kind that gains one fails until it
 *      is taken off the list, a one-line deletion. A kind's amount item is never one of its separate grounds
 *      (claimGrounds.ts) nor drawn inside one (partOf): a person using the other ground would have their amounts placed
 *      under a ground they do not use;
 *   6. (item 3) the vehicle-repair kind has the careless-work item (repair-work-quality) before its amount item, with the
 *      four kinds of evidence the owner named (a diagnosis or report, the repair invoice, photos, the original work order);
 *   8a. (the owner's L-1 round, 27 Dec 2026, item 7) evidence linked to a checklist line never presses "I have this": on every
 *      saved reading, with nothing pressed or uploaded, no line is recorded, and the linked evidence is still listed;
 *   7. (the damages text, owner 26 and 27 Dec 2026) the text without guide line 66 is the full text minus that one sentence,
 *      nothing added or reworded, and every part with the damages name uses one of the two texts, never its own copy;
 *   8. (L-1 item 6) what the story says a paper is decides what it proves (the letter asking for the deposit back proves the
 *      refund was asked for, not the agreement);
 *   10. (the owner's Chrome test of 28 Dec 2026, item B) checklist items follow the person's answers: L-1's "No" to the letter
 *      question hides every item that says cancel (and only a No does); an item that applies only if something happened
 *      ("If ...", every kind) takes evidence only by the person's own move (M-1's demand letter was listed under "If the mover
 *      held belongings back");
 *   9. (L-1 items 5 and 6) page 1 asks whether the start day was written in the agreement and whether the person's letter
 *      cancelled it, in the story's own words, only when the story gives cause and does not answer; the cancellation item
 *      takes only evidence that says cancel, or the letter after the person's "Yes".
 *
 * Exists to catch: a piece of evidence linked to the wrong item by a shared paper word (the $6,850 engine quote went to the
 * estimate item through its "what was quoted" line in the first build), a person's move lost, a file uploaded for a piece
 * of evidence that never reaches the checklist, and a new kind with amounts but no item to put them under.
 */
import fs from "node:fs";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { scResults } from "../../src/lib/case-system/results/scResults";
import { LETTER_CANCELLED_QUESTION, START_IN_WRITING_QUESTION, ruledOutByAnswers, asksLetterCancelled, asksStartInWriting, kindCarriesStartPoint, kindAsAnswered } from "../../src/lib/case-system/caseFile/cpaQuestions";
import { overviewContentOf } from "../../src/lib/case-system/intake/claimTypeOverviewContent";
import { evidenceRecordOf } from "../../src/lib/case-system/evidence/evidenceRecord";
import { elementMapForKind } from "../../src/lib/case-system/flow/elementMapForKind";
import path from "node:path";

import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { CLAIM_GROUNDS } from "../../src/lib/case-system/intake/claimGrounds";
import { amountTargetOf, evidenceLinksOf, partsUnderOf, type EvidenceTarget } from "../../src/lib/case-system/results/evidenceCovers";
import { DAMAGES_PART_EXPLANATION, DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66, DAMAGES_PART_NAME } from "../../src/lib/case-system/intake/amountPartText";
import { evidenceItemKey, flowWithEvidenceItems, heldEvidenceItemLinks, readEvidenceItemChanges, elementLinksOf } from "../../src/lib/case-system/evidence/evidenceItemLinks";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const targets: EvidenceTarget[] = [
  { elementId: "quote-agreed", name: "What was quoted", categories: [{ name: "The estimate", examples: ["Written estimate"] }] as never },
  { elementId: "charged-more", name: "The final amount charged exceeded the estimate", categories: [{ name: "Final invoice", examples: ["Final invoice or receipt", "Payment record"] }] as never },
  { elementId: "work-damage", name: "Work that caused damage", categories: [{ name: "Diagnosis", examples: ["Written diagnosis from another mechanic", "Photos of the damage"] }] as never },
  { elementId: "amount-claimed", name: "The amount claimed", categories: [{ name: "Cost documentation", examples: ["Receipts for costs"] }] as never },
];
const story = "They charged me $900 for the brakes. The tow cost $120.";

// 1. Linked by what it is.
{
  const links = evidenceLinksOf(["Written diagnosis from the dealer", "Bill for $900", "Receipt", "Tow receipt for $120"], targets, story, [120]);
  check("1. a piece that shares a word only one item uses goes to that item (\"diagnosis\" -> the damage item)", links.get("Written diagnosis from the dealer") === "work-damage", JSON.stringify([...links]));
  check("1. the story sentence that writes its figure counts (\"Bill for $900\" + \"They charged me $900\" -> the charged item)", links.get("Bill for $900") === "charged-more", JSON.stringify([...links]));
  check("1. a paper word alone links nothing (\"Receipt\")", links.get("Receipt") === null, JSON.stringify([...links]));
  check("1. a piece whose figure is an amount claimed, with nothing else, supports the amount item", links.get("Tow receipt for $120") === "amount-claimed", JSON.stringify([...links]));
}

// 2. The person's move wins.
{
  const moved = evidenceLinksOf(["Written diagnosis from the dealer", "Bill for $900", "Photos of the damage"], targets, story, [], {
    [evidenceItemKey("Written diagnosis from the dealer")]: { element: "quote-agreed" },
    [evidenceItemKey("Bill for $900")]: { element: "" },
    [evidenceItemKey("Photos of the damage")]: { element: "no-such-item" },
  });
  check("2. a move to another item wins over the match", moved.get("Written diagnosis from the dealer") === "quote-agreed");
  check("2. a move to none (\"\") wins over the match", moved.get("Bill for $900") === null);
  check("2. a move to an item the kind does not have is ignored (the match stands)", moved.get("Photos of the damage") === "work-damage", JSON.stringify([...moved]));
}

// 3. The save format.
{
  const id = "11111111-1111-4111-8111-111111111111";
  const other = "22222222-2222-4222-8222-222222222222";
  const refused = (body: Record<string, unknown>) => !readEvidenceItemChanges(body).ok;
  check("3. nothing sent: no change", JSON.stringify(readEvidenceItemChanges({})) === JSON.stringify({ ok: true, changes: [] }));
  check("3. refused: an item with no words, a bad document id, a change that changes nothing, a linkTo with neither a file nor a move, a move's linkTo to another item, a from without a move, more than 60",
    refused({ evidenceItems: [{ item: " ", element: "" }] }) && refused({ evidenceItems: [{ item: "Bill", documentId: "x" }] }) && refused({ evidenceItems: [{ item: "Bill" }] })
      && refused({ evidenceItems: [{ item: "Bill", element: "", linkTo: { elementId: "a", elementName: "A" } }] })
      && refused({ evidenceItems: [{ item: "Bill", element: "a", linkTo: { elementId: "b", elementName: "B" } }] })
      && refused({ evidenceItems: [{ item: "Bill", documentId: id, from: { elementId: "a", elementName: "A" } }] })
      && refused({ evidenceItems: Array.from({ length: 61 }, () => ({ item: "Bill", element: "" })) }));
  const move = readEvidenceItemChanges({ evidenceItems: [{ item: "Bill", element: "b", from: { elementId: "a", elementName: "A" }, linkTo: { elementId: "b", elementName: "B" } }] });
  check("3. a move with where it was and where it goes is read", move.ok && move.changes[0]?.from?.elementId === "a" && move.changes[0]?.linkTo?.elementId === "b", JSON.stringify(move));
  const read = readEvidenceItemChanges({ evidenceItems: [{ item: "Bill for $900.", documentId: id, linkTo: { elementId: "charged-more", elementName: "Charged" } }] });
  check("3. a file for an item with its linkTo is read", read.ok && read.changes[0]?.linkTo?.elementId === "charged-more");
  let flow = flowWithEvidenceItems({ other: 1 }, [{ item: "Bill for $900.", documentId: id }]);
  flow = flowWithEvidenceItems(flow, [{ item: "bill for  $900", element: "quote-agreed" }, { item: "Bill for $900", documentId: other }]);
  const held = heldEvidenceItemLinks(flow.evidenceItems)[evidenceItemKey("Bill for $900")];
  check("3. a later save keeps the earlier file and adds the move and the new file, by the item's key (case and spacing apart)", held?.element === "quote-agreed" && JSON.stringify(held?.documentIds) === JSON.stringify([id, other]) && flow.other === 1, JSON.stringify(flow));
  const linked = elementLinksOf({ elementStates: { "charged-more": { documentIds: [other] } } }, [{ item: "Bill", documentId: id, linkTo: { elementId: "charged-more", elementName: "Charged" } }]);
  check("3. (item 5) a file uploaded for a piece of evidence joins its item's documents beside the ones held", JSON.stringify(linked) === JSON.stringify([{ elementId: "charged-more", elementName: "Charged", documentIds: [other, id] }]), JSON.stringify(linked));
  check("3. a file with no linkTo links no checklist item", elementLinksOf({}, [{ item: "Bill", documentId: id }]).length === 0);
}

// 3b. A move takes its files with it (the owner's decision 3 on #946, 25 Dec 2026).
{
  const mine = "33333333-3333-4333-8333-333333333333";
  const others = "44444444-4444-4444-8444-444444444444";
  const already = "55555555-5555-4555-8555-555555555555";
  const flow = {
    elementStates: { "charged-more": { documentIds: [mine, others] }, "work-damage": { documentIds: [already] } },
    evidenceItems: { [evidenceItemKey("Repair bill $2,140")]: { documentIds: [mine] } },
  };
  const from = { elementId: "charged-more", elementName: "Charged more" };
  const to = { elementId: "work-damage", elementName: "Careless work" };
  const moved = elementLinksOf(flow, [{ item: "Repair bill $2,140", element: "work-damage", from, linkTo: to }]);
  const of = (links: ReturnType<typeof elementLinksOf>, id: string) => links.find((link) => link.elementId === id)?.documentIds;
  check("3b. a move takes the piece's file off the old item, keeping the item's other files", JSON.stringify(of(moved, "charged-more")) === JSON.stringify([others]), JSON.stringify(moved));
  check("3b. ... and puts it on the new item, beside the files it holds", JSON.stringify(of(moved, "work-damage")) === JSON.stringify([already, mine]), JSON.stringify(moved));
  const none = elementLinksOf(flow, [{ item: "Repair bill $2,140", element: "", from }]);
  check("3b. a move to none takes the file off and puts it nowhere", JSON.stringify(none) === JSON.stringify([{ ...from, documentIds: [others] }]), JSON.stringify(none));
  check("3b. a piece with no file moves no file", elementLinksOf(flow, [{ item: "Photos", element: "work-damage", from, linkTo: to }]).length === 0);
  check("3b. a move back to the same item changes no file", JSON.stringify(of(elementLinksOf(flow, [{ item: "Repair bill $2,140", element: "charged-more", from, linkTo: from }]), "charged-more")) === JSON.stringify([mine, others]));
}

// 4. Each part of the amount claimed under an item.
{
  const links = new Map<string, string | null>([["Bill for $900", "charged-more"], ["Engine quote for $5,000", "work-damage"]]);
  const parts = [
    { amount: 500, figure: "$500.00", words: "charged over the estimate", note: "$900 charged less the $400 estimate" },
    { amount: 5000, figure: "$5,000.00", words: "the engine" },
    { amount: 120, figure: "$120.00", words: "the tow" },
  ];
  const under = partsUnderOf(parts, links, targets);
  check("4. a part goes under the item its evidence is linked to, by its own figure (\"$5,000\")", under[1]?.elementId === "work-damage", JSON.stringify(under));
  check("4. or by the first figure in its brackets that is linked (\"$900 charged less the $400 estimate\" -> the charged item)", under[0]?.elementId === "charged-more", JSON.stringify(under));
  check("4. else under the kind's amount item", under[2]?.elementId === "amount-claimed", JSON.stringify(under));
}

// 5. Every Small Claims kind has an item for the amount claimed, or is on the shrink-only list.
{
  const listFile = path.join(__dirname, "evidenceLinksNoAmountItem.json");
  const listed = new Set<string>((JSON.parse(fs.readFileSync(listFile, "utf8")) as { kinds: string[] }).kinds);
  // A defence kind is the person sued answering a claim: they claim no amount of their own, so no amount line needs a part
  // (the owner's decision on #946, 26 Dec 2026). The one exception is a defence kind that is the person's own claim back,
  // which keeps the rule ("Wanting to claim back", in batch 2). A new defence kind that is an own claim joins this set.
  const OWN_CLAIM_DEFENCE_KINDS = new Set(["sc-defence-want-to-claim-back"]);
  // A kind the Small Claims Court does not hear is skipped too (owner, 26 Dec 2026, batch 4): its note sends the person to
  // the body that does, so no amount is claimed in Small Claims. Each is held below to still exist and to name that body in
  // its own procedural notes, so a kind that stops saying so comes back under the rule. The tenant-against-former-landlord
  // and rooming house kinds are NOT here: their own notes give a case the Small Claims Court does hear (a home the
  // Residential Tenancies Act exempts, s. 5), so they stay on the shrink-only list until batch 6 gives them a part (owner,
  // 26 Dec 2026; second-agent check of batch 4). A kind whose notes give no Small Claims route is here.
  const NOT_HEARD_HERE: Record<string, RegExp> = {
    "sc-claim-government-benefits-dispute": /neither sends them to the Small Claims Court/,
    "sc-claim-parking-traffic-or-bylaw-charge": /Not the Small Claims Court\./,
    // Owner, 26 Dec 2026 (batch 5): its notes name the Board's exclusive jurisdiction and give no Small Claims route.
    "sc-claim-mobile-home-park": /Landlord and Tenant Board "has exclusive jurisdiction/,
  };
  const notHeardHere = (id: string): boolean => {
    const body = NOT_HEARD_HERE[id];
    const type = CLAIM_TYPES.find((t) => t.id === id);
    return Boolean(body && type && (type.proceduralNotes ?? []).some((note) => body.test(note.note)));
  };
  const smallClaims = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims" && (!type.id.startsWith("sc-defence-") || OWN_CLAIM_DEFENCE_KINDS.has(type.id)) && !notHeardHere(type.id));
  const withoutItem = smallClaims.filter((type) => !amountTargetOf(type.plaintiffElements.map((element) => ({ elementId: element.id, name: element.name, categories: [], ...(element.amountPart ? { amountPart: true } : {}) }))));
  const unlisted = withoutItem.filter((type) => !listed.has(type.id)).map((type) => type.id);
  const stale = [...listed].filter((id) => !withoutItem.some((type) => type.id === id));
  check("5. every Small Claims kind has an item for the amount claimed, or is on the shrink-only list", unlisted.length === 0, unlisted.join(", "));
  check("5. a listed kind that gained one, or no longer exists, is taken off the list", stale.length === 0, stale.join(", "));
  console.log(`      (${withoutItem.length} of ${smallClaims.length} Small Claims kinds that claim an amount have no part for it: found, not fixed; drafted in batches for the owner's approval)`);
  check("5. an own-claim defence kind is still held to the rule", OWN_CLAIM_DEFENCE_KINDS.size > 0 && [...OWN_CLAIM_DEFENCE_KINDS].every((id) => smallClaims.some((type) => type.id === id)));
  const notHeardStale = Object.keys(NOT_HEARD_HERE).filter((id) => !notHeardHere(id));
  check("5. a kind skipped as not heard in Small Claims still exists and names the body that hears it", notHeardStale.length === 0, notHeardStale.join(", "));
  check("5. a Small Claims kind not on the not-heard list is not skipped", !notHeardHere("sc-claim-unpaid-debt-services") && CLAIM_TYPES.some((type) => type.id === "sc-claim-unpaid-debt-services"));
  // The flag counts as the amount part, as an id beginning "amount" does (claimTypes.ts PlaintiffElement.amountPart).
  // A kind sorted into separate grounds (claimGrounds.ts) keeps its amount part among the items needed whichever ground is
  // used, never as one of the grounds: a ground flagged as the amount part would put the amounts of a person using the other
  // ground under a ground they do not use (second-agent check of batch 2, 26 Dec 2026: the gig kind's "work-done-unpaid-gig").
  // Nor drawn inside one ground (partOf): the screen shows it under that ground's own test, so the same fault (second-agent
  // check of batch 3, 26 Dec 2026: the timeshare kind's "refund-tsv" sits inside "cancelled-in-time-tsv"). Held for both
  // kinds of amount part: one flagged, and one whose id begins "amount".
  const groundsAsAmount = CLAIM_TYPES.flatMap((type) => type.plaintiffElements.filter((element) => (element.amountPart || /^amount/.test(element.id)) && ((CLAIM_GROUNDS[type.id]?.grounds ?? []).includes(element.id) || Object.prototype.hasOwnProperty.call(CLAIM_GROUNDS[type.id]?.partOf ?? {}, element.id))).map((element) => `${type.id}: ${element.id}`));
  check("5. a kind's amount part is never one of its separate grounds, nor drawn inside one (partOf)", groundsAsAmount.length === 0, groundsAsAmount.join(", "));
  check("5. a part flagged amountPart is the kind's amount part", amountTargetOf([{ elementId: "loss-x", name: "The loss", categories: [], amountPart: true }, { elementId: "other", name: "Other", categories: [] }])?.elementId === "loss-x");
}

// 6. The vehicle-repair kind's careless-work item.
{
  const kind = CLAIM_TYPES.find((type) => type.id === "sc-claim-vehicle-repair-dispute");
  const ids = kind?.plaintiffElements.map((element) => element.id) ?? [];
  const quality = kind?.plaintiffElements.find((element) => element.id === "repair-work-quality");
  const words = JSON.stringify(quality?.evidenceCategories ?? []).toLowerCase();
  check("6. the vehicle-repair kind has the careless-work item before its amount item", ids.includes("repair-work-quality") && ids.indexOf("repair-work-quality") < ids.findIndex((id) => /^amount/.test(id)), ids.join(", "));
  check("6. with the four kinds of evidence the owner named: a diagnosis or report, the repair invoice, photos, the original work order", ["diagnosis", "invoice", "photo", "work order"].every((word) => words.includes(word)), words.slice(0, 300));
}

// 7. The one damages text and its one variant (owner, 26 and 27 Dec 2026; amount parts batch 7).
{
  const quote66 = "You have to prove the amount owing.";
  const fullHas = DAMAGES_PART_EXPLANATION.includes(quote66);
  const shortHas = DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66.includes(quote66);
  // Nothing added or reworded: the short text is the full text with one stretch removed, and that stretch is guide line 66's sentence.
  const at = DAMAGES_PART_EXPLANATION.indexOf(" It also says:");
  const removed = DAMAGES_PART_EXPLANATION.length - DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66.length;
  const oneStretch = at > 0 && DAMAGES_PART_EXPLANATION.slice(0, at) + DAMAGES_PART_EXPLANATION.slice(at + removed) === DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66 && DAMAGES_PART_EXPLANATION.slice(at, at + removed).includes(quote66);
  check("7. the damages text without guide line 66 is the full text minus that one sentence, nothing else changed", fullHas && !shortHas && oneStretch);
  // Every part named with the damages name uses one of the two texts, word for word (one copy: no part writes its own).
  const own = CLAIM_TYPES.flatMap((type) => type.plaintiffElements.filter((element) => element.name === DAMAGES_PART_NAME && element.plainExplanation !== DAMAGES_PART_EXPLANATION && element.plainExplanation !== DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66).map((element) => `${type.id}: ${element.id}`));
  const users = CLAIM_TYPES.filter((type) => type.plaintiffElements.some((element) => element.name === DAMAGES_PART_NAME)).length;
  check(`7. every part named "${DAMAGES_PART_NAME}" uses the one damages text or its one variant (${users} kinds)`, users > 0 && own.length === 0, own.join(", "));
}

// 8a. Linked evidence never presses "I have this" for the person (the owner's live test of L-1, 27 Dec 2026, item 7: "don't
// pre-select 'I have this'"): on every saved reading, confirmed, with nothing pressed and nothing uploaded, no checklist line
// is recorded, while the evidence the story names is still listed with its line (so this is not passed by having none).
{
  let linesWithEvidence = 0;
  const recorded: string[] = [];
  for (const story of savedStories()) {
    for (const reading of story.readings) {
      const built = buildSavedCase(story, reading, { confirm: true });
      for (const line of scResults(built.shown).elements) {
        if (line.covered?.length) linesWithEvidence += 1;
        if (line.recorded !== null && !line.documentIds.length) recorded.push(`${story.id}: ${line.elementId} = ${line.recorded}`);
      }
    }
  }
  check("8a. with nothing pressed or uploaded, no checklist line says \"I have this\", the linked evidence still listed with it", linesWithEvidence > 0 && recorded.length === 0, `${linesWithEvidence} lines with evidence; recorded: ${recorded.join(", ")}`);
}

// 8. What the story says the paper is (the owner's live test of L-1, 27 Dec 2026, item 6: "the November 10 letter is proof of
// the demand for the refund, not proof of the agreement. Each document's purpose comes from what the story says it is."): the
// deposit kind's own checklist, L-1's story and its confirmed evidence as the real reading gave it.
{
  const kind = CLAIM_TYPES.find((type) => type.id === "sc-claim-contractor-took-deposit-and-left");
  const real: EvidenceTarget[] = (kind?.plaintiffElements ?? []).map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
  const l1 = "On September 3, 2026, I hired TEST Mike Doyle of TEST Brightline Renovations to redo my bathroom for $11,000. We signed a written quote. On September 5, 2026, I paid him a $4,500 deposit by e-transfer. He promised to start on October 1, 2026. He never showed up. On November 10, 2026, I emailed him a letter asking for my $4,500 back within 14 days.";
  const LETTER = "November 10, 2026 emailed letter requesting the deposit back within 14 days";
  const links = evidenceLinksOf(["Signed written quote", "E-transfer record for the $4,500 deposit", LETTER], real, l1, [4500]);
  check("8. L-1: the letter asking for the deposit back proves the refund was asked for, not the agreement", links.get(LETTER) === "refund-not-made-dtl", JSON.stringify([...links]));
  check("8. L-1: the signed quote and the e-transfer record still prove the agreement and the deposit", links.get("Signed written quote") === "agreement-and-deposit-dtl" && links.get("E-transfer record for the $4,500 deposit") === "agreement-and-deposit-dtl", JSON.stringify([...links]));
  // The story's sentence for the item's day counts: an item that names nothing but its day is read by what the story says it is.
  const byDay = evidenceLinksOf(["Email of November 10, 2026"], real, "We signed a written quote. On November 10, 2026, I emailed him asking for my deposit back.", []);
  const noDay = evidenceLinksOf(["Email of November 10, 2026"], real, "We signed a written quote.", []);
  check("8. an item read by its day: the story's sentence for that day says what it is (\"Email of November 10, 2026\" -> the refund)", byDay.get("Email of November 10, 2026") === "refund-not-made-dtl" && noDay.get("Email of November 10, 2026") === null, JSON.stringify([...byDay, ...noDay]));
}

// 9. The start day in writing, and the letter that cancels (the owner's live test of L-1, 27 Dec 2026, items 5 and 6: "ASK: 'Was
// the October 1 start date written in the quote?'"; "ASK whether her November 10 letter said she was cancelling the agreement;
// the proof for cancelling is that letter (if yes), not the texts"). L-1's saved real reading through the site's own pieces.
{
  const l1Story = savedStories().find((story) => story.id === "L-1");
  check("9. L-1 is saved", Boolean(l1Story));
  if (l1Story) {
    const asked = (buildSavedCase(l1Story, l1Story.readings[0], { confirm: false }).pageOneAsked ?? []) as { field: string; words?: string }[];
    const start = asked.find((item) => item.field === START_IN_WRITING_QUESTION);
    const letter = asked.find((item) => item.field === LETTER_CANCELLED_QUESTION);
    check("9. page 1 asks whether the start day was written in the quote, in the story's own words", start?.words === "Was the October 1, 2026 start date written in the quote?", JSON.stringify(start));
    check("9. page 1 asks whether the November 10 letter cancelled the agreement, in the story's own words", letter?.words === "Did your November 10, 2026 letter say you were cancelling the agreement?", JSON.stringify(letter));
    const file = caseFileOfMaster(buildSavedCase(l1Story, l1Story.readings[0], { confirm: true }).master as never, "small-claims");
    const coveredBy = (answer: string | null) => {
      const answered = answer ? { ...file, answers: { ...(file.answers ?? {}), [LETTER_CANCELLED_QUESTION]: answer } } : file;
      return Object.fromEntries(((scResults(answered) as { elements?: { elementId: string; covered?: string[] }[] } | null)?.elements ?? []).map((line) => [line.elementId, line.covered ?? []]));
    };
    const before = coveredBy(null);
    check("9. not answered: nothing the story gives is the proof of a cancellation it never makes (not the October texts)", (before["work-not-started-cancelled-dtl"] ?? []).length === 0, JSON.stringify(before));
    check("9. \"No\": still nothing under the cancellation", (coveredBy("No")["work-not-started-cancelled-dtl"] ?? []).length === 0);
    const yes = coveredBy("Yes");
    check("9. \"Yes\": the letter is the proof of the cancellation, and never of the agreement", (yes["work-not-started-cancelled-dtl"] ?? []).some((item) => /November 10, 2026 emailed letter/.test(item)) && !(yes["agreement-and-deposit-dtl"] ?? []).some((item) => /letter/i.test(item)), JSON.stringify(yes));

    // 9b. R88/R71, the full regression run of 30 Dec 2026 (reg4-L1): the reading's evidence lines carried no year ("November
    // 10 emailed letter requesting the deposit back within 14 days"), page 1 never asked, and both cancellation items showed
    // with no answer. The letter is read from the person's own story sentence too, so the question no longer rides on the
    // AI's wording of the evidence.
    // reg4-L1's lines word for word, each kept with the fixture's own quote for it.
    const YEARLESS = ["Signed written quote", "E-transfer record for the $4,500 deposit", "Texts sent October 2, October 8 and October 15", "October 8 reply promising to start next week", "November 10 emailed letter requesting the deposit back within 14 days"];
    let at = 0;
    const reg4 = { ...l1Story.readings[0], stated: l1Story.readings[0].stated.map((fact: { fact: string; value: unknown }) => (fact.fact === "evidence" ? { ...fact, value: YEARLESS[at++] } : fact)) };
    const asked4 = (buildSavedCase(l1Story, reg4 as never, { confirm: false }).pageOneAsked ?? []) as { field: string; words?: string }[];
    check("9b. evidence with no year: page 1 still asks the letter question, with the story's own day", asked4.find((item) => item.field === LETTER_CANCELLED_QUESTION)?.words === "Did your November 10, 2026 letter say you were cancelling the agreement?", JSON.stringify(asked4.map((item) => item.field)));
    const file4 = caseFileOfMaster(buildSavedCase(l1Story, reg4 as never, { confirm: true }).master as never, "small-claims");
    const lines4 = (answer: string) => Object.fromEntries(((scResults({ ...file4, answers: { ...(file4.answers ?? {}), [LETTER_CANCELLED_QUESTION]: answer } }) as { elements?: { elementId: string; covered?: string[] }[] } | null)?.elements ?? []).map((line) => [line.elementId, line.covered ?? []]));
    check("9b. evidence with no year, \"No\": the cancelled and refund-after-cancellation items are hidden", !("work-not-started-cancelled-dtl" in lines4("No")) && !("refund-not-made-dtl" in lines4("No")), JSON.stringify(Object.keys(lines4("No"))));
    check("9b. evidence with no year, \"Yes\": the yearless letter line is the cancellation's proof", (lines4("Yes")["work-not-started-cancelled-dtl"] ?? []).some((item) => /^November 10 emailed letter/.test(item)), JSON.stringify(lines4("Yes")));
  }
  // The story's letter must be the person's own and dated: the other side's letter, or one with no day, asks nothing.
  const storyOnly = (storyText: string) => ({ evidence: { state: "answered", confirmed: true, value: ["Signed written quote"] }, storyText, readEvents: [] }) as never;
  check("9b. the person's own dated letter in the story is asked about", asksLetterCancelled(storyOnly("On November 10, 2026, I emailed him a letter asking for my $4,500 back."), "sc-claim-contractor-took-deposit-and-left"));
  check("9b. the other side's letter in the story asks nothing", !asksLetterCancelled(storyOnly("On November 10, 2026, he emailed me a letter saying he was busy."), "sc-claim-contractor-took-deposit-and-left"));
  check("9b. a letter with no day asks nothing", !asksLetterCancelled(storyOnly("In November I emailed him a letter asking for my money back."), "sc-claim-contractor-took-deposit-and-left"));
  // The rule, apart from L-1: an item whose own words say cancel still proves the cancellation; the story saying cancel asks nothing.
  const kind = CLAIM_TYPES.find((type) => type.id === "sc-claim-contractor-took-deposit-and-left");
  const real: EvidenceTarget[] = (kind?.plaintiffElements ?? []).map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
  const own = evidenceLinksOf(["Email cancelling the agreement on November 10, 2026"], real, "I emailed him on November 10, 2026 cancelling the agreement.", []);
  check("9. evidence whose own words say cancel proves the cancellation", own.get("Email cancelling the agreement on November 10, 2026") === "work-not-started-cancelled-dtl", JSON.stringify([...own]));
  const said = { evidence: { state: "answered", confirmed: true, value: ["November 10, 2026 emailed letter cancelling the agreement"] }, storyText: "On November 10, 2026, I emailed him a letter cancelling the agreement.", readEvents: [] } as never;
  check("9. a story that says it cancelled is not asked", !asksLetterCancelled(said, "sc-claim-contractor-took-deposit-and-left"));
  const inQuote = { evidence: { state: "answered", confirmed: true, value: ["Signed written quote"] }, storyText: "We signed a written quote. The quote said work would start on October 1, 2026.", readEvents: [{ date: "2026-10-01", label: "Work to start", quote: "The quote said work would start on October 1, 2026.", act: "work-due" }] } as never;
  check("9. a start day whose own sentence names the quote is not asked", !asksStartInWriting(inQuote, "sc-claim-contractor-took-deposit-and-left"));
  check("9. a kind whose checklist does not quote s. 26 (1) (b) is not asked", !kindCarriesStartPoint("sc-claim-unpaid-loan") && kindCarriesStartPoint("sc-claim-contractor-took-deposit-and-left"));
}

// 9c. A demand is never the proof of the agreement (the owner's R96, 29 Dec 2026: "the Nov 10 letter is evidence of the demand
// for the refund, never of the agreement"). L-1 after "No" to the letter question: the letter took "An agreement was made and a
// deposit was paid" through "deposit".
{
  const l1Story = savedStories().find((story) => story.id === "L-1");
  if (l1Story) {
    const file = caseFileOfMaster(buildSavedCase(l1Story, l1Story.readings[0], { confirm: true }).master as never, "small-claims");
    for (const answer of [null, "No", "Yes", "I'm not sure"]) {
      const answered = answer ? { ...file, answers: { ...(file.answers ?? {}), [LETTER_CANCELLED_QUESTION]: answer } } : file;
      const lines = ((scResults(answered) as { elements?: { elementId: string; covered?: string[] }[] } | null)?.elements ?? []);
      const agreement = lines.find((line) => line.elementId === "agreement-and-deposit-dtl")?.covered ?? [];
      check(`9c. L-1, ${answer ?? "not answered"}: the November 10 letter is never under the agreement`, !agreement.some((item) => /letter/i.test(item)), JSON.stringify(agreement));
      check(`9c. L-1, ${answer ?? "not answered"}: the quote and the deposit record stay under the agreement`, agreement.includes("Signed written quote") && agreement.some((item) => /E-transfer/.test(item)), JSON.stringify(agreement));
    }
  }
  // Every kind: a demand letter never links to an item about the agreement; the same paper without the demand still may.
  const wrong: string[] = [];
  for (const type of CLAIM_TYPES) {
    const targets: EvidenceTarget[] = type.plaintiffElements.map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
    for (const target of targets.filter((each) => /\bagree(?:ment|d)\b/i.test(each.name) && !/\bcancel/i.test(each.name))) {
      const demand = `Letter requesting the money back under the ${target.name.toLowerCase()}`;
      if (evidenceLinksOf([demand], targets, "", []).get(demand) === target.elementId) wrong.push(`${type.id}: ${target.elementId}`);
    }
  }
  check("9c. no kind links a demand letter to its agreement item", wrong.length === 0, wrong.slice(0, 5).join("; "));
  const kind = CLAIM_TYPES.find((type) => type.id === "sc-claim-contractor-took-deposit-and-left");
  const real: EvidenceTarget[] = (kind?.plaintiffElements ?? []).map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
  check("9c. control: the agreement paper itself still links to the agreement", evidenceLinksOf(["Signed agreement and deposit receipt"], real, "", []).get("Signed agreement and deposit receipt") === "agreement-and-deposit-dtl");
}

// 10. Checklist items follow the person's answers and facts (the owner's Chrome test of 28 Dec 2026, item B).
{
  // L-1: "No" to the letter question rules out every item that says cancel, on the checklist and everything that reads it.
  const l1Story = savedStories().find((story) => story.id === "L-1");
  if (l1Story) {
    const file = caseFileOfMaster(buildSavedCase(l1Story, l1Story.readings[0], { confirm: true }).master as never, "small-claims");
    const ids = (answer: string | null) => ((scResults(answer ? { ...file, answers: { ...(file.answers ?? {}), [LETTER_CANCELLED_QUESTION]: answer } } : file) as { elements?: { elementId: string }[] } | null)?.elements ?? []).map((line) => line.elementId);
    const CANCEL_ITEMS = ["work-not-started-cancelled-dtl", "refund-not-made-dtl"];
    check("10. L-1 \"No\": the cancelled and refund-after-cancellation items are hidden", CANCEL_ITEMS.every((id) => !ids("No").includes(id)), JSON.stringify(ids("No")));
    check("10. L-1 not answered, \"Yes\" or \"I'm not sure\": they still show (only a No rules them out)", [null, "Yes"].every((answer) => CANCEL_ITEMS.every((id) => ids(answer).includes(id))), JSON.stringify(ids(null)));
    check("10. L-1 \"No\": the items that do not say cancel still show", ids("No").includes("agreement-and-deposit-dtl"), JSON.stringify(ids("No")));
  }
  // A story that says it cancelled is never ruled out by a stray No.
  const said = { answers: { [LETTER_CANCELLED_QUESTION]: "No" }, storyText: "On November 10, 2026, I emailed him a letter cancelling the agreement." } as never;
  check("10. a story that says cancel: a No rules nothing out", !ruledOutByAnswers(said, "sc-claim-contractor-took-deposit-and-left", "element", "work-not-started-cancelled-dtl"));
  // Every conditional item ("If ..."), in every kind, takes no evidence by matching, even evidence named as its own example.
  const wrong: string[] = [];
  for (const type of CLAIM_TYPES) {
    const targets: EvidenceTarget[] = type.plaintiffElements.map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
    for (const target of targets.filter((each) => /^\s*If\s/.test(each.name))) {
      const items = target.categories.flatMap((category) => category.examples ?? []);
      const links = evidenceLinksOf(items, targets, "", []);
      for (const item of items) if (links.get(item) === target.elementId) wrong.push(`${type.id}|${target.elementId}: "${item}"`);
      const moved = evidenceLinksOf(items.slice(0, 1), targets, "", [], { [evidenceItemKey(items[0] ?? "")]: { element: target.elementId } } as never);
      if (items.length && moved.get(items[0]) !== target.elementId) wrong.push(`${type.id}|${target.elementId}: the person's own move was not kept`);
    }
  }
  check("10. an item that applies only if something happened takes evidence only by the person's own move (every kind)", wrong.length === 0, wrong.slice(0, 5).join("; "));
  // M-1's own demand letter is never the proof that the mover held belongings back.
  const mover = CLAIM_TYPES.find((type) => type.plaintiffElements.some((element) => element.id === "goods-held-for-more-money-mcd"));
  const moverTargets: EvidenceTarget[] = (mover?.plaintiffElements ?? []).map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
  const demand = "November 2 demand letter sent by registered mail requesting $1,959.99 within 15 days";
  check("10. M-1: the demand letter is not listed under \"If the mover held belongings back\"", evidenceLinksOf([demand], moverTargets, "", [1959.99]).get(demand) !== "goods-held-for-more-money-mcd");
  // 12. (site owner, 1 Jan 2027, item B5; reg7 R79, R96) A demand links only to an item about the money asked for back, else to
  // none: never the amount claimed, the mover's care, or any other item, whatever its figure or words share.
  check("12. M-1: the demand letter sent by registered mail links to no item (the mover's kind has none for a demand)", evidenceLinksOf([demand], moverTargets, "", [1959.99]).get(demand) === null, String(evidenceLinksOf([demand], moverTargets, "", [1959.99]).get(demand)));
  const ASKED_BACK = /\b(?:refund(?:s|ed|ing)?|repa(?:y|id|yment)|returned|demand(?:s|ed)?|request(?:s|ed)?|asked for)\b/i;
  const astray: string[] = [];
  for (const type of CLAIM_TYPES) {
    const targets: EvidenceTarget[] = type.plaintiffElements.map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) }));
    for (const letter of ["November 10, 2026 emailed letter requesting the $4,500 back within 14 days", "Demand letter sent by registered mail asking for $1,959.99"]) {
      const to = evidenceLinksOf([letter], targets, "", [4500, 1959.99]).get(letter);
      const target = targets.find((each) => each.elementId === to);
      if (to && !(target && ASKED_BACK.test(target.name))) astray.push(`${type.id}: "${letter.slice(0, 30)}..." -> ${to}`);
    }
  }
  check("12. every kind: a demand letter links to an item about the money asked for back, or to none (never the amount claimed)", astray.length === 0, astray.slice(0, 5).join("; "));
}

// 13. (site owner, 1 Jan 2027, item B6; reg7 R71, R88) "No" to the letter question hides everything it rules out, everywhere:
// the checklist's notes, the case page's overview (points and evidence), the story-fit list, the element map and the evidence
// record behind "Still to do", the drafts and the Case file. On L-1, with an item pressed "I have this" before the "No".
{
  const l1Story = savedStories().find((story) => story.id === "L-1");
  if (l1Story) {
    const base = caseFileOfMaster(buildSavedCase(l1Story, l1Story.readings[0], { confirm: true }).master as never, "small-claims");
    const KIND = "sc-claim-contractor-took-deposit-and-left";
    const type = CLAIM_TYPES.find((each) => each.id === KIND)!;
    const cancelItems = type.plaintiffElements.filter((element) => /\bcancel/i.test(element.name));
    const pressed = Object.fromEntries(cancelItems.map((element) => [element.id, { elementName: element.name, state: "provided", documentIds: [] }]));
    const withAnswer = (answer: string | null) => ({ ...base, elementStates: { ...(base.elementStates ?? {}), ...pressed }, answers: { ...(base.answers ?? {}), ...(answer ? { [LETTER_CANCELLED_QUESTION]: answer } : {}) } }) as typeof base;
    const no = withAnswer("No");
    const yes = withAnswer("Yes");
    const says = (text: string) => /\bcancel(?:l?ed|l?ing|s|lation)?\b/i.test(text);
    const overview = (file: typeof base) => overviewContentOf(type, file);
    check("13. L-1 has checklist items that say cancel (the case the rule is for)", cancelItems.length > 0);
    check("13. \"No\": the case page's overview names no cancel point", !overview(no).courtPoints.some((point) => says(point.text)), JSON.stringify(overview(no).courtPoints.map((point) => point.text.slice(0, 60))));
    check("13. \"Yes\" (negative control): the overview keeps them", overview(yes).courtPoints.some((point) => says(point.text)));
    const notes = (file: typeof base) => ((scResults(file) as { notes?: { text: string }[] } | null)?.notes ?? []).map((note) => note.text);
    check("13. \"No\": no procedural note that says cancel is drawn", !notes(no).some(says), JSON.stringify(notes(no).filter(says).map((text) => text.slice(0, 60))));
    check("13. ruledOutByAnswers covers a note by its text", type.proceduralNotes.every((note, index) => ruledOutByAnswers(no, KIND, "note", index) === says(note.note)) && type.proceduralNotes.every((_, index) => !ruledOutByAnswers(yes, KIND, "note", index)));
    const record = (file: typeof base) => evidenceRecordOf(file, []).items.map((item) => item.name);
    check("13. \"No\": an item pressed before the \"No\" is in no evidence record (Still to do, drafts, Case file)", !record(no).some(says) && record(yes).some(says), JSON.stringify(record(no)));
    const map = elementMapForKind({ ...no, elementStates: {} } as never) ?? {};
    check("13. \"No\": the element map adds no ruled-out item", !Object.values(map).some((entry) => says(String((entry as { elementName?: unknown }).elementName ?? ""))), JSON.stringify(Object.keys(map)));
    check("13. kindAsAnswered leaves the kind whole without a \"No\"", kindAsAnswered(type, yes) === type && kindAsAnswered(type, no).plaintiffElements.length === type.plaintiffElements.length - cancelItems.length);
  }
}

if (failed) { console.log(`\n${failed} check(s) failed.`); process.exit(1); }
console.log("\nAll evidence-link checks passed.");
