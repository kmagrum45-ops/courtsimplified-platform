# GAP, not drafted yet: serving a sole proprietorship or a partnership in Small Claims (r. 8.02 (k), (l))

Recorded on 27 Dec 2026 for item 9 of the owner's L-1 round. The owner's words: "when a defendant is a business, show
the rule for serving that kind of defendant too (from the stage map and r. 8.02; no new wording beyond what the map
holds)".

**Nothing here reaches a screen.** No stage, card, answer or copy file reads this file. Gaps are said, not filled
(CLAUDE.md s. 2a).

## What the map holds

The Small Claims service lines (src/lib/content-library/nextStepPractical.ts, SERVICE and SC_SOONER_WAYS) carry
r. 8.02 (a) (an individual), (b) (a municipality), (c) (any other corporation) and r. 8.05 (outside Ontario). Each line
shows for the kind of party being served (servedPartiesOf, caseFile/otherParty.ts): a person gets (a), a company gets
(c), a party whose kind is not set gets both.

## The gap

A business that is not incorporated (L-1: "I don't know if it's incorporated") may be a sole proprietorship or a
partnership. O. Reg. 258/98 r. 8.02 has its own clauses for those (docs/sources/corpus/oreg-258-98-small-claims-rules.txt,
lines 1114-1127):

- (k) on a partnership, by leaving a copy with any one or more of the partners, or a person at the principal place of
  business who appears to be in control or management of it;
- (l) on a sole proprietorship, by leaving a copy with the sole proprietor, or a person at the principal place of
  business who appears to be in control or management of it.

The map has no line for either, and the parties record has no kind for them (PartyKind is "person" or "company"). Until
they are drafted, a business row is shown the corporation's line, which names itself "For a corporation".

## Next

Draft a line for each clause from the saved text above, word for word, with its pinpoint. A second agent checks it, the
owner sees the wording, and only then is it added to the map with a party kind that selects it.
