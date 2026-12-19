/**
 * THE CHARTER CLAIM AGAINST POLICE, RE-TESTED (Chrome on the live site, 2026-10-26).
 *
 * Each fix sits in one shared piece; each check asserts its property, so a screen or path that
 * goes around the piece fails here:
 *   - the review shows only what fits the side and the claim, every field in written words
 *     (intakeReview.ts: ISSUE_ONLY, a field's own `when`, hasWrittenLabel);
 *   - the story suggests the kind of claim, the amount claimed and what they want (storyAnswers.ts,
 *     claimAmount.ts), never a badge number as money or an evidence letter's sender as the party;
 *   - "What we have so far" carries the story's own sentences for the injury, property, complaint,
 *     witness and lost pay, the badges, and the deadline counted as the next-step card counts it
 *     (caseFile/storyLines.ts, caseFile/stepDeadlines.ts);
 *   - the chat says library-owned topics in the library's words (retrieval/libraryOwned.ts): the
 *     Crown's 60-day notice always with who "the Crown" is and who answers for which police, and
 *     the simplified procedure as the amount card says it;
 *   - a decision is never the source for an Act's own words (retrieval/statuteEcho.ts);
 *   - the chat does not ask what the story answers, and says nothing of its own machinery
 *     (guided-assistant/answeredInStory.ts, through the real chat route);
 *   - a document card says a file was read only when it was (case-workspace/readStatus.ts);
 *   - "The law behind this" leads with the rules the research found (retrieval/lawBehind.ts);
 *   - the person is never asked the site's own screening question.
 *
 * Failure it exists to catch: each finding of courtsimplified-charter-test.md (2026-10-26).
 */
import fs from "node:fs";
import path from "node:path";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { hasWrittenLabel, reviewEntries, reviewQuestionField } from "../../src/lib/case-system/intakeReview";
import { situationSection } from "../../src/lib/case-system/situation/situation";
import { civilIssuesFromStory, goalFromStory, otherPartyFromStory } from "../../app/builder/_components/storyAnswers";
import { claimAmountFromStory, moneyMentions } from "../../src/lib/case-system/claimAmount";
import { caseFileOf, emptyCaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { storyLines } from "../../src/lib/case-system/caseFile/storyLines";
import { countedStepDeadlines } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { crownNoticeStatements, LIBRARY_CANNOT_ANSWER_POLICE_NOTICE, withLibraryOwned } from "../../src/lib/case-system/retrieval/libraryOwned";
import { amountNoteFor } from "../../src/lib/case-system/amountNotes";
import { courtWords, CJA_23_1_1_WORDS } from "../../app/builder/_components/StageAnswerPanel";
import { CJA_23_1_2_WORDS, isLeaveSentence, RCP_14_01_1_2_WORDS, RCP_14_01_1_3_WORDS } from "../../src/lib/content-library/leaveRuleWords";
import { SENTENCE_RULES } from "../../src/lib/content-library/sentenceRules";
import { loadCorpusIndex, readPassage, sourcePassages } from "../../src/lib/case-system/retrieval/corpusIndex";
import { provisionOf } from "../../src/lib/case-system/retrieval/explainProvision";
import { isStatuteWording, withoutStatuteEchoes } from "../../src/lib/case-system/retrieval/statuteEcho";
import { answeredInStory } from "../../src/lib/case-system/guided-assistant/answeredInStory";
import { readChip, readNote, readingStateOf, stillReading } from "../../src/lib/case-workspace/readStatus";
import { lawBehindThis } from "../../src/lib/case-system/retrieval/lawBehind";
import { chatReplies } from "./chatRouteHarness";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ROOT = path.resolve(import.meta.dirname, "..", "..");

export const CHARTER_STORY = "TEST story. On June 3, 2025 in Ottawa I was stopped by two officers of the TEST Capital Region Police Service, badges 4471 and 5520. They searched my backpack even though I clearly refused. They handcuffed me very tightly, did not tell me why, and refused to let me call a lawyer when I asked twice. They held me for about 3 hours and released me with no charges. They kept my phone for 6 weeks and it came back with a cracked screen. My left wrist was bruised and swollen, I saw a doctor on June 5 and missed 2 weeks of work ($2,640). I filed a police complaint in August 2025 and it was screened out in September with no reasons. I want to sue the police service and the two officers for violating my Charter rights (unreasonable search, arbitrary detention, not being told why and not getting a lawyer) and for the injury. I think about $75,000. I have my own timeline, the clinic note, the property receipt for my phone, a letter from my employer, my complaint letter and a witness who saw it.";

const ID = "00000000-0000-4000-8000-0000000c4a17";
const civil = (input: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: ID, courtPath: "civil", revision: ID, sections: { story: { text: CHARTER_STORY }, ...situationSection({ where: "starting", filed: "nothing" } as never), civil: { input } } });

async function main() {
  // ---- 1. The civil review shows only what fits, in words ----
  const empty = { humanRightsGrounds: "", discriminationFacts: "", accommodationRequests: "", governmentActor: "", publicDecisionOrConduct: "", institutionalFacts: "", privacyRecordsFacts: "", serviceDetails: "", damagesBreakdown: "", settlementEfforts: "", limitationDeadline: "", courtLocation: "", courtFileNumber: "", otherParty: "", issues: ["charter", "police-conduct"] };
  const entries = reviewEntries(civil(empty));
  const shown = (key: string) => entries.some((entry) => entry.field === key && entry.essential);
  check("a plaintiff is not asked when and how they were served", !shown("serviceDetails"));
  check("a Charter claim is not asked human-rights grounds, discrimination or accommodation", !["humanRightsGrounds", "discriminationFacts", "accommodationRequests"].some(shown));
  check("a Charter claim against police is asked about the public body", shown("governmentActor"));
  const allKeys = Object.keys(empty).concat(["yourName", "yourRole", "amountClaimed", "facts", "timeline", "evidence", "missingEvidence", "legalRemedy", "urgent", "documents", "caseStage"]);
  const unlabelled = allKeys.filter((key) => !hasWrittenLabel("civil", key) && !["facts"].includes(key));
  check("every civil field has written words for its label (none shown as its code name)", unlabelled.length === 0, unlabelled.join(", "));

  // ---- 2. The story's suggestions ----
  check("the kinds of claim the story names are suggested (Charter, police)", JSON.stringify(civilIssuesFromStory(CHARTER_STORY)?.value) === JSON.stringify(["charter", "police-conduct"]));
  check("the review ticks them as suggestions", JSON.stringify(reviewQuestionField("civil", "issues", civil({}))?.suggested) === JSON.stringify(["charter", "police-conduct"]));
  check("never a kind the words do not name (no assault from handcuffs, no negligence from an injury)", !civilIssuesFromStory(CHARTER_STORY)?.value.some((value) => ["intentional-tort", "negligence"].includes(value)));
  check("the amount claimed is $75,000, never the lost pay", claimAmountFromStory(CHARTER_STORY)?.value === "$75,000", JSON.stringify(claimAmountFromStory(CHARTER_STORY)));
  check("badge numbers are never money", !moneyMentions(CHARTER_STORY).some((mention) => mention.number === 4471 || mention.number === 5520));
  check("the civil review offers the amount from the story", reviewQuestionField("civil", "amountClaimed", civil({}))?.fromStory === "$75,000");
  check("what they want is offered from the story", /violating my Charter rights/.test(goalFromStory(CHARTER_STORY)?.value ?? ""));
  check("the review offers what they want", /violating my Charter rights/.test(reviewQuestionField("civil", "legalRemedy", civil({}))?.fromStory ?? ""));
  check("the party sued is the police service, never the employer whose letter is evidence", otherPartyFromStory(CHARTER_STORY)?.value === "The police service", JSON.stringify(otherPartyFromStory(CHARTER_STORY)));

  // ---- 3. What we have so far ----
  const lines = storyLines(CHARTER_STORY, emptyCaseFile(), false);
  const line = (fact: string) => lines.find((item) => item.fact === fact)?.value ?? "";
  check("who is sued, with the badges", /police service/i.test(line("otherParty")) && /4471 and 5520/.test(line("otherParty")), line("otherParty"));
  // Each fact in plain words, its sentence kept as the source (Charter re-test 27 Oct, root cause 1).
  const quote = (fact: string) => lines.find((item) => item.fact === fact)?.quote ?? "";
  check("the injury, in plain words, its sentence kept as the source", /^Left wrist bruised and swollen/.test(line("injury")) && /wrist was bruised and swollen/.test(quote("injury")), line("injury"));
  check("the phone", /cracked screen/.test(line("property")));
  check("the screened-out complaint", /screened out/.test(line("complaint")));
  check("the witness, just the witness (not the list of evidence)", /^A witness who saw it$/.test(line("witness")), line("witness"));
  check("the lost pay, the amount and the time", line("lostPay") === "$2,640 (2 weeks of work)" && /missed 2 weeks of work/.test(quote("lostPay")), line("lostPay"));
  const counted = countedStepDeadlines("civil:plaintiff:claim-drafted-not-issued", { "case-date-act-or-omission": "2025-06-03" });
  check("the deadline is counted as the next-step card counts it (June 3, 2027)", counted.some((deadline) => deadline.date === "2027-06-03"), JSON.stringify(counted));
  check("no deadline is counted without a saved step or date", countedStepDeadlines(null, { "case-date-act-or-omission": "2025-06-03" }).length === 0 && countedStepDeadlines("civil:plaintiff:claim-drafted-not-issued", {}).length === 0);
  const file = caseFileOf(civil({ issues: ["charter", "police-conduct", "government-public-authority", "intentional-tort", "negligence"] }));
  check("the kind of claim is held as the options chosen (shown in words by the panel)", Array.isArray(file.claimKind.value));

  // ---- 4. The chat's library-owned topics ----
  const modelSaid = [
    { text: "Before suing, you must serve a notice of claim on the Crown at least 60 days before starting the proceeding.", sources: [] },
    { text: "A $75,000 damages-only action in the Superior Court must follow simplified procedure under Rule 76.", sources: [] },
    { text: "A police service board may be sued in its own name.", sources: [] },
  ];
  const owned = withLibraryOwned(modelSaid);
  const ownedText = owned.map((statement) => statement.text).join("\n");
  check("the Crown's notice is never in the model's words", !owned.some((statement) => statement.text === modelSaid[0].text));
  check("the Crown's notice always says who the Crown is (CLPA s. 1)", /‘Crown’ means the Crown in right of Ontario/.test(ownedText), ownedText);
  // Site owner, 2026-10-26: every sentence is the statute's own words with its section, no paraphrase.
  const crownSentences = crownNoticeStatements().filter((statement) => statement.text !== LIBRARY_CANNOT_ANSWER_POLICE_NOTICE);
  check("every Crown-notice sentence is an Act's words, quoted, with its section", crownSentences.every((statement) => /^“[^”]+” \([^)]*, s\. [\d ()]+\)$/.test(statement.text)), crownSentences.map((statement) => statement.text).join("\n      "));
  check("and those words are the checked citation's, nothing added", crownSentences.every((statement) => statement.sources.length === 1 && statement.text.startsWith(`“${statement.sources[0].quote.replace(/"([^"]+)"/g, "‘$1’")}”`)));
  // Jason, 2026-10-27, option (b): the Act's own heading for s. 18 sits right above the s. 18 (1) quote.
  const headingAt = crownSentences.findIndex((statement) => statement.text.startsWith("“Notice of claim for damages required”"));
  const ruleAt = crownSentences.findIndex((statement) => statement.sources[0]?.citation.endsWith(", s. 18 (1)"));
  check("the Act's heading for s. 18 is quoted directly above the s. 18 (1) words", headingAt >= 0 && ruleAt === headingAt + 1, crownSentences.map((statement) => statement.text.slice(0, 60)).join("\n      "));
  const actText = fs.readFileSync(path.join(ROOT, "docs/sources/corpus/crown-liability-and-proceedings-act-2019.txt"), "utf8");
  check("and the heading is the Act's own, word for word", /^Notice of claim for damages required\s*$/m.test(actText));
  // Jason, 2026-10-27: CanLII's metadata (its citator count) stays, under the court's own link, labelled as CanLII's.
  for (const file of ["app/_components/AppliedLawPanel.tsx", "app/_components/ResearchPanel.tsx"]) {
    const panel = fs.readFileSync(path.join(ROOT, file), "utf8");
    const info = panel.indexOf("<CanliiCaseInfo"), link = panel.indexOf("\"Read the decision\"");
    check(`${file}: CanLII's information sits below the court's own "Read the decision" link`, info > 0 && link > 0 && info > link);
  }
  const infoSource = fs.readFileSync(path.join(ROOT, "app/_components/CanliiCaseInfo.tsx"), "utf8");
  check("the CanLII line is labelled as CanLII information, and its citator count is still shown", /CanLII information:/.test(infoSource) && !/On CanLII:/.test(infoSource) && /cit/i.test(infoSource));
  check("the one other line says what the library cannot answer, and states no law", crownNoticeStatements().filter((statement) => !crownSentences.some((kept) => kept.text === statement.text)).length === 1);
  check("and who answers for the OPP and for a municipal police service (CSPA ss. 63 (1), 47 (1))", /Ontario Provincial Police/.test(ownedText) && /A police service board is liable/.test(ownedText));
  check("and says plainly what the library cannot answer about notice to a police board", /does not hold a rule that says whether notice is needed before suing a municipal police service board/.test(ownedText));
  check("every legal sentence it adds carries its source", owned.filter((statement) => /says:|means/.test(statement.text)).every((statement) => statement.sources.length > 0));
  // Site owner, 4 Dec 2026, decision 3: the library's sentence was our own paraphrase of r. 76.02 (1), not a reviewed
  // entry, so it is held; the model's "must follow" sentence is still never shown, and nothing stands in its place.
  check("simplified procedure: never the model's \"must\" sentence, and never the held paraphrase", !/simplified procedure/i.test(ownedText) && !owned.some((statement) => statement.text === modelSaid[1].text));
  check("anything else the model said is kept", owned.some((statement) => statement.text === modelSaid[2].text));

  // ---- 4b. The leave rule: the Act's own words with s. 23 (1.1), never a paraphrase (site owner, 2026-10-26) ----
  const ACT_23_1_1 = "An action that is within the Small Claims Court's jurisdiction shall not, despite subsection 11 (2), be commenced in the Superior Court of Justice except with leave of the Superior Court of Justice as provided in the rules of court.";
  const codeFiles: string[] = [];
  const walkCode = (dir: string) => { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) walkCode(full); else if (/\.tsx?$/.test(entry.name)) codeFiles.push(full); } };
  walkCode(path.join(ROOT, "src")); walkCode(path.join(ROOT, "app"));
  const PARAPHRASE = /(?:can only be started|cannot be started|shall not be started|can be started there only|started in the Superior Court only)[^."]*\bleave\b/i;
  const paraphrased = codeFiles.filter((file) => PARAPHRASE.test(fs.readFileSync(file, "utf8").replace(/const LEAVE_PARAPHRASE = [^\n]+/, "").replace(/export const LEAVE_SENTENCES[\s\S]*?\n\];/, ""))).map((file) => path.relative(ROOT, file));
  check("no code says the leave rule in its own words", paraphrased.length === 0, paraphrased.join(", "));
  const amount = amountNoteFor({ courtPath: "civil", stepId: "civil:plaintiff:claim-drafted-not-issued", recordedAmount: "$12,000" })?.text ?? "";
  check("the amount card gives the Act's words with s. 23 (1.1)", amount.includes(`Courts of Justice Act, s. 23 (1.1): “${ACT_23_1_1}”`), amount);
  const published = ["If your claim is within that limit, it can only be started in the Superior Court with that court's leave.", "A claim within that limit cannot be started in the Superior Court of Justice without that court's leave."];
  check("the published library's two sentences show as the Act's words on screen", published.every((sentence) => courtWords(`Before. ${sentence} After.`, "civil") === `Before. ${CJA_23_1_1_WORDS} After.`) && CJA_23_1_1_WORDS.includes(ACT_23_1_1));

  // Chrome, 28 Oct: "The law behind this" differed between two cases. It must come from the case's own
  // analysis (its research, one line per provision with the question it answers), never from whichever
  // chat question was asked last.
  const overview = fs.readFileSync(path.join(ROOT, "app/builder/_components/IntelligenceOverviewPanel.tsx"), "utf8");
  const lawRoute = fs.readFileSync(path.join(ROOT, "app/api/assistant/law/route.ts"), "utf8");
  check("the law box is the analysis's research, and the chat's law lookup never writes the case", /lawBehindThis\(analysis\.research\?\.findings \?\? \[\], analysis\.appliedLaw \?\? \[\]\)/.test(overview) && !/\.update\(|updateMasterResult|\.upsert\(|\.insert\(/.test(lawRoute));

  // Chrome, 28 Oct (owner): every leave sentence on the next-step screen is the Act's or the rule's own
  // words with its citation, or it goes; "A claim above it needs no such leave." is ours and goes.
  const library = JSON.parse(fs.readFileSync(path.join(ROOT, "src/lib/content-library/published/stageAnswers.published.json"), "utf8")) as { blocks: { stageId: string; whatsHappening?: string; whatToDoNext?: string; whatHappensAfter?: string }[] };
  const rules = fs.readFileSync(path.join(ROOT, "docs/sources/corpus/rules-of-civil-procedure.txt"), "utf8").replace(/\s+/g, " ");
  const LEAVE_WORDS = /\bleave\b[^.]*\b(?:without notice|interest of justice)\b|\b(?:without notice|interest of justice)\b[^.]*\bleave\b|needs no such leave|(?:within that limit|Small Claims Court's limits)[^.]*\bleave\b|Leave is not needed for a counterclaim/i;
  for (const block of library.blocks) for (const part of ["whatsHappening", "whatToDoNext", "whatHappensAfter"] as const) {
    const shown = courtWords(block[part] ?? "", "civil");
    const plain = shown.replace(/[A-Z][^:“”]*, (?:s\.|r\.) [\d.]+ \([\d.]+\): “[^”]*”/g, "");
    if (!LEAVE_WORDS.test(block[part] ?? "")) continue;
    check(`${block.stageId} (${part}): every leave sentence shown is the rule's own words with its citation`, !LEAVE_WORDS.test(plain) && !/needs no such leave/.test(shown), plain.slice(0, 300));
  }
  for (const words of [RCP_14_01_1_2_WORDS, RCP_14_01_1_3_WORDS]) {
    const quote = /“([^”]+)”/.exec(words)?.[1] ?? "";
    check(`the quote of ${words.slice(0, 40)} is the saved rule, word for word`, Boolean(quote) && rules.includes(quote.replace(/\s+/g, " ")), quote);
  }
  // Fresh reviewer, 28 Oct: the rules box under the paragraph printed the library's leave sentences again.
  const leaveRuleEntries = SENTENCE_RULES.filter((entry) => /leave|interest of justice/i.test(entry.sentence));
  check("the rules box never repeats a leave sentence the screen shows in the rule's own words", leaveRuleEntries.length > 0 && leaveRuleEntries.every((entry) => isLeaveSentence(entry.sentence)) && (fs.readFileSync(path.join(ROOT, "app/builder/_components/StageAnswerPanel.tsx"), "utf8").match(/!isLeaveSentence\(entry\.sentence\)/g) ?? []).length === 2);
  const cja = fs.readFileSync(path.join(ROOT, "docs/sources/corpus/cja-courts-of-justice-act.txt"), "utf8").replace(/\s+/g, " ");
  const quote12 = /“([^”]+)”/.exec(CJA_23_1_2_WORDS)?.[1] ?? "";
  check("s. 23 (1.2) is quoted word for word from the saved Act", Boolean(quote12) && cja.includes(quote12));
  const catalogue = ["src/lib/case-system/intake/civilClaimTypes.ts", "src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-1.ts"].map((file) => fs.readFileSync(path.join(ROOT, file), "utf8")).join("\n");
  check("no claim-type page says the leave rule in our words", !/without leave, a claim of \$50,000/.test(catalogue) && !/cannot be commenced in the Superior Court of Justice except with leave/.test(catalogue));
  // Fresh reviewer, 28 Oct: the questions from the law named the Act without its year, with the whole
  // passage's range, and their "why" never went through the reason check.
  const policing = loadCorpusIndex(ROOT);
  const board = policing ? sourcePassages(policing, "community-safety-and-policing-act").find((chunk) => /^s\. 49 /.test(String((chunk as { pinpoint?: string }).pinpoint))) : undefined;
  const boardPassage = policing && board ? readPassage(policing, (board as { id: string }).id, 1) : null;
  check("a question from the law names the Act by its own title, year included", Boolean(boardPassage) && provisionOf(boardPassage!).citation.startsWith("Community Safety and Policing Act, 2019,"), boardPassage ? provisionOf(boardPassage).citation : "(no passage)");
  const sourced = fs.readFileSync(path.join(ROOT, "src/lib/case-system/retrieval/sourcedQuestions.ts"), "utf8");
  check("and is cited to the quoted subsection, its why held to the reason check", /citationForQuote\(provisionOf\(item\.passage\)\.citation/.test(sourced) && /addsReason\(item\.why, \[item\.quote\]\)/.test(sourced));
  const notes = fs.readFileSync(path.join(ROOT, "src/lib/case-system/intake/civilClaimTypes.ts"), "utf8");
  check("the civil claim-type notes quote r. 14.01.1 (2) and (3), never say them in our words", !/a motion for leave " \+\s*"under s\. 23\(1\.1\) may be made without notice/.test(notes) && (notes.match(/r\. 14\.01\.1 \(3\): “The court may grant leave under subsection/g) ?? []).length === 2);

  // ---- 5. A decision is not the source for an Act's words ----
  const charterNine = "Everyone has the right not to be arbitrarily detained or imprisoned.";
  check("Charter s. 9's words are an Act's words", isStatuteWording(charterNine));
  const echoes = withoutStatuteEchoes([
    { text: "Section 9 protects against arbitrary detention.", sources: [{ kind: "decision" as const, quote: charterNine }] },
    { text: "Section 9 protects against arbitrary detention (Charter).", sources: [{ kind: "legislation" as const, quote: charterNine }, { kind: "decision" as const, quote: charterNine }] },
  ]);
  check("a statement whose only source is a decision quoting an Act is not shown", echoes.dropped.length === 1 && echoes.kept.length === 1);
  check("a statement keeps the Act and loses the decision quoting it", echoes.kept[0]?.sources.length === 1 && echoes.kept[0]?.sources[0].kind === "legislation");
  check("a decision's own reasoning is kept as a source", !isStatuteWording("the detention was arbitrary because the officer acted on a hunch and nothing more than that"));

  // ---- 6. The chat ----
  check("the chat does not ask which public actor when the story names the police", answeredInStory("Which public actor is involved?", CHARTER_STORY));
  check("it still asks when the story names none", !answeredInStory("Which public actor is involved?", "My neighbour's dog bit me in June."));
  const replies = await chatReplies("civil", CHARTER_STORY, ["Who do I name, do I need to give notice, will I get $75,000?", "What should I gather first?"], { issues: ["charter", "police-conduct", "government-public-authority"] });
  const said = replies.join("\n");
  check("the chat never asks which public actor is involved", !/Which public actor is involved/i.test(said), said.slice(0, 300));
  check("the chat says nothing of a reasoning profile", !/reasoning profile/i.test(said));
  const engine = fs.readFileSync(path.join(ROOT, "src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts"), "utf8");
  check("the question's reason is in plain words", !/This follows the reasoning profile for/.test(engine));
  const chat = fs.readFileSync(path.join(ROOT, "app/builder/_components/CourtAssistantChat.tsx"), "utf8");
  check("the chat's own labels are plain words", !/Ask Case Partner|helps organize litigation information/.test(chat));

  // ---- 7. Document cards ----
  // A file not read says so: it is still being read (the shared note's "Still reading ...", owner 18 Dec 2026) or could not be
  // read ("We couldn't read this ..."), never that it was read.
  check("a file not read says so", stillReading(readingStateOf("pending", null)) && stillReading(readingStateOf(undefined, null)) && readingStateOf("failed", null) === "could-not-read" && readNote("pending") === null && readNote(undefined) === null);
  check("only a read file says it was read", (readNote("done") ?? "").startsWith("The site read the text of this file") && !/on this device/.test(readNote("done") ?? "") && readNote("failed") === null && readNote("skipped") === null);
  check("the chip never says waiting for a read that is not coming", readChip("pending") === "Not read yet");
  const appFiles: string[] = [];
  const walk = (dir: string) => { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) walk(full); else if (/\.tsx?$/.test(entry.name)) appFiles.push(full); } };
  walk(path.join(ROOT, "app"));
  const bypass = appFiles.filter((file) => /The site read the text of this file|Read from the document itself/.test(fs.readFileSync(file, "utf8"))).map((file) => path.relative(ROOT, file));
  check("no screen words a file's read status itself (readStatus.ts is the one place)", bypass.length === 0, bypass.join(", "));

  // ---- 8. The law behind this ----
  const provision = (id: string, citation: string) => ({ id, label: `Legislation: ${citation}`, citation, text: "", sourceUrl: "https://example.invalid", quote: "" });
  const law = lawBehindThis([
    { question: "Was the search reasonable?", status: "answered", provisions: [provision("charter-8", "Charter, s. 8")] },
    { question: "Was the detention arbitrary?", status: "answered", provisions: [provision("charter-9", "Charter, s. 9"), provision("ward", "Vancouver (City) v. Ward, 2010 SCC 27")] },
    { question: "Who is liable for the officers?", status: "answered", provisions: [provision("cspa-47", "CSPA, s. 47 (1)")] },
  ], [provision("cspa-158", "CSPA, s. 158 (3)-(5)") as never]);
  check("the box leads with the rules the research found", JSON.stringify(law.lines.map((item) => item.id)) === JSON.stringify(["charter-8", "charter-9", "cspa-47", "ward"]), JSON.stringify(law.lines.map((item) => item.id)));
  check("other law the analysis rests on still follows", law.quoted.some((item) => item.id === "cspa-158"));
  const panel = fs.readFileSync(path.join(ROOT, "app/builder/_components/IntelligenceOverviewPanel.tsx"), "utf8");
  check("the overview takes the box from lawBehindThis", /lawBehindThis\(/.test(panel) && !/lawNotAlreadyShown/.test(panel));

  // ---- 9. The site's own question is not put to the person ----
  const brain = fs.readFileSync(path.join(ROOT, "src/lib/case-system/intelligence/courtSimplifiedBrain.ts"), "utf8");
  check("no \"Does this claim require leave, notice, or a public-authority screening step?\" for the person", !/^\s*\? "Does this claim require leave, notice, or a public-authority screening step\?"/m.test(brain));

  // ---- 10. Feedback ----
  const gate = fs.readFileSync(path.join(ROOT, "app/_components/HomeLocationGate.tsx"), "utf8");
  check("Update with my answers never returns silently while a reading runs", /async function updateWithAnswers\(/.test(gate) && !/async function updateWithAnswers\([^)]*\)\s*\{\s*if \(requestRef\.current\.pending/.test(gate));
  const stepPanel = fs.readFileSync(path.join(ROOT, "app/builder/_components/StageAnswerPanel.tsx"), "utf8");
  // Charter re-test 2026-10-26 needed a second "Count my deadline" press for a story date. Check 21 (site owner, 11 Dec
  // 2026) stops counting an unconfirmed story date, so what holds now: its Yes counts it at once (countDeadline loads), with
  // no second press. (Its conditional is said only where the case file holds the day: test:if-right-deadline 12.)
  check("a story date's Yes counts it at once (no second press)", /async function countDeadline\([\s\S]{0,2000}void load\(stageId, factsForStep\(stageId, municipality\), next\);/.test(stepPanel));
  // And the Yes is what calls it: the story date's offer counts the date in its own onUse, not on a later press.
  check("the story date's Yes calls countDeadline", /testId=\{`stage-answer-date-suggestion-\$\{question\.id\}`\}[\s\S]{0,400}onUse=\{\(\) => \{[\s\S]{0,300}void countDeadline\(/.test(stepPanel));

  console.log(failures ? `\n${failures} failure(s)` : "\nall passed");
  process.exitCode = failures ? 1 : 0;
}

void main();
