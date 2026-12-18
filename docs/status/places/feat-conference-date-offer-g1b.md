# Places: the settlement conference date and time, offered from the person's Notice of Settlement Conference (G1b)

## The fact

The settlement conference's date and time (the case file's `conferenceDate`, held as page 1's answer to
`sc-date-settlement-conference` in the person's words, e.g. "February 9, 2027 at 1:30 p.m."; its time is read back by
`caseFile.ts caseFileTimes` / `dates.ts timeBesideDay`). Owner, 17 Dec 2026 (G1b, answer A): "Offer the date AND time read
from the person's Notice of Settlement Conference under page 1's settlement conference question, naming the document,
with the same Yes / No / Not sure control and single save. Claim number: covered by B2, add nothing."

## Every place

Stored (1): page 1's answer to `sc-date-settlement-conference` in the case file (`caseFile.ts:1608`
DATE_QUESTIONS_OF.conferenceDate; `factsOfQuestion.ts:123`). Nothing new is stored: Yes saves through page 1's own save
(`CaseQuestions.tsx` `type(field, value, true)`), exactly as the person typing it.

Worked out (3, unchanged): `caseFile.ts:1659` CONFERENCE_QUESTIONS; `caseFile.ts:1792` slotTime and `:1806`
caseFileTimes (the time beside the day); `deadlines/deadlineEvents.ts:299` (the conference as a dated event).

Asked (2, unchanged; `factPlaces.ts:198`, `:309`): page 1 (`app/builder/_flow/CaseQuestions.tsx`) and the next-step page
(`StageAnswerPanel.tsx`). The offer is added under page 1's question only, as the owner said; the next-step page is not
changed. The offer sits under the question that asks the fact, so no fact is asked or offered in a second place (C9).

Shown elsewhere (unchanged): `app/builder/_components/proposalCard.ts:44` ("The settlement conference date"),
`casePosition.ts:445,544`, `flow/storyAnswers.ts:34`.

Read from documents (new, the one reader): `src/lib/case-system/caseFile/conferenceNotice.ts` `conferenceDayIn` (pure,
by code, no AI): in a court paper (`claimNumber.ts isCourtPaper`) that names a settlement conference, each sentence that
says "settlement conference" with a day, and the time written beside that day (`dates.ts timeBesideDay`).

Served (changed): `app/api/workspace/organisation/route.ts` view `conference-date`, sharing the claim-number view's
reading of the case's read documents (one loader for both views; the person's own rows only, `.eq("user_id")`).

Offered (changed): `app/builder/_flow/ClaimNumberSuggestions.tsx` becomes `app/builder/_flow/CourtPaperSuggestions.tsx`, one component
for both offers from court papers (B2's claim number and this), each with `UseSuggestion` (Yes / No, that's not right /
I'm not sure) and the document named as the person named it. Words: the existing `CLAIM_NUMBER_FROM_DOCUMENTS` ("From
your documents, not yet confirmed:" ... "it says") in `src/lib/case-system/copy/flowCopy.ts:203`, renamed `FROM_COURT_PAPERS`; no new wording.

## Owner

`conferenceNotice.ts conferenceDayIn` owns reading the day and time from a notice; page 1's answer owns the fact.

## How searched

- `grep -rn "sc-date-settlement-conference" app src`: 11 hits in 9 files, listed above.
- `grep -rln "conferenceDate" app src`: 15 files; none shows a document-read conference date today.
- `grep -rn "ClaimNumberSuggestions\|view=claim-number\|CLAIM_NUMBER_FROM_DOCUMENTS" app src scripts tests`: the
  component, CaseQuestions.tsx, the route, flowCopy.ts and verifySuggestionsOffered.ts (updated).
- The owner's sample C7-notice-of-settlement-conference.pdf (pdftotext): "A settlement conference will be held on
  Tuesday, February 9, 2027, at 1:30 p.m." and "Received by the defendant on December 8, 2026." (not a conference day).
