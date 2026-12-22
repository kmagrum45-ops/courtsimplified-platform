# Places: the people the story names, read right (owner's fix list of 22 Dec 2026, items 6a and 6b)

## The fact

Site owner, 22 Dec 2026, item 6 (a): "a named person's address and phone attach to that person". Seen on T5's run
50957001914 (task A item 6): "the story's last sentence gives Natalie Gagnon's address and phone; neither is read." The
story: "My friend TEST Natalie Gagnon was in the car with me and saw it happen." ... "Natalie Gagnon's address is 212 TEST
Bank Street, Ottawa, Ontario K2P 1X1, and her phone is 613-555-0171."

The fact: the details (street, city, province, postal code, phone, email, organisation, title) of a person the story
names who is not a party (a witness, an expert, a contact person). A rule for every story and court.

## Every place

Stored (1): the case record's `people` (`CasePerson`, `parties/parties.ts`), saved from the confirmation on page 2.

Worked out (1): `src/lib/case-system/caseFile/readingStated.ts:808 checkedPeople`, the one check of the reading's people
(called once, `flow/storyStated.ts:227`). It kept a detail only when that person's single quote writes it, so details in
another sentence that names the person were dropped. **Now a detail is also kept from a story sentence that writes this
person's name and no other person's or party's name, by the same checks (postal code and email exactly, phone by its
digits, street, city and province word for word).**

Asked of the AI (1): `src/lib/case-system/understanding/understandCase.ts` the `people` instruction. **Now says a detail
may come from another sentence that names the person.**

Shown: page 2's "Witnesses and others" and the case page's people list read the record's `people` (unchanged).

## Item 6b: a business that provided a service is "also involved", not a witness

Site owner, item 6 (b): "businesses that provided a service are "others involved", not witnesses". T5 (task A item 7):
"TEST Capital Towing (the company that towed the car) is listed as a witness."
The item also says: "a witness is a person the story says saw or heard something; an expert is a person who examined
and reported".

- The roles: `src/lib/case-system/parties/parties.ts:59 PERSON_ROLES` (stored in the record's `people`). **Adds
  `involved`.**
- Asked of the AI: `understandCase.ts` the `people` schema and instruction. **Adds the role and says a business or person
  that only provided a service (towed, rented, stored, sold or repaired) and did not see or hear what the case is about is
  "involved", never a witness.**
- Checked: `readingStated.ts checkedPeople`. **A "witness" whose quote and "did" say no seeing or hearing is held as
  `involved`. An "expert" whose quote and "did" say no examining or reporting (examined, inspected, diagnosis, report,
  estimate, quote, found) is held as `involved` too.** The instruction's expert is now "examined something and reported
  on it" (it said "inspected, estimated, repaired or reported": a shop that only repaired was an expert).
- Words (one place, `copy/flowCopy.ts CASE_PEOPLE`): role "Also involved", its hint, "Add someone else involved"
  (listed in needs-review-wording.md for the owner).
- Shown: page 2's "Witnesses and others" and the Parties step's people (`app/_components/CasePeople.tsx`, boxes: name,
  organisation, address, phone, email). Never on Form 13A or the drafts' witness list, nor counted by the case check's
  "a witness is not added" (each reads only witnesses and experts, `peopleOf`: `form13A.ts:58`, `recordDrafts.ts:220`,
  `caseCheck.ts:131`).

## Owner

`checkedPeople` (readingStated.ts). Check: `test:reading-stated` check 29 (extended: T5's details sentence, the tow
company, the friend who saw it; old code fails both T5 checks).

## How searched

`git grep -n "checkedPeople("` (1 caller), `git grep -n "people:" src/lib/case-system/understanding/understandCase.ts`,
and T5's screens (run 50957001914) for "Gagnon": her entry with no address or phone.
