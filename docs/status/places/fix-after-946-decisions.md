# Places list: the owner's decisions on #946 (25 Dec 2026), items 1 to 3 (branch fix/after-946-decisions)

## The fact

1. **One filled button.** While a drafted reason waits to be chosen, "Use these reasons" is the one filled button. "Go to your next step" is outlined until the person chooses, then it is filled again. The one-filled-button check stays.
2. **The drafted reasons are made once per confirmed record.**
   - What the draft is made from is keyed: the form, the person's reasons, the amount and the confirmed events.
   - The draft is saved with the case under that key, and reused while the key is the same.
   - Opening Form 7A or 9A makes no AI call while a saved draft matches the record.
3. **Moving a link moves its files.** Moving a piece of evidence to another checklist item moves the files already uploaded for it: they are taken off the old item and added to the new one (or only taken off, for "None of these").

Small Claims only. The drafted reasons cover Form 7A for the person suing and Form 9A for the person sued; the evidence list covers both sides.

## Every place

**Item 1**
- [app/cases/[id]/page.tsx:236](app/cases/[id]/page.tsx#L236): "Go to your next step", filled or outlined by whether a draft waits.
- [app/_components/FillFromCase.tsx](app/_components/FillFromCase.tsx):
  - `DraftWaitingContext`, the one holder of "a draft waits";
  - `FilledFormFromCase`, which sets it from ReasonsDraft's `onOffered` and clears it when the form closes.
- [app/cases/[id]/layout.tsx:396](app/cases/[id]/layout.tsx#L396): provides the context beside FillFromCaseContext.
- [app/forms/FormsWorkspace.tsx:1405](app/forms/FormsWorkspace.tsx#L1405): no provider. The forms page has no "Go to your next step", so the setter is a no-op there.
- [app/_components/ReasonsDraft.tsx](app/_components/ReasonsDraft.tsx): `onOffered`, unchanged. "Use these reasons" stays filled.
- [scripts/verification/verifyUiFaults.ts](scripts/verification/verifyUiFaults.ts) (j): the one-filled-button check, kept. It now asserts that the link is outlined while a draft waits.

**Item 2**
- [src/lib/case-system/forms/reasonsDraft.ts](src/lib/case-system/forms/reasonsDraft.ts):
  - `ReasonsDraft.inputKey`;
  - `draftInputKeyOf`, the one key;
  - `offeredDraftFor`, the one matcher;
  - `flowWithOfferedDraft`, the one writer of `flow.reasonsDraftOffered`.
- [src/lib/case-system/caseFile/caseFile.ts:185](src/lib/case-system/caseFile/caseFile.ts#L185): `reasonsDraftOffered`, read once from the flow section.
- [src/lib/case-system/caseFile/fieldFacts.ts:112](src/lib/case-system/caseFile/fieldFacts.ts#L112): its registration.
- [src/lib/case-system/forms/reasonsDraftCase.ts](src/lib/case-system/forms/reasonsDraftCase.ts): the route's one reader of the saved case; it passes the offered draft.
- [app/api/case/reasons-draft/route.ts](app/api/case/reasons-draft/route.ts):
  - a matching saved draft is returned with no AI call;
  - a new draft carries its key.
- [app/api/cases/facts/route.ts:88](app/api/cases/facts/route.ts#L88): `reasonsDraftOffered`, refused unless well formed and keyed.
- [src/lib/case-system/caseFile/factSave.ts](src/lib/case-system/caseFile/factSave.ts): saves it through `flowWithOfferedDraft`.
- [app/_components/ReasonsDraft.tsx](app/_components/ReasonsDraft.tsx): saves a newly made draft with the case; a reused one is not saved again.

**Item 3**
- [src/lib/case-system/evidence/evidenceItemLinks.ts](src/lib/case-system/evidence/evidenceItemLinks.ts):
  - `EvidenceItemChange.from`;
  - `readEvidenceItemChanges`;
  - `elementLinksOf`, which replaces `uploadLinksOf`: an upload's link and a move's links, from the files the item holds.
- [src/lib/case-system/caseFile/factSave.ts:74](src/lib/case-system/caseFile/factSave.ts#L74): the one caller.
- [app/cases/_components/EvidenceItems.tsx](app/cases/_components/EvidenceItems.tsx): `move` sends where the link was and where it goes.

## Owner

| Item | One owner |
|---|---|
| 1 | `DraftWaitingContext`, set only by FilledFormFromCase from ReasonsDraft |
| 2 | `draftInputKeyOf` and `offeredDraftFor` (reasonsDraft.ts); written only by `flowWithOfferedDraft` through POST /api/cases/facts |
| 3 | `elementLinksOf` (evidenceItemLinks.ts) into `flowWithDocumentLinks`, the element map's one writer |

## How searched

- **Names**, with grep in `app/`, `src/` and `scripts/`:
  - go-to-next-step, GO_TO_NEXT_STEP, onOffered, FillFromCaseContext.Provider;
  - reasons-draft, reasonsDraft, readReasonsDraft, heldReasonsDraft, draftReasons(, reasonsKeyOf;
  - uploadLinksOf, flowWithEvidenceItems, evidenceItems, saveChange(, flowWithDocumentLinks.
- **Screen words:** "Go to your next step", "Use these reasons", "Shows:", "None of these".
- **Count:** 18 places. Each hit is listed above, or it is a test or doc that only reads the words.
