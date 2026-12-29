/**
 * THE SEVEN SMALL CLAIMS WORDING CHANGES APPROVED BY THE FOUNDERS ON 2026-11-09 (Review and Decisions Log) ARE IN EVERY
 * STAGE NAMED, AND IN NO OTHER.
 *
 * For each change: the old sentence is absent and the new one present in the named section of every named stage's
 * published answer (stageAnswers.published.json), and neither the new nor the old sentence is in any other stage. The two
 * "Your deadline" changes are also checked at their one source, the stage map's deadline qualifiers (stageMap.ts), which
 * the published deadline sections are rendered from byte for byte (blockGates.ts). Each changed sentence's verdict must
 * carry the quote it was approved with, found in the saved official text (findQuote); the deadline sentences carry their
 * rules beside the qualifier (r. 1.02 (1), r. 11.02 (1), r. 11.1.01 (2)).
 *
 * Also (owner, 2026-11-09): "delivery confirmation" is the one term added to the reading gate's term-of-art list for change
 * 4, and the gate still fails a block that is hard to read for any other reason.
 *
 * WHAT FAILURE THIS CATCHES: an approved wording change lost, applied to the wrong stage, or applied on one screen only;
 * or the reading exception widened.
 *
 * Run: npm run test:wording-20261109
 */
import lib from "../../src/lib/content-library/published/stageAnswers.published.json";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { findQuote } from "../content/verifiedContentPipeline";
import { assessReadability, TERMS_OF_ART } from "../../src/lib/content-library/readabilityExceptions";
import { answerText } from "../../src/lib/content-library/stageAnswers";
import { practicalFor } from "../../src/lib/content-library/nextStepPractical";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

type Block = { stageId: string; whatsHappening: string; whatToDoNext: string; whatHappensAfter: string; yourDeadline: string | null; verification: { verdicts: { sentence: string; quote: string; sourceId: string }[] } };
const blocks = (lib as unknown as { blocks: Block[] }).blocks;
const TEN = ["claim-issued-not-served", "service-attempted-failed", "six-month-service-window-expired", "served-awaiting-defence", "defence-period-expired-no-defence", "defendant-noted-in-default", "assessment-of-damages-needed", "defence-filed", "awaiting-settlement-conference", "settlement-conference-held"].map((s) => `plaintiff:${s}`);

/**
 * `fee`: the approved sentence typed a fee, which the one fee owner now shows on the step's card (site owner, 28 Dec 2026,
 * Job 1: courtFees.ts, the January 1, 2027 fees). The answer keeps `kept` (the approved words without the fee; null when
 * the sentence was only the fee), the typed sentence is gone, and the step's card lists `ids`.
 */
type Change = { n: number; section: keyof Block; stages: string[]; old: string; now: string; quotes?: { sentence: string; quote: string }[]; fee?: { kept: string | null; ids: string[] } };
const CHANGES: Change[] = [
  { n: 1, section: "whatToDoNext", stages: ["plaintiff:claim-drafted-not-filed"],
    old: "The fee is $108, or $228 if you filed 10 or more claims at that office this calendar year.",
    now: "The fee is $108, or $228 if you have already filed 10 or more claims at that court office this calendar year.",
    quotes: [{ sentence: "The fee is $108, or $228 if you have already filed 10 or more claims at that court office this calendar year.", quote: "has already filed 10 or more claims in the same office in that calendar year" }],
    fee: { kept: null, ids: ["sc-claim", "sc-claim-frequent"] } },
  { n: 2, section: "whatHappensAfter", stages: ["plaintiff:claim-drafted-not-filed"],
    old: "You cannot file online to meet a deadline that is 3 business days away or less. Court",
    now: "You cannot file online to meet a deadline that is 3 business days away or less. Instead, you can file in person at the courthouse, by mail or by email.",
    quotes: [{ sentence: "Instead, you can file in person at the courthouse, by mail or by email.", quote: "If you cannot submit your documents online, you may file them" }] },
  { n: 3, section: "yourDeadline", stages: TEN,
    old: "This does not apply if the action was already decided by an order. Nor",
    now: "This does not apply if the action was already decided by an order. An order includes a judgment, such as a default judgment signed by the clerk." },
  { n: 4, section: "whatHappensAfter", stages: ["plaintiff:service-attempted-failed"],
    old: "Home and company service takes effect on the fifth day after mailing, or after the courier verifies delivery.",
    now: "The envelope method and the company mailing take effect on the fifth day after mailing, or after the courier verifies delivery. Registered mail or courier to the home takes effect on the date of the signature shown on the delivery confirmation.",
    quotes: [{ sentence: "Registered mail or courier to the home takes effect on the date of the signature shown on the delivery confirmation.", quote: "Service under subrule (7) is effective on the date on which receipt of the copy of the claim is verified by signature" }] },
  { n: 5, section: "whatsHappening", stages: ["plaintiff:served-awaiting-defence"],
    old: ". Every Saturday and Sunday counts as a holiday.",
    now: "Under the Small Claims Court rules, every Saturday and Sunday counts as a holiday.",
    quotes: [{ sentence: "Under the Small Claims Court rules, every Saturday and Sunday counts as a holiday.", quote: "\"holiday\" means, (a) any Saturday or Sunday" }] },
  { n: 6, section: "whatToDoNext", stages: ["plaintiff:assessment-of-damages-needed"],
    old: "One way is a motion in writing, by filing a Notice of Motion and Supporting Affidavit (Form 15A), for a fee.",
    now: "One way is a motion in writing, by filing a Notice of Motion and Supporting Affidavit (Form 15A); the fee is $127.",
    quotes: [{ sentence: "One way is a motion in writing, by filing a Notice of Motion and Supporting Affidavit (Form 15A); the fee is $127.", quote: "a notice of motion for a consent order (except a notice of motion under the Wages Act), $127." }],
    fee: { kept: "One way is a motion in writing, by filing a Notice of Motion and Supporting Affidavit (Form 15A).", ids: ["sc-motion"] } },
  { n: 7, section: "yourDeadline", stages: ["plaintiff:assessment-of-damages-needed"],
    old: "Nor does it apply if an offer to settle was accepted and filed, or if you are under disability.",
    now: "Nor does it apply if an offer to settle was accepted and filed, if the defence admits liability for your claim and proposes terms of payment, or if you are under disability." },
];

for (const change of CHANGES) {
  for (const stageId of change.stages) {
    const block = blocks.find((b) => b.stageId === stageId);
    const text = String(block?.[change.section] ?? "");
    if (change.fee) {
      const card = practicalFor(stageId, "small-claims", "", false);
      const listed = [...(card?.fees ?? []), ...(card?.otherFees ?? [])].map((fee) => fee.id);
      if (change.fee.kept) check(`${change.n}. ${stageId} ${String(change.section)}: the approved words, without the typed fee, are there`, text.includes(change.fee.kept));
      check(`${change.n}. ${stageId} ${String(change.section)}: the typed fee is gone (courtFees.ts owns it)`, !text.includes(change.now) && !text.includes(change.old));
      check(`${change.n}. ${stageId}: the step's card lists the fee from the owner`, change.fee.ids.every((id) => listed.includes(id)), listed.join(", "));
      continue;
    }
    check(`${change.n}. ${stageId} ${String(change.section)}: the new wording is there`, text.includes(change.now));
    check(`${change.n}. ${stageId} ${String(change.section)}: the old wording is gone`, !text.includes(change.old));
    for (const { sentence, quote } of change.quotes ?? []) {
      const verdict = block?.verification.verdicts.find((v) => v.sentence === sentence);
      check(`${change.n}. ${stageId}: the new sentence carries its approved quote, found in the saved text`, Boolean(verdict && verdict.quote.includes(quote) && findQuote(quote)), JSON.stringify(verdict));
    }
  }
  // In no other stage. Change 7 brings the one stage in line with nine others that already say it, so for it: the old
  // wording is in no stage at all.
  const all = (b: Block) => [b.whatsHappening, b.whatToDoNext, b.whatHappensAfter, b.yourDeadline ?? ""].join("\n");
  if (change.n === 7) {
    const old = blocks.filter((b) => all(b).includes(change.old));
    check("7. the old wording is in no stage", old.length === 0, old.map((b) => b.stageId).join(", "));
  } else {
    // A later approval that puts the same approved sentence in another stage is not a misplacement: change 10 of
    // 2026-11-21 matches change 1's fee sentence in notice-deadline-missed, and change 14 adds change 5's holiday
    // sentence to the defendant's served stage (verifyLegalChanges20261121.ts checks both).
    const LATER_APPROVED: Record<number, string[]> = { 1: ["before-filing:notice-deadline-missed"], 5: ["defendant:served-defence-period-running"] };
    const others = blocks.filter((b) => !change.stages.includes(b.stageId) && !(LATER_APPROVED[change.n] ?? []).includes(b.stageId) && all(b).includes(change.now));
    check(`${change.n}. the new wording is in no other stage`, others.length === 0, others.map((b) => b.stageId).join(", "));
  }
}

// The deadline changes at their one source: the stage map's qualifiers, with their rules beside them.
const C3 = CHANGES[2];
const C7 = CHANGES[6];
for (const stage of ALL_STAGES) {
  const qualifiers = stage.deadlines.map((d) => d.qualifier ?? "").join("\n");
  const named3 = C3.stages.includes(stage.id);
  if (named3) {
    check(`3. stage map ${stage.id}: the qualifier holds the new sentence`, qualifiers.includes(C3.now));
    const rules = stage.deadlines.flatMap((d) => d.exceptions).map((c) => c.pinpoint);
    check(`3. stage map ${stage.id}: r. 1.02 (1) and r. 11.02 (1) are shown beside it`, rules.includes("r. 1.02 (1)") && rules.includes("r. 11.02 (1)"), rules.join(", "));
  } else check(`3. stage map ${stage.id}: not changed`, !qualifiers.includes(C3.now));
  if (stage.id === "plaintiff:assessment-of-damages-needed") {
    check("7. stage map: the qualifier holds the new sentence", qualifiers.includes(C7.now));
    check("7. stage map: r. 11.1.01 (2) is shown beside it", stage.deadlines.flatMap((d) => d.exceptions).some((c) => c.pinpoint === "r. 11.1.01 (2)"));
  }
  check(`7. stage map ${stage.id}: the old wording is gone`, !qualifiers.includes(C7.old));
}

// Change 4 and the reading gate (owner's decision, 2026-11-09): "delivery confirmation" (r. 8.03 (8)) is the one term
// added to the term-of-art list. The exception stays narrow: a block that is hard to read for any other reason still fails.
// Since 2026-11-21 the reading level is a warning, never a failure (site owner), and change 20 of that day made this
// block read above grade 8 even with the term replaced. What still holds: the term list stays exactly these two terms.
check("8. the term list holds exactly \"settlement conference\" and \"delivery confirmation\"", JSON.stringify(TERMS_OF_ART.map((t) => t.term)) === JSON.stringify(["settlement conference", "delivery confirmation"]));
const HARD = "Notwithstanding the aforementioned circumstances, the respondent's comprehensive documentation substantially demonstrates organizational irregularities necessitating extraordinary administrative reconsideration. ";
check("9. a block too hard to read with no listed term still fails", assessReadability(HARD.repeat(3)).withinTarget === false && assessReadability(HARD.repeat(3)).exception === null);
check("9. a block too hard to read for other reasons still fails, even naming the delivery confirmation", (() => { const a = assessReadability(`${HARD.repeat(3)}Keep the delivery confirmation.`); return a.withinTarget === false && a.exception === null; })());
check("9. naming the delivery confirmation more than twice is not excused", (() => { const a = assessReadability(`Find the delivery confirmation. Read the delivery confirmation. Keep the delivery confirmation. ${HARD}`); return a.withinTarget === false && a.exception === null; })());

console.log(failures ? `\n${failures} check(s) failed.` : "\nThe seven wording changes of 2026-11-09 are in every stage named and no other.");
process.exit(failures ? 1 : 0);
