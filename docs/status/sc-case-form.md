# The Small Claims case form: one record of the case's facts (draft for the owner, 3 Dec 2026)

**What this is.** The rebuild of the core, option 3:
- **One reading:** the AI fills one form from the story.
- **One record:** that form, saved once on the server.
- **Questions:** page 1 asks only what is empty.
- **The step:** the stage map and the deadline engine work from the form.

**What is reused, not invented.** The server already keeps a numbered record of typed facts for each case:
- `FACT_IDS` and `FactRecord` in `src/lib/case-system/caseFile/factRecord.ts`;
- written only through `POST /api/cases/facts`, which checks the owner and numbers each change.

Today it holds only facts the person *answers*. Facts the *story* states sit in older scattered copies, and screens pick among them. That is why facts get lost, asked again, or shown in the wrong place.

**The one change of substance.** The same record also holds what the story states. Each fact read from the story is kept with the person's own words. Code checks those words against what the person wrote, word for word, as the case reader already does (`caseReader.ts` `isQuote`). A fact with no real quote is not kept; it is asked.

## Each fact in the record

`value`, plus:

| Part | What it holds |
|---|---|
| `state` | answered, not sure, or removed |
| `source` | read from the story, given by the person, or a story offer the person accepted |
| `quote` | the person's own words, when read from the story |
| `seq` | the server's order number |

The rules:
- A fact read from the story shows as **"From your story: <their words>"** with Change.
- A fact the person gives outranks one read from the story.
- "Not sure" is never asked again.

## The facts a Small Claims case holds

All are existing fact ids. "Story" means read from the story, with a quote.

| Fact | Holds | Comes from | Used by |
|---|---|---|---|
| `side` | suing or being sued | the start questions; story if missing | every page, the step |
| `court` | Small Claims | the start | every page |
| `filed`, `papers`, `claimIssuedDate` | what has been filed, and when the claim was issued | start, story, page 1 | the stage, the step, deadlines |
| `claimServed`, `servedDate`, `serviceMethod` | whether, when and how a claim was served | start, story, page 1 | the stage; deadlines (20 days to defend, 6 months to serve) |
| `defenceFiled`, `notedInDefault` | a defence filed; noted in default | story, page 1 | the stage (cause A's events) |
| `otherParty` and the parties record | who the other side is, by name; person or company | story (a name only, never a relation word like "my ex"), page 1's Parties step | page 2, the case page, every form |
| `claimKind` | the kind of claim | story (an offer the person confirms), page 1 | the law for the kind, the elements |
| `amount` | the amount claimed, or claimed against them | story, page 1 | page 2, Form 7A or 9A, the $50,000 limit |
| `whenHappened` | when it happened | story, page 1 | the limitation period |
| `wants` | what they want | story, page 1 | page 2, the claim's wording |
| `agreementTerms`, `paymentHistory`, `damagesBreakdown` | what was agreed, what was paid, how the amount is made up | story, page 1 | page 2, the claim's reasons |
| `evidence` | the evidence they have | story, page 1 | page 2, the checklist |
| `settlementEfforts` | what they did to settle it | story, page 1 | page 2 |
| `courtLocation`, `municipality`, `otherPartyMunicipality` | the court office, where they live, where the other side is | start, story, page 1 | where to file (r. 6.01) |
| Defamation: `publication`, `publishedInNewspaperOrBroadcast` | the words and who heard them; whether newspaper or broadcast | story, page 1 | the defamation step |
| Contractor: `completionDate`, `noticeToContractor` | the finish date; whether the contractor was told | story, page 1 | the contractor step |
| Being sued: `ownClaimAmount`, `ownClaimFor`, `ownClaimAgainst`, `ownClaimConnection` | their own claim | page 1 (after "Yes") | Form 10A |
| `yourName`, `yourLastName` and the person's own details | their own details | page 1 once; carried to their next case (not "a person or a company?") | forms |

## What each page does with it

- **Page 1:**
  - shows each fact read from the story as "From your story" with Change;
  - asks only the facts still empty that this kind of case needs;
  - writes each answer into the record.
- **Page 2 and the case page:** one line per fact, from the record only, with a fixed label per fact. Never a sentence filed under another fact's label, never a scrap. The other party comes from the parties record.
- **The step:** the stage map's table picks it from the filing and service facts (cause A). The deadline engine counts from the record's dates.
- **Deleted when the switch is on:**
  - the three old readers: `storyAnswers` guessing, the `businessOtherSideIn` and `namesInStory` patterns, and the free-text reading mapped to slots;
  - the scattered copies: `home.understood`, `builder.initialAnswers`, `intakeData` for facts;
  - the layered merging in `caseFileOf` that decides which copy wins.

## The checkpoints (each proven live before the next)

1. **The reader.** The AI fills the record from the story, each fact with a quote, checked by code. Five runs of each story must give the same facts.
2. **Page 1** asks only what is empty and writes answers to the record.
3. **Page 2 and the case page** read only the record.
4. **The switch.** All 25 stories pass, five-run consistency holds, and every page is checked by eye. Then the old readers and copies are deleted.
5. **Civil, then Family**, on the same record.

**The finish line for Small Claims:**
- all 25 stories green;
- the same facts in the same places across five runs;
- every page checked by eye with no problem of kind A to D;
- no new features until then.
