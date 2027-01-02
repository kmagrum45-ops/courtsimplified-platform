# B5 interim: a demand letter links to no item rather than the wrong one (owner, 1 Jan 2027, item B5; reg7 R79, R96)

"Until approved, the demand letter links to no item rather than the wrong one."

## Every place

- src/lib/case-system/results/evidenceCovers.ts:226 evidenceLinksOf — a demand (a letter, email or text that asks for or demands something) may score only against an item about money asked for back (ASKED_BACK_ITEM: "refunded", "repaid", "demanded" ...), and with none it links to no item: no fallback to the amount claimed.
- src/lib/case-system/results/scResults.ts:404 — the one caller; the checklist's "covered" lists, the Documents page's "Shows:" line (app/cases/_components/EvidenceItems.tsx:19) and the upload suggestions (evidence/uploadSuggestion.ts, through the evidence items' elementId) read its links. No change.
- scripts/verification/verifyEvidenceLinks.ts check 12 — M-1's letter links to none; every kind's demand links to an asked-back item or none.

## Owner

evidenceCovers.ts evidenceLinksOf is the one owner of which item a piece of evidence proves.

## How searched

`grep -rn 'evidenceLinksOf' src app`: scResults.ts:404 is the only caller; ResultsBlocks.tsx and EvidenceItems.tsx draw its result.
