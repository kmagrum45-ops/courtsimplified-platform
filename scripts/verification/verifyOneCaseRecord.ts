/**
 * ONE CASE RECORD FOR A SAVED CASE: ITS STORY, AND WHAT EVERY SCREEN SHOWS (Part 1.4, round of 10 Dec 2026).
 *
 * The site owner's finding: "Case file: 'What happened, in your words: … Not recorded.' while the story is saved; no amount,
 * no claim number. Read the one case record." The Case file page read the story from an older intake field
 * (userStory(intakeData)) and built its own case file, joined from two builders; the case page, its layout and the case facts
 * panel each built the shown file with their own copy of the call.
 *
 * Checks:
 *   1. A saved case whose story is in its checkpoint only (the way every case is saved now): the case file's story owner
 *      (caseFile.ts storyOfFile) and the case record the AI routes read (caseRecord.ts readCaseRecord .story) give that story.
 *   2. An older case: its story field (intakeData.extra.story) is the story; a labelled record ("Court path: ... / Main story:
 *      ...") gives the person's words only, never the labels.
 *   3. PROPERTY (check 21): a fact only the AI reading states is shown (shownCaseFileOfMaster: the value, from the story, not
 *      confirmed) and never in the record a form box reads (caseFileOfMaster); the generated form's amount box stays blank.
 *   4. PROPERTY: no file that fills a form box or a draft, counts a deadline, saves, or builds the AI's facts imports the shown
 *      file (whose reading values confirmedOnly does not take out, and the AI's facts would not label).
 *   5. PROPERTY: the saved-case pages (app/cases/) build no case file of their own (no caseFileOf( / flowCaseFileOf()
 *      and read no story from the older intake field (no userStory(). The forms' own reader (formContextOf) is not a copy.
 *
 * Failure it exists to catch: a saved story shown as "Not recorded.", an amount the Overview shows missing from the Case file
 * page, or a reading's unconfirmed value filling a form box once screens and forms read the same builder.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { storyOfFile } from "../../src/lib/case-system/caseFile/caseFile";
import { shownCaseFileOfMaster } from "../../src/lib/case-system/flow/flowCaseFile";
import { readCaseRecord } from "../../src/lib/case-system/caseRecord";
import { readCheckpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";

let failed = 0;
function check(name: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
}

const ROOT = join(__dirname, "..", "..");
const STORY = "I paid Sam Testcontractor a $950 deposit on March 3, 2026 to build a deck. He never came back and will not return it.";
const AMOUNT_QUOTE = "I paid Sam Testcontractor a $950 deposit";
// A checkpoint readCheckpoint accepts (flowId and revision are ids): check 1 then reads the story from it, not a fallback.
const savedCase = (understanding: Record<string, unknown> | null) => ({
  intakeData: { courtPath: "small-claims" },
  intakeCheckpoint: {
    version: 1,
    flowId: "00000000-0000-4000-8000-000000000140",
    courtPath: "small-claims",
    revision: "00000000-0000-4000-8000-000000000141",
    sections: {
      story: { text: STORY },
      situation: { started: "me" },
      ...(understanding ? { home: { readFrom: STORY, understood: { understanding } } } : {}),
    },
  },
});

async function main(): Promise<void> {
  // 1. The story saved in the checkpoint only.
  {
    const master = savedCase(null);
    check("1. the test's saved checkpoint is one the site reads", readCheckpoint(master.intakeCheckpoint, "small-claims") !== null);
    check("1. the shown case file's story is the saved story", storyOfFile(shownCaseFileOfMaster(master, "small-claims")) === STORY, storyOfFile(shownCaseFileOfMaster(master, "small-claims")));
    check("1. the case record the AI routes read carries the saved story", readCaseRecord(master, "small-claims").story === STORY, JSON.stringify(readCaseRecord(master, "small-claims").story));
    // A story saved the old way (before 19 Nov 2026): the person's paragraph, then "<site question> <answer>" glued on below it
    // (personWords.ts takes such a line out only after the first paragraph, owner 14 Nov). The person's words only, as userStory gave.
    const question = QUESTION_BANK.map((entry) => entry.text ?? "").find((text) => text.trim().length > 20) ?? "";
    const glued = { ...master, intakeCheckpoint: { ...master.intakeCheckpoint, sections: { ...master.intakeCheckpoint.sections, story: { text: `${STORY}\n\n${question} Yes, in March.` } } } };
    const said = readCaseRecord(glued, "small-claims").story;
    check("1. a site question saved inside the story never reaches the case record as the person's words", Boolean(question) && said.includes(STORY) && !said.includes(question), JSON.stringify(said));
    check("1. self-test: the story as saved still holds that question (the check above is not hollow)", question.length > 20 && storyOfFile(caseFileOfMaster(glued, "small-claims")).includes(question));
  }

  // 2. Older cases.
  {
    const older = { intakeData: { courtPath: "small-claims", facts: "Court path: Small Claims\nStage selected: not started\nMain story: He kept my deposit.", extra: { story: "He kept my $900 deposit after I cancelled the job." } } };
    check("2. an older case's story field is its story", storyOfFile(caseFileOfMaster(older, "small-claims")) === "He kept my $900 deposit after I cancelled the job.", storyOfFile(caseFileOfMaster(older, "small-claims")));
    const labelled = { intakeData: { courtPath: "civil", facts: "Court path: Civil\nUser role: plaintiff\nMain story: My neighbour's tree fell on my garage." } };
    const words = storyOfFile(caseFileOfMaster(labelled, "civil"));
    check("2. a labelled record gives the person's words, never its labels", words.includes("My neighbour's tree fell on my garage.") && !/Court path|User role|Main story/.test(words), words);
  }

  // 3. A fact only the reading states: shown, never in a form box.
  {
    const master = savedCase({ stated: [{ fact: "amount", value: "$950", quote: AMOUNT_QUOTE }], missing: [] });
    const shown = shownCaseFileOfMaster(master, "small-claims").amount;
    check("3. the shown file holds the reading's amount, from the story and not confirmed", shown.state === "answered" && shown.source?.kind === "story" && shown.confirmed === false && Number(shown.value) === 950, JSON.stringify(shown));
    const own = caseFileOfMaster(master, "small-claims").amount;
    check("3. PROPERTY: the record a form box reads holds no amount the person did not give or confirm", own.state !== "answered", JSON.stringify(own));
    const { getCaseValues } = (await import("../../app/api/generate-form/route")) as unknown as { getCaseValues: (master: unknown, court: string) => { amountClaimed: string } };
    check("3. PROPERTY: the generated form's amount box is blank", !getCaseValues(master, "small-claims").amountClaimed.includes("950"), JSON.stringify(getCaseValues(master, "small-claims").amountClaimed));
  }

  // 4 and 5. Source properties.
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full, out);
      else if (/\.(ts|tsx)$/.test(name)) out.push(full);
    }
    return out;
  };
  const rel = (full: string) => relative(ROOT, full).replace(/\\/g, "/");
  {
    // Every file that fills a form box or a draft, counts a deadline, saves, or builds the AI's facts from a saved case.
    const writers = [
      ...walk(join(ROOT, "app", "api")), ...walk(join(ROOT, "src", "lib", "case-system", "forms")), ...walk(join(ROOT, "src", "lib", "case-system", "drafts")), ...walk(join(ROOT, "src", "lib", "case-system", "caseFile", "aiContext")),
      join(ROOT, "src", "lib", "case-system", "caseFile", "factSave.ts"), join(ROOT, "src", "lib", "case-system", "caseFile", "stepDeadlines.ts"), join(ROOT, "src", "lib", "case-system", "caseRecord.ts"), join(ROOT, "src", "lib", "case-system", "caseReview", "caseReview.ts"),
      join(ROOT, "app", "cases", "[id]", "forms", "page.tsx"), join(ROOT, "app", "cases", "[id]", "drafts", "page.tsx"),
    ];
    const using = writers.filter((file) => /\bshownCaseFileOfMaster\b|\bflowCaseFileOf\b/.test(readFileSync(file, "utf8"))).map(rel);
    check(`4. PROPERTY: none of ${writers.length} form, draft, deadline, save and AI-facts files reads the shown file`, using.length === 0, using.join(", "));
  }
  {
    const pages = walk(join(ROOT, "app", "cases"));
    const own = pages.filter((file) => /\bcaseFileOf\(|\bflowCaseFileOf\(/.test(readFileSync(file, "utf8"))).map(rel);
    check(`5. PROPERTY: none of ${pages.length} saved-case page files builds its own case file`, own.length === 0, own.join(", "));
    const older = pages.filter((file) => /\buserStory\(/.test(readFileSync(file, "utf8"))).map(rel);
    check(`5. PROPERTY: none of ${pages.length} saved-case page files reads the story from the older intake field`, older.length === 0, older.join(", "));
  }

  console.log(failed ? `\n${failed} check(s) failed.` : "\nAll one-case-record checks passed.");
  process.exit(failed ? 1 : 0);
}

void main();
