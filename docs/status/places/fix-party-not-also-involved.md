# Places list: fix/party-not-also-involved

## The fact

Whether a person the story names is a party (the person or the other side) or someone else (a witness, an expert, a contact
person, "also involved"). Lane B's regression of 30 Dec 2026 (production 53f99672c, T4, reg2b 028, 029, 032): page 1 listed
"Also involved Name: Daniel Kovac (from your story, not yet confirmed)", and the case page had "WITNESSES AND OTHERS Also
involved Daniel Kovac". The defendant is "TEST Daniel Kovac", and the story also writes "a written quote with Daniel Kovac".
Intermittent: reg1 on the same commit did not have it, because it depends on whether the reading gives the bare name. Every
court, both sides: any story that names a party in a shorter form.

Cause: `checkedPeople` dropped a person only when the name matched a party's name exactly ("Daniel Kovac" is not "TEST
Daniel Kovac"). The same function already matches a person's details by the name's last two words (`coreOf`, item 6a of
22 Dec 2026: "TEST Natalie Gagnon" by "Natalie Gagnon").

## Every place

Stored: the reading's people, checked, in the flow's story reading (`readPeople`), from
`src/lib/case-system/flow/storyStated.ts:277`. Unchanged.

Worked out: `src/lib/case-system/caseFile/readingStated.ts:1009` checkedPeople, the one owner: a person whose name is a
party's, in full or by its last two words (coreOf, line 989), is never kept as a person. Changed: the coreOf comparison is
added.

Shown (each reads the checked people, unchanged): page 1's people list, page 2's "Witnesses and others", the case page's
and the Case file's "WITNESSES AND OTHERS" (all read readPeople through the case file's people).

Count: 1 owner changed, 1 caller, every shown place downstream.

## How searched

- `grep -rn "checkedPeople(" src app`: one caller (storyStated.ts:277), the parties' names given to it (line 276).
- `grep -rln "\"involved\"" src`: readingStated.ts (the role), parties.ts (the role list), flowCopy.ts (the label),
  storyStated.ts, understandCase.ts (the reading's instructions; unchanged).
- The words on screen, "Also involved": flowCopy.ts:332 only.

## Owner

`checkedPeople` in `src/lib/case-system/caseFile/readingStated.ts`.
