# Review G2 (stories 4-fridge-repair, 5-served-as-defendant, 6-filed-in-wrong-place, 7-defamation-by-private-text)

Reviewed by eye from the screen slices in `full/slices/<story>/` (desktop, 1280 wide) and `phone/slices/<story>/` (390 wide, three screens per image). Every slice listed for these four stories was opened and read. Categories: 1 facts, 2 step/guidance, 3 asked twice/cold, 4 on screen, 5 wording, 6 grading.

## 4-fridge-repair

Story: "In May 2026 I paid Testfix Appliance Repair Ltd. $1,850 to fix my fridge. It broke again two days later and they refuse to come back. I want my $1,850 back." City Kingston, nothing filed. Answer key: plaintiff group (Form 7A, $108, 6 months, "Fees as of ..."; never "serve/file your defence").

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T4-01: Page 1, Your case | desktop | T4-01-1 | PASS | "You're suing in Small Claims Court · nothing filed yet · Change"; one "How AI is used here" notice; "Continue" disabled with "Add your city or municipality and tell us what happened to continue." |
| T4-01: Page 1, Your case | phone | T4-01-1 | PROBLEM (4) | Province select text cut off: "Ontario (beta — other provinces are added late" (the "r)" is clipped). Same on every phone page-1 screen. |
| T4-02: first-use notice | desktop | T4-02-1, T4-02-2 | PROBLEM (4, 5) | Two "Continue" buttons on one screen: a greyed one inside "Before you start" (needs the tick) and a live green "Continue" below the box. A person can not tell which one to press, or may press the outer one without ticking. |
| T4-02: first-use notice | phone | T4-02-1 | PROBLEM (4, 5) | Same two "Continue" buttons (greyed in the box, green below it). |
| T4-03: reading your story | desktop | T4-03-1 | PASS | "Reading your story… This usually takes 10 to 20 seconds." Story and Kingston kept. |
| T4-03: reading your story | phone | T4-03-1 | PASS | Same. |
| T4-04: questions | desktop | T4-04-1, T4-04-2 | PROBLEM (4) | Asks only parties + evidence; nothing from the story asked again (amount, date, Testfix all held). "Company's full legal name: Testfix Appliance Repair Ltd. From your story: Yes / No, that's not right / I'm not sure". Defendant links run together with no space: "Add a phone number, email or representative (if you have them)Remove this defendant". |
| T4-04: questions | phone | T4-04-1 | PROBLEM (4) | "Saving intake…" bar shown while questions load; province text clipped as above. Otherwise same questions; links stacked correctly on phone. |
| T4-05: questions answered | desktop | T4-05-1, T4-05-2 | PROBLEM (4) | Evidence box "I do not know yet" + "Saved". The "Yes" under Testfix looks exactly as it did before any answer (green outline, not filled), so a person can not see whether the name was confirmed. "Plaintiff 1: a person or a company?" left unanswered, yet "Show me my case" is offered. |
| T4-05: questions answered | phone | T4-05-1 | PROBLEM (4) | Same unclear "Yes" state; "I'm not sure Saved" squeezed together. |
| T4-06: Next step, Your case together | desktop | T4-06-1, -2, -3 | PROBLEM (1, 4, 5) | Correct step: "Form 7A — Plaintiff's Claim", "Filing a claim (most people): $108", "Serve the claim within six months after the court issues it", "Fees as of September 30, 2026." Problems: "What we have" has no line for the other party (Testfix shows only inside "In May 2026 I paid Testfix…") and drops "It broke again two days later and they refuse to come back"; amount format differs on one card stack: "$1,850.00" vs "I want my $1,850 back." / "$1,850 to fix my fridge"; "The law for your situation: The site's checked law list has no entry for your situation yet." followed straight away by "The law for this kind of claim" (contradicts itself); the plaintiff is shown the defendant's procedure "Defence (Form 9A) … within 20 days of being served with the claim" and the paragraph ends in a broken sentence "When the defendant has filed a Defence (Form 9A) disputing the quality or completion of the service."; "Saved to your case." beside "Count my deadline" before anything was done; first source "https://www.ontario.ca/laws/statute/02l24" has no "(verified …)" date while the other three do; "Deadlines: The general deadline to start a court case. 2 years after the day the claim was discovered." shows no source line on screen. |
| T4-06: Next step, Your case together | phone | T4-06-1, -2, -3 | PROBLEM (1, 4, 5) | Same content and same problems. Page is about 6 phone screens long; the "What you will need to show" legal paragraphs ("burden of proof … balance of probabilities", "O. Reg. 626/00, s. 1(1) … s. 23(1) of the Courts of Justice Act") are long and hard for a non-lawyer. |
| T4-07: Case page | desktop | T4-07-1, T4-07-2 | PROBLEM (1, 5) | Facts right: "Bringing the case", "$1,850.00", kind, "I want my $1,850 back.", "May 2026 (day not given yet)", "Evidence you have: Not known yet.", "The other party: Testfix Appliance Repair Ltd. (from your story)". City Kingston not shown anywhere. Label "Where the case is: Starting your claim, not filed yet" reads as a place, not a stage. "General legal information · General official forms catalogue" shown as plain text with no visible link styling. Two different links for missing facts: "Add it with your next step" vs "Add it". |
| T4-07: Case page | phone | T4-07-1 | PROBLEM (1, 5) | Same as desktop. |
| T4-08: Case page after a reload | desktop | T4-08-1, T4-08-2 | PROBLEM (1, 5) | Identical to T4-07 (everything kept after reload); same issues. |
| T4-08: Case page after a reload | phone | T4-08-1 | PROBLEM (1, 5) | Identical to T4-07 phone. |
| T4-09: Next step after a reload | desktop | T4-09-1, -2, -3 | PROBLEM (1, 4, 5) | "I have this" on "An agreement existed…" is kept (filled green). All T4-06 problems remain (no other-party line, $1,850.00 vs $1,850, "no entry for your situation yet" vs "The law for this kind of claim", broken Defence sentence, 02l24 source with no date). "Saved to your case." note is gone after reload. |
| T4-09: Next step after a reload | phone | T4-09-1, -2, -3 | PROBLEM (1, 4, 5) | Same as desktop; "I have this" kept. |

### Problems in this story
1. (5/2) Page 2 tells a person suing that "The site's checked law list has no entry for your situation yet", then gives "The law for this kind of claim", which is the other side's Defence (Form 9A, 20 days). It also ends in a broken sentence: "When the defendant has filed a Defence (Form 9A) disputing the quality or completion of the service." (T4-06-3, T4-09-3, both phone views)
2. (1) Page 2's "What we have" has no "other party" line and drops "It broke again two days later and they refuse to come back" (T4-06-1, T4-09-1). The case page does show the other party, so the two pages disagree.
3. (4/5) First-use notice has two "Continue" buttons, one greyed inside the box and one live below it (T4-02-1, phone T4-02-1).
4. (4) Mixed amount formats on one screen: "$1,850.00" vs "$1,850" (T4-06-1, T4-07-1, T4-09-1).
5. (2) Source "https://www.ontario.ca/laws/statute/02l24" has no verified date, and the "2 years after the day the claim was discovered" deadline has no source line on screen (T4-06-2/3, T4-09-2/3).
6. (4) Page 1: "Yes" under "Company's full legal name: Testfix…" looks the same before and after answering. The defendant links run together: "…(if you have them)Remove this defendant" (T4-04-2, T4-05-2).
7. (1) The city (Kingston) is not on the case page (T4-07-1, T4-08-1).
8. (5) "Where the case is" means the stage, not the place. "Add it with your next step" and "Add it" are both used for the same kind of gap (T4-07-1).
9. (4) Phone: province choice text clipped ("…are added late") (phone T4-01-1 to T4-05-1). Page 2 runs about 6 phone screens.
10. (4) "Saved to your case." shows beside "Count my deadline" before anything was saved (T4-06-2, phone T4-06-2).

## 5-served-as-defendant

Story: "On November 10, 2026 I was served with a Plaintiff's Claim. My former landlord, Robin Testlandlord, says I owe $3,200 for damage to the apartment. I left it clean and have photos." City Kingston. The person answered "Yes" to a claim of their own and "I do not know yet" to the rest. Answer key: served group (Form 9A, $77, 20 days, "Fees as of …", last day November 30, 2026) and own-claim group (Form 10A, $108, "20 days after … defence"). Owner decision: Form 10A within 20 days, later only with the court's permission; the plaintiff's fee to answer it is "on the court's fee list".

Phone note: the phone set has 11 pages (T5-04 "Here is what we understood" is the same screen as phone T5-05 "questions"; phone T5-06/07 = desktop T5-05/06; phone T5-08 to T5-11 = desktop T5-07 to T5-10).

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T5-01: Page 1, Your case | desktop | T5-01-1 | PASS | "You're being sued in Small Claims Court · Plaintiff's Claim (Form 7A) · served November 10, 2026 · Change"; one AI notice. |
| T5-01: Page 1, Your case | phone | T5-01-1 | PROBLEM (4) | Province text clipped: "Ontario (beta — other provinces are added late". |
| T5-02: first-use notice | desktop | T5-02-1, T5-02-2 | PROBLEM (4, 5) | Same two "Continue" buttons as story 4 (greyed one inside "Before you start", live one below it). |
| T5-02: first-use notice | phone | T5-02-1 | PROBLEM (4, 5) | Same: greyed "Continue" in the box and green "Continue" below it. |
| T5-03: reading your story | desktop | T5-03-1 | PASS | "Reading your story… This usually takes 10 to 20 seconds." |
| T5-03: reading your story | phone | T5-03-1 | PASS | Same. |
| T5-04: questions (phone: "Here is what we understood" + questions, T5-04/T5-05) | desktop | T5-04-1, -2, -3 | PROBLEM (4, 5) | Nothing from the story asked again: amount, served date and "Robin Testlandlord" are held ("Name: Robin Testlandlord, From your story: Yes / No, that's not right / I'm not sure"). The issue-date question is allowed by rule (b). "Saving intake…" bar shows. The "Still needed" box has broken punctuation: "…happen?; In your own words, … disagree with?; If a claim has been issued by the court, what date is on it?. Answer it, or choose "I'm not sure"." Links run together: "Add a phone number, email or representative (if you have them)Remove this plaintiff". |
| T5-04/T5-05: same screen | phone | T5-04-1, T5-04-2, T5-05-1, T5-05-2 | PROBLEM (4, 5) | Same questions and the same "?;" / "?." punctuation. The two phone pages are identical. |
| T5-05: questions for the answers given (phone T5-06) | desktop | T5-05-1, -2, -3 | PASS | After "Yes" to "Do you have your own claim against the person who sued you?", three follow-ups appear: "How much money are you claiming in your own claim?", "What is your own claim for?…", "Who is your own claim against?" "Show me my case" is enabled. |
| T5-05 (phone T5-06) | phone | T5-06-1, T5-06-2 | PASS | Same. |
| T5-06: questions answered (phone T5-07) | desktop | T5-06-1, -2, -3 | PROBLEM (4) | Every answer reads "I do not know yet" with "Saved"; "Who is your own claim against? The person who sued me". "Yes" under "Robin Testlandlord" looks the same as before anyone answered. |
| T5-06 (phone T5-07) | phone | T5-07-1, T5-07-2 | PROBLEM (4) | Same. |
| T5-07: Next step, Your case together (phone T5-08) | desktop | T5-07-1, -2, -3, -4 | PROBLEM (1, 2, 5) | Right step and key words: "Form 9A — Defence", "Filing a defence: $77", "Only if you also make a defendant's claim (Form 10A): $108", "the last day for this is Monday 30 November 2026. That date has already passed.", "Fees as of September 30, 2026." Amount line "$3,200" is right (rule x). Problems: "Where you are: Defence period missed, not yet noted in default" here, but the case page says "Where the case is: Served with a claim, time to defend still running". The own-claim box reads "A defendant's claim (Form 10A) can be issued without the court's leave. 20 days after the day the defence is filed." (broken sentence: it never says "within", and never says that later needs the court's permission). It also says "Whether the $50,000 limit applies to your own claim, and what the plaintiff pays to answer it, are not confirmed here: check with the court." (the owner's decision is "on the court's fee list"). A bare URL "https://www.ontario.ca/laws/regulation/980258" has no checked date. "The law for your situation: The site's checked law list has no entry for your situation yet." is followed by "The law for this kind of claim". The checklist puts "I have this / I don't have this" under explanations such as "The time to respond, and what happens if nothing is filed". "Which one it is is not recorded yet." "Saved to your case." shows beside "Count my deadline" before it is pressed. |
| T5-07 (phone T5-08) | phone | T5-08-1, -2, -3 | PROBLEM (1, 2, 4, 5) | Same content. The URL wraps as "…/regulation/9802 / 58". The page runs about 7 phone screens. |
| T5-08: Case page (phone T5-09) | desktop | T5-08-1, T5-08-2 | PROBLEM (1, 5) | "Your side: Responding to the case", "Day you got the papers: November 10, 2026", "The claim against you: My former landlord, Robin Testlandlord, says I owe $3,200…" "Evidence you have" appears twice with different values: "I left it clean and have photos." and "Photos (from your story)". "Where the case is: Served with a claim, time to defend still running" contradicts page 2 (deadline passed). No amount line of its own; $3,200 shows only inside the quoted sentence. |
| T5-08 (phone T5-09) | phone | T5-09-1 | PROBLEM (1, 5) | Same, including both "Evidence you have" lines. |
| T5-09: Case page after a reload (phone T5-10) | desktop | T5-09-1, T5-09-2 | PROBLEM (1, 5) | Identical to T5-08. All answers kept. Same duplicate evidence line and "time to defend still running". |
| T5-09 (phone T5-10) | phone | T5-10-1 | PROBLEM (1, 5) | Identical to phone T5-09. |
| T5-10: Next step after a reload (phone T5-11) | desktop | T5-10-1, -2, -3, -4 | PROBLEM (1, 2, 5) | "I have this" on "What the papers are and what they say" is kept (filled). This page also shows "The rule for this step: 'If the defence is based in whole or in part on a document, a copy of the document shall be attached to each copy of the defence' r. 9.02 (1), para. 2". The same T5-07 problems remain (broken Form 10A sentence, "not confirmed here: check with the court", "no entry for your situation yet", "Defence period missed"). "Saved to your case." is gone. |
| T5-10 (phone T5-11) | phone | T5-11-1, -2, -3 | PROBLEM (1, 2, 5) | Same as desktop; "I have this" kept. |

### Problems in this story
1. (1/5) The two pages disagree on the stage. Page 2 says "Where you are: Defence period missed, not yet noted in default … That date has already passed." The case page says "Where the case is: Served with a claim, time to defend still running" (T5-07-2 vs T5-08-1 / T5-09-1; phone T5-08-1 vs T5-09-1).
2. (2) The own-claim timing is garbled and misses the owner's rule: "A defendant's claim (Form 10A) can be issued without the court's leave. 20 days after the day the defence is filed." It never says "within 20 days", or that later needs the court's permission (r. 10.01(2)) (T5-07-3, T5-10-3, phone T5-08-2, T5-11-2).
3. (2) The plaintiff's fee to answer the defendant's claim shows as "not confirmed here: check with the court". The owner's decision is "on the court's fee list" (same pieces).
4. (2/5) Page 2's main step says the deadline "has already passed" and stops there. That you can still file a defence until you are noted in default is only inside a checklist paragraph lower down ("after the 20 days, you may still try to file a defence…") (T5-07-2/3).
5. (1/4) The case page shows "Evidence you have" twice with different values ("I left it clean and have photos." / "Photos (from your story)") (T5-08-1, T5-09-1, phone T5-09-1, T5-10-1).
6. (5) "The law for your situation: … no entry for your situation yet" is followed straight away by "The law for this kind of claim" (T5-07-4, T5-10-4).
7. (5) "I have this / I don't have this" buttons sit under paragraphs that explain the law, not items a person could have, e.g. "The time to respond, and what happens if nothing is filed" (T5-07-3/4).
8. (2) The bare source "https://www.ontario.ca/laws/regulation/980258" has no checked date (T5-07-3). On the phone it breaks as "9802 / 58".
9. (4/5) The "Still needed" box punctuation reads "happen?; … with?; … on it?." (T5-04-3, phone T5-04-2). Links run together: "(if you have them)Remove this plaintiff" (T5-04-2).
10. (4) The first-use notice has two "Continue" buttons. "Saved to your case." shows before anything was saved. The phone province text is clipped.
11. (5) Needs source check: the Form 10A box lists "To serve a city or town (a municipal corporation)…" and "Serve the claim within six months after the court issues it" for a defendant's claim against one person (T5-07-3).

## 6-filed-in-wrong-place

Story: "I filed a claim against Testcar Sales Inc. for $4,000 in Ottawa, but the court office told me it should have been filed in Kingston, where the car was sold." City Kingston; start "filed in the wrong place". Kind answered "I'm not sure" on purpose. Answer key and owner decision: show "Kingston"; never "Form 9A", never "serve/file your defence", never the $127 moving fee.

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T6-01: Page 1, Your case | desktop | T6-01-1 | PROBLEM (5) | The status line puts a question in quotes: "You're suing in Small Claims Court · now: "I think the case is in the wrong court or the wrong city — does that matter?" · Change". It reads as a question, not a statement of where the person is. |
| T6-01: Page 1, Your case | phone | T6-01-1 | PROBLEM (4, 5) | Same status line. Province text clipped: "…are added late". |
| T6-02: first-use notice | desktop | T6-02-1, T6-02-2 | PROBLEM (4, 5) | Two "Continue" buttons: a greyed one in "Before you start" and a live one below it. |
| T6-02: first-use notice | phone | T6-02-1 | PROBLEM (4, 5) | Same two "Continue" buttons. |
| T6-03: reading your story | desktop | T6-03-1 | PASS | "Reading your story… This usually takes 10 to 20 seconds." |
| T6-03: reading your story | phone | T6-03-1 | PASS | Same. |
| T6-04: questions | desktop | T6-04-1, -2, -3 | PROBLEM (4, 5) | Amount, Ottawa and Testcar are not asked again ("Company's full legal name: Testcar Sales Inc. From your story"). One card asks two things at once: "Has the other party been formally served with the claim, and do you have a completed Affidavit of Service (Form 8A)?" Same "?;" / "?." punctuation in "Still needed". Links run together: "(if you have them)Remove this defendant". |
| T6-04: questions | phone | T6-04-1, T6-04-2 | PROBLEM (4, 5) | Same. |
| T6-05: questions answered | desktop | T6-05-1, -2, -3 | PROBLEM (4) | Answers saved ("I do not know yet", "Saved as "I'm not sure". You can still type an answer."). The kind and served dropdowns stay blank even though "I'm not sure" was saved. "Yes" under Testcar shows no chosen state. |
| T6-05: questions answered | phone | T6-05-1, T6-05-2 | PROBLEM (4) | Same. |
| T6-06: Next step, Your case together | desktop | T6-06-1, T6-06-2 | PROBLEM (2, 5) | Meets the key: "Your claim belongs in Kingston. The Small Claims court office there: Kingston Courthouse (Superior Court of Justice), 5 Court Street, Kingston…". No Form 9A and no $127. But the step itself does not say what a person suing should do with the Ottawa claim. It opens with "The defence can raise the place of trial. The court may also move a trial to another place, but only if the balance of convenience substantially favours it. A party can ask for this by motion, using a Notice of Motion and Supporting Affidavit (Form 15A)." and gives "Form 15A" as "The form", with "The rule for this step: 'The moving party shall obtain a hearing date from the clerk…' r. 15.01 (2)". That points the person to a motion to move the case, which sits uneasily with "belongs in Kingston, no moving fee" (needs source check / owner check). No "What it costs" section. "Serving it on the other side: A defence and most other documents can be served by mail…" is the defendant's wording shown to a plaintiff. "What we have" lists no other party and no right place (Kingston). Amount "$4,000.00" vs the story's "$4,000". |
| T6-06: Next step, Your case together | phone | T6-06-1, T6-06-2 | PROBLEM (2, 5) | Same content. |
| T6-07: Case page | desktop | T6-07-1, T6-07-2 | PROBLEM (1, 4) | "Your side: I started this case (plaintiff)", "Where the case is: Filed in the wrong court or the wrong territorial division", "Amount $4,000.00", "Court office where the claim is filed: Ottawa", "The other party: Testcar Sales Inc. (from your story)". Kingston, where it belongs, is not on the case page. Mixed styles: "Not known yet. Add it" vs "Not known yet Change" (no full stop). |
| T6-07: Case page | phone | T6-07-1 | PROBLEM (1, 4) | Same. |
| T6-08: Case page after a reload | desktop | T6-08-1, T6-08-2 | PROBLEM (1, 4) | Identical to T6-07 (everything kept). |
| T6-08: Case page after a reload | phone | T6-08-1 | PROBLEM (1, 4) | Identical to T6-07 phone. |
| T6-09: Next step after a reload | desktop | T6-09-1, T6-09-2 | PROBLEM (2, 5) | Identical to T6-06; same issues. |
| T6-09: Next step after a reload | phone | T6-09-1, T6-09-2 | PROBLEM (2, 5) | Identical to T6-06 phone. |

### Problems in this story
1. (2) The next step does not tell a person suing what to do about a claim filed in Ottawa that belongs in Kingston. The only action offered is a motion (Form 15A, r. 15.01(2)), opening with "The defence can raise the place of trial…". There is no plain step and no cost. Needs owner or source check against the decision "belongs in Kingston, no moving fee" (T6-06-1/2, T6-09-1/2, phone T6-06-1, T6-09-1).
2. (5) Defendant wording is shown to a plaintiff: "The defence can raise the place of trial", "A defence and most other documents can be served…" (same pieces). This does not hit the key's never-pattern, but it is confusing.
3. (1) Kingston (where it belongs, stated in the story) is not under "What we have" or on the case page. The other party is missing from page 2's "What we have" (T6-06-1, T6-07-1).
4. (5) The status line is a quoted question: "now: "I think the case is in the wrong court or the wrong city — does that matter?"" (every page).
5. (5) One question asks two things: "…formally served with the claim, and do you have a completed Affidavit of Service (Form 8A)?" (T6-04-2).
6. (4) There are two "Continue" buttons. The dropdowns stay blank after "I'm not sure". "?;" punctuation. Links run together. The phone province text is clipped. "$4,000.00" vs "$4,000". "Not known yet. Add it" vs "Not known yet Change".

## 7-defamation-by-private-text

Story: "On September 14, 2025 my uncle's ex-girlfriend Rebecca Testsurname sent a private text message to my father and my uncle saying I stole from her. I have screenshots with her exact words. I asked her to stop and she refused. I want $10,000 for defamation and emotional distress. Nothing has been filed." City Ottawa. Answer key: plaintiff group (Form 7A, $108, 6 months, "Fees as of …") plus defamation group (never "can't confirm", newspaper, broadcast, s. 111, set-off, landlord and tenant). Must show "screenshot". Story's own never-list adds "written notice", "six weeks", "three months", etc.

Phone note: phone T7-04 ("Here is what we understood") and T7-05 ("questions") are the same screen. Phone T7-06 to T7-10 match desktop T7-05 to T7-09.

| Page (code: name) | View | Pieces looked at | Result | What (quote the words you see) |
|---|---|---|---|---|
| T7-01: Page 1, Your case | desktop | T7-01-1 | PASS | "Continue" disabled, with "Add your city or municipality and tell us what happened to continue."; one "How AI is used here" notice. |
| T7-01: Page 1, Your case | phone | T7-01-1 | PROBLEM (4) | Province text clipped: "Ontario (beta — other provinces are added late". |
| T7-02: first-use notice | desktop | T7-02-1, T7-02-2 | PROBLEM (4, 5) | A greyed "Continue" inside "Before you start" and a live green "Continue" below it. |
| T7-02: first-use notice | phone | T7-02-1 | PROBLEM (4) | The same two "Continue" buttons. The story box is scrolled, so its first line ("On September 14, 2025 my uncle's ex-girlfriend") is hidden and the box starts "Rebecca Testsurname sent a private text…". |
| T7-03: reading your story | desktop | T7-03-1 | PASS | "Reading your story… This usually takes 10 to 20 seconds." |
| T7-03: reading your story | phone | T7-03-1 | PROBLEM (4) | The story box is still scrolled past its first line. |
| T7-04: questions (phone T7-04 + T7-05) | desktop | T7-04-1, T7-04-2 | PROBLEM (3, 4) | "Name: Rebecca Testsurname, From your story: Yes / No, that's not right / I'm not sure" (held, good). But it asks cold: "What exact words were said or written?" The story states them ("saying I stole from her") and says the screenshots have "her exact words". "Saving intake…" bar. "(if you have them)Remove this defendant" run together. |
| T7-04/T7-05 | phone | T7-04-1, T7-05-1 | PROBLEM (3) | Same "What exact words were said or written?" question. The two phone pages are identical. |
| T7-05: questions answered (phone T7-06) | desktop | T7-05-1, T7-05-2 | PROBLEM (4) | "I do not know yet" saved for the exact words. "Yes" under Rebecca shows no chosen state. "Plaintiff 1: a person or a company?" left open while "Show me my case" is live. |
| T7-05 (phone T7-06) | phone | T7-06-1 | PROBLEM (4) | Same. |
| T7-06: Next step, Your case together (phone T7-07) | desktop | T7-06-1, -2, -3, -4 | PROBLEM (1, 2, 3, 5, 6) | Key met: "Form 7A — Plaintiff's Claim", "Filing a claim (most people): $108", "Serve the claim within six months after the court issues it", "Fees as of September 30, 2026."; "I have screenshots with her exact words." No newspaper, broadcast, set-off, s. 111, written notice, six weeks or three months. "Whether the words were published in the media: No" (right). Problems: "What was said, and who saw or heard it: Not known yet", though the story states both ("I stole from her"; "my father and my uncle"). No other-party line (Rebecca Testsurname) under "What we have". "$10,000.00" vs "I want $10,000…". "Your court office is the one named at the top of the claim. Which one it is is not recorded yet." (for someone who has not filed). The Deadlines box ("…the last day for this is Tuesday 14 September 2027.") has no source line on screen. Sources list shows repository paths as links: "docs/sources/grant-v-torstar-2009-SCC-61.pdf", "docs/sources/hill-v-church-of-scientology-1995-2-SCR-1130.pdf". "https://www.ontario.ca/laws/statute/02l24" has no verified date. "The law for your situation: … no entry for your situation yet" is followed by "The law for this kind of claim — What the other side may raise", which sets out the defendant's defences (justification, "responsible communication on a matter of public interest … When the statement was published rather than said privately — an online review, a post, a blog…") and ends in a broken sentence: "When the defendant has filed a Defence (Form 9A) disputing the statement itself, not just the amount claimed." Jargon: "impugned words", "onus", "slander requires proof of special damages, unless the words were slanderous per se", "'actual malice' rule from New York Times v. Sullivan". "I have this" sits under "The amount claimed falls within Small Claims Court's jurisdiction". "Saved to your case." shows beside "Count my deadline" before it is pressed. Serving notes cover "a city or town (a municipal corporation)" and "a business that is a corporation" when the claim is against one person. |
| T7-06 (phone T7-07) | phone | T7-07-1, -2, -3 | PROBLEM (1, 2, 3, 5, 6) | Same content and problems. Page is about 9 phone screens long. |
| T7-07: Case page (phone T7-08) | desktop | T7-07-1, T7-07-2 | PROBLEM (1, 3) | "Your side: Bringing the case", "Amount $10,000.00", "Kind of claim: Defamation (libel or slander)", "When it happened: September 14, 2025", "What you have tried to settle it: I asked her to stop and she refused." Problems: no "The other party" line at all (Rebecca Testsurname is missing; story 4's case page has one). "Evidence you have" shows twice ("I have screenshots with her exact words." and "Screenshots with her exact words (from your story)"). "What was said, and who saw or heard it: Not known yet" although the story states it. City Ottawa not shown. |
| T7-07 (phone T7-08) | phone | T7-08-1 | PROBLEM (1, 3) | Same, including both "Evidence you have" lines. |
| T7-08: Case page after a reload (phone T7-09) | desktop | T7-08-1, T7-08-2 | PROBLEM (1, 3) | Identical to T7-07. Everything kept. |
| T7-08 (phone T7-09) | phone | T7-09-1 | PROBLEM (1, 3) | Identical to phone T7-08. |
| T7-09: Next step after a reload (phone T7-10) | desktop | T7-09-1, -2, -3, -4 | PROBLEM (1, 2, 3, 5, 6) | "I have this" on "The words were defamatory" is kept (filled). "Saved to your case." is gone. All T7-06 problems remain. |
| T7-09 (phone T7-10) | phone | T7-10-1, -2, -3 | PROBLEM (1, 2, 3, 5, 6) | Same as desktop; "I have this" kept. |

### Problems in this story
1. (3/1) The story's facts are asked cold and then shown as missing. Page 1 asks "What exact words were said or written?" though the story says "saying I stole from her". Page 2 and the case page then show "What was said, and who saw or heard it: Not known yet", though the story also names who received it ("my father and my uncle") (T7-04-2, T7-06-1, T7-07-1, T7-09-1; phone T7-05-1, T7-07-1, T7-08-1).
2. (1) The other party, Rebecca Testsurname, is missing from page 2's "What we have" and from the case page. There is no "The other party" line at all (T7-06-1, T7-07-1, T7-08-1, phone T7-08-1).
3. (1/4) The case page shows "Evidence you have" twice with different wording (T7-07-1, T7-08-1, phone T7-08-1, T7-09-1).
4. (6, flag for the owner) The person suing's next-step page has a section "What the other side may raise" that sets out the defendant's defences (justification; responsible communication on a matter of public interest). It states law, not a prediction. But CLAUDE.md s. 3 keeps opposing arguments to the strategy feature behind its switch. The public-interest paragraph is about published statements, not a private text (T7-06-3, T7-09-3, phone T7-07-2/3, T7-10-2/3).
5. (5) Broken sentence: "When the defendant has filed a Defence (Form 9A) disputing the statement itself, not just the amount claimed." Defence and 20-day wording is shown to a person suing (T7-06-3, T7-09-3).
6. (5) "The law for your situation: … no entry for your situation yet" is followed by "The law for this kind of claim" (same pieces).
7. (2) The sources list shows repository paths ("docs/sources/grant-v-torstar-2009-SCC-61.pdf", "docs/sources/hill-v-church-of-scientology-1995-2-SCR-1130.pdf") as links a person can not open. "https://www.ontario.ca/laws/statute/02l24" has no verified date. The two-year date "Tuesday 14 September 2027" has no source line by it (T7-06-3/4, T7-09-3/4, phone T7-07-3, T7-10-3).
8. (5) "Your court office is the one named at the top of the claim. Which one it is is not recorded yet." This is said to a person who has not filed yet (T7-06-2, T7-09-2).
9. (5) Jargon a non-lawyer will not follow: "impugned words", "onus", "slanderous per se", "special damages", "'actual malice' rule from New York Times v. Sullivan" (T7-06-3/4).
10. (5) "I have this / I don't have this" buttons sit under legal tests such as "The amount claimed falls within Small Claims Court's jurisdiction" (T7-06-3).
11. (5) The serving notes list a municipality and a corporation for a claim against one person (T7-06-2).
12. (4) Display issues: "$10,000.00" vs "$10,000"; "Saved to your case." shows before anything was saved; two "Continue" buttons; on the phone the province text is clipped and the story box hides its first line (phone T7-02-1, T7-03-1).

## Cross-story notes
- The same faults show on all four stories: two "Continue" buttons on the first-use notice; the phone province text is clipped; "(if you have them)Remove this …" runs together on desktop; the "Yes" on a from-the-story name never looks selected; "Saved to your case." shows beside "Count my deadline" before it is pressed; and "The law for your situation: no entry yet" is followed by "The law for this kind of claim".
- Page 2's "What we have" never has an "other party" line in any of the four stories. The case page has one in stories 4 and 6, inside the claim quote in story 5, and none in story 7.
- Nothing grades the case: no strong/weak, chances or predictions in any piece. The only cat-6 item is the "What the other side may raise" section, flagged under s. 3 above.
- No "undefined", "null", "Error:", spinner left running, or "Not given" seen in any piece.

## Totals
- Stories: 4. Page views reviewed: 76 (desktop 37: 9 + 10 + 9 + 9; phone 39: 9 + 11 + 9 + 10).
- Pieces (screen slices) read: 140 (desktop 81: 18 + 25 + 18 + 20; phone 59: 13 + 19 + 13 + 14). Every listed piece was opened; none failed to load.
- Page views PASS / PROBLEM: 12 PASS, 64 PROBLEM.
- Problems listed (by main category): 39 in all.
  - 1 facts: 7
  - 2 step/guidance: 7
  - 3 asked twice/cold: 1
  - 4 on screen: 9
  - 5 wording: 14
  - 6 grading: 1 (an owner flag, not a prediction)
