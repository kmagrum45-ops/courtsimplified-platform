# Places list: fix/person-never-evidence

## The fact

Whether a piece of evidence the story names is a thing to upload or a person. Part of R11 ("no value twice") of Lane B's
regression of 30 Dec 2026 (production 53f99672c, reg1 page text). T5's page 2 listed TEST Natalie Gagnon under "Witnesses and
others" and again under "Evidence you have" ("Passenger witness TEST Natalie Gagnon, who saw the engine seize"). S3's listed
the arborist as an expert and again as evidence ("Arborist TEST Sam Patel of TEST Hamilton Tree Care, who inspected the
tree"). The owner: "People are never documents" (28 Dec 2026, item F); "Each fact once on 'Your case, together'" (27 Dec
2026, R11). Every court, both sides.

Cause: two rules for one fact. `uploadableEvidenceOf` (the upload buttons, the preparation bar, the affidavit outline)
already treated an item naming a witness or expert, with no paper, picture or recording word, as the person. Page 2's
evidence line (`withStoryStated`) used only `onlyAPerson` (every word of the item is the person's name, title or
organisation), so a piece that also says what the person did stayed "evidence".

## Every place

Stored: the case file's evidence (readStated.evidence, from `src/lib/case-system/flow/storyStated.ts:282-292`) and the
people (readPeople). Unchanged in shape.

Worked out:

- New `personNotAPaper(item, people)` in `src/lib/case-system/results/evidenceCovers.ts` (beside onlyAPerson, line 91): the
  one rule. An item that is only a person (onlyAPerson), or that names a witness or expert the case holds and no paper,
  picture or recording (the rule `uploadableEvidenceOf` held privately, line 78).
- `src/lib/case-system/results/evidenceCovers.ts:78` uploadableEvidenceOf: now calls personNotAPaper (same result as before).
- `src/lib/case-system/flow/storyStated.ts:282` the evidence page 2 holds: now drops a piece personNotAPaper calls a person.
  The role change (a contact or someone involved named only by name becomes a witness, line 283) still reads onlyAPerson.

Shown (each reads the case file's evidence or uploadableEvidenceOf, unchanged): page 2's "Evidence you have", the Overview and
the Case file's evidence line, Documents' list of the evidence you said you have (documents/page.tsx:37), the preparation bar
(caseCheckOfCase.ts:82), the affidavit outline (recordDrafts.ts:417).

Count: 1 new owner, 2 deciders now calling it (1 changed result), 5 places shown downstream.

## How searched

- `grep -rn "onlyAPerson" src app`: storyStated.ts:39, 282, 283; evidenceCovers.ts:80, 91.
- `grep -rn "uploadableEvidenceOf(" src app`: caseCheckOfCase.ts:82, recordDrafts.ts:417, documents/page.tsx:35, 37.
- The words on screen: "Evidence you have" (factLabels), the people's role labels (flowCopy.ts:332).
- Lane B's reg1 page text for T5 (step 6) and S3 (step 29), quoted above.

## Owner

`personNotAPaper` in `src/lib/case-system/results/evidenceCovers.ts`.
