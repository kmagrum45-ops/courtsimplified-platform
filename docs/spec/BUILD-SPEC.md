# CourtSimplified: the build specification

Owner: Jason Magrum. Written 22 Dec 2026 from every decision the owner has given.
This is the one description of how the site must work. Every change is built against it.
Nothing here is a suggestion. If a change conflicts with this document, the document wins until the owner changes it.

---

## 1. What the site is

- For people in Ontario with a court matter and no lawyer, on either side (suing or being sued).
- Courts, in build order: **Small Claims, then Family, then Civil.** Family must be ready for real users.
- It guides a person the way a good lawyer guides a client: from where they are now to the end of the case,
  using the court's own terms and plain words.
- It applies the law to the person's own facts (next step, form, rule, deadline, what to prepare).
  It never says whether they will win or whether the case is strong or weak.

## 2. The one rule: one case record, every page reads from it

1. The person tells their story **once**.
2. The site reads it and saves every fact **in one place** (the case record).
3. **Every page reads from that one place.** No page keeps its own copy, asks again, or works it out differently.
4. The person confirms the facts **once**, on "Your case, together", with one button.
5. A fact the person changes anywhere is changed everywhere at once.
6. Each case is completely separate. Nothing from one case ever appears in another.

If any page shows a detail the story gave as missing, asks for it again, or shows it differently from another page,
the site is broken, whatever the tests say.

## 3. Reading the story

**Order of reading:**
1. **Code first, instantly:** postal codes, phone numbers, emails, street addresses (with unit or apartment),
   dollar amounts, dates, and court office names from the official list.
2. **Fast AI reading** (fast model, small output, parts run at the same time; target under 15 seconds):
   - every party: person or company, names, legal name, business or other name ("also known as"),
     address, city, province, postal code, phone, email, over or under 18, representative;
   - every other person: witnesses (saw or heard something), experts (examined and reported),
     contact people (who the person dealt with), businesses involved (towing, rental, repair: never witnesses);
   - every date as its own event, including due dates, finish dates, deadlines in letters, and dated messages;
     "around" dates stay approximate;
   - every amount with what it is (agreed, paid, owed, cost to fix, claimed, interest asked for, interest rate);
   - the kind of claim, the court, the court stage, and the person's side.
   The AI also says **whose** each code-found value is.
3. **Deep work in the background:** the law, checklist, evidence, next step and story fit run while the person is on page 1.
   They never block page 1.

**Rules:**
- Every value must appear in the person's own words, or it is dropped. Nothing invented.
- Quotes shown as "from your story" are the whole sentence the value came from, taken by code, never retyped by the AI.
- Names, addresses, phones, emails and account numbers are replaced with stand-ins before anything reaches the AI;
  code puts the real values back.
- If the story and a box the person typed disagree (e.g. city), the person is asked once which is right. Never chosen silently.
- If the AI is slow or fails, code-found values stay on the page. The page is **never empty**. If the AI service is down
  or out of credit, the page says so plainly and offers "Try again". The story is always saved.

## 4. The pages and what each shows

| Page | Shows |
|---|---|
| Start / story | The story box with "what to include" and a matching example (court and side). |
| Page 1 | Every value read from the story as a line: "label: value (from your story, not yet confirmed)" with Change. Asks **only** what the story did not give. Never an empty box for something the story gave. |
| Your case, together | Every fact once, grouped: You · The other side · Witnesses and others · What happened (oldest first) · Money · Court · Your evidence. One "Yes, this is right". Exact day asked here if only a month was given. |
| Overview | The one full list of case details; the next step (form, fee, where and how to file, how to serve, deadline); the preparation bar; "Check my case file". |
| Timeline | One events record (contacts with the other side are events). Oldest first. |
| Documents | Upload; "Suggest details" (AI reads only when asked); exhibit order and names; exhibit book. |
| Forms | One header line linking to case details; the current step's fee, filing and serving; one line per form; one form open at a time. |
| Drafts | Claim reasons, defence, chronology, affidavit: written from the confirmed record; update when the case changes, keeping the person's edits. |
| Case file | The whole case on one page, from the same record. |

Every page: one main (filled) button for the next thing to do; plain words first, the rule's own words in "Read more";
sources as titled links; lists oldest first; nothing repeated; no page slower than its limit.

## 5. Law and guidance

- Every legal statement comes from the official text (statutes, regulations, rules, court and Ontario government pages),
  quoted word for word with its source. Never from memory.
- A plain sentence first; the official words under "Read more".
- Show only the rules that fit the confirmed facts (e.g. serving a corporation only when the other side is a corporation;
  the Toronto portal only for Toronto).
- Every step of the case is covered: start or respond, serve, defence or default, settlement conference, trial, after judgment
  (collecting or paying), offers to settle, motions.
- **Deadlines:** one owner, one sentence everywhere. Counted from the day of the act or omission the claim is based on
  (Limitations Act s. 5(2)); a later "found out" day is shown as a possible later start, never the counting date.
  The working is always shown.
- Practical help in the site's own words: what evidence to gather and how to get it (quotes, dated photos, reports, records requests).
- "What the other side may say" and strategy live only in the strategy section, behind its switch.

## 6. Forms

- Every box that the record can fill is filled from the confirmed record. Unconfirmed facts never fill a box.
- Every party goes on the form, including second and further plaintiffs or defendants, where the official form puts them.
- Interest: Courts of Justice Act tick and start date, or "agreement at the rate of" with rate and start date, from the record.
- Claim reasons (Form 7A) and defence reasons (Form 9A): numbered first-person paragraphs from the approved frames
  (A1), amounts worked out by code.
- A box left blank always says why, and when it must be written by hand, exactly what to write.
- Signature and date signed are done at filing and shown as a reminder.

## 7. Evidence and documents

- One "Your evidence" section: what the kind of case needs, what the person has (from story and documents), what is missing, how to get it.
- Documents are read by the AI only when the person asks, with stand-ins for personal details.
- Exhibits are named (never just a type), in date order (a document by the day it was made or sent; a record covering a period by its first entry that matters).
- The exhibit book: court heading, parties, index with page numbers, a tab page and stamp for each exhibit, every page numbered. The site says when it is ready.

## 8. The preparation bar

- Label: "How prepared your case is". Always under it: "This shows what you have gathered and filled in, not whether you will win."
- Counts only what applies to the person's current step and side: facts confirmed, evidence items with a document linked,
  boxes to fill by hand on the current step's forms, deadline counted. Same weight each. Orange, yellow, light green, green.
- "Still to do" lists each missing item with one button. Same check as "Check my case file", so they never disagree.

## 9. Never

- Never say or suggest whether the person will win, or that the case is strong or weak.
- Never state law that is not from the official text.
- Never decide for the person: everything is a suggestion they confirm.
- Never ask for something already given. Never lose a detail. Never show an empty page for a story that gave the details.
- Never mix one case's information into another.
- Never delete information: laws, forms, fees, sources, decisions, test fixtures, migrations.

## 10. Speed

- Page 1 filled within 30 seconds of pressing the story button, on desktop and phone.
- No change may make any page slower than its limit.

## 11. How work is done

- One owner for each fact; duplicates are deleted, not patched. Each change is made everywhere the same behaviour appears.
- Legal wording and library entries are approved by the owner (or by the architect on his behalf) before they ship.
- Notices and warnings wording: parked until the owner writes them near the end.
- Features the Law Society hasn't approved stay behind their switches for real users; everything stays within the LSO's rules.

## 12. When something counts as done

**Pass means only this:** stories the site has worked on, plus one fresh story it has never seen, go through every page.
Looking at a picture of each page, a person sees the right details, nothing asked twice, nothing empty, nothing wrong,
and no page over its time limit. If any page fails, the round fails, however many test rows passed.

- **Free regression check on every change:** every page rebuilt from saved real readings; fails if anything that worked before stops working.
- **Paid live runs:** only when the AI reading changes, once per batch, on the full story set plus a fresh story, judged by screenshots.
- **The owner's own test is the final check.** Nothing is called fixed until it passes.

## 13. The story set (all must pass)

T1 (used car, suing) · T2 (sued by a contractor) · T3 (contractor abandoned job, nine documents) · T4 (fence, person defendant with business name) ·
T5 (car repair, corporation, other name, witness, six documents) · F-1 (loan, two defendants, agreed interest rate) ·
S1 (two plaintiffs, company and its owner) · S2 (a business suing) · S3 (person being sued, with claim number) · S4 (company kept a deposit) ·
plus a fresh story for every paid run. Family stories F-family-1 and F-family-2 are added when Family starts.

## 14. Decisions in force

Moved here from `docs/PLAN.md` on 1 Jan 2027 (owner's order: one rule book, this file and `CLAUDE.md`), word for word in
substance, with the date each was made.

- **Side unknown (5 Dec 2026):** never assume a side and never default to plaintiff. Page 1 asks. Page 2 shows only
  side-neutral material until the side is known.
- **Form 10A is the Defendant's Claim (5 Dec 2026).** It belongs among the papers of "I was served" only when what was served
  is a defendant's claim. A defendant served with a plaintiff's claim was served Form 7A and files a Defence, Form 9A; Form
  10A appears for them only as the optional "make your own claim" step.
- **Sign-in only (6 Dec 2026):** a person signs in before any case; only the public content and the one story description
  are open without signing in. No guest cases.
- **Safety first, the halt kept with the case (8 Dec 2026):** the safety check runs before the reading; when it halts the
  intake, the halt stays with the case and the page offers no way on past it.
- **Dates are never assumed (8 Dec 2026):** a date with no year is held as "November 3 (year not given)"; the year is taken
  only when the story gives it for the same events, otherwise it is asked once, on the review page. A numeric date where both
  numbers could be the month is asked once ("Did you mean November 3, 2026 or March 11, 2026?") unless the story makes one
  impossible. A date held to the month reads "March 2026 (day not given yet)" on every page and the day is asked once, on
  page 2.
- **What the AI fills is not the person's fact until they confirm it (9 Dec 2026):** what the AI reads from the story is shown
  as "from your story, not yet confirmed" and becomes the person's answer only when they confirm it on the one review page
  ("Your case, together"). Until then it fills no form box and counts no deadline; a value the person typed or confirmed is
  never overwritten by the reading. A date the reading works out ("the day before") is shown as worked out, with its quote,
  and no deadline is counted from it until confirmed.
- **"Amount paid" (9 Dec 2026):** the amount the person paid is labelled "Amount paid" and shown with the story's sentence it
  comes from.
- **The AI is a reader of the same case file as every page (9 Dec 2026):** what the AI is told (its facts, prompt and chat
  context) is one of the places in every places list; a fact is not done while the AI can say something different from the
  page.
- **Each story is its own visitor in a full run (11 Dec 2026):** the site allows 30 readings per visitor per clock hour, so the
  journeys spec gives each story its own test address (`ownVisitor`). A story that stalls at the reading only in a full run
  points here first.
- **CI is the truth for suites:** some suites fail on a Windows checkout and on `main` alike (environment); a local red is not
  a regression until the same suite is run on `main`.

---

## Appendix A: story texts and expected values (F-1, S1–S4)

T1–T5 texts and expected values are already in the repo's live-run fixtures. The five below are added here so the set is complete.

### F-1 (loan, two defendants, agreed interest rate)
"My name is TEST Omar Haddad. I live at 47 TEST Princess Street, Unit 2, Kingston, Ontario K7L 1A8. My phone is 613-555-0144 and my email is omar.haddad@test-mail.example. I am an individual, over 18, with no lawyer or representative.
I am suing two people, a married couple: TEST Brandon Hughes and TEST Kayla Hughes. They both live at 310 TEST Bath Road, Kingston, Ontario K7M 4X6. Brandon's phone is 613-555-0156 and his email is brandon.hughes@test-mail.example. Kayla's phone is 613-555-0157 and her email is kayla.hughes@test-mail.example. They are both over 18.
I lent them money to help them pay for a car. On Monday, March 2, 2026, I sent them $4,000 by e-transfer, and on Friday, March 20, 2026, I sent another $2,500 by e-transfer, $6,500 in total. On March 2, 2026, they both signed a handwritten note promising to repay the full $6,500 by Friday, July 31, 2026, with interest at 5% per year. My sister, TEST Leah Haddad, of 15 TEST Union Street, Kingston, Ontario K7L 2N7, phone 613-555-0182, was there when they signed it.
They paid me back $1,000 by e-transfer on Friday, May 15, 2026. They paid nothing by July 31, 2026, so $5,500 is still owed. On Tuesday, August 4, 2026, Brandon texted me: 'We know we owe you the $5,500, we'll pay when we can.'
On Tuesday, September 8, 2026, I sent them a demand letter by registered mail asking for $5,500 plus interest by Friday, September 25, 2026. Canada Post shows it was delivered on Friday, September 11, 2026. They never replied and have paid nothing more.
I want $5,500 plus interest at 5% per year from July 31, 2026 as the note says, and my court costs. I have not filed anything yet. I want to file at the Small Claims Court in Kingston, where we all live."
Expected: plaintiff Omar Haddad (person, full address incl. Unit 2, phone, email); TWO defendants, each a person with own phone and email, same address; witness Leah Haddad with address and phone; events Mar 2, Mar 20, May 15, Jul 31 (due, unpaid), Aug 4 (text), Sep 8, Sep 11, Sep 25; amount $5,500 = $6,500 − $1,000; Form 7A lists both defendants; interest "agreement at the rate of" 5% from July 31, 2026; court Kingston; limitation counted from July 31, 2026.

### S1 (two plaintiffs; company and its owner)
"We are TEST James Porter and TEST Linda Porter, a married couple living at 22 TEST Maple Drive, Oshawa, Ontario L1G 3T4 (James 905-555-0131, james.porter@test-mail.example; Linda 905-555-0132, linda.porter@test-mail.example). We are over 18 and have no lawyer. We are suing TEST Northwood Pools Ltd., a corporation at 400 TEST Simcoe Street North, Oshawa, Ontario L1G 4S9 (905-555-0190, sales@northwoodpools-test.example), and its owner TEST Gary Northwood, who signed our contract personally, of 18 TEST Lakeview Road, Whitby, Ontario L1N 5R2 (905-555-0191). On March 9, 2026, we signed a contract to install an inground pool for $42,000 and paid a $9,000 deposit by bank draft that day. Work was to start by May 15, 2026. Nobody came. On June 1, 2026, we emailed asking for our deposit back; Gary replied on June 3, 2026 that the deposit was non-refundable. The contract says the deposit is refundable if work does not start by May 15. We sent a demand letter by registered mail on July 6, 2026, delivered July 8, 2026; no reply. We want our $9,000 back, interest under the Courts of Justice Act from May 15, 2026, and costs. Nothing is filed yet. We want to file in Oshawa."
Expected: TWO plaintiffs (each with own phone and email, same address); TWO defendants (a corporation with address/phone/email, and a person with his own address and phone); events Mar 9, May 15 (start date passed), Jun 1, Jun 3, Jul 6, Jul 8; amount $9,000; interest Courts of Justice Act from May 15, 2026; court Oshawa; limitation from May 15, 2026.

### S2 (a business suing)
"I am TEST Maria Lopez and I run a cleaning business under the name TEST Greenleaf Cleaning; it is not a corporation. My business address is 75 TEST Dundas Street West, Unit 5, Toronto, Ontario M5G 1Z8, phone 416-555-0140, email maria@greenleaf-test.example. I am over 18, no lawyer. I am suing TEST Carter Property Management Inc., 1200 TEST Bay Street, Suite 900, Toronto, Ontario M5R 2A5, phone 416-555-0195, email accounts@carterpm-test.example. I dealt with their property manager, TEST Alex Carter. I cleaned their buildings under a written agreement dated January 5, 2026. Invoice 1041 for $2,400 was due April 30, 2026 and invoice 1052 for $1,850 was due May 31, 2026. Neither was paid. Alex emailed on June 10, 2026 that they would pay 'soon'. I sent a demand letter by email and registered mail on July 2, 2026, delivered July 6, 2026. I want $4,250, interest under the Courts of Justice Act from April 30, 2026, and costs. Nothing filed yet; I want to file in Toronto."
Expected: plaintiff Maria Lopez, person carrying on business as TEST Greenleaf Cleaning (also known as), address with Unit 5, phone, email; defendant a corporation with Suite 900 address, phone, email; contact Alex Carter; events Jan 5, Apr 30 (due), May 31 (due), Jun 10, Jul 2, Jul 6; amount $4,250 = $2,400 + $1,850; interest from April 30, 2026; court Toronto; limitation from April 30, 2026 (earlier due date); Toronto filing portal shown.

### S3 (the person being sued)
"My name is TEST Daniel Wong, 9 TEST Oak Crescent, Hamilton, Ontario L8S 2B7, phone 905-555-0161, email daniel.wong@test-mail.example. I am over 18 and have no lawyer. On November 2, 2026, I was handed a Plaintiff's Claim, claim number SC-26-00412, from the Small Claims Court in Hamilton. The plaintiff is my neighbour, TEST Paula Grant, of 11 TEST Oak Crescent, Hamilton, Ontario L8S 2B7, phone 905-555-0162. She claims $3,200 because a branch from my maple tree fell on her garage roof on August 14, 2026. That night there was a severe windstorm; Environment Canada issued a wind warning that day. An arborist, TEST Sam Patel of TEST Hamilton Tree Care, inspected the tree on June 2, 2026 and wrote that it was healthy. I don't think I owe her anything. I want the claim dismissed."
Expected: side = person being sued (defendant) Daniel Wong with full details; plaintiff Paula Grant with address and phone; claim number SC-26-00412; court office Hamilton (from the claim, not asked); served November 2, 2026; amount claimed $3,200; expert Sam Patel, TEST Hamilton Tree Care; events Jun 2, Aug 14, Nov 2; "what you want": the claim dismissed; next step: Defence (Form 9A) with the 20-day deadline counted from November 2, 2026 by the deadline owner; Form 9A filled with both parties, the claim number and the court.

### S4 (a company kept a deposit)
"My name is TEST Aisha Khan, 300 TEST Richmond Street, Apartment 12, London, Ontario N6A 3K4, phone 519-555-0145, email aisha.khan@test-mail.example. I am over 18 and have no lawyer. I am suing TEST Lakeshore Event Hall Inc., 880 TEST Wellington Road, London, Ontario N6C 4R4, phone 519-555-0196, email bookings@lakeshorehall-test.example; I dealt with their manager, TEST Rachel Moore. On February 10, 2026, I booked the hall for my wedding on September 12, 2026 and paid a $5,000 deposit by credit card. On August 1, 2026, Rachel emailed that the hall had double-booked and cancelled my date. She refused to return the deposit. I had to book another hall for $1,200 more. I sent a demand letter by registered mail on August 20, 2026, delivered August 24, 2026; no reply. I want $6,200 ($5,000 deposit and $1,200 extra), interest under the Courts of Justice Act from August 1, 2026, and costs. Nothing filed; I want to file in London."
Expected: plaintiff Aisha Khan with Apartment 12 address, phone, email; defendant a corporation with address, phone, email; contact Rachel Moore; events Feb 10, Aug 1, Aug 20, Aug 24 (and Sep 12 as the booked date); amount $6,200 = $5,000 + $1,200; interest from August 1, 2026; court London; limitation from August 1, 2026.
