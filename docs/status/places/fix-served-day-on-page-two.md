# Places list: fix/served-day-on-page-two (page 2 lists the day the person was served, as the case page does)

## The fact

The day the papers were served on the person (`servedDate`; for a defendant's claim, `claimAgainstYouServedDate`), given in
the start answers ("When did you get the papers?", situation.receivedOn) or confirmed from the story. Full live run on main
0e09a72d (#700, run 48041306459): 3 of the 11 date cells. Stories 5, 17 and 24, Page 2: "MISSING (served not shown)".
Page 2's "What we have" lists "When it happened" and "Date on the issued claim", and its step line counts from the served
day ("counted from November 10, 2026, the day you were served"), but it never lists the day itself. The case page and the
Forms page list it ("Day you got the papers / November 10, 2026").

## Every place

Stored: the case file's slot `servedDate` / `claimAgainstYouServedDate`. It is given from the start answers in
caseFile.ts:393 (source question "situation:received"), the step page's dates, or the story (flow/storyStated.ts:167, the
defendant's-claim day).

Worked out: caseFile.ts `slotText` (the words); dateSlots.ts `dateSlotOf` (slot "served").

Shown:
- app/cases/_components/CaseFilePanel.tsx:161 (case page, Forms page): listed, tagged dates/served. Change goes to the start
  questions (situationHref) when the source is "situation:"; unchanged.
- app/builder/_flow/CaseTogether.tsx:136 (page 2 "What we have"): draws src/lib/case-system/flow/reviewLines.ts. Its
  REVIEWED_FACTS (FLOW_QUESTIONS' facts + agreementTerms) hold claimAgainstYouServedDate but NOT servedDate, so the served day
  is never listed. CHANGED: listed when held. Its Change goes back to page 1's start questions when the start answers gave it
  (as the other party's line does, pageOneHref), else ChangeAnswer (a day).
- app/_components/IntakeReviewPanel.tsx (older review, Civil and Family): not page 2 of Small Claims; unchanged.
- app/_components/ChangeAnswer.tsx:44 FACT_LABEL.servedDate "Day you got the papers": the label, the same on both pages.

## How searched

grep over app/ and src/ for `servedDate`, `Day you got the papers`, `dateSlotOf`, `REVIEWED_FACTS`, `reviewLines(`; the run's
screens-5.json `facts` on "Next step: Your case, together" and "Case page".

## Owner

The list of page 2's lines: flow/reviewLines.ts REVIEWED_FACTS. The words: caseFile.ts slotText. The label: ChangeAnswer.tsx FACT_LABEL.
