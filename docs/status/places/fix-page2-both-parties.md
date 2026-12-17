# Places list: fix/page2-both-parties

## The fact

The person's own name and address, beside the other party's, on page 2, "Your case, together" (owner's round of 15 Dec 2026, E5: "shows both parties' names and addresses (the person's own were missing in T1)").

Today page 2 draws the other party's name and address only (`CaseTogether.tsx:183-198`). The case page and the Case file draw the person's own name and details from `heldExtraLines` (`storyLines.ts:135-142`). Live run 49977430026 (phone, #838): "Your city or town: Hamilton" (T1) and "London" (T2) show on the case page and the Case file, and on no line of page 2.

This applies in Small Claims (page 2 is the Small Claims flow), to both sides: the person suing and the person sued.

## Every place

### Stored (1)

- The parties record's own party (`file.parties.list`, `party.you`): the name (`partyName`) and details (street, city, province, postal code, phone, email), saved by the Parties step on page 1.

### Worked out (2)

- `src/lib/case-system/caseFile/storyLines.ts:135-142`, inside `heldExtraLines`: the "Your name" line and the "Your street address", "Your city or town" and other detail lines. This moves into one exported function, `ownPartyLines`, which `heldExtraLines` calls.
- `src/lib/case-system/flow/reviewLines.ts:52` `reviewLines`: page 2's lines. Its header says the other side's name is the Parties step's and "not listed again". It holds no own-party lines and is not changed: page 2 draws the parties beside it, as it does the other party.

### Shown (3)

- Page 2 "Your case, together": `app/builder/_flow/CaseTogether.tsx:183` (the parties block). It gains the person's own lines from `ownPartyLines`, above the other party, with Change to page 1's Parties step. "Your name" shows "Not known yet" when no name is held, so the page always names both parties.
- The case page's "What we have so far": `app/cases/_components/CaseFilePanel.tsx:97`, through `heldExtraLines`, unchanged.
- The Case file page: through `CaseFilePanel`, unchanged.

Count: 1 stored, 2 worked out, 3 shown (6).

## Owner

`ownPartyLines` (storyLines.ts), taken out of `heldExtraLines`, so page 2 and the case page read the person's own lines from one function.

## How searched

- `grep -rn "OWN_DETAIL_LABELS\|OWN_NAME_LABEL\|you:name"` across src and app: only storyLines.ts builds them (`flowCopy.ts:122-123` holds the words).
- `grep -rn "heldExtraLines("`: CaseFilePanel.tsx:97 only.
- The words on screen: "Your city or town" and "Your name" were searched in the live run's screen text (49977430026, T1 and T2): case page, Forms page and Case file page only, never page 2.
