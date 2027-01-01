# Places list: fix/counted-from-map-words

## The fact

A counted deadline's "Counted from" line: the day the count runs from, named, and its last day. When the story has more
than one event on that day and none is the act the claim is based on, countedFromOf (countedFrom.ts:57) names no event
(label "") and keeps only the later start; the one builder (stepDeadlines.ts lineOf) took that as the line, so the card drew
only "Your story says you first saw the problem on ..." with no day counted from and no last day. reg6 R80 (production
b293ccc39, M-1 "Count my deadline for Priya": two events on September 12, 2026, the hiring and the payment; the card showed
the deadline, the later start and "Saved to your case." twice, no "Counted from"). Now: with no event to name, the stage
map's own words for the day (`countFrom`, "the day the claim was discovered"), in the approved shape (flowCopy.ts
COUNTED_FROM), with the later start kept under it (R9). No new wording.

## Every place

Worked out (1 owner): src/lib/case-system/caseFile/stepDeadlines.ts lineOf (inside withLines), the one builder of every
counted deadline's line.

Callers of the builder (unchanged, all get the fix): stepDeadlines.ts stepDeadlinesWithLines (:134, the next-step card
StageAnswerPanel.tsx:1789 and page 1), caseDeadlines (:175), caseDeadlinesShown (:278: the case file page
app/cases/[id]/case-file/page.tsx:111, CaseFactsPanel.tsx:28, the Overview and Timeline lists), withDeadlineLines
(scResults.ts:264 the results page, ownClaimStep.ts:89 the own-claim card).

Not changed: the "If <day> is right, your deadline is ..." line (stepDeadlines.ts ifRightDeadline :369, caseIfRightDeadline
:411) states its day and deadline in its own sentence; its countedFrom with label "" draws only the later start under it,
as before. stepCountedFrom (:111) has no site caller.

Shown by: app/_components/CountedFrom.tsx (label "" draws only the later start; a label draws the Counted from line).

Stored: nothing (worked out each render).

## How searched

grep lineOf / withLines / withDeadlineLines( / stepDeadlinesWithLines( / caseDeadlinesShown( / countedFromOf( /
caseCountedFromOf( over src and app; the words "Counted from" over src and app (flowCopy.ts COUNTED_FROM only); reg6's
screen text r6/084-M-1-case.txt and 085-M-1-deadline.txt (Lane B's scratchpad).

## Owner

src/lib/case-system/caseFile/stepDeadlines.ts lineOf.
