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
import { amountFromStory } from "../../app/builder/_components/storyAnswers";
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
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS claim amount: the amount owed or claimed, never one paid or a fee, nothing when unclear");
