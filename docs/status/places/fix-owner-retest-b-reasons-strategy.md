# Places list: the defence's reasons keep the plaintiff's claim as the plaintiff's, and say "I owe nothing" once; case strategy never cuts a word (owner's retest of test B, 27 Dec 2026, items 2 and 6)

## The fact

- Item 2: "Defence reasons (A1b for 9A): what the plaintiff claims stays the plaintiff's claim, never the defendant's own
  statement: 'The plaintiff claims $3,200, saying that a branch from my maple tree fell on her garage roof on August 14,
  2026.' Keep the amount claimed. Don't say 'I owe nothing' twice. Add a check on all defendant fixtures."
- Item 6: "Case strategy: no sentence or heading cut mid-word ('you intend to rely on tha', 'award her up to t', 'each
  required elem.'); numbering in order with no repeats."

Courts and sides: item 2, Small Claims, the person being sued (Form 9A, built by code and drafted); item 6, the strategy
section, every court and side.

**Causes (read in the code and run on the saved readings, free):**
- Item 2: Form 9A's code paragraphs print the person's sentence "She claims $3,200 because a branch ... fell ..." word for
  word among their own (`ownParagraphsOf`), so "because" states the plaintiff's cause as the defendant's; a drafted 9A
  (A1b) can restate it in the first person ("On August 14, 2026, a branch from my maple tree fell on her garage roof."). Frame
  2 prints "I do not accept that I owe any of the amount claimed." and change g then adds their own denial ("I don't think
  I owe her anything."), checked only against the paragraphs, never frame 2.
- Item 6: the checked answer cuts each unconfirmed point's topic at 80 characters (`checkedAnswer.ts` :478, :616-617,
  :624-625) and the panel prints them with a full stop ("each required elem."); each of the strategy's four seats draws its
  own numbered list and references, so numbers restart and one source gets two numbers.

**The fix:**
- Item 2: one function, `claimedAgainstParagraph` (claimReasons.ts), finds the person's sentence saying what is claimed from
  them (a claim word and the amount claimed against them) and prints it as the plaintiff's: "The plaintiff claims {the
  amount as they wrote it}, saying that {their words after "because" or "saying"}." Both 9A paths print it after frame 2;
  the code path leaves the sentence out of the person's own paragraphs; the drafted path leaves out a drafted sentence that
  restates the plaintiff's words as the person's own (and prints the paragraph only when the draft does not already give the
  amount claimed). Change g prints nothing when frame 2 already says "I do not accept that I owe any of the amount claimed."
  and their denial names no one else (T2's "if anyone owes her it's Stoneline, not me" stays).
- Item 6: one `topicOf` (checkedAnswer.ts) gives a point's topic as its whole first sentence, never cut; the strategy panel
  numbers its references once across its seats.

## Every place

(Line numbers are before the edit.)

**Item 2**
- [src/lib/case-system/forms/claimReasons.ts:290](src/lib/case-system/forms/claimReasons.ts#L290): `defenceCodeParagraphsOf` (the code path).
- [src/lib/case-system/forms/claimReasons.ts:262](src/lib/case-system/forms/claimReasons.ts#L262): `defenceParagraphsOf` (the drafted path).
- [src/lib/case-system/forms/claimReasons.ts:303](src/lib/case-system/forms/claimReasons.ts#L303): `raisedSentence` (change g).
- [src/lib/case-system/forms/claimReasons.ts:317](src/lib/case-system/forms/claimReasons.ts#L317): `acceptedSentence` (frame 2), unchanged.
- [src/lib/case-system/forms/claimReasons.ts:204](src/lib/case-system/forms/claimReasons.ts#L204): `claimReasonsOf`, what Form 9A's reasons box, the Drafts page and the Forms tab print.
- [src/lib/case-system/forms/admission.ts:53](src/lib/case-system/forms/admission.ts#L53): `amountClaimedAgainst`, read.

**Item 6**
- [src/lib/case-system/retrieval/checkedAnswer.ts:478](src/lib/case-system/retrieval/checkedAnswer.ts#L478), [:616](src/lib/case-system/retrieval/checkedAnswer.ts#L616), [:624](src/lib/case-system/retrieval/checkedAnswer.ts#L624): the cuts.
- [app/_components/CheckedAnswerPanel.tsx:20](app/_components/CheckedAnswerPanel.tsx#L20): `numberedSources`; the "could not confirm" line at :122.
- [app/_components/StrategyPanel.tsx:70](app/_components/StrategyPanel.tsx#L70): one panel per seat.

**Checks**
- `test:claim-reasons` (verifyClaimReasons.ts): over every defendant saved reading (S3's three, T2's two), the claim is the plaintiff's ("The plaintiff claims"), the amount once, one denial; checks 15 and 15b follow the rule.
- `test:checked-answer`, `test:strategy`: no topic cut mid-word; one numbering across the seats.

## How searched

- Item 2: `grep -rn "defenceCodeParagraphsOf\|defenceParagraphsOf\|raisedSentence\|acceptedSentence"` (claimReasons.ts and the checks); the words "I do not accept that I owe".
- Item 6: `grep -n "slice(0, 80)\|slice(0, 120)"` in checkedAnswer.ts; `grep -rn "numberedSources\|CheckedAnswerPanel"` over app.

## The one owner

Item 2: `claimedAgainstParagraph`. Item 6: `topicOf`; the strategy panel's one numbering.
