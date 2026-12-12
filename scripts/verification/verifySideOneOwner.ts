/**
 * THE PERSON'S SIDE HAS ONE OWNER, AND NO NEW COPY OF IT (site owner, 5 Dec 2026; places list docs/status/places/fix-side-one-owner.md).
 *
 * What it checks:
 *  1. The owner (caseFile/side.ts): every word a form, the chat or the AI uses for a side becomes "bringing" or "responding",
 *     or nothing; both sides in one word is nothing; the order is the start answer, a confirmed "responding", the chat's
 *     role, a form's box, a confirmed "starting-case".
 *  2. The case file's side slot holds only "bringing" or "responding", whichever source gives it and whatever word that source
 *     used (staging, 5 Dec: 4 of 282 saved cases held "plaintiff", "defendant", "applicant" or "Bringing the claim (plaintiff)").
 *     So the Parties step, the drafts and the filled forms put the person's name in the right box.
 *  3. A plaintiff served with a defendant's claim (the new start choice): side = bringing, the plaintiff's own step, no
 *     "You're being sued", in Small Claims and Civil; Family does not offer it.
 *  4. The case record states the same side as the case file ("bringing", never the old "starting"), the builder and the case
 *     pages read the case file's side, and sideFromParts and userIsResponding no longer exist.
 *  5. THE GUARD: every place in app/ or src/ that reads a side, or a word for a side, from role words of its own is counted
 *     (six shapes, listed at "WHAT THE GUARD CATCHES" below: a regex over role words, a regex kept in a const or table,
 *     new RegExp, a comparison with a role word, .includes / includesAny of one, a lookup table) and each file that still has
 *     some is DECLARED below with a count and why. It is NOT true that no file reads a side its own way: the declared list is
 *     the honest count of what is left (story readers that only OFFER a side, step ids, a court's party labels, PDF field
 *     names, document ids, the tokens of the AI layer, older engines). A file not declared fails as a new copy; a declared
 *     count no longer reached fails as stale; the list may only shrink compared with origin/main's copy. What the patterns
 *     catch and do not is written at "WHAT THE GUARD CATCHES".
 *
 *  6. ONE STORY READER OF SIDE (round 11 (d), 6 Dec 2026): the side read from the person's story words has one reader,
 *     storyAnswers.ts readSideOfStory, answering in the owner's tokens and never written to the side slot. The three readers it
 *     replaced (a Family boolean, the Small Claims review's SIDE_CUES, and the story readers' copies in the narrative prefill and
 *     the Family normaliser) are gone: an empty search of app/ and src/ for them; every other file that reads story phrases
 *     (a regex, new RegExp, includes, a const list) is declared as reading what happened (a date, an event) or as an OPEN own
 *     reader of side (shrink-only); a planted fourth reader of each kind fails the search.
 *
 * Failure it exists to catch: the same fact kept in many places that disagree (the 5 Dec 2026 list: 133 places, 15
 * disagreements). A new reader of side must go through caseFile/side.ts, not write its own.
 *
 * Run: npm run test:side-one-owner
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { retrievalSideOf, sideOfParts, sideWordOf } from "../../src/lib/case-system/caseFile/side";
import { bringsTheCase, respondsToTheCase, sideSourceOf } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { readCaseRecord } from "../../src/lib/case-system/caseRecord";
import { factLabel, FACT_LABEL } from "../../src/lib/case-system/copy/factLabels";
import { answerSituation, COUNTERCLAIMED, nextSituationQuestion, sideOf, situationLine, situationFromRaw, stageChoices, stepFromSituation, type Situation } from "../../src/lib/case-system/situation/situation";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000052";
const checkpoint = (court: "small-claims" | "civil" | "family", sections: Record<string, unknown>): Checkpoint =>
  ({ version: 1, flowId: ID, courtPath: court, revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } }) as unknown as Checkpoint;
const sideOfMaster = (master: unknown, court: string) => { const file = caseFileOfMaster(master, court); return respondsToTheCase(file) ? "responding" : bringsTheCase(file) ? "bringing" : null; };

// 1. The owner.
const WORDS: [string, "bringing" | "responding" | null][] = [
  ["bringing", "bringing"], ["responding", "responding"], ["plaintiff", "bringing"], ["defendant", "responding"], ["applicant", "bringing"], ["respondent", "responding"],
  ["Plaintiff / claimant", "bringing"], ["Defendant / responding party", "responding"], ["moving-party", "bringing"], ["responding-party", "responding"], ["starting", "bringing"],
  ["Bringing the claim (plaintiff)", "bringing"], ["Responding to a claim (defendant)", "responding"], ["I started this case (applicant)", "bringing"],
  ["not-sure", null], ["", null], ["unclear", null], ["both plaintiff and defendant", null],
  ["Someone is suing me (defendant)", "responding"], ["someone is suing me", "responding"], ["I'm suing, or I want to (plaintiff)", "bringing"], ["I'm suing", "bringing"],
];
const wrongWords = WORDS.filter(([word, want]) => sideWordOf(word) !== want).map(([word, want]) => `"${word}" should be ${want}, is ${sideWordOf(word)}`);
check("every word for a side becomes one of the two (or nothing)", wrongWords.length === 0, wrongWords.join("; "));
check("a value that is not text is no side", sideWordOf(undefined) === null && sideWordOf(null) === null && sideWordOf(3) === null);
check("the AI layer's tokens come from the owner", retrievalSideOf("bringing") === "plaintiff" && retrievalSideOf("responding") === "defendant" && retrievalSideOf(null) === null);

const startedMe: Situation = { where: "going", started: "me", court: "small-claims" };
const served: Situation = { where: "served", court: "small-claims" };
check("the start answer is read first, over every other signal", sideOfParts({ situation: served, confirmedStage: "starting-case", chatRole: "plaintiff", formWords: ["plaintiff"] })?.value === "responding" && sideOfParts({ situation: served, confirmedStage: "starting-case" })?.source === "situation");
check("a confirmed 'responding' beats the chat's role and a form's box (the Civil box starts with a default)", sideOfParts({ situation: null, confirmedStage: "responding", chatRole: "plaintiff", formWords: ["plaintiff"] })?.value === "responding");
check("the chat's role beats a form's box", sideOfParts({ situation: null, chatRole: "defendant", formWords: ["plaintiff"] })?.value === "responding");
check("a form's box is read in order, the first that names a side", sideOfParts({ situation: null, formWords: ["not-sure", "", "applicant", "respondent"] })?.value === "bringing");
check("a confirmed 'starting-case' is the last resort", sideOfParts({ situation: null, confirmedStage: "starting-case" })?.value === "bringing" && sideOfParts({ situation: null, confirmedStage: "starting-case", formWords: ["defendant"] })?.value === "responding");
check("nothing says nothing", sideOfParts({ situation: null }) === null && sideOfParts({ situation: {} })?.value === undefined);

// 2. The case file's slot holds only the two words, whatever the source said.
const sources: { name: string; court: "small-claims" | "civil" | "family"; master: Record<string, unknown>; want: "bringing" | "responding" }[] = [
  { name: "a Small Claims form's box: plaintiff", court: "small-claims", master: { courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { "small-claims": { input: { yourRole: "plaintiff" } } }) }, want: "bringing" },
  { name: "a Small Claims form's box: defendant", court: "small-claims", master: { courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { "small-claims": { input: { yourRole: "defendant" } } }) }, want: "responding" },
  { name: "the chat's label: Bringing the claim (plaintiff)", court: "small-claims", master: { courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { guided: { facts: { role: "Bringing the claim (plaintiff)" }, earlierAnswers: [{ questionId: "sc-orient-role", answerText: "Bringing the claim (plaintiff)" }] } }) }, want: "bringing" },
  { name: "a Civil form's box: defendant", court: "civil", master: { courtPath: "civil", intakeCheckpoint: checkpoint("civil", { civil: { input: { yourRole: "defendant" } } }) }, want: "responding" },
  { name: "a Family form's box: applicant", court: "family", master: { courtPath: "family", intakeCheckpoint: checkpoint("family", { family: { yourRole: "applicant" } }) }, want: "bringing" },
  { name: "a Family form's box: respondent", court: "family", master: { courtPath: "family", intakeCheckpoint: checkpoint("family", { family: { yourRole: "respondent" } }) }, want: "responding" },
  { name: "the analysis copy of an older saved case: yourRole", court: "small-claims", master: { courtPath: "small-claims", intakeData: { extra: { yourRole: "Plaintiff / claimant" } } }, want: "bringing" },
  { name: "the analysis copy's Civil box", court: "civil", master: { courtPath: "civil", intakeData: { extra: { civilInput: { yourRole: "defendant" } } } }, want: "responding" },
  { name: "the chat's facts copy (intakeFacts.role)", court: "small-claims", master: { courtPath: "small-claims", intakeFacts: { role: "defendant" } }, want: "responding" },
  { name: "a confirmed stage 'responding'", court: "family", master: { courtPath: "family", position: { confirmedStage: "responding" } }, want: "responding" },
  { name: "a confirmed stage 'starting-case'", court: "civil", master: { courtPath: "civil", position: { confirmedStage: "starting-case" } }, want: "bringing" },
  { name: "the start answer over a form's box", court: "small-claims", master: { courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { situation: { record: { where: "served", court: "small-claims" } }, "small-claims": { input: { yourRole: "plaintiff" } } }) }, want: "responding" },
];
for (const source of sources) {
  const file = caseFileOfMaster(source.master, source.court);
  const held = file.side.state === "answered" ? String(file.side.value) : "(none)";
  check(`${source.name}: the slot holds "${source.want}" and nothing else`, held === source.want && sideOfMaster(source.master, source.court) === source.want, `holds ${held}`);
}
const unknownWord = caseFileOfMaster({ courtPath: "civil", intakeCheckpoint: checkpoint("civil", { civil: { input: { yourRole: "not-sure" } } }) }, "civil");
check("a word that names neither side is not kept as a side", unknownWord.side.state !== "answered");

// 3. The plaintiff served with a defendant's claim.
const startedCounter = (court: "small-claims" | "civil" | "family"): Situation => answerSituation({ court }, "where", "countered");
const sc = startedCounter("small-claims");
check("the choice records a case already going that the person started, at the plaintiff's step (Small Claims)", sc.where === "going" && sc.started === "me" && sc.stage === COUNTERCLAIMED && sideOf(sc) === "bringing" && stepFromSituation(sc, "small-claims") === "plaintiff:served-with-defendants-claim", JSON.stringify(sc));
check("the same in Civil, at the plaintiff's own counterclaim step", stepFromSituation(startedCounter("civil"), "civil") === "civil:plaintiff:served-with-counterclaim" && sideOf(startedCounter("civil")) === "bringing");
const fam = startedCounter("family");
check("Family has no such step: the stage is asked, not guessed", stepFromSituation(fam, "family") === null && nextSituationQuestion(fam, null) === "stage" && stageChoices(fam).length > 0);
check("no other question is asked of the person after the choice, once the court is known (Small Claims)", nextSituationQuestion(sc, "small-claims") === null, String(nextSituationQuestion(sc, "small-claims")));
check("their top line speaks to the person who is suing, never 'being sued'", /suing/i.test(situationLine(sc) ?? "") && !/being sued/i.test(situationLine(sc) ?? ""), String(situationLine(sc)));
const kept = situationFromRaw(JSON.parse(JSON.stringify(sc)));
check("it survives being saved and read back", kept.stage === COUNTERCLAIMED && kept.started === "me" && kept.where === "going");
check("a stage of this kind is dropped when the person was not the one who started the case", situationFromRaw({ where: "going", started: "them", stage: COUNTERCLAIMED, court: "small-claims" }).stage === undefined);
const scFile = caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { situation: { record: sc } }) }, "small-claims");
check("the case file says they bring the case, and their step is the plaintiff's", bringsTheCase(scFile) && scFile.stage.state === "answered" && scFile.stage.value === "plaintiff:served-with-defendants-claim", JSON.stringify(scFile.stage));

// 4. The record states the same side, in the same words.
const record = readCaseRecord({ courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { situation: { record: sc } }) }, "small-claims");
check("the case record's side is the case file's, in the same two words", record.side?.value === "bringing" && record.side?.source === "situation", JSON.stringify(record.side));
check("the provenance of a slot is readable (confirmed stage)", sideSourceOf(caseFileOfMaster({ courtPath: "civil", position: { confirmedStage: "responding" } }, "civil")) === "confirmed");
const code = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
const gone = ["app", "src"].flatMap((dir) => walk(dir)).filter((file) => /\b(?:sideFromParts|userIsResponding)\(/.test(stripComments(code(file))) && !/respondingSide|smallClaimsIntelligenceEngine/.test(file));
check("sideFromParts and the builder's userIsResponding no longer exist (the Small Claims engine keeps a private function of that name over its own input)", gone.length === 0, gone.join(", "));

// 5. THE GUARD: no side read from words of its own.
function walk(dir: string): string[] {
  return fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return /node_modules|\.next/.test(entry.name) ? [] : walk(rel);
    return /\.(?:ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
}
function stripComments(source: string): string {
  return source.split("\n").filter((line) => !/^\s*(?:\/\/|\*|\/\*)/.test(line)).join("\n");
}
/**
 * WHAT THE GUARD CATCHES (and does not). A "site" is one place in code (outside side.ts) that reads the person's side, or a
 * word for a side, from role words of its own. Twelve shapes (A to L) are counted, on code with comment lines removed:
 *   A. a regular expression written over role words and tested directly (`/defendant|respondent/i.test(x)`, with a "|");
 *   B. any other regular-expression literal that holds a role word (a regex kept in a const or a table and tested later,
 *      a single-word regex, one inside a ternary);
 *   C. `new RegExp(...)` whose argument (the next 600 characters) holds a role word or a story phrase;
 *   D. a string compared with a role word: `=== "defendant"`, `!== "plaintiff"`, `switch` `case "applicant":`;
 *   E. `.includes` / `.startsWith` / `.endsWith` / `.indexOf` / `includesAny` / `has(...)` of a role word or story phrase,
 *      and an array of role words that is then asked `.includes(`;
 *   F. a lookup from a role word to a side (or back): `plaintiff: "bringing"`, `claimant: "plaintiff"`.
 *   G. a data table of questions by role: `{ field: "role", ..., value: "plaintiff" }` (questionBank.ts, educationTopics.ts);
 *   H. a const array that holds a role phrase and is tested later (`const phrases = ["i was served", ...]; includesAny(x, phrases)`);
 *   I. the stage read as a side: `confirmed === "starting-case" | "responding"`, `caseStage === ...`;
 *   J. a ternary that yields a role token: `? "plaintiff" :`, `? "defendant" :`, `? "starting" :`;
 *   K. the start answer's own value read: `.where === "served" | "going" | "starting"`;
 *   L. a second meaning of "side known": `sideOf(x) !== null`.
 * (Twelve shapes, A to L. A to F were the first guard; a second independent review found that const arrays of phrases, the
 * questionBank tables, the stage reads and the `(?:sued|suing)\s+(?:me|us)` regexes were missed, hence G to L.)
 * ROLE words: plaintiff, defendant, applicant, respondent, claimant, responding, bringing, moving party, and the story
 * phrases "being sued", "sued me", "suing me", "i was served", "i got served", "i want to sue", "against me", "served me",
 * "took me to court", "filed against me", "served with a claim", "defend the claim", "defending a claim", "defending-claim",
 * "i am suing", "start a claim", "file a claim", "i started the case", "i filed an application", `(?:sued|suing)\s+(?:me|us)`.
 * Still NOT caught (honest list): a held copy of the side (the stored boxes, `personAnswers.side`, the finder's
 * sessionStorage), the option lists that ask the side a second time, a word the file only imports, the generated PDF's
 * assumption that the person is the plaintiff (no role word is compared there), and defaults such as
 * `bringsTheCase(file) || !file.side.value` (no role word). Those are listed in docs/status/places/fix-side-finish.md.
 * NOT caught: a role word built from pieces at run time, a word kept in another file's table that a file only imports, an
 * own reading in words that are not in the list, and anything in the SKIP files (side.ts itself; the stage map, claim types
 * and published content, whose "defendant:" and "respondent:" are step ids and court party labels, not a reading of the
 * person's side). A site is not proof of a wrong reading: each file that still has sites is DECLARED below, with a count and
 * one line of why (a step id, a court's party label, a form's own box, a model prompt, content text...). A file not declared
 * fails as a new copy; a declared count that is no longer reached fails as stale; the list may only shrink compared with
 * origin/main's copy.
 */
const ROLE = String.raw`plaintiff|defendant|applicant|respondent|claimant|responding|bringing|moving[- ]party|being sued|sued me|suing me|i was served|i got served|i want to sue|against me|served me|took me to court|filed against me|served with a claim|defend the claim|defending a claim|defending-claim|i am suing|start a claim|file a claim|i started the case|i filed an application|(?:sued|suing)\s+(?:me|us)|served\s+(?:me|us)`;
const ROLE_ANY_RE = new RegExp(ROLE, "i");
/** A role word in text, or the SOURCE of a regex for "sued me" / "served me" (`(?:sued|suing)\s+(?:me|us)`). */
const ROLE_ANY = { test: (text: string) => ROLE_ANY_RE.test(text) || /\(\?:sued\|suing\)\\s\+\(\?:me\|us\)|served\\s\+\(\?:me\|us/.test(text) };
const ROLE_EXACT = String.raw`plaintiff|defendant|applicant|respondent|claimant|moving-party|responding-party|starting`;
const PATTERN_A = /\/(?![/*])((?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+)\/[gimsuy]*\.test\(/g;
const PATTERN_B = /(?:^|[(,=:?[!&|{;]|\breturn)\s*\/(?![/*])((?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+)\/[gimsuy]*/gm;
const PATTERN_C = /new RegExp\(/g;
const PATTERN_D = new RegExp(String.raw`(?:[!=]==?)\s*["'\`](?:${ROLE_EXACT})["'\`]|["'\`](?:${ROLE_EXACT})["'\`]\s*[!=]==?|\bcase\s+["'\`](?:${ROLE_EXACT})["'\`]\s*:`, "gi");
const PATTERN_E = new RegExp(String.raw`\.(?:includes|startsWith|endsWith|indexOf)\(\s*["'\`][^"'\`]*(?:${ROLE})|\b(?:includesAny|hasAny|containsAny|has)\([^)\n]*["'\`][^"'\`]*(?:${ROLE_EXACT}|${ROLE})|\[\s*(?:["'\`][^"'\`]*["'\`]\s*,\s*)*["'\`](?:${ROLE_EXACT})["'\`][^\]\n]*\]\.includes\(`, "gi");
const PATTERN_F = new RegExp(String.raw`["']?\b(?:plaintiff|defendant|applicant|respondent|claimant)["']?\s*:\s*["'\`](?:plaintiff|defendant|applicant|respondent|bringing|responding|starting|moving-party|responding-party)["'\`]`, "gi");
const PATTERN_G = /field:\s*["']role["'][^}]{0,80}value:\s*["'](?:plaintiff|defendant|applicant|respondent)["']/g;
const PATTERN_H = new RegExp(String.raw`(?:const|let)\s+\w+(?:\s*:\s*[^=\n]+)?\s*=\s*\[[^\]]{0,800}?["'\`](?:${ROLE})`, "gi");
const PATTERN_I = /\b(?:confirmed|confirmedStage|caseStage|stage)\w*\s*[!=]==?\s*["'](?:responding|starting-case)["']|["'](?:responding|starting-case)["']\s*[!=]==?\s*\w*(?:confirmed|stage)/gi;
const PATTERN_J = /\?\s*["'](?:plaintiff|defendant|starting)["']\s*:|\bside\w*\s*[!=]==?\s*["'](?:responding|starting)["']\s*\?/g;
const PATTERN_K = /\.where\s*[!=]==?\s*["'](?:served|going|starting)["']/g;
const PATTERN_L = /\bsideOf\((?:[^()\n]|\([^()\n]*\))*\)\s*[!=]==?\s*(?:null|undefined)/g;

/** The sites of one file's code: one string per site, with the shape that caught it. */
function sitesOf(source: string): string[] {
  const text = stripComments(source);
  const sites: string[] = [];
  for (const m of text.matchAll(PATTERN_A)) if (ROLE_ANY.test(m[1]) && m[1].includes("|")) sites.push(`A ${m[0].slice(0, 70)}`);
  for (const m of text.matchAll(PATTERN_B)) {
    if (!ROLE_ANY.test(m[1])) continue;
    // Pattern A already counted a regex with a "|" that is tested on the spot.
    const end = (m.index ?? 0) + m[0].length;
    if (m[1].includes("|") && text.slice(end).startsWith(".test(")) continue;
    sites.push(`B ${m[0].trim().slice(0, 70)}`);
  }
  for (const m of text.matchAll(PATTERN_C)) if (ROLE_ANY.test(text.slice(m.index ?? 0, (m.index ?? 0) + 600))) sites.push(`C ${text.slice(m.index ?? 0, (m.index ?? 0) + 60).replace(/\s+/g, " ")}`);
  for (const m of text.matchAll(PATTERN_D)) sites.push(`D ${m[0]}`);
  for (const m of text.matchAll(PATTERN_E)) sites.push(`E ${m[0].slice(0, 70)}`);
  for (const m of text.matchAll(PATTERN_F)) sites.push(`F ${m[0]}`);
  for (const m of text.matchAll(PATTERN_G)) sites.push(`G ${m[0].slice(0, 70)}`);
  for (const m of text.matchAll(PATTERN_H)) sites.push(`H ${m[0].replace(/\s+/g, " ").slice(0, 70)}`);
  for (const m of text.matchAll(PATTERN_I)) sites.push(`I ${m[0]}`);
  for (const m of text.matchAll(PATTERN_J)) sites.push(`J ${m[0]}`);
  for (const m of text.matchAll(PATTERN_K)) sites.push(`K ${m[0]}`);
  for (const m of text.matchAll(PATTERN_L)) sites.push(`L ${m[0].slice(0, 60)}`);
  return sites;
}
const SKIP = /^src\/lib\/case-system\/(?:stage-map|claim-types|intake\/moreClaimTypes)\/|^src\/lib\/content-library\/published|^src\/lib\/case-system\/caseFile\/side(?:OfStep)?\.ts$/;
const found: Record<string, string[]> = {};
for (const file of ["app", "src"].flatMap((dir) => walk(dir))) {
  if (SKIP.test(file)) continue;
  const sites = sitesOf(code(file));
  if (sites.length > 0) found[file] = sites;
}
if (process.env.SIDE_GUARD_LIST) {
  for (const [file, sites] of Object.entries(found).sort()) console.log(`${file}\t${sites.length}\n${sites.map((s) => `      ${s}`).join("\n")}`);
  console.log(`SITES: ${Object.values(found).reduce((n, s) => n + s.length, 0)} in ${Object.keys(found).length} files`);
}
/**
 * Declared, with why. The count may only shrink (a stale entry fails); a file not listed here fails as a new copy. To add a
 * new reader of side: go through caseFile/side.ts (`sideOfParts`, `sideWordOf`, `retrievalSideOf`, `bringsTheCase`,
 * `respondsToTheCase`), and the court's own words for a side through `sideWordsOf`. If a site truly is not a reading of the
 * person's side, declare it here and say why.
 */
// DECLARED-LIST-V2
const DECLARED: Record<string, { count: number; why: string }> = {
  "app/_components/SituationQuestions.tsx": { count: 5, why: "reads the start answer's own values (.where === 'served' / 'going' / 'starting', and the legacy 'starting' token): the owner's own input and chain, not an own reading" },
  "app/admin/pdf-field-mapper/page.tsx": { count: 1, why: "admin tool: PDF field names, not a side" },
  "app/api/small-claims/analyze/route.ts": { count: 1, why: "reads the chat's role / stage to pass to the Small Claims engine; the engine's own reading is declared at smallClaimsIntelligenceEngine.ts" },
  "app/api/workspace/exhibit-book/route.ts": { count: 2, why: "compares or maps the owner's own tokens; no role word is read: record.side from the owner" },
  "app/builder/_components/CivilIntake.tsx": { count: 2, why: "the Civil role box's option values and the saved yourRole copy it writes (a second asking place, row 98/99); the shown words go through sideWordsOf" },
  "app/builder/_components/FamilyIntake.tsx": { count: 1, why: "the Family role box's option values and the saved yourRole copy it writes (row 98/99); reads go through sideWordOf" },
  "app/builder/_components/IntelligenceOverviewPanel.tsx": { count: 1, why: "a document id or step id that contains a role word ('plaintiffs-claim', 'defendant:served-...'), not a reading of the person's side" },
  "app/builder/_components/StageAnswerPanel.tsx": { count: 6, why: "step ids and the content text it filters ('the other party', 'moving party') for the step's answer panel, plus the panel's own side choices for its stage question (row 52, 53: a step's id, not the side the case holds)" },
  "app/builder/_components/StageConfirmation.tsx": { count: 1, why: "reads the start answer's own values (.where === 'served' / 'going' / 'starting', and the legacy 'starting' token): the owner's own input and chain, not an own reading" },
  "app/builder/_components/builderTypes.ts": { count: 2, why: "the builder's stage names ('responding', 'starting-case'), a stage not a side" },
  "app/builder/_components/childSupportPrefill.ts": { count: 1, why: "builds a name matcher from the other person's name; the role words in it are not a side reading" },
  "app/builder/_components/guidedFields.ts": { count: 1, why: "the chat's own option values for 'Your side' (a second asking place, row 99); reads go through sideWordOf" },
  "app/builder/_components/stageFromAnswers.ts": { count: 3, why: "compares or maps the owner's own tokens; no role word is read: the stored personAnswers.side copy still holds role words (row 12) and stage names; reads go through sideWordOf" },
  "app/builder/_components/storyAnswers.ts": { count: 8, why: "THE ONE STORY READER OF SIDE (readSideOfStory: SUED_ME, I_START and the want-tables; row 38 kept, rows 39, 40, 66, 67 deleted into it) and the Family person words; its answer is a suggestion in the owner's tokens, never written to the side slot" },
  "app/builder/page.tsx": { count: 5, why: "reads the start answer's own values (.where) and stage names; the side itself is respondsToTheCase and 'side known' is knownSideOf (the case file; row 90 moved)" },
  "app/cases/[id]/page.tsx": { count: 2, why: "reads the start answer's own values (.where); 'side known' is knownSideOf (the case file; row 90 moved)" },
  "src/lib/case-system/authority-intelligence/betaProcedureAuthority.ts": { count: 1, why: "a const list of stage names or fact names that happens to hold a role word ('responding', 'applicant'); not a reading of the person's side" },
  "src/lib/case-system/caseContextEngine.ts": { count: 10, why: "enum parser of a separate case-context vocabulary (CasePartyRole, field partyRole) and stage words; reachable (civilIntakeCanonicalAdapter -> runCivilMasterCaseEngine) but partyRole is never filled from yourRole there, so it does not read the person's side in practice" },
  "src/lib/case-system/caseFile/caseFile.ts": { count: 9, why: "reads the start answer's own values (.where === 'served' / 'going' / 'starting', and the legacy 'starting' token): the owner's own input and chain, not an own reading" },
  "src/lib/case-system/caseFile/factRegistry.ts": { count: 3, why: "compares or maps the owner's own tokens; no role word is read and fact-name lists; the side fact's rules" },
  "src/lib/case-system/caseFile/factsOfQuestion.ts": { count: 4, why: "reads the OTHER party / defendant in the story or a question's wording (who the other side is), not the person's side" },
  "src/lib/case-system/caseFile/heldAnswer.ts": { count: 1, why: "reads the OTHER party / defendant in the story or a question's wording (who the other side is), not the person's side" },
  "src/lib/case-system/caseFile/missingFacts.ts": { count: 1, why: "compares or maps the owner's own tokens (side === 'responding' ? ...); no role word is read" },
  "src/lib/case-system/caseFile/situationHeld.ts": { count: 5, why: "reads the start answer's own values (.where === 'served' / 'going' / 'starting', and the legacy 'starting' token): the owner's own input and chain, not an own reading" },
  "src/lib/case-system/caseFile/slotFacts.ts": { count: 1, why: "a const list of stage names or fact names that happens to hold a role word ('responding', 'applicant'); not a reading of the person's side" },
  "src/lib/case-system/caseFile/storyFacts.ts": { count: 1, why: "a list of place names and court words that are skipped when reading a name from the story; not a side" },
  "src/lib/case-system/caseFile/storyReader.ts": { count: 1, why: "reads the OTHER party / defendant in the story or a question's wording (who the other side is), not the person's side" },
  "src/lib/case-system/caseFile/understoodOtherParty.ts": { count: 1, why: "reads the OTHER party / defendant in the story or a question's wording (who the other side is), not the person's side" },
  "src/lib/case-system/casePosition.ts": { count: 8, why: "reads what happened in the story (served, filed, defendant's claim) for dates and events, not the person's side" },
  "src/lib/case-system/caseReview/caseReview.ts": { count: 1, why: "a document id or step id that contains a role word ('plaintiffs-claim', 'defendant:served-...'), not a reading of the person's side" },
  "src/lib/case-system/caseStep.ts": { count: 4, why: "reads the start answer's own values (.where); the confirmed stage 'starting-case' beside the owner's side (a stage read, row 55); 'side known' is knownSideOf (row 90 moved)" },
  "src/lib/case-system/civilWorkflowEngine.ts": { count: 1, why: "reads stage words ('start', 'starting') in free text for a stage, not a side" },
  "src/lib/case-system/claimDraftEngine.ts": { count: 1, why: "a draft's party-section text lines ('Plaintiff ...'), content text, not a reading" },
  "src/lib/case-system/copy/rawKeys.ts": { count: 1, why: "a table of raw keys to words built into one matcher; not a side" },
  "src/lib/case-system/deadlines/serviceEffectiveDate.ts": { count: 2, why: "ME_SERVED: whether the story says the person was the one served, to decide if they are an individual; never offered as a side" },
  "src/lib/case-system/drafts/draftFreshness.ts": { count: 1, why: "a const list of stage names or fact names that happens to hold a role word ('responding', 'applicant'); not a reading of the person's side" },
  "src/lib/case-system/events/stepEvent.ts": { count: 4, why: "reads what happened in the story (served, filed, defendant's claim) for dates and events, not the person's side" },
  "src/lib/case-system/family/childSupportFlaPath.ts": { count: 1, why: "a const list of stage names or fact names that happens to hold a role word ('responding', 'applicant'); not a reading of the person's side" },
  "src/lib/case-system/familyAiIntakeNormalizer.ts": { count: 4, why: "stage words ('served', 'respond', 'start') and the explicit role words the caller passes (EXPLICIT_ROLES), not a reading of the story; the story's side is read by the one reader (storyAnswers.ts readSideOfStory) (row 66 moved)" },
  "src/lib/case-system/familyCaseFileCatalogEngine.ts": { count: 1, why: "reads a document's words ('from respondent') to place it in the Family catalogue, not the person's side" },
  "src/lib/case-system/forms/applicabilitySuggestions.ts": { count: 9, why: "reads what happened in the story (served, filed, defendant's claim) for dates and events, not the person's side and a 'respondingTo' key; the side itself is read from record.side" },
  "src/lib/case-system/forms/formMap.ts": { count: 1, why: "a party's own label on a court form's boxes or a party list (a court's party label), not the person's side" },
  "src/lib/case-system/forms/maps/form1A.ts": { count: 4, why: "a party's own label on a court form's boxes or a party list (a court's party label), not the person's side" },
  "src/lib/case-system/guided-assistant/answeredInStory.ts": { count: 1, why: "reads the OTHER party / defendant in the story or a question's wording (who the other side is), not the person's side" },
  "src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts": { count: 2, why: "buildUserRole MOVED (side finish 2): it reads readSideOfStory and sideWordOf. What is left reads STAGE words in the chat message ('responding', 'i was served', 'starting') for the chat's stage guess, which is a step reading for the step job, not the person's side" },
  "src/lib/case-system/guided-assistant/conversationMemoryEngine.ts": { count: 1, why: "a const list of stage or fact names that holds a role word; not a reading of the person's side: stage list; the userRole text it keeps comes from conversationIntelligenceEngine's buildUserRole (declared there)" },
  "src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts": { count: 1, why: "reads document words ('plaintiff's claim', 'statement of defence') in a message, not a side" },
  "src/lib/case-system/intake/defaultProceedings.ts": { count: 1, why: "a const list of stage names or fact names that happens to hold a role word ('responding', 'applicant'); not a reading of the person's side" },
  "src/lib/case-system/intake/depth/slots.ts": { count: 1, why: "a const list of stage or fact names that holds a role word; not a reading of the person's side: slot names ('defendant...')" },
  "src/lib/case-system/intake/questionBank.ts": { count: 1, why: "KNOWN_FACT_FIELDS: a const list of fact names (\"role\", \"defendantOutcomeText\"...) that happens to hold a role word; not a reading of the person's side. The 24 role entries of appliesWhen now say \"bringing\" / \"responding\" and selectQuestions.ts reads them through sideWordOf (row 78 moved; test:role-tables)" },
  "src/lib/case-system/intake/tidyWording.ts": { count: 1, why: "a list of legal words kept when tidying wording; not a side" },
  "src/lib/case-system/intakeReview.ts": { count: 1, why: "a .includes(\"defendant...\") on the review's own dispute-kind wording, not a reading of the person's side; the story's side is read by the one reader (storyAnswers.ts readSideOfStory) and offered in the question's own choices; the box words go through sideWordOf (row 40 moved)" },
  "src/lib/case-system/intelligence/answeredQuestions.ts": { count: 1, why: "reads filed documents, not a side" },
  "src/lib/case-system/intelligence/courtSimplifiedBrain.ts": { count: 3, why: "LIVE: the intake normaliser reads the STAGE words ('stage selected: starting-case / responding', structuredStages, proceduralPosture.stage) out of the analysis text; a stage reading, not the person's side. The side the research and the source pack are given now comes from the owner (personsRetrievalSide: sideOfParts over the confirmed stage and the role line) and is none when unknown (side part 5, row 79)" },
  "src/lib/case-system/intelligence/fixedRegimes.ts": { count: 1, why: "a story reader: whether the story says the owner was served with a statement of claim ('sued me', 'served me'), used to pick the owner's lien step. It never reads the side: lienStepFor takes the owner's Side or null, not a model's token (side part 5, row 62)" },
  "src/lib/case-system/intelligence/intakeNormalizationEngine.ts": { count: 2, why: "reads the OTHER party / defendant in the story or a question's wording (who the other side is), not the person's side" },
  "src/lib/case-system/intelligence/narrativePrefill.ts": { count: 1, why: "a regex that reads WHO served WHOM with a Plaintiff's Claim (the parties and the document), not the person's side; the side is read by the one reader (storyAnswers.ts readSideOfStory) (row 67 moved)" },
  "src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts": { count: 9, why: "row 65 moved (side finish 2): the person's side is read through the owner (sideOfStageAndRole) and the one story reader (readSideOfStory); what is left is the issue the person ticked ('defending-claim'), a filed document id ('defence') and document ids, none a reading of words for a side" },
  "src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts": { count: 1, why: "a const list of stage or fact names that holds a role word; not a reading of the person's side; also passes the 'User role:' line from the yourRole copy to the AI (row 131)" },
  "src/lib/case-system/parties/parties.ts": { count: 1, why: "a regex of business words for the other party, not a side" },
  "src/lib/case-system/retrieval/checkedAnswer.ts": { count: 1, why: "compares the AI layer's own RetrievalSide token ('plaintiff' / 'defendant') that retrievalSideOf gave it; no side is read from words" },
  "src/lib/case-system/retrieval/researchQuestion.ts": { count: 1, why: "compares the AI layer's own RetrievalSide token ('plaintiff' / 'defendant') that retrievalSideOf gave it; no side is read from words" },
  "src/lib/case-system/retrieval/sourcedQuestions.ts": { count: 2, why: "compares the AI layer's own RetrievalSide token ('plaintiff' / 'defendant') that retrievalSideOf gave it; no side is read from words" },
  "src/lib/case-system/retrieval/storyRetrieval.ts": { count: 1, why: "compares the AI layer's own RetrievalSide token ('plaintiff' / 'defendant') that retrievalSideOf gave it; no side is read from words" },
  "src/lib/case-system/retrieval/strategy.ts": { count: 4, why: "compares the AI layer's own RetrievalSide token ('plaintiff' / 'defendant') that retrievalSideOf gave it; no side is read from words" },
  "src/lib/case-system/servedWords.ts": { count: 1, why: "reads what happened in the story: whether the story says the person was served (a date reader), not offered as a side" },
  "src/lib/case-system/situation/situation.ts": { count: 49, why: "reads the start answer's own values (.where === 'served' / 'going' / 'starting', and the legacy 'starting' token): the owner's own input and chain, not an own reading; and a step id /^(defendant|respondent):served-/ (row 52)" },
  "src/lib/case-system/understanding/understandCase.ts": { count: 2, why: "askedSide: whether a model question asks about the side (a wording screen), and the sentence told to the model from the person's own answer (situation.side, the owner's word). The model's own side word is read only through aiSideOf (side part 5, rows 62, 127)" },
  "src/lib/content-library/nextStepPractical.ts": { count: 4, why: "a fee quote ('Papers left with the respondent'); a company-sued story phrase" },
  "src/lib/content-library/sideOwnSentences.ts": { count: 2, why: "content text: sentences that begin 'A defendant who...' are screened for side-specific wording; not a side reading" },
};
const added = Object.entries(found).filter(([file, sites]) => sites.length > (DECLARED[file]?.count ?? 0)).map(([file, sites]) => `${file} (${sites.length}${DECLARED[file] ? `, declared ${DECLARED[file].count}` : ""}): ${sites.slice(0, 3).join(" | ")}`);
check("no file reads a side from role words of its own, beyond what is declared (a new copy fails)", added.length === 0, added.join("\n      "));
const stale = Object.entries(DECLARED).filter(([file, entry]) => (found[file]?.length ?? 0) < entry.count).map(([file, entry]) => `${file} (declared ${entry.count}, found ${found[file]?.length ?? 0})`);
check("every declared reader still exists (a fixed one is deleted from the list)", stale.length === 0, stale.join("; "));
check("every declared entry says why", Object.values(DECLARED).every((entry) => entry.why.trim().length > 10));
// The list may only shrink compared with origin/main's copy (as test:case-file-guard does).
try {
  const mainText = execFileSync("git", ["show", "origin/main:scripts/verification/verifySideOneOwner.ts"], { cwd: process.cwd(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const mainBlock = mainText.match(/const DECLARED[^=]*= \{([\s\S]*?)\n\};/)?.[1];
  if (mainBlock && /\/\/ DECLARED-LIST-V2/.test(mainText)) {
    const mainCounts = Object.fromEntries([...mainBlock.matchAll(/"([^"]+)":\s*\{\s*count:\s*(\d+)/g)].map((m) => [m[1], Number(m[2])]));
    const grown = Object.entries(DECLARED).filter(([file, entry]) => entry.count > (mainCounts[file] ?? 0)).map(([file, entry]) => `${file} (${entry.count}, main ${mainCounts[file] ?? 0})`);
    check("the declared list adds nothing to origin/main's: it may only shrink", grown.length === 0, grown.join("; "));
  } else console.log("note  origin/main's guard has no declared list of this kind yet; nothing to compare with");
} catch (error) {
  if (process.env.CI) { check("origin/main is available to compare the declared list with", false, String(error).split("\n")[0]); }
  else console.log(`note  origin/main not available locally; the shrink-only comparison was skipped (${String(error).split("\n")[0]})`);
}
// 6. ONE STORY READER OF SIDE (site owner, 6 Dec 2026, round 11 (d)). Three readers of the person's story decided the side
// in three ways (storyAnswers.ts, familyStoryReading.ts, the Small Claims review's SIDE_CUES), and the narrative prefill and
// the Family normaliser kept phrase lists of their own. The one that never said a wrong side on the stories with answer
// keys is the one kept (storyAnswers.ts readSideOfStory); the others are deleted. A function that reads the side from
// story words must be that reader. The search below finds a reader of story phrases ("i was served", "sued me", "took me to
// court", "i want to sue", ...) written as a regex, a `new RegExp`, an `.includes` / `includesAny` or a const list.
// A file that has one is the named reader, or is declared below: either it reads what HAPPENED in the story (a date, an
// event, a document), never the side, or it is an own reader of side that is still OPEN (declared, may only shrink).
const STORY_SIDE_PHRASE = /i was served|i got served|got served|served me|sued me|suing me|\(\?:sued\|suing\)\\s\+\(\?:me|took me to court|taking me to court|filed against me|i want to sue|i am suing|i'm suing|served with a claim|defend(?:ing)? (?:the|a) claim|i started the case|i filed an application/i;
function storyReaderSitesOf(source: string): string[] {
  const text = stripComments(source);
  const sites: string[] = [];
  for (const m of text.matchAll(PATTERN_B)) if (STORY_SIDE_PHRASE.test(m[1])) sites.push(`regex ${m[0].trim().slice(0, 50)}`);
  for (const m of text.matchAll(PATTERN_A)) if (STORY_SIDE_PHRASE.test(m[1])) sites.push(`regex ${m[0].trim().slice(0, 50)}`);
  for (const m of text.matchAll(PATTERN_C)) if (STORY_SIDE_PHRASE.test(text.slice(m.index ?? 0, (m.index ?? 0) + 600))) sites.push(`new RegExp at ${m.index}`);
  for (const m of text.matchAll(/\.(?:includes|startsWith|endsWith|indexOf)\(\s*["'`][^"'`]*|\b(?:includesAny|hasAny|containsAny)\([^)\n]*/g)) if (STORY_SIDE_PHRASE.test(m[0])) sites.push(`includes ${m[0].slice(0, 50)}`);
  for (const m of text.matchAll(/(?:const|let)\s+\w+(?:\s*:\s*[^=\n]+)?\s*=\s*\[\s*["'`][^\]]{0,800}\]/g)) if (STORY_SIDE_PHRASE.test(m[0])) sites.push(`list ${m[0].replace(/\s+/g, " ").slice(0, 50)}`);
  // A phrase held as a string in a lookup the reader tests later (`["i was served", ...]` is the list above; a joined pattern
  // of strings, as storyAnswers.ts builds, is a new RegExp(...) above).
  return sites;
}
/** The one reader. */
const STORY_SIDE_READER = "app/builder/_components/storyAnswers.ts";
/** Files that read story phrases but not the person's side: what happened (a date, an event, a document). */
const READS_WHAT_HAPPENED: Record<string, string> = {
  "app/builder/_components/StageAnswerPanel.tsx": "ABOUT_THE_PAPERS filters a step's content for sentences about the court papers ('suing me' is one of many words), not a side",
  "src/lib/case-system/casePosition.ts": "reads what happened in the story (served, filed, a defendant's claim) for dates and events",
  "src/lib/case-system/deadlines/serviceEffectiveDate.ts": "ME_SERVED: whether the story says the person was the one served, to decide if they are an individual (a service rule)",
};
// STORY-SIDE-OPEN-V1
/** Own readers of the person's side from story or message words that are still OPEN: named, with the function. May only shrink. */
const STORY_SIDE_OPEN: Record<string, string> = {
  "src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts": "the chat's stage guess reads stage words ('i was served', 'responding') from the message: a step reading (step job), no longer the side (buildUserRole moved); OPEN for the step job",
  "src/lib/case-system/intelligence/fixedRegimes.ts": "lienStepFor: whether the story says the person was served, to pick the lien step (row 62); OPEN",
};
const storyReaderFiles: Record<string, number> = {};
for (const file of ["app", "src"].flatMap((dir) => walk(dir))) {
  if (SKIP.test(file) || file === STORY_SIDE_READER) continue;
  const n = storyReaderSitesOf(code(file)).length;
  if (n > 0) storyReaderFiles[file] = n;
}
const undeclaredStoryReaders = Object.keys(storyReaderFiles).filter((file) => !(file in READS_WHAT_HAPPENED) && !(file in STORY_SIDE_OPEN));
check("a function that reads the side from story words is the one reader (storyAnswers.ts readSideOfStory); every other file with story phrases is declared", undeclaredStoryReaders.length === 0, undeclaredStoryReaders.map((file) => `${file} (${storyReaderFiles[file]})`).join("; "));
const staleStoryReaders = [...Object.keys(READS_WHAT_HAPPENED), ...Object.keys(STORY_SIDE_OPEN)].filter((file) => !(file in storyReaderFiles));
check("every declared story-phrase file still has one (a fixed one is deleted from the list)", staleStoryReaders.length === 0, staleStoryReaders.join("; "));
check("the one reader exists, answers in the owner's tokens and is the only story reader the chat, the review, the prefill and the normaliser call", /export function readSideOfStory\([^)]*\)[^{]*\{/.test(code(STORY_SIDE_READER)) && /value: "responding"/.test(code(STORY_SIDE_READER)) && /value: "bringing"/.test(code(STORY_SIDE_READER)));
const DELETED_READERS = /\b(?:civilRoleFromStory|familyRoleFromStory|respondingInFamilyStory|SIDE_CUES|respondentPhrases|applicantPhrases|userIsResponding\w*InStory)\b/;
const deletedStillThere = ["app", "src"].flatMap((dir) => walk(dir)).filter((file) => DELETED_READERS.test(stripComments(code(file)))).map((file) => `${file}: ${stripComments(code(file)).match(DELETED_READERS)?.[0]}`);
check("the three readers of side that were deleted (and the two phrase lists) are gone: an empty search of app/ and src/", deletedStillThere.length === 0, deletedStillThere.join("; "));
for (const file of ["app/builder/_components/FamilyStatusTriage.tsx", "app/builder/_components/FamilyIntake.tsx", "app/builder/page.tsx", "src/lib/case-system/intakeReview.ts", "src/lib/case-system/intelligence/narrativePrefill.ts", "src/lib/case-system/familyAiIntakeNormalizer.ts", "src/lib/case-system/caseFile/storyReader.ts"]) {
  check(`${file} reads a story's side only through the one reader`, /\b(?:sideFromStory|readSideOfStory)\(/.test(code(file)));
}
// The list of open readers may only shrink compared with origin/main's copy (when main has it).
try {
  const mainText = execFileSync("git", ["show", "origin/main:scripts/verification/verifySideOneOwner.ts"], { cwd: process.cwd(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const mainBlock = /\/\/ STORY-SIDE-OPEN-V1/.test(mainText) ? mainText.match(/const STORY_SIDE_OPEN[^=]*= \{([\s\S]*?)\n\};/)?.[1] : undefined;
  if (mainBlock) {
    const mainFiles = new Set([...mainBlock.matchAll(/^\s*"([^"]+)":/gm)].map((m) => m[1]));
    const grown = Object.keys(STORY_SIDE_OPEN).filter((file) => !mainFiles.has(file));
    check("the list of open story readers of side adds nothing to origin/main's: it may only shrink", grown.length === 0, grown.join("; "));
  } else console.log("note  origin/main's guard has no open story-reader list yet; nothing to compare with");
} catch {
  console.log("note  origin/main not available locally; the story-reader list comparison was skipped");
}
// The story-reader search can fail: a planted reader of each kind is found, and ordinary code is not.
const STORY_PLANTS: [string, string][] = [
  ["regex literal", 'const a = /\\b(?:i was served|they served me)\\b/i.test(story) ? "defendant" : "plaintiff";'],
  ["regex literal", 'function sideOf(text) { return /\\bsued me\\b/i.test(text) ? "responding" : null; }'],
  ["new RegExp", 'const re = new RegExp(["took me to court", "served me"].join("|"), "i");'],
  ["includes", 'if (said.includes("i want to sue")) return "plaintiff";'],
  ["includes", 'if (includesAny(said, ["i was served", "x"])) return "respondent";'],
  ["list", 'const respondentish = ["i got served", "filed against me"];'],
];
const missedStoryPlants = STORY_PLANTS.filter(([, snippet]) => storyReaderSitesOf(snippet).length === 0);
check("self-test: a planted story reader of side (regex, new RegExp, includes, list) is found", missedStoryPlants.length === 0, missedStoryPlants.map(([kind, snippet]) => `${kind}: ${snippet}`).join("; "));
check("self-test: a planted fourth reader in an undeclared file would fail the check", [["app/builder/_components/FourthReader.ts", storyReaderSitesOf('const x = /i was served/i;').length]].every(([file, n]) => Number(n) > 0 && !(String(file) in READS_WHAT_HAPPENED) && !(String(file) in STORY_SIDE_OPEN) && String(file) !== STORY_SIDE_READER));
check("self-test: code with no story phrase is clean", storyReaderSitesOf('const a = /^\\d+$/.test(x); const b = ["red", "blue"]; if (s.includes("hello")) {}').length === 0);

// The guard can fail: one planted example of each shape is caught.
const PLANTS: [string, string][] = [
  ["A", 'const s = /defendant|respondent/i.test(role) ? 1 : 2;'],
  ["B", 'const CUE = /\\bi was served\\b/i;'],
  ["B", 'const x = pick ? /\\bresponding\\b/i : /\\bapplicant\\b/i;'],
  ["C", 'const re = new RegExp(["sued me", "served"].join("|"), "i");'],
  ["D", 'const r = role === "defendant" ? 1 : 2;'],
  ["D", 'switch (w) { case "applicant": return 1; }'],
  ["E", 'const r = role.includes("respondent");'],
  ["E", 'if (includesAny(message, ["i was served", "defendant"])) {}'],
  ["E", 'const r = ["plaintiff", "defendant"].includes(String(role));'],
  ["F", 'const MAP = { claimant: "plaintiff", appellant: "applicant" };'],
  ["G", 'const q = { appliesWhen: { field: "role", op: "equals", value: "defendant" } };'],
  ["H", 'const phrases = ["i got served", "served me", "took me to court"];'],
  ["B", 'const re = /\\b(?:sued|suing)\\s+(?:me|us)\\b/i;'],
  ["I", 'if (confirmed === "starting-case" || confirmed === "responding") return confirmed;'],
  ["J", 'const t = side === "responding" ? "defendant" : "plaintiff";'],
  ["K", 'if (situation.where === "served") {}'],
  ["L", 'const known = sideOf(situation) !== null;'],
];
const missed = PLANTS.filter(([shape, snippet]) => !sitesOf(snippet).some((site) => site.startsWith(`${shape} `)));
check("self-test: a planted reader of each shape (A to L) is found", missed.length === 0, missed.map(([shape, snippet]) => `${shape}: ${snippet}`).join("; "));
check("self-test: code that mentions no role word is clean", sitesOf('const a = /^\\d+$/.test(x); if (kind === "info") {}').length === 0);

// THE ONE COUNT (owner, round 12, 6 Dec 2026): "places still reading side their own way" is the number of rows of the places list's table
// (docs/status/places/fix-side-finish.md, "All 133 rows") whose state is STILL OWN-WAY. This is the scoreboard figure; it may only
// shrink (a row moves to "MOVED" or "through the owner" in the PR that moves it, with the guard's declared entries), and the table
// must account for every one of the 133 rows exactly once. Print: `OWN-WAY PLACES: N of 133`.
{
  const LIST = "docs/status/places/fix-side-finish.md";
  const stateCounts = (text: string) => {
    const counts: Record<string, number> = {};
    const seen = new Set<number>();
    for (const line of text.split("\n")) {
      const row = /^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|/.exec(line);
      if (!row) continue;
      const n = Number(row[1]);
      if (seen.has(n)) { counts["DUPLICATE ROW"] = (counts["DUPLICATE ROW"] ?? 0) + 1; continue; }
      seen.add(n);
      const state = row[2].startsWith("STILL OWN-WAY") ? "STILL OWN-WAY" : row[2].startsWith("MOVED") ? "MOVED" : row[2].startsWith("KEPT (R6)") ? "KEPT (R6)" : row[2].startsWith("through the owner") ? "through the owner" : `UNKNOWN STATE: ${row[2]}`;
      // A place kept as it is (R6) must say why, in the row, after "R6 reason:" (a separate reviewer checks each reason).
      if (state === "KEPT (R6)" && !/R6 reason:\s*\S.{39,}/.test(line)) counts["KEPT WITHOUT A REASON"] = (counts["KEPT WITHOUT A REASON"] ?? 0) + 1;
      counts[state] = (counts[state] ?? 0) + 1;
    }
    return { counts, rows: seen.size, complete: Array.from({ length: 133 }, (_, i) => i + 1).every((n) => seen.has(n)) };
  };
  const mine = stateCounts(fs.readFileSync(path.join(process.cwd(), LIST), "utf8"));
  const ownWay = mine.counts["STILL OWN-WAY"] ?? 0;
  const kept = mine.counts["KEPT (R6)"] ?? 0;
  console.log(`OWN-WAY PLACES: ${ownWay} of 133; KEPT (R6) ${kept}, pending the reviewer (through the owner ${mine.counts["through the owner"] ?? 0}, moved ${mine.counts["MOVED"] ?? 0}; from ${LIST})`);
  check("the places list accounts for every one of the 133 rows once, in a known state", mine.rows === 133 && mine.complete && !Object.keys(mine.counts).some((k) => /^(UNKNOWN|DUPLICATE|KEPT WITHOUT)/.test(k)), JSON.stringify(mine.counts));
  const base = (() => { try { return stateCounts(execFileSync("git", ["show", `origin/main:${LIST}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { return null; } })();
  check("self-test: a table with a duplicated row or an unknown state fails", (() => { const bad = stateCounts("| 1 | STILL OWN-WAY | a |\n| 1 | MOVED | b |\n| 2 | maybe | c |"); return Object.keys(bad.counts).some((k) => /^DUPLICATE/.test(k)) && Object.keys(bad.counts).some((k) => /^UNKNOWN/.test(k)); })());
  // The own-way count and the kept-with-a-reason count together may only shrink: keeping a place is not a way to hide a new one.
  if (base && base.rows === 133) check(`the own-way count (with the places kept for a reason) may only shrink (origin/main: ${(base.counts["STILL OWN-WAY"] ?? 0) + (base.counts["KEPT (R6)"] ?? 0)}, here: ${ownWay + kept})`, ownWay + kept <= (base.counts["STILL OWN-WAY"] ?? 0) + (base.counts["KEPT (R6)"] ?? 0));
  else console.log("note: origin/main has no 133-row table to compare with: the shrink-only check on the count is skipped");
  check("self-test: a kept row with no reason fails", Object.keys(stateCounts("| 1 | KEPT (R6) | a |").counts).some((k) => /^KEPT WITHOUT/.test(k)));
}

// Part 1.7 (round of 10 Dec 2026): each line of the case file is named for the person's side, from one table. T2, sued, read
// "Anything filed yet: Yes: Plaintiff's Claim filed" as her own filing.
{
  const fileAs = (role: string) => caseFileOfMaster({ courtPath: "small-claims", intakeCheckpoint: checkpoint("small-claims", { "small-claims": { input: { yourRole: role } } }) }, "small-claims");
  const sued = fileAs("defendant");
  const suing = fileAs("plaintiff");
  const unknown = fileAs("not-sure");
  check("1.7: the papers filed in the case, for a person being sued, are not named as their own filing", factLabel("filed", sued) === "Papers filed in the case", factLabel("filed", sued));
  check("1.7: for the person bringing the case, and while the side is not known, the line keeps its name", factLabel("filed", suing) === "Anything filed yet" && factLabel("filed", unknown) === "Anything filed yet" && factLabel("filed", null) === "Anything filed yet");
  const same = (Object.keys(FACT_LABEL) as (keyof typeof FACT_LABEL)[]).filter((fact) => fact !== "filed" && (factLabel(fact, sued) !== FACT_LABEL[fact] || factLabel(fact, suing) !== FACT_LABEL[fact]));
  check("1.7: the other lines read the same for both sides", same.length === 0, same.join(", "));
  // One table: a line's name written anywhere else in the site is a second copy that would not follow the side.
  const roots = ["app", "src"].map((dir) => path.join(process.cwd(), dir));
  const copies: string[] = [];
  const walk = (dir: string) => { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) walk(full); else if (/\.tsx?$/.test(entry.name) && !full.endsWith(path.join("copy", "factLabels.ts"))) { const text = fs.readFileSync(full, "utf8"); if (/:\s*["'`](?:Day you got the papers|Day the defendant's claim was served|Anything filed yet|Papers filed in the case)["'`]/.test(text)) copies.push(path.relative(process.cwd(), full)); } } };
  roots.forEach(walk);
  check("1.7: the case file's line names are held once (copy/factLabels.ts), never in a second table", copies.length === 0, copies.join(", "));
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS side has one owner: normalised, read once, started right, and no new copy");
