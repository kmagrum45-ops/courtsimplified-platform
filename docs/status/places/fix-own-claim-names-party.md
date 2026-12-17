# Places list: fix/own-claim-names-party

## The fact

The person being sued's own claim (a defendant's claim, Form 10A): the question, and whom the claim is against, named wherever the answer shows. Owner's round of 15 Dec 2026, E7:

- the question reads "Do you want to make a claim of your own in this case (a defendant's claim, Form 10A)?", with the answers Yes / No / I'm not sure;
- the answer's line names the party: "A claim of your own against TEST Stoneline Concrete Ltd.: Yes" (not "against them");
- "Who your own claim is against: TEST Stoneline Concrete Ltd." (not "Someone else");
- the defence line names whoever the claim is against: "If TEST Stoneline Concrete Ltd. disputes your own claim, they answer it with a defence";
- the service lines for her own claim follow that party's kind (a company: the corporation rules). This is r. 10.02, already in the map: "served ... on every person against whom it is made".

## Every place

### Stored (3)

- `defendantsClaim`, the yes/no slot (case file).
- `answers["sc-own-claim-against"]`, the choice ("The person suing me" / "Someone else (for example a subcontractor)" / "Both"), read by position (form10A.ts `againstOf`).
- `answers["sc-own-claim-against:<detail>"]`, the someone else's name, kind and address (OWN_CLAIM_PARTY_ID).

### Worked out (3)

- NEW `ownClaimAgainstOf(file)` (src/lib/case-system/parties/ownClaimParty.ts:66) is the one reader of whom the claim is against. It gives their name(s), and the parties it is served on (their kinds, outside Ontario or not):
  - the person suing: the other side (`otherPartyOf`, `servedPartiesOf`);
  - someone else: the saved someone else (`heldOwnClaimPartyName`, its kind);
  - both: both of them.
  - Not answered, or no name held: null, which means the line keeps its plain words and every service line shows.
- `againstOf` (src/lib/case-system/forms/maps/form10A.ts:79) now reads through `againstOfFile(file)`, so the case file and the form read the answer the same way.
- `ownClaimStep` (results/ownClaimStep.ts) is unchanged. The card reads the name and the served parties from the one reader.

### Shown (7)

- The Questions page's own-claim question (app/builder/_flow/CaseQuestions.tsx:246, `OWN_CLAIM_QUESTION` at src/lib/case-system/copy/flowCopy.ts:203): the new words.
- "A claim of your own against <name>": `factLabel("defendantsClaim", file)` (src/lib/case-system/copy/factLabels.ts:53). It is read by:
  - page 2 (CaseTogether);
  - the case page and the Case file (CaseFilePanel);
  - Change (ChangeAnswer);
  - the Questions page (CaseQuestions);
  - Not saved yet (NotSavedYet);
  - the drafts (recordDrafts, draftFreshness).
  - With no name held: "A claim of your own" (never "them").
- "Who your own claim is against: <name>": `flowAnswerLines` (src/lib/case-system/caseFile/flowAnswers.ts:209). It is read by page 2, the case page and the Case file (storyLines, reviewLines).
- The own-claim card's defence line (app/_components/OwnClaimCard.tsx:31, `OWN_CLAIM_ANSWER_FEE` at src/lib/case-system/copy/flowCopy.ts:185): "If <name> disputes your own claim". With no name: "If the party your claim is against disputes your own claim".
- The own-claim card's service lines (app/_components/OwnClaimCard.tsx:48, NextStepPractical `served`, from `ownClaimAgainstOf`): the person or corporation lines for that party.
- The proposal card's label for sc-defendant-counterclaim (app/builder/_components/proposalCard.ts:37 CARD_LABELS): "A claim of your own" (no "them").
- The Form 10A draft (recordDrafts `ownClaimAgainstText`): unchanged. It already names the party.

Count: 3 stored, 3 worked out, 7 shown (13).

## Owner

`ownClaimAgainstOf` (parties/ownClaimParty.ts) for whom the claim is against. `factLabel` for the line's name. `flowAnswerLines` for the answer's words. The words are in flowCopy.ts and factLabels.ts.

## How searched

- `grep -rn "OWN_CLAIM_QUESTION\|ownClaimAgainst\|defendantsClaim: \"\|OWN_CLAIM_ANSWER_FEE\|against them" src app`
- `grep -rln "flowAnswerLines\|factLabel("`: 13 files, each a reader listed above.
- `grep -n "servedIs\|served" app/_components/NextStepPractical.tsx`: the service lines follow `served` (Part 3.3).
- `grep -n "SC_DEFENDANTS_CLAIM_SERVED" src/lib/content-library/nextStepPractical.ts`: r. 10.02, whom the claim is served on.
