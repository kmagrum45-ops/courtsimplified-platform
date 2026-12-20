# Places: a street, postal code, phone number or email in the person's own words reaches OpenAI only as a label (T4 round, item 1a)

## The fact

Site owner's live test of 20 Dec 2026 ("fence" story T4), item 1: "Names, addresses, phones and emails are hidden from the
AI as now; code puts the real values back."

Found 20 Dec 2026, before writing item 1, by running the label layer on T4's story as a saved case
(`savedCaseNameLabels` then `withNameLabels`): the names are hidden (Marcus, Kovac, Ravi, Laura Chen), but every phone
number (705-555-0134, 705-555-0187, 705-555-0162), both emails, both postal codes (L4N 2K9, L4M 3B5) and the street names
(Cedar Lane, Bayfield) are SENT AS TYPED. A street, postal code, phone or email is labelled only once it is held in the
parties record (after a Yes or typing); the story's own words are never searched for them. So item 1 ("as now") is not
how it is now: this part makes it so, before the reading reads them (item 1b).

Every court, both sides: every AI route labels through the same two assembly points.

## Every place

Stored (nothing new): the story, `sections.story.text` (and every other text a request or saved case carries,
`requestNames.ts allText`); the parties record, already labelled value by value (`requestNames.ts:125` partyNameLabels).

Worked out (the labels a request uses), 2 assembly points, each merging the same three lists:
- `src/lib/security/requestNames.ts:113` withRequestNames: `mergeNameLabels(saved, bodyNameLabels(body))`.
- `src/lib/security/intakeGuidanceGate.ts:72` withConfirmedGuidance: the same merge.
- The lists: `src/lib/security/requestNames.ts:94` savedCaseNameLabels (parties record, intake names, story names,
  people, fallback), `:71` bodyNameLabels (the request body's names), `:125` partyNameLabels (each held street, postal
  code, phone, email as a whole value: "[street address N]", "[postal code N]", "[phone number N]", "[email address N]").
- The patterns for a street, a postal code, a phone number and an email already exist once, in
  `src/lib/case-system/parties/parties.ts:223` STREET, `:226` ADDRESS_RE (its postal code), `:227` PHONE_RE, `:228`
  EMAIL_RE (the parties reader's). No second copy is written: they are exported as one function.
- Applied to what is sent and put back in what comes back: `src/lib/case-system/openaiClient.ts:208` labelled, `:212`
  namesBack (privacy/nameLabels.ts withNameLabels / withRealNames).

Sent to the AI (every model call): the 27 routes under `app/api` wrapped in withRequestNames or withConfirmedGuidance.

## The change

- `src/lib/case-system/parties/parties.ts`: `contactValuesIn(words)`: every street, postal code, phone number and email
  the words write, with its kind, from the patterns above (global copies of the same expressions).
- `src/lib/security/requestNames.ts`: `requestLabels(saved, body)`: the merge both assembly points do now, then each
  street, postal code, phone and email the person's words carry that no label already covers, labelled whole with the
  next free number of its kind, so a value from the story never shares a label with a held value (putting back stays
  exact). Both assembly points call it.
- `src/lib/case-system/caseFile/readingStated.ts:96` otherPartyStreet: the reading read the other side's street only because
  the street was sent as typed (T1's "88 Barton Street East"); it now sees "[street address 1]", so its instruction says to
  copy a label in square brackets, as `otherParty` already does for a name. The one AI client puts the street back before
  the check reads it.
- Check: `test:story-names-never-sent` (extended): T4's story, as a saved case and as a request body, sends none of its
  phones, emails, postal codes or street addresses; each comes back as written.

## Owner

`src/lib/security/requestNames.ts` requestLabels (the one assembly); the patterns, `src/lib/case-system/parties/parties.ts`
contactValuesIn.

## How searched

- Proven by running it: a probe script calling `savedCaseNameLabels` and `withNameLabels` on T4's story (output above).
- `grep -rn "withNameLabelsFor(\|savedCaseNameLabels(\|bodyNameLabels(\|partyNameLabels(" app src`: the two assembly points.
- `grep -rln "phone\|email\|postal" src/lib/case-system/privacy src/lib/security/requestNames.ts`: only the held values.
- `grep -n "const ADDRESS_RE\|const PHONE_RE\|const EMAIL_RE\|const STREET" src/lib/case-system/parties/parties.ts`.
- `grep -rln "withRequestNames\|withConfirmedGuidance" app/api`: 27 routes.
