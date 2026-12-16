# Places: a party's business name or other name (round of 15 Dec 2026, B5)

## The fact

Another name a party uses (a business name such as "Ruiz Landscaping", or any other name), for every party on the Parties
step: the parties record's detail `alsoKnownAs`.

What the owner saw (Chrome test, 15 Dec 2026): "Ruiz Landscaping" has nowhere to go; Form 10A says to add "Also known as"
in The parties but there is no such box. Owner's order (B5): add "Business name or other name you use (if any)" to each
party on the Parties step, filling the forms' "Also known as" boxes.

## Where it is stored

- The parties record, each party's `details.alsoKnownAs` (src/lib/case-system/parties/parties.ts:25, the details list;
  saved in the case's `caseFile.parties`). Already held and saved: nothing asked it.
- Its kind for the name rules: src/lib/case-system/caseFile/factTypes.ts:237 (`alsoKnownAs: "name"`).
- Names kept from the AI: src/lib/security/requestNames.ts:136 already labels `details.alsoKnownAs` (a name never sent).

## Where it is worked out

- src/lib/case-system/forms/partyBoxes.ts:58: each mapped "Also known as" box reads `detail(party, "alsoKnownAs")`,
  optional, missing "other names … is known by", add it in The parties.
- src/lib/case-system/forms/maps/enforcementBoxes.ts:66: the debtor's "also known as" on the enforcement forms.

## Every place

Asked (1):
1. app/_components/PartiesStep.tsx:298-309, each party's entry: the name boxes, address, then the optional details. No
   box for `alsoKnownAs`. FIXED: after the name, one box for every party, labelled from the one copy
   (src/lib/case-system/copy/flowCopy.ts `ALSO_KNOWN_AS_LABEL`): the person's own entry "Business name or other name you
   use (if any)" (the owner's words), another party's "Business name or other name they use (if any)" (draft, same words
   from the other side's point of view). Optional: no "I'm not sure", never counted as missing.

Filled from it (the forms' "Also known as" boxes; 10 map files, 18 boxes): src/lib/case-system/forms/maps/form9A.ts:110,117;
form10A.ts:106,161; form11B.ts:55,61; form11_2A.ts:58,64; form15A.ts:52,58; form1A.ts:40; form20C.ts:49,54;
form20D.ts:43,48; form20E.ts:48,53; enforcementBoxes.ts:66 (and 11B/20R through `aka`). Unchanged: they already read it.

Shown once held (1): app/_components/PartiesStep.tsx:204-205, the held line "<label>: <value>" with Change.

Not fixed, with reason: src/lib/case-system/forms/maps/form7A.ts:68-70, "Any other names the plaintiff is known by": the
official Form 7A gives the plaintiff's and the defendant's "Also known as" boxes one field name, so a value would print in
both; it stays blank with that reason ("Write other names by hand").

The own claim's someone else (app/builder/_flow/OwnClaimPartyBoxes.tsx) is round item B6 (its phone and email), not here.

## Owner

The parties record's `alsoKnownAs` (parties.ts), asked once on the Parties step, label from flowCopy.ts.

## Checks

- An existing Parties suite extended (test:parties-step or the parties suite that reads PartiesStep.tsx): each party's
  entry draws the box with its label; typed and left, it is saved as `alsoKnownAs`; Form 9A's defendant "Also known as"
  box then holds it. Sabotage: the box not drawn.
- Live (evidence run, T2): on the Parties step she types "TEST Ruiz Landscaping" as her business name; Form 9A's
  defendant "Also known as" box shows it.

## How searched

- grep `alsoKnownAs`, `aka:` in app/ and src/ (every place the detail lives and every form box that reads it).
- grep the words `Also known as`, `known by`, `other name` in app/ and src/ (the forms' text and the step's).
- Read PartiesStep.tsx's entry (which details are drawn: name, address, `OPTIONAL`).
