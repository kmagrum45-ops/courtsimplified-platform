# Live run of PR #642 (Phase 1 (b)), reviewed by eye (3 Dec 2026)

**Preview:** https://courtsimplified-platform-q72x06syh-kmagrum45-2765s-projects.vercel.app (commit eddc32ae; main 6795d3a0 plus Phase 1 (b)).

**How it was run:** real AI, a real browser and real staging accounts, with every page screenshotted. Folders:
- `back-forward/`
- `full/`
- `phone/`
- `other-courts/`

Each folder has its table and screenshots. The contact sheets (every page of a story on one image) were built from these screenshots and looked at locally. They are not saved here: they come to about 300 MB.

## The automatic checks (PROVEN)

| Run | Result |
|---|---|
| The owner's 8b moves, in one tab, in chains: 8 then 8b, and 1 then 2, 3, 4. Back, Forward, refresh, "Show me my case" again, a typed address, the logo, and A3 | 0 failing rows |
| Desktop, all 25 stories (`full/table.md`) | 257 pages, 0 failing |
| Phone size, 390 x 844, all 25 stories (`phone/table.md`) | 267 pages, 0 failing |
| Civil, Family and tenancy (`other-courts/other-courts.md`) | 0 failing |

## What I looked at, as a person would

**Layout:**
- **Desktop, story 1:** every page, on its contact sheet. I looked for blank pages, error boxes, broken layouts and overlaps.
- **Phone, story 3:** the contact sheet. It is too tall to read; see finding V3.

**Read in full, at full size (the first screen of each page):**

| Story | Page |
|---|---|
| 1, kitchen deposit | page 2 ("Your case, together") |
| 3, defamation | page 1 (the questions) and page 2 |
| 5, served defendant | page 2 |
| 6, filed in the wrong place | page 2 |

**Not looked at by eye:** every other page of the 25 stories, desktop and phone; the case pages; and the lower half of each page 2. The automatic checks read all of their words (`*/table.md`, "Words seen").

## Findings

| # | Kind | Where | What I saw | Belongs to |
|---|---|---|---|---|
| S1 | Site: a stated fact asked cold | Story 3, page 1 (`full/3-Rebecca-defamation/T3-04.jpg`) | The story says "has been telling people I stole from her". Page 1 asks "What exact words were said or written, and who received or saw them?" as an empty box. The story's words are not offered with "From your story" Yes / No, as the defendant's name is just above. | Phase 1b (dropped facts); the owner's Chrome finding on the defamation words |
| S2 | Site: a stated fact not offered | Story 5, page 2 (`full/5-served-as-defendant/T5-07.jpg`) | "The facts you disagree with: Not known yet", although the story says "I left it clean and have photos". | Phase 1b |
| V1 | Visual | Story 5, page 2 | Amounts are written two ways: "$3,200" here, "$12,500.00" and "$10,000.00" in stories 1 and 3. | Phase 1b |
| V2 | Visual | Page 2, every story seen | An empty band of about 130 pixels between "Intake saved to your account." and "Your case, together". | Phase 1b |
| V3 | Visual, phone | Story 3, page 2 at phone size | About 15,000 pixels tall: a very long scroll on a phone. | Phase 1b (to measure) |
| T1 | Test gap | `small-claims-journeys.spec.ts` | When a question's wording does not match the test's list (here, "What exact words were said..."), the run types "I do not know yet" instead of what the story says. Page 2 then rightly shows "Not known yet", and S1 passes unnoticed. | Next test fix: a stated fact asked cold on page 1 fails the run, as `ask-once` already does |

**Not a site fault:**
- The navigation bar appears part-way down some full-page screenshots. That is the sticky header caught by the full-page capture; in a browser it stays at the top.
- In story 6, the "Not known yet" lines (kind, what you want, evidence) are things the story does not say.

**Nothing found by eye that the automatic checks call a failure:** no blank page, no error box, no other story's name, no "Another tab changed this intake".
