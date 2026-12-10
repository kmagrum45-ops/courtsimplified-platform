# Places: fix/b0-part2 (B0 part 2)

B0 part 2, from the site owner's decisions of 9 Dec 2026: (1) "Paid so far" renamed "Amount paid", each figure under it
with its source sentence from the story beside it; (2) "A person or a company?" read from the story when it says
(a pronoun or a business name), asked only when it does not; (3) the ten places that read a story source directly
routed through the one owner (storyReadOf), with test:one-decider's `source-read` list shrinking as each moves.

## The fact (decision 1): the amount paid, and who paid whom

The money already paid toward the agreement, as a figure (`amountPaid`, added in B0 part 1, #713). Story 26's full
reading showed "PAID SO FAR $3,000" beside "never returned" (the deposit the person paid); story b0's is the deposit the
person received. The figure alone does not say who paid whom; the owner's decision: the label "Amount paid" and the
story's own sentence beside the figure.

## Every place

Searched: grep `amountPaid`, `Paid so far`, `UNDERSTOOD_EXTRA_LABELS` and `extraHeld(` over src/ and app/ (16 lines).
- Label: src/lib/case-system/copy/flowCopy.ts:53 `UNDERSTOOD_EXTRA_LABELS.amountPaid` (the one place; both pages read it).
- Held: src/lib/case-system/flow/storyStated.ts:47 `STATED_EXTRAS`, :49 `FIGURE_EXTRAS`, `withStoryStated` (value
  "$2,000" and the reading's quote in `record.storyStated.amountPaid`); the person's answer under its own id.
- The source sentence, worked out once: src/lib/case-system/caseFile/flowAnswers.ts `extraSourceOf` (new; the story
  sentence holding the figure's quote), read by both lists below.
- Carried: src/lib/case-system/flow/reviewLines.ts (page 2's extra lines gain `source`) and
  src/lib/case-system/caseFile/storyLines.ts heldExtraLines (the case page's, the same `source`).
- Shown: page 2, app/builder/_flow/CaseTogether.tsx:142-151 (reviewLines.ts:59, every extra); the case page,
  app/cases/_components/CaseFilePanel.tsx:197 (storyLines.ts:124 heldExtraLines, every extra).
- Words beside the figure: src/lib/case-system/copy/flowCopy.ts `STORY_SAYS` (new), the same form as the claim against
  the person's "(the story says: “…”)" (CaseTogether.tsx:156, CaseFilePanel.tsx:192).
- Checks: scripts/verification/verifyReadingStated.ts 15 ("Amount paid: $2,000" on both lists, with its sentence).

## Owner

src/lib/case-system/copy/flowCopy.ts for the words; src/lib/case-system/caseFile/flowAnswers.ts `extraSourceOf` for the
sentence; the record's one copy (`storyStated`) for the value.

## How searched

grep `amountPaid|Paid so far|PAID SO FAR` over src/, app/, tests/ and scripts/; grep the callers of `reviewLines(` and
`heldExtraLines(`; the judge's reports on #713 (story 26 reader) for the words on screen.

## The fact (decision 2): whether the other party is a person or a company

Site owner, 9 Dec 2026: when the story makes it clear (a pronoun such as "she" or "he", or a business name), the reading
fills it as a fact with its quote; the question is asked only when the story does not say. Story b0 ("she said she is not
happy ...") got page 1's "Defendant 1: a person or a company?" with nothing filled, because the other party has no name
and only a named party's offer carries a kind (parties.ts storyPartyOffers, isCompanyName).

Every place (grep `kindToAsk`, `PERSON_OR_COMPANY`, `party.kind`, "a person or a company" over src/ and app/):
- Asked: app/_components/PartiesStep.tsx:262-268 (shown while `!party.kind` and no named offer carries a kind);
  copy src/lib/case-system/copy/flowCopy.ts:64 `PERSON_OR_COMPANY`; src/lib/case-system/parties/parties.ts:127 `kindToAsk`.
- Held: the parties record, `party.kind` (parties.ts:38), set by PartiesStep `setKind` and by withOfferAccepted (:569).
- Read (new): src/lib/case-system/caseFile/readingStated.ts `READ_FACTS.otherPartyKind` ("person" or "company", checked
  in code against its quote: a person needs "she", "he", "her", "him" or "his" in the quote; a company a business word or
  suffix), held through withStoryStated and storyReadOf like every stated fact.
- Used by: otherParty.ts (`parties[].kind`), the forms' person/company boxes (formContext.ts:45) once held.
- Judge: tests/browser/judge/stories.ts story b0 gains the expectation "a person", quote "she said she is not happy ...".

## The fact (owner's note of 9 Dec 2026): the reading understands the story as a person does

The audit below (a separate read-only agent, 9 Dec 2026) is the list of every place our code or the reading's
instructions narrow or override what the model understood: file:line, what it removes, an example, and a category (A law,
safety or privacy; B grounding in the story's words; S4 the person's own answer wins; C narrowing to remove). What
this branch removes and keeps is in "Done in this branch" at the end.


Worktree: C:/Users/kmagr/cs-b0, branch fix/b0-part2. Read-only. No model call was made.

Categories:
- **A**: required by law or safety (exclusive tribunals, the $50,000 limit, construction liens before the AI per s. 2a; the danger check; names hidden for privacy). Also listed as A: s. 2a's "procedure only from the map".
- **B**: quote-grounding (the item points to real words or a real id: the QUOTE is in the story, the id is on the site's list, the reading is of this story).
- **C**: narrowing not required by law, safety or quote-grounding (instructions forbidding inference, value-in-quote word checks, keyword lists, rules readers that replace or compete with the reading, "exactly one" rules, caps).
- **S4**: the person's own answer wins over the reading (CLAUDE.md s. 4). Not a narrowing of the reading by a guess of ours. Listed so it is not mistaken for C.

"Verified" means I ran the pure function on the input (npx tsx, scratchpad scripts b0check.ts and b0check2.ts; no network, no model).

### src/lib/case-system/understanding/understandCase.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| understandCase.ts:238 | Prompt for `stated`: "Only facts the story actually states, never a guess." | The b0 outcome ("they refuse to pay me the 4000 they owe me" means they want $4,000) was not returned as `wants` | C | The main cause the owner named. It contradicts line 215 ("facts they gave or that follow plainly from what they said") |
| understandCase.ts:238 | "For an amount, the amount as the story writes it" | It forbids a computed balance: contract 6000 minus deposit 2000 is 4000 when the story never writes 4000 | C | |
| understandCase.ts:238 | "For a date, YYYY-MM-DD when the story gives the day, otherwise the month and year as the story writes them" | "we signed a contract the day before" (Nov 3) cannot become 2026-11-02 | C | |
| understandCase.ts:238 | "For words, use the story's own words" | Forbids "2000 deposit paid; 4000 unpaid", "tiles" for "toiles" | C | Pairs with the code check at readingStated.ts:242 |
| understandCase.ts:238 | "quote the exact words of the story ... copied word for word (a whole sentence or clause)" | | B | Grounding. Keep |
| understandCase.ts:236 | `kinds`: "only kinds their facts actually describe"; "Use [] for any other court" | A Civil-or-unclear reading returns no kinds | C | Mild |
| understandCase.ts:240 | `missing`: only ids from the list | | B | Fine. Its output is then mostly ignored (see storyStated.ts:216) |
| understandCase.ts:505 | Saved-case facts line: "take it from their words only if they give it" | The model is told not to infer a fact the record lacks | C | Mild; same direction as :238 |
| understandCase.ts:757 (with route.ts:60) | The home reading always runs `intakeOnly`. Its message has no TODAY line, no step map and no law list | The prompt still asks for `advice`; with no list given, validAdvice drops every id. Relative dates ("last week") cannot be placed | C | :758 is dead code (a second `return`) |
| understandCase.ts:780 | Intake add-on: "Do not generate procedural steps, forms, deadlines, evidence guidance or legal points ... step:null, points:[]" | | A | s. 2a. Risk: "evidence guidance" may make the model drop the `evidence` FACT (not verified) |
| understandCase.ts:173-179 | Caps: MAX_QUESTIONS 4, MAX_FACTS 10, MAX_POINTS 12, MAX_KINDS 5 | An 11th fact row is cut | C | |
| understandCase.ts:262 (used :319, :323, :334, :340, :379) | `str()` truncates: summary 1200 chars, fact label 60, fact value 240, title 160, stage 400 | A long summary is cut mid-sentence | C | |
| understandCase.ts:275-300 (applied :319 summary, :323 fact values, :334 titles, :341 why, :379 stage) | `withoutLaw` drops every sentence matching STATES_LAW: "must", "shall", "deadline", "act", "is/are due", "entitled", "time limit" | Verified: "The remaining $4,000 is due and she refuses to pay." and "She says she must be happy with the tiles first." were both dropped from a summary | C | The purpose is s. 2 (no unsourced law). The regex is far wider than law: it removes the person's own facts |
| understandCase.ts:176, :327 | A fact row labelled "Your side" / "Role" / "Position" is dropped | | C | Minor: the side is kept as `suggestedSide` |
| understandCase.ts:304-307, :381 | `modelQuestionsNeverShown`: every question the model wrote is discarded | | C | Owner's decision of 19 Nov; not law, safety or grounding |
| understandCase.ts:348-349 | Questions under 8 chars or citing law dropped | | C | Moot: all questions are dropped at :381 |
| understandCase.ts:362 | The whole reading is discarded (`unavailable`) when the summary is empty after withoutLaw and there are no points | In intake mode points are always [], so a summary whose every sentence has "must"/"due"/"act" loses the whole reading, `stated` included | C | Rare, but it fails everything at once |
| understandCase.ts:365, :400-405 | validStep: the id must be a real, non-special step of the main court's map | | B | Id grounding. In intake mode the step is set to null anyway (:692) |
| understandCase.ts:366, :471-475 | validKinds: kinds kept only when the main court is small-claims; at most 5 | A reading that says "unclear" or "civil" for a $4,000 claim keeps no kinds | C | The membership filter itself is B |
| understandCase.ts:367, :446-452 | statedEntries: at most 30 entries; value cut at 400 chars, quote at 600; non-string entries dropped | | C | The shape check is B; the caps are C |
| understandCase.ts:368 | `missing` capped at 30 | | C | Minor |
| understandCase.ts:369, :456-459 | validAdvice: kept only for small-claims; ids must be on the list; at most MAX_ADVICE | | C | The membership filter is B |
| understandCase.ts:370 | `gaps`: at most 8, each 200 chars | | C | Minor; never shown |
| understandCase.ts:393, :727 | Points stating a step, form or deadline are dropped (isMapOwnedProcedure) | | A | s. 2a |
| understandCase.ts:418-443 | withFixedRegime: a lien or a claimed amount over $50,000 (keyword reader fixedRegimes.ts) sets the court to civil, clears kinds and advice, and replaces the step with lienStepFor | | A | s. 2a |
| understandCase.ts:651-666, :677-678 | tribunalFirstUnderstanding: a keyword tribunal match returns before the model is called (no summary, no facts) | | A | s. 2a. Keyword-based (keywordCourtArea) |
| understandCase.ts:633 (withSituation) | The person's start answer for side replaces the model's side | | S4 | Keep |
| understandCase.ts:608-615, :646 | withoutFilingStatus: once the person has said whether anything was filed, the reading's fact rows about filing are dropped by regex; only "$" parts survive | "Court filing: Nothing filed" row dropped | S4 | Done by regex (aboutWhetherFiled, :568-577), so other rows that only mention "court" can go too |
| understandCase.ts:634-643 | Questions about filing, service, stage or side dropped once answered | | S4 | Moot (questions dropped at :381) |
| understandCase.ts:691 | `questions` replaced by homeQuestionsFor(court, side): the site's fixed list | | C | See factQuestions.ts |
| understandCase.ts:692 | Intake mode blanks `stage` (the model's plain sentence on where things stand) and `step` | "You have not started a claim yet" is never shown on the home card | C | Step blanking is s. 2a (A). The plain stage sentence is C |

### src/lib/case-system/caseFile/readingStated.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| readingStated.ts:29-66 | READ_FACTS: the model may state only these ~22 facts. Anything else has no id and is lost from `stated` | b0: "she said she is not happy with the look of the toiles" has no fact for the person BRINGING the claim (responseFacts, :55, is for the person sued only); no fact for "the work is finished" | C | |
| readingStated.ts:39 | paymentHistory "means: what has been paid, and what has not" invites a summary, which the words check (:242) then rejects | Verified: "2000 deposit paid; 4000 unpaid" rejected | C | The "means" line and the check contradict each other |
| readingStated.ts:55 | responseFacts: only for the person being sued | | C | |
| readingStated.ts:57-58 | courtLocation / rightCourtLocation: only a city | | C | Minor |
| readingStated.ts:300 | A fact id not on the list is rejected | | B | |
| readingStated.ts:303 | The quote must be at least 3 words | "4000 owed" as a quote is rejected | B | Strict, but grounding |
| readingStated.ts:304 | The quote must be in the story word for word (case, spacing and quote marks aside) | A quote with "tiles" for "toiles", or with an added comma, is rejected | B | Keep. Punctuation-strict |
| readingStated.ts:305, :207-245 | valueInQuote: the VALUE must be in the quote, by type | | C | Per type below |
| readingStated.ts:211-214 | name: the name must be in the quote word for word, no brackets, not "my ...", fitsFactType | | C | Low harm: an invented name is a real risk. Brackets: a privacy label left unrestored (A) |
| readingStated.ts:215-226, :157-199 | amount: "$" amount in the quote, or a bare figure with a MONEY_WORDS word within 4 words; a 19xx/20xx figure only within 3 words after a money word; never a date, unit, %, phone | Verified: "she sent 2000 by e-transfer to start" rejected ("sent" is not a money word). A computed 4000 not written in the quote is rejected. "4k" and "four thousand" fail (no 2-digit bare figure) | C | |
| readingStated.ts:227-235 | date: an ISO value must be a date findDates reads in the quote; a month-year must be written there | "the day before" (2026-11-02) and "last Tuesday" are rejected | C | |
| readingStated.ts:242-244 | words: every content word (3+ letters, not a stop word) of the value must be in the quote | Verified rejected: wants "payment of the 4000 they owe" ("payment"); wants "the $4,000 owed for the bathroom renovation" ("owed", "bathroom", "renovation"); agreementTerms with "2026-11-02"; responseFacts "tiles" for "toiles" | C | The check the owner named. The comment at :236-241 says the owner's answer 2 (the model's wording allowed) was deferred to part 3 |
| readingStated.ts:307 | courtLocation must be a saved Small Claims court city that the quote writes (writesCity) | | C | Minor |
| readingStated.ts:309, :100-155 | yes-no: kept only when keyword lists over the quote show the answer (DEFENCE/FILED/DENY, PERSON_ACTED/TO_CONTRACTOR, MEDIUM/PUT_OUT/OTHER_CHANNEL) | Verified: defenceFiled "No" from "he never responded to the claim" rejected | C | |
| readingStated.ts:312 | settlementEfforts kept only when the quote has I/we/my/our/me/us | "A demand letter went out on May 2" rejected | C | |
| readingStated.ts:313 | Only the first entry per fact is kept | Two evidence entries (photos; texts): the second is dropped | C | |
| readingStated.ts:261-276, :291 | heldValueOf: a words fact's value is REPLACED by the story's words: the value when the story writes it, else the story sentence (25 words or fewer), else the quote | wants "the 4000 they owe me" would show as the whole first sentence "i did some work for a client and they refuse to pay me the 4000 they owe me." | C | |
| readingStated.ts:82-93 | readingAnswersOf: the newspaper fact is used unless the reading marked it unclear | | — | Not a narrowing: it honours the model. The only place `missing` is read |

### src/lib/case-system/flow/storyStated.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| storyStated.ts:73-79 (storyReadOf) | The rules reader (statedInStory) is merged UNDER the reading. Every fact the reading did not keep is filled from regex readers, except READING_ONLY_FACTS (:61) | Verified on a b0 variant ending "i asked her to pay the rest.": the rules reader gives noticeToContractor "Yes" (the contractor asking the client to pay) and settlementEfforts | C | The comment (:73-77) says this was kept on purpose: "a fact the story states is never asked" |
| storyStated.ts:73-76, :214-217 | The model's `missing`/unclear list is stored as readUnclear and never removes a rules-reader value. It is read only for the newspaper fact (readingStated.ts:91) | The model says the amount is unclear (two amounts); the rules reader's amount is offered anyway | C | The model's judgement of "unclear" is overridden |
| storyStated.ts:82-86 | claimsOfStory (regex roles) replaces the reading's amount when it equals the regex "against" amount | Story 26: reading $1,800 becomes $3,000 | C | |
| storyStated.ts:205 | checkedStated (see readingStated.ts) | | B/C | |
| storyStated.ts:153-165, :211-212 | A model-worded words fact is dropped when another kept fact's held value is in the same story sentence | Story 8: wants "Repayment of the unpaid $4,000 loan" dropped because "What was agreed" holds that sentence | C | |
| storyStated.ts:222-226 | The reading's facts table (label/value) is used only for a total amount, through AMOUNT_LABELS regex and inTheStory | | C | The table's other rows are not used by the Small Claims flow |
| storyStated.ts:236 | A slot the person answered, removed or said "No" to is not offered | | S4 | Keep |
| storyStated.ts:240, :167-173 | For the person being sued, `wants` is dropped when its quote shares a sentence with the claim amount | | C | |
| storyStated.ts:175-189, :245-250 | sentenceHeldElsewhere: an extra fact whose words lie inside another extra fact's words is not offered | Story 12: "What was paid" dropped inside "The facts you disagree with" | C | |
| storyStated.ts:252 | factApplies: an extra fact is offered only when the registry says it applies to this side and kind | A reading's responseFacts for the person bringing the claim is never offered | C | |
| storyStated.ts:253-254 | contractPrice / amountPaid dropped when parseRecordedAmount cannot read the value | | C | Minor |
| storyStated.ts:266-271 | otherPartyDescribed dropped when any reader (incl. the regex name reader) finds a name, or when the value is not in the story word for word | | C | |
| storyStated.ts:287-292 | readingOfSections: the whole reading is ignored unless the story starts with the text it was read from | Fixing a typo in the first line drops the reading until it is read again | B | Staleness grounding |
| storyStated.ts:296-297 | kinds kept only when on the Small Claims list | | B | |
| storyStated.ts:107-112 | kindChoices: the reading's kinds first; every kind behind "Show all kinds" | | — | Not a narrowing |

### src/lib/case-system/flow/storyAnswers.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| storyAnswers.ts:32-36, :50-52 | onlyKindRead: a kind is written only when the reading names exactly one | The reading's best fit is lost when it also lists a second kind; the person is asked | C | The comment (:9-16) records why (stories 13 and 15) |
| storyAnswers.ts:58-65 | yes/no answers written from storyReadOf, which includes the rules reader | Verified above: noticeToContractor "Yes" from the contractor's own request for payment, written when that question is on page 1's list | C | |
| storyAnswers.ts:68-70 | Court office written only when courtCityIn finds a saved city | | C | Minor |

### src/lib/case-system/caseFile/factQuestions.ts and the home card

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| factQuestions.ts:56-70 | HOME_QUESTIONS: a fixed 2-3 questions per court and side | | C | |
| factQuestions.ts:86-93 | homeAsks decides from the rules reader (statedInStory), "never the model's reading" (:82) | The model's checked `stated` never stops a home question | C | |
| factQuestions.ts:100-107 | homeQuestionsFor: with the side unknown, only questions both sides share | | S4 | Side from the person only |
| app/_components/CaseUnderstandingCard.tsx:128 | The model's facts table is not shown on the home card for Small Claims | | C | |
| app/_components/CaseUnderstandingCard.tsx:93 | Card questions filtered by homeAsks (rules reader) | | C | |
| app/_components/CaseUnderstandingCard.tsx:76 | The model's side is shown only as a suggestion while the person has given none | | S4 | |

### src/lib/case-system/intakeReview.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| intakeReview.ts:800-820, :851-852 | SMALL_CLAIMS_KIND_CUES keyword table and the owedForWork regex pick a kind | b0: "renovations" leads to "Work or a service you paid for (e.g. a contractor)", the wrong side's kind ("refuse to pay" is not in owedForWork, and "deposit" excludes it) | C | Probably dormant for Small Claims: IntakeReviewPanel is not rendered for small-claims (IntakeRecovery.tsx:703). Reachable through continueNeeds/undecidedStoryOffers (:593, :994) only if a Small Claims checkpoint is in "reviewing" |
| intakeReview.ts:840 | statedInStory with the strict one-click amount rule | | C | Same review path |
| intakeReview.ts:845 | sideFromStory (regex) offered as the role | | C | Suggestion only |
| intakeReview.ts:898-905 | statedInStory: the one rules reader. Callers: storyStated.ts:78, :223; factQuestions.ts:89; statedProposals.ts:57; guidedFields.ts:27; IntakeRecovery.tsx:838; FamilyStatusTriage.tsx:138; IntelligenceOverviewPanel.tsx:260 | | C | It competes with the reading (Small Claims) or replaces it (Civil/Family chat offers, the role at the start, the overview panel) |

### src/lib/case-system/caseFile/storyReader.ts (the rules reader behind statedInStory)

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| storyReader.ts:53-65, :182 | whenItHappened: the first date not after a deadline word | | C | Fills whenHappened when the reading kept none |
| storyReader.ts:75-86, :210 | AGREED/HIRED_TO regex for agreementTerms | b0's "we signed a contract ... for the amount of 6000" does not match AGREED | C | |
| storyReader.ts:96-109, :212-215 | PAID and SETTLE regex | | C | Excluded from storyReadOf by READING_ONLY_FACTS; still in quotesOf for other callers |
| storyReader.ts:115-122, :219 | AUDIENCE regex sets publicationAudience, which changes the defamation question's words (missingFacts.ts:244-246) | | C | |
| storyReader.ts:127-147, :221 | defenceFiledOf regex | | C | |
| storyReader.ts:135-139, :223 | ASKED_CONTRACTOR regex for noticeToContractor | Verified: "i asked her to pay the rest." gives "Yes" | C | Not role-aware |
| storyReader.ts:151-159, :225 | completionDateOf (FINISH_BY) | | C | |
| storyReader.ts:167-174, :227-229 | ownClaimSentenceOf (OWN_MONEY + "$") | | C | |
| storyReader.ts:184-185 | offeredAmount (storyOffers.ts) | Verified b0: "$4,000" | C | |
| storyReader.ts:186-187 | goalFromStory: only "I want/need/would like" sentences | b0 has none, so no `wants` from the rules either | C | |
| storyReader.ts:197-200 | sideFromStory | | C | |
| storyReader.ts:201-208 | Civil/Family kinds, filed papers, other party by regex | | C | |
| storyReader.ts:217 | evidenceIn regex | | C | |

### app/builder/_components/storyAnswers.ts (regex readers)

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| storyAnswers.ts:187-189 | amountFromStory (claimAmount.ts KINDS roles) | | C | |
| storyAnswers.ts:193-197 | onlyDollarAmount: "exactly one" amount or none | | C | |
| storyAnswers.ts:205-208, :216-227 | oneClickQuote / amountOfferFromStory | | C | |
| storyAnswers.ts:243-279 | goalFromStory | | C | |
| storyAnswers.ts:240, :251 | HARM words: a goal with harm words is never offered | | A | Safety |
| storyAnswers.ts:168-178 | readSideOfStory / sideFromStory | | C | |
| storyAnswers.ts:597 | namesInStory | | A / C | A when it picks names to hide; C as the other-party fallback (storyOffers.ts:129) |
| storyAnswers.ts:821-828 | courtDateFromStory | | C | |
| storyAnswers.ts:843-854 | kindsFromStory | | C | |
| storyAnswers.ts:862-875 | FAMILY_KIND_CUES | "only the words themselves, never a reading of the facts" (:860) | C | |
| storyAnswers.ts:883-901 | CIVIL_KIND_CUES | | C | |

### src/lib/case-system/caseFile/storyOffers.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| storyOffers.ts:49-52 | readingFactsOf: reading ignored unless the story starts with the text it read | | B | Staleness |
| storyOffers.ts:60-76 | inTheStory: the reading's amount is accepted only when the story writes it with "$" (or "quote/estimate N"), or a sum of such | Verified: reading row "Amount owed: 4000" for b0 is not taken from the reading (no "$"); the regex reader supplies $4,000 instead ("from": "story") | C | |
| storyOffers.ts:79-83 | AMOUNT_LABELS: the reading's amount row is used only when its LABEL matches a keyword | A row labelled "Balance" or "What they owe" is ignored | C | |
| storyOffers.ts:93-97 | moneyMentions "against" amount comes before the reading | | C | |
| storyOffers.ts:105, :107 | One-click and own/against rules skip the reading's row | | C | |
| storyOffers.ts:126-133 | smallClaimsOtherSideIn: a business, else exactly one person name | Two people named: nothing offered | C | |
| storyOffers.ts:135-144 | offeredOtherParty order: checked stated name, then label-matched facts, then regex readers | | C | Fallback chain |

### src/lib/case-system/caseFile/amounts.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| amounts.ts:32-39 | claimsOfStory: two different amounts in one role means none | | C | Used to override the reading at storyStated.ts:82-86 |
| amounts.ts:67 | Non-flow file: the claim against the person from the regex | | C | Minor |

### src/lib/case-system/caseFile/understoodOtherParty.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| understoodOtherParty.ts:20, :40 | The reading's other-party row is read only when its LABEL matches OTHER_SIDE_LABEL | Verified: label "Homeowner" with "Dana Testfield" gives null | C | |
| understoodOtherParty.ts:47-52 | Not-a-name words, witness sentences | | C | Defensible |
| understoodOtherParty.ts:55-56 | A friend or relative only when otherSideIn's regex ties them to the debt | | C | |

### src/lib/case-system/caseFile/storyFacts.ts, storyLines.ts, missingFacts.ts, intake/statedProposals.ts

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| storyFacts.ts:60-113 | otherSideIn / businessOtherSideIn / roleOtherSideIn regex | | C / A | A where it picks names to hide (requestNames.ts:27) |
| storyFacts.ts:263 | evidenceIn regex | | C | |
| storyLines.ts:34-89 | The case page's "What we have so far" lines come from regex readers only (lostPay, costs, injury, witness, evidence ...), never the reading | | C | Display only, but it is a second reading shown beside the first |
| storyLines.ts:91 | Safety line (DANGER_WORDS) | | A | |
| missingFacts.ts:43-58 | storyFormValues: extractNarrativePrefill (an older rules reader) for the form boxes | | C | |
| missingFacts.ts:121-134 | storyQuoteFor: a Form 7A element found by 2-word overlap | | C | |
| statedProposals.ts:55-77 | Adds rules-reader offers where the chat AI proposed none | | C | Additive, not overriding |

### Privacy and fixed regimes

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| privacy/nameLabels.ts:62-89 | Known names replaced with labels before the model; put back after | | A | |
| security/requestNames.ts:25-41, :75, :98 | Names from regex readers and party records hidden | | A | |
| security/requestNames.ts:82-84 (privacy/nameFallback.ts) | Every capitalised run not on the allowlist is hidden as "[name N]" | A business, product or street ("Home Depot") reaches the model as "[name 2]" | A | Over-broad by design (its header says so); it narrows what the model can understand |
| app/api/case/understand/route.ts:33, :48 | Signed in only: guests get no reading | | A | Privacy rule (guest removal) |
| intelligence/fixedRegimes.ts:136-144, :189-218 | Construction lien and over-$50,000 by regex | | A | |
| intelligence/fixedRegimes.ts:245-253 | Exclusive tribunal by keyword (keywordCourtArea) | | A | |
| intelligence/fixedRegimes.ts:71-76 | lienStepFor replaces the model's step | | A | s. 2a |

### Other AI readers (outside the home reading, same pattern)

| file:line | what it removes / overrides | example | cat | note |
|---|---|---|---|---|
| intake/extractIntakeFacts.ts:43-46, :160-163 | Prompt: claimFiled, claimServed, defenceFiled, notedInDefault "only if the story explicitly says"; "Never infer it" | | C | The chat's fact extraction |

### Summary count

Rows by category, counted by script over the tables (a row tagged "A / C" or "B/C" is counted under its first letter; "—" rows are not narrowings):

| Category | Rows |
|---|---|
| A (law, safety, privacy, s. 2a) | 14 |
| B (quote, id or staleness grounding) | 10 |
| C (narrowing not required) | 96 |
| S4 (the person's own answer wins) | 6 |
| Not a narrowing | 2 |

The b0 losses trace to C items: understandCase.ts:238 (the instruction), readingStated.ts:242-244 (the words check), the value checks for amount and date, the fact list and its "means" lines, and the rules reader merged under the reading (storyStated.ts:73-79) with the model's "unclear" list ignored.

## Done in this branch (the reading's understanding), 9 Dec 2026

Removed (category C in the audit above):
- src/lib/case-system/understanding/understandCase.ts:238 the `stated` instruction "Only facts the story actually states,
  never a guess", "the amount as the story writes it", the date "as the story writes" it, "the story's own words": now
  what the story says or plainly means (a balance worked out from its figures, "the day before" as a date, what the
  person wants when they say they are owed), each with its quote word for word.
- understandCase.ts intakeUserPrompt: today's date added (relative dates can be placed); the dead second `return` deleted.
- understandCase.ts parseUnderstanding: a reading whose summary `withoutLaw` empties is no longer thrown away when it
  states facts.
- src/lib/case-system/caseFile/readingStated.ts valueInQuote: the value no longer has to be written in its quote (the
  content-word check on words, the money-word list and bareFigureIsMoney on amounts, the date-as-written check). Kept:
  the quote in the story word for word (B), a name written in the story (an invented name is never kept), yes/no form
  and its quote check (a wrong yes/no changes which law is shown: the newspaper notice, the default steps), a court city
  the quote writes, the person's own act for settlementEfforts, one value per fact. New, grounding: an amount is a figure
  the story gives or one that follows from them (a difference of two, a total of up to three), never a year or a date's
  own digits (the owner's "in 2024 she paid me $500" test); a date is a real date.
- readingStated.ts heldValueOf: a value not written in the story is held in the reading's own words with its quote as
  the source, no longer replaced by a story sentence (that showed sentences twice and under the wrong label: full runs
  48236441612, 48240093392).
- src/lib/case-system/flow/storyStated.ts: the filter that dropped a reading-worded fact sharing a sentence (modelWorded,
  sameSentenceOf) is deleted; it is not needed once no sentence is substituted.
- readingStated.ts READ_FACTS.amount: the person's own claim when they are sued back (story 26), in plain words.

Kept, with why:
- The fixed-by-law rules before the AI (tribunals, the $50,000 limit, liens), the safety check, names hidden from the
  model (A); the person's own answers winning (S4).
- storyReadOf, reading first and the rules reader second, filling only what the reading did not keep: the site owner's
  answer 1 of 8 Dec 2026. Tried and taken back the same day: with the rules reader cut off whenever a reading ran,
  test:sc-flow-core and test:understood-stable failed (a reading that keeps nothing showed nothing). The story-26 amount
  rule stays as a check on the reading (an amount equal to the claim against the person is rejected, and the person's
  own claim fills the gap), not as a replacement.
- flow/storyAnswers.ts onlyKindRead (a kind written only when the reading names one): stories 13 and 15 (full run
  48231823936 and two readings each) showed the reading's order cannot choose; it waits for the review page (part 3).
- The site's fixed question wording (site owner, 19 Nov 2026).

Not yet done here: the ten direct readers (answer 1), decision 2 (person or company from the story).

## Decision 2, the reading side (9 Dec 2026)

Added: src/lib/case-system/caseFile/readingStated.ts `READ_FACTS.otherPartyKind` ("person" or "company", a choice), checked
by `kindShownBy` (a pronoun in the quote for a person; a business word or suffix for a company, the owner's own test), and
declared in src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/factMeanings.ts,
src/lib/case-system/caseFile/factRecord.ts, src/lib/case-system/caseFile/factRegistry.ts and
src/lib/case-system/caseFile/factsOfQuestion.ts.
test:reading-stated 19. Still to do: page 1's Parties step shows it from the story with its quote instead of asking.
Page side (9 Dec 2026): app/_components/PartiesStep.tsx reads the story's person-or-company through the one owner
(storyReadOf over flowCaseFileOf), writes it once for the first other party when none is chosen (as page 1 writes every
stated fact), and shows "A person" with its source ("From your story" on page 1, where the story is on the page; the
story's sentence elsewhere) and a Change that asks the question again. Never in Family (every party is a person there).

## The ten direct readers (owner's answer 1, 8 Dec 2026): moved so far, 9 Dec 2026

Moved through the one owner (flow/storyStated.ts storyReadOf), each entry deleted from
scripts/verification/oneDeciderAllowed.json (`source-read`, shrink only):
- src/lib/case-system/caseFile/courtCity.ts rightCourtCityOf (was `.readStated.rightCourtLocation`).
- src/lib/case-system/caseFile/readingStated.ts readingAnswersOf (was `.readStated.publishedInNewspaperOrBroadcast`).
- src/lib/case-system/parties/otherPartySuggestion.ts namedOtherParty (was its own checkedStated call for the name).
Still listed (7): IntelligenceOverviewPanel.tsx, IntakeRecovery.tsx, factQuestions.ts, statedProposals.ts,
intakeReview.ts, guidedFields.ts, FamilyStatusTriage.tsx. The last four read Civil and Family stories: storyReadOf reads
Small Claims only, so they need it to take the court (item F).
Then (site owner's decision of 9 Dec 2026: finish part 2 with the Small Claims readers only):
- app/builder/_components/IntelligenceOverviewPanel.tsx: Small Claims reads through storyReadOf; Civil and Family keep
  the rules reader until item F.
- app/_components/IntakeRecovery.tsx SideCrossCheck: the same.
- src/lib/case-system/caseFile/factQuestions.ts homeAsks: no Small Claims path to move; the home card shows its
  questions only for Civil and Family (app/_components/CaseUnderstandingCard.tsx:173), so it moves with item F.
Left in the guard for item F's own PR (after Small Claims passes the owner's Chrome run): these three files' Civil and
Family reads, and intakeReview.ts, statedProposals.ts, guidedFields.ts, FamilyStatusTriage.tsx.

## The everywhere review of #715 (a separate agent, 9 Dec 2026), and the fixes after it

It proved, against main, that loosening the checks let values through that their quotes do not support. Fixed: the quote
must now support the value (grounding, never a match on the value's own words). In
src/lib/case-system/caseFile/readingStated.ts: an amount is a money figure its quote writes, or one following from the
story's money figures with one of them in its quote (moneyFigures: never a date's digits, a phone number, a thing named
by number such as "unit 1504", a percentage or a year after a time word; a four-digit year-like figure only right after a
money word); a date is a real day its quote writes or within a month of a day the story writes; a words value shares a
word or a figure with its quote and is at most 40 words; a business suffix rules out "a person", and "co" alone is no
longer a company. In src/lib/case-system/flow/storyStated.ts: the person being sued's outcome never names the claim's
figure. In src/lib/case-system/caseFile/flowAnswers.ts, src/lib/case-system/flow/reviewLines.ts and
src/lib/case-system/caseFile/storyLines.ts: the amount paid's sentence shows only while the figure is the story's, and
never when another line already shows that sentence. In app/_components/PartiesStep.tsx: Small Claims only; "Change"
clears once answered. In src/lib/case-system/parties/parties.ts withOfferAccepted: the kind on the blank party is kept
when the name offer is accepted. scripts/verification/verifyAgreementTerms.ts check 6 asserts the property (the overview
reads a story reader), not the old line. Each finding is a check in test:reading-stated 20; 61 free suites and tsc pass.
Unused code deleted: bareFigureIsMoney, sentenceHolding.


## The fact (owner's notes of 9 Dec 2026, #715, part 3): what the AI fills is not the person's fact until they confirm it

From 9 Dec 2026, what the AI reads from the story is shown as "from your story, not yet confirmed" and becomes the
person's answer only when they confirm it on the one review page ("Your case, together"); this replaces the 1 Dec 2026
rule that page 1 writes the story's values as the person's answers. Until then it fills no form box and counts no
deadline. A value the person typed or confirmed is never overwritten. A date the reading works out (not written in its
quote: "the day before") is shown as "worked out from: '...'". A date written outright is used once confirmed, as any
other.

Searched: grep `storyAnswers(` (one caller, CaseQuestions.tsx:83); grep `"initialAnswers"` writers (CaseQuestions.tsx,
CaseTogether.tsx WordsChange, IntakeReviewPanel.tsx); grep `formContextOfFile(`, `formContextOf(` (every form context,
in app/api/cases/forms/filled/route.ts, app/cases/[id]/drafts/page.tsx, app/forms/FormsWorkspace.tsx,
CaseTogether.tsx, all through formContextOfFile); grep `withCaseFileDates(`, `caseDateAnswers(`, `fileDateAnswers(`
(app/builder/page.tsx, app/cases/[id]/page.tsx, stepDeadlines.ts, ownClaimStep.ts, scResults.ts, caseFile.ts: all
through withCaseFileDates); grep `.confirmed` readers (about 20: the asker's "held" meaning, so the new mark is a
separate field and `confirmed` is left alone); grep the words "from your story", `STORY_SAYS`, `FROM_YOUR_STORY`
for every display.

- Stored: the value once, in page 1's answers (`builder.initialAnswers`); the mark in `builder.storyHeld` (new,
  registered in src/lib/case-system/caseFile/fieldFacts.ts): each answer the story gave, with its value, its quote and
  whether the date was worked out. Written by app/builder/_flow/CaseQuestions.tsx (with the answers it already wrote).
- Worked out: src/lib/case-system/flow/storyAnswers.ts `storyHeldOf` (the quote of each story answer, and
  `workedOut` from src/lib/case-system/caseFile/readingStated.ts `dateWrittenIn`).
- The one owner: src/lib/case-system/caseFile/caseFile.ts. `caseFileOf` marks a slot `storyPending` (its quote and
  workedOut) when its answer is the story's and the person has not changed it; `confirmedOnly` gives the file with
  every pending fact taken out.
- Never fills a form box: src/lib/case-system/forms/formContext.ts `formContextOfFile` fills from `confirmedOnly`
  and lists the pending facts; src/lib/case-system/forms/formMap.ts leaves such a box blank with the reason
  `FORM_BOX_WHY.storyNotConfirmed` (it waits for the person's confirmation on "Your case, together"), which
  app/_components/FilledForm.tsx and app/_components/FilledForm7A.tsx show as for any blank box.
- Never counts a deadline: src/lib/case-system/caseFile/caseFile.ts `withCaseFileDates` reads `confirmedOnly`.
- Shown: page 2 app/builder/_flow/CaseTogether.tsx (each pending line with its quote, and the one "Yes, this is right"
  that clears `builder.storyHeld`); the case page and the Forms page app/cases/_components/CaseFilePanel.tsx (the
  Forms page through app/cases/_components/CaseFactsPanel.tsx); the words in
  src/lib/case-system/copy/flowCopy.ts (`STORY_NOT_CONFIRMED`, `WORKED_OUT_FROM`, `STORY_CONFIRM_YES`, `storyPendingNote`).
- Given to the AI: found not fixed at first, then fixed in #715 by the owner's note of 9 Dec 2026 (item 1, the section
  after next).
- The old rule's comments: src/lib/case-system/flow/storyAnswers.ts header and app/builder/_flow/CaseQuestions.tsx
  header, rewritten to the new rule.
- Check: scripts/verification/verifyReadingStated.ts 21 (fails when a form box or a deadline uses a story value not
  yet confirmed, or a worked-out date).
- Also changed for it: src/lib/case-system/forms/mapHelpers.ts (the court office boxes say the story's office waits for
  confirmation), src/lib/case-system/copy/formBoxCopy.ts (`FORM_BOX_WHY.storyNotConfirmed`),
  src/lib/case-system/flow/reviewLines.ts and src/lib/case-system/caseFile/storyLines.ts (each line carries `pending`,
  the one mark page 2, the case page and the Forms page show).

## The fact (full run 48337617486 on 0fb93680, story 9): an amount the reading read is held as its figure

The page read "AMOUNT: paid": the reading's amount value carried words around its figure and was held raw.
- Worked out: src/lib/case-system/caseFile/readingStated.ts `heldValueOf` holds an amount as the figure `valueInQuote`
  checked (cents), never the words around it. Check: test:reading-stated 21 (story 9's "$1,200 paid" holds 1200).

## The fact (owner's note of 9 Dec 2026, on the reading against its key, items 1 to 4)

1. The AI is told what the pages say: a story value not yet confirmed is "from the story, not yet confirmed", never "their
   own answer" or "as they gave it".
   - Searched: grep `caseContextForAi(`, `factLinesForAi(`, `savedCaseContextForAi(`, `researchCaseContext(`,
     `researchContextLines(`, `kindOfClaimForAi(` (every AI case context: the prompt's fact lines in
     understanding/understandCase.ts through aiContext/savedCase.ts; the research's kind line in
     retrieval/storyRetrieval.ts, sent by app/builder/_components/CivilIntake.tsx and FamilyIntake.tsx through
     aiCaseContext.ts; intake/caseReaderModel.ts uses only the story); grep "as they gave it", "their own answer".
   - The facts the AI is given that can be read from the story and not yet confirmed: the kind, the amount, the court
     office. The side is never written from the story (flow/storyAnswers.ts); the dates are not carried yet
     (aiContext/dates.ts CARRIES false), so the AI is given none.
   - Fixed: src/lib/case-system/caseFile/aiContext/kindOfClaim.ts (`fromStory`),
     src/lib/case-system/caseFile/aiContext/amount.ts (`ownFromStory`),
     src/lib/case-system/caseFile/aiContext/courtOffice.ts (`fromStory`),
     src/lib/case-system/caseFile/aiContext/savedCase.ts (the fact lines),
     src/lib/case-system/caseFile/aiCaseContext.ts (`storyKind` and its line); the words once, src/lib/case-system/copy/flowCopy.ts
     `FROM_STORY_NOT_CONFIRMED`.
2. "Amount paid" carries who paid whom, from its quote, and the owner's decision after the note (9 Dec 2026, site
   wording, not G7): the direction the sentence gives, with the sentence beside it. The other side paid the person: "Paid
   to you: $2,000" (story b0). The person paid: "Paid by you: $3,000" (story 26). A third party paid: "Paid by your
   insurer: $1,000" (or the payer the sentence names), never counted toward the person's own payments. Not clear from the
   sentence ("She paid $500 toward the bill"): "Amount paid", with the sentence.
   - Owner: src/lib/case-system/caseFile/flowAnswers.ts `payerOf` (the clause that holds the paying word: its subject, a
     passive's "by ...", a denied payment names none) and `extraLabelOf` / `amountPaidLabel` (the label every screen
     shows). The other party named as the payer with no "me" is "Amount paid" (whom it paid is not said). "My insurance"
     and "my insurance company" are "your insurer", the owner's word in the note.
   - Found: a sentence is never shown twice (the everywhere review of #715). When "What was agreed" already shows the
     same sentence on the case page (story 26), the figure's line has the label and no sentence of its own; the sentence
     is on that line. Asked of the owner.
   - Shown: page 2 (src/lib/case-system/flow/reviewLines.ts `label`, app/builder/_flow/CaseTogether.tsx), the case page
     and the Forms page (src/lib/case-system/caseFile/storyLines.ts heldExtraLines, CaseFilePanel.tsx). The words:
     flowCopy.ts `AMOUNT_PAID_BY`, `AMOUNT_PAID_TO_YOU`, `AMOUNT_PAID_BY_YOU`.
   - Never counted: grep `amountPaid` and `extraAnswerId("amountPaid")` in src and app: read for display only
     (flowAnswers.ts, reviewLines.ts, storyLines.ts) and declared in the fact lists; no sum, no form box, no deadline.
3. A party named with a business ending (Inc., Incorporated, Ltd., Limited, Ltée, Corp., Corporation, LLP, LLC, Co.) is
   read as a company, with its quote: src/lib/case-system/caseFile/readingStated.ts `namedAsBusiness`, used by
   src/lib/case-system/flow/storyStated.ts storyReadOf (the one owner of what the story states) when the reading gave
   no person-or-company of its own.
4. Family's children: listed for item F in docs/status/places/not-fixed.md.

Check: test:reading-stated 22 (each of items 1 to 3, and the decision's four cases on page 2 and the case page; each
was shown to fail with its fix taken out) and 15 (story b0's "Paid to you: $2,000" on both lists).


## Found by CI on 6dfe85da (test:shared-behaviour): no second sentence splitter or date reader

- src/lib/case-system/caseFile/flowAnswers.ts `payerOf` cut its quote at full stops itself: it now reads the quote's
  sentences through src/lib/case-system/sentences.ts and only cuts each at its joining words.
- src/lib/case-system/caseFile/readingStated.ts read a day with the JavaScript parser (`Date.parse`, the 31-day window
  for a date the story gives nearby) and checked a date by its shape: it now counts days with
  src/lib/case-system/deadlines/holidays.ts `addDays` and checks a day with src/lib/case-system/dates.ts
  `isRealIsoDate`. The same answers: an impossible day ("2026-02-30") is still never kept.
- test:reading-stated, test:sc-flow-core, test:ui-faults and test:shared-behaviour pass.

## The everywhere review of 9 Dec 2026, by a separate agent, on 93bcc909 and 3f8608db: what it found

1. FIXED. The mark was lost in the real app: page 1 writes its answers through the one writer
   (app/_components/caseWrite.ts writeAnswer), which also records each slot fact in the change record; that record (and
   the server's fact record) is applied after page 1's answers and rebuilt every slot without its mark, so the story
   amount filled the form box and the story date counted a deadline. src/lib/case-system/caseFile/caseFile.ts
   `markStoryPending` now marks the slots last, after every record. Check: test:reading-stated 21 "real save path"
   (through writeAnswer; fails with the mark put back where it was: 13 checks).
2. FIXED. The claim against the person held from the story read as confirmed: src/lib/case-system/caseFile/amounts.ts
   `claimsOf` (confirmed only when not pending); page 2 app/builder/_flow/CaseTogether.tsx marks it, lets the person
   change it, and its "Yes, this is right" counts it.
3. FIXED. src/lib/case-system/caseRecord.ts `caseFactsText` (the checked answer, app/api/assistant/law/route.ts, and the
   strategy, app/api/case/strategy/route.ts) said a story kind was "the person's own answer": the amount and the kind
   held from the story are "from the story, not yet confirmed" (`amountFromStory`, `claimKindFromStory`).
4. FOUND, NOT FIXED: the owner's decision. The step card counts deadlines from story dates before "Yes, this is right"
   (app/cases/[id]/page.tsx storyHintsForDates; app/cases/_components/StageAnswerPanel.tsx datesFromStory saved to
   position.dateAnswers; src/lib/case-system/stage-map/stepDeadlines.ts caseDateAnswers adds them;
   app/api/workspace/organisation/route.ts). Older than #715, shown as "Based on the date in your story". The 9 Dec
   rule says no unconfirmed value counts a deadline; changing it changes what the step card shows, so it is asked.
5. FIXED. app/api/generate-form/route.ts printed the amount (and what they want) as held: a pending one is blank.
6. FOUND, NOT FIXED: the owner's decision. app/_components/PartiesStep.tsx fills person-or-company from the story
   (decision 2 of 8 Dec 2026, with its quote) into the parties record, which fills Form 7A's company box, without
   "Yes, this is right"; #715's business ending widens it. Decision 2 and the 9 Dec rule disagree here: asked.
7. FIXED. app/cases/[id]/case-file/page.tsx (the amount, the claim against) and
   app/builder/_components/IntelligenceOverviewPanel.tsx (when it happened, the amount, the kind) show a pending value
   with "from your story, not yet confirmed" and its quote (flowCopy.ts `storyPendingNote`). Not fixed: the case-file
   page's older words for an offered claim against, "(the story says this; not confirmed)", are not in copy/.
8. FIXED. src/lib/case-system/caseFile/flowAnswers.ts `payerOf`: a promise, a duty or a refusal ("to pay", "would pay",
   "refuses to pay", "supposed to be paid") is no payment; "only", "finally", "has" are not the payer; "by me" is the
   person; "his"/"their" written small; "Ltd." no longer cuts a sentence (the one splitter); the other side through
   otherParty.ts `otherPartyOf` (a name typed on the Parties step), never a word every phrase has ("your"). Checks:
   test:reading-stated 22 (15 more sentences; the named payer; the described other side).
9. FIXED. src/lib/case-system/caseFile/readingStated.ts `namedAsBusiness`: "Ltd" alone, "Mr. Co", "Dr. Lin Co", and
   "Bob Testbuilder and Acme Ltd." are not one company; "Acme Inc. (the contractor)" is.
10. FIXED. src/lib/case-system/forms/formMap.ts: a box read from a page 1 answer with no slot (Form 10A's own claim)
    waits for confirmation, never "Missing".
11. Nits: the blank line in aiContext/savedCase.ts removed. Not fixed: a value changed back to exactly the story's value
    counts as from the story again; src/lib/case-system/caseFile/caseReview.ts reads a pending kind as held (it hides
    "no kind", it shows nothing as the person's).

## The second review of 9 Dec 2026, by another separate agent, on 306415a7

It confirmed items 1, 2, 3, 9 and 10 by running them, item 1 through the real save path with the server's fact record.
It found:
1. FIXED. app/api/generate-form/route.ts printed a story court office before "Yes": it reads the office from
   `confirmedOnly(file)`. Check: test:reading-stated 21 (the generated PDF prints no story amount, office or "what they
   want" not yet confirmed; once confirmed it does).
2. FIXED. src/lib/case-system/caseFile/flowAnswers.ts `payerOf`: contractions ("she's paid", "she'll pay"); a third
   party paying the person ("My insurance paid me $1,000" is "Paid by your insurer"); a paying word with no money after
   it ("gave me a receipt after I paid $1,000"); "can't", "cannot", "nobody", "neither", "didn't get paid"; "pay" as a
   noun; "returned ... to me", "e-transferred". The other side by name paying "me" is "Paid to you". Its 48 sentences:
   42 read as it expected; the other 6 are a named payer paying "me", which the label decides (the other side: "Paid
   to you"; anyone else: "Paid by" them).
3. FIXED. app/cases/_components/CaseFilePanel.tsx showed a pending claim against with the held value as its "story
   says": it shows `storyPendingNote` with the story's sentence.
4. FIXED. app/builder/_components/IntelligenceOverviewPanel.tsx: "What you want" and the claim against, held from the
   story, are marked.
5. FIXED. `namedAsBusiness`: "Mr. Lube Inc.", "Dr. Oetker Ltd.", "John Smith and Sons Ltd." are companies.
6. FIXED. caseFile.ts `markStoryPending` drops a slot's answer id from `storyPendingAnswers` once the person changed the
   slot another way (page 2's Change). Check: test:reading-stated 21 (through writeChange).
7. FIXED for the amount: the AI's amount line is in words ("their own claim: 4000"), never JSON. Not fixed: the AI's
   other-party line is JSON (aiContext/otherParty.ts, older than #715).

## Found by the full local suite run on the second review's fixes (test:amount-one-reader)

- src/lib/case-system/caseFile/flowAnswers.ts `payerOf` had its own money pattern (MONEY_FIGURE) to tell whether money
  follows a paying word. FIXED: it asks the one reader, `dollarFiguresIn(following, { bare: true })`
  (src/lib/case-system/format/dollarFigures.ts), and the copy is deleted. Checks: test:amount-one-reader (its guard
  found the copy), test:reading-stated 22 (the payer table) still passes.

## The reading against its key, after part 3 (a separate agent, judge readings on 6dfe85da), and what it found

- FIXED. A day worked out inside words was never marked "worked out from" (story b0's "What was agreed": "A signed
  contract dated November 2, 2026, …" from "we signed a contract the day before"). `storyHeldOf`
  (src/lib/case-system/flow/storyAnswers.ts) marked `workedOut` only for a value that is a date on its own. Now one
  function, `dateWorkedOut` (src/lib/case-system/caseFile/readingStated.ts), decides it for a date or for a full date
  inside words, and `storyHeldOf` calls it. Check: test:reading-stated 21 (shown to fail with the dates-only rule).
- NOT A NEW FAULT (fixed in 306415a7, after the preview the judge read): on 6dfe85da page 2's slot lines (the other
  party, the amount, what you want, what was agreed, the evidence, a full date) carried no "from your story, not yet
  confirmed" mark; the extras did. That is the real save path rebuilding the slots and wiping the mark, which
  `markStoryPending` (caseFile.ts) fixed. NOT PROVEN on screen until the judge runs on the new preview.
- NOT FIXED, older than #715 (listed in docs/status/places/not-fixed.md): story 11's reading knows who heard the words
  (Nick) but not the words; page 1 asks only for the words (PUBLICATION_PARTS.words); answered "not sure", page 2's
  "What was said, and who saw or heard it" shows "Not known yet" and hides the audience the story gave.

## The fact (full run 48374682976 on 41db6cb6): a story sentence is quoted once on a page

On 41db6cb6 the mark survived the real save path for the first time, and every pending line quoted its own sentence: one
sentence quoted up to four times on page 2 and the case page (story 4: "In May 2026 I paid Testfix Appliance Repair Ltd.
$1,850 to fix my fridge." under what was agreed, what was paid, the contract price and "Paid by you"). 120 new failing
pages, all rule (f) duplicates or (p) story once, on four screens: "Your case, together", the case page, and both after a
reload. The owner's shown-once rule: each sentence is quoted once on a page; a later line read from the same sentence
says "(from your story, not yet confirmed)" without it.

Every place the note is shown (grep `storyPendingNote`, `STORY_SAYS`, and the words "from your story, not yet
confirmed"), 11 calls in 5 files:
- app/builder/_flow/CaseTogether.tsx:161 (each line), :176 (the claim against the person): page 2.
- app/cases/_components/CaseFilePanel.tsx:180 (slot groups), :196 (the claim against), :202 (the other lines): the case
  page's "What we have so far".
- app/cases/[id]/case-file/page.tsx:239 (the amount), :240 (the claim against): the case file.
- app/builder/_components/IntelligenceOverviewPanel.tsx:402-405 (when, amount, the claim against, what you want), :424
  (the kind).
- app/_components/PartiesStep.tsx:286 (the story's sentence beside the person-or-company read from it, page 1): found by
  the guard below, not by the first search.

The one owner: src/lib/case-system/flow/storyNotes.ts `storyNotesForPage` (new). One is made per page render and called
in the page's order; each sentence of a quote (the one splitter, sentences.ts) is quoted the first time only.
`storyPendingNote` is deleted, so no page can quote on its own. Checks: test:reading-stated 21 (four lines from one
sentence quote it once; a part already quoted is dropped; a worked-out date keeps "worked out"; each shown to fail when
the note-maker quotes every time), and its GUARD: no file in app/ or src/ but flow/storyNotes.ts calls
STORY_NOT_CONFIRMED, STORY_SAYS or WORKED_OUT_FROM (a new copy fails).

PROVEN on screen on 41db6cb6 (judge, scratchpad judge-p4r1, page 2): every line read from the story is marked with its
quote (b0 and C: when it happened, the amount, what you want, the evidence, what was agreed, what was paid), and b0's
agreed date shows "worked out from". The same capture shows the repeat this section fixes (C: one sentence quoted four
times).

Found by the judge on 61c9dce6 (story 1, page 2) and FIXED: a fact held in the story's own sentence (the evidence line
"On April 20, 2026 I sent them a demand letter by email …") was followed by the same sentence quoted. The note-maker now
takes the words the line shows (`pending(mark, shown)`, `says(sentence, shown)`), and every call above passes them; a
sentence the line already shows is not quoted again. Check: test:reading-stated 21 (fails when the shown words are
ignored); a short figure on its line never hides a longer sentence's quote.

## The fact (full run 48382773729 on 61c9dce6, ASKED TWICE 0 -> 8): a story date waiting for "Yes" is asked again

Stories 3, 7, 8, 8-stop-and-review, 9, 16 and 19: the story gives the day it happened; page 2 shows it "from your story,
not yet confirmed", and the step's "Work out your dates" below asks "On what day did the thing your claim is about
happen?" with an empty box (page 2 and the case page). The box counts from the case file's dates without the unconfirmed
ones (withCaseFileDates over confirmedOnly, the part 3 rule), so a held story date looked missing and was asked.
Both rules hold: it is never asked twice, and it counts no deadline until confirmed.

Every place the step's date questions are asked: app/builder/_components/StageAnswerPanel.tsx (the dates box, one
component), shown on page 2 (app/builder/page.tsx:2016, :2278) and the case page (app/cases/[id]/page.tsx:292). Searched:
the question's words ("On what day did the thing your claim is about happen", deadlineEvents.ts:384), "Work out your
dates", `dateQuestions`, `questionStatus(` in the panel.

FIXED in the one component, through one function (src/lib/case-system/caseFile/factStatus.ts `storyDayWaiting`, beside
`questionStatus`): a date question whose fact is held from the story and not yet confirmed shows the held day,
"(from your story, not yet confirmed)" (flow/storyNotes.ts `storyNoteWithoutQuote`: the page quotes the sentence on its
"When it happened" line already) and that the deadline is counted once it is confirmed (copy: DATE_WAITS_FOR_CONFIRM);
no box, no count. After "Yes, this is right" the day is confirmed and counted as any held day.

## Found by the same run: 85 right amounts counted WRONG by the agreement reader (a fault in the measure, not the pages)

tests/browser/acceptance/agreement.ts `normalize` read every "$" figure in a cell, so "$12,500 (from your story, not yet
confirmed: “I want my $12,500 deposit back …”)" became "$12,500+$12,500" against the key's $12,500: 85 amount cells WRONG
on 61c9dce6 with the right amount on every page. FIXED in the measure: `withoutStoryNote` drops the site's note before
comparing; its openings are built from the site's own words (copy/flowCopy.ts), so a wording change follows. A wrong
amount beside a note is still WRONG. Check: test:acceptance-rules (verifyAgreementTable.ts, "the site's note beside a
story value is not the value").

## The fact (full run 48392844788 on 3d153062, 13 pages, rule (p)): story words quoted again outside the note-maker

1. Page 2 and the case page, stories 8 and 8b (stop-and-review): the other party's suggestion ("Is this right? Alex
   Testwood. From your story: “I lent my friend Alex Testwood $3,000 in January 2026.”",
   app/_components/OtherPartySuggestion.tsx:87) quotes its sentence first on the page, and the amount's note quoted it
   again. FIXED: the note-maker learns the words other parts of the page quote (`seen`, src/lib/case-system/flow/storyNotes.ts);
   app/builder/_flow/CaseTogether.tsx and app/cases/_components/CaseFilePanel.tsx pass the suggestion's quote before
   any note. Check: test:reading-stated 21.
2. Page 1, story 10 (passed on 0fb93680 and 41db6cb6, failed on 61c9dce6 and 3d153062 with no change to this code: the
   reading's quote for the own claim was the whole story): the own-claim offer
   (app/builder/_flow/CaseQuestions.tsx:271, `FROM_YOUR_STORY “quote”`) quoted the story under the story's own box.
   FIXED as page 1's parties step already does with the story in view (app/_components/PartiesStep.tsx:289,
   `storyInView`): "From your story" and "Use these words", no quote; the words fill the box for the person to check.
   Searched: `FROM_YOUR_STORY` and `USE_STORY_WORDS` in app/ (these two places on page 1; the parties' name offers quote
   through UseSuggestion, which this run did not flag).
3. ASKED TWICE 1, story 1: the reading gave "When it happened" as "March 2026; refund demand sent on 2026-04-20", two
   dates in one value. The kept check let it through, the value was held as words, and the dates box asked the day.
   FIXED in the one check (src/lib/case-system/caseFile/readingStated.ts, the date rule): a date fact holds exactly one
   date the quote writes; a value with two dates is not kept (the question is asked once, on page 2). Check:
   test:reading-stated 3 ("two dates in one date fact are never kept as its value"; "the month alone is kept").
   And in the dates box (app/builder/_components/StageAnswerPanel.tsx, `roughWaiting`): a month-only story value not
   yet confirmed ("March 2026 (day not given yet)") is shown as the stated line, not asked again on the step card; the
   day is asked on page 2 only (owner, 8 Dec). Searched: `storyPending` readers in app/ (CaseTogether, CaseFilePanel,
   the case-file page, IntelligenceOverviewPanel, StageAnswerPanel); only the dates box asked a date question.

## Found by the judge on 3d153062, story b0 (the owner's story): a sentence made of pieces already quoted, quoted again

Page 2, the case page and the Forms page: "November 3, 2026" quotes "i started work on november3 2026", "A signed contract"
quotes "we signed a contract the day before …", then the agreement line ("A contract signed on November 2, 2026 …",
worked out) quoted "i started work on november3 2026 and we signed a contract the day before …" again: the same words a
second time, which the full run's rule (f) does not count (no whole sentence is repeated). FIXED in the one note-maker
(src/lib/case-system/flow/storyNotes.ts `madeOfQuotedPieces`): a sentence made of pieces this page already quoted, with at
most one joining word left, is quoted already; the line says "(worked out from your story, not yet confirmed)". Only
pieces of three words or more count. Every page reaches it through `storyNotesForPage` (the 11 calls listed above). Check:
test:reading-stated 21 ("a sentence made of two pieces already quoted is not quoted again"; "… more than a joining word
… is still quoted").

## Found by the same judge, story 11: the step card quoted a sentence a held line above already quotes

Page 2 and the case page (Small Claims): "No (from your story, not yet confirmed: “Rebecca did not file a defence; she has
been noted in default.”)", then under "Your next step" the step card's own "From your story: “Rebecca did not file a
defence; …”" (app/builder/_components/StageAnswerPanel.tsx, `stage-from-story`, built outside the note-maker). FIXED: the
card asks the note-maker (src/lib/case-system/flow/storyNotes.ts `storyNotesBelowHeldLines`, which knows every sentence
the held lines above quote: the case file's `storyPendingAnswers` and each slot's `storyPending`) and says "From your
story" alone when the sentence is quoted above. Same panel on both pages (app/builder/page.tsx:2002 and :2267,
app/cases/[id]/page.tsx:281). Searched: `FROM_YOUR_STORY` in app/ and src/: the other quoting places are page 1 with the
story in view (app/_components/PartiesStep.tsx, app/builder/_flow/CaseQuestions.tsx, app/_components/IntakeReviewPanel.tsx)
or the suggestion the note-maker learns (`seen`, app/_components/OtherPartySuggestion.tsx). Civil and Family showed no held
lines on the judge (item F). Check: test:reading-stated 21 ("the step card does not quote a sentence a held line above
quotes").

## The everywhere review of 4b1c003b (a separate agent, 9 Dec 2026): what was fixed

1. **A quote could disappear from the page.** The note-maker compared letters, not words: "I paid $500." counted as
   quoted inside "I paid $5000 for the roof.", "He refused." inside "She refused to pay.", and a sentence adding a word
   of its own ("… the work late.") counted as made of quoted pieces. FIXED in the one owner
   (src/lib/case-system/flow/storyNotes.ts `holdsWords`, `JOINING`): whole words only, and only a joining word ("and",
   "then", "but", "so", "also", "or") may be left between quoted pieces. Check: test:reading-stated 21 ("a quote never
   disappears", four checks, each failing on 4b1c003b's note-maker and passing now).
2. **A story day waiting for "Yes" was still kept and counted.** The step card (app/builder/_components/StageAnswerPanel.tsx
   `storyDates`) kept the story's hints (the case page) and the picture's dates (page 2) for the same day the dates box
   said was waiting, saved them and counted the deadline from them. FIXED: `storyDates` leaves out every question
   `storyDayWaiting` (src/lib/case-system/caseFile/factStatus.ts) finds waiting; after "Yes" the mark is gone and the day
   counts as before. The auto-keep effect, the saved position and the count all read `storyDates`, so none sees the day.
   Check: test:reading-stated 21 ("the step card's story dates leave out every day waiting for Yes").
3. **The period line said "Give the date below"** above a box holding a waiting day. FIXED: `askedForDates` leaves out
   waiting questions (same file).
4. **The claim against the person quoted its sentence itself**, "(the story says: “…”; not confirmed yet)", in
   app/builder/_flow/CaseTogether.tsx and app/cases/_components/CaseFilePanel.tsx, and "(the story says this; not
   confirmed)" in app/cases/[id]/case-file/page.tsx. FIXED: all three ask the page's note-maker (`notes.pending`), so
   the wording is the same as every other story value and a sentence the page already quotes is not quoted again. The
   guard now also fails on a literal "(the story says" in app/ or src/ outside comments (test:reading-stated 21).
5. **The rough month under the step** ("March 2026 (day not given yet)") had no mark while waiting for "Yes". FIXED:
   `storyNoteWithoutQuote` beside it (StageAnswerPanel.tsx), as the exact-day line has.
6. The check that pinned the note's wording now asserts the property (no quote in the note) instead.

## The same review: found, not fixed, and why

- The step card's "You wrote: “…” That is the day the papers reached you." and the service-method line
  (StageAnswerPanel.tsx, the arrival note and the service lines) quote the person's words to explain what they mean for
  service; without the quote the sentence makes no sense. A day waiting for "Yes" returns before them (the waiting line).
  They are older than #715.
- app/builder/_components/IntelligenceOverviewPanel.tsx quotes the kind's sentence itself and has its own note-maker: it
  shows only with an old analysis (Civil and Family, older Small Claims cases), where no value is held waiting for "Yes"
  (only the Small Claims two-page flow writes `storyHeld`). Item F.
- A month range ("March to April 2026") reads as one date in the one-date rule (src/lib/case-system/caseFile/readingStated.ts):
  the range's last month is kept. A nit; on the later list.

## The second review (a separate agent, of 13ee1dde): what was fixed

1. **A comma inside a number split it into two words** in the note-maker, so "I paid $500." hid inside "I paid $500,000
   for the house." again. FIXED (src/lib/case-system/flow/storyNotes.ts `comparable`): a comma between digits is dropped
   first, so "$4,000" and "$4000" are one figure. Check: test:reading-stated 21 (two checks, failing on 13ee1dde).
2. **"Yes, this is right" set off two effects that overwrote each other** in the step card
   (app/builder/_components/StageAnswerPanel.tsx): the just-confirmed day arrived through `initialDateAnswers` and was also
   kept "from your story" by the auto-keep effect, and the later `setDateAnswers` could drop the other's days. FIXED: the
   auto-keep leaves alone any day `initialDateAnswers` holds; that day is counted once, where it arrives. No suite renders
   the panel, so this is shown by the code and the live run only (NOT PROVEN by a check).
3. **The claim against the person said "(from your story, not yet confirmed …)"**, which promises the "Yes" path, but
   "Yes" does not confirm that line. FIXED: the note-maker's `offered` gives the site's wording from before #715, "(the
   story says: “…”; not confirmed yet)" (copy: src/lib/case-system/copy/flowCopy.ts `STORY_OFFERED`), quoting only a
   sentence the page has not shown; app/builder/_flow/CaseTogether.tsx, app/cases/_components/CaseFilePanel.tsx and
   app/cases/[id]/case-file/page.tsx call it. The guard counts STORY_OFFERED as quoting words; the agreement measure
   (tests/browser/acceptance/agreement.ts) drops it like the other notes.

## The third review (a separate agent, of ec808dd4): what was fixed

- **The race fix of ec808dd4 changed a deadline.** Skipping, in the step card's story-date effect, every day the case
  holds meant that after "Yes, this is right" a story service day was counted from the raw day, not from the day service
  is effective (5 days later by mail in Small Claims). FIXED differently (app/builder/_components/StageAnswerPanel.tsx):
  the skip is gone; the story-date effect carries the case's newly arriving days too (`arrivingFromCase`), both effects
  merge into the current answers, and the service day counts from its effective day (`counted`, last). `load` now keeps
  only its newest request's answer (`loadSeq`), so an older answer that arrives last cannot count from the raw day. No
  suite renders the panel: shown by the code and the live run only (NOT PROVEN by a check).
- A page reverting the claim against the person to "not yet confirmed" would have passed every check. FIXED: test:reading-stated
  21 fails unless page 2, the case page and the case-file page note an offered claim against with `notes.offered`.

## The third review: found, not fixed (nits)

- "On March 3,2026" (no space after the comma) compares as "march 32026", so the same sentence typed "March 3 2026" is
  quoted a second time; "Items 1,2,3" and "Items 123" compare equal. A repeated quote, never a lost one.
- An id that is arrival-only when the card opens and becomes countable after the person picks how it was served is
  shown and offered, not counted on its own (the person's Count my deadline counts it). Older than #715.

## The fourth review (a separate agent, of 2d30e8e3): what was fixed

- **A day the person changed before "Yes, this is right" was replaced by the story's day.** With the skip gone (2d30e8e3),
  the story-date effect filled the question from the story and its `counted` value won over the person's day arriving
  from the case. FIXED (app/builder/_components/StageAnswerPanel.tsx): the story's day fills a question only when the
  case holds no day for it, or holds that same day; otherwise the person's day stands. Shown by the code; no suite
  renders the panel (NOT PROVEN by a check).
- Nits, not fixed: the person's confirmed story day is also saved with `datesFromStory` (no duplicate fact:
  positionFactWrites skips it); a step changed in the same render as "Yes" would let the older step's count win
  (Yes does not change the step).

## The fifth review (a separate agent, of 1a91052e)

The six date rules hold in every scenario it traced: a waiting day is never kept or counted; after "Yes" the day counts
once, a service day from its effective day; a day the person changed is theirs; no day is dropped when both effects run;
the card shows the newest count; ordinary cases behave as before. One older fault, fixed here:

- **A day the person removed ("Remove this answer") was kept from the story again** and counted: the removed slot has no
  waiting mark, so the step card offered the story's day once more. FIXED (app/builder/_components/StageAnswerPanel.tsx
  `removedIds`, `heldBackIds`): the story never fills a question whose fact the person removed (the removed-not-refilled
  rule). Check: test:reading-stated 21 (the story dates leave out waiting and removed days).
- Nits, not fixed: "Yes" pressed while the step card is still loading counts a story service day from the raw day
  until the card is reopened; the case-date effect's own count is correct only because the story-date effect's newer one
  supersedes it, and nothing tests that.

## Judge readers on c967e204: the amount shown "4200", not "$4,200" (stories 5, 14, 17, 24)

**The fact.** The amount the story gives, held in the amount slot and shown on page 2, the case page and the forms page.

**Cause.** This PR's reading prompt (src/lib/case-system/understanding/understandCase.ts, "For an amount, the figure (for
example "4000")") returns "4200" where main's returned "$4,200". The story's amount reaches the amount slot in
src/lib/case-system/flow/storyStated.ts (the slot loop, `next[fact] = { state: "answered", value: words(found.value) ...`)
as the reading's text, without give()'s fitsFactType that holds every other amount as a number. src/lib/case-system/caseFile/caseFile.ts
slotText formats a number ("$4,200") and shows a string as it is ("4200"). Proven on staging case 44945550 (story 14):
the slot came only from the reading (`stated` amount "4200"); nothing else held 4200.

**Every place it is stored:** the amount slot (CaseFile.amount), 1. Written as a number by caseFile.ts give() and
applyOne() (via give), and as text by storyStated.ts (the one place that bypassed give; searched `state: "answered", value`
in src/: the other direct writers are caseFile.ts 272 (a court day), 550 (married where), 647 (story), 681 (other party), 710
(wants words) and storyStated.ts for its own non-amount facts).

**Every place it is read as a number:** src/lib/case-system/applicability/catalogueConditions.ts:57 (only a number: the
text amount was not seen at all), src/lib/case-system/forms/formContext.ts:26 and caseFile.ts:703 (either), slotText
(number formatted). Shown through slotText on page 2 (src/lib/case-system/flow/reviewLines.ts), the case page
(app/cases/_components/CaseFilePanel.tsx, app/cases/[id]/case-file/page.tsx) and the asked fields (app/_components/AskedField.tsx,
app/_components/IntakeReviewPanel.tsx). Searched: `amount.value`, `slotText(`, `claimsOf(`, the words "AMOUNT" in the run's pages.

**The one owner:** src/lib/case-system/format/recordedAmount.ts parseRecordedAmount (the parse) and formatAmount (the
display). **Fix:** storyStated.ts holds the story's amount as its number (parseRecordedAmount), as give() does; slotText
then writes it "$4,200" everywhere. Check: test:reading-stated (a story amount "4200" is held as 4200 and shown "$4,200").

## Judge readers on c967e204: story 26's served day asked again while it waits for "Yes"

**The fact.** A full day the story gives, held on page 1 and waiting for "Yes, this is right": the step card shows it as
held ("from your story, not yet confirmed") and never asks it again.

**Cause.** src/lib/case-system/caseFile/factStatus.ts storyDayWaiting saw a waiting day only when it was written
"2026-11-20". Page 1 held story 26's served day in words, "November 20, 2026" (staging case 888bacb8: the slot
claimAgainstYouServedDate holds "November 20, 2026" with its storyPending mark), so the step card
(app/builder/_components/StageAnswerPanel.tsx, `storyDayWaiting(file, question.id)` at the dates box and in `waitingIds`)
showed an empty box: "What date was the Defendant's Claim served on you?", on page 2, the case page and after Back.

**Every place a slot's day is read:** src/lib/case-system/caseFile/caseFile.ts dayOfSlot / readFullDay (the record's
one reader: give() accepts a day in words; recordDrafts.ts and the court-day comparisons use dayOfSlot), and
factStatus.ts storyDayWaiting (the one place that read only the ISO form). Searched: `isRealIsoDate(slot.value)`,
`storyPending` with a date test, `dayOfSlot`, `readFullDay`.

**The one owner:** dayOfSlot. **Fix:** readFullDay and dayOfSlot move to factStatus.ts (caseFile.ts already imports it,
so no import cycle) and caseFile.ts re-exports dayOfSlot for its callers; storyDayWaiting asks dayOfSlot. Check:
test:reading-stated 21 ("a story day held in words is waiting too").

**Review of 333ba3df (a separate agent): one more place, fixed.** src/lib/case-system/caseFile/missingFacts.ts
understoodOffers wrote the story's offer with `String(slot.value)`; with the amount held as its number, the offer, and
page 1's answer written from it (src/lib/case-system/flow/storyAnswers.ts), read "4200", and
app/_components/IntakeReviewPanel.tsx showed "Answered: 4200". The offer now takes heldWordsOf (the same file's one
held-words reader: "$4,200"). Check: test:reading-stated 22 ("offered as "$4,200""), fails before the fix. Not fixed (a
nit): an amount the reading gives in words around a figure falls back to the words in storyStated.ts; checkedStated
already reduces such readings to the figure, so it is not reached.
