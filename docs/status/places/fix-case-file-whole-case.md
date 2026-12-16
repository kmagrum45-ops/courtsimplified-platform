# fix/case-file-whole-case: places list (round of 15 Dec 2026, D2 part 1)

## The fact

The case's facts on the Case file tab, "the whole case on one page". The owner (15 Dec 2026, D2): "Add: court office,
claim number, both parties with addresses, fee(s), the own claim and whom it's against (Stoneline), the conference date and
time, the Communication log, and which document is linked to which item."

Today the Case file builds its own short list (the parties' names, the amount, the claim against the person, what the person
wants, its own "Where the case is"), while the case page and the Forms tab show every held fact from one component,
CaseFactsPanel ("What we have so far": side, court, step, papers, amount, other party and their address, kind of claim, dates,
the conference with its time, the own claim and whom it is against, the court office, the claim number, the person's own name
and details). This PR prints that same component on the Case file and deletes the page's own copies. Part 2 (fees) and part 3
(which document goes with which item) follow; the Communication log is in (#829, #831).

## Every place

### Stored, 1 place
- The case record (flowCaseFile.ts shownCaseFileOfMaster), read by every screen below (unchanged).

### Worked out, 3 places
- app/cases/_components/CaseFactsPanel.tsx:12 the one "What we have so far" for the open case (case page, Forms tab): gains
  `printed`, passed to CaseFilePanel, and no deadlines when printed (the Case file has its own deadlines section, from the
  same caseDeadlinesShown).
- app/cases/_components/CaseFilePanel.tsx:71 the lines: `printed` draws the same lines with no Change, Add or "See your next
  step" links, no suggestion buttons (a printed page shows what the case holds), and no heading of its own.
- app/_components/OtherPartySuggestion.tsx:139 OtherPartyAddressLine: `change` may be null (no Change link), for the printed page.

### Shown, 3 places
- app/cases/[id]/case-file/page.tsx:183 its own "Where the case is" (caseStageWords) deleted: the panel's line says it, from
  caseStageLine, as the case page does.
- app/cases/[id]/case-file/page.tsx:234 "What happened, in your words": its own parties, amount, claim against and "What you
  want" lines deleted; the story stays. A new section "What we have so far" prints CaseFactsPanel.
- app/cases/[id]/layout.tsx:278 the gate's CaseFilePanel and the case page / Forms tab (CaseFactsPanel): unchanged (printed
  is off).

### Checks
- scripts/verification/caseFileGuardAllowed.json: the Case file's two allowed stage copies (`position.confirmedStage`,
  `getStageLabel`) are gone, so their entries are deleted (test:case-file-guard: the list only shrinks).
- scripts/verification/screensReadRecordAllowed.json: the Case file's one raw read (an older intake's goal) is gone; entry deleted.
- test:amount-one-owner, test:other-party-one-owner, test:stale-copies, test:reading-stated (21), test:unsure-never-saved (1d),
  test:one-deadline-source, test:sc-results-every-kind: each listed the Case file as drawing its own amount, other party,
  goal or deadlines; each now asserts it prints CaseFactsPanel and draws none of its own.
- tests/browser/chrome-545-round.spec.ts B7: reads the printed panel's amount line.
- scripts/verification/verifyChrome545Round.ts B7 (the case file page reads the amount and the other party from the case
  file): now asserts the page prints CaseFactsPanel and builds no fact line of its own.
- tests/browser/acceptance/small-claims-journeys.spec.ts: the Case file's amount check reads the panel's amount lines; new
  (D2) check: every fact line the case page lists is on the Case file (its words, without the links).

## Owner

app/cases/_components/CaseFactsPanel.tsx (with CaseFilePanel.tsx for the lines).

## How searched

- `grep -rn "<CaseFilePanel\|<CaseFactsPanel" app`: layout.tsx:278 (the gate), CaseFactsPanel.tsx:20; CaseFactsPanel is read by
  the case page and the Forms tab.
- `grep -n "data-testid=\"case-file-" app/cases/[id]/case-file/page.tsx`: the page's own fact lines (parties, amount,
  amount-against, story, wants).
- The words: "What we have so far", "Where the case is", "What you want" in app and src.
