/**
 * A "CHANGE" OR "ADD IT" LINK TO PAGE 1 LANDS ON THE BOX IT NAMES (site owner, round of 18 Dec 2026, E2: "'Change' on
 * 'Their address' opens in place (T1 jumped to the top of page 1)"), checked without a browser.
 *
 * What it checks:
 *   1. pageAddress.ts: the case page's ?change= for a party names a page-1 box (changeQuestionOf: otherParty → the other
 *      party's own entry, parties → the Parties step; any other fact → none), and the other party's address ends in its
 *      anchor (#q-other-party).
 *   2. Every box a link can name is drawn: the Parties step (#q-parties), each question (#q-<question>), the story
 *      (#q-story, which "Add it" named with no box to land on), and the first other party's entry (#q-other-party).
 *   3. Every link to page 1 is built by pageOneHref, with no question or with one these boxes answer
 *      (questionOfFormFact, changeQuestionOf, or a question id constant such as KIND_QUESTION): none writes its own
 *      "#q-" address.
 *   4. Page 2's Change beside the other party's name and beside "Their address" lands on the other party's entry.
 *   5. The redirect from the builder to page 1 (SmallClaimsFlow.tsx) keeps the ?change= box.
 *   6. Page 1 goes to the box the address names, waiting for it to be drawn, and to its questions' heading only when the
 *      address names none or the box never comes.
 * What failure it exists to catch: a Change that opens page 1 at the top or at the questions' heading, because the
 * browser's own jump came before the boxes were drawn and the heading took over, or because the redirect dropped
 * ?change= (T1, the owner's Chrome test of 18 Dec 2026).
 */
import fs from "node:fs";
import path from "node:path";
import { OTHER_PARTY_QUESTION, changeQuestionOf, pageOneHref, questionAnchor } from "../../src/lib/case-system/flow/pageAddress";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { PAGE_ONE_STORY_IDS, pageOneStoryLines } from "../../src/lib/case-system/caseFile/flowAnswers";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { storyNoteWithoutQuote } from "../../src/lib/case-system/flow/storyNotes";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? `\n     ${detail}` : ""}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
// 1. The addresses.
check("1. ?change=otherParty names the other party's entry", changeQuestionOf("otherParty") === OTHER_PARTY_QUESTION);
check("1. ?change=parties names the Parties step", changeQuestionOf("parties") === "parties");
check("1. any other ?change= names no box (page 1 opens as it does)", changeQuestionOf("amount") === undefined && changeQuestionOf(null) === undefined && changeQuestionOf(undefined) === undefined);
check("1. the other party's address ends in its anchor", pageOneHref({ caseId: "c", flowId: null }, OTHER_PARTY_QUESTION).endsWith(`#${questionAnchor(OTHER_PARTY_QUESTION)}`));

// 2. The boxes.
const questions = read("app/builder/_flow/CaseQuestions.tsx");
const home = read("app/_components/HomeLocationGate.tsx");
const parties = read("app/_components/PartiesStep.tsx");
check("2. the Parties step is drawn as #q-parties", /id="q-parties"/.test(questions) && questionAnchor("parties") === "q-parties");
check("2. each question is drawn with its anchor", (questions.match(/id=\{questionAnchor\(field\)\}/g) ?? []).length >= 2);
check("2. the story box is drawn as #q-story", /id=\{questionAnchor\("story"\)\}/.test(home));
check("2. the first other party's entry is drawn as #q-other-party", /questionAnchor\(OTHER_PARTY_QUESTION\)/.test(parties) && /findIndex\(\(other\) => !other\.you\)/.test(parties));

// 3. Every link to page 1.
const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? (entry.name === "node_modules" || entry.name.startsWith(".") ? [] : walk(full)) : /\.tsx?$/.test(entry.name) ? [full] : [];
});
const files = [...walk("app"), ...walk(path.join("src", "lib"))];
const ownAnchors: string[] = [];
const badQuestions: string[] = [];
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  if (/["'`]\/\?path=small-claims[^"'`]*#q-/.test(source) || /href=["'`]#q-/.test(source)) ownAnchors.push(file);
  for (const call of source.matchAll(/pageOneHref\(at(?:,\s*([^)]*\)?))?\)/g)) {
    const question = (call[1] ?? "").trim();
    if (question && !/^questionOfFormFact\(/.test(question) && !/^[A-Z_]+_QUESTION$/.test(question) && !/^changeQuestionOf\(/.test(question)) badQuestions.push(`${file}: ${call[0]}`);
  }
}
check("3. no link writes its own #q- address", ownAnchors.length === 0, ownAnchors.join(" | "));
check("3. every page-1 link names no box, or one questionOfFormFact, changeQuestionOf or a question id constant (KIND_QUESTION, OTHER_PARTY_QUESTION) gives", badQuestions.length === 0, badQuestions.join(" | "));

// 4. Page 2's Change for the other party.
const together = read("app/builder/_flow/CaseTogether.tsx");
check("4. page 2's Change beside the other party's name lands on their entry", /data-testid="flow-review-change-otherParty" href=\{otherPartyHref\}/.test(together));
check("4. page 2's Change beside \"Their address\" lands on their entry", /href: otherPartyHref, testId: "flow-review-change-their-address"/.test(together) && /const otherPartyHref = pageOneHref\(at, OTHER_PARTY_QUESTION\)/.test(together));

// 5. The redirect.
const flow = read("app/builder/_flow/SmallClaimsFlow.tsx");
check("5. the builder's redirect to page 1 keeps the ?change= box", /pageOneHref\(at, changeQuestionOf\(address\.searchParams\.get\("change"\)\)\)/.test(flow));

// 6. Where page 1 goes on opening.
check("6. page 1 reads the address's box and waits for it to be drawn", /window\.location\.hash/.test(questions) && /document\.getElementById\(anchor\)/.test(questions) && /LAND_WAIT_MS/.test(questions));
// Branch runs 50448531629 and 50448533552: the box was reached once, then the page grew above it and it ended off screen.
// Item J of the owner's Chrome test of 28 Dec 2026 moved the loop into one shared helper (scrollFocus.ts), which page 2 uses
// for "Confirmed" too: asserted on the helper and on page 1 using it, whatever the loop is called.
{
  const helper = read("app/_components/scrollFocus.ts");
  check("6. page 1 keeps the box in view while the page settles, and the person's own scroll, touch, click or key ends that",
    /export function keepInView\(/.test(helper) && /"wheel", "touchstart", "pointerdown", "keydown"/.test(helper) &&
    /keepInView\([^)]*,\s*person\.theirs\)/.test(questions) && /const person = personMoves\(\)/.test(questions));
  check("6. page 2's \"Confirmed\" is kept in view the same way, until the person moves the page after the press", /keepInView\(\(\) => confirmedRef\.current,\s*press\.theirs\)/.test(read("app/builder/_flow/CaseTogether.tsx")));
  // 6c. R19 again (regression run reg7 of 1 Jan 2027): the keeping ended at 8 s, and the two stories pictured after 8 s (T5 at
  // 10.3 s, T4 at 8.9 s) showed the footer. The helper takes no time limit from its callers, and after its close watch it
  // still brings the block back each time the page changes size (a ResizeObserver on the body), until the person moves the
  // page or the caller stops it. Its scroll is instant: the html element's scroll-smooth turns "auto" into a smooth scroll.
  {
    const signature = /export function keepInView\(([^)]*)\)/.exec(helper)?.[1] ?? "";
    check("6c. R19: keepInView takes no time limit from its callers (only the block and the person's move)", signature !== "" && !/\bms\b|number/.test(signature), signature);
    check("6c. R19: after its close watch it brings the block back whenever the page changes size", /new ResizeObserver\(/.test(helper) && /\.observe\(document\.body\)/.test(helper));
    check("6c. R19: the keeping's scrolls are instant, never the page's smooth scroll", /scrollIntoView\(\{ behavior: "instant", block: "start" \}\)/.test(helper) && !/scrollIntoView\(\{ block: "start" \}\)/.test(helper));
  }
  // 6b. R19 (the regression runs of 30 Dec 2026: 3 of 6 stories left at the folded page's bottom with the card above the
  // window). The scroll must not wait on the saves: the press is noted before the first await, at module scope (a remount
  // during the saves keeps it), and the folded card appearing at any time after the press, before the person moves the page,
  // starts the scroll on its own.
  {
    const together = read("app/builder/_flow/CaseTogether.tsx");
    const confirm = /const confirmStory = async \(\) => \{([\s\S]*?)\n  \};/.exec(together)?.[1] ?? "";
    const pressedAt = confirm.indexOf("sincePress = personMoves()");
    const firstAwait = confirm.indexOf("await ");
    check("6b. R19: the press is noted before the confirm's first save is awaited", pressedAt >= 0 && firstAwait > pressedAt, `noted at ${pressedAt}, first await at ${firstAwait}`);
    check("6b. R19: the press is held at module scope, outside the component (a remount keeps it)", /\nlet sincePress\b[^\n]*= null;\n[\s\S]*export function WhatWeHave\(/.test(together));
    const effect = /const press = sincePress;([\s\S]*?)\}, \[storyConfirmedNow, folded\]\);/.exec(together)?.[1] ?? "";
    check("6b. R19: the folded card after the press starts the scroll, not only storyConfirmedNow, and no clock ends it",
      /if \(!\(storyConfirmedNow \|\| folded\) \|\| !press \|\| press\.theirs\(\)\) return;/.test(effect) && !/Date\.now\(\)/.test(effect));
  }
  // The owner's live Chrome test of 29 Dec 2026, item 2 (screenshots 36, 119, 120): a block scrolled to y = 0 lies under the
  // sticky header. Every scroll stops below it through one rule (globals.css scroll-padding-top), the helper measures from
  // there (headerClearance), and no element keeps its own header margin (a copy that would stack on the rule).
  const css = read("app/globals.css");
  const htmlRule = /(^|\n)html\s*\{([^}]*)\}/.exec(css)?.[2] ?? "";
  check("6. every scroll stops below the sticky header: the html rule holds scroll-padding-top of at least 5rem", (() => { const m = /scroll-padding-top:\s*([\d.]+)rem/.exec(htmlRule); return !!m && Number(m[1]) >= 5; })());
  check("6. keepInView measures from below the header (headerClearance), not from the window's top",
    /export function headerClearance\(/.test(helper) && /scrollPaddingTop/.test(helper) && /getBoundingClientRect\(\)\.top - headerClearance\(\)/.test(helper) && !/Math\.abs\(box\.getBoundingClientRect\(\)\.top\) >/.test(helper));
  const margins = walk("app").filter((f) => /\.tsx$/.test(f)).filter((f) => /\bscroll-mt-(?:1[6-9]|[2-9]\d)\b/.test(read(f)));
  check("6. no element keeps its own header-sized scroll margin (scroll-mt-16 or more)", margins.length === 0, margins.join(", "));
  check("6. negative control: a header-sized margin is found", /\bscroll-mt-(?:1[6-9]|[2-9]\d)\b/.test('className="scroll-mt-28"') && !/\bscroll-mt-(?:1[6-9]|[2-9]\d)\b/.test('className="scroll-mt-4"'));
}
check("6. page 1 goes to its heading only with no box named, or once the box never came", /if \(!anchor\) \{\s*toHeading\(\);\s*return /.test(questions) && /else toHeading\(\);/.test(questions));

// 7. The intake's start page opens at its top, no box given the cursor by itself (the owner's retest of test B and live test of
// L-1, 27 Dec 2026: "opened partway down, cursor in 'City or municipality'", reported fixed twice; the cause was this page,
// HomeLocationGate.tsx, which #956's search of app/builder missed).
{
  const opening = home.match(/useEffect\(\(\) => \{\s*if \(hydrated && path\)[^\n]*\n/)?.[0] ?? "";
  check("7. the start page's opening scrolls the window to its top", /window\.scrollTo\(\{ top: 0/.test(opening), opening);
  check("7. no box on the start page is given the cursor or scrolled to by itself as it opens (the reading's suggestion, after the person's press, may be)", !/scrollAndFocus\(cityRef|cityRef\.current\??\.focus|autoFocus/.test(home) && (home.match(/scrollAndFocus\(/g) ?? []).length <= 1);
}

// 8. Page 1 shows what the story already gave, the claim number first (retest of test B, item 3): S3's saved reading.
{
  const s3 = savedStories().find((story) => story.id === "S3");
  const built = s3 ? buildSavedCase(s3, s3.readings[s3.readings.length - 1], { confirm: false }) : null;
  const lines = built ? pageOneStoryLines(built.pageOne) : [];
  check("8. page 1's story lines for S3: the claim number first, then the court office", lines[0]?.fact === "sc-claim-number" && lines[0]?.words === "SC-26-00412" && lines.some((line) => line.fact === "sc-court-office"), JSON.stringify(lines));
  // Only which case it is (site owner, 27 Dec 2026: "Page 1 shows who and which case (parties, claim number, court office);
  // the money is shown and confirmed on page 2, so it isn't shown twice"). Over every saved story, so a new story cannot slip
  // a money line onto page 1; S3 is the control: page 2 still holds what they accept they owe as waiting.
  const pageOneFacts = savedStories().flatMap((story) => {
    const each = buildSavedCase(story, story.readings[story.readings.length - 1] ?? null, { confirm: false });
    return pageOneStoryLines(each.pageOne).map((line) => `${story.id}:${line.fact}`);
  });
  check("8. on every saved story page 1 shows only the claim number and the court office", pageOneFacts.every((fact) => PAGE_ONE_STORY_IDS.has(fact.split(":")[1])), JSON.stringify(pageOneFacts));
  const s3PageTwo = built ? reviewLines(built.pageOne).filter((line) => line.pending).map((line) => line.fact) : [];
  check("8. control: S3's page 2 still holds \"what they accept they owe\" as waiting, and page 1 does not show it", s3PageTwo.includes("sc-defendant-admission-payment") && !lines.some((line) => line.fact === "sc-defendant-admission-payment"), JSON.stringify(s3PageTwo));
  // The words come from the one owner of story notes (flow/storyNotes.ts; test:reading-stated check 21), never built on the page.
  check("8. page 1 draws them with the approved words, through the one story-note owner", /pageOneStoryLines\(record\)/.test(questions) && /storyNoteWithoutQuote\(record\?\.storyPendingAnswers\?\.\[line\.fact\]/.test(questions) && !/STORY_NOT_CONFIRMED/.test(questions) && /data-testid="case-questions-story-line"/.test(questions));
  check("8. those words read \"from your story, not yet confirmed\"", storyNoteWithoutQuote({ quote: "" }).includes("from your story, not yet confirmed"));
  const confirmed = s3 ? buildSavedCase(s3, s3.readings[s3.readings.length - 1]) : null;
  check("8. once page 2 confirms them, page 1 shows none as waiting", confirmed ? pageOneStoryLines(caseFileOfMaster(confirmed.master, "small-claims")).length === 0 : false);
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nEvery Change and Add it link to page 1 lands on the box it names.");
