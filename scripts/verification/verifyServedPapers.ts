/**
 * THE COURT PAPERS A PERSON WAS SERVED ARE KEPT IN DOCUMENTS AS A COURT PAPER, NEVER AS EVIDENCE (site owner, decision 3 of 29 Dec
 * 2026: "Served court papers: keep the 17 Dec rule (#841): never evidence. Keep them in Documents as a court paper (claim
 * number, dates), not under evidence." Places list docs/status/places/fix-served-papers-in-documents.md; owner
 * src/lib/case-system/flow/reviewLines.ts servedPapersOf, drawn by app/cases/[id]/documents/page.tsx).
 *
 * What it checks (no build, no browser, no model):
 *   1. Daniel (S3, every saved reading): the papers are "Plaintiff's Claim", with the claim number SC-26-00412, the court office
 *      Hamilton and the day served, November 2, 2026, each in page 2's words; a fact not known yet (the day issued) is not
 *      printed as the paper's;
 *   2. every saved story of a person responding who holds papers has the block, and every story of a person bringing a case
 *      has none (they were served nothing);
 *   3. the served papers are never on the evidence list: no confirmed evidence item and no evidence link of any saved
 *      responding story names the claim they were served;
 *   4. the Documents page draws the block from servedPapersOf, above the evidence items, and builds no line of its own;
 *   5. the day served comes from the story when it gives one: S3 and T2, built with no day in the start (as the live start
 *      leaves it since R56), are asked neither the day served nor how the claim was delivered, and hold the story's day;
 *      the reader of the person's served day (storyAnswers.ts) reads every person-served sentence the general served words
 *      hear, never someone else's service.
 *
 * What failure it catches: the served claim listed as evidence, or missing from Documents (the live test of 29 Dec 2026, item
 * 10), or a screen wording the papers' facts its own way; page 1 asking a served day the story gives (Lane B's regression of
 * 30 Dec 2026, S3, R56 and R86: "I was handed a Plaintiff's Claim" was heard by one served-words rule and not the other).
 *
 * Costs nothing. Run: npm run test:served-papers
 */
import fs from "node:fs";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { servedPapersOf } from "../../src/lib/case-system/flow/reviewLines";
import { contextOfFile } from "../../src/lib/case-system/caseFile/factRegistry";
import { confirmedEvidenceItems } from "../../src/lib/case-system/results/evidenceCovers";
import { scResults } from "../../src/lib/case-system/results/scResults";
import { remainingEssentialQuestions } from "../../src/lib/case-system/intakeReview";
import { storyAnswers } from "../../src/lib/case-system/flow/storyAnswers";
import { SERVED_WORDS } from "../../src/lib/case-system/servedWords";
import { servedDateFromStory } from "../../app/builder/_components/storyAnswers";
import { servedPaperUploadLabel } from "../../src/lib/case-system/copy/flowCopy";
import { FIRST_PAGES } from "../../src/lib/case-system/situation/situation";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

const stories = savedStories();
const filesOf = (id: string) => (stories.find((story) => story.id === id)?.readings ?? []).map((reading) => {
  const story = stories.find((each) => each.id === id)!;
  return { reading: reading.reading, file: caseFileOfMaster(buildSavedCase(story, reading).master as Record<string, unknown>, "small-claims") };
});

// 1. Daniel.
const daniel = filesOf("S3");
check("the saved S3 story is there", daniel.length > 0);
for (const { reading, file } of daniel) {
  const papers = servedPapersOf(file);
  const line = (fact: string) => papers?.lines.find((each) => each.fact === fact)?.words ?? "";
  check(`1. S3 ${reading}: the papers are the Plaintiff's Claim`, /plaintiff['’]s claim/i.test(papers?.title ?? ""), JSON.stringify(papers));
  check(`1. S3 ${reading}: its claim number, court office and day served, in page 2's words`, line("sc-claim-number") === "SC-26-00412" && line("sc-court-office") === "Hamilton" && /November 2, 2026/.test(line("servedDate")), JSON.stringify(papers?.lines));
  check(`1. S3 ${reading}: nothing not known yet is printed as the paper's`, !(papers?.lines ?? []).some((each) => /not known/i.test(each.words)), JSON.stringify(papers?.lines));
}

// 2 and 3. Every saved story.
const SERVED_CLAIM = /\b(?:plaintiff['’]?s claim|claim (?:he|she|they|I|we) (?:was|were) served|the claim (?:I|we) (?:got|received)|statement of claim|form 7a)\b/i;
let responding = 0;
let bringing = 0;
for (const story of stories) {
  const reading = story.readings[0];
  if (!reading) continue;
  const file = caseFileOfMaster(buildSavedCase(story, reading).master as Record<string, unknown>, "small-claims");
  const side = contextOfFile(file).side;
  const papers = servedPapersOf(file);
  if (side === "responding" && file.papers?.state === "answered") {
    responding += 1;
    check(`2. ${story.id} (responding, papers held): Documents keeps its court papers`, Boolean(papers?.title), JSON.stringify(file.papers));
    const evidence = [...confirmedEvidenceItems(file), ...scResults(file).evidenceLinks.map((link) => link.item)];
    check(`3. ${story.id}: the papers served are never on the evidence list`, !evidence.some((item) => SERVED_CLAIM.test(item)), evidence.join(" | "));
  } else if (side === "bringing") {
    bringing += 1;
    check(`2. ${story.id} (bringing): no court papers served`, papers === null, JSON.stringify(papers));
  }
}
check(`2. the set holds both sides (${responding} responding with papers, ${bringing} bringing)`, responding >= 2 && bringing >= 3);

// 4. The Documents page.
const page = fs.readFileSync("app/cases/[id]/documents/page.tsx", "utf8");
check("4. Documents draws the block from servedPapersOf, above the evidence items", /servedPapersOf\(/.test(page) && page.indexOf("data-testid=\"served-papers\"") > 0 && page.indexOf("data-testid=\"served-papers\"") < page.indexOf("<EvidenceItems"));
check("4. Documents builds no line of its own: each line is servedPapersOf's label and words", /\{line\.label\}/.test(page) && /\{line\.words\}/.test(page) && !/claimNumberOf|courtFileNumber|formatForPerson/.test(page));

// 5. The day served comes from the story when it gives one (Lane B's regression of 30 Dec 2026, production 53f99672c, S3:
// R56, R86). The live start asks no day since R56, so S3 and T2 are built here as the live start leaves them, with no day.
// Page 1 then asks neither "What day did you get the papers?" (sc-date-claim-served) nor the delivery question
// (sc-defendant-service-method, which "Show me my case" waits on), and the day held is the story's.
const NO_DAY_ASKED = ["sc-date-claim-served", "sc-defendant-service-method", "sc-defendant-claim-received"];
for (const id of ["S3", "T2"]) {
  const story = stories.find((each) => each.id === id);
  check(`5. the saved ${id} story is there, served with a day in its start`, Boolean(story && /^served:[^:]+:\d{4}-/.test(story.start)));
  if (!story) continue;
  const noDay = { ...story, start: story.start.replace(/^(served:[^:]+:)\d{4}-\d{2}-\d{2}/, "$1") };
  for (const reading of [...story.readings, null]) {
    const built = buildSavedCase(noDay, reading, { confirm: false });
    const essentials = remainingEssentialQuestions(built.checkpoint, built.master).map((question) => question.id);
    const asked = [...built.pageOneAsked.map((question) => question.field), ...essentials].filter((field) => NO_DAY_ASKED.includes(field));
    check(`5. ${id} ${reading?.reading ?? "rules only"}, no day in the start: page 1 asks neither the day served nor how it was delivered`, asked.length === 0, JSON.stringify(asked));
    const held = storyAnswers(built.pageOne, {})["sc-date-claim-served"] ?? String(built.pageOne.servedDate?.value ?? "");
    check(`5. ${id} ${reading?.reading ?? "rules only"}: the day held is the story's`, (id === "S3" ? /November 2, 2026|2026-11-02/ : /November 13,? 2026|2026-11-13/).test(held), held);
  }
}
// The rule under it: the person's own served words hear every sentence in which the person was served that the general served
// words hear, so a day kept out of "When it happened" as the day served is the person's served day. Never someone else's.
const personServed = ["On November 2, 2026, I was handed a Plaintiff's Claim, claim number SC-26-00412.", "I was handed a plaintiff's claim in person on November 13 2026.", "On May 3, 2026 I was served with the papers.", "We were given the court papers on May 3, 2026.", "A process server handed me the claim on May 3, 2026.", "I received a Plaintiff’s Claim on May 3, 2026.", "I've been served on May 3, 2026."];
for (const sentence of personServed) check(`5. the person served: "${sentence}" is heard by the general served words, and read as the person's served day`, SERVED_WORDS.test(sentence) && servedDateFromStory(sentence) !== null);
for (const sentence of ["He was served on May 5, 2026.", "I served my ex on September 3, 2026.", "I handed the papers to the clerk on May 3, 2026."]) check(`5. control: "${sentence}" is never the person's served day`, servedDateFromStory(sentence) === null);

// 6. R53 (the owner, 27 Dec 2026, S3): the served paper has its own upload button, in the owner's words, typed a court form.
const titles = FIRST_PAGES.map((first) => first.title);
check("6. R53: S3's button reads \"Upload the Plaintiff's Claim you were served with\", word for word", servedPaperUploadLabel("Plaintiff’s Claim", titles) === "Upload the Plaintiff's Claim you were served with", String(servedPaperUploadLabel("Plaintiff’s Claim", titles)));
check("6. every official paper served (all three courts) gets its own button; another answer (\"other\") none", titles.every((title) => servedPaperUploadLabel(title, titles)?.startsWith("Upload the ")) && servedPaperUploadLabel("other", titles) === null);
const upload = fs.readFileSync("app/cases/_components/ServedPaperUpload.tsx", "utf8");
check("6. the Documents page draws the button in the served papers section, through the one upload path, typed a court form", /servedPaperUploadLabel\(papers\.title/.test(page) && /<ServedPaperUpload /.test(page) && /addCaseFile\(caseId, file/.test(upload) && /SERVED_PAPER_TYPE = "court-form"/.test(upload));

console.log(failures ? `\n${failures} check(s) failed.` : "\nThe court papers a person was served are kept in Documents as a court paper, never as evidence: every check passed.");
process.exit(failures ? 1 : 0);
