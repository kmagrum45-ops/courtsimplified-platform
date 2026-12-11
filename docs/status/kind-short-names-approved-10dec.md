# Kind of claim: short names for combined kinds (DRAFT for the site owner's approval, round 3.5)

Rule asked for (owner, 10 Dec 2026): a combined kind shows only the part that fits the story, on the review page,
Overview, Case file and forms. The library entry (name, id, content) is not changed or deleted.

Proposed how:
1. Shown name = the part or parts the story names; two parts named are joined ("Damage by a drone or a ball").
2. Which part fits is read by the AI reading (storyReadOf), with its quote checked against the story (grounding); no new
   hand-written patterns. Parts marked (side) are chosen by the person's side, which the case already holds.
3. A story that names no part: the library's full name, unchanged (QUESTION for you: or a shorter neutral name?).
4. The short names live in the one text store, by kind id.

Source of the list: every name in src/lib/case-system/claim-types and intake/moreClaimTypes joining several things
(143 of 251); 122 split below, 21 kept whole.

## Small Claims: bringing a claim

| Kind id | Library name | Short names (one per part) |
|---|---|---|
| sc-claim-drone-ball-or-sports-equipment | Damage by a drone, ball or sports equipment | Damage by a drone · Damage by a ball or sports equipment |
| sc-claim-against-a-hospital-or-clinic | A claim against a hospital or clinic | A claim against a hospital · A claim against a clinic |
| sc-claim-against-a-lawyer-or-paralegal | A claim about a lawyer or paralegal | A claim about a lawyer · A claim about a paralegal |
| sc-claim-against-another-professional | A claim about an accountant, advisor or other professional | A claim about an accountant · A claim about an advisor · A claim about a professional |
| sc-claim-airline-baggage-lost-or-damaged | Baggage lost or damaged by an airline | Baggage lost by an airline · Baggage damaged by an airline |
| sc-claim-airline-delay-or-cancellation | A flight delayed, cancelled, or boarding denied | A flight delayed · A flight cancelled · Boarding denied on a flight |
| sc-claim-bank-error-or-unauthorized-transaction | A bank error or a transaction you did not make | A bank error · A transaction you did not make |
| sc-claim-borrowed-item-not-returned | Something lent and not returned, or returned broken | Something lent and not returned · Something lent and returned broken |
| sc-claim-by-or-against-an-estate | Money owed by or to someone who has died | Money owed by someone who has died · Money owed to someone who has died |
| sc-claim-cameras-or-lights-aimed-at-you | Cameras or lights pointed at your property | Cameras pointed at your property · Lights pointed at your property |
| sc-claim-caregiver-or-domestic-worker-unpaid | A nanny, caregiver or domestic worker unpaid | A nanny unpaid · A caregiver unpaid · A domestic worker unpaid |
| sc-claim-charity-or-fundraising-dispute | A charity or fundraising dispute | A charity dispute · A fundraising dispute |
| sc-claim-club-or-association-dues | Unpaid club, league or association dues | Unpaid club dues · Unpaid league dues · Unpaid association dues |
| sc-claim-college-or-university-fee-dispute | A college or university fee dispute | A college fee dispute · A university fee dispute |
| sc-claim-commercial-tenancy-dispute | A commercial landlord or tenant dispute | A dispute with a commercial tenant · A dispute with a commercial landlord (by who the other party is) |
| sc-claim-condo-water-or-noise-damage | Water or noise damage between condo units | Water damage between condo units · Noise between condo units |
| sc-claim-construction-noise-and-debris | Construction noise and debris | Construction noise · Construction debris |
| sc-claim-contractor-damage | A contractor, mover or driver damaged your property | A contractor damaged your property · A mover damaged your property · A driver damaged your property |
| sc-claim-contractor-poor-or-incomplete-work | A contractor did poor or unfinished work | A contractor did poor work · A contractor left work unfinished |
| sc-claim-courier-lost-or-damaged-parcel | A parcel lost or damaged by a courier | A parcel lost by a courier · A parcel damaged by a courier |
| sc-claim-cryptocurrency-or-exchange-loss | Cryptocurrency or an online exchange loss | A cryptocurrency loss · An online exchange loss |
| sc-claim-damage-by-tenant-guest-or-roommate | Damage by a tenant's guest or a roommate | Damage by a tenant's guest · Damage by a roommate |
| sc-claim-damage-to-a-parked-vehicle | A parked car damaged in a lot, by a valet or at a garage | A parked car damaged in a lot · A parked car damaged by a valet · A parked car damaged at a garage |
| sc-claim-daycare-or-camp-fees | A daycare or camp fee dispute | A daycare fee dispute · A camp fee dispute |
| sc-claim-defamation-newspaper-or-broadcast | Something untrue said about you in a newspaper or on a broadcast | Something untrue said about you in a newspaper · Something untrue said about you on a broadcast |
| sc-claim-dishonoured-nsf-cheque | A cheque that bounced or a payment stopped | A cheque that bounced · A payment stopped |
| sc-claim-electricity-or-gas-billing | An electricity or gas bill | An electricity bill · A gas bill |
| sc-claim-encroachment-or-boundary | An encroachment or a boundary in dispute | An encroachment · A boundary in dispute |
| sc-claim-engagement-ring-and-wedding-gifts | An engagement ring or wedding gifts | An engagement ring · Wedding gifts |
| sc-claim-escooter-bicycle-or-pedestrian-collision | An e-scooter, bicycle or pedestrian collision | An e-scooter collision · A bicycle collision · A pedestrian collision |
| sc-claim-fall-at-a-municipal-facility | A fall at an arena, pool or park | A fall at an arena · A fall at a pool · A fall at a park |
| sc-claim-fall-in-a-parking-lot-or-plaza | A fall in a parking lot or plaza | A fall in a parking lot · A fall in a plaza |
| sc-claim-fall-municipal-sidewalk-or-road | A fall on a city sidewalk, road or bridge | A fall on a city sidewalk · A fall on a city road · A fall on a city bridge |
| sc-claim-fall-snow-ice-private-property | A fall on snow or ice on private or business property | A fall on snow or ice on private property · A fall on snow or ice on business property |
| sc-claim-fall-toronto-sidewalk-or-road | A fall on a Toronto sidewalk, road or bridge | A fall on a Toronto sidewalk · A fall on a Toronto road · A fall on a Toronto bridge |
| sc-claim-financial-advisor-or-mortgage-broker | A financial advisor or mortgage broker | A financial advisor · A mortgage broker |
| sc-claim-fire-or-smoke-from-next-door | Fire or smoke spreading from next door | Fire spreading from next door · Smoke spreading from next door |
| sc-claim-funeral-or-cemetery-dispute | A funeral home or cemetery dispute | A funeral home dispute · A cemetery dispute |
| sc-claim-furniture-or-appliance-delivery | Furniture or an appliance damaged or never delivered | Furniture damaged or never delivered · An appliance damaged or never delivered |
| sc-claim-gift-card-refused | A gift card or prepaid card refused | A gift card refused · A prepaid card refused |
| sc-claim-government-benefits-dispute | An Ontario Works or ODSP decision | An Ontario Works decision · An ODSP decision |
| sc-claim-group-prize-dispute | A lottery pool or group prize dispute | A lottery pool dispute · A group prize dispute |
| sc-claim-gym-or-personal-development-contract | Cancelling a gym or class membership | Cancelling a gym membership · Cancelling a class membership |
| sc-claim-harassment-or-cyberbullying | Harassment or cyberbullying | Harassment · Cyberbullying |
| sc-claim-hit-and-run-or-uninsured-driver | A hit and run, or a driver with no insurance | A hit and run · A driver with no insurance |
| sc-claim-home-purchase-closing-dispute | A home purchase deposit or closing dispute | A home purchase deposit dispute · A home purchase closing dispute |
| sc-claim-home-services-not-performed | Cleaning, lawn, snow or pool work not done | Cleaning not done · Lawn work not done · Snow clearing not done · Pool work not done |
| sc-claim-hosting-or-saas-billing | Domain, hosting or software billing | Domain billing · Hosting billing · Software billing |
| sc-claim-immigration-consultant-or-paralegal-fee | A lawyer's or paralegal's fee | A lawyer's fee · A paralegal's fee (NOTE: the id says "immigration consultant", the name says "lawyer"; which is right?) |
| sc-claim-injury-at-a-business-or-event | An injury at a shop, restaurant or event | An injury at a shop · An injury at a restaurant · An injury at an event |
| sc-claim-injury-at-a-gym-or-sport | An injury at a gym or playing sport | An injury at a gym · An injury playing sport |
| sc-claim-injury-at-school-or-daycare | An injury at school or daycare | An injury at school · An injury at daycare |
| sc-claim-injury-from-a-cosmetic-procedure | An injury from a salon, spa or cosmetic procedure | An injury from a salon · An injury from a spa · An injury from a cosmetic procedure |
| sc-claim-injury-from-a-falling-object | An injury from a falling object or a building site | An injury from a falling object · An injury at a building site |
| sc-claim-item-damaged-by-a-service | Something damaged by a cleaner, tailor or repairer | Something damaged by a cleaner · Something damaged by a tailor · Something damaged by a repairer |
| sc-claim-livestock-or-animals-at-large | Livestock or animals loose on your land | Livestock loose on your land · Animals loose on your land |
| sc-claim-marketplace-private-sale | A Marketplace or Kijiji sale that went wrong | A Marketplace sale that went wrong · A Kijiji sale that went wrong |
| sc-claim-motor-vehicle-injury | An injury from a car, truck, bus or other vehicle | An injury from a car · An injury from a truck · An injury from a bus · An injury from a vehicle |
| sc-claim-moving-company-damage-or-loss | A moving company that damaged or lost things | A moving company that damaged things · A moving company that lost things |
| sc-claim-neighbours-tree-fell | A neighbour's tree or branch came down | A neighbour's tree came down · A neighbour's branch came down |
| sc-claim-noise-and-nuisance | Noise or a persistent nuisance | Noise · A persistent nuisance |
| sc-claim-non-compete-or-non-solicit | A non-compete or non-solicit clause | A non-compete clause · A non-solicit clause |
| sc-claim-online-purchase-not-delivered | An online order that never came or was wrong | An online order that never came · An online order that was wrong |
| sc-claim-overhanging-branches | Overhanging branches and roots | Overhanging branches · Overhanging roots |
| sc-claim-overpayment-not-refunded | An overpayment or duplicate payment not refunded | An overpayment not refunded · A duplicate payment not refunded |
| sc-claim-parking-traffic-or-bylaw-charge | A parking ticket, traffic or by-law charge | A parking ticket · A traffic charge · A by-law charge |
| sc-claim-partnership-or-joint-venture-breakup | A small partnership or joint venture breaking up | A small partnership breaking up · A joint venture breaking up |
| sc-claim-personal-loan-between-individuals | Money lent to a friend or family member | Money lent to a friend · Money lent to a family member |
| sc-claim-pet-grooming-or-boarding | A pet hurt or lost at grooming or boarding | A pet hurt or lost at grooming · A pet hurt or lost at boarding |
| sc-claim-phone-internet-or-tv-billing | A phone, internet or TV bill | A phone bill · An internet bill · A TV bill |
| sc-claim-professional-negligence-medical-or-dental | Harm from medical, dental or other professional care | Harm from medical care · Harm from dental care · Harm from professional care |
| sc-claim-property-damaged-lost-in-business-care | Something damaged or lost while in a business's care | Something damaged while in a business's care · Something lost while in a business's care |
| sc-claim-real-estate-agent-conduct | A real estate agent's commission or conduct | A real estate agent's commission · A real estate agent's conduct |
| sc-claim-repairer-or-storer-holding-property | A garage, repair shop or storage business keeping your item for its bill | A garage keeping your item for its bill · A repair shop keeping your item for its bill · A storage business keeping your item for its bill |
| sc-claim-romance-or-investment-scam | A romance or investment scam | A romance scam · An investment scam |
| sc-claim-salon-spa-or-tattoo-result | A salon, spa or tattoo that went wrong | A salon visit that went wrong · A spa visit that went wrong · A tattoo that went wrong |
| sc-claim-settlement-agreement-unpaid | Money owed under a settlement or repayment agreement | Money owed under a settlement agreement · Money owed under a repayment agreement |
| sc-claim-shared-driveway-or-right-of-way | A shared driveway or right of way | A shared driveway · A right of way |
| sc-claim-shared-well-or-septic | A shared well, septic or rural service | A shared well · A shared septic system · A shared rural service |
| sc-claim-sick-or-misrepresented-pet | A sick pet from a breeder or seller | A sick pet from a breeder · A sick pet from a seller |
| sc-claim-smoke-odours-or-cannabis | Smoke, smells or cannabis drifting over | Smoke drifting over · Smells drifting over · Cannabis drifting over |
| sc-claim-snow-or-leaves-dumped | Snow or leaves dumped on your property | Snow dumped on your property · Leaves dumped on your property |
| sc-claim-snow-plow-or-municipal-works-damage | Damage by a plough or municipal works | Damage by a plough · Damage by municipal works |
| sc-claim-solar-or-energy-efficiency-contract | A solar or energy-efficiency contract | A solar contract · An energy-efficiency contract |
| sc-claim-sports-league-or-camp-fees | Sports league, club or camp fees | Sports league fees · Sports club fees · Camp fees |
| sc-claim-subletter-not-paying | A subletter or roommate not paying their share | A subletter not paying their share · A roommate not paying their share |
| sc-claim-ticket-resale-or-cancelled-event | A resold ticket or a cancelled event | A resold ticket · A cancelled event |
| sc-claim-timeshare-or-vacation-club | A timeshare or vacation club | A timeshare · A vacation club |
| sc-claim-travel-agent-or-tour-operator | A travel agent or tour operator | A travel agent · A tour operator |
| sc-claim-tree-roots-damage | Tree roots damaging foundation, pipes or driveway | Tree roots damaging a foundation · Tree roots damaging pipes · Tree roots damaging a driveway |
| sc-claim-trespass-by-people-or-pets | People, pets or children coming onto your land | People coming onto your land · Pets coming onto your land · Children coming onto your land |
| sc-claim-unpaid-bonus-after-termination | A bonus or commission unpaid after leaving | A bonus unpaid after leaving · A commission unpaid after leaving |
| sc-claim-unpaid-clinic-invoice | An unpaid clinic, dental or vet invoice | An unpaid clinic invoice · An unpaid dental invoice · An unpaid vet invoice |
| sc-claim-unpaid-commission-or-expenses | Unpaid commission, bonus or expenses | Unpaid commission · Unpaid bonus · Unpaid expenses |
| sc-claim-unpaid-lesson-or-childcare-fees | Unpaid lesson, tutoring or child-care fees | Unpaid lesson fees · Unpaid tutoring fees · Unpaid child-care fees |
| sc-claim-unpaid-overtime-vacation-pay | Unpaid overtime or vacation pay | Unpaid overtime · Unpaid vacation pay |
| sc-claim-unpaid-severance | Unpaid severance or termination pay | Unpaid severance pay · Unpaid termination pay |
| sc-claim-unpaid-wages | Unpaid regular wages or final pay | Unpaid regular wages · Unpaid final pay |
| sc-claim-vehicle-repair-dispute | A repair bill or repair that did not fix it | A repair bill dispute · A repair that did not fix it |
| sc-claim-water-from-neighbouring-property | Water or flooding from next door or upstairs | Water or flooding from next door · Water or flooding from upstairs |
| sc-claim-water-heater-or-hvac-rental | A water heater or furnace rental contract | A water heater rental contract · A furnace rental contract |
| sc-claim-website-app-or-software-build | A website, app or software not delivered | A website not delivered · An app not delivered · Software not delivered |
| sc-claim-wedding-or-event-vendor-failure | A wedding or event supplier who let you down | A wedding supplier who let you down · An event supplier who let you down |

## Small Claims: the person sued

| Kind id | Library name | Short names |
|---|---|---|
| sc-defence-debt-already-paid-or-not-yours | Being sued for a debt paid, or not yours | Being sued for a debt already paid · Being sued for a debt that is not yours |
| sc-defence-sued-as-guarantor | Being sued as a guarantor or co-signer | Being sued as a guarantor · Being sued as a co-signer |
| sc-defence-sued-as-parent-owner-or-employer | Being sued as a parent, dog owner, occupier or employer | Being sued as a parent · Being sued as a dog owner · Being sued as an occupier · Being sued as an employer |
| sc-defence-sued-by-a-bank-or-lender | Being sued by a bank or lender | Being sued by a bank · Being sued by a lender |
| sc-defence-sued-by-a-collection-agency | Being sued by a collection agency or debt buyer | Being sued by a collection agency · Being sued by a debt buyer |
| sc-defence-sued-by-a-former-partner | Being sued by a former partner over money or property | Being sued by a former partner over money · Being sued by a former partner over property |
| sc-defence-sued-in-the-wrong-place | Being sued in the wrong court or place | Being sued in the wrong court · Being sued in the wrong place |
| sc-defence-wages-or-bank-account-garnished | Wages or a bank account being taken | Wages being taken · A bank account being taken |

## Civil

| Kind id | Library name | Short names |
|---|---|---|
| civil-claim-claim-against-government | Suing the Ontario government or a Crown agency | Suing the Ontario government · Suing a Crown agency |
| civil-claim-claim-against-municipality | Suing a city or town (road, sidewalk or service) | Suing a city or town over a road · Suing a city or town over a sidewalk · Suing a city or town over a service |
| civil-claim-construction-lien | Enforcing or fighting a construction lien | Enforcing a construction lien · Fighting a construction lien (side) |
| civil-claim-estate-dispute-will-challenge | Challenging a will or how an estate is handled | Challenging a will · Challenging how an estate is handled |
| civil-claim-power-of-attorney-accounting | An attorney or guardian who must account for money they managed | An attorney who must account for money they managed · A guardian who must account for money they managed |

## Family

| Kind id | Library name | Short names |
|---|---|---|
| family-matter-child-support-variation | Changing a child support order or agreement | Changing a child support order · Changing a child support agreement |
| family-matter-grandparent-contact | A grandparent or other relative seeking contact with a child | A grandparent seeking contact with a child · A relative seeking contact with a child |
| family-matter-marriage-contract | A marriage contract or cohabitation agreement | A marriage contract · A cohabitation agreement |
| family-matter-relocation | Moving with a child, or stopping a move | Moving with a child · Stopping a move with a child (side) |
| family-matter-separation-agreement | A separation agreement: making one, or setting one aside | Making a separation agreement · Setting aside a separation agreement |
| family-matter-spousal-support-variation | Changing a spousal support order or agreement | Changing a spousal support order · Changing a spousal support agreement |

## Kept whole (the parts are one thing, or the "and"/"or" is not a choice between things)

civil-claim-adverse-possession-or-boundary (A boundary or land dispute) · civil-claim-assault-and-battery ·
civil-claim-partition-or-sale-of-property (two remedies the court chooses between) · sc-claim-against-a-municipality-other
("other than roads and sidewalks") · sc-claim-contractor-took-deposit-and-left · sc-claim-copyright-or-intellectual-property ·
sc-claim-dog-bite-animal-injury · sc-claim-drainage-and-grading · sc-claim-driving-school · sc-claim-gift-or-loan-between-former-partners
(whether it was a gift or a loan is the question) · sc-claim-improper-unauthorized-towing · sc-claim-influencer-or-brand-deal-unpaid ·
sc-claim-investment-in-a-friends-business · sc-claim-minor-assault-or-battery · sc-claim-non-payment-goods-sold ·
sc-claim-rooming-or-boarding-house · sc-claim-roommate-or-shared-house · sc-claim-scam-or-fraud-recovery ·
sc-defence-served-and-confused · sc-claim-utility-work-damage · sc-claim-wrongful-dismissal
