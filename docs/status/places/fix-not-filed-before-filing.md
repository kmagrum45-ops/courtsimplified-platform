# Places: nothing says "filed" before the case is filed (owner's fix list of 22 Dec 2026, item 8)

## The fact

Site owner, 22 Dec 2026, item 8: "Stage words: nothing says "filed" before the case is filed ("The claim is filed in
Ottawa" becomes, before filing, "You will file your claim in Ottawa")." Seen on T5's run 50957001914 (task A item 17):
"The claim is filed in Ottawa." on page 2, the Overview and the Forms tab, with nothing filed.

Whether the person is before filing has one owner: `src/lib/case-system/caseFile/factRegistry.ts:62 choosesOfficeToFile`
(Small Claims, the person bringing the case, nothing filed), already used for page 1's question and page 2's label (Part
4.6). The next-step card's office sentence did not ask it.

A rule for every story: Small Claims, the person bringing the case. The person sued and the Civil and Family cards never
said "the claim is filed in" (Civil and Family: "If your case is in {city}, the … court office there is:").

## Every place

Where the office sentence is chosen (1): `app/_components/NextStepPractical.tsx:260`, `officeBelongsIn` or `officeFiledAt`.
**Now also `officeWillFile` before filing.**

Its words (1): `src/lib/content-library/nextStepPractical.ts:334 CARD_TEXT.officeFiledAt`. **Added `officeWillFile`:
"You will file your claim in {city}. The Small Claims court office there:"** (the owner's words of 22 Dec, with the
card's own second sentence).

Where the card's office is worked out (2 before, 1 after):
- `src/lib/case-system/caseFile/courtCity.ts:124 stepOfficeOf` (the owner, read by the case page's card through
  `app/cases/_components/casePractical.ts:61`): **now also says `willFile`** (choosesOfficeToFile, never on the
  filed-in-the-wrong-place step).
- `app/builder/_components/StageAnswerPanel.tsx:2030-2031`: worked out the city and "belongs" on its own (a copy of
  stepOfficeOf). **Deleted; now stepOfficeOf.**

Where the card is drawn (2): `app/builder/_components/StageAnswerPanel.tsx:870` (page 2 and the Overview's step answer)
and `app/cases/[id]/forms/page.tsx:90` (the Forms tab). **Both pass `courtCityWillFile` from stepOfficeOf.**

Already right (looked at, not changed): page 2's court office line (`flowAnswers.ts:202`, "Court office you will file at"
before filing); page 1's question (`CaseQuestions.tsx:330`); a form box's "choose the office the claim is filed at"
(`mapHelpers.ts:93`, only once papers exist).

Given to the AI: none.

## Owner

`choosesOfficeToFile` (factRegistry.ts), read through `stepOfficeOf` (courtCity.ts). Guard: `npm run test:not-filed-before-filing`
(new): before filing the card's office is "will file", after filing and for the person sued it is not; the card picks
`officeWillFile` from it; every place that draws the card passes it from stepOfficeOf; no screen works the office out on
its own.

## How searched

`grep -rnE "filed in|is filed\b|been filed|are filed" app src` (user-visible strings); `grep -rn "officeFiledAt|courtOfficeChooseFiled|choosesOfficeToFile"`;
the card's callers (`grep -rn "<NextStepPractical"`, `courtCityBelongs=`); the copy of stepOfficeOf (`rightCourtCityOf(` in app/).
