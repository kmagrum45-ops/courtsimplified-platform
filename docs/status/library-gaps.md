# Library gaps waiting for the owner's approval

A step whose card needs an entry the library does not hold shows "This card doesn't list ... yet". The rule (owner, 3 Dec 2026, decision 3): show only reviewed entries; list each missing one here for the owner to approve. Nothing below is shown to anyone until approved.

The library file is `src/lib/content-library/nextStepPractical.ts`. Each entry, once drafted, is matched word for word against the official text (CLAUDE.md s. 2).

| # | Step (stage map id) | Found | What the card lacks today | Where the answer must come from |
|---|---|---|---|---|
| L1 | `plaintiff:served-awaiting-defence`: the person suing has served the claim and is waiting for the defence | 3 Dec 2026, story 21 (cause A), preview jgif9y719, `T21-06-2` | **Fee:** the entry is `fees: []`, so the card says "doesn't list the fee". **How to serve:** the entry is `serve: null`. The card already names Form 8A (Affidavit of Service) and Form 9B (Request to Clerk). | The fee schedule, O. Reg. 332/16 s. 1 (2): whether filing an affidavit of service, or a request to note in default, carries a fee. The Rules of the Small Claims Court, O. Reg. 258/98: r. 8 for how and what is served at this step; r. 11.01 for noting in default. |
| L2 | `plaintiff:defendant-noted-in-default`: the defendant has been noted in default | 3 Dec 2026, story 11 (cause A) | **How to serve:** the entry is `serve: null`. Its fees ("sc-default", "sc-motion", "sc-trial") and forms (11B, 15A, 9B) are listed. | O. Reg. 258/98 r. 11 (default proceedings) and r. 8 (service). |

**Not filled from memory.** If the owner approves, each entry is drafted from the corpus copy of the regulation or rule, quoted word for word, marked "needs review", and reviewed by a separate agent, as with every library entry.
