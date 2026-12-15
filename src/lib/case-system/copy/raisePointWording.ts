/**
 * THE KIND'S POINTS, READ BY THE PERSON BEING SUED (site owner, 15 Dec 2026, round A4). A kind written for the person suing
 * names the people from their side: "you" is the person suing, "the other side" / "the other person" / "the other party"
 * (or "the other neighbour", "owner", "co-owner", "roommate") is the person being sued; 30 of the 300 points, 15 Dec 2026. Shown to the person being sued as "What you may be able to raise" (results/kindView.ts
 * considerationsForSide), those words would name the wrong person, so each such line has its point-of-view version here,
 * by the item's key. Point of view only: the meaning and every rule, decision and quotation are unchanged, and the
 * library's own line stays for the person suing.
 *
 * The site owner approved the first two names word for word and the rest of this change ("any line whose 'you', 'your'
 * or 'the other person' would name the wrong person ... gets the same point-of-view change"), 15 Dec 2026. A point whose
 * words need this and have no entry here is not shown to the person being sued (kindView.ts needsPointOfView).
 *
 * `name` replaces the item's name; each `swap` replaces one exact passage of its explanation or "when this comes up" (a
 * passage no longer in the library fails test:sc-results, so a library change is never silently half-applied).
 */
export type RaisePointWording = { name?: string; swap?: readonly (readonly [from: string, to: string])[] };

export const RAISE_POINT_WORDING: Readonly<Record<string, RaisePointWording>> = {
  // Approved word for word by the site owner, 15 Dec 2026.
  "sc-claim-group-prize-dispute|consideration|defence-says-not-in-pool-for-that-draw": {
    name: "That the person suing was not in the pool for the winning draw",
    swap: [
      ["This topic is about a Defence whose reasons say you had left the group", "This topic is about a Defence whose reasons say the person suing had left the group"],
      ["or that you were not in the group for that draw.", "or that the person suing was not in the group for that draw."],
    ],
  },
  "sc-claim-minor-assault-or-battery|consideration|consent-or-excuse-batt": {
    name: "That the person suing agreed to the contact, or that it was not your fault",
    swap: [["When the Defence says you agreed to the contact", "When the Defence says the person suing agreed to the contact"]],
  },
  // The same point-of-view change (site owner, 15 Dec 2026).
  "sc-claim-commercial-tenancy-dispute|consideration|dispute-commercial-classification": { name: "Disputing that the tenancy is commercial rather than residential" },
  "sc-claim-overpayment-not-refunded|consideration|says-money-was-owed-overpay": { name: "That the extra money was owed under an agreement" },
  "sc-claim-overpayment-not-refunded|consideration|change-of-position-overpay": { name: "That you already used the money in good faith" },
  "sc-claim-settlement-agreement-unpaid|consideration|disputes-terms-or-payment-settlement": { name: "That the terms were different, or that you have paid" },
  "sc-claim-joint-expense-share|consideration|disputes-share-jointexp": { name: "Disputing your share, or saying it was a gift" },
  "sc-claim-water-from-neighbouring-property|consideration|shared-fault-wn": {
    swap: [["or when the other side says the person claiming contributed to the damage.", "or when you say the person claiming contributed to the damage."]],
  },
  "sc-claim-retaining-wall-failure|consideration|shared-fault-rw": {
    swap: [["or when the other side says the person claiming contributed to the damage", "or when you say the person claiming contributed to the damage"]],
  },
  "sc-claim-damage-by-tenant-guest-or-roommate|consideration|shared-fault-tg": {
    swap: [["or when the other side says the person claiming contributed to it.", "or when you say the person claiming contributed to it."]],
  },
  "sc-claim-drone-ball-or-sports-equipment|consideration|shared-fault-ds": {
    swap: [["or the other side says the person claiming contributed to the damage.", "or you say the person claiming contributed to the damage."]],
  },
  "sc-claim-short-term-rental-dispute|consideration|short-stay-set-off": { name: "Money you say you are owed in return" },
  "sc-claim-rooming-or-boarding-house|consideration|rooming-house-set-off": { name: "Money you say you are owed in return" },
  "sc-claim-student-residence|consideration|student-housing-set-off": { name: "Money you say you are owed in return" },
  "sc-claim-home-purchase-closing-dispute|consideration|home-purchase-mitigation": {
    swap: [["When the other side says the seller could have resold sooner", "When you say the seller could have resold sooner"]],
  },
  "sc-claim-franchise-dispute|consideration|set-off-franchise": { name: "That money is owed the other way" },
  "sc-claim-partnership-or-joint-venture-breakup|consideration|gift-or-contract-partner": { name: "That there was a reason to keep the money" },
  "sc-claim-charity-or-fundraising-dispute|consideration|was-a-gift-charity": { name: "That the money was a gift to you, or you had a reason to keep it" },
  "sc-claim-charity-or-fundraising-dispute|consideration|dispute-charity": { name: "Disputing the claim" },
  "sc-claim-elder-financial-abuse|consideration|was-a-gift-elder": { name: "That the money was a gift" },
  "sc-claim-minor-assault-or-battery|consideration|everyday-contact-batt": { name: "That it was only the ordinary contact of everyday life" },
  "sc-claim-harassment-or-cyberbullying|consideration|no-intent-har": { name: "That you did not mean to cause harm" },
  "sc-claim-harassment-or-cyberbullying|consideration|truth-har": { name: "That what you posted was true" },
  "sc-claim-harassment-or-cyberbullying|consideration|public-interest-motion-har": { name: "Asking the court to dismiss the claim as being about public interest expression" },
  "sc-claim-copyright-or-intellectual-property|consideration|fair-dealing-cop": {
    swap: [["When the other side says the work was used for", "When you say the work was used for"]],
  },
  // "The other neighbour / owner / roommate / co-owner" is the person being sued, read from the person suing's side.
  "sc-claim-shared-well-or-septic|consideration|dispute-sw": {
    name: "Disputing the claim",
    swap: [["When the other neighbour files a Defence (Form 9A).", "When you file a Defence (Form 9A)."]],
  },
  "sc-claim-condo-water-or-noise-damage|consideration|corporation-repairs-and-deductible": {
    swap: [["When the other owner says the corporation or its insurer is responsible for the repair", "When you say the corporation or its insurer is responsible for the repair"]],
  },
  "sc-claim-roommate-or-shared-house|consideration|roommate-set-off": { name: "Money you say you are owed in return" },
  "sc-claim-co-owner-dispute|consideration|co-owner-set-off": {
    name: "Money you say you are owed in return",
    swap: [["When the other co-owner says they paid more of the mortgage, taxes or repairs at another time.", "When you say you paid more of the mortgage, taxes or repairs at another time."]],
  },
  "sc-claim-copyright-or-intellectual-property|consideration|unaware-cop": {
    name: "That you did not know",
    swap: [["and the other side says it did not know the use infringed copyright.", "and you say you did not know the use infringed copyright."]],
  },
};
