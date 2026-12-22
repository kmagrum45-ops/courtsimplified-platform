# Places: "Add …" names only what is missing (owner's fix list of 22 Dec 2026, item 10)

## The fact

Site owner, 22 Dec 2026, item 10: ""Add a phone number or email" never shows when both are held; show "Add …" only for
what's missing." Seen on T5's run 50957001914, page 1, Parties step: the other side's phone and email were on screen as
story lines ("Phone number: … (from your story, not yet confirmed)") and under them the link "Add a phone number or email
(if you have them)". The link's group counted only details saved as the person's ("known"), never a value the story
already gives (an offer on page 1, confirmed on page 2), and its words named the whole group whatever was held.

A rule for every court and both sides: the Parties step is the one place a party's optional details are added (Small
Claims page 1, the Civil and Family parties step, the case page's Parties tab all draw PartiesStep.tsx).

## Every place

Where the link is drawn (1): `app/_components/PartiesStep.tsx:437-440` (`parties-links`, one button per optional group,
`PARTY_MORE_LINKS[group](...)`). **The one place.** Fixed: a group's link shows only while a detail of it is neither held
nor given by the story (`parties/partyMore.ts missingForLink`), and names only those details.

Where its words are kept (1): `src/lib/case-system/copy/flowCopy.ts:272` `PARTY_MORE_LINKS`. **Now built from the missing
details**: "Add an email (if you have it)", "Add a phone number or email (if you have them)"; the three wordings already
approved come out word for word when the same details are missing.

Where "held" is worked out (1): `src/lib/case-system/parties/parties.ts:186 detailStatus` (known / settled / ask), the one
owner, read by the new helper; "given by the story" is the party's offers (`PartiesStep.tsx:254 offersFor`, from
`storyPartyOffersOf`, the one owner of the story's party details).

Other "Add …" links for a party's or person's detail: none (searched below). The witnesses' and experts' "Add a witness" /
"Add an expert" buttons add a person, not a detail, and are not this.

Given to the AI: none.

## Owner

`src/lib/case-system/parties/partyMore.ts missingForLink` (new, pure) with `PARTY_MORE_LINKS` for the words. Guard:
`npm run test:ui-faults` (its check (i), updated) and `npm run test:add-only-missing` (new): both held, both from the story,
or one of each: no link; one missing: the link names it alone; the screen draws the link only through missingForLink.

## How searched

`grep -rn "phone number or email" app src`; `grep -rn "PARTY_MORE_LINKS"` (its one screen and its one suite);
`grep -rnE "\"Add (a|an|your|their|the)? ?(phone|email|second|address|postal|street|representative)|Add phone|Add email|Add contact" app src`
(no other link); the link's testid `parties-optional-open`.
