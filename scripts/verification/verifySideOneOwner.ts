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
 *  5. THE GUARD: no file in app/ or src/ reads a side from words of its own (a regular expression over role words) unless
 *     it is declared below with why. The list may only shrink: a declared file that no longer has one fails as stale, and a
 *     file that gains one fails as a new copy.
 *
 * Failure it exists to catch: the same fact kept in many places that disagree (the 5 Dec 2026 list: 133 places, 15
 * disagreements). A new reader of side must go through caseFile/side.ts, not write its own.
 *
 * Run: npm run test:side-one-owner
 */
import fs from "node:fs";
import path from "node:path";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { retrievalSideOf, sideOfParts, sideWordOf } from "../../src/lib/case-system/caseFile/side";
import { bringsTheCase, respondsToTheCase, sideSourceOf } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { readCaseRecord } from "../../src/lib/case-system/caseRecord";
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
/** A regular expression written over role words, tested on a word: an own reading of side. */
const OWN_READING = /\/(?![/*])((?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+)\/[gimsuy]*\.test\(/g;
const ROLE_WORDS = /defend|respond|plaintiff|applicant|claimant|being sued|sued me|suing me/i;
const SKIP = /^src\/lib\/case-system\/(?:stage-map|claim-types|intake\/moreClaimTypes)\/|^src\/lib\/content-library\/published|^src\/lib\/case-system\/caseFile\/side\.ts$/;
const own = (file: string) => [...stripComments(code(file)).matchAll(OWN_READING)].filter((match) => ROLE_WORDS.test(match[1]) && match[1].includes("|")).length;
/**
 * Declared, with why. Each is a story or step reader that OFFERS or cross-checks, or reads a step's own id, never the side the
 * case holds. The count may only shrink (a stale entry fails); a file not listed here fails as a new copy. To add a new
 * reader of side: go through caseFile/side.ts instead. If it truly reads story words, declare it here and say why.
 */
const DECLARED: Record<string, { count: number; why: string }> = {
  "app/builder/_components/stageFromAnswers.ts": { count: 2, why: "sideInAnswer: a side read from a chat answer's words, to offer a stage (places list row 43)" },
  "app/builder/_components/StageAnswerPanel.tsx": { count: 1, why: "receivesPapersStep: reads a step's id, not the person's side (places list row 52)" },
  "app/builder/_components/storyAnswers.ts": { count: 1, why: "a story reader for what the person wants (not a side)" },
  "src/lib/case-system/familyStoryReading.ts": { count: 1, why: "respondingInFamilyStory: a story reader of side, cross-check only (row 39)" },
  "src/lib/case-system/intelligence/answeredQuestions.ts": { count: 1, why: "reads filed documents, not a side" },
  "src/lib/case-system/intelligence/courtSimplifiedBrain.ts": { count: 2, why: "reads a 'User role:' line in raw text (the older engines, row 65)" },
  "src/lib/case-system/situation/situation.ts": { count: 1, why: "broadStageOfStep: reads a step's id, not a side" },
  "src/lib/case-system/understanding/understandCase.ts": { count: 1, why: "askedSide: whether a model question asks about the side" },
  "src/lib/content-library/nextStepPractical.ts": { count: 2, why: "respondingStep reads a step's id (row 53); a company-sued story phrase" },
};
const found: Record<string, number> = {};
for (const file of ["app", "src"].flatMap((dir) => walk(dir))) {
  if (SKIP.test(file)) continue;
  const n = own(file);
  if (n > 0) found[file] = n;
}
const added = Object.entries(found).filter(([file, n]) => n > (DECLARED[file]?.count ?? 0)).map(([file, n]) => `${file} (${n}${DECLARED[file] ? `, declared ${DECLARED[file].count}` : ""})`);
check("no file reads a side from role words of its own, beyond what is declared (a new copy fails)", added.length === 0, added.join("; "));
const stale = Object.entries(DECLARED).filter(([file, entry]) => (found[file] ?? 0) < entry.count).map(([file, entry]) => `${file} (declared ${entry.count}, found ${found[file] ?? 0})`);
check("every declared reader still exists (a fixed one is deleted from the list)", stale.length === 0, stale.join("; "));
// The guard can fail: a planted reader is caught.
const planted = [..."const side = /defendant|respondent/i.test(role) ? 1 : 2;".matchAll(OWN_READING)].filter((match) => ROLE_WORDS.test(match[1]) && match[1].includes("|")).length;
check("self-test: a planted reader of side from role words is found", planted === 1);

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS side has one owner: normalised, read once, started right, and no new copy");
