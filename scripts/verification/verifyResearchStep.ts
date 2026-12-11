/**
 * The research step (src/lib/case-system/retrieval/researchStory.ts): the
 * model chooses the questions and reads the passages, and code decides what
 * counts as an answer.
 *
 * WHAT IT CATCHES:
 *   - An "answered" verdict whose quote is not in the passage it names, or
 *     names a passage that was never offered for that question, being
 *     treated as an answer (the model inventing support).
 *   - A claimed answer with no surviving quote not being searched again.
 *   - The second round not running for questions the reader could not
 *     answer, or its new passages not reaching the second reading.
 *   - Answering passages not coming first in what the analysis may cite.
 *   - A gap in the library ("not-in-library") not becoming a source request,
 *     or a source request appearing without a gap.
 *   - Another court's procedure being searched for this court.
 *   - Any failure (model error, bad JSON, timeout) blocking the analysis
 *     instead of returning nothing -- and a timeout after some reading
 *     throwing away what was already answered.
 *   - The story reaching the reading call or the embeddings (only the
 *     issue-spotting call may see it).
 *   - A model call without structured output, unaudited, or undeclared.
 *   - (walkthrough run 38525903567) a passage shown with no checked date.
 *
 * COSTS NOTHING: the model calls and embeddings are stubs; the built index is
 * read from disk.
 *
 * Run: npm run test:research-step
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { loadCorpusIndex, type Passage } from "../../src/lib/case-system/retrieval/corpusIndex";
import {
  parseIssues,
  parseReadResults,
  readingPrompt,
  researchStory,
  type ResearchIssue,
} from "../../src/lib/case-system/retrieval/researchStory";
import { researchStepEnabled } from "../../src/lib/content-library/phaseScope";
import { checkedOnShown, sourceCheckedOn } from "../../src/lib/content-library/sourceDisplay";
import { namedNumbers, namedProvisions, namedSource } from "../../src/lib/case-system/retrieval/namedProvisions";
import { ALL_EVERYONE } from "./switchStatesForTests";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (relative: string) => readFileSync(path.join(ROOT, relative), "utf8");

let failures = 0;
function check(name: string, ok: boolean, detail?: string) {
  if (ok) console.log(`  ok    ${name}`);
  else {
    failures += 1;
    console.log(`  FAIL  ${name}${detail ? `\n        ${detail}` : ""}`);
  }
}

const STORY =
  "i was hit by a city bus when i was waiting to cross at a cross walk and i dislocated my shoulder. i want to sue";

async function main() {
  console.log("\n1. Parsing the model's questions");
  const issues = parseIssues(
    JSON.stringify({
      issues: [
        { question: "Is notice required before suing over a vehicle injury?", queries: ["notice of intention to commence action bodily injury automobile", "notice of intention to commence action bodily injury automobile", "x"] },
        { question: "short", queries: ["limitation period"] },
        { question: "What is the limitation period for this claim?", queries: [] },
        ...Array.from({ length: 12 }, (_, n) => ({ question: `Question number ${n} about the law`, queries: [`search phrase ${n} words`] })),
      ],
    }),
  );
  check("a question needs words and at least one usable search phrase", !issues.some((issue) => issue.question === "short" || issue.queries.length === 0));
  check("duplicate and too-short phrases are dropped", issues[0]?.queries.length === 1);
  check("at most six questions", issues.length === 6);
  check("prose is not a list of questions", parseIssues("I think the issues are...").length === 0);

  const index = loadCorpusIndex(ROOT);
  if (!index) {
    console.log("  info  no built index here; the loop checks are skipped");
    finish();
    return;
  }

  // Real passages from the index, for the stubs to "find".
  const ids = index.meta.chunks.map(([id]) => id);
  const { readPassage } = await import("../../src/lib/case-system/retrieval/corpusIndex");
  const passageFor = (prefix: string) => {
    for (const id of ids) {
      if (!id.startsWith(prefix)) continue;
      const passage = readPassage(index, id, 0.5);
      if (passage) return passage;
    }
    return null;
  };
  const notice = (() => {
    for (const id of ids.filter((id) => id.startsWith("corpus:insurance-act:"))) {
      const passage = readPassage(index, id, 0.6);
      if (passage && /258\.3 \(1\)/.test(passage.pinpoint || "")) return passage;
    }
    return null;
  })();
  check("the index has the Insurance Act notice provision", Boolean(notice));
  if (!notice) {
    finish();
    return;
  }

  console.log("\n2. Code decides what counts as an answer");
  const twoIssues: ResearchIssue[] = [
    { id: "issue-1", question: "Is notice required before suing over a vehicle injury?", queries: ["notice of intention to commence action"] },
    { id: "issue-2", question: "What is the limitation period?", queries: ["basic limitation period"] },
  ];
  const other = passageFor("corpus:limitations-act-2002:")!;
  const offered = new Map<string, Passage[]>([
    ["issue-1", [notice]],
    ["issue-2", [other]],
  ]);
  const realQuote = "served written notice of the intention to commence the action on the defendant within 120 days";
  const verdicts = parseReadResults(
    {
      results: [
        { issueId: "issue-1", status: "answered", answers: [{ passageId: notice.id, quote: realQuote }, { passageId: other.id, quote: "a passage offered for another question" }] },
        { issueId: "issue-2", status: "answered", answers: [{ passageId: other.id, quote: "words that are not in the passage at all, invented" }] },
        { issueId: "issue-9", status: "answered", answers: [] },
      ],
    },
    twoIssues,
    offered,
  );
  const v1 = verdicts.find((v) => v.issueId === "issue-1");
  const v2 = verdicts.find((v) => v.issueId === "issue-2");
  check("a real quote from an offered passage is an answer", v1?.status === "answered" && v1.answers.length === 1);
  check("a passage offered for a different question does not count", !v1?.answers.some((a) => a.passageId === other.id));
  check("an invented quote is not an answer: the question is searched again", v2?.status === "search-again" && v2.answers.length === 0);
  check("an unknown question id is ignored", !verdicts.some((v) => v.issueId === "issue-9"));
  check("prose is not a verdict", parseReadResults("All answered.", twoIssues, offered).length === 0);

  console.log("\n3. The loop");
  const embedded: string[][] = [];
  const readCalls: { issues: string[]; prompt: string }[] = [];
  // Every query "means" the notice provision: the stub returns that
  // passage's own stored vector, so search finds it and its neighbours.
  const dims = index.meta.dimensions;
  const row = index.meta.chunks.findIndex(([id]) => id === notice.id);
  const noticeVector = Array.from(index.vectors.slice(row * dims, (row + 1) * dims));
  const embed = async (texts: string[]) => {
    embedded.push(texts);
    return texts.map(() => noticeVector);
  };
  const result = await researchStory(
    { story: STORY, courtPath: "small-claims", side: "plaintiff" },
    {
      index,
      spotIssues: async () => twoIssues,
      embed,
      readPassages: async (_input, asked, byIssue) => {
        // Each question is read in its own call.
        readCalls.push({ issues: asked.map((issue) => issue.id), prompt: readingPrompt(asked, byIssue) });
        const issue = asked[0];
        const round = readCalls.filter((call) => call.issues[0] === issue.id).length;
        if (issue.id === "issue-2") {
          // A law the library does not hold (the Highway Traffic Act, used here
          // first, was vendored on 2026-10-05 -- and a named law the library
          // holds is now looked up, which is checked below).
          return { results: [{ issueId: "issue-2", status: "not-in-library", missingLaw: "Snowmobile Trails Act, R.S.O. 1990, c. S.99, s. 4" }] };
        }
        if (round === 1) {
          return { results: [{ issueId: "issue-1", status: "search-again", queries: ["notice of intention to commence the action within 120 days"] }] };
        }
        // Round 2: answer issue-1 from a passage it was offered, quoting it.
        const passage = byIssue.get("issue-1")?.[0];
        return { results: [{ issueId: "issue-1", status: "answered", answers: passage ? [{ passageId: passage.id, quote: passage.text.slice(0, 60) }] : [] }] };
      },
    },
  );
  check("two rounds ran", result.rounds === 2, String(result.rounds));
  check("each question is read in its own call", readCalls.every((call) => call.issues.length === 1));
  check("the second round reads only the questions that asked for more", readCalls.slice(2).map((call) => call.issues.join()).join() === "issue-1");
  check("the second search used the reader's new phrases", embedded[1]?.[0] === "notice of intention to commence the action within 120 days");
  check("a question answered in round 2 is answered", result.findings.find((f) => f.issueId === "issue-1")?.status === "answered");
  check("a library gap becomes a source request", result.sourceRequests.join() === "Snowmobile Trails Act, R.S.O. 1990, c. S.99, s. 4");
  const answeringId = result.findings.find((f) => f.issueId === "issue-1")?.answeredBy[0]?.passageId;
  check("the answering passage comes first in what the analysis may cite", Boolean(answeringId) && result.items[0]?.id === answeringId);
  check("the story never reaches the embeddings", !embedded.flat().some((text) => text.includes("dislocated")));
  check("the story never reaches the reading call", !readCalls.some((call) => call.prompt.includes("dislocated")));
  check(
    "no other court's procedure is searched",
    !result.passages.some((passage) => /^(rules-of-civil-procedure|family-law-rules)$/.test(passage.sourceId)),
  );

  console.log("\n3b. A law named as missing that the library holds is looked up");
  check("numbers are read from a list", namedNumbers("Rules of Civil Procedure, R.R.O. 1990, Reg. 194, rules 61.04, 62.02 and 3.02").map((r) => r.number).join() === "61.04,62.02,3.02");
  check("an abbreviated section is read", namedNumbers("Insurance Act, R.S.O. 1990, c. I.8, s. 263 (1)").map((r) => `${r.number}(${r.sub ?? ""})`).join() === "263(1)");
  check("the title must be the whole title the index holds", namedSource(index, "Insurance Act, R.S.O. 1990, c. I.8, s. 263") === "insurance-act" && namedSource(index, "Snowmobile Trails Act, s. 4") === null);
  check("the named provision is found", namedProvisions(index, "Rules of Civil Procedure, R.R.O. 1990, Reg. 194, rule 61.04").some((p) => /^r\. 61\.04/.test(p.pinpoint ?? "")));
  const lookups: string[][] = [];
  const looked = await researchStory(
    { story: STORY, courtPath: "civil" },
    {
      index,
      spotIssues: async () => [{ id: "issue-1", question: "How long do I have to appeal to the Court of Appeal?", queries: ["appeal time limit"] }],
      embed,
      readPassages: async (_input, asked, byIssue) => {
        const offered = byIssue.get(asked[0].id) ?? [];
        lookups.push(offered.map((p) => p.pinpoint ?? ""));
        const rule = offered.find((p) => /^r\. 61\.04/.test(p.pinpoint ?? ""));
        if (!rule) return { results: [{ issueId: "issue-1", status: "not-in-library", missingLaw: "Rules of Civil Procedure, R.R.O. 1990, Reg. 194, rule 61.04" }] };
        return { results: [{ issueId: "issue-1", status: "answered", answers: [{ passageId: rule.id, quote: rule.text.slice(0, 80) }] }] };
      },
    },
  );
  check("the reader is shown the rule it named, and answers from it", looked.findings[0]?.status === "answered" && lookups.length === 2);
  check("so no source request is filed for a law the library holds", looked.sourceRequests.length === 0);

  console.log("\n4. Failure is harmless");
  const failed = await researchStory(
    { story: STORY, courtPath: "small-claims" },
    { index, spotIssues: async () => { throw new Error("model down"); }, embed, readPassages: async () => ({}) },
  );
  check("a model failure returns nothing, and does not throw", failed.items.length === 0 && failed.skipped === "error");
  const noIssues = await researchStory({ story: STORY, courtPath: "small-claims" }, { index, spotIssues: async () => [], embed, readPassages: async () => ({}) });
  check("no questions, nothing searched", noIssues.skipped === "no issues" && noIssues.items.length === 0);
  const garbage = await researchStory({ story: STORY, courtPath: "small-claims" }, { index, spotIssues: async () => twoIssues, embed, readPassages: async () => "not json" });
  check("an unreadable verdict leaves every question unanswered, with passages still offered", garbage.findings.every((f) => f.status === "not-found") && garbage.items.length > 0);

  // Out of time after some reading: the answered questions come back, not
  // nothing (coverage test, 2026-10-05: 17 of 148 stories lost all research
  // to a timeout that came after most of the reading was done).
  const slow = await researchStory(
    { story: STORY, courtPath: "small-claims" },
    {
      index,
      timeoutMs: 400,
      spotIssues: async () => twoIssues,
      embed,
      readPassages: async (_input, asked, byIssue) => {
        if (asked[0].id === "issue-2") return new Promise(() => undefined);
        const passage = byIssue.get("issue-1")?.[0];
        return { results: [{ issueId: "issue-1", status: "answered", answers: passage ? [{ passageId: passage.id, quote: passage.text.slice(0, 60) }] : [] }] };
      },
    },
  );
  check(
    "a timeout after some reading returns what was answered",
    slow.partial === true && slow.findings.find((f) => f.issueId === "issue-1")?.status === "answered" && slow.findings.find((f) => f.issueId === "issue-2")?.status === "not-found",
    JSON.stringify({ partial: slow.partial, skipped: slow.skipped, statuses: slow.findings.map((f) => f.status) }),
  );

  finish();
}

function finish() {
  console.log("\n5. Switches and wiring");
  check("on when its switch is \"everyone\"", researchStepEnabled(ALL_EVERYONE));
  check("the researchStep switch \"off\" turns it off", !researchStepEnabled({ ...ALL_EVERYONE, researchStep: "off" }));
  const module = read("src/lib/case-system/retrieval/researchStory.ts");
  check("every model call declares structured output", (module.match(/chat\.completions\.create\(/g) ?? []).length === 1 && module.includes('response_format: { type: "json_object" }'));
  check("model calls are audited", module.includes("withAiCallContext("));
  check("declared as a model call site", read("scripts/verification/verifyOutputGuard.ts").includes('"src/lib/case-system/retrieval/researchStory.ts"'));
  const brain = read("src/lib/case-system/intelligence/courtSimplifiedBrain.ts");
  check("the analysis uses the research step when it is on", /researchStepEnabled\(\)/.test(brain) && /researchStory\(/.test(brain));

  // Walkthrough run 38525903567: "What we looked into" passages showed no
  // checked date (CLAUDE.md s. 2). Every source the search can return has one,
  // the view carries it, and the panel shows it (old saved results too).
  console.log("\n6. Every passage shown carries its source's checked date");
  const index = JSON.parse(read("docs/sources/retrieval/corpus-index.json")) as { sources: Record<string, unknown>; chunks: [string, string][] };
  const undated = Object.keys(index.sources).filter((id) => !/^\d{4}-\d{2}-\d{2}$/.test(sourceCheckedOn(id) ?? ""));
  check(`every source in the search index has a checked date (${Object.keys(index.sources).length} sources)`, undated.length === 0, undated.slice(0, 8).join(", "));
  // Review of bee9daf: a result saved without a date never borrows today's
  // file date, which may be newer than the words it quoted.
  check("a passage without its date says 'checked date not recorded'", checkedOnShown({}) === "checked date not recorded" && checkedOnShown({ checkedOn: "2026-09-27" }) === "checked 2026-09-27");
  check("no date is read from a passage id any more", !/checkedOnForPassage/.test(read("src/lib/content-library/sourceDisplay.ts")));
  // The date the view carries is that of the file the passage text was cut from: a passage is used only if its hash still matches.
  check("the passages carrying the date are hash-checked against the saved file", /hash no longer matches the index/.test(read("src/lib/case-system/retrieval/corpusIndex.ts")));
  check("the findings view carries the date", /checkedOn = sourceCheckedOn\(passage\.sourceId\)/.test(read("src/lib/case-system/retrieval/findingsView.ts")));
  const panel = read("app/_components/ResearchPanel.tsx");
  check("the panel shows the checked date, or that none was recorded, beside each passage", /· \{checkedOnShown\(provision\)\}/.test(panel) && !/checkedOnForPassage/.test(panel));
  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

void main();
