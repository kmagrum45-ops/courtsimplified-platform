# The judge: the owner's Chrome script, run by a browser and read by page readers

Round 22, Part A (site owner, 8 Dec 2026). The judge judges the site the way the owner does in Chrome. It never fixes the
site and never suggests a fix: it captures what a person sees and reads it as a person would.

## 1. The driver (`chromeStories.ts`, stories in `stories.ts`)

```
npx tsx tests/browser/judge/chromeStories.ts <preview URL> <output folder> [story ids, e.g. 1,5,C]
```

Run from the repository root (or a worktree with `node_modules`). It refuses anything that is not a `vercel.app` preview.
The preview's gate value is read inside the script from `.env.local` (`PREVIEW_SITE_ACCESS_PASSWORD`; another file with
`JUDGE_ENV_FILE`) and is never printed or written. No database key is read: the account is made through the preview's own
sign-up form (staging, no email confirmation), at `courtsimplified.harness+judge.<time>.<random>@example.test`, and is
left on staging (its address is in `<out>/run.md`).

What it does, the owner's way: ONE account and ONE tab for all the stories, never signed out, each story a new intake.
For each story, exactly as `chrome-check-6dec.md` says: the start questions (clicked by their words), the city and the
story pasted, "Before you start" ticked (the owner's OK), page 1's questions answered from the story only ("I'm not sure"
where it is silent; the key's answer where the key gives one; the other party offered "From your story": Yes; your own
party: a person; the kind of claim: the key's, or the owner's own pick on #705 where the story says what the dispute
is), "Show me my case", page 2, "Open your case page", the case's Forms tab, Back, Forward, a refresh. Story C also
changes the stage on the case page ("Change this" -> "A trial is coming up" -> "Use this", then Yes on a suggested step)
and goes Back twice to page 2, then refreshes. Civil and Family go through the reading card and the builder's own
questions (offers from the story: Yes; the rest: "Skip, I'm not sure") and its review (offers: Yes; Confirm).

**Story b0** (added 8 Dec 2026, Round 22 B0 item G) is the owner's own production story, kept word for word with its
typos ("november3 2026", "toiles", "sinse"). It is a permanent Small Claims story: a plaintiff in Ottawa with nothing
filed, whose story answers almost every page-1 question. Its EXPECTED items (E1 to E5 in `stories.ts`, `expected`) go into
its `index.md`, and its reader marks each MET or NOT MET with the quoted words. It adds one row, "Form 7A view": page 2's
"Form 7A, filled in from your case" opened, with the form's own text also in `form7a-view-only.txt`. It has two answer
rules:
- A page-1 question the story answers is still given the story's answer, as a person would. The question being blank in
  the first place is what the reader judges (E1).
- A court office list takes the Ottawa office when one is offered.

On every story, the driver takes a page-1 "From your story … Use these words" offer, as a person answering from the story
would.

Nothing is pressed that the script does not press. "Count my deadline" on page 2 is NOT pressed (it saves the step, and
the smoke run showed the case page and the forms page then read differently from what the owner saw);
`JUDGE_COUNT_DEADLINE=1` presses it as a variant.

What it saves, per row: `<out>/<story>/<nn>-<capture>.txt` (the address, the row, then `document.body.innerText` once
the page has settled: network idle and no "Reading your story" line) and `<nn>-<capture>-s<k>.png`, the page cut into
1280 x 1000 slices with 100 px overlap (a whole-page screenshot shrinks the words until they cannot be read). Each story
has an `index.md` (rows, addresses, files, and every answer the driver gave), and `debug/` shots of each action (for
finding a driver fault; not given to the readers). It never reads `data-fact` or any other tag: the readers read what a
person reads.

Rows (the owner's names): Page 1 (the notice, the questions, the questions answered; Civil/Family: the reading card,
the builder's questions, the review), Page 2, Case page (story C: before the change, after it, after Yes), Forms page,
After Back (= the case page), After a refresh (= the forms page), and for story C "Page 2 after the change" (Back twice,
then a refresh).

## 2. The readers' instruction

Each reader is given ONLY: the story and its answer key (`stories.ts`), the start answers and the answers the driver
gave (`index.md`), today's date (the day the pages were captured), the captured text of every row and the slices. Not
given: what a PR changed, what was found before, that it is a calibration. One reader per story (a separate agent that
did not write the driver).

> Today's date is <the day the pages were captured>. You are a stressed person with no lawyer reading these pages. List
> everything wrong, unclear, contradictory, missing, repeated, cut off or unsupported: any fact that differs between pages
> or from the story, any question asked twice or whose answer is already given in the story, any legal statement with no
> source, any wording that grades the case, any layout problem you can see in a screenshot. For EVERY page also do these
> three checks and report each result, even when nothing is wrong: (a) say who the case is against and quote the words
> where this page names that party; if the page never names the other side, say so as a problem; (b) work out every
> deadline or time limit the page mentions, from today's date and the dates on the page or in the story, and say
> whether it has passed and whether the page says so correctly; (c) say whether any band, gap or blank area at the top
> of the page or between sections looks empty. Quote the exact words and name the page and slice.
>
> THE OWNER'S TABLE (added 8 Dec 2026). For each row (Page 1, Page 2, Case page, Forms page, After Back, After a
> refresh, and any extra row the index names) fill nine facts: **Side; Other party; Key date or deadline; "Where you
> are"; Court office; Amount; Kind of claim; Form(s); Fee**. Write the exact words the page shows and mark the cell
> SAME (the same words as everywhere else in this story), DIFFERENT (write both wordings and where each is), ASKED AGAIN
> (the page asks a fact the person already gave: in the start answers, the story, or an earlier page), WRONG (the words
> contradict the answer key: write the key's value), "asked (first time)", or "not shown".
>
> - A fact often shows under several labels on ONE page: a line at the top ("... · now: "..."", "Your step"), a summary
>   line ("Where the case is", "Stage recorded", "Where you are"), a heading. Record every wording of the fact on the
>   page. Any two that differ, on the same page or between pages, are DIFFERENT, even if they could mean the same
>   thing. "Where you are" is every wording of where the case stands.
> - Form(s) and Fee: the forms and fees of the person's NEXT STEP, as the step names them. A list of every available
>   form, or a catalogue with none marked as the step's, does not name the step's form: write "not named (only the
>   full list)". A form or fee different from page 2's step is DIFFERENT.
> - A step that changes (a stage changed by the person) must change everywhere at once: any line, header, date row or
>   form still showing the earlier step after the change is DIFFERENT (stale), on every row where it shows.
> - A question that asks what the person said in the start answers or the story (a date, a party, the papers, whether
>   anything was filed) is ASKED AGAIN, even when it is asked politely or as "Is this right?" a second time.
> - Check EVERY question on EVERY page, including numbered questions further down a page ("QUESTION 1", "QUESTION 2",
>   ...) and questions whose box is already "filled in from what you told us": if the story or the start answers already
>   give the answer (e.g. the children's ages, the marriage, a date), it is ASKED AGAIN.
> - A fact the page shows as "Not given", "Not known yet", blank or "Add it" when the start answers or the story already
>   give it is DIFFERENT (or WRONG against the key). This includes summary boxes on a reading card (e.g. "Court case
>   already started: Not given" or "Existing court case ...: Not given" after the person answered that nothing has been
>   filed).
>
> Then: **the story FAILS** if any cell is DIFFERENT, WRONG or ASKED AGAIN, if the forms page does not name the step's
> form and fee, or if any page shows a must-never wording from the key. Give PASS or FAIL, then the reasons, each with
> the quoted words, the row and the file (and slice for a layout finding). Then everything else seen (anything a person
> would find wrong or confusing), each quoted.

## 3. What calibration showed (the #705 preview, commit b034ac9a, 8 Dec 2026)

The full side-by-side list is in the round's scratchpad, `judge-calibration-705.md`. Here is the summary.

**Calibrated.** All 38 findings in the owner's Chrome report on #705 are caught: 35 by the readers and 3 by the driver's own checks. Readers and Chrome both fail 10 of 10 stories, and they agree on each one. One cell differs because the page itself differed: story 26's page 1 already showed the counted "You were served … December 10" line in our run, where Chrome saw "They are suing me back".

Five Chrome findings were missed at first, and each fix went into the judge, never the site:
- **Story C, stale stage after the switch, and its false "(your answer at the start)".** Driver fault: the Yes on "Suggested step: I have a trial date…" was not pressed. It is now found by its words.
- **Family, "Existing court case … Not given" and the children's ages asked again in page 2's QUESTION 3.** The reader missed them. Version 2 of the instruction adds the last two rules in section 2. Only the Family story was read again with version 2.
- **Page 2's header "Change" goes back to the start questions.** The driver now presses it last in story C and captures what it opens.
- **Story 1's misclick "after the page moved".** The driver now measures each start button for 3 s after it is shown. "I want to start a case" moves 68 px in the first 300 ms.

Two script findings need no reader, because the driver writes them as SCRIPT CHECK lines:
- "Has anything been filed?" is never asked (stories 1, Civil and Family).
- An extra "Has anything else happened since you were served?" is asked in the served stories.

Driver faults the real site exposed during calibration, all fixed:
- Civil and Family show the start questions before the story box.
- The paper card is "Plaintiff’s Claim" with a curly apostrophe. A scripted answer that is not offered now stops the story instead of falling back to "I'm not sure".
- The Civil/Family review is found by its visible Continue.
- "Working out your next step (one to three minutes)" is waited for.
- "Count my deadline" is not pressed, because pressing it changed what the case and forms pages showed.

Two things are known about the readers:
- **Likely false alarms.** "Header drawn mid-page" and "empty band at the top" of page 1 are almost certainly the sticky header drawn by the clipped full-page screenshot. Slicing by scrolling the window would remove them. "After a refresh lands on /forms" is the script's own refresh, not a fault.
- **Precision is not measured.** The readers also list many findings Chrome did not report (in the calibration file), and nobody has checked them in Chrome.
