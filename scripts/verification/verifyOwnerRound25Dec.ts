/**
 * test:owner-round-25dec — the screen rules of the owner's round of 25 Dec 2026 (live Chrome test of T5 on d44bf9b7) that the
 * saved-readings rows cannot see, each asserted as a property on T5's saved readings or in the source:
 *   2.  after "Continue with Small Claims", page 1 is scrolled to its top (CaseQuestions.tsx scrolls its own section into view
 *       when the heading takes the focus; tests/browser/flow-step-top.spec.ts checks it in a browser);
 *   7.  the drafted reasons are offered first: asked for as the form opens while none is chosen, "Use these reasons" the main
 *       (filled) button, and "You haven't chosen the drafted reasons yet." above the download while a checked draft is
 *       offered and not chosen (ReasonsDraft.tsx, FillFromCase.tsx, FilledForm.tsx);
 *   10. page 1 shows "Choose I'm not sure ..." only when it asks something; the person's own city and province held from the
 *       start carry the same "from your story" tag when the story gives them; the other name's label is "Other name you use
 *       (also known as)";
 *   11. the Overview's lines are grouped as page 2's are, in page 2's order, every line in a group (flow/reviewLines.ts
 *       caseFileGroupOf), the person's name the first line of "You";
 *   12. a person whose story says they are over 18 has "Not ticked: you said you are over 18." on their "Under 18" box, and a
 *       form's box counts leave out the court office boxes (forms/boxCounts.ts), as the preparation bar does.
 *
 *   1.  (and every saved story) the "Your story" draft holds every sentence of the person's story, in their words, with "My
 *       name is ..." and "I am suing ..." (forms/formContext.ts storyAsWrittenOf; recordDrafts.ts yourStoryOfRecord);
 *
 * Exists to catch: one of these rules undone by a later change to a screen the saved-readings harness does not draw (the
 * React components), or a new Overview line that lands in no group.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { caseFileGroupOf } from "../../src/lib/case-system/flow/reviewLines";
import { heldExtraLines } from "../../src/lib/case-system/caseFile/storyLines";
import { TOGETHER_GROUPS, ALSO_KNOWN_AS_LABEL, REASONS_DRAFT, FORMS_STEPS } from "../../src/lib/case-system/copy/flowCopy";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { readCheckpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { FORM_7A } from "../../src/lib/case-system/forms/maps/form7A";
import { boxCounts, listedBoxes } from "../../src/lib/case-system/forms/boxCounts";
import { storyGivesOwnDetail } from "../../src/lib/case-system/caseFile/storyOwnDetail";
import { flowCaseFileOf } from "../../src/lib/case-system/flow/flowCaseFile";
import { storySentences } from "../../src/lib/case-system/parties/parties";
import { personWordsOnly } from "../../src/lib/case-system/personWords";

const ROOT = path.resolve(__dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const t5 = savedStories().find((story) => story.id === "T5");
if (!t5) { console.log("FAIL  T5 is not in the saved readings"); process.exit(1); }

// 1. "Your story" keeps every sentence, for every saved story and reading.
{
  const lost: string[] = [];
  let stories = 0;
  for (const story of savedStories()) {
    for (const reading of story.readings) {
      const built = buildSavedCase(story, reading);
      const ctx = formContextOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims"), built.master);
      const written = (ctx.storyAsWritten ?? "").replace(/\s+/g, " ");
      const own = storySentences(personWordsOnly(ctx.held?.storyText ?? ctx.file.storyText ?? "", [])).map((sentence) => sentence.trim()).filter((sentence) => sentence && !/\?["'”’)]*$/.test(sentence));
      for (const sentence of own) if (!written.includes(sentence.replace(/\s+/g, " "))) lost.push(`${story.id}: ${sentence.slice(0, 80)}`);
      stories += 1;
    }
  }
  check(`1. "Your story" holds every sentence of the person's story (${stories} saved story readings)`, stories > 0 && lost.length === 0, lost.slice(0, 5).join(" | "));
  const t5Written = formContextOf(readCheckpoint(buildSavedCase(t5, t5.readings[0]).master.intakeCheckpoint, "small-claims"), buildSavedCase(t5, t5.readings[0]).master).storyAsWritten ?? "";
  check("1. T5's \"Your story\" starts with \"My name is\" and keeps \"I am suing\" before \"Its address is\"", t5Written.startsWith("My name is TEST Sophie Tremblay.") && t5Written.indexOf("I am suing") >= 0 && t5Written.indexOf("I am suing") < t5Written.indexOf("Its address is"));
}

// 2. Page 1 opens at its top.
{
  const source = read("app/builder/_flow/CaseQuestions.tsx");
  check("2. page 1 scrolls its own section to the top when its heading takes the focus (the focus never scrolls on its own)", /pageRef\.current\?\.scrollIntoView\(\{ block: "start"/.test(source) && /preventScroll: true/.test(source) && /ref=\{pageRef\}/.test(source));
}

// 7. The drafted reasons offered first.
{
  const draft = read("app/_components/ReasonsDraft.tsx");
  const fill = read("app/_components/FillFromCase.tsx");
  const form = read("app/_components/FilledForm.tsx");
  check("7. the draft is asked for as the form opens, once, while none is chosen", /useEffect\(\(\) => \{\s*if \(!shown \|\| chosen \|\| asked\.current\) return;\s*asked\.current = true;\s*void ask\(\);/.test(draft));
  check("7. \"Use these reasons\" is the main (filled) button, \"Keep my own words\" the plain one", /data-testid="reasons-draft-use".*className="[^"]*bg-\[#2f7d67\][^"]*text-white/.test(draft) && /data-testid="reasons-draft-keep".*className="[^"]*bg-white/.test(draft));
  check("7. the owner's words above the download, word for word, while a checked draft is offered and not chosen", REASONS_DRAFT.notChosenYet === "You haven't chosen the drafted reasons yet." && /onOffered\?\.\(Boolean\(offered\) && !chosen\)/.test(draft) && /offered \? REASONS_DRAFT\.notChosenYet : undefined/.test(fill) && /data-testid="filled-form-before-download"/.test(form));
}

// 10. Page 1.
{
  const questions = read("app/builder/_flow/CaseQuestions.tsx");
  const parties = read("app/_components/PartiesStep.tsx");
  check("10. \"Choose I'm not sure ...\" only when page 1 asks something", /\{fields\.length \? <p data-testid="case-questions-intro"[^>]*>\{CASE_QUESTIONS_INTRO\}<\/p> : null\}/.test(questions));
  check("10. the person's city and province held from the start carry the story tag when the story gives them (the tag is drawn by storyGivesStart, which asks the one case-file function)", /storyGivesStart\(party, detail\)(?: \|\| storyMarked\(party, detail\))? \? <><span data-testid="parties-detail-story-tag"[^>]*>\{storyNoteWithoutQuote\(\{ quote: "" \}\)\}/.test(parties) && /storyGivesOwnDetail\(storyFile, detail, party\.details\[detail\]\)/.test(parties));
  // The function itself, on each T5 reading (T5's story: "... in Ottawa, Ontario"): the held city and province the story gives
  // are tagged, the province by its code; a value the story does not give is not.
  const tags = t5.readings.map((reading) => {
    const built = buildSavedCase(t5, reading);
    // The file as page 1 reads it (PartiesStep.tsx: flowCaseFileOf, signed in), with the story's reading.
    const file = flowCaseFileOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims")!, built.master as never, true);
    return [storyGivesOwnDetail(file, "city", "Ottawa"), storyGivesOwnDetail(file, "province", "ON"), storyGivesOwnDetail(file, "province", "Ontario"), !storyGivesOwnDetail(file, "city", "Toronto"), !storyGivesOwnDetail(file, "street", "")];
  });
  check(`10. storyGivesOwnDetail tags T5's Ottawa and Ontario ("ON" too) and nothing the story does not give (${tags.length} readings)`, tags.length > 0 && tags.every((row) => row.every(Boolean)), JSON.stringify(tags));
  check("10. the other name's label, word for word, and no \"(if any)\" after its own brackets", ALSO_KNOWN_AS_LABEL.you === "Other name you use (also known as)" && /party\.you \? "" : ALSO_KNOWN_AS_LABEL\.ifAny/.test(parties));
}

// 11. The Overview grouped as page 2.
{
  const panel = read("app/cases/_components/CaseFilePanel.tsx");
  check("11. the Overview draws its lines in page 2's groups, in page 2's order, under page 2's headings", /TOGETHER_GROUPS\.filter\(\(group\) => rows\.some/.test(panel) && /\{group\.heading\}/.test(panel) && !/<dl data-testid=\{printed \? "case-file-facts"/.test(panel));
  const ids = new Set<string>(TOGETHER_GROUPS.map((group) => group.id));
  for (const [index, reading] of t5.readings.entries()) {
    const built = buildSavedCase(t5, reading);
    const lines = heldExtraLines(built.shown);
    const groups = lines.map((line) => caseFileGroupOf(line.fact, built.shown));
    const you = lines.filter((line, at) => groups[at] === "you");
    check(`11. T5 r${index + 1}: every Overview line is in one of page 2's groups; the person's name is the first line of "You"; witnesses and experts under "Witnesses and others"; the other side's phone under "The other side"`,
      groups.every((group) => ids.has(group)) && you[0]?.fact === "you:name"
        && lines.every((line, at) => !line.fact.startsWith("person:") || groups[at] === "people")
        && lines.every((line, at) => line.fact !== "otherParty:phone" || groups[at] === "other"),
      JSON.stringify(lines.map((line, at) => `${line.fact}=${groups[at]}`)));
  }
  check("11. a fact page 2 places is in page 2's group on the Overview (the amount in Money, the side in Court, what was tried in What happened)", caseFileGroupOf("amount", { parties: { list: [] } } as never) === "money" && caseFileGroupOf("side", { parties: { list: [] } } as never) === "court" && caseFileGroupOf("settlementEfforts", { parties: { list: [] } } as never) === "happened");
}

// 12. Forms.
{
  for (const [index, reading] of t5.readings.entries()) {
    const built = buildSavedCase(t5, reading);
    const ctx = formContextOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims"), built.master);
    const boxes = fillForm(FORM_7A, ctx);
    const plaintiff = boxes.find((box) => box.box === "Plaintiff under 18 years of age");
    check(`12. T5 r${index + 1}: the person said they are over 18: their "Under 18" box says "${FORM_BOX_WHY.saidOver18}"`, plaintiff?.state === "blank" && plaintiff.why === FORM_BOX_WHY.saidOver18, JSON.stringify(plaintiff));
    const counts = boxCounts(FORM_7A, ctx);
    const office = boxes.filter((box) => { const entry = FORM_7A.boxes[box.box]; return entry?.kind === "fill" && entry.courtOffice; });
    const all = boxes.filter((box) => box.state === "filled").length;
    check(`12. T5 r${index + 1}: Form 7A's box counts leave out its court office boxes (${office.length} on the form)`, office.length > 0 && counts.filled === all - office.filter((box) => box.state === "filled").length, JSON.stringify({ counts, all, office: office.map((box) => `${box.box}:${box.state}`) }));
  }
  // R16 and found 3 (Lane B's regression of 30 Dec 2026): a company's person-only box is never listed, and the opened form
  // shows the Forms list's own counts, from the one counter.
  {
    const built = buildSavedCase(t5, t5.readings[0]);
    const ctx = formContextOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims"), built.master);
    // T5's defendant as a company (M-1's TEST Rideau Movers Inc. on the live site), the way form7A.ts reads the defendant.
    const withCompany = { ...ctx, defendants: ctx.defendants.map((party, at) => (at === 0 ? { ...party, kind: "company" } : party)) } as typeof ctx;
    const all = fillForm(FORM_7A, withCompany);
    const notUsed = all.filter((box) => box.state === "blank" && box.why === FORM_BOX_WHY.notForCompany);
    const listed = listedBoxes(FORM_7A, withCompany);
    check("12. R16: a company defendant's under-18 box (and its other person-only boxes) is not listed on the opened Form 7A", notUsed.some((box) => box.box === "Defendant under 18 years of age") && !listed.some((box) => notUsed.some((gone) => gone.box === box.box)) && listed.length === all.length - notUsed.length, JSON.stringify({ notUsed: notUsed.map((box) => box.box), listed: listed.length, all: all.length }));
    check("12. R16: a person defendant's under-18 box is still listed, with its by-hand note", listedBoxes(FORM_7A, { ...ctx, defendants: ctx.defendants.map((party, at) => (at === 0 ? { ...party, kind: "person" } : party)) } as typeof ctx).some((box) => box.box === "Defendant under 18 years of age" && box.state === "blank" && box.why === FORM_BOX_WHY.underEighteenByHand));
    const counts = boxCounts(FORM_7A, withCompany);
    check("12. found 3: the Forms list line ends with the opened form's own counts, in the owner's words", FORMS_STEPS.line("7A", "Plaintiff's Claim", counts).endsWith(`, ${FORMS_STEPS.counts(counts)}`) && /^\d+ box(es)? filled, \d+ to fill by hand$/.test(FORMS_STEPS.counts(counts)), FORMS_STEPS.counts(counts));
    const filledForm = readFileSync(path.join(ROOT, "app/_components/FilledForm.tsx"), "utf8");
    check("12. found 3: the opened form draws listedBoxes and says boxCounts in FORMS_STEPS.counts, with no count of its own", /listedBoxes\(map, ctx\)/.test(filledForm) && /FORMS_STEPS\.counts\(counts\)/.test(filledForm) && /boxCounts\(map, ctx\)/.test(filledForm) && !/fillForm\(/.test(filledForm) && !/something from you/.test(filledForm));
  }
  check("12. the note's words are the owner's, word for word", FORM_BOX_WHY.saidOver18 === "Not ticked: you said you are over 18.");
}

if (failed) { console.log(`\n${failed} check(s) failed.`); process.exit(1); }
console.log("\nAll owner-round checks passed.");
