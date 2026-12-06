/**
 * THE QUESTION TABLES READ THE PERSON'S SIDE THROUGH THE ONE OWNER (site owner, 6 Dec 2026, round 11 (e); places list
 * docs/status/places/fix-side-readers.md, row 78 of fix-side-finish.md).
 *
 * What it checks:
 *  1. Every role condition in the question bank (appliesWhen) and in the education and remedy topics (surfacedWhen) names a
 *     side as "bringing" or "responding" (caseFile/side.ts tokens), never a chat's word ("plaintiff", "defendant").
 *  2. The tables are not vacuous: the bank has role-marked questions for both sides and the topics have role-marked entries.
 *  3. For a plaintiff and for a defendant (the words the chat has always written), every condition in every table gives
 *     exactly the answer a plain exact-word comparison of the old table gave (an independent legacy evaluator written here
 *     from the old rule), over every combination of the facts the tables read.
 *  4. selectQuestions (the whole list of questions, first and later) and buildClaimGuidance (the topics and remedies of all
 *     claim kinds) give the same lists whatever word the chat used for a side: "plaintiff", "Plaintiff / claimant",
 *     "Bringing the claim (plaintiff)", "applicant", "bringing" are one side; the defendant's words are the other.
 *  5. A role the chat could not place ("not-sure") still counts as recorded for "exists" / "notExists" but is neither side.
 *  6. Self-test: the legacy comparison would catch a condition that read the wrong side.
 *
 * Failure it exists to catch: the tables compared facts.role with the exact word "plaintiff" / "defendant" (25 + 5 entries,
 * row 78): a chat that wrote "Bringing the claim (plaintiff)" or "applicant" silently lost every question and topic marked
 * for its side, and a second reading of side sat beside the owner's.
 *
 * Run: npm run test:role-tables
 */
import { QUESTION_BANK, type FactCondition } from "../../src/lib/case-system/intake/questionBank";
import { EDUCATION_TOPICS } from "../../src/lib/case-system/intake/educationTopics";
import { REMEDY_TYPES } from "../../src/lib/case-system/intake/remedyTypes";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { buildClaimGuidance } from "../../src/lib/case-system/intake/claimGuidance";
import { evaluateFactCondition, selectQuestions, type IntakeFacts } from "../../src/lib/case-system/intake/selectQuestions";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

type Leaf = Exclude<FactCondition, { all: FactCondition[] } | { any: FactCondition[] }>;
const leavesOf = (condition: FactCondition): Leaf[] => ("all" in condition ? condition.all.flatMap(leavesOf) : "any" in condition ? condition.any.flatMap(leavesOf) : [condition]);
const conditions: { where: string; condition: FactCondition }[] = [
  ...QUESTION_BANK.flatMap((q) => (q.appliesWhen ? [{ where: `question ${q.id}`, condition: q.appliesWhen }] : [])),
  ...EDUCATION_TOPICS.flatMap((t) => (t.surfacedWhen ? [{ where: `topic ${t.id}`, condition: t.surfacedWhen }] : [])),
  ...REMEDY_TYPES.flatMap((r) => (r.surfacedWhen ? [{ where: `remedy ${r.id}`, condition: r.surfacedWhen }] : [])),
];
const roleLeaves = conditions.flatMap(({ where, condition }) => leavesOf(condition).filter((leaf) => leaf.field === "role").map((leaf) => ({ where, leaf })));

// 1 and 2.
const OWNER_TOKENS = new Set(["bringing", "responding"]);
const wrongWords = roleLeaves.filter(({ leaf }) => (leaf.op === "equals" && !OWNER_TOKENS.has(String(leaf.value))) || (leaf.op === "in" && !leaf.values.every((v) => OWNER_TOKENS.has(String(v))))).map(({ where, leaf }) => `${where}: ${JSON.stringify(leaf)}`);
check("every role condition in the tables names a side as 'bringing' or 'responding'", wrongWords.length === 0, wrongWords.join("; "));
const sidesInBank = new Set(QUESTION_BANK.flatMap((q) => (q.appliesWhen ? leavesOf(q.appliesWhen) : [])).filter((l) => l.field === "role" && l.op === "equals").map((l) => (l as { value: unknown }).value));
check("the bank marks questions for both sides, and the topics have role entries (the check is not vacuous)", sidesInBank.has("bringing") && sidesInBank.has("responding") && roleLeaves.filter(({ where }) => where.startsWith("topic")).length >= 1, [...sidesInBank].join(","));

// 3. The legacy exact-word rule, written here independently: the old table said "plaintiff" / "defendant"; facts.role held those words.
const LEGACY_WORD: Record<string, string> = { bringing: "plaintiff", responding: "defendant" };
function legacy(condition: FactCondition, facts: IntakeFacts): boolean {
  if ("all" in condition) return condition.all.every((inner) => legacy(inner, facts));
  if ("any" in condition) return condition.any.some((inner) => legacy(inner, facts));
  const value = facts[condition.field];
  const wanted = (word: unknown) => (condition.field === "role" ? LEGACY_WORD[String(word)] ?? word : word);
  switch (condition.op) {
    case "exists": return value !== undefined;
    case "notExists": return value === undefined;
    case "truthy": return Boolean(value);
    case "equals": return value === wanted(condition.value);
    case "in": return value !== undefined && condition.values.map(wanted).includes(value);
  }
}
const tri = [undefined, true, false] as const;
const cats = [undefined, "defamation", "work-or-services", "debt", "other"] as const;
const factSets: IntakeFacts[] = [];
for (const role of ["plaintiff", "defendant", undefined] as const) for (const disputeCategory of cats) for (const claimFiled of tri) for (const claimServed of tri) for (const defenceFiled of tri) {
  const facts: IntakeFacts = {};
  if (role) facts.role = role;
  if (disputeCategory) facts.disputeCategory = disputeCategory;
  if (claimFiled !== undefined) facts.claimFiled = claimFiled;
  if (claimServed !== undefined) facts.claimServed = claimServed;
  if (defenceFiled !== undefined) facts.defenceFiled = defenceFiled;
  factSets.push(facts);
}
const differ: string[] = [];
for (const { where, condition } of conditions) for (const facts of factSets) if (evaluateFactCondition(condition, facts) !== legacy(condition, facts)) differ.push(`${where} with ${JSON.stringify(facts)}`);
check(`all ${conditions.length} table conditions give the old answer for a plaintiff, a defendant and no role, over ${factSets.length} fact sets`, differ.length === 0, `${differ.length} differ, first: ${differ[0]}`);

// 4. The same lists whatever the chat's word.
const BRINGING_WORDS = ["plaintiff", "Plaintiff / claimant", "Bringing the claim (plaintiff)", "applicant", "bringing", "moving-party"];
const RESPONDING_WORDS = ["defendant", "Defendant / responding party", "Responding to a claim (defendant)", "respondent", "responding"];
const lists = (role: string, facts: IntakeFacts) => {
  const withRole = { ...facts, role };
  const guidance = CLAIM_TYPES.map((claimType) => { const g = buildClaimGuidance(claimType, withRole); return `${claimType.id}:${g.educationTopics.map((t) => t.id).join(",")}|${g.remedies.map((r) => r.id).join(",")}`; }).join(";");
  return `${selectQuestions(withRole, []).join(",")}#${selectQuestions(withRole, [], undefined, "small-claims", "initial").join(",")}#${guidance}`;
};
const baseFacts: IntakeFacts[] = [{}, { disputeCategory: "defamation" }, { disputeCategory: "work-or-services", claimFiled: true }, { claimFiled: true, claimServed: true }, { claimFiled: true, claimServed: true, defenceFiled: true }, { claimFiled: false }];
const mismatch: string[] = [];
for (const facts of baseFacts) {
  const plaintiff = lists("plaintiff", facts);
  const defendant = lists("defendant", facts);
  for (const word of BRINGING_WORDS) if (lists(word, facts) !== plaintiff) mismatch.push(`"${word}" differs from "plaintiff" with ${JSON.stringify(facts)}`);
  for (const word of RESPONDING_WORDS) if (lists(word, facts) !== defendant) mismatch.push(`"${word}" differs from "defendant" with ${JSON.stringify(facts)}`);
}
check(`any word for a side gives that side's questions, topics and remedies (${BRINGING_WORDS.length + RESPONDING_WORDS.length} words, ${baseFacts.length} fact sets, ${CLAIM_TYPES.length} claim kinds)`, mismatch.length === 0, mismatch.slice(0, 4).join("; "));
check("the two sides are asked different questions (the check can fail)", lists("plaintiff", {}) !== lists("defendant", {}));

// 5. A role the chat could not place.
const bankForUnsure: FactCondition = { any: [{ field: "role", op: "notExists" }, { field: "role", op: "equals", value: "bringing" }] };
check("'not-sure' is a recorded role (notExists is false) and neither side", !evaluateFactCondition(bankForUnsure, { role: "not-sure" }) && !evaluateFactCondition({ field: "role", op: "equals", value: "responding" }, { role: "not-sure" }) && evaluateFactCondition({ field: "role", op: "exists" }, { role: "not-sure" }));
check("no role recorded still surfaces what is for either side", evaluateFactCondition(bankForUnsure, {}));

// 6. The legacy comparison can fail.
check("self-test: a condition reading the wrong side differs from the legacy rule", legacy({ field: "role", op: "equals", value: "bringing" }, { role: "defendant" }) === false && evaluateFactCondition({ field: "role", op: "equals", value: "bringing" }, { role: "defendant" }) === false && evaluateFactCondition({ field: "role", op: "equals", value: "bringing" }, { role: "applicant" }) === true && legacy({ field: "role", op: "equals", value: "bringing" }, { role: "applicant" }) === false);

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS the question tables read the person's side through the owner, and give the same questions as before");
