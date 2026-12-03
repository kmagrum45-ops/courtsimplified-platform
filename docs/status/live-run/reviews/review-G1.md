# Review G1 (stories 1-kitchen-deposit, 2-loan-to-Alex, 3-Rebecca-defamation)

Every slice listed under `full/slices/<story>/` and `phone/slices/<story>/` for these three stories was opened and read. Categories: 1 facts, 2 step/guidance, 3 asked twice/cold, 4 on screen, 5 wording, 6 grading.

Some problems appear on every story. They are described once here and named in each row as "shared":
- **S1 (4/5) Two Continue buttons.** "Before you start" has a greyed "Continue" inside the box and a second, enabled green "Continue" under it. It is not clear which one to press.
- **S2 (5) Garbled sentence.** "Your court office is the one named at the top of the claim. Which one it is is not recorded yet." The person gave Ottawa as their city.
- **S3 (4) Mixed amount formats.** "AMOUNT $12,500.00 / $2,000.00 / $10,000.00" sits beside "What you want … $12,500 / $2,000 / 10000 dollars".
- **S4 (2) Source with no date.** In the Sources box the first link, "https://www.ontario.ca/laws/statute/02l24", has no "(verified …)" date. Every other source has one, and CLAUDE.md s. 2 requires a date on every source.
- **S5 (1) Other side missing from page 2.** Page 2 "What we have" never shows the other side: not Fakebuild, not Alex, not Rebecca.
- **S6 (2/5) Odd ordering of the next step.** The next-step paragraph opens with "If your claim is based on a document, attach a copy…". Only after that does it say to file Form 7A.
- **S7 (4) Leftover status lines.** "Saving intake…" stays in a bar at the top of page 1. "Intake saved to your account." sits on page 2 above a large empty band.
- **S8 (4) Narrow column on phone.** Page 2's next-step card is nested two boxes deep, so the text runs in a column about 250 px wide inside a 390 px screen. Page 2 runs about 8 to 9 phone screens.

Answer-key words checked on every page 2 (all three stories, desktop and phone): "Form 7A", "$108", "Serve the claim within six months after the court issues it", "Fees as of September 30, 2026." are all present. Nowhere does the person suing get told to serve or file a defence. Story 3 shows no "cannot confirm", no "newspaper"/"broadcast", no s. 111, no set-off and no landlord-and-tenant text on page 2. Story 1 shows "$12,500". No grading words were found ("strong", "weak", "chance", "likely") on any page.

## 1-kitchen-deposit

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T1-01: Page 1, Your case | desktop | T1-01-1 | PASS | Empty form, the one "How AI is used here" notice, "Add your city or municipality and tell us what happened to continue." |
| T1-01: Page 1, Your case | phone | T1-01-1 | PASS | Same as desktop. |
| T1-02: first-use notice | desktop | T1-02-1, -2 | PROBLEM (4/5) | Shared S1: two "Continue" buttons (inner one greyed, outer one green). |
| T1-02: first-use notice | phone | T1-02-1 | PROBLEM (4/5) | Shared S1. |
| T1-03: reading your story | desktop | T1-03-1 | PASS | "Reading your story. This usually takes 10 to 20 seconds." |
| T1-03: reading your story | phone | T1-03-1 | PASS | Same. |
| T1-04: "Here is what we understood" | desktop | T1-04-1, -2 | PROBLEM (3, 5) | This screen has no "Here is what we understood" heading; it is the questions page. The story is plainly a contractor deposit, yet "What kind of dispute is this?" shows an EMPTY dropdown and "Still needed: What kind of dispute is this?. Answer it, or choose "I'm not sure"." ("?." punctuation). "Show me my case" is greyed out. The defendant is correctly offered: "Company's full legal name: TEST Fakebuild Contracting Inc. From your story: Yes". |
| T1-04: "Here is what we understood" | phone | T1-04-1, -2 | PROBLEM (3, 5) | Same: empty kind dropdown and "Still needed: What kind of dispute is this?.". |
| T1-05: questions | desktop | T1-05-1, -2 | PROBLEM (3) | Same state as T1-04: kind still empty, button greyed. |
| T1-05: questions | phone | T1-05-1, -2 | PROBLEM (3) | Same. |
| T1-06: questions for the answers given | desktop | T1-06-1, -2, -3 | PROBLEM (3) | Kind is now "A contractor took a deposit and disappeared". A new question appears: "Was a date agreed for the work to be finished? If so, what was it?" (fair, the story does not say). The evidence box was answered "I do not know yet", although the story names the e-transfer and the emailed demand letter. The evidence was asked cold (minor). |
| T1-06: questions for the answers given | phone | T1-06-1, -2 | PROBLEM (3, 4) | Same as desktop. The kind dropdown text is cut off: "A contractor took a deposit and disappea". |
| T1-07: questions answered | desktop | T1-07-1, -2, -3 | PASS | Finish date "I do not know yet" Saved; evidence "I do not know yet" Saved; "Show me my case" enabled. |
| T1-07: questions answered | phone | T1-07-1, -2 | PROBLEM (4) | Same answers. Kind dropdown truncated "…disappea". |
| T1-08: Next step, Your case, together | desktop | T1-08-1, -2, -3, -4 | PROBLEM (1, 2, 4, 5) | Facts correct: "March 2026 (day not given yet)", "$12,500.00", "I want my $12,500 deposit back, plus interest and my court costs.", "In March 2026 I paid them a $12,500 deposit by e-transfer.", "On April 20, 2026 I sent them a demand letter…". The other party is missing (S5). "They never started the work" is not kept as a line. Answer-key items all present: Form 7A, $108 ($228 for frequent filers), "Fees as of September 30, 2026.", six months, Form 8A. **Needs source check / confusing:** the checklist shows "The work did not start, and the agreement was cancelled" and "The deposit was not refunded after the cancellation" (CPA s. 26(1)(b), 94, 92, 96(1), O. Reg. 17/05 s. 79(1) "within 15 days"). The evidence list adds "The cancellation notice: Shows the agreement was cancelled". The person never said they cancelled; they sent a demand letter. These cards cite O. Reg. 17/05 s. 23.1, s. 79(1) and s. 34, but the Sources box has no O. Reg. 17/05 link. Long dense legal paragraphs follow (CPA s. 26(3), 26(4)(b), 20(1), 43(1)/(2), 41(1), 101; Limitations Act s. 4, 5(1), 5(2)). Deadlines card: "The general deadline to start a court case. 2 years after the day the claim was discovered." with no date counted. "Whether the contractor was told first: Yes" is a vague label. Shared S2, S3, S4, S6, S7. |
| T1-08: Next step, Your case, together | phone | T1-08-1, -2, -3 | PROBLEM (1, 2, 4, 5) | Same content as desktop. Shared S8: narrow nested column, very long page. |
| T1-09: Case page | desktop | T1-09-1, -2 | PASS | "What we have so far" keeps every answer, including "The other party: TEST Fakebuild Contracting Inc. (from your story)", "$12,500.00", "When the work was to be finished: Not known yet". "Where the case is: Starting your claim, not filed yet" and "Anything filed yet: No" say nearly the same thing twice (minor). |
| T1-09: Case page | phone | T1-09-1 | PASS | Same as desktop. |
| T1-10: Case page after a reload | desktop | T1-10-1, -2 | PASS | Identical to T1-09; everything kept. |
| T1-10: Case page after a reload | phone | T1-10-1 | PASS | Identical. |
| T1-11: Next step after a reload | desktop | T1-11-1, -2, -3, -4 | PROBLEM (1, 2, 5) | Same as T1-08. The first checklist "I have this" is kept (filled green). Same cancellation framing, the same source gap (S4) and the other party still missing (S5). |
| T1-11: Next step after a reload | phone | T1-11-1, -2, -3 | PROBLEM (1, 2, 4) | Same as desktop; "I have this" kept; S8. |

### Problems in this story (most serious first)
1. **(2) Checklist assumes facts the person never gave.** Page 2's "What you will need to show" says "The work did not start, and the agreement was cancelled" and "The deposit was not refunded after the cancellation". The evidence list asks for "The cancellation notice". The story has no cancellation, only a demand for the deposit back. Needs a source check that these CPA cards belong to this person's facts. (T1-08-2/3, T1-11-3; phone T1-08-2)
2. **(2) Cited regulation missing from Sources.** The cards cite O. Reg. 17/05 s. 23.1, s. 79(1) and s. 34, but the Sources box has no O. Reg. 17/05 link. The Limitations Act link has no verified date (S4). (T1-08-4, T1-11-4)
3. **(3) Kind of claim asked cold.** It shows as an empty dropdown with "Still needed: What kind of dispute is this?." although the story is plainly a contractor deposit. The journeys file expects it offered for a Yes. (T1-04-1/2, T1-05)
4. **(1) Facts dropped from page 2.** The other party is missing from "What we have" (S5); "They never started the work" is not kept as a line.
5. **(4) Kind dropdown truncated on phone:** "A contractor took a deposit and disappea". (phone T1-06-1, T1-07-1)
6. **(3, minor) Evidence asked cold.** The story names the e-transfer and the emailed demand letter, yet page 2 says "Evidence you have: Not known yet".
7. **(4/5) Shared S1, S2, S3, S6, S7, S8.**

## 2-loan-to-Alex

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T2-01: Page 1, Your case | desktop | T2-01-1 | PASS | Empty first screen, one AI notice. |
| T2-01: Page 1, Your case | phone | T2-01-1 | PASS | Same. |
| T2-02: first-use notice | desktop | T2-02-1, -2 | PROBLEM (4/5) | Shared S1: two Continue buttons. |
| T2-02: first-use notice | phone | T2-02-1 | PROBLEM (4/5) | Shared S1. |
| T2-03: reading your story | desktop | T2-03-1 | PASS | "Reading your story. This usually takes 10 to 20 seconds." |
| T2-03: reading your story | phone | T2-03-1 | PASS | Same. |
| T2-04: questions (desktop) / "Here is what we understood" (phone) | desktop | T2-04-1, -2, -3 | PROBLEM (3, 4, 5) | "Saving intake…" bar left on screen (S7). Defendant: "First name: Alex / From your story: Yes". The site then asks "Defendant 1: a person or a company?" although the story says "my friend Alex"; Rebecca in story 3 is not asked this. Kind dropdown EMPTY with "Still needed: What kind of dispute is this?. Answer it…" for a plain loan story. Desktop has no "Here is what we understood" step at all. |
| T2-04: "Here is what we understood" | phone | T2-04-1 | PROBLEM (3, 5) | Labelled "Here is what we understood" but shows the questions page. Unlike desktop, there is NO kind question here, so desktop and phone behave differently for the same story (rule (r) stability). The defendant person/company question is asked. |
| T2-05: questions answered (desktop) / questions (phone) | desktop | T2-05-1, -2 | PASS | Kind "Personal loan between individuals — borrower hasn't repaid" Saved; evidence "I do not know yet" Saved; "Show me my case" enabled. |
| T2-05: questions | phone | T2-05-1 | PROBLEM (3) | Same as phone T2-04: kind never asked or shown on page 1. |
| T2-06: questions answered | phone | T2-06-1 | PASS | Evidence "I do not know yet" Saved; button enabled. |
| T2-06: Next step, Your case, together | desktop | T2-06-1, -2, -3, -4 | PROBLEM (1, 2, 4, 5) | Facts: "Personal loan between individuals…", "January 2026 (day not given yet)", "$2,000.00" beside "I want my $2,000 back." (S3), "What was agreed: He promised to pay me back by the end of March 2026.", "What was paid: He has not paid back anything and now he ignores my texts.". Alex is not on page 2 (S5). Answer-key items present: Form 7A, $108/$228, "Fees as of September 30, 2026.", six months. **Needs source check:** "Work out your dates: On what day did the thing your claim is about happen: January 2026 (day not given yet)". For a loan due "end of March 2026", counting from the lending date may be the wrong start. Deadlines: "The general deadline to start a court case. 2 years after the day the claim was discovered." A checklist card "The amount claimed falls within Small Claims Court's jurisdiction" has "I have this / I don't have this" buttons; a person cannot "have" jurisdiction (5). "The law for your situation: The site's checked law list has no entry for your situation yet." Shared S2, S4, S6, S7. |
| T2-07: Next step, Your case, together | phone | T2-07-1, -2, -3 | PROBLEM (1, 2, 4, 5) | Same as desktop T2-06, plus S8. On phone the kind "Personal loan between individuals" reached page 2 although it was never shown or confirmed on page 1 (rule s. 4: suggestion confirmed by the user). |
| T2-07: Case page | desktop | T2-07-1, -2 | PROBLEM (1) | "The other party: Your friend (from your story)". The name **Alex** is dropped and replaced by the relationship. "Amount $2,000.00"; "When it happened January 2026 (day not given yet) Add it with your next step". |
| T2-08: Case page | phone | T2-08-1 | PROBLEM (1) | "The other party: Your friend (from your story)". |
| T2-08: Case page after a reload | desktop | T2-08-1, -2 | PROBLEM (1) | Identical to T2-07; "Your friend" again. |
| T2-09: Case page after a reload | phone | T2-09-1 | PROBLEM (1) | Identical; "Your friend". |
| T2-09: Next step after a reload | desktop | T2-09-1, -2, -3, -4 | PROBLEM (1, 2, 5) | Same as T2-06; the first "I have this" is kept. |
| T2-10: Next step after a reload | phone | T2-10-1, -2, -3 | PROBLEM (1, 2, 4) | Same; "I have this" kept; S8. |

### Problems in this story (most serious first)
1. **(1) Other party's name lost.** The case page names the other party only as "Your friend (from your story)"; the name Alex, which page 1 offered as "First name: Alex", is gone. Page 2 does not show him at all. (desktop T2-07-1, T2-08-1; phone T2-08-1, T2-09-1)
2. **(3/4) Desktop and phone handle the kind differently for the same story.** Desktop asks the kind cold with an empty dropdown and "Still needed: What kind of dispute is this?." (T2-04). Phone never asks it, yet page 2 shows "Personal loan between individuals" unconfirmed (phone T2-04 to T2-07). The phone step labelled "Here is what we understood" is just the questions page.
3. **(2) Needs source check: deadline start date.** The deadline counter takes "January 2026" (the day the money was lent) as "the day the thing your claim is about happen[ed]". The story's due date was "end of March 2026". (T2-06-2/3)
4. **(3) Person-or-company asked cold.** "Defendant 1: a person or a company?" is asked though the story says "my friend Alex". (T2-04-2)
5. **(5) Jurisdiction card with buttons.** A checklist card on jurisdiction has "I have this / I don't have this" buttons. (T2-06-3, T2-09-3)
6. **(4/5) Shared S1, S2, S3, S4, S6, S7, S8.**

## 3-Rebecca-defamation

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T3-01: Page 1, Your case | desktop | T3-01-1 | PASS | Empty first screen, one AI notice, "Add your city or municipality and tell us what happened to continue." |
| T3-01: Page 1, Your case | phone | T3-01-1 | PASS | Same. |
| T3-02: first-use notice | desktop | T3-02-1, -2 | PROBLEM (4/5) | Shared S1: greyed "Continue" inside the box, green "Continue" below. |
| T3-02: first-use notice | phone | T3-02-1 | PROBLEM (4/5) | Shared S1. |
| T3-03: reading your story | desktop | T3-03-1 | PASS | "Reading your story. This usually takes 10 to 20 seconds." |
| T3-03: reading your story | phone | T3-03-1 | PASS | Same. |
| T3-04: questions | desktop | T3-04-1, -2, -3 | PROBLEM (3, 4) | "Saving intake…" bar (S7). "Name: Rebecca Testsurname / From your story: Yes" (correct). **"What exact words were said or written, and who received or saw them?" is an empty box** although the story says "telling people I stole from her" (journeys `stated.whatSaid`). "Were the words printed in a newspaper, or broadcast on radio or television?" is a dropdown (fair: the story does not say). |
| T3-04: questions | phone | T3-04-1, -2 | PROBLEM (3) | Same as desktop. |
| T3-05: questions answered | desktop | T3-05-1, -2, -3 | PROBLEM (3, 4/5) | Words box "I do not know yet" (the test's answer to a box that should have held "I stole from her"). The newspaper dropdown stays blank while saying "I'm not sure Saved as "I'm not sure". You can still type an answer.", which offers to type an answer into a dropdown. Evidence "I do not know yet" Saved. |
| T3-05: questions answered | phone | T3-05-1, -2 | PROBLEM (3, 4/5) | Same. |
| T3-06: Next step, Your case, together | desktop | T3-06-1, -2, -3, -4 | PROBLEM (1, 2, 4, 5) | "Defamation (libel or slander)", "September 14, 2025", "$10,000.00" beside "I want 10000 dollars." (S3). "WHAT WAS SAID, AND WHO SAW OR HEARD IT: Not known yet" although the story says "I stole from her". Rebecca is not on page 2 (S5). Answer-key items present: Form 7A, $108, six months, "Fees as of September 30, 2026."; none of the defamation "never" words. Dates are written two ways: "Sunday, September 14, 2025" and "the last day for this is Tuesday 14 September 2027". "Saved to your case." appears twice in the dates box. **Sources box lists internal file paths as links: "docs/sources/grant-v-torstar-2009-SCC-61.pdf (verified 2026-09-30)" and "docs/sources/hill-v-church-of-scientology-1995-2-SCR-1130.pdf (verified 2026-09-30)".** These are repository paths a member of the public cannot open, not a neutral citation with a public URL. The first source "statute/02l24" has no date (S4). Jargon: "slander requires proof of special damages, unless the words were slanderous per se", "the onus then shifts", "general damages … are awarded at large", "'actual malice' rule from New York Times v. Sullivan". The jurisdiction card again has "I have this / I don't have this" buttons. |
| T3-06: Next step, Your case, together | phone | T3-06-1, -2, -3 | PROBLEM (1, 2, 4, 5) | Same as desktop; S8 narrow nested column; same docs/sources links at the bottom. |
| T3-07: Case page | desktop | T3-07-1, -2 | PROBLEM (1) | **"What the other side says: "it on sept 14 2025" (from your story)".** This is a garbled fragment cut from "She said it on sept 14 2025" and mislabelled as the other side's position. **No "The other party: Rebecca Testsurname" line** (story 1's case page has one). "What was said, and who saw or heard it: Not known yet". |
| T3-07: Case page | phone | T3-07-1 | PROBLEM (1) | Same garbled ""it on sept 14 2025" (from your story)"; no Rebecca. |
| T3-08: Case page after a reload | desktop | T3-08-1, -2 | PROBLEM (1) | Identical to T3-07; the fragment persists after a reload. |
| T3-08: Case page after a reload | phone | T3-08-1 | PROBLEM (1) | Identical. |
| T3-09: Next step after a reload | desktop | T3-09-1, -2, -3, -4 | PROBLEM (1, 2, 4, 5) | Same as T3-06; the first "I have this" ("The words were defamatory") is kept; same docs/sources links and mixed date formats. |
| T3-09: Next step after a reload | phone | T3-09-1, -2, -3 | PROBLEM (1, 2, 4) | Same; "I have this" kept. |

### Problems in this story (most serious first)
1. **(1) Invented fact on the case page.** "What the other side says: "it on sept 14 2025" (from your story)" is a broken scrap of the person's own sentence, presented as the other side's words. It stays after a reload. (desktop T3-07-1, T3-08-1; phone T3-07-1, T3-08-1)
2. **(2/4) Sources the public cannot open.** The Sources box shows two repository paths as links: "docs/sources/grant-v-torstar-2009-SCC-61.pdf" and "docs/sources/hill-v-church-of-scientology-1995-2-SCR-1130.pdf". They do not resolve for a user; CLAUDE.md requires a publicly resolvable source or the neutral citation. (T3-06-4, T3-09-4; phone T3-06-3, T3-09-3)
3. **(1) Rebecca missing.** Rebecca Testsurname is offered on page 1 but appears on neither page 2 nor the case page; there is no "other party" line anywhere after page 1.
4. **(3/1) The words she said are asked cold, then lost.** "What exact words were said or written…" is asked as an empty box although the story gives "I stole from her". Page 2 and the case page then show "What was said … Not known yet". (T3-04-2, T3-06-1, T3-07-1)
5. **(4) Two date formats on one page:** "Sunday, September 14, 2025" and "Tuesday 14 September 2027". "Saved to your case." appears twice. (T3-06-2/3)
6. **(5) Hard words for a non-lawyer:** "slanderous per se", "special damages", "onus", "awarded at large", "'actual malice' rule from New York Times v. Sullivan".
7. **(4/5) Unclear dropdown note.** The newspaper dropdown stays blank after "I'm not sure" and says "You can still type an answer". (T3-05-2)
8. **(4/5) Shared S1, S2, S3, S4, S6, S7, S8.**

## Totals
- **Pages reviewed:** 59 page-views (desktop 29: T1 11, T2 9, T3 9; phone 30: T1 11, T2 10, T3 9).
- **Pieces read:** 117 (desktop 69: T1 26, T2 21, T3 22; phone 48: T1 19, T2 14, T3 15). Every listed piece was opened; none was unreadable.
- **Results:** 25 PASS, 34 PROBLEM.
- **Problems by category** (distinct problems; shared S1 to S8 counted once):
  - 1 Facts: 6 (story 3 garbled "What the other side says"; story 3 Rebecca missing after page 1; story 3 what-was-said dropped; story 2 Alex shown as "Your friend"; S5 other side missing from page 2 for all stories; story 1 "never started the work" not kept)
  - 2 Step/guidance (incl. needs source check): 5 (story 1 cancellation checklist and evidence; story 1 O. Reg. 17/05 cited but not in Sources; story 2 deadline counted from the lending date; story 3 docs/sources paths as sources; S4 Limitations Act link with no date)
  - 3 Asked twice/cold: 5 (kind cold, stories 1 and 2 desktop; story 2 defendant person/company; story 3 exact words; story 1 evidence)
  - 4 On screen: 7 (S1, S3, S7, S8; phone kind truncation; story 3 date formats and double "Saved"; story 2 desktop/phone kind mismatch)
  - 5 Wording: 5 (S2 "is is"; "?." punctuation; jurisdiction "I have this" card; story 3 jargon; "type an answer" on a dropdown; S6 ordering counted here)
  - 6 Grading the case: 0 found.
