# Places: with two or more on the other side, each one's business name, phone and email by name, and each address once

## The fact

The other side's details when the case holds two or more other parties (the owner's batch of 28 Dec 2026, items 4, 5 and
6; live L-1: TEST Mike Doyle, a person using the business name TEST Brightline Renovations, and TEST Brightline Renovations,
"I don't know" if incorporated):

- item 4: page 2 showed neither one's phone (613-555-0193);
- item 5: the case page showed each address twice, under "Their address" (each by name) and again under "Address of TEST
  Mike Doyle" and "Address of TEST Brightline Renovations";
- item 6: Mike's business name (his row's alsoKnownAs, "TEST Brightline Renovations") was on no page.

One cause: `otherPartyContactLines` (the other side's business or other name, phone and email; read by page 2 and the case
page) returned nothing unless the case held exactly one other party; the case page then fell back to `morePartyLines`,
which gave each of them an address line (already on "Their address"), a phone and an email, and no other name.

Courts: every court the parties list serves (Small Claims, Civil, Family). Sides: both (the other side of either).

Also in this PR (page 2 labels, the owner's decisions of 28 Dec 2026): row 274's label "Charged more than the estimate"
(flowCopy.ts FLOW_ANSWER_LABELS), and rows 269, 270, 271 marked approved.

## Every place

Stored (1, not changed): `file.parties.list` (each party's `details`: alsoKnownAs, phone, email, street ...).

Worked out (3):
- `src/lib/case-system/caseFile/storyLines.ts:175` otherPartyContactLines (CHANGED, THE ONE OWNER of the other side's other
  name, phone and email): one other party, as before ("Business name or other name they use", "Their phone number",
  "Their email address"); two or more, each one's by name ("Business name or other name of {name}", "Phone number of
  {name}", "Email address of {name}"), facts `party:{id}:alsoKnownAs|phone|email` (grouped under "The other side" by
  reviewLines.ts caseFileGroupOf).
- `src/lib/case-system/caseFile/storyLines.ts:210` heldOtherAddresses (NEW, THE ONE OWNER of which addresses "Their address"
  shows: one party's alone, two or more each with its name).
- `src/lib/case-system/caseFile/storyLines.ts:233` morePartyLines (CHANGED): no longer lists the other parties (their address is
  on "Their address", the rest on the lines above); a further party on the person's own side and the people stay.

Labels (1, CHANGED): `src/lib/case-system/copy/flowCopy.ts:237` CASE_FILE_DETAIL_LABELS.partyOtherName (new words, row 276),
`flowCopy.ts:88` FLOW_ANSWER_LABELS estimate-exceeded (row 274, approved).

Shown (4), each reading the owners above, no copy of their own:
- Page 2, "The other side" (`app/builder/_flow/CaseTogether.tsx:363` contactLines, through `src/lib/case-system/flow/pageTwoParties.ts:9`).
- The case page's "What we have so far" and the Case file (`app/cases/_components/CaseFilePanel.tsx:110` heldExtraLines).
- "Their address", every other party's address by name (`app/_components/OtherPartySuggestion.tsx:156` OtherPartyAddressLine,
  CHANGED to read heldOtherAddresses: the one place an address is shown).
- Form 7A (`src/lib/case-system/forms/maps/form7A.ts:79`), not changed: the PDF's one shared "Also known as" box, so the
  defendant's other name is a note to write it by hand on the defendant's line.

## How searched

- `grep -rn "otherPartyContactLines|morePartyLines|heldExtraLines"` over `src` and `app`: pageTwoParties.ts,
  CaseFilePanel.tsx, storyLines.ts.
- The words on screen: `grep -rn "Their address|Address of|Phone number of"` (flowCopy.ts addressOfNamed/phoneOfNamed,
  otherParty.ts OTHER_PARTY_ADDRESS_LABEL, OtherPartySuggestion.tsx); "Business name or other name"
  (flowCopy.ts ALSO_KNOWN_AS_LABEL).
- The facts: `grep -rn "party:\${|otherParty:"` (storyLines.ts, reviewLines.ts caseFileGroupOf).
- The live L-1 screens of 28 Dec 2026 (TL-1-09 page 2, TL-1-10 the case page), read as text.

## Owner

`src/lib/case-system/caseFile/storyLines.ts` otherPartyContactLines.
