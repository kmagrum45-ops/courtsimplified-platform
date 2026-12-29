# Places: the daily AI spending limits (owner, 29 Dec 2026, item 1)

## The fact

The owner's order: keep $4 a day per person and $6 a day per address; raise the whole-site limit from $10 to $50 a day;
exempt the production test account from the per-person and per-address limits by its user id from an environment
setting (never typed in the code); log which limit refused; when the whole-site limit refuses, the page says plainly the
site is busy today (new words on the needs-review list), not the per-person words.

## Every place

Worked out (one owner): src/lib/security/aiSpendLimit.ts.
- DEFAULTS (line 58): "site-daily" 10 becomes 50; the header comment (line 13) with it.
- bucketsFor (line 239): the buckets a call counts against. An exempt user id (env AI_LIMIT_EXEMPT_USER_IDS, a comma list:
  the test account and the owner's own account, owner 29 Dec 2026) counts toward NO total, not the person's day or hour,
  the address's day or the site's day. Its only bucket is its own spend record, `$x:<id>:<day>` in ai_rate_limits,
  added to and never read as a limit (checkAiSpend skips it). aiSpendGate (line 434) logs each exempt call's cost,
  never the id.
- aiSpendGate (line 371): a refusal now logs its kind ("AI limit reached: site-daily"), never a user id, address or words.
- spendExempt (line 207) is unchanged: it is the whole-call exemption outside production; the new one is narrower and
  holds on production too, by the owner's order.

Stored: the ai_rate_limits table rows (bucket keys `$s:`, `$v:`, `$u:`, `$h:`); the cookie cs_ai_limit ("<kind>|<until>").
Unchanged.

Shown (one owner of the words): src/lib/security/limitWords.ts limitWordsFor (line 81), read by AiLimitReached
(aiSpendLimit.ts:323) and, through limitNoticeWords (line 93), by app/_components/AiLimitNotice.tsx:20 (the banner in the
shared layout). "site-daily" gets its own words (SITE_BUSY_WORDS); the person's and address's day keep AI_LIMIT_WORDS; the
hour keeps its own. Page 1's reading failure line (app/api/case/understand/route.ts logAiFailure) names AiLimitReached and
now also the kind, through src/lib/logging/aiFailureLog.ts aiErrorCodeOf (line 30), which now reads the
error's "kind" as its safe code ("code site-daily").

Settings (Vercel, production): AI_SITE_DAILY_USD, AI_USER_DAILY_USD, AI_IP_DAILY_USD, AI_USER_HOURLY_USD are set there
(vercel env ls production, 29 Dec 2026). The code default does not reach production while AI_SITE_DAILY_USD is set: the
owner asked Claude to set it (29 Dec 2026): AI_SITE_DAILY_USD=50 and AI_LIMIT_EXEMPT_USER_IDS (the test account's id; the owner's own id added when known) are
set on production, stored as Secret (they cannot be read back). The first spending check in each server instance logs
limitSettingsLine (aiSpendLimit.ts): the four amounts and how many accounts are exempt, never an id, so the production
log shows what it read.

Count: 2 source files (aiSpendLimit.ts, limitWords.ts), 1 failure-log line (aiFailureLog.ts), 1 suite (test:ai-spend-limit),
1 wording row.

## How searched

- grep "site-daily|AI_SITE_DAILY_USD|AI_LIMIT_WORDS|limitWordsFor|limitNoticeWords|AiLimitReached" in app, src, scripts.
- grep the words the person sees: "today's limit for AI help", "AI help is back".
- vercel env ls production for the four limit variables.

## Owner

src/lib/security/aiSpendLimit.ts (limits and buckets) and src/lib/security/limitWords.ts (the words).
