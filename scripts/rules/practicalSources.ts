/**
 * TIER 2 — the official court pages and guides the practical layer cites.
 *
 * *** WHY A SECOND TIER, AND NOT JUST MORE SOURCES ***
 *
 * Tier 1 is legislation: what the law REQUIRES. A rule number is stable, the
 * text changes rarely, and a change is always significant.
 *
 * Tier 2 is what actually happens at the counter: the filing fee, whether you
 * can file online, what to bring, how long the court takes. None of that is in
 * O. Reg. 258/98 and none of it can be derived from it. A person who knows
 * r. 7.01 still does not know that filing a claim costs $108 online.
 *
 * The two tiers differ in a way the change watch has to respect. A fee page
 * changes when a fee changes, which is a content update, not an emergency. A
 * rule changing is an emergency. Same mechanism, different urgency, so they
 * are labelled rather than mixed.
 *
 * *** EVERY URL HERE WAS DISCOVERED, NOT GUESSED ***
 *
 * The first attempt guessed six plausible URLs — /page/pay-court-fees,
 * /page/file-court-documents-online, .../after-judgment-getting-results — and
 * five of them were 404s served with a friendly page. The real ones were found
 * by fetching the guide's own index and following its links, which is the only
 * way to be sure a page exists under the name you are about to cite.
 *
 * *** WHAT A PRACTICAL BLOCK MAY SAY ***
 *
 * The same standard as a legal block: the sentence carries the citation, and
 * the verifier must find the supporting words on the cited page. "Filing a
 * Plaintiff's Claim online costs $108" needs the fee page to say $108. A fee
 * remembered from six months ago is exactly the kind of thing that is wrong
 * without anyone noticing.
 */

import type { CorpusSource } from "./corpusSources";

export const PRACTICAL_SOURCES: CorpusSource[] = [
  // ------------------------------------------------ ontario.ca, the Guide
  {
    id: "guide-making-a-claim",
    title: "Guide to Procedures in Small Claims Court: Making a claim",
    citation: "ontario.ca — Guide to Procedures in Small Claims Court",
    url: "https://www.ontario.ca/document/guide-procedures-small-claims-court/making-claim",
    format: "html",
    tier: "practical",
    mustContain: ["Plaintiff's Claim", "Small Claims Court"],
    why: "What a plaintiff does to start: which form, where it is filed, what is attached.",
  },
  {
    id: "guide-serving-documents",
    title: "Guide to Procedures in Small Claims Court: Serving documents",
    citation: "ontario.ca — Guide to Procedures in Small Claims Court",
    url: "https://www.ontario.ca/document/guide-procedures-small-claims-court/serving-documents",
    format: "html",
    tier: "practical",
    mustContain: ["Affidavit of Service", "Small Claims Court"],
    why:
      "How service is actually carried out and proved. The rule says service " +
      "must happen; this says what a person does on the day.",
  },
  {
    id: "guide-replying-to-a-claim",
    title: "Guide to Procedures in Small Claims Court: Replying to a claim",
    citation: "ontario.ca — Guide to Procedures in Small Claims Court",
    url: "https://www.ontario.ca/document/guide-procedures-small-claims-court/replying-claim",
    format: "html",
    tier: "practical",
    mustContain: ["Defence", "Small Claims Court"],
    why: "The defendant's side: filing a Defence, the fee, and what a defendant's claim is.",
  },
  {
    id: "guide-getting-ready-for-court",
    title: "Guide to Procedures in Small Claims Court: Getting ready for court",
    citation: "ontario.ca — Guide to Procedures in Small Claims Court",
    url: "https://www.ontario.ca/document/guide-procedures-small-claims-court/getting-ready-court",
    format: "html",
    tier: "practical",
    mustContain: ["settlement conference", "Small Claims Court"],
    why:
      "The settlement conference and trial preparation — what to bring, how " +
      "documents are exchanged. Item 8's presentation layer is built on this.",
  },
  {
    id: "guide-motions-and-clerks-orders",
    title: "Guide to Procedures in Small Claims Court: Motions and clerk's orders",
    citation: "ontario.ca — Guide to Procedures in Small Claims Court",
    url: "https://www.ontario.ca/document/guide-procedures-small-claims-court/motions-and-clerks-orders",
    format: "html",
    tier: "practical",
    mustContain: ["motion", "Small Claims Court"],
    why:
      "How a motion is actually brought. The things-went-wrong blocks — setting " +
      "aside a default judgment, extending a missed deadline — all route through here.",
  },
  {
    id: "guide-after-judgment",
    title: "Guide to Procedures in Small Claims Court: After judgment",
    citation: "ontario.ca — Guide to Procedures in Small Claims Court",
    url: "https://www.ontario.ca/document/guide-procedures-small-claims-court/after-judgment",
    format: "html",
    tier: "practical",
    mustContain: ["Garnishment", "Writ of Seizure"],
    why:
      "Enforcement in practice: garnishment, writs, examination. The enforcement " +
      "next-step block has been an unwritten placeholder since Step 2 and this " +
      "is the source that lets it be written.",
  },

  // ------------------------------------- ontario.ca, fees and online filing
  {
    id: "ontario-suing-someone-small-claims",
    title: "Suing someone in Small Claims Court",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/suing-someone-small-claims-court",
    format: "html",
    tier: "practical",
    mustContain: ["Small Claims Court", "$50,000"],
    why:
      "The overview page, and the source already cited for the $50,000 limit " +
      "in proceduralStages.ts. Vendored so that citation is checkable offline.",
  },
  {
    id: "ontario-file-small-claims-online",
    title: "File Small Claims Court documents online",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/file-small-claims-court-documents-online",
    format: "html",
    tier: "practical",
    mustContain: ["Plaintiff's Claim", "Fee waiver"],
    why:
      "THE FEE SCHEDULE, and whether a document can be filed online at all. " +
      "This page carries live dollar amounts, which is precisely the kind of " +
      "fact that goes stale silently.",
  },
  {
    id: "ontario-fee-waiver",
    title: "Have your court fees waived",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/have-your-court-fees-waived",
    format: "html",
    tier: "practical",
    mustContain: ["fee waiver"],
    why:
      "A filing fee is a barrier for exactly the people this platform is for. " +
      "Any block that states a fee should be able to say this exists.",
  },

  // --------------------------------------------------- ontariocourts.ca
  {
    id: "scj-steps-in-a-case",
    title: "Small Claims Court — Steps in a Case",
    citation: "ontariocourts.ca — Superior Court of Justice",
    url: "https://www.ontariocourts.ca/scj/areas-of-law/small-claims-court/steps-in-a-case/",
    format: "html",
    tier: "practical",
    mustContain: ["Settlement Conference", "Writ of seizure"],
    why:
      "The court's own account of the sequence, which is the closest thing to " +
      "an authoritative stage map and the check on the one built in Part 2.",
  },
  {
    id: "scj-how-to-start-a-case",
    title: "Small Claims Court — How to Start a Case",
    citation: "ontariocourts.ca — Superior Court of Justice",
    url: "https://www.ontariocourts.ca/scj/areas-of-law/small-claims-court/how-to-start-a-case/",
    format: "html",
    tier: "practical",
    mustContain: ["Affidavit of Service", "a separate Affidavit of Service is required for each party"],
    why: "The court's own words on serving the claim, including one Affidavit of Service for each party served (owner's library batch 1, 2 Dec 2026).",
  },
  {
    id: "scj-filing-for-small-claims",
    title: "Filing for Small Claims Court",
    citation: "ontariocourts.ca — Superior Court of Justice",
    url: "https://www.ontariocourts.ca/scj/filing-procedures/filing/filing-for-small-claims/",
    format: "html",
    tier: "practical",
    mustContain: ["online, by mail or in person", "Small Claims Court E-Filing Service Portal"],
    why:
      "The court's own words on how Small Claims documents are filed: online, by mail or in person; " +
      "the two online portals; what the plaintiff's-claim portal cannot accept (site owner's item B0-H, 8 Dec 2026).",
  },
  {
    id: "scj-how-to-respond",
    title: "Small Claims Court — How to Respond to a Case",
    citation: "ontariocourts.ca — Superior Court of Justice",
    url: "https://www.ontariocourts.ca/scj/areas-of-law/small-claims-court/how-to-respond-to-a-case/",
    format: "html",
    tier: "practical",
    mustContain: ["Form 9A", "defendant"],
    why: "The defendant's sequence, from the court rather than from the regulation.",
  },
  {
    id: "scj-default-proceedings",
    title: "Small Claims Court — Default Proceedings",
    citation: "ontariocourts.ca — Superior Court of Justice",
    url: "https://www.ontariocourts.ca/scj/areas-of-law/small-claims-court/default-proceedings/",
    format: "html",
    tier: "practical",
    mustContain: ["noted in default", "default judgment"],
    why:
      "Noting in default and default judgment in practice. Two of the " +
      "things-went-wrong blocks depend on it, and Part 0 found both positions " +
      "had nowhere to live in the old taxonomy.",
  },
  // ------------------------------------------------ court fees (2026-09-30)
  // The fee for each step, per court. Found by search on ontario.ca, not
  // guessed (see "EVERY URL HERE WAS DISCOVERED" above).
  {
    id: "ontario-fees-small-claims",
    title: "Fees: Small Claims Court",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/fees-small-claims-court",
    format: "html",
    tier: "practical",
    mustContain: ["fee"],
    why: "What each Small Claims step costs. The site's only fee content was two figures on one card.",
  },
  {
    id: "ontario-fees-civil",
    title: "Civil court fees",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/civil-court-fees",
    format: "html",
    tier: "practical",
    mustContain: ["fee"],
    why: "Superior Court civil fees; the site stated none.",
  },
  {
    id: "ontario-fees-family",
    title: "Family court fees",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/family-court-fees",
    format: "html",
    tier: "practical",
    mustContain: ["fee"],
    why: "Family court fees; the site stated none.",
  },
  // ---- sources the 2026-09-30 audit found cited but never vendored ----
  {
    id: "scj-steps-to-a-civil-case",
    title: "Steps to a Civil Case",
    citation: "ontariocourts.ca",
    url: "https://www.ontariocourts.ca/scj/guides-and-service-resources/guide-to-representing-yourself/civil-resources-to-help-self-represented-litigants/steps-to-civil-case/",
    format: "html",
    tier: "practical",
    mustContain: ["burden of proof"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  {
    id: "ontario-renting-commercial-property",
    title: "Renting commercial property in Ontario",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/renting-commercial-property-ontario",
    format: "html",
    tier: "practical",
    mustContain: ["commercial"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  {
    id: "ontario-connect-supports-survivors-violence",
    title: "Connect to supports for survivors of violence",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/connect-supports-survivors-violence",
    format: "html",
    tier: "practical",
    mustContain: ["863-0511"],
    why: "Source of the helpline numbers on the support lines page (supportLines.ts, /support). The 2026-09-30 audit found no saved copy; these are the highest-consequence strings in the product.",
  },
  {
    id: "ontario-find-mental-health-support",
    title: "Find mental health support",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/find-mental-health-support",
    format: "html",
    tier: "practical",
    mustContain: ["531-2600"],
    why: "Source of the ConnexOntario number on the support lines page (supportLines.ts, /support). Saved so the number can be re-checked against the page.",
  },
  {
    id: "ontario-report-child-abuse-and-neglect",
    title: "Report child abuse and neglect",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/report-child-abuse-and-neglect",
    format: "html",
    tier: "practical",
    mustContain: ["children's aid society"],
    why: "Quoted on the support lines page (supportLines.ts, /support) for where to report; saved so the quote can be checked.",
  },
  {
    id: "ontario-towing-rights",
    title: "Know your rights when getting a tow",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/know-your-rights-when-getting-tow",
    format: "html",
    tier: "practical",
    mustContain: ["tow"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  {
    id: "ontario-cpa-rights",
    title: "Your rights under the Consumer Protection Act",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/page/your-rights-under-consumer-protection-act",
    format: "html",
    tier: "practical",
    mustContain: ["Consumer Protection Act"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  {
    id: "esa-guide-overtime-pay",
    title: "Your guide to the Employment Standards Act: Overtime pay",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/overtime-pay",
    format: "html",
    tier: "practical",
    mustContain: ["overtime"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  {
    id: "esa-guide-termination",
    title: "Your guide to the Employment Standards Act: Termination of employment",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/termination-employment",
    format: "html",
    tier: "practical",
    mustContain: ["termination"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  {
    id: "esa-guide-vacation",
    title: "Your guide to the Employment Standards Act: Vacation",
    citation: "ontario.ca",
    url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/vacation",
    format: "html",
    tier: "practical",
    mustContain: ["vacation"],
    why: "Cited by the claim-type catalogue; the 2026-09-30 audit could not check claims against it because no copy was saved.",
  },
  // ---- court glossaries for the Latin still heard in court (2026-10-13) ----
  // Ontario's rules and statutes replaced Latin with English ("without
  // notice", not ex parte) and define none of it, yet judges, lawyers and
  // decisions still use a handful of phrases. No Ontario court publishes a
  // glossary of them, so these are other Canadian courts' own glossaries for
  // self-represented people. They explain what a Latin phrase means; nothing
  // Ontario-specific is taken from them.
  {
    id: "fc-glossary",
    title: "Representing yourself — Glossary (Federal Court)",
    citation: "fct-cf.ca — Federal Court of Canada",
    url: "https://www.fct-cf.ca/en/pages/representing-yourself/glossary",
    format: "html",
    tier: "practical",
    mustContain: ["Nunc pro tunc", "In camera"],
    why: "Meaning of ex parte, in camera, nunc pro tunc and amicus curiae for the glossary.",
  },
  {
    id: "nb-courts-glossary",
    title: "Glossary of Legal Terms (Courts of New Brunswick)",
    citation: "courtsnb-coursnb.ca — Courts of New Brunswick",
    url: "https://www.courtsnb-coursnb.ca/content/cour/en/glossary.html",
    format: "html",
    tier: "practical",
    mustContain: ["De novo", "Viva voce"],
    why: "Meaning of de novo, viva voce, ex parte and in camera for the glossary.",
  },
  {
    id: "mb-courts-definitions",
    title: "Definitions: Understanding Legal Words (Manitoba Courts)",
    citation: "manitobacourts.mb.ca — Manitoba Courts",
    url: "https://www.manitobacourts.mb.ca/general-information/definitions-understanding-legal-words/",
    format: "html",
    tier: "practical",
    mustContain: ["Prima Facie", "Stare Decisis"],
    why: "Meaning of prima facie, stare decisis, pro bono and ex parte for the glossary.",
  },
  // 2026-10-16 (C1 follow-up, docs/walkthrough/FIX_LEDGER.md): this sandbox's
  // network allowlist cannot reach toronto.ca at all (confirmed by a direct
  // connectivity test through the agent proxy -- connect_rejected/403), so
  // this is a human-snapshot, saved by the site owner from a browser and
  // read from disk. See
  // docs/SOURCING_NOTES.md, "C1 follow-up" entries, for the two earlier
  // environmental blockers this replaces (no network access; WebFetch returns
  // AI-paraphrased text, not verbatim, so it cannot feed a byte-exact quote
  // check). This page is what finally answers the gap `nextStepPractical.ts`
  // flagged: no saved source named an address for the city clerk.
  {
    id: "toronto-how-to-file-a-claim",
    title: "How to File a Claim (City of Toronto)",
    citation: "toronto.ca — How to File a Claim",
    url: "https://www.toronto.ca/city-government/accountability-operations-customer-service/complaints-claims-compliments/make-a-claim-against-the-city/how-to-file-a-claim/",
    format: "human-snapshot",
    tier: "practical",
    snapshot: {
      localPath: "docs/sources/snapshots/toronto-how-to-file-a-claim.pdf",
      savedAt: "2026-10-16",
      savedBy: "Jason Magrum",
      becauseUnfetchable:
        "toronto.ca is not on this session's network allowlist -- a direct " +
        "request through the agent proxy returns connect_rejected / HTTP 403.",
    },
    mustContain: ["Claims", "City Hall", "100 Queen St", "M5H 2N2"],
    why:
      "The mailing address for the 10-day road/sidewalk notice required by " +
      "the City of Toronto Act, 2006, s. 42 (6) -- no saved source previously " +
      "named one, so NOTICE_HOW named only the clerk, as the statute does, " +
      "with nothing more.",
  },
];
