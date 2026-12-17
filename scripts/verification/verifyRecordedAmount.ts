/**
 * A recorded amount is formatted when it is a plain number, and returned
 * untouched when it is not.
 *
 * COSTS NOTHING. Pure function calls.
 *
 * WHY THE SECOND HALF MATTERS MORE THAN THE FIRST. Formatting "10000.00" as
 * "$10,000" is cosmetic (cents only when there are cents: full review of 3 Dec 2026, I). Formatting "about $10,000 plus costs" as
 * "$10,000" would delete "about" and "plus costs" — a change to what the
 * user said about their own claim, made by display code, with no way for them
 * to see it happened. The strict-parse behaviour is the thing being defended
 * here; the pretty output is incidental.
 *
 * Run: node --import tsx scripts/verification/verifyRecordedAmount.ts
 */

import { pathToFileURL } from "node:url";

import {
  formatRecordedAmount,
  parseRecordedAmount,
} from "../../src/lib/case-system/format/recordedAmount";

let failures = 0;

function check(name: string, ok: boolean, detail?: string): void {
  if (ok) {
    console.log(`pass  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

function expectFormat(input: string, expected: string): void {
  const actual = formatRecordedAmount(input);
  check(
    `${JSON.stringify(input)} -> ${JSON.stringify(expected)}`,
    actual === expected,
    `got ${JSON.stringify(actual)}`,
  );
}

function main(): void {
  // ---- The same number, written several ways, renders identically ----

  // "ten thousand": written wholly in words, the same number (#477 re-test: amounts are kept as numbers).
  const sameNumber = ["10000.00", "$10,000", "10,000.00", "10000", "$10,000.00", "ten thousand"];
  const rendered = sameNumber.map((value) => formatRecordedAmount(value));

  check(
    "every spelling of ten thousand renders identically",
    new Set(rendered).size === 1 && rendered[0] === "$10,000",
    `got ${JSON.stringify(rendered)}`,
  );

  expectFormat("10000.00", "$10,000");
  expectFormat("$10000.5", "$10,000.50");
  expectFormat("  $1 234.56  ", "$1,234.56");
  expectFormat("0.75", "$0.75");
  expectFormat("1000000", "$1,000,000");

  // ---- An amount written wholly in words is a number too (#477 re-test) ----
  expectFormat("twenty five hundred", "$2,500");
  expectFormat("Twenty-five hundred dollars", "$2,500");
  expectFormat("one thousand two hundred and fifty", "$1,250");
  expectFormat("2500 dollars", "$2,500");
  // A qualifier in words is kept, as with digits.
  expectFormat("about three thousand", "about three thousand");
  expectFormat("ten grand", "ten grand");
  expectFormat("three thousand or so", "three thousand or so");

  // ---- A trailing period is punctuation, not a qualifier ----
  //
  // "$2,800." is what a person types at the end of a sentence. The strict
  // parse used to reject it, which sent a plain amount down the same path as
  // "about $540" — the opposite of the distinction this file draws.
  //
  // The property: a trailing period does not change WHICH number a string
  // names, so the string with it and the string without it must agree.

  const withAndWithoutPeriod: [string, string][] = [
    ["$2,800.", "$2,800"],
    ["10000.", "10000"],
    ["$1 234.56.", "$1 234.56"],
  ];

  for (const [withPeriod, without] of withAndWithoutPeriod) {
    check(
      `${JSON.stringify(withPeriod)} parses the same as ${JSON.stringify(without)}`,
      parseRecordedAmount(withPeriod) === parseRecordedAmount(without) &&
        parseRecordedAmount(withPeriod) !== null,
      `got ${JSON.stringify(parseRecordedAmount(withPeriod))} vs ${JSON.stringify(parseRecordedAmount(without))}`,
    );
  }

  expectFormat("$2,800.", "$2,800");

  // Only ONE period, and only at the end. These must still fail.
  for (const value of ["1.5.0", "...", "$.", "10..", "2,800.."]) {
    check(
      `${JSON.stringify(value)} is still unparseable`,
      parseRecordedAmount(value) === null,
      `got ${JSON.stringify(parseRecordedAmount(value))}`,
    );
  }

  // A period followed by digits is a decimal and must be untouched.
  check(
    "a real decimal is unaffected by the trailing-period rule",
    parseRecordedAmount("$10,000.50") === 10000.5,
    `got ${JSON.stringify(parseRecordedAmount("$10,000.50"))}`,
  );

  // ---- Anything carrying a qualifier is returned EXACTLY as typed ----
  //
  // Each of these contains a parseable number. Formatting it would drop the
  // words around it, which is the defect.

  const qualified = [
    "about $10,000 plus costs",
    "approximately 10000",
    "$10,000 to $12,000",
    "10000 CAD plus interest",
    "at least $5,000",

    "unknown",
    "TBD",
  ];

  for (const value of qualified) {
    check(
      `${JSON.stringify(value)} is returned untouched`,
      formatRecordedAmount(value) === value,
      `got ${JSON.stringify(formatRecordedAmount(value))}`,
    );
  }

  // ---- Nothing in, nothing out ----

  check("an empty string stays empty", formatRecordedAmount("") === "");
  check("whitespace only stays empty", formatRecordedAmount("   ") === "");
  check("a non-string is empty", formatRecordedAmount(undefined) === "");
  // A saved number carries no words of the person's to lose: it is written exactly as its own digits would be (a
  // document's amount comes back from the numeric column as a JSON number; round of 15 Dec 2026, G2). A number that is
  // not finite is nothing to show. (This line used to pin "a number is empty", a type guard from when the function took
  // only text.)
  check("a saved number is written as its digits are", [10000, 9800, 9800.5, 0.5].every((value) => formatRecordedAmount(value) === formatRecordedAmount(String(value))));
  check("a number that is not finite is empty", [Number.NaN, Number.POSITIVE_INFINITY].every((value) => formatRecordedAmount(value) === ""));

  // A non-empty input NEVER yields an empty output. Losing the user's text
  // entirely is worse than showing it unformatted.
  for (const value of [...sameNumber, ...qualified, "$", "-", "1,2,3"]) {
    check(
      `${JSON.stringify(value)} never renders as empty`,
      formatRecordedAmount(value).length > 0,
    );
  }

  // ---- The parse agrees with the format ----

  check("parse returns null exactly when format passes through",
    qualified.every((value) => parseRecordedAmount(value) === null) &&
      sameNumber.every((value) => parseRecordedAmount(value) === 10000),
  );

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
