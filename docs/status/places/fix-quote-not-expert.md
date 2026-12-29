# Places list: fix/quote-not-expert

## The fact

The role of a person or business the story names: who counts as an "Expert". The owner's live Chrome test of 29 Dec 2026,
item 8: "A business that wrote a quote (TEST Glebe Furniture Repair) is not an 'Expert'; it's the source of a document (or a
witness only if the person says so)." An expert examined, inspected, diagnosed, assessed or appraised something and reported
on it. Writing a quote or an estimate alone does not make one: that business is held as "Also involved", and its quote is a
document.

## Every place

Worked out:

- src/lib/case-system/caseFile/readingStated.ts:1032 `examinedOrReported`, the code gate on the reading's people (the ONE
  OWNER of the held role). `estimat\w*` and `quot(?:e|ed|es)` are removed; examined, inspected, diagnosed, assessed,
  appraised, evaluated, tested, reported, opinion and found stay.
- src/lib/case-system/understanding/understandCase.ts:278, the reading's instructions to the AI. "or a quote to fix it" is
  removed, and one sentence is added: a business that only wrote a quote or estimate is listed as involved, not as an expert.

Shown:

- src/lib/case-system/copy/flowCopy.ts:299 `CASE_PEOPLE.roleHint.expert`, shown under each expert's role on page 2 and the case
  pages (app/_components/CasePeople.tsx:114). It said "such as a contractor who wrote an estimate", the owner's exact
  complaint. Now: "Someone who examined or inspected something and reported on it, such as a technician who wrote a
  diagnosis."
- src/lib/case-system/parties/parties.ts:80, a comment saying "inspected, estimated or reported": corrected.

Readers of the role, unchanged (each reads the held role): caseCheck.ts:192, recordDrafts.ts:268, form13A.ts:58,
evidenceCovers.ts:80 (witness or expert). An "involved" business is not a witness on Form 13A or in the drafts, which is what
the owner asked for.

Checks:

- scripts/verification/verifyReadingStated.ts check 29: TEST Glebe Furniture Repair "quoted $420 to fix the dresser" is held
  "involved". T3's inspector (inspected) and T5's technician (written diagnosis) stay experts.

## How searched

- `grep -rn "\"expert\"" src`: the schema, the gate, and 4 readers of the role (listed).
- `grep -rn "roleHint" app src`: 1 screen (CasePeople.tsx:114).
- `grep -rn "wrote an estimate\|estimated or reported" app src scripts tests`: flowCopy.ts:299 and parties.ts:80.
- `grep -n -i expert understandCase.ts`: the prompt line 278 and the schema line 241.

## Owner

readingStated.ts `checkedPeople` (examinedOrReported) holds the role. The prompt and the hint say the same rule.
