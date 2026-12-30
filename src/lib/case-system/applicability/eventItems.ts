/**
 * THE CATALOGUE'S "IF ..." ITEMS (site owner, 29 Dec 2026, decision 1, after the live Chrome test's item 11: "If the mover
 * held belongings back" was shown to Priya, whose story never says so, and kept in "Still to do" after "I don't have this").
 *
 * An item whose own name starts "If" applies only when something is so. The owner's interim rule, until the claims plan's
 * trigger table asks each condition once:
 *   1. An item that describes a SPECIFIC EVENT the story must state (the mover holding belongings back, the storage company
 *      selling them, the supplier never starting) is hidden, asking nothing (EVENT_ITEMS below, each with the event it needs).
 *      The site cannot yet check that the story says it happened, so it is not shown; the person's own "I have this" or a
 *      document they linked to it brings it back (they have said it happened).
 *   2. An item that is a LEGAL GROUND or a rule (merchantable quality, the 60-day snow-and-ice notice, "if you were sued as a
 *      dog owner") stays shown, as before; it is never pre-marked "I have this" and never counted in the preparation bar until
 *      the person presses "I have this" or links a document to it (caseReview/caseCheckOfCase.ts).
 * An item with a fact-based showing condition (catalogueConditions.generated.ts: a newspaper or broadcast, a party under 18, a
 * consumer agreement, an estimate exceeded) already shows only on that fact and is in neither list.
 *
 * Pure. States no law: the items' words are the catalogue's.
 */
import type { ItemKey } from "./catalogueConditions";

/** A checklist item that applies only if something is so, by its own name ("If the mover held belongings back ..."). */
export const CONDITIONAL_ITEM_NAME = /^\s*If\s/;
export const isConditionalItem = (name: string | null | undefined): boolean => CONDITIONAL_ITEM_NAME.test(name ?? "");

/**
 * The "If ..." items that describe a specific event the story must state, each with the event, hidden until the person's own
 * press or link (rule 1). Every other default-condition "If ..." item is a legal ground or rule and stays (rule 2); the list of
 * those, with why, is checked by test:if-items so a new "If ..." item is sorted on purpose, never by default.
 */
export const EVENT_ITEMS: Readonly<Record<ItemKey, string>> = {
  "sc-claim-moving-company-damage-or-loss|element|goods-held-for-more-money-mcd": "the mover held the belongings back to get more money",
  "sc-claim-storage-company-dispute|element|sold-without-notice-scd": "the storage company sold the belongings",
  "sc-claim-wedding-or-event-vendor-failure|element|cancelled-not-started-wev": "the supplier never started and the agreement was cancelled",
  "sc-claim-subscription-cancellation|element|unsolicited-or-changed-sub": "a charge for something not requested, or after a material change",
  "sc-claim-marketplace-private-sale|element|not-delivered-mps": "the item was paid for and never handed over",
  "sc-claim-home-services-not-performed|element|never-started-hsn": "the service never started",
  "sc-claim-daycare-or-camp-fees|element|never-started-or-refund-dcf": "the program never started, or a refund was not paid",
  "sc-claim-timeshare-or-vacation-club|element|sales-pitch-tsv": "the sales presentation was false or misleading",
  "sc-claim-borrowed-item-not-returned|element|returned-damaged-bi": "the item came back broken",
  "sc-claim-cryptocurrency-or-exchange-loss|element|deception-crypto": "the platform or seller lied to get the money",
  "sc-claim-real-estate-deposit-dispute|element|relief-from-forfeiture-red": "the buyer did not close",
};

/**
 * The default-condition "If ..." items that stay shown (rule 2), each with why it is a legal ground or rule rather than an
 * event. Kept beside EVENT_ITEMS so every "If ..." item is sorted once, on purpose (test:if-items).
 */
export const GROUND_ITEMS: Readonly<Record<ItemKey, string>> = {
  "sc-claim-slip-and-fall-occupier-liability|element|notice-if-snow-or-ice": "a statutory notice deadline (60 days) for a snow or ice injury",
  "sc-claim-group-prize-dispute|element|unjust-enrichment-alternative-prize": "an alternative legal ground (unjust enrichment)",
  "sc-claim-investment-in-a-friends-business|element|unjust-enrichment-if-no-repayment-term": "an alternative legal ground (unjust enrichment)",
  "sc-claim-subscription-cancellation|element|internet-agreement-rules-sub": "the Act's rules for an internet agreement (how it was signed up)",
  "sc-claim-door-to-door-sale|element|prohibited-at-the-door-d2d": "goods the Act prohibits selling at the door (what was sold)",
  "sc-claim-daycare-or-camp-fees|element|written-agreement-dcf": "the Act's written agreement rule for fees paid in advance",
  "sc-claim-snow-plow-or-municipal-works-damage|element|highway-repair-mw": "the statutory duty to keep a road in repair",
  "sc-claim-food-poisoning|element|sale-of-goods-scfood": "the implied conditions of a sale (merchantable quality, fitness for purpose)",
  "sc-claim-injury-from-a-defective-product|element|sale-of-goods-scprod": "the implied conditions of a sale (merchantable quality, fitness for purpose)",
  "sc-claim-injury-from-a-falling-object|element|negligence-scobj": "the negligence ground when the person was not on the property",
  "sc-claim-escooter-bicycle-or-pedestrian-collision|element|motor-vehicle-sccoll": "the rule for a driver and owner when a motor vehicle was involved",
  "sc-claim-injury-from-a-cosmetic-procedure|element|services-quality-sccos": "the Act's implied term of reasonably acceptable quality",
  "sc-claim-gig-platform-payment|element|employee-status-gig": "whether the worker was an employee (what employees get)",
  "sc-claim-student-residence|element|student-housing-covered-by-act": "the landlord's obligations where the Act applies",
  "sc-claim-elder-financial-abuse|element|attorney-duties-elder": "an attorney's duties under a power of attorney",
  "sc-defence-sued-as-parent-owner-or-employer|element|dog-owner-bite-or-attack": "the Dog Owners' Liability Act, for a person sued as a dog owner",
  "sc-defence-sued-as-parent-owner-or-employer|element|occupier-duty-of-care": "the Occupiers' Liability Act, for a person sued as an occupier",
  "sc-defence-sued-by-a-former-partner|element|unjust-enrichment-after-a-relationship": "the legal ground the claim is brought on (unjust enrichment)",
  "sc-defence-money-you-say-was-a-gift|element|unjust-enrichment-and-gifts": "the legal ground the claim is brought on (unjust enrichment)",
  "sc-claim-government-benefits-dispute|consideration|missed-appeal-gbd": "the rule when a decision was not appealed in time",
};

/**
 * Event items that are the kind's own central event, kept shown under rule 2 (never pre-marked, never counted until the person
 * says so): hiding them would leave the kind with no item about what went wrong (furniture or appliance delivery: its only
 * other items are what was bought and the amount). Kept for the owner to decide (29 Dec 2026, listed in the PR).
 */
export const KIND_EVENT_ITEMS: Readonly<Record<ItemKey, string>> = {
  "sc-claim-furniture-or-appliance-delivery|element|never-delivered-fad": "one of the two things that can go wrong with a delivery, the other being the item arriving damaged",
  "sc-claim-furniture-or-appliance-delivery|element|damaged-or-defective-fad": "one of the two things that can go wrong with a delivery, the other being the item not delivered",
};

/** Whether an item describes a specific event the story must state (rule 1). */
export const isEventItem = (key: ItemKey): boolean => Object.prototype.hasOwnProperty.call(EVENT_ITEMS, key);
