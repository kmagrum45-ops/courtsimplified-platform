/**
 * A FACT SHOWN ON A LINE OF ITS OWN BEGINS WITH A CAPITAL (site owner, 4 Dec 2026, item 2: story 8's "What was agreed"
 * read "borrowed $4,000 …", story 17's "The facts you disagree with" read "the money was a gift for my birthday …").
 *
 * Cause: a fact read from the story is held as the words the story gave, which often begin mid-sentence. The record keeps
 * them as given (a draft or a form may put them inside a sentence of its own, so the held value is never changed); a
 * screen that shows one as a line of its own shows it through here. Every such line: page 2's "What we have"
 * (flow/reviewLines.ts) and the case page (CaseFilePanel.tsx), slots, stated extras and Questions page answers alike.
 *
 * Only the first letter changes, and only when it is a lowercase letter that starts a plain word: never a word that
 * already carries a capital inside it ("iPhone", "eBay"), an email or web address, or anything with a digit in it.
 * Screen check: tests/browser/acceptance/rules.ts "(capital) a line begins with a capital".
 */
export function asLine(words: string): string {
  const start = words.length - words.trimStart().length;
  const first = words.slice(start).split(/\s/)[0] ?? "";
  if (!/^[a-z]/.test(first) || /[A-Z]/.test(first) || /[@/:\d]/.test(first)) return words;
  return words.slice(0, start) + first[0].toUpperCase() + words.slice(start + 1);
}
