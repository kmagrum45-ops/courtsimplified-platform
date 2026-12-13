/**
 * EVERY FORM, FILLED FROM A FULL CASE RECORD (site owner, 29 Nov 2026): a report over every form map in the repository
 * (forms/maps: Small Claims 1A, 7A, 8A, 9A, 10A and the Family forms; a Civil map is checked when one exists). Each is
 * filled (forms/formMap.ts fillForm, then pdfValues and printableValues: what is printed on the official PDF) from one full
 * synthetic case record per side: three parties on each side with every detail, the amount, the story, for the person
 * being sued in Small Claims their own claim (Form 10A's amount and reasons), and for Family the marriage. It asserts:
 *   1. every "fill" box is filled from the record (a fill box left missing on a full record fails, with its fact); every
 *      "blank" box is blank by design, listed with its reason;
 *   2. no placeholder is printed: "Not given", "undefined", "null", "Missing", a raw id (a uuid, a party id, a question id);
 *   3. the same fact reads identically on every form filled from the same record (names, addresses, amounts, dates);
 *   4. a detail the person marked "not sure" prints blank, never "Missing", and is not counted as missing on screen.
 * What failure it exists to catch: a form that prints a placeholder, a box the record holds left empty, or two forms of
 * one case disagreeing about a name, an address or an amount.
 *
 * REPORT ONLY for now (site owner, 29 Nov 2026): it prints every failing box and exits 0. FORMS_INVARIANTS_STRICT=1 makes
 * it exit 1 on a failure, for when the forms are fixed. Costs nothing: no browser, no AI, no network.
 * Run: npm run test:forms-invariants
 */
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { fillForm, pdfValues, type BoxResult, type FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { filledFormFor, FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { printableValues } from "../../src/lib/case-system/forms/printableText";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { PARTY_DETAILS } from "../../src/lib/case-system/parties/parties";
import { ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";

const ID = "00000000-0000-4000-8000-000000000000";
type Court = FormMapDefinition["court"];
type Sections = Record<string, Record<string, unknown>>;
const checkpoint = (court: Court, sections: Sections): Checkpoint => ({ version: 1, flowId: ID, courtPath: court, revision: ID, sections } as unknown as Checkpoint);

/** One party with every detail, made up, with a tag so each party's words are its own. */
function party(id: string, side: "yours" | "other", you: boolean, tag: string, unsure: string[] = []) {
  const details: Record<string, string> = {};
  for (const detail of PARTY_DETAILS) {
    if (unsure.includes(detail)) continue;
    details[detail] = ({
      companyName: "", fullName: `Testfirst${tag} Testlast${tag}`, firstName: `Testfirst${tag}`, secondName: `Testmiddle${tag}`, lastName: `Testlast${tag}`, alsoKnownAs: `Testalias${tag}`,
      street: `${tag.length}0${tag.charCodeAt(0)} Test Street`, city: "Ottawa", province: "ON", postalCode: "K2P 0Z9", phone: "613-555-0142", email: `test${tag.toLowerCase()}@example.test`,
      repName: `Testlawyer${tag}`, repLso: "12345A", repStreet: "1 Rep Street", repCity: "Ottawa", repProvince: "ON", repPostalCode: "K1A 0A1", repPhone: "613-555-0100", repEmail: `rep${tag.toLowerCase()}@example.test`,
    } as Record<string, string>)[detail];
  }
  for (const key of Object.keys(details)) if (!details[key]) delete details[key];
  return { id, side, ...(you ? { you: true } : {}), kind: "person", details, unsure };
}
const OWN_CLAIM = { defendantsClaim: "Yes", "sc-own-claim-amount": "$1,200", "sc-own-claim-for": "I paid a $1,200 deposit on March 1, 2026 for work that was never done.", "sc-own-claim-against": ownClaimChoice("other-party") };
const STORY = "On March 3, 2026 I lent my neighbour $4,000. He promised to repay it by June 1, 2026. He has not paid anything back. I want my $4,000 back.";
/** The full record: three parties a side; the person on side "yours"; `unsure` details marked not sure for the person. */
function fullRecord(court: Court, startsTheCase: boolean, unsure: string[] = []) {
  const situation = court === "small-claims"
    ? (startsTheCase ? { where: "starting", court, courtFrom: "choice" } : { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court, courtFrom: "papers" })
    : (startsTheCase ? { where: "starting", court, courtFrom: "choice" } : { where: "served", papers: "not-sure", receivedOn: "2026-11-10", court, courtFrom: "choice" });
  const sections: Sections = {
    story: { text: STORY },
    situation: { record: situation },
    caseFile: { parties: { version: 1, list: [party("pyou", "yours", true, "A", unsure), party("pyours2", "yours", false, "B"), party("pyours3", "yours", false, "C"), party("pother1", "other", false, "D"), party("pother2", "other", false, "E"), party("pother3", "other", false, "F")], declined: [] } },
    // The person being sued in Small Claims also makes their own claim (Form 10A, #600): its amount and reasons are their
    // own answers, never the plaintiff's claim, so a full record holds them (a different amount, so a mix-up shows).
    builder: { initialAnswers: { "sc-amount-claimed": "$4,000", "sc-orient-when-happened": "2026-03-03", "sc-remedy-sought": "I want my $4,000 back.", ...(court === "small-claims" && !startsTheCase ? OWN_CLAIM : {}) } },
    ...(court === "family" ? { family: { input: { married: "yes" } } } : {}),
  };
  return caseFileOf(checkpoint(court, sections));
}

const PLACEHOLDER = /\bNot given\b|\bundefined\b|\bnull\b|\bMissing\b|\bNaN\b|\[object|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-|\bp(?:you|yours\d|other\d)\b|\bsc-[a-z]+(?:-[a-z]+)+\b/i;
// Only the side that files each form (forms/maps/index.ts filledFormFor: 7A by the person starting, 9A by the person answering).
const FILED_EITHER = (map: FormMapDefinition) => [true, false].filter((starts) => filledFormFor(map.court, map.number, starts) !== null);
type Problem = { form: string; side: string; box: string; problem: string };
const problems: Problem[] = [];
const blanks: { form: string; box: string; why: string }[] = [];
const optionalEmpty: { form: string; box: string; why: string }[] = [];
const valuesByRecord = new Map<string, Map<string, { form: string; value: string }[]>>();

for (const map of FORM_MAPS) {
  for (const startsTheCase of FILED_EITHER(map)) {
    const side = startsTheCase ? "starts the case" : "answers the case";
    const file = fullRecord(map.court, startsTheCase);
    let results: BoxResult[];
    try { results = fillForm(map, formContextOfFile(file, [])); } catch (error) { problems.push({ form: map.id, side, box: "(whole form)", problem: `fill threw: ${String((error as Error).message).slice(0, 120)}` }); continue; }
    const printed = printableValues(pdfValues(results), "boxes") as Record<string, string | boolean>;
    for (const result of results) {
      // 1. Filled, or blank by design.
      if (result.state === "blank") { if (startsTheCase || map.id.startsWith("small-claims/9A") || map.id.startsWith("small-claims/10A")) blanks.push({ form: map.id, box: result.box, why: result.why }); continue; }
      // An optional box with nothing to put in it (the story's continuation when the story fits, the other side's number
      // on a Form 1A row) is empty by design: listed, not failed. A required box missing on a full record fails.
      if (result.state === "not-given") optionalEmpty.push({ form: map.id, box: result.box, why: `optional, nothing to put in it (${result.fact})` });
      if (result.state === "missing") problems.push({ form: map.id, side, box: result.box, problem: `missing on a full record (fact ${result.fact}: ${result.what})` });
    }
    // 2. No placeholder printed.
    for (const [box, value] of Object.entries(printed)) if (typeof value === "string" && PLACEHOLDER.test(value)) problems.push({ form: map.id, side, box, problem: `prints a placeholder: "${value.slice(0, 80)}"` });
    // 3. The same fact, by its fact name, across the forms filled from this record.
    const key = `${map.court}|${side}`;
    const facts = valuesByRecord.get(key) ?? new Map();
    for (const result of results) if (result.state === "filled" && typeof result.value === "string" && result.value.trim()) facts.set(result.fact, [...(facts.get(result.fact) ?? []), { form: map.id, value: result.value.trim() }]);
    valuesByRecord.set(key, facts);
    // 4. "Not sure": the person's phone and street marked not sure print blank, and are not counted as missing.
    const unsureFile = fullRecord(map.court, startsTheCase, ["phone", "street"]);
    const unsureResults = fillForm(map, formContextOfFile(unsureFile, []));
    const unsurePrinted = printableValues(pdfValues(unsureResults), "boxes") as Record<string, string | boolean>;
    for (const result of unsureResults) {
      const theirs = results.find((r) => r.box === result.box);
      const wasPerson = theirs?.state === "filled" && typeof theirs.value === "string" && (theirs.value.includes("613-555-0142") || /^\d+ Test Street$/.test(theirs.value)) && "fact" in result && /\b(?:phone|street)\b/i.test(result.fact) && result.state !== "filled";
      if (!wasPerson) continue;
      if (result.state === "missing") problems.push({ form: map.id, side, box: result.box, problem: `"not sure" is counted as Missing (fact ${result.fact})` });
      const printedValue = unsurePrinted[result.box];
      if (typeof printedValue === "string" && printedValue.trim()) problems.push({ form: map.id, side, box: result.box, problem: `"not sure" prints "${printedValue.slice(0, 60)}"` });
    }
  }
}
for (const [key, facts] of valuesByRecord) {
  for (const [fact, seen] of facts) {
    // The story is split across boxes of different sizes on different forms: compared whole, never box by box.
    if (/^story\b/.test(fact)) continue;
    const distinct = [...new Set(seen.map((s) => s.value))];
    if (distinct.length > 1 && new Set(seen.map((s) => s.form)).size > 1) problems.push({ form: [...new Set(seen.map((s) => s.form))].join(" vs "), side: key.split("|")[1], box: fact, problem: `reads differently: ${seen.map((s) => `${s.form} "${s.value.slice(0, 40)}"`).join(", ")}` });
  }
}

console.log(`Forms: ${FORM_MAPS.length} maps (${FORM_MAPS.map((m) => m.id).join(", ")}); Civil maps: ${FORM_MAPS.filter((m) => m.court === "civil").length}.`);
console.log(`\nBlank by design (${blanks.length} boxes, by reason):`);
const reasons = new Map<string, string[]>();
for (const b of blanks) reasons.set(`${b.form}: ${b.why}`, [...(reasons.get(`${b.form}: ${b.why}`) ?? []), b.box]);
for (const [why, boxes] of reasons) console.log(`  ${why} (${boxes.length})`);
console.log(`\nOptional and empty, by design (${optionalEmpty.length} boxes): ${[...new Set(optionalEmpty.map((o) => `${o.form}: ${o.why}`))].slice(0, 12).join("; ")}`);
console.log(`\nFailing (${problems.length}):`);
const byForm = new Map<string, Problem[]>();
for (const p of problems) byForm.set(`${p.form} [${p.side}]`, [...(byForm.get(`${p.form} [${p.side}]`) ?? []), p]);
for (const [form, list] of byForm) { console.log(`  ${form}: ${list.length}`); for (const p of list.slice(0, 40)) console.log(`    ${p.box}: ${p.problem}`); }
if (problems.length && process.env.FORMS_INVARIANTS_STRICT === "1") process.exit(1);
console.log(problems.length ? `\nREPORT ONLY: ${problems.length} failing box(es); set FORMS_INVARIANTS_STRICT=1 to fail on them.` : "\nEvery form: every check passed.");
