/**
 * THE AMOUNT HOLDS TWO LABELLED VALUES, ONE OWNER (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-amount-one-owner.md).
 *
 * What it checks:
 *  1. The owner (caseFile/amounts.ts claimsOfStory / claimsOf): story 26 ("I sued my contractor ... for $3,000 ... his Defendant's
 *     Claim saying I owe him $1,800") holds the person's OWN claim $3,000 and the claim AGAINST them $1,800, each with its label;
 *     the offered amount is the own claim. The person only being sued holds just the claim against them (their one amount, shown
 *     as before), never the same figure twice; two different amounts in one role are unclear, so none.
 *  2. Every acceptance story: the amount offered for a story stating no own claim is unchanged in role (the claim against the
 *     person being sued), and a story with an own claim and a claim against holds both.
 *  3. Every screen that shows the amount (page 2, the case page, the printable file, the case snapshot) reads claimsOf and marks
 *     each value data-fact="amount" with data-claim="own" or "against"; the AI's facts text labels both.
 *  4. THE GUARD: prints "OWN-WAY PLACES: N of M" counted from the places table; the count may only shrink (OWN_WAY_CEILING).
 *  5. The claim's parts (amountBreakdownOf, memory fix 2 of 29 Dec 2026): "$N for/to" after the amount, "$N <what>" in brackets
 *     right after it, and "<what> for $N" in another sentence are each read; parts that do not add up, or an amount the story
 *     never states, give none (a wrong part would print in Form 7A's "worked out as follows").
 *  6. A part named without a figure (site owner, 29 Dec 2026, item 1): Priya's "what I paid to replace my TV" is asked on page 1
 *     in the owner's words, never of the person sued; the total is the sum ($1,959.99, replacing the reading's $640) and is
 *     never asked; Form 7A says "worked out as follows" with the three parts; nothing is summed before the figure is given.
 *  6b. The saved case's record (caseRecord.ts readCaseRecord: the strategy's and the law assistant's facts, the case page's
 *     recorded amount) reads the case file's sum through heldWordsOr, never the intake's older copy (Lane B, reg2b M-1).
 *  7. Changing the total when parts exist asks which part changed (step 2): ChangeAnswer.tsx asks with one box per part
 *     (amounts.ts heldClaimPartsOf); a changed part, the story's own figure included, is saved under its id and the total
 *     is their sum (claimPartsChangeOf); the parts and Form 7A follow; a box without a figure saves nothing.
 *
 * Failure it exists to catch: a case with two claims showing only one of them on every page (story 26: $1,800 on page 2, the case
 * page, the forms page, after Back and after refresh, where the answer key has $3,000).
 *
 * Run: npm run test:amount-one-owner
 */
import fs from "node:fs";
import { amountBreakdownOf, claimsOf, claimsOfStory, AMOUNT_AGAINST_LABEL, AMOUNT_PART_QUESTION_PREFIX, amountPartQuestionId, claimPartsOf, claimPartsChangeOf, heldClaimPartsOf } from "../../src/lib/case-system/caseFile/amounts";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFactsText, readCaseRecord } from "../../src/lib/case-system/caseRecord";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { AMOUNT_PART_QUESTION } from "../../src/lib/case-system/copy/flowCopy";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { claimReasonsOf } from "../../src/lib/case-system/forms/claimReasons";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { offeredAmount } from "../../src/lib/case-system/caseFile/storyOffers";
import { storyReadOf } from "../../src/lib/case-system/flow/storyStated";
import { journeysOf, DOC } from "../../tests/browser/acceptance/rules";
import type { Slot } from "../../src/lib/case-system/caseFile/caseFile";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(file, "utf8");
const journeys = journeysOf(read(DOC));
const story = (id: string) => journeys.find((journey) => journey.id === id)?.story ?? "";
const answered = (value: string): Slot => ({ state: "answered", value, confirmed: true });
const none: Slot = { state: "not-asked", confirmed: false };

// 1. The owner, on story 26.
const s26 = claimsOfStory(story("26"));
check("story 26: the own claim is $3,000", s26.own?.value === "$3,000", JSON.stringify(s26.own));
check("story 26: the claim against the person is $1,800", s26.against?.value === "$1,800", JSON.stringify(s26.against));
check("story 26: the amount offered is the own claim, not the claim against them", offeredAmount(story("26"), [])?.value === "$3,000", JSON.stringify(offeredAmount(story("26"), [])));
const held = claimsOf({ amount: answered("$3,000"), storyText: story("26") });
check("the case holds both, labelled: own $3,000, against $1,800", held.own === "$3,000" && held.against?.value === "$1,800" && AMOUNT_AGAINST_LABEL === "The claim against you", JSON.stringify(held));
// R4: the claim against the person is a suggestion with its source until they confirm it once (the Understood step's Yes), then held.
const offeredOnce = claimsOf({ amount: answered("$3,000"), storyText: story("26"), storyStated: { claimAgainst: { value: "$1,800", quote: "q" } } });
check("offered from the story, not confirmed yet", offeredOnce.against?.value === "$1,800" && offeredOnce.against.confirmed === false, JSON.stringify(offeredOnce));
const confirmedOnce = claimsOf({ amount: answered("$3,000"), storyText: story("26"), storyStated: {}, answers: { claimAgainst: "$1,800" } });
check("confirmed once: held, and never offered again", confirmedOnce.against?.confirmed === true && confirmedOnce.against.value === "$1,800", JSON.stringify(confirmedOnce));
const declined = claimsOf({ amount: answered("$3,000"), storyText: story("26"), storyStated: {} });
check("said \"No, that's not right\" (the flow offers it no more): not shown", declined.against === null, JSON.stringify(declined));
const flowRecord = storyReadOf({ storyText: story("26") } as unknown as Parameters<typeof storyReadOf>[0]);
check("the flow's reading offers the claim against the person once as a stated fact", (flowRecord as Record<string, { value: string } | undefined>).claimAgainst?.value === "$1,800");
check("the person being sued holds one amount, never the same figure twice", claimsOf({ amount: answered("$3,200"), storyText: story("5") }).against === null);
check("no amount held: nothing own, and the claim against them is not invented", claimsOf({ amount: none, storyText: story("26") }).own === "" && claimsOf({ amount: none, storyText: story("26") }).against === null);
check("no case file: nothing", claimsOf(null).own === "" && claimsOf(undefined).against === null);
check("two different amounts in one role are unclear, so none", claimsOfStory("Dana says I owe $500. Priya says I owe $900.").against === null);
// The checked reading's amount that is the claim against the person is never the person's own amount (live run, 7 Dec 2026).
const readAs = (value: string) => storyReadOf({ storyText: story("26"), readStated: { amount: { value, quote: value } } } as unknown as Parameters<typeof storyReadOf>[0]).amount?.value;
check("the reading's $1,800 for story 26 is replaced by the own claim $3,000", readAs("$1,800") === "$3,000", String(readAs("$1,800")));
check("a reading's amount that is not the claim against them is kept", readAs("$3,000") === "$3,000" && readAs("$2,500") === "$2,500");

// 2. Every acceptance story.
const bad: string[] = [];
for (const journey of journeys) {
  const claims = claimsOfStory(journey.story);
  const offered = offeredAmount(journey.story, [])?.value ?? "";
  // A story that states a claim against the person and the answer key says so: that amount is the case's amount (rule (x)).
  if (journey.claimedAgainst && !claims.own && offered.replace(/[^\d]/g, "") !== journey.claimedAgainst.replace(/[^\d]/g, "")) bad.push(`${journey.id}: offered ${offered}, the claim against them is ${journey.claimedAgainst}`);
  if (claims.own && claims.against && offered !== claims.own.value) bad.push(`${journey.id}: both claims stated, offered ${offered}, not the own ${claims.own.value}`);
}
check("every story keeps its amount's role (the claim against the person being sued; the own claim when both are stated)", bad.length === 0, bad.join("; "));

// 3. The screens.
// The Case file tab prints the case page's own lines (CaseFactsPanel printed; D2, round of 15 Dec 2026), so it draws no amount of its own.
const SCREENS = ["app/builder/_flow/CaseTogether.tsx", "app/cases/_components/CaseFilePanel.tsx", "app/builder/_components/IntelligenceOverviewPanel.tsx"];
check("the Case file tab prints the case page's amounts (CaseFactsPanel printed) and draws none of its own", /<CaseFactsPanel printed \/>/.test(read("app/cases/[id]/case-file/page.tsx")) && !/claimsOf\(|data-claim=/.test(read("app/cases/[id]/case-file/page.tsx")));
for (const screen of SCREENS) {
  // The case page's lines are worked out by its one lines function and drawn by the panel (review of 28 Dec 2026).
  const text = read(screen) + (screen === "app/cases/_components/CaseFilePanel.tsx" ? read("src/lib/case-system/caseFile/caseFilePanelLines.ts") : "");
  check(`${screen} reads claimsOf and marks both values (data-fact amount, data-claim own / against)`, text.includes("claimsOf(") && text.includes('data-claim="against"') || (text.includes("claimsOf(") && text.includes('"against"')), "");
  check(`${screen} marks the own amount`, text.includes('"own"'));
}
const record = read("src/lib/case-system/caseRecord.ts");
check("the AI's facts text labels both values", record.includes("The claim against them:") && record.includes("claimsOf("));

// 5. The claim's parts (amounts.ts amountBreakdownOf; memory fix 2, site owner, 29 Dec 2026): the three ways the stories give
// them, each read; and never a guess: parts that do not add up to the amount, or an amount the story never states, give none.
{
  const file = (amount: number, storyText: string) => ({ amount: { state: "answered", value: amount, confirmed: true } as Slot, storyText });
  const shown = (amount: number, storyText: string) => amountBreakdownOf(file(amount, storyText)).map((part) => `${part.figure} ${part.words}`).join(" | ");
  check("parts: \"$N for\" after the amount (T5's way)", shown(585, "I want $585: $165 for the tow and $420 for the rental car.") === "$165 for the tow | $420 for the rental car", shown(585, "I want $585: $165 for the tow and $420 for the rental car."));
  check("parts: \"$N to\" after the amount (T4)", shown(7150, "I want $7,150: $6,900 to rebuild the fence and $250 for the removal.") === "$6,900 to rebuild the fence | $250 for the removal", shown(7150, "I want $7,150: $6,900 to rebuild the fence and $250 for the removal."));
  check("parts: in brackets right after the amount (S4)", shown(6200, "I want $6,200 ($5,000 deposit and $1,200 extra), interest and costs.") === "$5,000 deposit | $1,200 extra", shown(6200, "I want $6,200 ($5,000 deposit and $1,200 extra), interest and costs."));
  const s2 = "Invoice 1041 for $2,400 was due April 30, 2026 and invoice 1052 for $1,850 was due May 31, 2026. I want $4,250 and costs.";
  check("parts: \"<what> for $N\" in another sentence, the amount stated (S2)", shown(4250, s2) === "$2,400 for Invoice 1041 | $1,850 for invoice 1052", shown(4250, s2));
  check("parts: none when they do not add up to the amount", shown(7000, "I want $7,000: $4,200 for the deposit and $2,000 for the rest.") === "" && shown(6200, "I want $6,200 ($5,000 deposit and $1,000 extra).") === "");
  check("parts: none from another sentence when the story never states the amount", shown(4250, "Invoice 1041 for $2,400 was due and invoice 1052 for $1,850 was due.") === "");
  check("parts: none with no amount held", amountBreakdownOf({ amount: none, storyText: s2 }).length === 0);
}

// 4. The places table, counted.
const placesPath = "docs/status/places/fix-amount-one-owner.md";
const rows = [...read(placesPath).matchAll(/^\| (\d+) \| ([^|]+?) \| /gm)].map((match) => match[2].trim());
const ownWay = rows.filter((state) => state === "OWN-WAY").length;
const OWN_WAY_CEILING = 2; // shrink-only: lower it when a place moves.
console.log(`OWN-WAY PLACES: ${ownWay} of ${rows.length}`);
check(`the own-way count may only shrink (ceiling ${OWN_WAY_CEILING}; lower it when it drops)`, ownWay === OWN_WAY_CEILING, `the table holds ${ownWay}`);

// 6. A part named without a figure (site owner, 29 Dec 2026, item 1 of the live Chrome test): Priya's own claim sentence.
{
  const PRIYA = "On October 2 I bought the same model of TV to replace the broken one. On November 2, 2026, I sent the company a demand letter by registered mail. I want back the $640 overcharge, the $420 dresser repair, and what I paid to replace my TV, plus interest.";
  const TV = amountPartQuestionId("what I paid to replace my TV");
  const caseWith = (answers: Record<string, string>, held: Record<string, unknown> = {}, where: "starting" | "served" = "starting") => caseFileOf({
    version: 1, flowId: "amount-parts", courtPath: "small-claims", revision: "amount-parts",
    sections: {
      situation: { record: where === "starting" ? { where: "starting", court: "small-claims", courtFrom: "choice" } : { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10", courtFrom: "choice" } },
      story: { text: PRIYA },
      builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-moving-company-damage-or-loss", ...answers }, storyHeld: held },
    },
  } as unknown as Checkpoint);
  const parts = claimPartsOf({ storyText: PRIYA });
  check("6. Priya's claim sentence: three parts, the TV without a figure; interest is not a part", parts.length === 3 && parts[2].amount === null && parts[2].words === "what I paid to replace my TV" && parts.every((part) => !/interest/i.test(part.words)), JSON.stringify(parts));
  check("6. the question is the owner's: \"How much did you pay to replace your TV?\"", AMOUNT_PART_QUESTION("what I paid to replace my TV") === "How much did you pay to replace your TV?", AMOUNT_PART_QUESTION("what I paid to replace my TV"));
  const before = missingFacts(caseWith({}), "questions");
  check("6. page 1 asks the TV's figure, in the owner's words, and does not ask a total", before.some((item) => item.field === TV && item.words === "How much did you pay to replace your TV?") && !before.some((item) => item.field === "sc-amount-claimed"), before.map((item) => item.field).join(", "));
  check("6. the person being sued is never asked a part", !missingFacts(caseWith({}, {}, "served"), "questions").some((item) => item.field.startsWith(AMOUNT_PART_QUESTION_PREFIX)));
  // The reading held $640 (the live run of 29 Dec): with the TV's figure given, the total is the sum, $1,959.99.
  const read640 = caseWith({ "sc-amount-claimed": "640", [TV]: "$899.99" }, { "sc-amount-claimed": { value: "640", quote: "I want back the $640 overcharge" } });
  check("6. the reading's $640 is replaced by the sum of the parts, $1,959.99, still waiting for \"Yes, this is right\"", read640.amount?.value === 1959.99 && Boolean(read640.amount?.storyPending), JSON.stringify(read640.amount));
  check("6. the parts are kept: $640, $420 and $899.99", amountBreakdownOf(read640).map((part) => part.amount).join(",") === "640,420,899.99", JSON.stringify(amountBreakdownOf(read640)));
  check("6. once answered the TV is not asked again", !missingFacts(read640, "questions").some((item) => item.field === TV));
  // No total read at all: the total is the sum, held from the story's claim sentence.
  const noRead = caseWith({ [TV]: "899.99" });
  check("6. no total read: the sum is held, from the claim sentence", noRead.amount?.state === "answered" && noRead.amount.value === 1959.99 && noRead.amount.source?.kind === "story", JSON.stringify(noRead.amount));
  // Form 7A: "worked out as follows", with the three parts, once confirmed.
  const confirmed = caseWith({ "sc-amount-claimed": "640", [TV]: "$899.99" });
  const reasons = claimReasonsOf(formContextOfFile(confirmed, []));
  check("6. Form 7A: \"I claim $1,959.99, worked out as follows\" with the TV's $899.99", /I claim \$1,959\.99, worked out as follows:.*\$899\.99/.test(reasons), reasons.slice(0, 300));
  // A total the person changed with Change is left as typed, and the parts no longer add up to it: none is printed under it.
  const changedFile = caseFileOf({ version: 1, flowId: "amount-parts", courtPath: "small-claims", revision: "amount-parts",
    sections: {
      situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } },
      story: { text: PRIYA },
      builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-moving-company-damage-or-loss", "sc-amount-claimed": "640", [TV]: "$899.99" } },
      caseFile: { changes: { amount: { state: "answered", value: "2000", at: "2026-12-29T15:00:00.000Z", seq: 1 } } },
    },
  } as unknown as Checkpoint);
  check("6. a total changed with Change stays as typed, and no part list that does not add up is printed under it", changedFile.amount?.value !== 1959.99 && amountBreakdownOf(changedFile).length === 0, `${JSON.stringify(changedFile.amount)} ${JSON.stringify(amountBreakdownOf(changedFile))}`);
  // 6b. The saved case's record (the strategy's and the law assistant's facts, the case page's recorded amount) reads the
  // case file's sum, never the intake's older copy (Lane B, reg2b M-1: "$1,060 plus what you paid to replace your TV").
  {
    // A saved checkpoint's ids are UUIDs (intakeCheckpoint.ts readCheckpoint).
    const ID = "00000000-0000-4000-8000-000000000b2b";
    const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
      sections: {
        situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } },
        story: { text: PRIYA },
        builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-moving-company-damage-or-loss", "sc-amount-claimed": "640", [TV]: "$899.99" } },
      } };
    const master = { intakeCheckpoint: checkpoint, intakeData: { courtPath: "small-claims", extra: { amountClaimed: "$640" } } };
    const saved = readCaseRecord(master, "small-claims");
    check("6b. the saved case's record holds the case file's sum, $1,959.99, not the intake's $640", saved.amount === "$1,959.99", saved.amount);
    check("6b. the AI's facts text (strategy, law assistant) says $1,959.99", /Amount: \$1,959\.99/.test(caseFactsText(saved)), caseFactsText(saved));
    // A case file holding no amount: the intake copy still serves.
    const bare = readCaseRecord({ intakeData: { courtPath: "small-claims", extra: { amountClaimed: "$640" } } }, "small-claims");
    check("6b. with no amount in the case file, the intake copy serves", bare.amount === "$640", bare.amount);
    // Every reader that takes the intake copy gives way to the case file through the one helper.
    for (const file of ["src/lib/case-system/caseRecord.ts", "app/builder/page.tsx"]) {
      const source = read(file);
      const calls = source.match(/recordedAmountOf\(/g)?.length ?? 0;
      const wrapped = source.match(/heldWordsOr\([^;\n]*recordedAmountOf\(/g)?.length ?? 0;
      check(`6b. ${file}: every recordedAmountOf call sits inside heldWordsOr`, calls === wrapped, `${wrapped} of ${calls}`);
    }
  }
  const unanswered = caseWith({ "sc-amount-claimed": "640" });
  check("6. with the TV not yet answered, nothing is summed and no parts are made up", unanswered.amount?.value === 640 && amountBreakdownOf(unanswered).length === 0, JSON.stringify(unanswered.amount));
}

// 7. Changing the total when parts exist asks which part changed (site owner, 29 Dec 2026, item 1, step 2).
{
  const PRIYA = "On October 2 I bought the same model of TV to replace the broken one. I want back the $640 overcharge, the $420 dresser repair, and what I paid to replace my TV, plus interest.";
  const TV = amountPartQuestionId("what I paid to replace my TV");
  const OVER = amountPartQuestionId("overcharge");
  const fileWith = (answers: Record<string, string>, change?: string) => caseFileOf({
    version: 1, flowId: "amount-change", courtPath: "small-claims", revision: "amount-change",
    sections: {
      situation: { record: { where: "starting", court: "small-claims", courtFrom: "choice" } },
      story: { text: PRIYA },
      builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-moving-company-damage-or-loss", "sc-amount-claimed": "640", ...answers } },
      ...(change ? { caseFile: { changes: { amount: { state: "answered", value: change, at: "2026-12-29T16:00:00.000Z", seq: 1 } } } } : {}),
    },
  } as unknown as Checkpoint);
  const held = heldClaimPartsOf(fileWith({ [TV]: "$899.99" }));
  check("7. Change on the amount has the three parts to ask about, each with its own id", held?.map((part) => part.id).join(",") === [OVER, amountPartQuestionId("dresser repair"), TV].join(","), JSON.stringify(held));
  if (held) {
    const unchanged = claimPartsChangeOf(held, {});
    check("7. every box left as it opened: nothing to save, the total still $1,959.99", !unchanged.changed && unchanged.total === 1959.99 && !unchanged.unreadable.length, JSON.stringify(unchanged));
    const tv = claimPartsChangeOf(held, { [TV]: "$950" });
    check("7. the TV changed to $950: only the TV is saved, the total is the sum, $2,010", JSON.stringify(tv.answers) === JSON.stringify({ [TV]: "$950" }) && tv.total === 2010, JSON.stringify(tv));
    check("7. a box without a figure saves nothing and names its part", claimPartsChangeOf(held, { [TV]: "about a thousand" }).unreadable.join() === "what I paid to replace my TV");
    // Saved as ChangeAnswer saves it: the parts' answers, then the total as their sum through the change path.
    const over = claimPartsChangeOf(held, { [OVER]: "$700" });
    const after = fileWith({ [TV]: "$899.99", ...over.answers }, String(over.total));
    check("7. the story's $640 overcharge changed to $700: the total is $2,019.99 and the three parts stay, the overcharge at $700", after.amount?.value === 2019.99 && amountBreakdownOf(after).map((part) => part.amount).join(",") === "700,420,899.99", `${JSON.stringify(after.amount)} ${JSON.stringify(amountBreakdownOf(after))}`);
    check("7. and Form 7A says so", /I claim \$2,019\.99, worked out as follows:.*\$700/.test(claimReasonsOf(formContextOfFile(after, []))));
  }
  check("7. with the TV not answered there are no parts to ask about: Change keeps its one box", heldClaimPartsOf(fileWith({})) === null);
  // The one Change control asks it, on every screen that changes the amount (page 2, the case page's review, the Case file).
  const control = fs.readFileSync("app/_components/ChangeAnswer.tsx", "utf8");
  check("7. ChangeAnswer.tsx, the one Change control, reads the parts from amounts.ts and saves their sum", /heldClaimPartsOf\(file\)/.test(control) && /claimPartsChangeOf\(parts, partTyped\)/.test(control) && /AMOUNT_PART_CHANGE_ASK/.test(control));
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll amount one-owner checks passed.");
process.exit(failures ? 1 : 0);
