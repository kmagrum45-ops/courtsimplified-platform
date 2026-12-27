/**
 * SEPARATE GROUNDS ON A KIND'S LIST (site owner, 17 Dec 2026, F2 approved): on a kind whose items include two or more
 * separate grounds (any one may support the claim), the list shows the grounds together under
 * GROUNDS_LINE and the items needed whichever ground is used under GROUNDS_NEED_LINE; every other item follows, as before.
 *
 *   which kinds  ONLY the kinds (56; 55 while door-to-door is held) whose sorting a second agent checked against the sources each item cites (17 Dec
 *                2026); the doubtful and unconfirmed kinds are not listed and get no line until cleared (owner). Door-to-door
 *                is held out (owner, 18 Dec 2026) until its split "made at the door" item is approved. A kind
 *                not listed here, or a list where fewer than two of its grounds show, is drawn exactly as before.
 *   the side     the lines speak to the person bringing the claim ("You need these whichever ground you use."), so the
 *                person being sued sees the list as before.
 *
 * Pure. No AI. The words are flowCopy.ts's; the screens that call groundsGroups are in SITE_MAP.md; checked by
 * test:claim-grounds.
 */
import { GROUNDS_LINE, GROUNDS_NEED_LINE, GROUNDS_OTHER_HEADING } from "../copy/flowCopy";

/** Kind id to its separate grounds and the items needed whichever ground is used, by plaintiffElements id. */
/** `partOf`: an item that is part of ONE ground's test, to that ground's id (owner, 18 Dec 2026; checked against the item's source). */
export const CLAIM_GROUNDS: Readonly<Record<string, { grounds: readonly string[]; needed: readonly string[]; partOf?: Readonly<Record<string, string>> }>> = {
  "civil-claim-breach-of-contract": { grounds: ["honest-performance-civcontract","breach-and-loss-civcontract"], needed: ["agreement-and-terms-civcontract"] },
  "civil-claim-claim-against-municipality": { grounds: ["road-not-in-repair-civmuni","service-negligence-civmuni"], needed: [], partOf: {"particular-loss-civmuni": "road-not-in-repair-civmuni"} },
  "civil-claim-estate-dispute-will-challenge": { grounds: ["will-formalities-civwill","estate-trustee-conduct-civwill"], needed: ["financial-interest-civwill"] },
  "sc-claim-against-a-municipality-other": { grounds: ["service-negligence-munother","municipal-premises-munother"], needed: [] },
  "sc-claim-against-a-school-board": { grounds: ["supervision-scboard","premises-scboard"], needed: ["harm-and-cause-scboard"] },
  "sc-claim-against-police": { grounds: ["negligence-police","malicious-prosecution-police"], needed: ["who-answers-police"] },
  "sc-claim-airline-delay-or-cancellation": { grounds: ["minimum-compensation-apd","refund-and-care-apd"], needed: ["disruption-in-carrier-control-apd","amount-apd"], partOf: {"request-and-response-apd": "minimum-compensation-apd"} },
  "sc-claim-bank-error-or-unauthorized-transaction": { grounds: ["lost-or-stolen-card-bnk","statement-error-bnk","forged-cheque-bnk"], needed: ["account-and-transaction-bnk","amount-bnk"] },
  "sc-claim-borrowed-item-not-returned": { grounds: ["lent-and-kept-bi","returned-damaged-bi"], needed: ["amount-bi"] },
  "sc-claim-cryptocurrency-or-exchange-loss": { grounds: ["promise-not-kept-crypto","deception-crypto"], needed: ["amount-crypto"], partOf: {"agreement-terms-crypto": "promise-not-kept-crypto"} },
  "sc-claim-damage-caused-by-a-dog": { grounds: ["attack-on-a-domestic-animal-dg","other-damage-by-a-dog-at-large-dg"], needed: ["amount-dg"] },
  "sc-claim-damage-to-a-parked-vehicle": { grounds: ["occupier-duty-pv","valet-or-business-care-pv"], needed: ["caused-the-damage-pv","amount-pv"] },
  "sc-claim-daycare-or-camp-fees": { grounds: ["written-agreement-dcf","never-started-or-refund-dcf"], needed: ["enrolment-agreement-dcf","amount-dcf"] },
  "sc-claim-driving-school": { grounds: ["lessons-quality-drv","lessons-not-started-drv","licence-misrepresented-drv"], needed: ["amount-drv"] },
  "sc-claim-elder-financial-abuse": { grounds: ["transfer-without-payment-elder","attorney-duties-elder","unjust-enrichment-elder"], needed: ["amount-elder"] },
  "sc-claim-food-poisoning": { grounds: ["duty-and-breach-scfood","sale-of-goods-scfood"], needed: ["illness-and-cause-scfood","amount-scfood"] },
  "sc-claim-franchise-dispute": { grounds: ["performance-franchise","disclosure-franchise"], needed: ["agreement-terms-franchise","amount-franchise"] },
  "sc-claim-funeral-or-cemetery-dispute": { grounds: ["contract-requirements-fun","cooling-off-fun","later-cancellation-fun","over-price-list-fun"], needed: ["amount-fun"] },
  "sc-claim-furniture-or-appliance-delivery": { grounds: ["never-delivered-fad","damaged-or-defective-fad"], needed: ["purchase-fad","amount-fad"] },
  "sc-claim-gig-platform-payment": { grounds: ["work-done-unpaid-gig","minimum-pay-gig"], needed: ["platform-terms-gig","amount-gig"] },
  "sc-claim-group-prize-dispute": { grounds: ["group-agreement-to-share","unjust-enrichment-alternative-prize"], needed: ["share-of-prize-unpaid"] },
  "sc-claim-harassment-or-cyberbullying": { grounds: ["mental-suffering-har","intrusion-har","untrue-posts-har"], needed: ["amount-har"] },
  "sc-claim-home-inspector-missed-defects": { grounds: ["reasonably-acceptable-quality-hid","report-statement-hid"], needed: ["inspection-agreement-hid","amount-hid"] },
  "sc-claim-home-services-not-performed": { grounds: ["service-quality-hsn","never-started-hsn"], needed: ["service-agreement-hsn","amount-hsn"] },
  "sc-claim-hosting-or-saas-billing": { grounds: ["material-change-hst","internet-agreement-hst"], needed: ["subscription-hst","amount-hst"] },
  "sc-claim-injury-at-a-gym-or-sport": { grounds: ["facility-care-scgym","person-negligence-scgym"], needed: ["damage-and-cause-scgym"] },
  "sc-claim-injury-at-school-or-daycare": { grounds: ["supervision-standard-scschool","premises-care-scschool"], needed: ["damage-and-cause-scschool"] },
  "sc-claim-injury-from-a-cosmetic-procedure": { grounds: ["negligence-sccos","services-quality-sccos"], needed: ["damage-and-cause-sccos","amount-sccos"] },
  "sc-claim-injury-from-a-defective-product": { grounds: ["negligence-scprod","sale-of-goods-scprod"], needed: ["damage-and-cause-scprod","amount-scprod"] },
  "sc-claim-injury-on-public-transit": { grounds: ["station-or-vehicle-occupier-sctransit","negligence-sctransit"], needed: ["damage-and-cause-sctransit"] },
  "sc-claim-item-damaged-by-a-service": { grounds: ["service-not-acceptable-dmg","care-while-held-dmg"], needed: ["item-left-for-service-dmg","amount-dmg"] },
  "sc-claim-landlord-against-former-tenant": { grounds: ["rent-lawfully-required-not-paid","undue-damage-wilful-or-negligent"], needed: ["amount-landlordformer"] },
  "sc-claim-livestock-or-animals-at-large": { grounds: ["animal-at-large-did-damage-la","outside-a-municipality-la"], needed: ["amount-la"] },
  "sc-claim-marketplace-private-sale": { grounds: ["description-and-title-mps","not-delivered-mps"], needed: ["contract-of-sale-mps","amount-mps"] },
  "sc-claim-mobile-home-park": { grounds: ["park-landlord-responsibilities","park-charges-limited"], needed: ["rented-site-is-a-rental-unit"] },
  "sc-claim-moving-company-damage-or-loss": { grounds: ["service-quality-mcd","goods-held-for-more-money-mcd"], needed: ["agreement-for-the-move-mcd","amount-mcd"] },
  "sc-claim-partnership-or-joint-venture-breakup": { grounds: ["duties-partner","money-kept-partner"], needed: ["agreement-partner","amount-partner"], partOf: {"partnership-existed-partner": "duties-partner"} },
  "sc-claim-private-career-college-refund": { grounds: ["refund-policy-pcc","two-day-rescission-pcc"], needed: ["career-college-contract-pcc","amount-pcc"] },
  "sc-claim-real-estate-deposit-dispute": { grounds: ["condo-rescission-red","relief-from-forfeiture-red"], needed: ["agreement-and-deposit-red","amount-red"] },
  "sc-claim-rooming-or-boarding-house": { grounds: ["rooming-house-landlord-obligations","rooming-house-money-collected"], needed: ["room-is-a-rental-unit","amount-rooming"] },
  "sc-claim-short-term-rental-guest-damage": { grounds: ["booking-terms-sr","guest-care-sr"], needed: ["guest-caused-damage-sr","amount-sr"] },
  "sc-claim-sick-or-misrepresented-pet": { grounds: ["matched-description-pet","quality-and-fitness-pet","false-representation-pet"], needed: ["amount-pet"] },
  "sc-claim-snow-plow-or-municipal-works-damage": { grounds: ["public-authority-care-mw","highway-repair-mw"], needed: ["caused-damage-mw","amount-mw"] },
  "sc-claim-solar-or-energy-efficiency-contract": { grounds: ["cancelled-direct-agreement-sol","unfair-practice-sol"], needed: ["consumer-agreement-sol","amount-sol"], partOf: {"refund-not-made-sol": "cancelled-direct-agreement-sol"} },
  "sc-claim-storage-company-dispute": { grounds: ["service-quality-scd","sold-without-notice-scd"], needed: ["storage-agreement-scd","amount-scd"] },
  "sc-claim-subscription-cancellation": { grounds: ["internet-agreement-rules-sub","unsolicited-or-changed-sub"], needed: ["subscription-terms-sub","amount-sub"] },
  "sc-claim-tenant-against-former-landlord": { grounds: ["landlord-conduct-listed-in-s29","money-collected-or-retained-against-the-act","notice-given-in-bad-faith"], needed: ["amount-tenantformer"] },
  "sc-claim-ticket-resale-or-cancelled-event": { grounds: ["refund-guarantee-tix","price-and-disclosure-tix"], needed: ["ticket-and-seller-tix","amount-tix","loss-from-contravention-tix"] },
  "sc-claim-timeshare-or-vacation-club": { grounds: ["cancelled-in-time-tsv","sales-pitch-tsv"], needed: ["time-share-agreement-tsv","amount-tsv"], partOf: {"refund-tsv": "cancelled-in-time-tsv"} },
  "sc-claim-unpaid-overtime-vacation-pay": { grounds: ["overtime-not-paid","vacation-pay-not-paid"], needed: [] },
  "sc-claim-unpaid-severance": { grounds: ["notice-or-pay-owed-severance","reasonable-notice-severance"], needed: ["employment-ended-severance","amount-severance"] },
  "sc-claim-unpaid-wages": { grounds: ["wages-earned-not-paid-unpaidwages","final-pay-not-paid-unpaidwages","unauthorized-deduction-unpaidwages"], needed: ["worker-is-employee-unpaidwages"] },
  "sc-claim-used-vehicle-private-sale": { grounds: ["not-as-described-uvp","right-to-sell-no-lien-uvp","untrue-statement-uvp"], needed: ["amount-uvp"] },
  "sc-claim-website-app-or-software-build": { grounds: ["work-not-acceptable-web","work-never-started-web"], needed: ["build-agreement-web","amount-web"] },
  "sc-claim-wedding-or-event-vendor-failure": { grounds: ["service-quality-wev","cancelled-not-started-wev"], needed: ["booking-agreement-wev","amount-wev"] },
};

export type GroundsGroup<T> = {
  kind: "all" | "grounds" | "needed" | "rest";
  line: string | null;
  items: T[];
  /** Items that are part of one ground's test, each drawn right after its ground with GROUNDS_PART_OF (owner, 18 Dec 2026). */
  parts: T[];
};

/**
 * A kind's list in the order it is drawn. Not grouped (a kind not cleared, the person being sued, fewer than two grounds
 * showing): one group, no line, the list as before. Grouped: the grounds under GROUNDS_LINE, each followed by the items
 * that are part of its own test; the items needed whichever ground is used under GROUNDS_NEED_LINE; then every other item
 * under GROUNDS_OTHER_HEADING, so it never reads as part of the group above (owner, 18 Dec 2026).
 */
export function groundsGroups<T>(kindId: string | null | undefined, items: readonly T[], idOf: (item: T) => string, responding: boolean): GroundsGroup<T>[] {
  const sorting = kindId ? CLAIM_GROUNDS[kindId] : undefined;
  const grounds = sorting ? items.filter((item) => sorting.grounds.includes(idOf(item))) : [];
  if (!sorting || responding || grounds.length < 2) return items.length ? [{ kind: "all", line: null, items: [...items], parts: [] }] : [];
  const partOf = sorting.partOf ?? {};
  const parts = items.filter((item) => partOf[idOf(item)] !== undefined && grounds.some((ground) => idOf(ground) === partOf[idOf(item)]));
  const withParts = grounds.flatMap((ground) => [ground, ...parts.filter((part) => partOf[idOf(part)] === idOf(ground))]);
  const needed = items.filter((item) => !parts.includes(item) && sorting.needed.includes(idOf(item)));
  const rest = items.filter((item) => !withParts.includes(item) && !needed.includes(item));
  return [
    { kind: "grounds" as const, line: GROUNDS_LINE, items: withParts, parts },
    ...(needed.length ? [{ kind: "needed" as const, line: GROUNDS_NEED_LINE, items: needed, parts: [] }] : []),
    ...(rest.length ? [{ kind: "rest" as const, line: GROUNDS_OTHER_HEADING, items: rest, parts: [] }] : []),
  ];
}
