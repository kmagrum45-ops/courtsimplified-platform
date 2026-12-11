# Filled-form samples

Each official form the site fills, filled by the real filler (`filledFormPdf`, the same as the download) from a test
story, as the person would have it after confirming it on "Your case, together". Built by
`node --import tsx scripts/forms/buildFormSamples.ts [form ...]`. Each sample has its PDF, one PNG per page, and a
`.summary.txt` listing every box: filled (with its value) or blank (grouped by the reason shown beside it).

The test stories are the acceptance stories in `docs/acceptance/small-claims-journeys.md`: T1 Hamilton used car (the
person suing), T2 London patio (the person sued, settlement conference set), B1 baseball (the person suing). A sample
holds only what the story and its answer key give. A fact the story does not state (an address, the claim number, the
court office named on the claim) is left out, so its box shows what a real person would still have to add. The names
are the stories' TEST names.

"Filled" counts a tick box the record leaves unticked (for example "listed on attached Form 1A" with one party a side)
as filled, because the site decides it.

| Form | Story | PDF and pictures | Boxes | Explanation (library text, and draft) | Looks wrong? |
|---|---|---|---|---|---|
| 13A List of Proposed Witnesses | T2 (reaches it: defendant:awaiting-settlement-conference lists 13A) | [13A-T2.pdf](13A-T2.pdf), [p1](13A-T2-p1.png), [p2](13A-T2-p2.png) | 40: **filled 3**, the plaintiffs, the defendants, "My name is". **Blank 37:** claim number (2) and court office (3), not held; the 28 witness and other-person boxes, "Fill in by hand", needing `witnesses[]` and `personsWithKnowledge[]`; date (2), on the day; signature (1), by hand; the foot's name and address (1), **missing**: T2 gives no street address for the person | Current: "A list of the witnesses a party plans to call and other people who know about the matters in dispute. Each party serves and files it at least 14 days before the date of the settlement conference." Draft (`wording-needed.md` s. 12) adds the clerk's blank copy and "on every other party … with the court" | Before the fix in this PR, the foot printed "TEST Dana Ruiz, London ON", a city as the whole address; now the box waits for a street address (`verifyFormMapsMore.ts` check 13) |
| 15A Notice of Motion and Supporting Affidavit | T1, closest: no story reaches a motion; T1's later steps (service failed, noted in default, assessment of damages) list 15A | [15A-T1.pdf](15A-T1.pdf), [p1](15A-T1-p1.png) to [p6](15A-T1-p6.png) | 108: **filled 11**, Plaintiff No. 1 (TEST Alex Moreau, Hamilton ON) and Defendant No. 1 (TEST Jordan Pell, 88 Barton Street East, Hamilton ON), both Form 1A ticks unticked. **Blank 97:** claim number (5) and court office (3), not held; the person's street and postal code, and Jordan Pell's postal code, **missing** (T1 gives none); phone, email, representatives, "also known as" and second names, not given; the hearing date and time (3), the attending method (6), which part and who makes it (2), the order asked for (16), "Fill in by hand"; the deponent (4) and the affidavit (2), "Fill in by hand" (sworn: never from the story); "documents attached" (1), pages-attached tick (1); swearing places and dates (21), on the day; signatures (6), by hand | Current: "The form used to bring a motion, combining the notice of motion and a supporting affidavit (sworn statement). A plaintiff may also use it to ask for a motion in writing for an assessment of damages." Draft (`wording-needed.md` s. 12) adds the hearing date from the clerk, who is served, 7 days to serve and 3 days to file (r. 15.01 (2), (3)), and service after judgment (r. 15.01 (6)) | Page 6 is the court's own instructions page ("DO NOT FILE THIS PAGE"), part of the official PDF as published. The plaintiff's province box draws larger than the others: the PDF fixes it at 12pt |
| 15B Affidavit | T2, closest: no story reaches a motion; T2, the person sued, would answer the other side's motion with 15B (both:responding-to-a-motion) | [15B-T2.pdf](15B-T2.pdf), [p1](15B-T2-p1.png), [p2](15B-T2-p2.png), [p3](15B-T2-p3.png) | 42: **filled 2**, the plaintiffs (TEST Grace Whitfield) and the defendants (TEST Dana Ruiz). **Blank 40:** claim number (3) and court office (3), not held; who swears (4), why it is filed (1) and the facts (2), "Fill in by hand" (sworn: never from the story); swearing places and dates (21), on the day; signatures (6), by hand | Current, checked against r. 1.06 (5) and r. 15.01 (4), no change proposed: "A general affidavit form for use where the rules permit or require an affidavit and no other form is specified. A responding affidavit on a motion is served on every party who filed a claim or defence and filed, with proof of service, at least two days before the hearing date." | The court's own file holds one space in "Name of Small Claims Court"; with no court office held the site leaves it as published |

## Still to make

- The nine forms already mapped before 10 Dec 2026 (Small Claims 7A, 8A, 1A, 9A, 10A; Family 8, 10, 13, 13.1): one
  sample each, in their own PR.
- Every form mapped next (9B, 11A, 11B, 18A, then the rest of group (a) in report 1 on `status/lane-b`).
