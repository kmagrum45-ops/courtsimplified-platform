/**
 * THE CONSUMER PROTECTION ACT s. 10 POINT SHOWS ONLY ON THE PERSON'S CONFIRMED "YES", AND THE QUESTION IS ASKED ONLY WHEN
 * THE CHECKED READING FOUND THE OTHER SIDE'S ESTIMATE (round "BIG TEST 1" of 19 Dec 2026, item 7; site owner, 20 Dec 2026;
 * places list docs/status/places/fix-cpa-s10-point-7.md; owner module src/lib/case-system/caseFile/estimateExceeded.ts).
 *
 * What it checks (no build, no browser, no model):
 *   1. the library: every Small Claims item whose words are s. 10 of the Consumer Protection Act, 2002 waits on the fact
 *      "estimateExceeded" (its showing condition, catalogueConditions.generated.ts), and no other item does;
 *   2. the reading's check: the other side's estimate or quote is kept from its quote; another business's estimate (T3's
 *      Ridgeback) and a fixed contract price are refused; a "No" is never kept;
 *   3. who is asked: the owner's fixture (the contractor quoted $5,000 and billed $6,200) with the checked reading is asked,
 *      in the owner's words; with no kept reading (T3, or no credit) it is not; the contractor's own side, a kind without
 *      the point and an answer already given are not; the consumer sued by a contractor is;
 *   4. what shows: with no answer, or "No", the s. 10 point is in no list of the results; on "Yes" it is; T3 never shows it;
 *   5. the story fit is never offered an s. 10 point (code decides, not the fit's numbers).
 *   6. the heading, by side (site owner, 29 Dec 2026, decision 4): the consumer suing sees it under "What you will need to
 *      show" (a checklist line with its buttons), never "What the other side may raise"; the consumer sued, as a point to raise.
 *   7. her own point everywhere (site owner, 1 Jan 2027, item B7): every line of "What you will need to show" is a place the
 *      Documents page can file evidence under (results.linkTargets), her s. 10 point among them; and the public library page
 *      lists the point of a kind the consumer brings with what the person bringing it shows, never "For the person responding",
 *      while a kind the supplier brings keeps it there, for every kind that carries the point.
 *
 * What failure it catches: the point shown on the AI's story fit or to every case of a kind (T3 saw it because of the
 * Ridgeback estimate), the question asked because of another business's estimate or a fixed price, or a new s. 10 item
 * added to the library without the condition.
 */
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { ESTIMATE_QUESTION, kindCarriesEstimatePoint, waitsOnEstimate } from "../../src/lib/case-system/caseFile/estimateExceeded";
import { CPA_ESTIMATE_POINT, kindAppliesTheAct } from "../../src/lib/case-system/intake/cpaEstimatePoint";
import { checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { conditionFor } from "../../src/lib/case-system/applicability/itemApplies";
import { scResults } from "../../src/lib/case-system/results/scResults";
import { storyFitList } from "../../src/lib/case-system/results/storyFit";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { renderToStaticMarkup } from "react-dom/server";
import ClaimTypePage from "../../app/claims/[id]/page";
import { consumerSideOf } from "../../src/lib/case-system/caseFile/estimateExceeded";
import { evidenceLinksOf } from "../../src/lib/case-system/results/evidenceCovers";
import { evidenceItemKey } from "../../src/lib/case-system/evidence/evidenceItemLinks";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? ` -- ${detail}` : ""}`);
}

// 1. The library. s. 10 of the Consumer Protection Act about an estimate: all three in the item's words (s. 10 alone is also
// the Parental Responsibility Act's; the 10 per cent words alone are also s. 58 (2), the repair shops' rule, not item 7).
const saysS10 = (text: string) => /Consumer Protection Act/.test(text) && /\bs\. ?10 ?\(\d\)/.test(text) && /\bestimate/.test(text);
const mismatched: string[] = [];
let s10Count = 0;
for (const kind of CLAIM_TYPES.filter((type) => type.courtArea === "small-claims")) {
  const items: { list: "element" | "consideration" | "note"; id: string | number; text: string }[] = [
    ...kind.plaintiffElements.map((element) => ({ list: "element" as const, id: element.id, text: `${element.name} ${element.plainExplanation}` })),
    ...kind.defendantConsiderations.map((item) => ({ list: "consideration" as const, id: item.id, text: `${item.name} ${item.plainExplanation} ${item.whenThisComesUp}` })),
    ...kind.proceduralNotes.map((note, index) => ({ list: "note" as const, id: index, text: note.note })),
  ];
  for (const item of items) {
    const s10 = saysS10(item.text) && item.list !== "element";
    if (s10) s10Count++;
    if (s10 !== waitsOnEstimate(conditionFor(kind.id, item.list, item.id))) mismatched.push(`${kind.id}|${item.list}|${item.id}`);
  }
}
check(`1. every s. 10 item waits on the estimate fact, and no other item does (${s10Count} items)`, s10Count > 0 && mismatched.length === 0, mismatched.join(", "));

// 2. The reading's check on its quote.
const T3 = "In March 2026 I hired a company called Brightline Renovations to finish my basement in Ottawa. We signed a contract on March 3 for $32,000 including HST. I paid a $10,000 deposit that day and $12,000 more on April 14 when they said the drywall was done. They were supposed to be finished by May 29. Around May 19 they stopped showing up. I sent a demand letter by registered mail on July 2 and it was delivered on July 6, but he never answered. Another contractor, Ridgeback Contracting, inspected on July 22 and estimated $19,700 to finish and fix everything. I want back what it costs me beyond the $10,000 I didn't pay, which is $9,700, plus interest and my court costs.";
const QUOTED = "I hired a contractor to build a deck in May 2026. The contractor quoted me $5,000 for the deck. When it was done he billed me $6,200 and said I had to pay it.";
const kept = (story: string, quote: string, value = "Yes") => checkedStated([{ fact: "estimateFromOtherSide", value, quote }], story).kept.length === 1;
check("2. the other side's quote is kept from its own words", kept(QUOTED, "The contractor quoted me $5,000 for the deck."));
check("2. another business's estimate is refused (T3: Ridgeback)", !kept(T3, "Another contractor, Ridgeback Contracting, inspected on July 22 and estimated $19,700 to finish and fix everything."));
check("2. a fixed contract price is refused", !kept(T3, "We signed a contract on March 3 for $32,000 including HST."));
check("2. a \"No\" is never kept (nothing kept hides nothing: the question is simply not asked)", !kept(QUOTED, "The contractor quoted me $5,000 for the deck.", "No"));

// 3 and 4. Cases: a kind, a side, a story, the checked reading, and the person's answers.
const ID = "cpa-s10";
const SITUATION = {
  bringing: { where: "starting", court: "small-claims" },
  responding: { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10" },
} as const;
function caseOf(kind: string, side: keyof typeof SITUATION, story: string, reading: { quote: string } | null, answers: Record<string, string> = {}): CaseFile {
  const file = caseFileOf({
    version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
    sections: { situation: { record: { ...SITUATION[side], courtFrom: "choice" } }, story: { text: story }, builder: { initialAnswers: { "sc-orient-dispute-category": kind, ...answers } } },
  } as unknown as Checkpoint);
  const checked = reading ? checkedStated([{ fact: "estimateFromOtherSide", value: "Yes", quote: reading.quote }], story).kept : [];
  return { ...file, readStated: Object.fromEntries(checked.map((entry) => [entry.fact, { value: entry.value, quote: entry.quote }])) };
}
const asked = (file: CaseFile) => missingFacts(file, "questions").find((item) => item.field === ESTIMATE_QUESTION);
const CPW = "sc-claim-contractor-poor-or-incomplete-work";
const READ = { quote: "The contractor quoted me $5,000 for the deck." };
const BANK_TEXT = QUESTION_BANK.find((question) => question.id === ESTIMATE_QUESTION)?.text;

check("3. the question is the owner's, word for word (the other side's name put in its place on page 1)", BANK_TEXT === "Did the other side give you an estimate of the price before doing the work, and then charge you more than that estimate?", BANK_TEXT);
check("3. the contractor quoted $5,000 and billed $6,200, the reading kept: asked once", Boolean(asked(caseOf(CPW, "bringing", QUOTED, READ))));
check("3. no reading kept (no credit, or nothing in the story): not asked", !asked(caseOf(CPW, "bringing", QUOTED, null)));
check("3. T3: the reading's Ridgeback quote is refused, so never asked", !asked(caseOf(CPW, "bringing", T3, { quote: "Another contractor, Ridgeback Contracting, inspected on July 22 and estimated $19,700 to finish and fix everything." })));
check("3. the contractor's own side is not asked (the person sued in a claim about their work)", !asked(caseOf(CPW, "responding", QUOTED, READ)));
check("3. a kind without the point is not asked", !asked(caseOf("sc-claim-unpaid-loan", "bringing", QUOTED, READ)));
check("3. the consumer sued by a contractor is asked", Boolean(asked(caseOf("sc-defence-sued-by-a-contractor", "responding", QUOTED, READ))));
check("3. an answer given is never asked again", !asked(caseOf(CPW, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "No" })));

const s10Lines = (file: CaseFile) => { const results = scResults(file); return [...results.elements, ...results.considerations, ...results.raise, ...results.notes, ...results.leading].filter((line) => /estimate-exceeded|extra-work-web|estimate-ten-per-cent-rule|home-services-not-performed\|note\|1/.test(line.key)).map((line) => line.key); };
check("4. no answer: the s. 10 point shows nowhere", s10Lines(caseOf(CPW, "bringing", QUOTED, READ)).length === 0, s10Lines(caseOf(CPW, "bringing", QUOTED, READ)).join());
check("4. \"No\": the s. 10 point shows nowhere", s10Lines(caseOf(CPW, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "No" })).length === 0);
check("4. T3: never shown", s10Lines(caseOf(CPW, "bringing", T3, null)).length === 0);
const yes = s10Lines(caseOf(CPW, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }));
check("4. \"Yes\": the s. 10 point shows (the other side's points)", yes.some((key) => key.endsWith("estimate-exceeded-cpw")), yes.join() || "none");
const noteKind = "sc-claim-home-services-not-performed";
check("4. the home-services note: hidden with no answer, shown on \"Yes\"", s10Lines(caseOf(noteKind, "bringing", QUOTED, READ)).length === 0 && s10Lines(caseOf(noteKind, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" })).length > 0);
const suedYes = s10Lines(caseOf("sc-defence-sued-by-a-contractor", "responding", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }));
check("4. the consumer sued by a contractor: hidden with no answer, a point to raise on \"Yes\"", s10Lines(caseOf("sc-defence-sued-by-a-contractor", "responding", QUOTED, READ)).length === 0 && suedYes.length > 0, suedYes.join() || "none");

// 4b. ANY consumer kind (the owner's Chrome test of M-1, 28 Dec 2026, item A): every Small Claims kind whose own text applies
// the Act carries the point; every kind whose text says the Act does not apply carries none. M-1, a moving company that
// charged $2,490 on a $1,850 written estimate, is asked, and shown the point on "Yes".
{
  const sc = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
  const applying = sc.filter(kindAppliesTheAct);
  const missing = applying.filter((kind) => !kindCarriesEstimatePoint(kind.id)).map((kind) => kind.id);
  check(`4b. every kind that applies the Act carries the s. 10 point (${applying.length} kinds)`, applying.length > 6 && missing.length === 0, missing.join(", "));
  const outside = sc.filter((kind) => /Consumer Protection Act/.test(JSON.stringify(kind)) && !kindAppliesTheAct(kind));
  const given = outside.filter((kind) => kind.defendantConsiderations.some((item) => item.id === CPA_ESTIMATE_POINT.id)).map((kind) => kind.id);
  check(`4b. no kind whose own text says the Act does not apply is given it (${outside.length} kinds, among them business to business)`, outside.some((kind) => kind.id === "sc-claim-business-to-business-invoice") && given.length === 0, given.join(", "));
  const once = sc.filter((kind) => kind.defendantConsiderations.filter((item) => saysS10(`${item.name} ${item.plainExplanation}`)).length > 1).map((kind) => kind.id);
  check("4b. no kind carries the point twice (a kind with its own keeps its own)", once.length === 0, once.join(", "));
  const MOVER = "sc-claim-moving-company-damage-or-loss";
  const M1 = "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me. The move was on September 12, 2026. That day they charged me $2,490.00, which is $640.00 more than the estimate.";
  const M1_READ = { quote: "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me." };
  check("4b. M-1, the moving company: the reading kept the estimate, so the question is asked", Boolean(asked(caseOf(MOVER, "bringing", M1, M1_READ))));
  const moverYes = s10Lines(caseOf(MOVER, "bringing", M1, M1_READ, { [ESTIMATE_QUESTION]: "Yes" }));
  check("4b. M-1: hidden with no answer and on \"No\", shown on \"Yes\"", s10Lines(caseOf(MOVER, "bringing", M1, M1_READ)).length === 0 && s10Lines(caseOf(MOVER, "bringing", M1, M1_READ, { [ESTIMATE_QUESTION]: "No" })).length === 0 && moverYes.some((key) => key.endsWith(CPA_ESTIMATE_POINT.id)), moverYes.join() || "none");
  check("4b. the music teacher owed lesson fees (the supplier brings it) is not asked; the family sued is", !asked(caseOf("sc-claim-unpaid-lesson-or-childcare-fees", "bringing", M1, M1_READ)) && Boolean(asked(caseOf("sc-claim-unpaid-lesson-or-childcare-fees", "responding", M1, M1_READ))));
}

// 5. The story fit.
const fitItems = storyFitList(caseOf(CPW, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }))?.items ?? [];
check("5. the story fit is never offered an s. 10 point", fitItems.length > 0 && !fitItems.some((item) => /estimate-exceeded|extra-work-web|estimate-ten-per-cent-rule/.test(item.key)), `${fitItems.length} items`);

// 6. The heading, by side (site owner, 29 Dec 2026, decision 4; the owner's live Chrome test of 29 Dec, item 11): when the
// consumer is the one suing, the point is a line of "What you will need to show" (results.elements, with its buttons), never
// "What the other side may raise" (results.considerations); when the consumer is the one sued, a point they may raise
// (results.raise); for the supplier suing, it is the other side's point (results.considerations).
{
  const S10 = /estimate-exceeded|extra-work-web|estimate-ten-per-cent-rule/;
  const where = (file: CaseFile) => {
    const results = scResults(file);
    return { need: results.elements.filter((line) => S10.test(line.key)), otherSide: results.considerations.filter((line) => S10.test(line.key)), raise: results.raise.filter((line) => S10.test(line.key)) };
  };
  const MOVER = "sc-claim-moving-company-damage-or-loss";
  const M1 = "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me. The move was on September 12, 2026. That day they charged me $2,490.00, which is $640.00 more than the estimate.";
  const mover = where(caseOf(MOVER, "bringing", M1, { quote: "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me." }, { [ESTIMATE_QUESTION]: "Yes" }));
  check("6. M-1, the consumer suing: under \"What you will need to show\", not under \"What the other side may raise\"", mover.need.some((line) => line.key.endsWith(CPA_ESTIMATE_POINT.id)) && mover.otherSide.length === 0, `need ${mover.need.length}, other side ${mover.otherSide.length}`);
  check("6. its checklist line carries its own id, so its buttons and documents are recorded", mover.need.every((line) => line.elementId === `raise:${CPA_ESTIMATE_POINT.id}`), mover.need.map((line) => line.elementId).join());
  const deck = where(caseOf(CPW, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }));
  check("6. the contractor kind's own s. 10 item, the consumer suing: under \"What you will need to show\"", deck.need.some((line) => line.key.endsWith("estimate-exceeded-cpw")) && deck.otherSide.length === 0, `need ${deck.need.length}, other side ${deck.otherSide.length}`);
  const sued = where(caseOf("sc-defence-sued-by-a-contractor", "responding", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }));
  check("6. the consumer sued: a point they may raise, never under their own \"What you will need to show\"", sued.raise.length > 0 && sued.need.length === 0, `raise ${sued.raise.length}, need ${sued.need.length}`);
  // The supplier suing (the contractor owed the bill): the consumer is the other side, so it is the other side's point. The
  // fact is never asked of the supplier (factRegistry.ts), so it is given here directly to test the heading alone.
  const supplier = where(caseOf("sc-claim-homeowner-wont-pay-contractor", "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }));
  check("6. the supplier suing: the s. 10 point is never under their own \"What you will need to show\"", supplier.need.length === 0, supplier.need.map((line) => line.key).join());
  const none = where(caseOf(MOVER, "bringing", M1, { quote: "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me." }));
  check("6. no answer: not under any heading", none.need.length + none.otherSide.length + none.raise.length === 0);
}

// 7. Her own point everywhere (site owner, 1 Jan 2027, item B7). The Documents page files evidence only under
// results.linkTargets; a line of "What you will need to show" missing from them cannot hold her evidence.
{
  const MOVER = "sc-claim-moving-company-damage-or-loss";
  const M1 = "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me. The move was on September 12, 2026. That day they charged me $2,490.00, which is $640.00 more than the estimate.";
  const files = [
    caseOf(MOVER, "bringing", M1, { quote: "On August 20, 2026, the mover gave me a written estimate of $1,850.00 to move me." }, { [ESTIMATE_QUESTION]: "Yes" }),
    caseOf(CPW, "bringing", QUOTED, READ, { [ESTIMATE_QUESTION]: "Yes" }),
    caseOf(CPW, "bringing", QUOTED, READ),
  ];
  const unlinkable = files.flatMap((file) => { const results = scResults(file); const targets = new Set(results.linkTargets.map((target) => target.elementId)); return results.elements.filter((line) => !targets.has(line.elementId)).map((line) => line.key); });
  check("7. every line of \"What you will need to show\" is a place the Documents page can file evidence under", unlinkable.length === 0, unlinkable.join(", "));
  check("7. M-1's own s. 10 point is among them", scResults(files[0]).linkTargets.some((target) => target.elementId === `raise:${CPA_ESTIMATE_POINT.id}`));
  // Only the person's own move files evidence under it: code never picks it, so the kind's own items keep their evidence and the
  // amounts that follow it (T5: the $1,460 overcharge stays under "charged more than the estimate").
  const targets = [{ elementId: "charged-over", name: "The shop charged more than the estimate", categories: [] }, { elementId: `raise:${CPA_ESTIMATE_POINT.id}`, name: CPA_ESTIMATE_POINT.name, categories: [], byMoveOnly: true as const }];
  const invoice = "Invoice charging more than the estimate";
  check("7. code never files evidence under her own point; the kind's own item keeps it", evidenceLinksOf([invoice], targets, "").get(invoice) === "charged-over");
  check("7. her own move on the Documents page files it under her own point", evidenceLinksOf([invoice], targets, "", [], { [evidenceItemKey(invoice)]: { element: `raise:${CPA_ESTIMATE_POINT.id}` } } as never).get(invoice) === `raise:${CPA_ESTIMATE_POINT.id}`);
}
async function libraryPages(): Promise<void> {
  const kinds = CLAIM_TYPES.filter((kind) => kind.defendantConsiderations.some((item) => waitsOnEstimate(conditionFor(kind.id, "consideration", item.id))));
  const wrong: string[] = [];
  let bringing = 0;
  for (const kind of kinds) {
    const html = renderToStaticMarkup(await ClaimTypePage({ params: Promise.resolve({ id: kind.id }) }));
    const own = html.split('data-testid="kind-own-points"')[1]?.split("</ol>")[0] ?? "";
    const responding = html.split('data-testid="kind-responding-points"')[1]?.split("</ul>")[0] ?? "";
    const points = kind.defendantConsiderations.filter((item) => waitsOnEstimate(conditionFor(kind.id, "consideration", item.id)));
    const heading = (name: string) => `>${name.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;")}</h3>`;
    for (const item of points) {
      const mine = consumerSideOf(kind.id) === "bringing";
      if (mine) bringing++;
      const inOwn = own.includes(heading(item.name));
      const inResponding = responding.includes(heading(item.name));
      if (mine ? !inOwn || inResponding : inOwn || !inResponding) wrong.push(`${kind.id}: ${item.id} ${inOwn ? "with the person bringing it" : ""}${inResponding ? "for the person responding" : ""}`);
    }
  }
  check(`7. the public library page: the s. 10 point of a kind the consumer brings is listed with what she shows, else for the person responding (${kinds.length} kinds, ${bringing} brought by the consumer)`, kinds.length > 6 && bringing > 0 && wrong.length === 0, wrong.join("; "));
}
void libraryPages().then(() => {
  console.log(failed ? `\n${failed} check(s) failed` : "\nAll CPA s. 10 point checks passed");
  process.exit(failed ? 1 : 0);
});
