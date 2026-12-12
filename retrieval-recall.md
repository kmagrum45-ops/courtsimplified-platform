# Retrieval recall

Run 2026-12-12T13:48:33.794Z.

- **Stories with a labelled provision retrieved: 46 of 50** (small-claims: 32/35, civil: 6/7, family: 8/8)
- **Labelled provisions retrieved: 55 of 71**, of which 1 only through a followed cross-reference
- **Time** (median): writing queries 4485 ms, embedding 259 ms, whole retrieval 4834 ms; slowest 8130 ms

| story | court | result | found | missed | ms |
|---|---|---|---|---|---|
| defend-served-claim | small-claims | hit | oreg-258-98-small-claims-rules 9.01 |  | 3619 |
| they-never-answered | small-claims | **miss** |  | oreg-258-98-small-claims-rules 11.01, oreg-258-98-small-claims-rules 11.02 | 4269 |
| default-judgment-against-me | small-claims | hit | oreg-258-98-small-claims-rules 11.06 |  | 3380 |
| claim-not-served-yet | small-claims | hit | oreg-258-98-small-claims-rules 8.01 |  | 3083 |
| which-courthouse | small-claims | hit | oreg-258-98-small-claims-rules 6.01 |  | 6664 |
| conference-coming | small-claims | hit | oreg-258-98-small-claims-rules 13.02 | oreg-258-98-small-claims-rules 13.01 | 2335 |
| won-but-not-paid | small-claims | hit | oreg-258-98-small-claims-rules 20.08 |  | 3927 |
| too-much-for-small-claims | small-claims | hit | oreg-626-00-monetary-jurisdiction 1 |  | 6026 |
| appeal-small-claims | small-claims | hit | cja-courts-of-justice-act 31 |  | 5147 |
| cannot-afford-fees | small-claims | hit | ontario-fee-waiver |  | 3146 |
| old-loan | small-claims | hit | limitations-act-2002 4 | limitations-act-2002 5 | 3165 |
| found-out-late | small-claims | hit | limitations-act-2002 5 |  | 3345 |
| door-to-door | small-claims | hit | consumer-protection-act-2002 43 |  | 6138 |
| estimate-blown | small-claims | hit | consumer-protection-act-2002 10 |  | 6870 |
| mechanic-holding-car | small-claims | hit | consumer-protection-act-2002 56, repair-and-storage-liens-act 3 |  | 4864 |
| lied-to-at-sale | small-claims | hit | consumer-protection-act-2002 18 | consumer-protection-act-2002 14 | 4763 |
| product-not-fit | small-claims | hit | sale-of-goods-act 15 |  | 5363 |
| collection-calls | small-claims | hit | cpo-guide-collection-agencies | cleo-debt-and-consumer-rights-collection-agency-called-me-do-i-have-talk-them | 7133 |
| credit-report-wrong | small-claims | hit | consumer-reporting-act 13 |  | 5321 |
| deposit-kept | small-claims | hit | residential-tenancies-act-2006 106 |  | 5837 |
| landlord-walks-in | small-claims | hit | residential-tenancies-act-2006 27 |  | 3687 |
| repairs-ignored | small-claims | hit | residential-tenancies-act-2006 20 |  | 7223 |
| own-use-eviction | small-claims | hit | residential-tenancies-act-2006 48 |  | 4855 |
| dog-bite | small-claims | hit | dog-owners-liability-act 2 |  | 3859 |
| store-slip | small-claims | hit | occupiers-liability-act 3 |  | 5239 |
| city-sidewalk | small-claims | hit | municipal-act-2001 44 |  | 4749 |
| toronto-sidewalk | small-claims | hit | city-of-toronto-act-2006 42 |  | 8130 |
| newspaper-lie | small-claims | hit | libel-and-slander-act 5 |  | 4997 |
| both-at-fault-fence | small-claims | hit | negligence-act 3 |  | 4653 |
| kid-vandalism | small-claims | hit | parental-responsibility-act-2000 2 |  | 4210 |
| neighbour-trespass | small-claims | hit | trespass-to-property-act 2 |  | 4176 |
| fired-no-notice | small-claims | hit | esa-2000-ontario 57 (ref) | esa-2000-ontario 54 | 4666 |
| common-law-notice | civil | hit | decision-honda, decision-brake | decision-machtinger | 5368 |
| severance | civil | hit | esa-2000-ontario 64 |  | 6172 |
| vacation-pay | small-claims | **miss** |  | esa-2000-ontario 38, esa-2000-ontario 11, esa-2000-ontario 35.2, esa-2000-ontario 36 | 4237 |
| overtime | small-claims | hit | esa-2000-ontario 22 |  | 5055 |
| fired-pregnant | civil | **miss** |  | human-rights-code 5, human-rights-code 10 | 4895 |
| move-away | family | hit | childrens-law-reform-act 39.3, divorce-act 16.9 |  | 6232 |
| afraid-of-ex | family | hit | family-law-act 46, childrens-law-reform-act 35 |  | 5305 |
| child-support-amount | family | hit | ontario-child-support-guidelines-full 3, federal-child-support-guidelines-full 3 |  | 3992 |
| common-law-support | family | hit | family-law-act 29 | family-law-act 30 | 3853 |
| dividing-property | family | hit | family-law-act 5 |  | 3629 |
| parenting-decisions | family | hit | childrens-law-reform-act 24 |  | 3436 |
| divorce-grounds | family | hit | divorce-act 8 |  | 3372 |
| urgent-family-motion | family | hit | family-law-rules 14, childrens-law-reform-act 36 |  | 5112 |
| summary-judgment | civil | hit | rules-of-civil-procedure 20.04, rules-of-civil-procedure 20.01 |  | 3731 |
| contractor-holdback | civil | hit | construction-act 22 |  | 4277 |
| money-paid-by-mistake | small-claims | **miss** |  | decision-garland | 4834 |
| insurer-bad-faith | civil | hit | decision-whiten, decision-fidler |  | 5197 |
| business-partner-lied | civil | hit | decision-bhasin, decision-callow |  | 7224 |

## Misses: what came back instead

### they-never-answered

Missed: oreg-258-98-small-claims-rules 11.01, oreg-258-98-small-claims-rules 11.02

Queries:
- What is the time limit for a defendant to serve and file a defence in an Ontario Small Claims Court action after service of the plaintiff’s claim?
- What procedure must a plaintiff follow to have a defendant noted in default for failing to file a defence in the Ontario Small Claims Court?
- When may a plaintiff obtain default judgment for a debt or liquidated demand after a defendant has been noted in default?
- When must a plaintiff request an assessment of damages, and what evidence is required to obtain default judgment for an unliquidated claim?

Retrieved:
- ontario-suing-someone-small-claims If no Defence is filed within  [0.83]
- guide-making-a-claim If the defendant to the defend [0.82]
- scj-steps-in-a-case Default Proceedings [0.81]
- ontario-suing-someone-small-claims If no Defence is filed within  [0.81]
- scj-default-proceedings Default proceedings [0.80]
- cleo-tribunals-and-courts-i-filed-online-non-liquidated-damages-can-i-get-default-judgment  [0.76]
- cleo-tribunals-and-courts-i-filed-online-non-liquidated-damages-can-i-get-default-judgment you're suing someone because t [0.75]
- oreg-258-98-small-claims-rules r. 11.03 (4)-(7) [0.74]
- cleo-tribunals-and-courts-i-filed-online-liquidated-damages-can-i-get-default-judgment written in a contract [0.73]
- cleo-tribunals-and-courts-i-filed-online-liquidated-damages-can-i-get-default-judgment  [0.73]
- guide-making-a-claim How long the defendant to a de [0.72]
- oreg-258-98-small-claims-rules r. 9.01 [0.71]
- oreg-258-98-small-claims-rules r. 8.01 (1)-(5.1) (ref) [0.74]

### conference-coming

Missed: oreg-258-98-small-claims-rules 13.01

Queries:
- What is the purpose of a settlement conference in the Ontario Small Claims Court?
- Who is required to attend a settlement conference in the Ontario Small Claims Court, and what are the requirements for attendance by a representative?
- What are the consequences of failing to attend a settlement conference in the Ontario Small Claims Court?

Retrieved:
- guide-getting-ready-for-court Who attends a settlement confe [0.81]
- oreg-258-98-small-claims-rules r. 13.02 (1)-(5) [0.81]
- oreg-258-98-small-claims-rules r. 13.02 (6)-(7) [0.77]
- oreg-258-98-small-claims-rules r. 13.03 (1)-(3) [0.73]
- guide-getting-ready-for-court If you cannot attend on the da [0.72]
- oreg-258-98-small-claims-rules r. 17.01 (1)-(2.1) [0.72]
- guide-getting-ready-for-court Objecting to change of attenda [0.71]
- scj-steps-in-a-case Important information for befo [0.70]
- guide-getting-ready-for-court Example 3 [0.67]
- scj-steps-in-a-case Trial management conference [0.65]
- oreg-258-98-small-claims-rules r. 17.01 (3)-(5) (ref) [0.72]

### old-loan

Missed: limitations-act-2002 5

Queries:
- What limitation period applies to commencing an action in the Small Claims Court for repayment of a loan?
- When is a claim for repayment of a loan with a fixed repayment date discovered under the Limitations Act, 2002?
- What effect does an acknowledgment of liability or part payment have on the limitation period for a claim to recover a debt?

Retrieved:
- limitations-act-2002 s. 13 (1)-(3) [0.73]
- limitations-act-2002 s. 13 (8)-(11) [0.72]
- limitations-act-2002 s. 4 [0.70]
- limitations-act-2002 s. 15 (1)-(4) [0.66]
- oreg-258-98-small-claims-rules r. 11.1.01 (1)-(3) [0.62]
- statutory-conditions s. 9 (3)-(4) [0.61]
- oreg-258-98-small-claims-rules r. 20.07 (5) [0.59]
- consumer-reporting-act s. 23 (4) [0.59]
- real-property-limitations-act s. 13 [0.58]
- securities-act s. 138.14 (1) [0.58]
- limitations-act-2002 s. 13 (4)-(7) (ref) [0.72]
- oreg-258-98-small-claims-rules r. 11.03 (1)-(3) (ref) [0.62]
- oreg-258-98-small-claims-rules r. 9.03 (1)-(2) (ref) [0.62]
- oreg-258-98-small-claims-rules r. 20.07 (2)-(4) (ref) [0.59]
- securities-act s. 138.3 (1) (ref) [0.58]

### lied-to-at-sale

Missed: consumer-protection-act-2002 14

Queries:
- What remedies are available under the Consumer Protection Act for a false, misleading or deceptive representation concerning the condition or quality of used goods?
- What implied conditions or warranties apply under the Sale of Goods Act where used goods do not correspond with their description or are not reasonably fit for their intended purpose?
- When may a purchaser rescind a contract for misrepresentation or breach of condition and recover the purchase price?
- How does a purchaser commence a claim in the Ontario Small Claims Court for rescission, recovery of the purchase price or damages arising from the sale of goods?

Retrieved:
- ontario-cpa-rights Misrepresentation [0.72]
- sale-of-goods-act s. 14 [0.72]
- sale-of-goods-act s. 15 [0.72]
- oreg-258-98-small-claims-rules r. 7.01 (1)-(2) [0.69]
- cleo-tribunals-and-courts-how-do-i-start-claim-small-claims-court-online-service Language rights [0.68]
- sale-of-goods-act s. 16 (1)-(2) [0.68]
- ontario-cpa-rights recommending unnecessary repai [0.66]
- ontario-suing-someone-small-claims If you think you can’t afford  [0.66]
- sale-of-goods-act s. 53 [0.66]
- consumer-protection-act-2002 s. 18 (8)-(12) [0.66]
- oreg-258-98-small-claims-rules r. 10.01 (1)-(4) [0.65]
- condominium-act-1998 s. 73 (3) [0.61]

### collection-calls

Missed: cleo-debt-and-consumer-rights-collection-agency-called-me-do-i-have-talk-them

Queries:
- What restrictions apply to a collection agency contacting a debtor at the debtor’s place of employment, and is the debtor required to communicate with the collection agency?
- What notice and verification of an alleged debt must a collection agency provide, and how may a debtor dispute the debt or require further communication to be in writing?
- How does the limitation period apply to an action to recover an unpaid telecommunications debt, including the effect of an acknowledgment or part payment?
- What are the requirements and time limits for a defendant to serve and file a Defence in the Ontario Small Claims Court, including pleading a limitation-period defence?

Retrieved:
- cpo-guide-collection-agencies When you can contact a debtor' [0.76]
- guide-making-a-claim How long the defendant to a de [0.75]
- guide-serving-documents A defence [0.74]
- guide-making-a-claim How long the defendant has to  [0.74]
- oreg-258-98-small-claims-rules r. 9.01 [0.73]
- cpo-guide-collection-agencies contact the debtor [0.72]
- cpo-guide-collection-agencies If a debtor seeks legal action [0.71]
- oreg-258-98-small-claims-rules r. 10.03 [0.71]
- cleo-debt-and-consumer-rights-what-rules-do-collection-agencies-have-follow-and-what-are-my Rules about contacting you [0.70]
- cleo-debt-and-consumer-rights-what-rules-do-collection-agencies-have-follow-and-what-are-my only at certain times of the d [0.68]
- limitations-act-2002 s. 13 (8)-(11) [0.68]
- cpo-guide-collection-agencies the agency's authority to dema [0.68]
- limitations-act-2002 s. 13 (1)-(3) (ref) [0.68]
- limitations-act-2002 s. 13 (4)-(7) (ref) [0.68]

### fired-no-notice

Missed: esa-2000-ontario 54

Queries:
- Does the Ontario Small Claims Court have jurisdiction over a claim for damages for wrongful dismissal?
- What notice of termination or termination pay is required under the Employment Standards Act, 2000 when an employer terminates employment without notice?
- When is an employee entitled to severance pay under the Employment Standards Act, 2000?
- What reasonable notice or damages in lieu of notice may an employee claim at common law for dismissal without cause?
- What restrictions apply to pursuing both a civil proceeding for wrongful dismissal and a complaint for termination pay or severance pay under the Employment Standards Act, 2000?
- What limitation period and requirements govern commencing a wrongful dismissal action by filing and serving a Plaintiff’s Claim in the Small Claims Court?

Retrieved:
- esa-2000-ontario s. 98 (1)-(2) [0.80]
- esa-2000-ontario s. 97 (1)-(4) [0.80]
- esa-2000-ontario s. 64 (1)-(2) [0.78]
- esa-guide-termination Termination pay [0.75]
- esa-2000-ontario s. 61 (1)-(1.1) [0.73]
- esa-guide-termination See also: Employment Standards [0.69]
- guide-serving-documents How long the plaintiff has to  [0.66]
- oreg-258-98-small-claims-rules r. 11.1.01 (1)-(3) [0.66]
- historical-proceedings-against-the-crown-act-2006-10-19 s. 7 (1)-(2) [0.65]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (1)-(2) [0.65]
- decision-honda para. 50 [0.64]
- decision-jaffer para. 44 [0.61]
- esa-2000-ontario s. 57 (ref) [0.73]
- esa-2000-ontario s. 58 (1)-(3) (ref) [0.73]
- oreg-258-98-small-claims-rules r. 11.03 (1)-(3) (ref) [0.66]
- oreg-258-98-small-claims-rules r. 9.03 (1)-(2) (ref) [0.66]
- historical-proceedings-against-the-crown-act-2006-10-19 s. 7 (3) (ref) [0.65]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (3) (ref) [0.65]

### common-law-notice

Missed: decision-machtinger

Queries:
- In an action before the Ontario Superior Court of Justice for wrongful dismissal, when is an employee entitled to common law reasonable notice or damages in lieu of notice beyond minimum entitlements under the Employment Standards Act, 2000?
- What requirements must an employment contract’s termination provision satisfy to validly limit an employee’s entitlements on termination without cause?
- How are reasonable notice damages assessed having regard to the employee’s age, length of service, character of employment and availability of similar employment?
- What are the distinct entitlements to termination pay and severance pay under the Employment Standards Act, 2000 when employment is terminated because of restructuring?
- What duty to mitigate damages applies to a wrongful dismissal claim, and how does the availability of comparable employment affect that duty?

Retrieved:
- decision-brake paras. 157-158 [0.79]
- decision-red-deer  [0.74]
- decision-red-deer  [0.74]
- decision-red-deer  [0.74]
- decision-honda para. 50 [0.73]
- decision-red-deer  [0.72]
- esa-2000-ontario s. 64 (1)-(2) [0.70]
- decision-potter para. 77 [0.70]
- decision-honda para. 25 [0.70]
- decision-honda para. 59 [0.69]
- decision-waksdale para. 9 [0.69]
- esa-2000-ontario s. 63 (2.3)-(3) [0.69]
- esa-2000-ontario s. 66.1 (5)-(9) (ref) [0.69]

### vacation-pay

Missed: esa-2000-ontario 38, esa-2000-ontario 11, esa-2000-ontario 35.2, esa-2000-ontario 36

Queries:
- What provisions of the Employment Standards Act, 2000 govern payment of accrued vacation pay upon an employee’s resignation and the deadline for payment of outstanding wages?
- Does the Ontario Small Claims Court have jurisdiction over an employee’s civil claim for unpaid vacation pay following resignation?
- What restrictions apply to pursuing a civil proceeding for unpaid vacation pay where an employment standards complaint has been filed, or to filing a complaint where a civil proceeding has been commenced?
- What limitation period and commencement requirements apply to a plaintiff’s claim for unpaid vacation pay in the Ontario Small Claims Court?

Retrieved:
- esa-2000-ontario s. 76 (1)-(2) [0.81]
- esa-2000-ontario s. 97 (1)-(4) [0.74]
- esa-2000-ontario s. 37 (1)-(2) [0.65]
- digital-platform-workers-rights-act s. 27 (1)-(2) [0.64]
- termination-and-severance-of-employment s. 7 [0.64]
- esa-2000-ontario s. 35.1 (1)-(2) [0.62]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (1)-(2) [0.61]
- historical-proceedings-against-the-crown-act-2006-10-19 s. 7 (1)-(2) [0.60]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (3) (ref) [0.61]
- historical-proceedings-against-the-crown-act-2006-10-19 s. 7 (3) (ref) [0.60]

### fired-pregnant

Missed: human-rights-code 5, human-rights-code 10

Queries:
- In a civil action before the Ontario Superior Court of Justice, when does termination of employment constitute discrimination because of sex, including pregnancy, contrary to the Human Rights Code?
- What protections against dismissal because of pregnancy apply under the Employment Standards Act, 2000, including where an employer asserts that the employee’s position was eliminated?
- In a wrongful dismissal action, what notice of termination, termination pay, severance pay or damages in lieu of reasonable notice may an employee claim?
- Under what circumstances may the Ontario Superior Court of Justice award remedies for infringement of the Human Rights Code in a civil proceeding, and how does this affect an application to the Human Rights Tribunal of Ontario?

Retrieved:
- human-rights-code s. 46.1 (1)-(2) [0.70]
- decision-honda para. 50 [0.68]
- esa-guide-termination See also: Employment Standards [0.68]
- human-rights-code s. 45.2 (1)-(2) [0.68]
- decision-jaffer para. 44 [0.67]
- decision-brake paras. 1-3 [0.67]
- esa-2000-ontario s. 46 (1)-(4) [0.67]
- decision-brake paras. 4-9 [0.66]
- decision-jaffer para. 43 [0.66]
- human-rights-code s. 34 (10)-(12) [0.66]
- decision-whiten para. 78 [0.66]
- cleo-human-rights-what-if-im-not-hired-because-employer-discriminates-against-me-1 Reviewed: January 31, 2025 [0.65]
- human-rights-code s. 34 (1)-(4) (ref) [0.68]
- human-rights-code s. 34 (5)-(9) (ref) [0.66]

### common-law-support

Missed: family-law-act 30

Queries:
- Does an unmarried cohabiting partner qualify as a spouse for the purpose of spousal support under the Ontario Family Law Act?
- What factors determine entitlement to spousal support following the breakdown of a common-law relationship, including contributions to child care and resulting economic disadvantage?
- How does a spouse commence an application for spousal support in the Ontario family courts under the Family Law Rules?
- When may the court make a temporary order for spousal support pending the determination of a support application?

Retrieved:
- decision-bracklow paras. 59-60 [0.72]
- decision-bracklow para. 40 [0.72]
- decision-bracklow para. 49 [0.72]
- decision-bracklow para. 39 [0.72]
- interjurisdictional-support-orders-act-2002 s. 5 (1)-(3) [0.70]
- family-law-act s. 29 [0.68]
- family-law-act s. 33 (1)-(3) [0.67]
- family-law-rules r. 8 (1)-(1.2) [0.67]
- family-law-act s. 7 (1)-(3) [0.67]
- family-law-rules r. 5 (1) [0.66]
- family-law-act s. 44 (1)-(2) [0.65]
- succession-law-reform-act s. 64 [0.65]
- family-law-rules r. 32.1 (1)-(2) (ref) [0.67]
- family-law-rules r. 14 (21)-(24) (ref) [0.67]
- family-law-act s. 5 (1)-(3) (ref) [0.67]
- family-law-act s. 37 (1)-(2) (ref) [0.65]
- succession-law-reform-act s. 62 (1) (ref) [0.65]
- succession-law-reform-act s. 63 (1)-(2) (ref) [0.65]

### money-paid-by-mistake

Missed: decision-garland

Queries:
- What restitutionary remedies are available in Ontario for money paid by mistake and unjust enrichment where the recipient refuses repayment?
- Does the Ontario Small Claims Court have jurisdiction over a claim for recovery of money transferred electronically to an unintended recipient?
- How is a proceeding for recovery of money paid by mistake commenced by Plaintiff’s Claim in the Ontario Small Claims Court, and what material facts must be pleaded?
- What limitation period applies to a claim for recovery of money paid by mistake, and when is the claim discovered?
- What procedures are available to identify an intended defendant and serve a Plaintiff’s Claim where the plaintiff knows only the recipient’s electronic contact information?

Retrieved:
- guide-making-a-claim Settling a case [0.69]
- ontario-suing-someone-small-claims If you think you can’t afford  [0.68]
- oreg-258-98-small-claims-rules r. 7.01 (1)-(2) [0.68]
- guide-making-a-claim How to fill out the claim form [0.67]
- guide-making-a-claim Checklist: Making a claim [0.67]
- decision-kerr paras. 55-57 [0.64]
- decision-kerr para. 55 [0.63]
- guide-serving-documents When you are serving by email, [0.63]
- decision-kerr paras. 47-48 [0.63]
- cleo-tribunals-and-courts-how-do-i-stop-claim-i-filed-using-small-claims-online-service Legal help [0.62]
- guide-serving-documents Example 3 [0.62]
- limitations-act-2002 s. 4 [0.58]
