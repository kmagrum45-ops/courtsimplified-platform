# Places list: fix/other-party-address-own-line (site owner, 15 Dec 2026, T1's "DIFFERENT" other-party cell)

## The fact

The other party: their name, and their address. Two facts, one line each (owner, 15 Dec 2026): "Page 2: the other party's
address question moves to its own line under the name ("Their address: 88 Barton Street East, Hamilton — Is this
right?"), the same on page 2 and the case page; one fact per line. The cross-page check reads the name from its own marked
element (a data attribute), not the whole line."

Phone run 49490940117 on main 47c0cf4d (and desktop runs on f3ef7708 and a19c928e before it): T1's page 2 other-party cell
DIFFERENT. Page 2's name line (`data-testid="flow-review-line" data-fact="otherParty"`) held "Jordan Pell" and the address
offer ("Is this right? 88 Barton Street East, Hamilton From your story ..."), and the agreement reader took the whole line
as the name. The case page showed "The other party" twice: once with the address offer (`data-state="address-suggested"`),
once as the record's own line ("Jordan Pell Change").

## Owner

- The name: `src/lib/case-system/caseFile/otherParty.ts` `otherPartyOf` (held), `otherPartySuggestionOf` (suggested).
  Unchanged.
- The address: held, `src/lib/case-system/forms/formContext.ts` `addressLine` of the one other party; suggested,
  `src/lib/case-system/parties/otherPartySuggestion.ts` `otherPartyAddressSuggestionOf`. Unchanged.
- The address line's layout: one component, `OtherPartyAddressLine` in `app/_components/OtherPartySuggestion.tsx`
  (new), drawn by page 2 and the case page. Its label `OTHER_PARTY_ADDRESS_LABEL` ("Their address") beside
  `OTHER_PARTY_LABEL` in `otherParty.ts`.

## Every place

The address, shown (2 pages):
- page 2: `app/builder/_flow/CaseTogether.tsx:185-186`, inside the name line (held `data-party-detail="address"`, and the
  suggestion). Moves to its own line under the name.
- the case page: `app/cases/_components/CaseFilePanel.tsx:124-129`, the `address-suggested` line, which repeated the name.
  Goes; the address line is drawn under the record's own other-party line. The case page never showed a HELD address;
  the shared line shows it, as page 2 does ("the same on page 2 and the case page").
- The Forms page draws the same CaseFilePanel (same line).

The name, shown, each gets the marker `data-party-name` beside `data-fact="otherParty"` on the element holding the name
only (6 places):
- page 2, held: `CaseTogether.tsx:184` (`other.words`).
- page 2 and the case page, suggested: `OtherPartySuggestion.tsx:115` (`whatAttrs`).
- the case page and Forms page, held: `CaseFilePanel.tsx` the record's line value (`shownValue` of `otherParty`).
- the case page, held name when the record's line is not listed: the fallback line (was the `address-suggested` line).
- the Case file page: `app/cases/[id]/case-file/page.tsx:222` ("You: ... · The other party: ...", one element).
- the overview snapshot (Civil and Family case page, the builder): `app/builder/_components/IntelligenceOverviewPanel.tsx:426`
  ("Parties recorded", your name and theirs in one element).
Not marked, and why: page 2's and the case page's "described" line (no name, who they are); page 1's held line
(`IntakeReviewPanel.tsx:382`, `intake-entry-held`, never read by the check: NOT_A_VALUE_TESTIDS).

The reader: `tests/browser/acceptance/agreement.ts` `extractFacts` (a page with a marked name element reads the name from
it only, never from the whole line); the capture `tests/browser/acceptance/small-claims-journeys.spec.ts:210` (records the
marker); the type `tests/browser/acceptance/rules.ts:337`.

Order changed for the address only: `app/_components/UseSuggestion.tsx` gains `askAfter` (the value, then " — Is this
right?"); every other suggestion keeps the question above the value.

Checks:
- `scripts/verification/verifyAgreementTable.ts`: a line holding the name and the address, with the name marked, reads
  the name only (SAME against a page showing the name alone); without the marker it reads the whole line.
- `scripts/verification/verifyOtherPartyAddressShown.ts` 6: both pages draw `OtherPartyAddressLine`; no page draws the
  address offer inside the name line; the case page's `address-suggested` line is gone.
- `scripts/verification/verifyOtherPartyOneOwner.ts` 6: the suggested name carries the marker, and every page that shows a held name marks it (sabotage: the marker taken off the overview snapshot, red).
- `tests/browser/acceptance/small-claims-journeys.spec.ts`, a PASS/FAIL row on page 2 and the case page, "(one fact per line) the other party's address on its own line": no element marked as the other party holds their address, and an address shown is on its own line.
- Sabotage: the reader's marker line taken out, `verifyAgreementTable` red; the case page drawing the address without its line, `verifyOtherPartyAddressShown` 6 red.
- `test:case-file-guard` first read the held address's Change test id `flow-review-change-otherPartyAddress` as a copy of the old `otherPartyAddress` field (pattern op.otherPartyAddress); renamed `flow-review-change-their-address`.

Count: address 2 pages (+ Forms page through the same panel), 1 new line component; name 6 places marked; 1 reader.

## How searched

- `grep -rn "OtherPartySuggestion\b\|useOtherPartyAddressSuggestion\|data-party-detail\|OTHER_PARTY_SUGGESTED_ASK\|otherPartyAddressSuggestionOf" app src tests scripts`:
  CaseTogether.tsx:26,141,144,184-186; CaseFilePanel.tsx:31,76,78,122,128; askCopy.ts:77; the two suites.
- `grep -rn "otherPartyOf(" app`: builder/page.tsx:1624 and drafts/page.tsx:254,383 (draft text, not a shown line);
  IntelligenceOverviewPanel.tsx:178; case-file/page.tsx:103; CaseFilePanel.tsx:47,76,80,128; IntakeReviewPanel.tsx:346.
- `grep -rn "otherParty" app --include=*.tsx | grep data-fact`: CaseTogether.tsx:182, IntelligenceOverviewPanel.tsx:426,
  case-file/page.tsx:222, OtherPartySuggestion.tsx:115.
- The words on screen: "Is this right?" and "88 Barton Street East" in run 49490940117's screens-T1.json, by page: page 2
  and the case page (and the Forms page, the same panel).
- `grep -rn "data-offer-ask\|other-party-address" tests scripts`: no check reads the ask's order.
