# fix/case-file-confirmed: places list (round of 15 Dec 2026, D1)

## The fact

What a line says about where its fact came from, once the person has confirmed it. The owner (15 Dec 2026, D1): "Read the
confirmed record: T2 showed "Amount: $12,000 (the story says: …; not confirmed yet)" after confirming; T1's "Amount paid"
kept "(the story says: …)" after "Yes, this is right". After confirmation no line says "story says" or "not confirmed"."

Live run 49920334445 (#829, after "Yes, this is right"):
- T2's Case file page: "Amount: $12,000 (the story says: …; not confirmed yet)". Page 2 and the case page show the same
  amount with no note: the Case file page alone notes a story-read slot with no pending mark as "offered".
- T1's case page, Forms page and page 2 after a reload: "Amount paid $9,800 (the story says: “…”)" (STORY_SAYS beside a
  confirmed figure, site owner's decision of 9 Dec 2026, which D1 replaces once the fact is confirmed).
- Page 2 after a reload: each saved story event "(the story says: “…”)".

The rule after this PR: a fact read from the story and not yet confirmed carries "(from your story, not yet confirmed …)"
(`storyPending`, everywhere, unchanged). A confirmed fact carries no note about the story.

## Every place

### Stored, 2 places
- The case file's slots: `storyPending` (caseFile.ts:97) marks a fact not yet confirmed; "Yes, this is right" clears the
  marks (CaseTogether.tsx confirmStory, unchanged). A story-read slot keeps `source.kind === "story"` after that.
- Extras' held answers with their source sentence (reviewLines.ts:66 `source`; unchanged).

### Worked out, 1 place
- src/lib/case-system/flow/storyNotes.ts storyNotesForPage: `pending` (not yet confirmed), `says` (STORY_SAYS),
  `offered` (STORY_OFFERED, the claim against the person that "Yes" does not confirm). Unchanged.

### Shown, 5 places
- app/cases/[id]/case-file/page.tsx:247 amount, :256 what you want: the "offered" note for a story-read slot with no
  pending mark is deleted. The pending note stays (same rule as page 2 and the case page).
- app/cases/_components/CaseFilePanel.tsx:203 the case page's (and Forms page's) extra lines: STORY_SAYS beside a
  confirmed figure deleted; the pending note stays.
- app/builder/_flow/CaseTogether.tsx:217 page 2's extra lines: STORY_SAYS deleted; :241 a saved story event: no note
  (an unsaved one keeps "from your story, not yet confirmed").
- app/builder/_flow/StoryEvents.tsx:155 the event rows draw only the not-yet-confirmed note (the `story-event-source` span for a
  saved event is deleted).
- app/_components/PartiesStep.tsx:293 page 1's Parties step, the kind of party read from the story: before confirmation,
  unchanged (not a confirmed line).
- Not changed: the claim against the person when only offered (`claims.against`, CaseTogether.tsx:234,
  CaseFilePanel.tsx:197, case-file/page.tsx:248): "Yes" does not confirm it by design (flowCopy.ts STORY_OFFERED). Not
  reached on T1 or T2. Listed for the owner.

### Checks
- scripts/verification/verifyReadingStated.ts: a new check, no screen puts STORY_SAYS beside a confirmed line, and the
  Case file page notes a slot only by its pending mark.

## Owner

src/lib/case-system/flow/storyNotes.ts (the notes) with the slot's `storyPending` mark (caseFile.ts) as the one test of
"not yet confirmed".

## How searched

- `grep -rn "notes\.says(\|\.says(\|STORY_SAYS" app src`: CaseTogether.tsx:217 and :241, CaseFilePanel.tsx:203,
  PartiesStep.tsx:293.
- `grep -rn "\.offered(" app src`: CaseTogether.tsx:234, case-file/page.tsx:247, :248, :256, CaseFilePanel.tsx:197.
- `grep -rn "source?.kind === \"story\" && !" app src`: case-file/page.tsx:247 and :256 only.
- The words on screen: "the story says", "not confirmed yet", "not yet confirmed" in the run's screens (above).
