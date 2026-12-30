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
 *   4. the Documents page draws the block from servedPapersOf, above the evidence items, and builds no line of its own.
 *
 * What failure it catches: the served claim listed as evidence, or missing from Documents (the live test of 29 Dec 2026, item
 * 10), or a screen wording the papers' facts its own way.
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

console.log(failures ? `\n${failures} check(s) failed.` : "\nThe court papers a person was served are kept in Documents as a court paper, never as evidence: every check passed.");
process.exit(failures ? 1 : 0);
