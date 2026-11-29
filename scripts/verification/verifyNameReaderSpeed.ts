/**
 * THE NAME READER NEVER STOPS THE SERVER (28 Nov 2026; CI's update-screen-case-file timeout on #570, names-unhidden and
 * one-asker-story-facts).
 *
 * Every route behind the confirmed-guidance gate reads the names in the whole saved case before it runs
 * (requestNames.ts savedCaseNameLabels), and a saved case carries the site's own saved analysis too: 300,000 characters,
 * 4,000 sentences on staging's largest. The name patterns' word (storyAnswers.ts NAME_WORD) could split one long
 * lower-case run in exponentially many ways and tried each whenever the rest of a pattern failed. Reading one saved case
 * took 6 to 9 seconds of the server's only thread, and every other request to it waited, so a save sent meanwhile
 * (POST /api/cases/facts) passed its 10-second limit. One sentence opening with three capitalised 13-letter words took
 * 136 seconds.
 *
 * What it checks:
 *   1. every name pattern answers a hostile sentence (three long capitalised words, then words no pattern wants) in a few
 *      milliseconds, in each place a pattern reads a name (sentence start, after a colon, after "my ex", a title, a
 *      possessive);
 *   2. the whole name reader (namesInStory, storyNames, the saved-case and request-body labels) reads a synthetic saved
 *      case of over 250,000 characters within a budget far above what it needs and far below what the old word took;
 *   3. the word still reads every word the earlier form, `\p{Lu}\p{Ll}+(?:[-'’]?\p{Lu}?\p{Ll}+)*`, read, on every short
 *      word built from capitals, lower case, hyphens and apostrophes (it may read more: names read whole), and answers
 *      long words with a failing tail within the per-pattern budget;
 *   4. names written with a hyphen, an apostrophe or an inner capital are still found whole;
 *   5. a saved case whose saved texts repeat (as the site's own saved analysis does: staging's largest held 2.3 million
 *      characters in 32,000 lines, 1,360 of them different) is read within the budget, each line once, and a name in
 *      it is still found (requestNames.ts distinctLines).
 * What failure it exists to catch: a name pattern that can backtrack without end, or a reader that reads every copy of
 * a saved case's repeated text, either of which freezes the whole server for everyone while it reads one case, and
 * shows up only as other requests timing out.
 *
 * Costs nothing. Run: npm run test:name-reader-speed
 */
import { NAME_WORD, namesInStory, STORY_NAME_PATTERNS } from "../../app/builder/_components/storyAnswers";
import { bodyNameLabels, savedCaseNameLabels, storyNames } from "../../src/lib/security/requestNames";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : ` -- ${detail}`}`);
};
const timed = <T>(work: () => T): [T, number] => {
  const start = performance.now();
  const result = work();
  return [result, performance.now() - start];
};

// 1. Each pattern, on hostile sentences: three capitalised ten-letter words and a tail no pattern wants.
const long = (letter: string) => `${letter.toUpperCase()}${letter.repeat(9)}`;
const three = `${long("b")} ${long("d")} ${long("f")}`;
const HOSTILE = [
  `${three} went home.`,
  `Note: ${three} went home.`,
  `My ex ${three} went home.`,
  `Dr. ${three} went home.`,
  `I married ${three} went home.`,
  `${three}x went home.`,
];
const PER_PATTERN_MS = 50;
const slow: string[] = [];
for (const { pattern } of STORY_NAME_PATTERNS) {
  for (const sentence of HOSTILE) {
    const [, ms] = timed(() => [...sentence.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))]);
    if (ms > PER_PATTERN_MS) slow.push(`${pattern.source.slice(0, 50)}… on "${sentence}": ${Math.round(ms)} ms`);
  }
}
check(`1. every name pattern answers each hostile sentence within ${PER_PATTERN_MS} ms`, slow.length === 0, slow.slice(0, 4).join(" | "));

// 2. The whole reader on a synthetic saved case of over 250,000 characters (near the size of staging's largest), its own
// saved analysis included: sentences that open with capitalised words, as a saved analysis does. (Ordinary words, so the
// old word fails here in under a minute rather than hanging: one of its patterns took 14 s on these 2,400 sentences.)
const analysisSentence = (i: number) => `Payment Agreement Evidence ${i} explain what the court looks at when deciding whether the agreement was made.`;
const analysis = Array.from({ length: 2_400 }, (_, i) => analysisSentence(i)).join(" ");
const saved = {
  intakeData: { facts: "Synthetic: I lent my friend Jordan Testfield $4,000 and he did not pay it back.", analysis: { summary: analysis } },
  intakeCheckpoint: { sections: { story: { text: "Synthetic: I lent my friend Jordan Testfield $4,000 and he did not pay it back." } } },
};
const size = JSON.stringify(saved).length;
const WHOLE_MS = 3_000;
const [labels, wholeMs] = timed(() => [savedCaseNameLabels(saved), bodyNameLabels({ intake: saved.intakeData }), storyNames(analysis), namesInStory(analysis)]);
check(`2. the whole name reader reads a ${Math.round(size / 1000)} KB saved case within ${WHOLE_MS} ms`, size > 250_000 && wholeMs < WHOLE_MS, `${Math.round(wholeMs)} ms`);
check("2. it still finds the name the story gives", JSON.stringify(labels[0]).includes("Jordan Testfield"), JSON.stringify(labels[0]).slice(0, 200));

// 3. Every word the earlier form read is still read (on every short word over a small alphabet). The word may read more
// (names read whole, 28 Nov 2026: "O'Neil", "al-Rashid"); it may never stop reading a word it read.
const OLD_WORD = new RegExp("^\\p{Lu}\\p{Ll}+(?:[-'’]?\\p{Lu}?\\p{Ll}+)*$", "u");
const NEW_WORD = new RegExp(`^${NAME_WORD}$`, "u");
const ALPHABET = ["A", "B", "a", "b", "-", "'"];
const lost: string[] = [];
let tried = 0;
let gained = 0;
const grow = (word: string) => {
  if (word.length) {
    tried += 1;
    const before = OLD_WORD.test(word);
    const now = NEW_WORD.test(word);
    if (before && !now) lost.push(word);
    if (!before && now) gained += 1;
  }
  if (word.length < 7) for (const letter of ALPHABET) grow(word + letter);
};
grow("");
check(`3. every word the earlier form read is still read (${tried} words of up to 7 characters; ${gained} more read now)`, lost.length === 0, lost.slice(0, 8).join(", "));
// The same, timed: the longest of these words, each with a failing tail, read within the per-pattern budget.
const [, wordsMs] = timed(() => { for (const word of ["Aaaaaaaaaaaaaaaaaaaaaaaa", "A'Bbbbbbbbbbbbbbbbbbbbb", "al-Bbbbbbbbbbbbbbbbbbbbb"]) new RegExp(`(?:^|\\s)(?:${NAME_WORD}\\s+){1,4}zzz`, "u").test(`${word} ${word} ${word} ${word} ${word}.`); });
check(`3. the word answers long words with a failing tail within ${PER_PATTERN_MS} ms`, wordsMs < PER_PATTERN_MS, `${Math.round(wordsMs)} ms`);

// 4. Names with a hyphen, an apostrophe or an inner capital are still found whole.
const found = (sentence: string) => namesInStory(sentence).map((person) => person.name);
const WHOLE = [
  ["My ex, Anne-Marie Smith-Jones, moved out.", "Anne-Marie Smith-Jones"],
  ["My friend Jordan Ra'ed kept the deposit.", "Jordan Ra'ed"],
  ["Dr. Ronald McDonald signed the note.", "Ronald McDonald"],
  ["Jordan Ra’ed and I lived together.", "Jordan Ra’ed"],
] as const;
for (const [sentence, name] of WHOLE) check(`4. "${name}" is found whole`, found(sentence).includes(name), JSON.stringify(found(sentence)));

// 5. A saved case whose saved texts repeat: the same 800-character passage in 4,000 saved fields (3.3 MB, near staging's largest), as a saved
// analysis repeats the library's sentences, with the person's story beside it.
const passage = `${Array.from({ length: 9 }, (_, i) => `Payment Agreement Evidence ${i} explain what the court looks at when the money was lent.`).join(" ")}`;
const repeated = {
  intakeData: { facts: "Synthetic: my friend Jordan Testfield borrowed $4,000.", analysis: Object.fromEntries(Array.from({ length: 4_000 }, (_, i) => [`part${i}`, passage])) },
  intakeCheckpoint: { sections: { story: { text: "Synthetic: my friend Jordan Testfield borrowed $4,000." } } },
};
const repeatedSize = JSON.stringify(repeated).length;
const REPEATED_MS = 1_000;
const [repeatedLabels, repeatedMs] = timed(() => savedCaseNameLabels(repeated));
check(`5. a ${Math.round(repeatedSize / 1_000_000)} MB saved case of repeated saved texts is read within ${REPEATED_MS} ms`, repeatedSize > 3_000_000 && repeatedMs < REPEATED_MS, `${Math.round(repeatedMs)} ms`);
check("5. its story's name is still found", repeatedLabels.some((label) => label.name === "Jordan Testfield"), JSON.stringify(repeatedLabels).slice(0, 200));

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe name reader: every check passed.");
