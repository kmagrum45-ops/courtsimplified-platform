/**
 * The amount offered as "the amount claimed" is the one owed, claimed or the
 * damage -- never an amount already paid, a fee or a price -- and nothing is
 * offered when the story leaves it unclear (claimAmount.ts).
 *
 * What it checks: claimAmountFromStory on the stories from the #470 re-test and
 * the cases the earlier readers already handled; that the review panel's
 * suggestion (amountFromStory) and the Small Claims form's own box
 * (extractNarrativePrefill) read the amount the same way, with its sentence.
 *
 * Failure it exists to catch: the #470 re-test, where the review offered $2,000
 * (already paid) when $6,000 was still owed, and a $3,800 fee instead of $2,500
 * of damage. One reader took the first amount in each sentence; the form took
 * the first dollar amount in the whole story.
 *
 * Run: npm run test:claim-amount
 */
import { claimAmountFromStory, moneyMentions } from "../../src/lib/case-system/claimAmount";
import { amountFromStory, amountOfferFromStory } from "../../app/builder/_components/storyAnswers";
import { amountNumber, dollarFiguresIn } from "../../src/lib/case-system/format/dollarFigures";
import { extractNarrativePrefill } from "../../src/lib/case-system/intelligence/narrativePrefill";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const CASES: [string, string, string | null][] = [
  ["paid, then still owed, in one sentence", "I hired Test Renovations Ltd. in March 2026 to build a deck for $8,000. I paid $2,000 and $6,000 is still owed.", "$6,000"],
  ["paid, then still owed, in separate sentences", "I hired them for $8,000. I paid $2,000 and they never finished. $6,000 is still owed back to me.", "$6,000"],
  ["a fee and the damage, in one sentence", "The mechanic charged me a $3,800 fee and caused $2,500 of damage to my car.", "$2,500"],
  ["a fee and the damage, in separate sentences", "The garage charged a $3,800 repair fee. They caused $2,500 in damage.", "$2,500"],
  ["a price and a payment, nothing owed: unclear, so asked", "I hired them to build a deck for $8,000. I paid $2,000 and they never finished.", null],
  ["only a fee: asked", "I was charged a $300 late fee.", null],
  ["a moving fee and what the broken things were worth (#470 re-test)", "Test Movers Inc. charged me a $3,800 moving fee on May 2, 2026. They broke my dining table and TV, worth $2,500 together.", "$2,500"],
  ["the same, in one sentence", "The movers charged a $3,800 moving fee and broke a table and TV worth $2,500 together.", "$2,500"],
  ["a repair estimate, not the deductible paid", "A driver backed into my parked car. The repair estimate is $2,500 and I paid a $500 deductible.", "$2,500"],
  ["a repair fee is a fee, not damage", "The garage charged a $3,800 repair fee. They caused $2,500 in damage.", "$2,500"],
  ["what they want back, over what they are said to owe", "My landlord kept my $1,800 deposit. He says I owe $500 for cleaning but I want the $1,800 back.", "$1,800"],
  // Never a one-click amount already paid, a price or a rent (#471 re-test): asked instead.
  ["the story's only amount was paid: asked", "I paid a contractor $9,000 on May 12, 2026 to fix my roof and he never came back.", null],
  ["a payment to a company with \"Ltd.\": still a payment (the sentence is not cut at \"Ltd.\")", "I paid Test Roofing Ltd. $9,000 on May 12, 2026 to fix my roof and they never came back.", null],
  ["a deposit paid: asked", "a supplier kept my $62,000 deposit and never delivered the equipment.", null],
  ["a monthly rent is never the claim (#471 re-test)", "I rent my apartment for $1,800 a month. The landlord kept my deposit when I moved out.", null],
  ["rent still owed is the claim", "My tenant owes me $3,600 in rent for March and April.", "$3,600"],
  ["an amount the story says nothing about", "The total is 4,800 dollars.", "$4,800"],
  ["'owes them 68000' is $68,000", "a supplier saying my business owes them 68000", "$68,000"],
  ["'12,500 is unpaid' keeps its thousands", "The balance of 12,500 is unpaid.", "$12,500"],
  ["no commas", "they owe me 4500", "$4,500"],
  ["a year is never an amount", "i pay support from a court order in 2022", null],
  // What they want, said as one amount plus another, is the total (#477 re-test, case 19).
  ["a refund plus a replacement, wanted together: the total", "Marcus had his laptop repaired by Circuit Doctors Inc. in July 2026 for $450. He wants a refund of $450 plus the $1,200 he paid to replace it.", "$1,650"],
  ["two prices joined by 'and' are not added", "I hired them for $8,000 and paid $2,000.", null],
  ["'plus' outside what they want is not added", "The bill was $450 plus $60 in tax and I paid it.", null],
  // Claimed as a list, each amount with what it is for (Chrome's forms test on #550, 14 Nov 2026; rule 8: $5,000 / $450 /
  // $18.45 / $5,468.45 the same everywhere): the total, offered with their words. Only after "claim" or "asking for", and
  // only when every amount in the list says what it is for; a list of prices or payments is not added.
  ["amounts claimed as a list, each for something: the total", "On October 4, 2026 I slipped on a wet floor at the Circle K on Sample Road in Ottawa and fell. I want to claim $5,000 for pain and suffering, $450 in lost wages and $18.45 for medicine.", "$5,468.45"],
  ["two amounts claimed, each for something: the total", "The mover broke my table. I am claiming $1,200 for the table and $300 for the delivery.", "$1,500"],
  ["a list of prices, not claimed, is not added", "I paid $1,200 for the table and $300 for the delivery.", null],
  // What the person says they want names the amount claimed, over a total paid, a repair or a rental (story-proof replay,
  // 31 Dec 2026: with no AI reading, T4 offered "I paid $8,400 in total", T1 a $4,350 repair, T5 a $420 rental).
  ["what they want, over a total paid (T4)", "I paid $8,400 in total. The fence fell. I want $7,150: $6,900 to rebuild the fence and $250 for the removal.", "$7,150"],
  ["what they want, over a repair (T1)", "Bayview Auto replaced the transmission for $4,350 on September 9. I want my $4,500.", "$4,500"],
  ["what they want, over a rental (T5)", "I rented a car for $420 in total. I want $8,895: $6,850 for the engine, $165 for the tow and $420 for the rental car.", "$8,895"],
  ["what they want, after \"which is\" (T3)", "I want back what it costs me beyond the $10,000 I didn't pay, which is $9,700, plus interest and my court costs.", "$9,700"],
  ["what they want for one item, beside other amounts claimed, is not the total", "I missed 3 days of work at $150 a day, $450 in all, and paid $18.45 for medicine. I want $5,000 for pain and suffering.", null],
  ["what they want, with interest after it (F-1)", "On March 2 I sent them $4,000 and later $2,500, $6,500 in total. I want $5,500 plus interest at 5% per year.", "$5,500"],
  ["what someone else wants is not the person's claim (only \"I\" or \"we\")", "My landlord wants $300 for cleaning. I want my $1,800 deposit back.", "$1,800"],
];
for (const [name, story, want] of CASES) {
  const got = claimAmountFromStory(story);
  check(`${name}: ${want ?? "nothing offered"}`, (got?.value ?? null) === want, JSON.stringify(got));
  if (got) check(`${name}: shown with the sentence it came from`, story.includes(got.quote));
  check(`${name}: the review's suggestion reads it the same way`, (amountFromStory(story)?.value ?? null) === want);
  const form = extractNarrativePrefill({ narrative: story, courtPath: "small-claims" }).facts.find((fact) => fact.field === "amountClaimed");
  check(`${name}: the Small Claims form's own box reads it the same way`, (form ? String(form.value) : null) === want, JSON.stringify(form ?? null));
}

// Build spec Appendix A, S3 (23 Dec 2026): the claim number "SC-26-00412" was offered as an amount of $412, and "She claims
// $3,200" as the person's own claim. A number that is part of a reference is never money, and what the other side claims
// is the claim against the person.
{
  const reference = "On November 2, 2026, I was handed a Plaintiff's Claim, claim number SC-26-00412, from the Small Claims Court in Hamilton.";
  check("a claim number's digits are never money", moneyMentions(reference).length === 0, JSON.stringify(moneyMentions(reference)));
  check("a number joined by a dash or a slash to a reference is never money", moneyMentions("My file is CV-25-1234/B and unit 7.").length === 0, JSON.stringify(moneyMentions("My file is CV-25-1234/B and unit 7.")));
  const theirs = "She claims $3,200 because a branch from my maple tree fell on her garage roof.";
  check("what she claims is the claim against the person", moneyMentions(theirs).every((mention) => mention.kind === "against") && moneyMentions(theirs).length === 1, JSON.stringify(moneyMentions(theirs)));
  check("what she claims is never offered as the person's own amount", claimAmountFromStory(`${reference} ${theirs}`) === null, JSON.stringify(claimAmountFromStory(`${reference} ${theirs}`)));
  check("the person's own claim beside it still reads", claimAmountFromStory("I am suing for $9,000.")?.value === "$9,000");
  // The offer's quote is the sentence that writes its figure, never one whose digits hold it once spaces and commas are gone
  // (M-1: $420 quoted from "On September 14, 2026, ..."). A date's digits hold 420; the figure is in the last sentence (a payment, so the strict reader leaves it to the offer's own finder).
  const dated = "On September 14, 2026, I emailed the company. I paid $420 for the dresser.";
  const offer = amountOfferFromStory(dated);
  check("an offered amount is quoted from the sentence that writes it, not from digits inside a date", offer !== null && dollarFiguresIn(offer.quote, { bare: true }).some((figure) => figure.value === amountNumber(offer.value)), JSON.stringify(offer));
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS claim amount: the amount owed or claimed, never one paid or a fee, nothing when unclear");
