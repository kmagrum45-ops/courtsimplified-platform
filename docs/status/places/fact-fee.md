# Places list: fee

Written before any fix, 4 Dec 2026, on `main` at 919e1286. Read-only search: no code was changed, nothing was run on the
live site. Every line number below was read in the file.

## The fact

The court filing fee: every dollar amount the site states for filing or issuing something with a court, which fee goes
with which step and which side, where it comes from (O. Reg. 332/16 for Small Claims; O. Reg. 293/92 for the Superior
Court, civil and family; O. Reg. 417/95 for the Family Court branch; the ontario.ca fee pages), the "Fees as of" date, the
fee waiver line, and every sentence anywhere that states a fee (the next-step card, the published answers, the own-claim
box, page 2's "Law for you", the guides, the chat).

Also listed, because they sit next to fees and read like fees: money paid to a witness, and rule quotes that say "pay the
fee" with no amount.

## Every place

**116 places in all: 74 stored, 19 worked out, 19 shown, 4 given to the AI.** No database row holds a fee (searched below).

### Stored

The one fee list and what sits beside it (all in `src/lib/content-library/nextStepPractical.ts`):

1. `nextStepPractical.ts:41` `Fee`: the shape of a fee (id, court, amount, plain label, quote).
2. `nextStepPractical.ts:53` `fees`, `:64` `noFee`, `:77` `feesOnlyFor`: a step's fee ids; "this step has no fee"; "this fee
   is only for one side". **`feesOnlyFor` is set on no step** (see disagreement 7).
3. `nextStepPractical.ts:91` `SOURCE_SAVED_ON` (fee sources `:92`-`:98`): the day each fee source was saved (332/16 and
   293/92: 2026-09-30; 417/95: 2026-10-14; fee waiver page: 2026-09-27). This is where "Fees as of" and "checked" come from.
4. `nextStepPractical.ts:129`-`:169` `FEE_LIST`: **the one fee list**, 33 fees, each with the regulation's own words.
   - Small Claims (`:130`-`:147`): claim $108 (`:130`), frequent claimant's claim $228 (`:131`), defendant's claim $108
     (`:132`), motion $127 (`:133`), defence $77 (`:134`), "only if you also make a defendant's claim" $108 (`:140`), trial
     or assessment date $308 (`:141`), default judgment $94 (`:142`), summons $33 (`:143`), certificate of judgment $30
     (`:144`), writ or examination $68 (`:145`), garnishment $144 (`:146`), appeal $138 (`:147`, from 293/92).
   - Civil (`:149`-`:161`): claim $243, third party claim $243, summons $33, writ $77, garnishment $155, notice of intent
     to defend $194 (`:154`), defence $194 (`:155`), motion $339 (`:156`), default judgment $177, trial record $859, appeals
     $243, perfecting $645.
   - Family (`:163`-`:169`): application $214, answer $171, answer asking for a divorce $214, listing for hearing $445,
     appeals $243, summons $33.
   - Every amount was checked by me against the saved regulation text (`docs/sources/corpus/oreg-332-16-small-claims-fees.txt`,
     `oreg-293-92-superior-court-fees.txt`): all 33 match.
   - Three are on no step's card: `sc-certificate`, `civ-third-party`, `fam-list`.
5. `nextStepPractical.ts:172` `FEES`: the same list, looked up by id. Everything else reads this.
6. `nextStepPractical.ts:191` `SC_FEE_INDEXATION_SOURCE`: the one regulation the 2027 fee-change test watches (Small Claims
   only; see disagreement 1).
7. `nextStepPractical.ts:206` `FAMILY_COURT_BRANCH_FEE`: a sentence in our words that **states amounts itself** (`:207`:
   "$214, an answer $171 ($214 if it asks for a divorce), and listing a case for hearing $445"), cited to O. Reg. 417/95.
8. `nextStepPractical.ts:213` `FAMILY_COURT_BRANCH_EXEMPTION`: no fee in a parenting or support-only case (417/95 s. 2 (a)).
9. `nextStepPractical.ts:222` `FAMILY_FEE_NOTES`: no fee in the Ontario Court of Justice (`:224`), the branch line, the
   293/92 no-fee rule, and "A divorce claim also needs the federal government's $10 fee" (`:236`).
10. `nextStepPractical.ts:286` `CARD_TEXT.feesAsOf`: "Fees as of {date}."
11. `nextStepPractical.ts:314` `FEES_IF_CLAIMED_LABEL`: the heading over the folded family fees ("Only if the case also asks
    for a divorce, or claims property or the matrimonial home").
12. `nextStepPractical.ts:322` `FAMILY_NO_STEP_FEE`: "lists no fee for the papers at this step" (its quote holds the four
    family amounts).
13. `nextStepPractical.ts:346` `SC_NO_STEP_FEE`: the same for Small Claims (`:348`).
14. `nextStepPractical.ts:358` `FAMILY_APPEAL_FEE_NOTE`: "Family appeals pay the civil court fees, unless you have a fee
    waiver certificate."
15. `nextStepPractical.ts:368` `FIRST_INSTANCE_FAMILY_FEES`: which family fees the exemption can cancel.
16. `nextStepPractical.ts:370` `FEE_WAIVER`: the card's waiver line (`:371`: "If you cannot afford the fee, you can ask
    the court to waive it. Asking costs nothing.").
17. `nextStepPractical.ts:1431` `CLAIM_AFTER_NOTICE`: the claim fee after a notice before suing (civil $243 `:1434`; Small
    Claims $108 and $228 `:1441`).
18. `nextStepPractical.ts:1486` `STEP_PRACTICAL`: **which fee goes with which step**, 65 steps with at least one fee
    (Small Claims `:1488`-`:1553`, civil `:1558`-`:1621`, family `:1626`-`:1663`). Owner's decisions written beside it:
    `:1509`-`:1510` (the plaintiff's answer to a defendant's claim is a defence, $77, 3 Dec) and `:1534`-`:1538` (story 6:
    the $127 motion fee shown to both sides, 3 Dec). Construction lien steps carry no fee on purpose (`:1581`-`:1585`).

Other stored words and copies:

19. `src/lib/case-system/copy/flowCopy.ts:91` `OWN_CLAIM_ANSWER_FEE`: "If the plaintiff disputes your own claim, they
    answer it with a defence (Form 9A). The fee to file a defence" (the amount is added from `FEES`).
20. `src/lib/case-system/family/marriedOnly.ts:134`: a typed copy of `FEES_IF_CLAIMED_LABEL` for the browser checks (a
    suite keeps it equal).

Published answers that state a fee in their own words (`src/lib/content-library/published/stageAnswers.published.json`;
all Small Claims; no civil or family published answer states a filing fee):

21. `:779` before-filing:notice-deadline-missed: "The fee is $108, or $228 if you have already filed 10 or more claims at
    that court office this calendar year." Same field: two waiver sentences ("If you cannot afford the fees, you can ask
    the court to waive them, and it decides if you qualify." / "You cannot get a fee waiver if you are acting for a
    business or organization.").
22. `:1321` plaintiff:claim-drafted-not-filed: the same $108 / $228 sentence, and "If you cannot afford the fees, you may
    ask for a fee waiver; online, you say so when you submit."
23. `:1716` plaintiff:service-attempted-failed ("What's happening"): "...(Form 15A); the fee is $127."
24. `:1902` plaintiff:six-month-service-window-expired: "...(Form 15A); the fee is $127."
25. `:2322` plaintiff:defendant-noted-in-default: "$94, or $128 for a frequent claimant"; "it costs $127"; "setting the
    date costs $308, or $403 for a frequent claimant."
26. `:2498` plaintiff:assessment-of-damages-needed: "the fee is $127"; "The fee to set a date for an assessment hearing is
    $308, or $403 for a frequent claimant."
27. `:2639` plaintiff:default-judgment-signed: "The fees are $68 for a notice of examination or a writ of seizure and sale,
    and $144 for a notice of garnishment."
28. `:2920` plaintiff:served-with-defendants-claim: "The fee for filing a defence is $77."
29. `:3162` plaintiff:settlement-conference-held: "The fee to fix a date for trial is $308, or $403 for a frequent
    claimant."
30. `:3266` plaintiff:trial-date-set: "...Summons to Witness (Form 18A); the fee is $33."
31. `:3581` plaintiff:action-dismissed-for-delay: "The fee to file a notice of motion is $127."
32. `:3694` defendant:served-defence-period-running: "The fee to file a defence is $77."
33. `:3857` defendant:defence-period-expired-not-yet-noted: "The fee to file a defence is $77."
34. `:3987` defendant:noted-in-default: "The fee to file a notice of motion is $127."
35. `:4112` defendant:default-judgment-against-me: "The fee to file a notice of motion is $127."
36. `:4386` defendant:considering-defendants-claim: "The fee for filing a defendant's claim is $108."
37. `:4634` defendant:trial-date-set ("What happens after"): "The clerk issues a summons for a fee of $33."
38. `:5080` both:missed-trial: "The fee to file a notice of motion served on another party is $127."
39. `:5203` both:filed-in-wrong-place (story 6): "The fee to file a notice of motion served on another party is $127." —
    **the only one whose paragraph never mentions a motion** (checked by script over all 126 answers; disagreement 2).
40. `:2183` plaintiff:defence-period-expired-no-defence: "...Default Judgment (Form 11B), which the clerk may sign; there is
    a fee." (no amount)
41. `:3161` plaintiff:settlement-conference-held: "...must request a trial date and pay the fee..." (no amount)
42. `:3164` same step: "Once the request is filed and the fee paid, the clerk fixes a date for trial." (no amount)
43. `:3454` plaintiff:judgment-in-my-favour-unpaid: "...the enforcement office, which has its own fees and deposits."
44. `:4247` defendant:defence-filed: "...ask for a trial date and pay the fee..." (no amount)
45. `:15785` family:both:trial-scheduled: witness money, "$50 for each day" and "$100 a night" (matches Family Law Rules
    r. 23 (4)); not a court fee.
46. `:15786` same step ("Your deadline"): serve the summons "with the witness fee" (no amount).
47. `:34001` family:both:questioning: "...a summons to witness (Form 23) and the witness fee." (no amount)
48. `src/lib/content-library/published/verdictSources.generated.json:255`: the source label "$108 for filing a claim"
    attached to plaintiff:defendant-noted-in-default (a step whose own fees are $94 / $127 / $308).

The Small Claims law map, read by page 2's "Law for you" (`docs/law-map/small-claims.json`; each "says" line):

49. `:1070` sc.fees.claim: "Filing a plaintiff's claim costs $108 for an infrequent claimant and $228 for a frequent
    claimant..."
50. `:1088` sc.fees.frequent: who is a frequent claimant (no amount).
51. `:1103` sc.fees.defence: "Filing a defence costs $77. Filing a defendant's claim costs $108."
52. `:1118` sc.fees.motion: "...costs $127, except a motion under the Wages Act."
53. `:1133` sc.fees.trial: "$308 for an infrequent claimant and $403 for a frequent claimant."
54. `:1148` sc.fees.default: "$94 for an infrequent claimant and $128 for a frequent claimant."
55. `:1163` sc.fees.enforcement: $33, $30, $68, $144, and "preparing and filing a consolidation order $127".
56. `:1179` sc.fees.appeal: "Forwarding a court file to the Divisional Court for an appeal costs $105."
57. `:1194` sc.fees.witness: witness money $11 a day, $27 for a professional.
58. `:1209` sc.fees.indexation: fees adjust from January 1, 2027.
59. `:1224` sc.fees.waiver: the waiver in the law map's own words.
60. `:1242` sc.fees.waiver-reg: who qualifies (O. Reg. 2/05).

Guides and the principles page (all three courts):

61. `src/lib/content-library/guides/court-fees.json` "What court steps cost": **a second full fee list**, as quotes, with
    its own date (`:9` "read 2026-09-30"). Small Claims `:32`-`:33`, `:40`-`:43`, `:52`-`:56` (including $128, $403, $105,
    $45-type items not in `FEE_LIST`); civil `:64`-`:65`, `:73`-`:76`, `:84`-`:87` (including notice of appearance $172,
    jury notice $138, return of motion $339); family `:95`-`:97`, `:106`-`:109` (family appeal motion $134, Online Child
    Support Service $80). Witness money `:45`.
62. `src/lib/content-library/guides/fee-waivers.json:27`-`:28`: waiver income and asset limits ($33,100 for one person...).
63. `src/lib/content-library/guides/evidence.json:117`: witness money ($50 a day, $5 travel).
64. `src/lib/content-library/guides/getting-ready-for-trial.json:100`: witness money ($50 a day).
65. `src/lib/content-library/proceduralStages.ts:394` "Filing Fees" card: "An infrequent claimant pays $108 to file a
    claim." (`:397`), frequent $228 (`:398`), four waiver lines (`:400`-`:403`), with its own date (`:208` verifiedAt
    2026-09-30).
66. `src/lib/case-system/stage-map/citations.ts:63`-`:69`, `:105`-`:111`, `:145`-`:151`: the fee sources' ids, official
    links and names.

Rule quotes and step words that say "the fee" with no amount:

67. `src/lib/case-system/events/caseEventTypes.ts:197`: r. 16.01 (1) "...has paid the required fee."
68. `src/lib/case-system/events/caseEventConsistency.ts:119`: the same quote.
69. `src/lib/case-system/stage-map/citations.ts:358`: the same rule's quote.
70. `src/lib/case-system/stage-map/stageSequence.ts:167`: "...to fix a trial date and pays the fee; the clerk fixes the
    date." ("What can happen next").
71. `src/lib/case-system/stage-map/familyStages.ts:577`: FLR r. 23 quote, "together with the witness fee".
72. `src/lib/case-system/stage-map/familyStages.ts:3630`: "serve a summons to witness (Form 23) with the witness fee".
73. `src/lib/content-library/nextSteps.ts:230`: "together with the witness fee (r. 23 (3))".

The owner's review list:

74. `docs/status/needs-review-wording.md:31` (row 4, own-claim box $77), `:33` (row 6, "Filing a defence: $77"), `:37`
    (row 10, story 6 "Filing a motion...: $127"): the three fee rows waiting for review.

### Worked out

75. `nextStepPractical.ts:2906` `practicalFor`: **picks the fees for a step and a side**. `:2939` either-side step;
    `:2940` the (never-set) one-side list; `:2941`-`:2946` drops the other side's defence or claim fee once the side is
    known; `:2948` puts the divorce-answer fee last when no divorce is named; `:2975` folds family fees in a parenting-only
    case; `:2983` "a fee was left out for your side"; `:3023`-`:3044` the fees, folded fees, notes and waiver the card gets.
76. `nextStepPractical.ts:2864` `feeSideOf`: decides a fee's side from its quote (defence or answer = responding; claim or
    application = bringing).
77. `nextStepPractical.ts:2900` `feesWithheldFor`: the amounts a step keeps for the other side. Always empty today (no
    step sets `feesOnlyFor`).
78. `nextStepPractical.ts:255` `familyFeeNotesFor`: orders the family fee notes; drops the $10 divorce note when no divorce.
79. `nextStepPractical.ts:180` `feesAsOf`: the "Fees as of" date (the oldest saved date among the fees shown).
80. `nextStepPractical.ts:192` `latestScFeeIndexation`: the latest Small Claims fee-change day.
81. `nextStepPractical.ts:1455` `claimAfterNotice`: the claim fee after a notice; **writes its own fee line** at `:1476`
    (`"<label>: $<amount>."`).
82. `nextStepPractical.ts:2838` `withoutDivorceApplication`: drops the divorce-answer fee, the $10 note and the folded fees
    for someone never married (`:2843`, `:2850`-`:2855`).
83. `nextStepPractical.ts:2875` `practicalKeys`, `:2880` `feeKey`, `:2883` `withoutLines`: drop a fee a card above already
    shows (same regulation and paragraph = same fee).
84. `app/_components/NextStepPractical.tsx:43` `FEES_ONLY_WHILE_TIME_RUNS` and `:99`: drops the $194 notice of intent to
    defend fee once the time has passed. **Fee logic in the screen, not in the owner.**
85. `src/lib/content-library/sideOwnSentences.ts:30` `FEE_ONLY`, `:40` `withoutDefendantsStep`, `:54`
    `withoutOtherSidesStep`, `:57`: removes a published fee sentence left alone in its paragraph (4 Dec fix) and any
    sentence quoting a withheld fee — **only for the person who started the case** (`:56`).
86. `src/lib/case-system/results/ownClaimStep.ts:86`: the own-claim box's "answer fee" = `FEES["sc-defence"]` ($77);
    `:77` the own-claim card; `:79` its fees (kept but not drawn by any screen); `:88` what the card above already shows.
87. `src/lib/case-system/results/lawAdvice.ts:56` `FEE_AMOUNTS` and `:88`-`:89`: keeps a law-map fee entry only when every
    dollar amount in it is some Small Claims amount in `FEES` (by number, not by item, step or side).
88. `app/builder/_components/StageAnswerPanel.tsx:602`: the card's fees (`practicalFor`), with the side, city and deadline.
89. `app/builder/_components/StageAnswerPanel.tsx:1576`: applies item 85 to the published answer.
90. `app/cases/[id]/forms/page.tsx:43`-`:44`: the Forms tab's own `practicalFor` call (no time-ran-out, no deadline).
91. `src/lib/content-library/publishedLibrary.ts:69` `publishedBlockFor` → `src/lib/content-library/stageAnswerView.ts:212`
    `renderStageAnswer`: passes the published fee sentences through; `:363` adds the verdict source labels (item 48).
92. `src/lib/content-library/nextStepCardInventory.ts:206`, `:288` and `src/lib/content-library/contentInventory.ts:214`,
    `:438`: the review inventories that list every fee line, guide paragraph and principles card for the owner.
93. `scripts/rules/compareFeesPage.ts:47` with `.github/workflows/courtsimplified-change-watch.yml:106`: the monthly
    comparison of the Small Claims fees in `FEES` with the ontario.ca fees page.

### Shown

94. `app/_components/NextStepPractical.tsx:168`-`:186`: **"What it costs"** — each fee "label: $amount" with its quote
    (`:173`-`:177`), the notes (`:171`, `:178`), the waiver (`:180`), "Fees as of" (`:183`-`:186`).
95. `app/_components/NextStepPractical.tsx:190`-`:204`: the folded family fees under `FEES_IF_CLAIMED_LABEL`.
96. `app/_components/NextStepPractical.tsx:327`-`:339`: "Then, starting the court case" — the after-notice fee lines (item
    81), **with no "Fees as of" and no waiver line**.
97. `app/builder/_components/StageAnswerPanel.tsx:869`: the card's lead paragraph = the published "What to do next", so
    items 21-39 appear on the card above "What it costs".
98. `app/builder/_components/StageAnswerPanel.tsx:873`: the card itself (item 94) on every step page.
99. `app/builder/_components/StageAnswerPanel.tsx:881`-`:895`: "This card doesn't list ... the fee for this step yet."
100. `app/builder/_components/StageAnswerPanel.tsx:990`: the full answer under the card (published fee sentences in its
     other sections, e.g. items 23, 37, 41-44) and its source list (item 48).
101. `app/builder/page.tsx:1999` and `:2262`: the step panel on page 2 and in the builder.
102. `app/cases/[id]/page.tsx:284`: the step panel on the case page.
103. `app/builder/_flow/ResultsBlocks.tsx:60`-`:65`: page 2 "Your own claim": "The fee to file a defence: $77" with r. 10.03
     and the fee quote.
104. `app/builder/_flow/ResultsBlocks.tsx:69`: the own-claim card ("Filing a defendant's claim: $108", unless the card
     above shows it).
105. `app/builder/_flow/ResultsBlocks.tsx:101`-`:122`: page 2 "Law for you": law-map fee entries (items 49-60) that pass
     item 87, with "checked 2026-10-13".
106. `app/cases/[id]/forms/page.tsx:82` ("the form, the fee, where to file it...") and `:87`-`:96`: the Forms tab's copy of
     the card.
107. `app/guides/[id]/page.tsx:57`-`:59`: every guide paragraph (items 61-64).
108. `app/guides/page.tsx:3` and `app/_components/CourtResourcesPanel.tsx:42` (on `app/small-claims/page.tsx:84`,
     `app/civil/page.tsx:112`, `app/family/page.tsx:104`): links to "What court steps cost" and "Fee waivers".
109. `app/courthouses/page.tsx:52`: link to the fee waiver guide.
110. `app/legal-principles/page.tsx:201`: the "Filing Fees" card (item 65).
111. `app/api/case/stage-answer/route.ts:94`: sends the published answer, with its fee sentences, to the step panel.
112. `app/cases/_components/CaseTimeline.tsx:340` and `app/builder/_components/EventCandidateSurface.tsx:242`: the r. 16.01
     quote "...has paid the required fee" (items 67-68).

### Given to the AI

113. `src/lib/case-system/understanding/understandCase.ts:218`: the reading's instructions say the site shows "the fee"
     from the step it picks.
114. `src/lib/case-system/understanding/understandCase.ts:698` with `src/lib/case-system/results/lawAdvice.ts:60`
     `adviceCatalogue`: the law-map ids and titles the AI picks from, including the 12 `sc.fees.*` entries.
115. The chat: `app/api/assistant/law/route.ts:112` → `src/lib/case-system/retrieval/checkedAnswer.ts:439`. The model
     writes a sentence checked word for word against saved text; `docs/sources/retrieval/corpus-index.json` holds fee
     passages (332/16: 10, 293/92: 17, 417/95: 8, ontario.ca fee pages: 66, fee waiver: 17), sorted by court at
     `src/lib/case-system/retrieval/storyRetrieval.ts:79`-`:81`. **It never reads `FEES`**, and a chat fee carries no
     "Fees as of".
116. `src/lib/case-system/chat/libraryChat.ts:43`, `:276`: the older chat that picks published answers (so their fee
     sentences) and treats "how much ... fee" as procedural. No screen reaches it today.

## Disagreements found

No two places state a **different amount for the same item today**: every amount in the prose copies matches the saved
regulation. The disagreements are about which fees are shown, to whom, how often, and what will happen when amounts change.

1. **The 2027 fee change is guarded for Small Claims only, and the prose copies are guarded for nothing.** O. Reg. 293/92
   s. 6 (1) (saved text line 236) and O. Reg. 417/95 s. 3 (1) (line 55) adjust civil and family fees on January 1, 2027,
   the same day as 332/16. `scripts/verification/verifyFeesAsOf.ts` watches only `SC_FEE_INDEXATION_SOURCE`
   (`nextStepPractical.ts:191`). No suite compares any prose amount (items 7, 21-39, 49-57, 61, 65) with `FEES`. When:
   from January 1, 2027, after `FEE_LIST` is updated, the card's "What it costs" will show new amounts while the card's own
   lead (item 97), page 2's "Law for you", the guide and the principles page keep the old ones; and civil and family
   cards will show old fees with nothing failing.
2. **Story 6, the person sued (or anyone whose side is not recorded), reads a motion fee with no motion.**
   `stageAnswers.published.json:5203` reads: Defence (Form 9A) within 20 days / "The defence can raise the place of
   trial." / "The fee to file a notice of motion served on another party is $127." The motion sentence was hidden on
   3 Dec. The 4 Dec orphan fix (`sideOwnSentences.ts:46`) runs only for the person who started the case
   (`sideOwnSentences.ts:56` returns early otherwise). The screen rule `tests/browser/acceptance/rules.ts:511` only
   catches a fee sentence standing on its own line, so it does not catch this. When: step both:filed-in-wrong-place,
   card lead (`StageAnswerPanel.tsx:869`), side = person sued or not known.
3. **Frequent-claimant fees: in the prose, not in the one list.** $128 (default judgment) and $403 (trial or assessment
   date) appear at `stageAnswers.published.json:2322`, `:2498`, `:3162`, law map `:1133`, `:1148`, guide
   `court-fees.json:41`-`:42`. `FEE_LIST` has only $94 and $308, labelled "(most people)" (`nextStepPractical.ts:141`,
   `:142`). On the same card a frequent claimant reads "$403" in the lead and only "$308" under "What it costs". And
   `lawAdvice.ts:89` rejects the correct law-map entries sc.fees.trial and sc.fees.default as a "fee" error because
   $128 and $403 are not in `FEES`.
4. **Page 2's "Law for you" can state a fee for another step or side.** `lawAdvice.ts:87`-`:89` checks only that each
   amount is *some* Small Claims amount in `FEES`. It does not check the item, the step or the side. So sc.fees.claim
   ("Filing a plaintiff's claim costs $108...") can show to a person sued at the defence step, beside the card's $77. And
   sc.fees.enforcement's "$127" for a consolidation order passes only because the motion fee is also $127. Its date reads
   "checked 2026-10-13" on the same page where the card says "Fees as of September 30, 2026".
5. **The same fee is stated two to four times on one page, in different words.** The card lead (e.g. `:3694` "The fee to
   file a defence is $77."), "What it costs" ("Filing a defence: $77", `NextStepPractical.tsx:175`), "Law for you"
   (`small-claims.json:1103` "Filing a defence costs $77. Filing a defendant's claim costs $108.") and, on page 2, the
   own-claim box (`flowCopy.ts:91` "The fee to file a defence: $77"). Nineteen Small Claims steps carry a prose copy
   (items 21-39). The motion fee alone has five wordings: "the fee is $127" (`:1716`), "it costs $127" (`:2322`), "The
   fee to file a notice of motion is $127." (`:3581`), "...served on another party is $127." (`:5080`), and "Filing a
   motion (paid by the person bringing it): $127" (`nextStepPractical.ts:133`).
6. **Notice of intent to defend fee, card vs Forms tab.** Once the time to defend has passed, the card drops the $194
   notice-of-intent fee (`NextStepPractical.tsx:43`, `:99`, fed `timeRanOut` by `StageAnswerPanel.tsx:873`). The Forms tab
   (`app/cases/[id]/forms/page.tsx:87`-`:96`) passes no `timeRanOut`, so it still lists the fee (and Form 18B). When:
   civil defendant, step civil:defendant:served-defence-period-running, after the 20 days.
7. **Side-only fees: the code follows 3 Dec, the comments still follow 30 Nov.** `feesOnlyFor` (`nextStepPractical.ts:77`)
   is set on no step, so `feesWithheldFor` (`:2900`) and the withheld-fee removal (`sideOwnSentences.ts:45`) never do
   anything. Their comments (`sideOwnSentences.ts:32`-`:33`, `nextStepPractical.ts:2945`) cite the owner's 30 Nov key
   "quote no fee for moving it". `nextStepPractical.ts:1534`-`:1535` and `needs-review-wording.md:37` (row 10) record the
   3 Dec decision: $127 shown to both sides. Not wrong on screen today; a fix that follows the comment would undo the
   3 Dec decision.
8. **After-notice fee lines have no date and no waiver.** `nextStepPractical.ts:1476` writes "Filing a claim (most
   people): $108." in its own format. `NextStepPractical.tsx:184` works out "Fees as of" from `fees` and folded fees
   only, and the waiver is not added. When: notice steps (before-filing:notice-*, civil notice step), under "Then,
   starting the court case".
9. **The fee waiver, six wordings.** The card `nextStepPractical.ts:371`; published `:779` (two sentences, including
   "You cannot get a fee waiver if you are acting for a business or organization."); published `:1321` ("online, you say
   so when you submit"); `proceduralStages.ts:400`-`:403` ("a fee waiver covers one case"); law map `:1224`; guide
   `fee-waivers.json`. On notice-deadline-missed and claim-drafted-not-filed, the card lead's waiver sentence and the
   card's own waiver line both show. None contradict each other.
10. **Hand copies of amounts that match today.** `proceduralStages.ts:397`-`:398` ($108 / $228); `nextStepPractical.ts:207`
    (the family amounts again, as prose, under a second regulation); `court-fees.json` (the whole list, own date at `:9`);
    the law map. Each must be changed by hand in step with `FEE_LIST` (see 1).
11. **A fee figure in a source label.** `verdictSources.generated.json:255` shows "$108 for filing a claim" as a pinpoint
    in the source list of plaintiff:defendant-noted-in-default (`stageAnswerView.ts:363`), whose own fees are $94 / $127 /
    $308.
12. **The "fee sentence alone" pattern is copied three times and is narrow.** `sideOwnSentences.ts:30`,
    `scripts/verification/verifyNextStepCard.ts:959`, `tests/browser/acceptance/rules.ts:511`. All three match only "The
    fee to ... is $N.". "The fee for filing a defence is $77." (`:2920`, `:4386`) and "...; the fee is $127." (`:1716`,
    `:1902`) would not be caught if they were ever left alone.

## Copies (not reading the one owner)

The one owner of amounts is `FEE_LIST` / `FEES` (`nextStepPractical.ts:129`, `:172`). Which fee goes with which step and
side belongs to `STEP_PRACTICAL` fees (`:1486`) and `practicalFor` (`:2906`). These read the owner: the card (items
94-98, 104, 106), the own-claim box (item 86), the law-map check (item 87, but by amount only), the monthly page check
(item 93) and the inventories (item 92).

These do not read it:
- The published answers' fee sentences, items 21-39. They are shown on the same card as the owner's list. Should be: left
  out where the card shows the step's fee, or built from `FEES`.
- The law map fee entries, items 49-57. Should be: checked per item against the fee they name (or the step's `fees`), not
  by number.
- `court-fees.json` (item 61) and `proceduralStages.ts:394` (item 65). Should be: read their amounts from `FEES`, or carry
  a test against it.
- `FAMILY_COURT_BRANCH_FEE` prose (item 7). It lives in the owner file but types the amounts again.
- The waiver wordings (disagreement 9). Should be: `FEE_WAIVER` (`:370`).
- The guide's own date (`court-fees.json:9`), the principles card's `verifiedAt` (`proceduralStages.ts:208`) and the law
  map's "checked" date. Should be: `feesAsOf` (`:180`).
- `FEES_ONLY_WHILE_TIME_RUNS` in the screen (item 84). Should be: inside `practicalFor`, so the Forms tab agrees
  (disagreement 6).
- The `FEE_ONLY` pattern, three copies (disagreement 12).
- `marriedOnly.ts:134`, a typed copy of the label (kept equal by a suite).
- The chat (item 115) states fees from the saved text, not from `FEES`.
- The after-notice fee line format (`:1476`), a second way of writing a fee line inside the owner file.

## How searched

- Names, in `app/`, `src/`, `scripts/`, `tests/` (`.ts`, `.tsx`, `.mjs`): `FEE_LIST`, `FEES`, `FEES_IF_CLAIMED`,
  `FEE_ONLY`, `answerFee`, `OWN_CLAIM_ANSWER_FEE`, `feesFor`, `feesAsOf`, `feesOnlyFor`, `feesWithheldFor`, `feeSideOf`,
  `FEE_WAIVER`, `SC_NO_STEP_FEE`, `FAMILY_*FEE*`, `claimAfterNotice`, `practicalFor(`, `<NextStepPractical`,
  `checkedAdvice`, `adviceCatalogue`, `withoutOtherSidesStep`.
- On-screen words: "What it costs", "Fees as of", "The fee to", "The fee for", "the fee is", "costs $", "waive", "fee
  waiver", "FW-A", "required fee", "pay the fee", "witness fee", `fee`/`fees` as a word in every `app/` and `src/` file.
- Every dollar figure: `\$ ?[0-9]` in all `app/` and `src/` `.ts`, `.tsx`, `.json`, `.md` (149 files), each file's hits
  read; the $50,000 / $35,000 / $200,000 limits, story amounts and costs caps set aside as not fees.
- Published answers: a script read all 126 blocks of `stageAnswers.published.json`, listed every sentence with a dollar
  amount or the word fee, compared each step's amounts with that step's `STEP_PRACTICAL` fees, and checked that each
  "The fee to/for..." sentence's paragraph names its item (only `:5203` does not).
- Law maps: every `docs/law-map/*.json` item with a dollar amount and "fee"; only `small-claims.json` is read by the site
  (`lawAdvice.ts:23`).
- Fee regulations: `332/16`, `293/92`, `417/95`, `oreg-332-16`, `oreg-293-92`, `oreg-417-95`, `ontario-fees-`,
  `ontario-fee-waiver`, `2-05-court-fee`; and the saved texts in `docs/sources/corpus/` (every `FEE_LIST` amount matched
  to them; "January 1, 2027" found in all three regulations).
- Database: `supabase/snapshots/20260822_catalogue_data_snapshot.sql`, `supabase/seed.sql` and every migration for
  "fee": no fee amount is stored (two unrelated mentions: a witness hint, a form field "fee for service (0.00)").
- AI: `app/api/**` for fee words (none in the prompts beyond items 113-115); `caseRecord.ts` case facts (no fee);
  `corpus-index.json` counted for fee sources.

## Owner

- Amounts: `src/lib/content-library/nextStepPractical.ts` `FEE_LIST` (`:129`) / `FEES` (`:172`).
- Which fee for which step and side: `STEP_PRACTICAL` fees (`:1486`) through `practicalFor` (`:2906`) with `feeSideOf`
  (`:2864`).
- The date: `feesAsOf` (`:180`) from `SOURCE_SAVED_ON` (`:91`).
- The waiver line: `FEE_WAIVER` (`:370`).

Everything in "Copies" above should read these; none of the prose copies does yet.

## Not checked

- Nothing was looked at on screen. No live run, no browser. Every "shown" place is from the code.
- Whether `test:published-library` or the release pipeline (`scripts/content/`) re-checks the published fee sentences when
  a fee regulation is saved again. Its code was not read.
- What the chat actually says when asked a fee question (item 115). Only the path and the corpus were checked.
- The live database. Only the seed snapshot and the migrations were searched.
- `docs/law-map/civil.json` (civ.start.fee.issue $243, civ.start.fee.defence $194) and `family.json`. They are drafts
  that no site code reads.
- Email templates: a search for "fee" found none in `app/` or `src/lib/`. Supabase auth email templates were not opened.
- The wording expectations in `tests/browser/walkthrough/heldBackPersonas.ts` ($108, $77, $243, $194). These are test
  inputs, not site text.
- `src/lib/case-system/intelligence/amountConsistency.ts:53`: a comment that uses an old "$102 filing fee" as an example.
  It is never shown.
