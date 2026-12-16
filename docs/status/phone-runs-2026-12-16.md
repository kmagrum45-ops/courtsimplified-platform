# Every "phone" live run since the phone input was added (11 Dec 2026, #734), and its real width

Site owner, 16 Dec 2026: "Check every 'phone' run's viewport since the phone project was added (list the runs and their real widths)."

How this was found: every run of `courtsimplified-acceptance.yml` since 11 Dec (238), each one's log line "viewport: …; spec: …" read with `gh api --allow-escape-sequences .../jobs/<id>/logs`. Artifacts are kept 3 days, so the width of each spec was measured from the screenshots still on hand with `scripts/browser/phoneWidths.ts` (the image's own header):

| Spec | Real width | Measured on |
|---|---|---|
| small-claims-journeys | **390 px** (set by hand in the spec, 390 x 844, since #629) | runs 49858781339 (62 screens) and the a2 phone run on 0932dc95 (59 screens): every image 390 px |
| dates (`dates-live.spec.ts`) | **1280 px** (Playwright's default window: the spec never read LIVE_VIEWPORT) | runs 49836397408 (#823, 7 screens) and 49847088068 (#825, 11 screens): every image 1280 px |
| evidence (`evidence-live.spec.ts`) | **1280 px** (the same) | run 49826830090 (15 screens): every image 1280 px |

So **20 of the 71 phone runs (8 dates, 12 evidence) were not phone runs at all**; the 51 journeys runs were at 390 px, a phone's width, but without a phone's pixel ratio or user agent.

Not counted: 13 runs from before #734 (no viewport input existed) and 7 runs cancelled before the run step printed its viewport (unknown).

| Run | Started (UTC) | Branch | Result | Spec | Real width |
|---|---|---|---|---|---|
| 48825783148 | 2026-12-11T16:30 | ci/vercel-costs | success | small-claims-journeys | 390 px |
| 48843048827 | 2026-12-11T18:03 | fix/story15-numeric-date | failure | small-claims-journeys | 390 px |
| 48872966853 | 2026-12-11T20:50 | feat/feature-switches | failure | small-claims-journeys | 390 px |
| 48890396833 | 2026-12-11T22:35 | fix/story15-two-readings | failure | small-claims-journeys | 390 px |
| 48916710001 | 2026-12-12T02:02 | fix/case-file-one-record | failure | small-claims-journeys | 390 px |
| 48919490907 | 2026-12-12T02:29 | fix/case-file-one-record | failure | small-claims-journeys | 390 px |
| 48926784335 | 2026-12-12T03:44 | feat/kind-short-names | failure | small-claims-journeys | 390 px |
| 48929346627 | 2026-12-12T04:11 | feat/kind-short-names | failure | small-claims-journeys | 390 px |
| 48955686159 | 2026-12-12T09:04 | feat/key-dates-every-date | failure | small-claims-journeys | 390 px |
| 48960020219 | 2026-12-12T09:52 | feat/conference-time | failure | small-claims-journeys | 390 px |
| 48965865384 | 2026-12-12T10:56 | fix/when-happened-not-served | failure | small-claims-journeys | 390 px |
| 48968218977 | 2026-12-12T11:22 | fix/when-happened-not-served | failure | small-claims-journeys | 390 px |
| 48970277616 | 2026-12-12T11:45 | fix/when-happened-not-served | failure | small-claims-journeys | 390 px |
| 48972706746 | 2026-12-12T12:11 | fix/when-happened-not-served | cancelled | small-claims-journeys | 390 px |
| 48973281789 | 2026-12-12T12:18 | fix/when-happened-not-served | cancelled | small-claims-journeys | 390 px |
| 48973686568 | 2026-12-12T12:22 | fix/when-happened-not-served | cancelled | small-claims-journeys | 390 px |
| 48974021736 | 2026-12-12T12:26 | fix/when-happened-not-served | failure | small-claims-journeys | 390 px |
| 48977061888 | 2026-12-12T12:58 | fix/when-happened-not-served | failure | small-claims-journeys | 390 px |
| 48986014846 | 2026-12-12T14:32 | fix/side-wording | failure | small-claims-journeys | 390 px |
| 48990541464 | 2026-12-12T15:17 | fix/one-count-owner | failure | small-claims-journeys | 390 px |
| 48994897281 | 2026-12-12T16:01 | fix/read-uploads | failure | small-claims-journeys | 390 px |
| 49013590932 | 2026-12-12T19:01 | fix/family-conference-forms | failure | small-claims-journeys | 390 px |
| 49042905537 | 2026-12-12T23:56 | fix/read-photos-and-scans | cancelled | small-claims-journeys | 390 px |
| 49044901962 | 2026-12-13T00:18 | fix/read-photos-and-scans | failure | small-claims-journeys | 390 px |
| 49050913710 | 2026-12-13T01:24 | fix/limitation-sentence | failure | small-claims-journeys | 390 px |
| 49054783429 | 2026-12-13T02:08 | fix/reading-month-range-years | failure | small-claims-journeys | 390 px |
| 49088590976 | 2026-12-13T08:43 | feat/document-types-and-date-range | failure | small-claims-journeys | 390 px |
| 49089971617 | 2026-12-13T08:58 | content/kind-neutral-names | failure | small-claims-journeys | 390 px |
| 49095843512 | 2026-12-13T10:01 | cleanup/credibility-engine | failure | small-claims-journeys | 390 px |
| 49102759715 | 2026-12-13T11:15 | cleanup/types-only-engines | failure | small-claims-journeys | 390 px |
| 49104485359 | 2026-12-13T11:34 | fix/reading-month-day-in-quote | failure | small-claims-journeys | 390 px |
| 49109301291 | 2026-12-13T12:25 | cleanup/dormant-library-chat | failure | small-claims-journeys | 390 px |
| 49111133652 | 2026-12-13T12:44 | feat/communication-log-add | failure | small-claims-journeys | 390 px |
| 49113022235 | 2026-12-13T13:04 | fix/reading-time-range | failure | small-claims-journeys | 390 px |
| 49114906847 | 2026-12-13T13:22 | feat/story-other-party-address | failure | small-claims-journeys | 390 px |
| 49116670451 | 2026-12-13T13:40 | feat/document-suggestions | failure | small-claims-journeys | 390 px |
| 49124438912 | 2026-12-13T14:55 | feat/story-defence-conference-dates | failure | small-claims-journeys | 390 px |
| 49134064036 | 2026-12-13T16:26 | feat/exhibit-number-control | failure | small-claims-journeys | 390 px |
| 49139909094 | 2026-12-13T17:21 | feat/evidence-links | failure | small-claims-journeys | 390 px |
| 49146300406 | 2026-12-13T18:21 | feat/own-claim-deadline-overview | cancelled | small-claims-journeys | 390 px |
| 49444677458 | 2026-12-15T02:11 | main | success | small-claims-journeys | 390 px |
| 49490940117 | 2026-12-15T07:45 | main | success | small-claims-journeys | 390 px |
| 49613039551 | 2026-12-15T18:17 | main | failure | evidence | 1280 px |
| 49622168360 | 2026-12-15T19:02 | main | success | evidence | 1280 px |
| 49634758826 | 2026-12-15T20:03 | main | failure | small-claims-journeys | 390 px |
| 49637843036 | 2026-12-15T20:18 | main | success | evidence | 1280 px |
| 49662960182 | 2026-12-15T22:25 | main | success | small-claims-journeys | 390 px |
| 49677321378 | 2026-12-15T23:48 | main | success | small-claims-journeys | 390 px |
| 49678941641 | 2026-12-15T23:58 | main | failure | evidence | 1280 px |
| 49687750844 | 2026-12-16T00:53 | main | failure | small-claims-journeys | 390 px |
| 49688872116 | 2026-12-16T01:01 | main | success | evidence | 1280 px |
| 49699810366 | 2026-12-16T02:15 | main | failure | evidence | 1280 px |
| 49707214862 | 2026-12-16T03:06 | main | success | evidence | 1280 px |
| 49709037390 | 2026-12-16T03:19 | main | success | small-claims-journeys | 390 px |
| 49718785801 | 2026-12-16T04:30 | main | failure | evidence | 1280 px |
| 49726882124 | 2026-12-16T05:29 | main | failure | evidence | 1280 px |
| 49746905988 | 2026-12-16T07:47 | main | success | evidence | 1280 px |
| 49751656832 | 2026-12-16T08:16 | fix/deadlines-soonest-first | failure | dates | 1280 px |
| 49752670399 | 2026-12-16T08:22 | fix/deadlines-soonest-first | success | dates | 1280 px |
| 49803812863 | 2026-12-16T13:07 | fix/story-party-roles | success | evidence | 1280 px |
| 49809686808 | 2026-12-16T13:37 | fix/page2-deadlines-saved | failure | dates | 1280 px |
| 49814977133 | 2026-12-16T14:04 | fix/page2-deadlines-saved | success | dates | 1280 px |
| 49821120274 | 2026-12-16T14:33 | fix/forms-no-step-panel | success | dates | 1280 px |
| 49826830090 | 2026-12-16T15:00 | fix/unlabelled-doc-name | success | evidence | 1280 px |
| 49836397408 | 2026-12-16T15:43 | fix/one-date-format | success | dates | 1280 px |
| 49841814560 | 2026-12-16T16:07 | fix/conference-time | success | dates | 1280 px |
| 49847088068 | 2026-12-16T16:31 | fix/timeline-recorded-labels | success | dates | 1280 px |
| 49852809811 | 2026-12-16T16:57 | fix/story-events | failure | small-claims-journeys | 390 px |
| 49856290638 | 2026-12-16T17:13 | fix/story-events | success | small-claims-journeys | 390 px |
| 49858781339 | 2026-12-16T17:24 | fix/story-events | success | small-claims-journeys | 390 px |
| 49900393907 | 2026-12-16T20:43 | fix/story-events-confirm-once | running | small-claims-journeys | 390 px |
