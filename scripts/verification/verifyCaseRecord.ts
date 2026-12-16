/**
 * The case record reads every fact from wherever the intake that wrote it put
 * it, a confirmed answer wins over an intake one, and the pages read it
 * instead of asking again. Master plan Phase 1 (docs/MASTER_PLAN.md).
 *
 * WHY (2026-10-07). The Phase 1 inventory found the builder reading filed
 * documents from a key that does not exist (so most cases saved no filing
 * facts and the timeline said "not enough recorded"), the Forms page asking
 * "Are you responding to a Plaintiff's Claim?" of a recorded defendant, a
 * re-save erasing the Forms answers, the Deadlines view counting nothing
 * until a step was picked by hand, and a returning user re-confirming their
 * stage on every re-run.
 *
 * WHAT IT CATCHES:
 *   - a documents list missed in any of the three places intakes write it;
 *   - the side read wrongly, or an intake answer beating a confirmed one;
 *   - a guided date lost, or beating a date confirmed on the case page;
 *   - a Forms suggestion that the question does not offer, or one made
 *     without a recorded fact behind it;
 *   - the Forms page asking what the confirmed stage or the step the case
 *     pages show already answers ("started by Notice of Action?" after
 *     "I have not filed anything yet"; "which motion document set?" on the
 *     motion-to-change step), or a suggested step's answer kept unconfirmed;
 *   - a page or route going back to its own reading of these facts: the
 *     overview's stage, the drafts' story, family answers given after a save;
 *   - a court day's time lost on a screen (round of 15 Dec 2026, C3): T2's
 *     conference "1:30", then "1:30 p.m." after a Change, beside its day on the
 *     Timeline, the Case file, "What we have so far" and the next-step card.
 *
 * COSTS NOTHING: pure functions and source reads.
 *
 * Run: npm run test:case-record
 */

import { formatForCourt, formatForPerson } from "../../src/lib/case-system/dates";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { caseFactsText, dayWithTime, documentsOf, keyDatesOf, readCaseRecord, recordedDateAnswers, storedIntakeValues } from "../../src/lib/case-system/caseRecord";
import { timeBesideDay } from "../../src/lib/case-system/dates";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { recordDates, yourStoryOfRecord } from "../../src/lib/case-system/drafts/recordDrafts";
import { timelineCountWords } from "../../src/lib/case-system/copy/caseWords";
import { suggestApplicability } from "../../src/lib/case-system/forms/applicabilitySuggestions";
import { stepNamedInStory, suggestedStageFor } from "../../src/lib/case-system/stage-map/suggestedStep";
import { caseStepFor, stepOfCase } from "../../src/lib/case-system/caseStep";
import { practicalFor } from "../../src/lib/content-library/nextStepPractical";
import { caseDateAnswers } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { CASE_FILE_SECTION, caseFileTimes, oneMoment, sameMomentAs, slotText, withChange, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { keyDateLines } from "../../app/cases/_components/keyDateLines";
import { keyDateLabel } from "../../app/builder/_components/StageAnswerPanel";
import { DATE_QUESTION_FACT, FACT_LABEL, factLabel } from "../../src/lib/case-system/copy/factLabels";
import { allDateQuestions } from "../../src/lib/case-system/casePosition";
import { updateMasterResult } from "../../src/lib/case-system/updateCaseRecord";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`ok    ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

// ---- documents, wherever they were written ---------------------------------
const served = "plaintiffs-claim";
check("Small Claims extra.filedDocuments", documentsOf({ extra: { filedDocuments: [served] } }).length === 1);
check("civil extra.documents", documentsOf({ extra: { documents: ["Statement of Claim already filed / served"] } }).length === 1);
check("civil civilInput.documents", documentsOf({ extra: { civilInput: { documents: ["x"] } } }).length === 1);
check("nothing recorded", documentsOf({ extra: {} }).length === 0);

// ---- side ------------------------------------------------------------------
const side = (master: unknown) => readCaseRecord(master, "small-claims").side;
check("a recorded defendant is responding", side({ intakeData: { extra: { yourRole: "Defendant / responding party" } } })?.value === "responding");
check("a family applicant is starting", readCaseRecord({ intakeData: { extra: { yourRole: "applicant" } } }, "family").side?.value === "bringing");
check(
  "a confirmed stage wins over the intake's role",
  side({ position: { confirmedStage: "responding" }, intakeData: { extra: { yourRole: "Plaintiff / claimant" } } })?.source === "confirmed",
);
check("no role, no stage: unknown, not guessed", side({ intakeData: { extra: {} } }) === null);

// ---- dates -----------------------------------------------------------------
const record = readCaseRecord(
  {
    position: { dateAnswers: { "sc-date-claim-served": "2026-09-20" } },
    intakeAnswers: [
      { questionId: "sc-date-claim-served", answerText: "September 18, 2026" },
      { questionId: "sc-date-injury", answerText: "January 13, 2025" },
    ],
  },
  "small-claims",
);
check("a date confirmed on the case page wins", record.dates["sc-date-claim-served"]?.value === "2026-09-20");
check("a guided date is kept", record.dates["sc-date-injury"]?.value === "2025-01-13" && record.dates["sc-date-injury"].source === "guided");
check("the record gives every date as an answer", Object.keys(recordedDateAnswers(record)).length >= 2);

// Every date the case holds (round of 10 Dec 2026, Part 1.2): T2's Timeline "Key dates" listed only the day served while the
// case held its issued, defence and conference dates as answers in the case file (Page 1's questions). record.dates (the
// Timeline's key dates, the offered steps, the AI's case facts) is the owner's list: the days the deadlines count from.
{
  const FLOW = "00000000-0000-4000-8000-000000001202";
  const t2 = {
    intakeCheckpoint: { version: 1, flowId: FLOW, courtPath: "small-claims", revision: FLOW, sections: {
      situation: { record: { where: "served", court: "small-claims" } },
      builder: { initialAnswers: {
        "sc-date-claim-issued": "November 6, 2026",
        "sc-date-defence-filed": "December 2, 2026",
        "sc-date-settlement-conference": "February 9, 2027 at 1:30 p.m.",
      } },
    } },
    position: { dateAnswers: { "sc-date-claim-served": "2026-11-13" } },
  };
  const t2Record = readCaseRecord(t2, "small-claims");
  const held = recordedDateAnswers(t2Record);
  const want: Record<string, string> = { "sc-date-claim-issued": "2026-11-06", "sc-date-claim-served": "2026-11-13", "sc-date-defence-filed": "2026-12-02", "sc-date-settlement-conference": "2027-02-09" };
  check("T2: the record lists every date the case holds (issued, served, defence filed, settlement conference)", Object.entries(want).every(([id, day]) => held[id] === day), JSON.stringify(held));
  // Every day the deadlines count from is listed, under that question or its twin (one moment, one line).
  const counted = caseDateAnswers(t2, "small-claims");
  const listedFor = (id: string, day: string) => sameMomentAs(id).some((twin) => held[twin] === day);
  check("T2: every day the deadlines count from (caseDateAnswers) is in the record, each moment once", Object.entries(counted).every(([id, day]) => listedFor(id, day)) && sameMomentAs("sc-date-defence-filed").filter((id) => id in held).length === 1, `${JSON.stringify(held)} vs ${JSON.stringify(counted)}`);
  check("T2: the defence filed day is listed under the court's own question (Small Claims)", "sc-date-defence-filed" in held && !("case-date-own-defence-delivered" in held));
  check("T2: a date saved on the step page is the person's (Saved to your case); one answered elsewhere is from their answers", t2Record.dates["sc-date-claim-served"]?.source === "confirmed" && t2Record.dates["sc-date-claim-issued"]?.source === "guided");

  // Civil (review of Part 1.2): the defence day the person saved on the civil step page stays under that question, marked
  // saved, never moved to the Small Claims twin; and a twin from the guided answers is not listed a second time.
  const civil = readCaseRecord({ position: { dateAnswers: { "case-date-own-defence-delivered": "2026-12-02" } } }, "civil");
  check("civil: a saved defence day stays under the civil question, saved, listed once", civil.dates["case-date-own-defence-delivered"]?.value === "2026-12-02" && civil.dates["case-date-own-defence-delivered"].source === "confirmed" && !("sc-date-defence-filed" in civil.dates), JSON.stringify(civil.dates));
  const guidedTwin = readCaseRecord({ ...t2, intakeAnswers: [{ questionId: "case-date-own-defence-delivered", answerText: "December 2, 2026" }] }, "small-claims");
  check("a twin from the guided answers holding the same day is not listed again", sameMomentAs("sc-date-defence-filed").filter((id) => id in guidedTwin.dates).length === 1, JSON.stringify(Object.keys(guidedTwin.dates)));
  // The conference time (Part 1.2, second half: "Hold the conference time and show it"): held beside its day, shown on the
  // Timeline's key dates and in the AI's case facts; a day without a time, or one changed since, shows none.
  const conference = t2Record.dates["sc-date-settlement-conference"];
  check("T2: the settlement conference keeps its time", conference?.time === "1:30 p.m.", JSON.stringify(conference));
  // Part 1.3 (round of 10 Dec 2026): the Overview's Timeline card said "0 steps recorded" while the Timeline tab listed T2's
  // four key dates. One list (keyDatesOf): the tab shows it, the card counts it.
  const keyDays = keyDatesOf(t2Record);
  check("1.3: the key dates are every date the record holds, in order, each with its time", keyDays.length === Object.keys(t2Record.dates).length && keyDays.every((each, at) => at === 0 || keyDays[at - 1].value <= each.value) && keyDays.find((each) => each.id === "sc-date-settlement-conference")?.time === "1:30 p.m.", JSON.stringify(keyDays));
  const t2Card = timelineCountWords({ keyDates: keyDays.length, datedDocuments: 0, steps: 0 });
  check("1.3: the Timeline card counts the key dates the tab lists (T2, no step recorded and no dated document)", keyDays.length > 1 && t2Card === `${Object.keys(t2Record.dates).length} key dates`, t2Card);
  check("1.3: the card names each thing the tab lists: key dates, dated documents, steps recorded", timelineCountWords({ keyDates: 1, datedDocuments: 2, steps: 1 }) === "1 key date, 2 dated documents, 1 step recorded" && timelineCountWords({ keyDates: 0, datedDocuments: 2, steps: 0 }) === "2 dated documents" && timelineCountWords({ keyDates: 0, datedDocuments: 0, steps: 3 }) === "3 steps recorded");
  check("1.3: with nothing listed the card says the tab's own words, never a bare \"0 steps recorded\" (Civil and Family record no steps)", timelineCountWords({ keyDates: 0, datedDocuments: 0, steps: 0 }) === "Nothing recorded yet");
  check("1.3: while a count loads, the card still names what it has, and says nothing is recorded only when both loaded", timelineCountWords({ keyDates: 4, datedDocuments: null, steps: null }) === "4 key dates" && timelineCountWords({ keyDates: 0, datedDocuments: 0, steps: null }) === "What has happened so far, in order");
  check("T2: the key dates line reads the day with its time", conference !== undefined && dayWithTime(conference, formatForPerson) === "Tuesday, February 9, 2027 at 1:30 p.m.", conference ? dayWithTime(conference, formatForPerson) : "none");
  check("T2: the AI's case facts carry the time", /2027-02-09 at 1:30 p\.m\./.test(caseFactsText(t2Record)), caseFactsText(t2Record));
  check("a day given without a time carries none", t2Record.dates["sc-date-claim-issued"]?.time === undefined && t2Record.dates["sc-date-claim-served"]?.time === undefined);
  const moved = readCaseRecord({ ...t2, position: { dateAnswers: { ...t2.position.dateAnswers, "sc-date-settlement-conference": "2027-02-16" } } }, "small-claims");
  check("a conference day changed on the step page carries no time from the old day", moved.dates["sc-date-settlement-conference"]?.value === "2027-02-16" && moved.dates["sc-date-settlement-conference"].time === undefined, JSON.stringify(moved.dates["sc-date-settlement-conference"]));
  const family = readCaseRecord({ intakeCheckpoint: { version: 1, flowId: FLOW, courtPath: "family", revision: FLOW, sections: { builder: { initialAnswers: { "case-date-case-conference-date": "November 16, 2026 at 9 a.m." } } } } }, "family");
  check("family: a case conference \"at 9 a.m.\" keeps its time", family.dates["case-date-case-conference-date"]?.time === "9:00 a.m.", JSON.stringify(family.dates));
  // The time read is the one written beside that day, never guessed a.m. or p.m., never one elsewhere in the words (review of
  // the conference time: "at 1:30" showed "1:30 a.m."; "at 2 p.m. (arrive by 1:45)" showed "1:45 a.m.").
  const FEB9 = "2027-02-09";
  check("a time without a.m. or p.m. is kept as written, never given a half of the day", timeBesideDay("February 9, 2027 at 1:30", FEB9) === "1:30" && timeBesideDay("February 9, 2027 at 13:30", FEB9) === "1:30 p.m.");
  check("the time beside the day wins over any other time in the words", timeBesideDay("February 9, 2027 at 2 p.m. (arrive by 1:45)", FEB9) === "2:00 p.m." && timeBesideDay("February 9, 2027, 9 a.m. to 12:30 p.m.", FEB9) === "9:00 a.m." && timeBesideDay("1:30 p.m. on February 9, 2027", FEB9) === "1:30 p.m.");
  check("a time beside another day is not this day's", timeBesideDay("Moved from January 12, 2027 at 10:00 a.m. to February 9, 2027", FEB9) === null);
  check("no time from words that are not one (\"1.30\", \"10\", \"10.5 pm\", \"Courtroom 3 pm\", \"13 am\", \"9 amounts\")", ["February 9, 2027, 1.30", "February 9, 2027 at 10", "February 9, 2027, 10.5 pm", "February 9, 2027, Courtroom 3 pm", "February 9, 2027 at 13 am", "February 9, 2027, 9 amounts"].every((words) => timeBesideDay(words, FEB9) === null) && timeBesideDay("February 9, 2027 at 1.30 pm", FEB9) === "1:30 p.m.");
  // A time from the story not yet confirmed is not the person's (confirmedOnly), and a court day's time lands only on the
  // questions that day answers (a motion hearing is never the trial or the conference).
  const t2File = caseFileOfMaster(t2, "small-claims");
  const pending = { ...t2File, answers: {}, conferenceDate: { ...t2File.conferenceDate, storyPending: { quote: "February 9, 2027 at 1:30 p.m." } } } as CaseFile;
  check("a conference time read from the story and not yet confirmed is not held", Object.keys(caseFileTimes({ "sc-date-settlement-conference": FEB9 }, pending)).length === 0);
  const motion = { ...t2File, answers: {}, conferenceDate: { ...t2File.conferenceDate, value: "February 9, 2027" }, courtDate: { state: "answered", value: "Motion hearing on February 9, 2027 at 10 a.m.", source: { kind: "answer", question: "review:upcomingCourtDate" }, confirmed: true } } as CaseFile;
  check("a motion hearing's time never lands on the conference or the trial the same day", Object.keys(caseFileTimes({ "sc-date-settlement-conference": FEB9, "case-date-trial-date": FEB9 }, motion)).length === 0);
  // The drafts' dates (Your story, the chronology) read the same slot reader.
  const draftCtx = formContextOfFile(t2File, []);
  check("the drafts' conference date carries its time", recordDates(draftCtx).some((entry) => entry.title === "Conference date" && entry.time === "1:30 p.m.") && /Conference date: February 9, 2027 at 1:30 p\.m\./.test(JSON.stringify(yourStoryOfRecord(draftCtx, { timeline: [], intake: {}, now: new Date("2026-12-12T12:00:00Z") }))), JSON.stringify(recordDates(draftCtx)));
  check("twins holding different days are both kept (two moments, never one dropped)", Object.keys(oneMoment({ "sc-date-defence-filed": "2026-12-02", "case-date-own-defence-delivered": "2026-12-09" }, "small-claims")).length === 2);
}

// ---- Forms suggestions -------------------------------------------------------
const yesNo = [{ value: true }, { value: false }];
// 2026-10-14 audit, replaced by B2 (15 Dec 2026): the deleted SmallClaimsIntake's extra.claimNumber is not a source; a
// Small Claims claim number is the case file's (claimNumberOf, test:court-office-one-owner check 3b).
check("the old Small Claims copy (extra.claimNumber) is not read as the court file number", readCaseRecord({ intakeData: { extra: { claimNumber: "SC-26-123" } } }, "small-claims").courtFileNumber === "");
// A guided date whose year was guessed is offered, never recorded.
check(
  "a guided date with no year is not recorded as the person's date",
  Object.keys(readCaseRecord({ intakeAnswers: [{ questionId: "sc-date-claim-served", answerText: "October 1" }] }, "small-claims").dates).length === 0,
);
const defendant = readCaseRecord({ intakeData: { extra: { yourRole: "Defendant / responding party" } } }, "small-claims");
const responding = suggestApplicability(
  [{ field_path: "formApplicability.smallClaims.respondingToPlaintiffsClaim", choices: yesNo }],
  defendant,
  {},
);
check("a recorded defendant is offered 'yes, responding'", responding[0]?.value === true && /responding/.test(responding[0]?.reason ?? ""));
const neverMarried = { familyStatus: { record: { marriedToOtherParty: "no" } } };
const divorce = suggestApplicability(
  [{ field_path: "formApplicability.family.isDivorceApplication", choices: yesNo }],
  readCaseRecord(neverMarried, "family"),
  neverMarried,
);
check("never married is offered 'not a divorce application'", divorce[0]?.value === false);
check(
  "no suggestion without a recorded fact",
  suggestApplicability([{ field_path: "formApplicability.smallClaims.respondingToPlaintiffsClaim", choices: yesNo }], readCaseRecord({}, "small-claims"), {}).length === 0,
);
check(
  "never a value the question does not offer",
  suggestApplicability([{ field_path: "formApplicability.smallClaims.respondingToPlaintiffsClaim", choices: [{ value: "yes" }] }], defendant, {}).length === 0,
);

// Firm answers (Step 2B, 2026-10-12): what the person entered or chose is kept
// without asking again; what is read from the story stays a suggestion.
{
  check("a recorded side is a firm answer", responding[0]?.firm === true);
  const remedy = [{ field_path: "formApplicability.smallClaims.requestedRemedyType", choices: [{ value: "ordinary-money-claim" }, { value: "ordinary-property-claim" }, { value: "not-sure" }] }];
  const withAmount = readCaseRecord({ intakeData: { extra: { amountClaimed: "$5,200" } } }, "small-claims");
  const typed = suggestApplicability(remedy, withAmount, {});
  check("an amount they typed is a firm money claim", typed[0]?.value === "ordinary-money-claim" && typed[0]?.firm === true);
  const storyOnly = readCaseRecord({ intakeData: { facts: "The dog bit me and I want them to pay for it.", extra: { story: "The dog bit me and I want them to pay for it." } } }, "small-claims");
  const fromStory = suggestApplicability(remedy, storyOnly, {});
  check("money read from the story is offered, not kept", fromStory[0]?.value === "ordinary-money-claim" && !fromStory[0]?.firm);
  const posture = [{ field_path: "formApplicability.civil.pleadingPosture", choices: [{ value: "defence-to-counterclaim" }, { value: "crossclaim" }] }];
  const counterclaimed = { position: { stepId: "civil:plaintiff:served-with-counterclaim" }, intakeData: { courtPath: "civil" } };
  const pleading = suggestApplicability(posture, readCaseRecord(counterclaimed, "civil"), counterclaimed);
  check("the step they picked settles the pleading", pleading[0]?.value === "defence-to-counterclaim" && pleading[0]?.firm === true);
  const mortgage = [{ field_path: "formApplicability.civil.isMortgageForeclosure", choices: yesNo }];
  const noMention = readCaseRecord({ intakeData: { courtPath: "civil", extra: { civilInput: { facts: "I sued my business partner." } } } }, "civil");
  check("what the story doesn't mention stays a suggestion", suggestApplicability(mortgage, noMention, {})[0]?.firm !== true);
  // A defendant's own request for the other side to pay them answers "Are
  // you making a Defendant's Claim?" as a suggestion with the words quoted
  // (walkthrough 2026-10-13, R7: asked cold after the intake recorded the
  // request for repair money). The property, over several wordings: a
  // defendant who asks for money back is offered "yes" and never a kept
  // answer; the plaintiff's own demand, a "no", or a plaintiff offers nothing.
  {
    const claimQuestion = [{ field_path: "formApplicability.smallClaims.isMakingDefendantsClaim", choices: yesNo }];
    const asDefendant = (words: { story?: string; answers?: string[]; goal?: string }) => {
      const master = {
        intakeData: { extra: { yourRole: "Defendant / responding party", story: words.story ?? "", goal: words.goal }, facts: words.story ?? "" },
        intakeAnswers: (words.answers ?? []).map((answerText, index) => ({ questionId: `q-${index}`, answerText })),
      };
      return suggestApplicability(claimQuestion, readCaseRecord(master, "small-claims"), master);
    };
    const asking = [
      { answers: ["I got another estimate for $5,200 and I want him to pay for the repairs."] },
      { story: "He is suing me. I want to claim back what I paid." },
      { goal: "Dispute the claim and counterclaim for the leak damage." },
      { answers: ["Yes, I want to sue him back for the cost of fixing it."] },
      { answers: ["I want to dispute it and maybe have him pay for the repairs."] },
      { answers: ["He should pay for fixing the shower, it cost me $5,200."] },
    ];
    for (const words of asking) {
      const found = asDefendant(words)[0];
      const quoted = [words.story, words.goal, ...(words.answers ?? [])].filter(Boolean).join(" ");
      check(
        `a defendant asking for money back is offered a defendant's claim: ${JSON.stringify(words).slice(0, 70)}`,
        found?.value === true && !found.firm && /You wrote: “/.test(found.reason) && quoted.includes(found.reason.replace(/^You wrote: “|”$/g, "").replace(/…$/, "")),
        JSON.stringify(found),
      );
    }
    for (const words of [
      { story: "a contractor is suing me in small claims for 7500 he says i owe" },
      { answers: ["I don't want him to pay me anything, I just want this over."] },
      // The plaintiff's own claim, a question, or someone paying their own
      // costs is not the defendant asking to be paid (review 2026-10-13).
      { answers: ["He is claiming it back from me."] },
      { answers: ["He wants to claim the money back from me."] },
      { answers: ["He says I should pay for his lawyer, he owes me nothing."] },
      { answers: ["Do I have to counterclaim?"] },
      { answers: ["The plaintiff should pay costs if he loses."] },
      { answers: ["He has to pay for his own lawyer."] },
    ]) {
      check(`no defendant's claim offered from ${JSON.stringify(words).slice(0, 70)}`, asDefendant(words).length === 0);
    }
    const plaintiffMaster = { intakeData: { extra: { yourRole: "Plaintiff / claimant" } }, intakeAnswers: [{ questionId: "q", answerText: "I want him to pay for the repairs." }] };
    check("a plaintiff is never offered a defendant's claim", suggestApplicability(claimQuestion, readCaseRecord(plaintiffMaster, "small-claims"), plaintiffMaster).length === 0);
    const considering = { position: { stepId: "defendant:considering-defendants-claim" }, intakeData: { extra: { yourRole: "Defendant / responding party" } } };
    const chosen = suggestApplicability(claimQuestion, readCaseRecord(considering, "small-claims"), considering)[0];
    // Considering is a question, not a decision: offered, never kept without
    // the person's confirmation (CLAUDE.md section 4; review 2026-10-13).
    check("the step 'considering a defendant's claim' offers it as a suggestion, not a kept answer", chosen?.value === true && !chosen.firm);
  }
  const forms = readFileSync(path.join(process.cwd(), "app/forms/FormsWorkspace.tsx"), "utf8");
  check("the forms page keeps only firm answers without asking", /suggestion\.firm &&/.test(forms) && /void saveApplicability\(patch, reasons\)/.test(forms));
  check("a kept answer shows where it came from, with Change", /From your case: \{keptReason\}/.test(forms) && /keptFromCase\[question\.field_path\] \?\?/.test(forms));
  check("a firm answer shows as kept while it saves, never as an empty question (2026-10-13)", /const firmNow = suggestedAnswers\.find/.test(forms) && /"Saving to your case\."/.test(forms));
  // Walkthrough MC (2026-10-14): a suggestion from the case ("The step shown
  // for your case is asking to change a final order") sat above an answer list
  // and read as an open question. A suggestion is offered with the one control
  // ("Use the suggestion", owner 31 Oct: never shown answered), "Not saved yet",
  // with Change to open the list -- and it is still saved only by that click
  // (CLAUDE.md section 4), never by itself.
  {
    const suggestedAt = forms.indexOf('data-testid="forms-suggested-from-case"');
    const openListAt = forms.indexOf('<option value="" disabled>Select an answer</option>');
    const branch = forms.slice(suggestedAt, openListAt);
    check(
      "a suggested answer is offered before any open list, with its reason, the one control and Change",
      suggestedAt > 0 && openListAt > suggestedAt && /From your case: \{pending\.reason\} Not saved yet\./.test(branch) && /<UseSuggestion/.test(branch) && /setChangingKept\(/.test(branch),
    );
    check(
      "a suggested answer is saved only by the person's click, never automatically",
      /onUse=\{\(\) => void saveApplicability\(\{ \[group\]: \{ \[field\]: pending\.value \} \}/.test(branch) && !/useEffect/.test(branch),
    );
  }
}

{
  // Held-back walkthrough, 2026-10-09: the Forms page asked what the recorded
  // money claim and the described lawsuit already answered.
  const base = readCaseRecord({}, "small-claims");
  const withAmount = { ...base, amount: "$5,200", story: "the guy wont answer my texts now" };
  const kind = suggestApplicability(
    [{ field_path: "formApplicability.smallClaims.requestedRemedyType", choices: [{ value: "ordinary-money-claim" }, { value: "ordinary-property-claim" }] }],
    withAmount,
    {},
  );
  check("a recorded amount is offered 'money claim'", kind[0]?.value === "ordinary-money-claim");
  const civil = { ...readCaseRecord({}, "civil"), story: "i sued my former business partner for 110000" };
  const answers = suggestApplicability(
    ["isGeneralAction", "isMortgageForeclosure", "isCommencedByNoticeOfAction"].map((name) => ({ field_path: `formApplicability.civil.${name}`, choices: yesNo })),
    civil,
    {},
  );
  check("suing is offered 'general action: yes'", answers.find((a) => a.fieldPath.endsWith("isGeneralAction"))?.value === true);
  check("no mortgage in the story is offered 'not a foreclosure'", answers.find((a) => a.fieldPath.endsWith("isMortgageForeclosure"))?.value === false);
  const mortgage = suggestApplicability([{ field_path: "formApplicability.civil.isMortgageForeclosure", choices: yesNo }], { ...civil, story: "the bank is selling under power of sale on my mortgage" }, {});
  check("a story about a mortgage is not answered for them", mortgage.length === 0);

  // Walkthrough SW (2026-10-13): "Was this case started by Notice of Action?"
  // asked of a person whose confirmed stage is "I have not filed anything
  // yet". That stage offers "No" (nothing was started) as a SUGGESTION the
  // person saves -- never kept by itself (review 2026-10-13: a served
  // defendant can say "I have not filed anything yet" too, and a kept answer
  // would not follow a change of stage).
  const noticeQuestion = [{ field_path: "formApplicability.civil.isCommencedByNoticeOfAction", choices: [...yesNo, { value: "not-sure" }] }];
  for (const story of ["i want to sue the city", ""]) {
    const master = { position: { confirmedStage: "starting-case" }, intakeData: { courtPath: "civil", facts: story } };
    const found = suggestApplicability(noticeQuestion, readCaseRecord(master, "civil"), master)[0];
    check(`a confirmed 'nothing filed yet' offers 'started by notice of action?' no, as a suggestion (story ${JSON.stringify(story)})`, found?.value === false && !found.firm && /not filed anything/.test(found.reason), JSON.stringify(found));
  }
  // Must not misfire: a story naming a notice of action is never answered;
  // a defendant is never told "you have not filed anything, so no".
  for (const [story, role] of [
    ["i was served with a notice of action and then a statement of claim. i have not filed anything yet", "defendant"],
    ["i filed a notice of action last week, now i need the statement of claim", "plaintiff"],
    ["i slipped on ice. i might start by a notice of action, not sure", "plaintiff"],
    ["he is suing me", "defendant"],
  ] as const) {
    const master = { position: { confirmedStage: "starting-case" }, intakeData: { courtPath: "civil", facts: story, extra: { yourRole: role } } };
    const found = suggestApplicability(noticeQuestion, readCaseRecord(master, "civil"), master)[0];
    const mentions = /notice of action/.test(story);
    check(
      `'started by notice of action?' is never kept, never answered when the story names one, never from 'nothing filed' for a defendant: '${story}'`,
      !found?.firm && (!mentions || !found) && !/not filed anything/.test(found?.reason ?? ""),
      JSON.stringify(found),
    );
  }
  for (const position of [{}, { confirmedStage: "responding" }, { confirmedStage: "motion" }]) {
    const master = { position, intakeData: { courtPath: "civil", facts: "i want to sue the city" } };
    const found = suggestApplicability(noticeQuestion, readCaseRecord(master, "civil"), master)[0];
    check(`without a confirmed 'nothing filed yet' (${JSON.stringify(position)}) the answer is never kept`, !found?.firm, JSON.stringify(found));
  }

  // Walkthrough MC (2026-10-13): the card showed the motion-to-change step and
  // the Forms page still asked which motion document set. The step the case
  // pages show (caseStepFor) answers it too: a suggestion when the site
  // suggested the step, kept only when the person chose it.
  const setQuestion = [{ field_path: "formApplicability.family.motionDocumentSet", choices: [{ value: "motion-to-change" }, { value: "response-to-motion-to-change" }, { value: "notice-of-motion-and-general-affidavit" }] }];
  const mcStory = "i pay 900 a month child support from a court order in 2022. i lost my job in july. how do i get it lowered";
  const suggestedMaster = { position: { confirmedStage: "motion" }, intakeData: { courtPath: "family", facts: mcStory, extra: { yourRole: "applicant", story: mcStory } } };
  const shownStep = caseStepFor(suggestedMaster, "family", false, { requireConfirmedStage: true });
  const fromShown = suggestApplicability(setQuestion, readCaseRecord(suggestedMaster, "family"), suggestedMaster)[0];
  check(
    "the step the case pages show answers the motion document set, as a suggestion (never kept)",
    shownStep === "family:both:asking-to-change-final-order" ? fromShown?.value === "motion-to-change" && !fromShown.firm : !fromShown?.firm,
    `${shownStep} -> ${JSON.stringify(fromShown)}`,
  );
  const chosenMaster = { ...suggestedMaster, position: { confirmedStage: "motion", stepId: "family:both:asking-to-change-final-order" } };
  const fromChosen = suggestApplicability(setQuestion, readCaseRecord(chosenMaster, "family"), chosenMaster)[0];
  check("the step the person chose answers it, kept", fromChosen?.value === "motion-to-change" && fromChosen.firm === true, JSON.stringify(fromChosen));
  const unconfirmed = { ...suggestedMaster, position: {} };
  check("no confirmed stage, no step chosen: no answer from a step", suggestApplicability(setQuestion, readCaseRecord(unconfirmed, "family"), unconfirmed).length === 0);
}

// ---- coming back to update the intake ---------------------------------------
const stored = storedIntakeValues({
  position: { confirmedStage: "responding" },
  intakeData: {
    courtPath: "civil",
    facts: "Court path: Civil\nUser role: defendant\nMain story: I was served.",
    caseStage: "starting-case",
    extra: { yourRole: "defendant", amountClaimed: "$75,000", documents: ["Statement of Claim already filed / served"], civilInput: { yourName: "Sam" } },
  },
});
check("the form reopens with the person's role, amount and documents", stored.yourRole === "defendant" && stored.amountClaimed === "$75,000" && Array.isArray(stored.documentStatus));
check("the form reopens with their story, not the labelled record", stored.facts === "I was served.");
check("the confirmed stage wins over the intake's", stored.caseStage === "responding");
check("nothing entered, nothing filled", Object.keys(storedIntakeValues({})).length === 0);

// 2026-10-16 live bug: a claim type the guided route already confirmed never carried into the form
// route ("kind of claim not clear yet" when reopened). Since 29 Oct the form reads the kind from the
// case file, never a copy in the form's values (site owner: one place): the record gives the kind
// the case file holds, and the form's starting values carry none of their own.
const savedWithKind = {
  intakeData: {
    courtPath: "small-claims",
    facts: "A contractor took a $3,000 deposit and never did the work.",
    extra: { confirmedClaimTypeId: "sc-claim-breach-of-contract-services", claimTypeUserConfirmed: true },
  },
};
check(
  "the record gives the claim type the case file holds (an older saved case's ticked kind)",
  readCaseRecord(savedWithKind, "small-claims").claimTypeId === "sc-claim-breach-of-contract-services",
  JSON.stringify(readCaseRecord(savedWithKind, "small-claims").claimKind),
);
check("the form's starting values keep no copy of the claim type", !("confirmedClaimTypeId" in storedIntakeValues(savedWithKind)));

// ---- the pages read the record ------------------------------------------------
const root = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
check("1.3: the Timeline tab lists keyDatesOf and the Overview's card counts it; neither builds its own list or its own count", read("app/cases/[id]/timeline/page.tsx").includes("keyDateLines(record)") && read("app/cases/_components/keyDateLines.ts").includes("keyDatesOf(record)") && !/Object\.entries\(record\.dates\)/.test(read("app/cases/[id]/timeline/page.tsx")) && read("app/cases/[id]/page.tsx").includes("timelineCountWords({ keyDates: keyDatesOf(record).length") && !/steps? recorded/.test(read("app/cases/[id]/page.tsx")));
const builder = read("app/builder/page.tsx");
check("the builder takes filing facts from where intakes write documents", /filingFactsFromDocuments\(documentsOf\(/.test(builder));
check("a re-save keeps the Forms answers and the guided answers", /"formApplicability"/.test(builder) && /"intakeAnswers"/.test(builder));
// Since 2026-10-13 (R5) the route takes its step from caseStepFor, and since the round of 10 Dec 2026, 1.1 through
// stepOfCase, as the case header and dashboard; the property is that with no step chosen the confirmed stage still gives one.
check(
  "the Deadlines view falls back to the step the confirmed stage points to",
  /stepOfCase\(ownedCase\.master_result/.test(read("app/api/workspace/organisation/route.ts")) &&
    stepOfCase({ position: { confirmedStage: "responding" }, intakeData: { extra: { yourRole: "Defendant" } } }, "small-claims") ===
      suggestedStageFor("small-claims", "responding", true, ""),
);
check("the case pages carry the record", /readCaseRecord\(/.test(read("app/cases/[id]/layout.tsx")));
check("the Forms route offers answers from the record", /suggestApplicability\(/.test(read("app/api/cases/form-applicability/route.ts")));
check("the Forms page uses the case's step, not its own", !/suggestedStageFor/.test(read("app/cases/[id]/forms/page.tsx")));
check(
  "the overview shows the stage the person confirmed",
  /confirmedStage=\{/.test(read("app/cases/[id]/page.tsx")) && /confirmedStage=\{/.test(builder) && /confirmedStage \|\| analysis\.caseStage/.test(read("app/builder/_components/IntelligenceOverviewPanel.tsx")),
);
check("family answers given after the save are saved, only over what was read", /updateMasterResult\(\s*supabase,\s*\{ caseId: id \}/.test(builder) && /familyStatus: triageState \}/.test(builder));
check(
  "a timeline step whose date the case holds is filled in",
  /recordedDates=\{recordedDateAnswers\(record\)\}/.test(read("app/cases/[id]/timeline/page.tsx")) &&
    /EVENT_TO_DATE_QUESTION\[eventType\]/.test(read("app/builder/_components/EventCandidateSurface.tsx")),
);
// Every form intake on the builder page that takes stored values (its component declares storedValues) is given them, and
// there is at least one. A count (it was 2) fails when a form intake is deleted, which is work we want (one path, 3 Dec
// 2026: the old Small Claims form went, the Civil form is left).
{
  const components = readdirSync("app/builder/_components").filter((name) => name.endsWith(".tsx") && /\bstoredValues\??:/.test(read(`app/builder/_components/${name}`))).map((name) => name.replace(/\.tsx$/, ""));
  const uses = components.flatMap((name) => [...builder.matchAll(new RegExp(`<${name}\\b[\\s\\S]*?/>`, "g"))].map((m) => ({ name, element: m[0] })));
  const bare = uses.filter((use) => !/storedValues=\{queryCaseId \? storedIntakeValues\(/.test(use.element)).map((use) => use.name);
  check(`every form intake reopens with what the case holds (${uses.length} found: ${components.join(", ")})`, uses.length > 0 && bare.length === 0, bare.join(", "));
}
// Key dates on the timeline for every court (Step 2A, 2026-10-12): civil and
// family had none, because recording steps is Small Claims only.
{
  const timeline = readFileSync(path.join(process.cwd(), "app/cases/[id]/timeline/page.tsx"), "utf8");
  check("the timeline lists the case's key dates for every court, from the one record", /<KeyDates record=\{record\} courtPath=\{courtPath\} \/>/.test(timeline) && /keyDateLines\(record\)/.test(timeline)); // keyDateLines (C3), which reads the one record's dates, through keyDatesOf (Part 1.3)
  check("the key dates are not limited to Small Claims", !/canRecord \? \(\s*<KeyDates/.test(timeline));
}

// Family too (Step 2A, 2026-10-12): it opened blank on "Update your story".
{
  const family = readFileSync(path.join(process.cwd(), "app/builder/_components/FamilyIntake.tsx"), "utf8");
  check("the family intake reopens with what the case holds", /storedIntake=\{queryCaseId \? asRecord\(existingMasterResult\)\.intakeData : undefined\}/.test(builder) && /savedFamilyValues\(storedIntake\)/.test(family));
  for (const field of ["yourName", "otherParty", "facts", "goal", "childrenInfo", "issues", "filedDocuments", "upcomingCourtDate"]) {
    check(`the family form starts ${field} from the saved case`, new RegExp(`saved\\?\\.${field}`).test(family));
  }
}
// (caseDrafts.ts no longer drafts the story: yourStoryDraft, which had no caller, was deleted 7 Dec 2026.)
for (const file of ["respondingDocumentDraft.ts", "startingDocumentDraft.ts"]) {
  const source = read(`src/lib/case-system/drafts/${file}`);
  check(`${file} drafts from the person's own story, not the labelled record`, /userStory\(intake\)/.test(source) && !/intake\.facts\?\.trim\(\)|\[intake\.facts \|\||text\(intake\.facts\)/.test(source));
}

{
  // 2026-10-13, walkthrough: the family steps that decide the form.
  const step = (story: string) => stepNamedInStory("family", false, story);
  check(
    "an existing order the person wants lowered is a motion to change",
    step("i pay 900 a month child support from a court order in 2022. i lost my job in july and now im on EI making way less. i cant keep paying 900. how do i get it lowered") ===
      "family:both:asking-to-change-final-order",
  );
  check("'the court order says every other weekend and i want it changed' is a motion to change", step("the court order says every other weekend and i want it changed") === "family:both:asking-to-change-final-order");
  check("no order yet is not a motion to change", step("there is no court order yet and i want to change the schedule") === "");
  check("a temporary order is not a motion to change", step("we have a temporary order and i want it changed") === "");
  check("an order that isn't being followed, with no change wanted, is not a motion to change", step("there is a court order for support but he never pays") === "");
  const start = practicalFor("family:before-filing:deciding-where-to-start", "family", "Ottawa", false);
  check("starting a family case names the application forms", Boolean(start?.forms.some((form) => form.number === "8")) && Boolean(start?.forms.some((form) => form.number === "8A")));
  check("starting a family case shows the fee, filing and service", Boolean(start?.fees.length && start.filing.length && start.serving.length));
}

// 2026-10-13: a write that lost the race reads again and re-applies its change
// on top, instead of erasing the other save. A fake database: the first write
// finds the row changed (another save landed), the second goes through.
async function raceCheck() {
  let stored: { master_result: Record<string, unknown>; updated_at: string } = { master_result: { position: { confirmedStage: null } }, updated_at: "t1" };
  let writes = 0;
  const fake = {
    from: () => {
      const filters: Record<string, string> = {};
      let values: Record<string, unknown> | null = null;
      const chain = {
        eq(column: string, value: string) {
          filters[column] = value;
          return chain;
        },
        async maybeSingle() {
          return { data: { ...stored }, error: null };
        },
        async select() {
          writes += 1;
          if (writes === 1) {
            // Another save (the person confirming their stage) lands first.
            stored = { master_result: { ...stored.master_result, position: { confirmedStage: "responding" } }, updated_at: "t2" };
          }
          if (filters.updated_at !== stored.updated_at) return { data: [], error: null };
          stored = { master_result: values as Record<string, unknown>, updated_at: "t3" };
          return { data: [{ id: "c" }], error: null };
        },
      };
      return {
        select: () => chain,
        update: (next: Record<string, unknown>) => {
          values = next.master_result as Record<string, unknown>;
          return chain;
        },
      };
    },
  };
  const result = await updateMasterResult(fake, { caseId: "c" }, (master) => ({ ...master, casePicture: { read: true } }));
  check("a save that lost the race tries again and succeeds", result.ok && writes === 2);
  check("the other save's stage survives", (stored.master_result.position as { confirmedStage: string }).confirmedStage === "responding");
  check("and this save's change is there too", Boolean(stored.master_result.casePicture));
  for (const [file, pattern] of [
    ["app/api/case/read/route.ts", /updateMasterResult\(supabase, \{ caseId, userId: user\.id \}/],
    ["app/api/cases/drafts/route.ts", /updateMasterResult\(owned\.supabase/],
    ["app/api/cases/form-applicability/route.ts", /updateMasterResult\(supabase, \{ caseId \}/],
  ] as const) {
    check(`${file} writes through updateMasterResult`, pattern.test(read(file)));
  }
  // 2026-11-04 (case core G2): the position route writes through the one writer's saveWithFacts (factSave.ts), which
  // saves the position and its facts in one updateMasterResult, for the signed-in owner.
  check(
    "app/api/cases/position/route.ts writes through updateMasterResult (through saveWithFacts)",
    /saveWithFacts\(\s*supabase as unknown as CaseRecordClient,\s*\{ caseId, userId: user\.id, court \}/.test(read("app/api/cases/position/route.ts")) &&
      /export async function saveWithFacts[\s\S]*?updateMasterResult\(/.test(read("src/lib/case-system/caseFile/factSave.ts")),
  );
}

// C3 (round of 15 Dec 2026): "The settlement conference shows with its time wherever its date shows (Overview, Timeline,
// Forms, Case file) ... The site keeps '1:30' as written; once the person confirms '1:30 p.m.' it shows that." T2's
// conference, held from the story as "February 9, 2027 at 1:30"; then the step page's day saved; then a Change to "1:30 p.m.".
{
  const ID = "sc-date-settlement-conference";
  const REV = "00000000-0000-4000-8000-000000000c33";
  const t2 = (dateAnswers: Record<string, string>, changedTo?: string) => ({
    courtPath: "small-claims", province: "Ontario",
    intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: "00000000-0000-4000-8000-000000000c32", revision: REV, sections: {
      situation: { record: { where: "served", court: "small-claims", stage: "defendant:awaiting-settlement-conference" } },
      builder: { initialAnswers: { [ID]: "February 9, 2027 at 1:30" } },
      ...(changedTo ? { [CASE_FILE_SECTION]: { changes: withChange({}, "conferenceDate", { state: "answered", value: changedTo }) } } : {}),
    } },
    workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: REV, confirmedRevision: REV } }, guidanceInputRevision: REV,
    position: { stepId: "defendant:awaiting-settlement-conference", dateAnswers, service: {} },
  });
  for (const [when, master, time] of [
    ["as the story writes it", t2({}), "1:30"],
    ["with the step page's day saved", t2({ [ID]: "2027-02-09" }), "1:30"],
    ["after a Change to \"1:30 p.m.\"", t2({}, "February 9, 2027 at 1:30 p.m."), "1:30 p.m."],
    ["after a Change to \"1:30 p.m.\", with the step page's day saved", t2({ [ID]: "2027-02-09" }, "February 9, 2027 at 1:30 p.m."), "1:30 p.m."],
  ] as const) {
    const shown = `Tuesday, February 9, 2027 at ${time}`;
    const record = readCaseRecord(master, "small-claims");
    const file = caseFileOfMaster(master, "small-claims");
    check(`C3 ${when}: the record holds the day and "${time}"`, record.dates[ID]?.value === "2027-02-09" && record.dates[ID]?.time === time, JSON.stringify(record.dates[ID]));
    check(`C3 ${when}: the Timeline and the Case file list "${shown}" (keyDateLines)`, keyDateLines(record).some((line) => line.id === ID && line.shown === shown), JSON.stringify(keyDateLines(record)));
    check(`C3 ${when}: "What we have so far" shows "${shown}" (slotText)`, slotText(file.conferenceDate, formatForPerson) === shown, slotText(file.conferenceDate, formatForPerson));
    check(`C3 ${when}: a court document writes "February 9, 2027 at ${time}", no weekday`, slotText(file.conferenceDate, formatForCourt) === `February 9, 2027 at ${time}`);
    check(`C3 ${when}: the next-step card's held day, "${shown}" (caseFileTimes, dayWithTime)`, dayWithTime({ value: "2027-02-09", time: caseFileTimes({ [ID]: "2027-02-09" }, file)[ID] }, formatForPerson) === shown);
  }
  const stored = caseFileOfMaster(t2({}), "small-claims").conferenceDate;
  check("C3: a caller asking for the stored value (iso => iso) gets the words as stored", slotText(stored, (iso) => iso) === "February 9, 2027 at 1:30");
  check("C3: a day held in words with no time is shown in the screen format", slotText({ state: "answered", value: "February 9, 2027", confirmed: true }, formatForPerson) === "Tuesday, February 9, 2027");
  check("C3: words that are more than a day stay as written", slotText({ state: "answered", value: "the trial on February 9, 2027", confirmed: true }, formatForPerson) === "the trial on February 9, 2027");
  // The screens draw the owners, never their own day: the step card's held day, the Case file's list, the Timeline's list.
  const panel = read("app/builder/_components/StageAnswerPanel.tsx");
  check("C3: the next-step card's held day is dayWithTime with caseFileTimes", /dayWithTime\(\{ value: saved \|\| fromStory!\.value, time: file \? caseFileTimes\(\{ \[question\.id\]: saved \|\| fromStory!\.value \}, file\)\[question\.id\] : undefined \}, formatForPerson\)/.test(panel) && !/\{formatForPerson\(saved \|\| fromStory!\.value\)\}/.test(panel));
  check("C3: the Case file tab and the Timeline draw keyDateLines", /keyDateLines\(record\)/.test(read("app/cases/[id]/case-file/page.tsx")) && /data-testid="case-file-key-dates"/.test(read("app/cases/[id]/case-file/page.tsx")) && /keyDateLines\(record\)/.test(read("app/cases/[id]/timeline/page.tsx")));
  check("C3: no screen formats the record's key dates itself (keyDatesOf outside keyDateLines is a count only)", !/keyDatesOf\(record\)\.map/.test(read("app/cases/[id]/timeline/page.tsx")) && !/keyDatesOf\(/.test(read("app/cases/[id]/case-file/page.tsx")));
}

// C4, part 1 (round of 15 Dec 2026): "Key-date labels are plain and side-correct (not 'On what day did the thing your claim
// is about happen', which is the suing side's question; T2 is being sued)." Every date question's name is a plain name,
// never a question, and the questions named by their fact read that fact's line, the same for both sides.
{
  const QUESTION_SHAPED = /\?|^(?:what|which|when did|on what|how)\b|^this involves\b/i;
  const named = allDateQuestions().map((question) => ({ id: question.id, label: keyDateLabel(question) }));
  const shaped = named.filter((entry) => QUESTION_SHAPED.test(entry.label));
  check(`C4: none of the ${named.length} date questions is named by a question`, named.length > 0 && shaped.length === 0, shaped.map((entry) => `${entry.id}: ${entry.label}`).join("; "));
  check("C4: the act or omission is \"When it happened\" for both sides", keyDateLabel({ id: "case-date-act-or-omission", question: "On what day did the thing your claim is about happen?" }) === FACT_LABEL.whenHappened);
  check("C4: every question named by its fact uses a fact line with one name for both sides", Object.values(DATE_QUESTION_FACT).every((fact) => factLabel(fact, null) === FACT_LABEL[fact]));
  check("C4: a question not in the table keeps its cut words", keyDateLabel({ id: "sc-date-defence-filed", question: "Defence has been filed? What date?" }) === "Defence has been filed");
  const panel = read("app/builder/_components/StageAnswerPanel.tsx");
  check("C4: the next-step card names its dates by keyDateLabel, never the cut question", (panel.match(/keyDateLabel\(question, serving\(question\.id\)\)/g) ?? []).length === 3 && !/shortLabel\(dateQuestionTextFor\(question, serving\(question\.id\)\)\)/.test(panel));
  check("C4: the Timeline and Case file list (keyDateLines) names each date by keyDateLabel", /keyDateLabel\(question\)/.test(read("app/cases/_components/keyDateLines.ts")) && !/shortLabel/.test(read("app/cases/_components/keyDateLines.ts")));
}
void raceCheck().then(() => {
  if (failures > 0) {
    console.log(`\n${failures} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll case-record checks passed.");
});
