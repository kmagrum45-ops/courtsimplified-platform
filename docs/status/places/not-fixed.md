# Found and not fixed: the running list

Every place that a places list found showing a fact wrongly, or able to, and that is not fixed yet. Started 5 Dec 2026
at the site owner's request. An entry leaves only when its fix is merged, and then it is marked fixed with the PR. Checks
that hold a declared not-fixed list (`test:time-ran-out`) fail when an entry here is fixed but still listed there, or
the other way round. The two stay in step.

Each entry gives:
- where it shows (file:line);
- what is wrong;
- why it is not fixed yet;
- what decides it.

## 1. Where the case is: the start answers (rows 18 to 20 of #649's places list)

Owner's decision, 5 Dec 2026: option (a), the person's own question, which states no time.

| # | Where it shows | What is wrong | State |
|---|---|---|---|
| 18 | Civil intake "Case stage" box, `app/builder/_components/CivilIntake.tsx:1036` | showed "Served with a claim, time to defend still running" with no counted days to check it against | fixed on branch `fix/start-stage-question` (open until merged) |
| 19 | Family intake "Case stage" box, `app/builder/_components/FamilyIntake.tsx:1035` | the same | fixed on branch `fix/start-stage-question` (open until merged) |
| 20 | The review list's "Case stage" answer, `src/lib/case-system/intakeReview.ts:149` | the same | fixed on branch `fix/start-stage-question` (open until merged) |

## 2. Steps whose words state a time (found 5 Dec 2026 while fixing rows 18 to 20)

The check over every step on the map (`test:time-ran-out`, `TIME_WORDS_NOT_FIXED`) found 11 steps whose words state that
a time ran out or was missed.

### 2a. The three time-missed steps the map links: the person's own question says it

| Step | The question (what the start answers now show) |
|---|---|
| `defendant:defence-period-expired-not-yet-noted` (Small Claims) | "I missed the 20 days — is it too late to defend myself?" |
| `civil:defendant:defence-period-expired-not-noted` (Civil) | "I missed the time to file my defence — is it too late?" |
| `family:respondent:answer-time-missed` (Family) | "I missed the deadline to answer — can I still take part in my family case?" |

**What is wrong:** option (a) assumed the person's question states no time. For these three it does. If the person picks
one but the counted day has not passed, the start answers echo "I missed…" while the card says "The 20 days end on …".

**What decides it (owner):**
- (i) keep the question, since it is the person's own words about their own case;
- (ii) reword the three questions to state no time;
- (iii) give the start answers the counted day.

### 2b. Five steps whose title states a counted time, with nothing tying it to the dates

| Step | Title shown, on every page that names the step, the next-step card included |
|---|---|
| `plaintiff:defence-period-expired-no-defence` (Small Claims, the person suing) | "Defence period expired, no defence filed" |
| `family:applicant:no-answer-filed` (Family) | "Answer period expired, no answer filed" |
| `plaintiff:six-month-service-window-expired` (Small Claims) | "The six-month service window has run out" |
| `family:both:motion-to-change-response-time-missed` (Family) | "Time to respond to a motion to change has run out" |
| `before-filing:limitation-period-may-have-passed` | "The limitation period may have expired" |

Five more were found by the dates and deadlines places list (5 Dec 2026). The check missed them until its words included
a plain "running" and "passed":

| Step | Title |
|---|---|
| `plaintiff:served-awaiting-defence` (Small Claims, the side that served) | "Served, defence period running" |
| `civil:plaintiff:served-awaiting-defence` (Civil, the side that served) | "Claim served, time for defence running" |
| `family:applicant:served-waiting-for-answer` (Family, the side that served) | "Application served, answer period running" |
| `family:both:responding-to-a-motion` (Family) | "Served with a motion, response time running" |
| `civil:before-filing:limitation-period-may-have-passed` (Civil) | "The limitation period may have passed" |

Example: a Small Claims plaintiff 32 days after serving still reads "Served, defence period running".

**What is wrong:** this is the same fault as story 17, in ten more steps. The title says the time has run out, and
nothing compares it with the case's dates. #649 linked only the four running steps.

**Why not fixed yet:** they are part of the dates and deadlines places list, which comes first in the owner's harm order.
They get fixed through that list, not one by one.

### 2c. Three steps about something the person says happened

`both:missed-settlement-conference`, `both:missed-trial`, `family:both:missed-or-unconfirmed-conference`.

**State:** checked, and listed so the list is complete. Nothing is counted for these, so there is no date for them to
disagree with. They name an event the person reports.

## 3. Places the #649 search missed (found by the step places list, 5 Dec 2026)

#649 said every page that names the step goes through the dated line. These two do not, and the check had a hole.

| Where | What is wrong |
|---|---|
| The builder overview's "Current stage", `app/builder/page.tsx:2321` | It shows the bare step title, `findStage(...)?.title`, with no dates, so it can say "still running" after the days have passed. |
| The dashboard's "Court stage", `app/dashboard/page.tsx:173` and `:183-186` | It loads each case without the start answers, where the day served is kept. So the dated line has no day served, and the old title still shows after the days have passed. |
| The check itself, `test:time-ran-out` | Its search for a bare `findStage(...).title` stops at the first closing bracket. It cannot see a title read from an expression with brackets inside it, which is why it missed `page.tsx:2321`. |

**Why not fixed yet:** found while writing the places lists. Per the owner's order of 5 Dec, no more fixes land before
the owner has read the lists. These go through the step and dates lists.
