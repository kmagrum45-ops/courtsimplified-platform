# Places list: each uploaded document shows its type (confirmed, or suggested and marked so); a photo is suggested "Photo"

## The fact

The type of an uploaded document as the Documents list shows it. Owner's Chrome test of M-1, 28 Dec 2026, item G: "email
thread = 'Emails or messages', repair quote = 'Quote or estimate', photos = 'Photo'" (Lane A relay: "a photo with no readable
words still gets 'Photo'"). Lane B's 96-line regression of 30 Dec 2026 on production 53f99672c (R74), M-1 case ec4568bb, after
every read finished ("Text read" on all 8): (a) every row's TYPE says "Not set" although the panel suggests a type (06:
"Letter, including a demand letter"), because the list shows only a confirmed type; (b) 07, a photo whose read text gave a
date, has no type suggestion at all: only an image with NO text read is suggested a photo (pictureWithNoWriting). Every story,
both sides (the person sued's uploads use the same list). A suggestion stays a suggestion (CLAUDE.md s. 4): nothing is saved
until the person confirms.

## Every place

Stored:
- `workspace_documents.user_type` -- the confirmed type, written only by Confirm / Edit (the documents PATCH). Unchanged.

Worked out:
- `src/lib/case-workspace/documentSuggestions.ts:209` -- `suggestFromText`, the type a document's own words name.
- `src/lib/case-workspace/documentSuggestions.ts:242` -- `pictureWithNoWriting`, an image with no text read.
- `src/lib/case-workspace/documentSuggestions.ts:247` -- `suggestFromPicture`, the photo suggestion.
- `src/lib/case-workspace/documentSuggestions.ts` -- NEW `withPictureType`: an image whose text names no type is suggested a
  photo (the one owner of the photo rule); NEW `shownTypeOf`: the type a row shows, confirmed or suggested (the one owner).
- `app/api/workspace/organisation/route.ts:153` -- `suggestionFor`, builds each row's suggestion; now through
  `withPictureType`.
- `app/api/workspace/organisation/route.ts:146` -- `wantsSuggestions` (unchanged: a read image already qualifies).

Shown:
- `app/cases/_components/CaseWorkspace.tsx:573` -- the Documents list's TYPE cell ("Not set" at :576); now `shownTypeOf`,
  with the suggested type marked "from the document, not yet confirmed".
- `app/cases/_components/CaseWorkspace.tsx:1023` -- the detail panel's "What it is" (confirmed only; the suggestion is shown
  under it with Confirm / Edit, unchanged).
- `app/cases/_components/CaseWorkspace.tsx:1764` -- the exhibit index (confirmed exhibits only; unchanged).

## How searched

- `grep -rn "suggestFromPicture()\|pictureWithNoWriting(" app src` (route.ts:146, :153 and the two definitions).
- `grep -rn "typeLabel(" app/cases/_components/CaseWorkspace.tsx` (:573 the list, :1023 the panel).
- The words on screen: `grep -rn '"Not set"\|>Not set<\|Not set yet' app src` (:576 list type, :1023 panel type, :1028
  panel date, :1132 the Edit form's empty choice).
- Lane B's docs-look pictures 001 (list), 002 (06 panel), 003 (07 panel).

## Owner

`documentSuggestions.ts`: `withPictureType` owns "a photo is suggested Photo"; `shownTypeOf` owns what the list's TYPE cell
shows. The route and the list call them.
