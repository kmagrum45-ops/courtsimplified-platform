# Retrieval recall

Run 2026-12-12T11:45:24.041Z.

- **Stories with a labelled provision retrieved: 48 of 50** (small-claims: 34/35, civil: 6/7, family: 8/8)
- **Labelled provisions retrieved: 59 of 71**, of which 4 only through a followed cross-reference
- **Time** (median): writing queries 4329 ms, embedding 219 ms, whole retrieval 4612 ms; slowest 8465 ms

| story | court | result | found | missed | ms |
|---|---|---|---|---|---|
| defend-served-claim | small-claims | hit | oreg-258-98-small-claims-rules 9.01 |  | 3649 |
| they-never-answered | small-claims | hit | oreg-258-98-small-claims-rules 11.01, oreg-258-98-small-claims-rules 11.02 (ref) |  | 4349 |
| default-judgment-against-me | small-claims | hit | oreg-258-98-small-claims-rules 11.06 |  | 4021 |
| claim-not-served-yet | small-claims | **miss** |  | oreg-258-98-small-claims-rules 8.01 | 4025 |
| which-courthouse | small-claims | hit | oreg-258-98-small-claims-rules 6.01 |  | 7849 |
| conference-coming | small-claims | hit | oreg-258-98-small-claims-rules 13.02 | oreg-258-98-small-claims-rules 13.01 | 2429 |
| won-but-not-paid | small-claims | hit | oreg-258-98-small-claims-rules 20.08 |  | 4074 |
| too-much-for-small-claims | small-claims | hit | oreg-626-00-monetary-jurisdiction 1 |  | 4457 |
| appeal-small-claims | small-claims | hit | cja-courts-of-justice-act 31 |  | 4030 |
| cannot-afford-fees | small-claims | hit | ontario-fee-waiver |  | 3123 |
| old-loan | small-claims | hit | limitations-act-2002 4 | limitations-act-2002 5 | 3135 |
| found-out-late | small-claims | hit | limitations-act-2002 5 |  | 3392 |
| door-to-door | small-claims | hit | consumer-protection-act-2002 43 |  | 7185 |
| estimate-blown | small-claims | hit | consumer-protection-act-2002 10 |  | 7595 |
| mechanic-holding-car | small-claims | hit | consumer-protection-act-2002 56 | repair-and-storage-liens-act 3 | 4329 |
| lied-to-at-sale | small-claims | hit | consumer-protection-act-2002 14, consumer-protection-act-2002 18 |  | 4705 |
| product-not-fit | small-claims | hit | sale-of-goods-act 15 |  | 4978 |
| collection-calls | small-claims | hit | cpo-guide-collection-agencies | cleo-debt-and-consumer-rights-collection-agency-called-me-do-i-have-talk-them | 4612 |
| credit-report-wrong | small-claims | hit | consumer-reporting-act 13 |  | 5113 |
| deposit-kept | small-claims | hit | residential-tenancies-act-2006 106 |  | 5921 |
| landlord-walks-in | small-claims | hit | residential-tenancies-act-2006 27 |  | 4959 |
| repairs-ignored | small-claims | hit | residential-tenancies-act-2006 20 |  | 6625 |
| own-use-eviction | small-claims | hit | residential-tenancies-act-2006 48 (ref) |  | 5559 |
| dog-bite | small-claims | hit | dog-owners-liability-act 2 |  | 4474 |
| store-slip | small-claims | hit | occupiers-liability-act 3 |  | 5098 |
| city-sidewalk | small-claims | hit | municipal-act-2001 44 |  | 5167 |
| toronto-sidewalk | small-claims | hit | city-of-toronto-act-2006 42 |  | 6383 |
| newspaper-lie | small-claims | hit | libel-and-slander-act 5 |  | 8465 |
| both-at-fault-fence | small-claims | hit | negligence-act 3 |  | 4010 |
| kid-vandalism | small-claims | hit | parental-responsibility-act-2000 2 |  | 4044 |
| neighbour-trespass | small-claims | hit | trespass-to-property-act 2 (ref) |  | 3804 |
| fired-no-notice | small-claims | hit | esa-2000-ontario 57 (ref) | esa-2000-ontario 54 | 5019 |
| common-law-notice | civil | hit | decision-honda, decision-brake | decision-machtinger | 4663 |
| severance | civil | hit | esa-2000-ontario 64 |  | 6338 |
| vacation-pay | small-claims | hit | esa-2000-ontario 38, esa-2000-ontario 11 | esa-2000-ontario 35.2, esa-2000-ontario 36 | 4679 |
| overtime | small-claims | hit | esa-2000-ontario 22 |  | 4174 |
| fired-pregnant | civil | **miss** |  | human-rights-code 5, human-rights-code 10 | 4685 |
| move-away | family | hit | childrens-law-reform-act 39.3, divorce-act 16.9 |  | 4809 |
| afraid-of-ex | family | hit | family-law-act 46, childrens-law-reform-act 35 |  | 4062 |
| child-support-amount | family | hit | ontario-child-support-guidelines-full 3, federal-child-support-guidelines-full 3 |  | 3870 |
| common-law-support | family | hit | family-law-act 29 | family-law-act 30 | 4960 |
| dividing-property | family | hit | family-law-act 5 |  | 3780 |
| parenting-decisions | family | hit | childrens-law-reform-act 24 |  | 3056 |
| divorce-grounds | family | hit | divorce-act 8 |  | 3342 |
| urgent-family-motion | family | hit | family-law-rules 14, childrens-law-reform-act 36 |  | 5111 |
| summary-judgment | civil | hit | rules-of-civil-procedure 20.04, rules-of-civil-procedure 20.01 |  | 4468 |
| contractor-holdback | civil | hit | construction-act 22 |  | 4064 |
| money-paid-by-mistake | small-claims | hit | decision-garland |  | 4022 |
| insurer-bad-faith | civil | hit | decision-whiten, decision-fidler |  | 5873 |
| business-partner-lied | civil | hit | decision-bhasin, decision-callow |  | 8363 |

## Misses: what came back instead

### claim-not-served-yet

Missed: oreg-258-98-small-claims-rules 8.01

Queries:
- What is the time limit for service of a plaintiff’s claim after it is issued in an existing Ontario Small Claims Court proceeding?
- What methods of personal service or alternatives to personal service are permitted for a plaintiff’s claim on an individual in the Ontario Small Claims Court?
- When may the Ontario Small Claims Court order substituted service or dispense with service where attempts to serve a defendant have been unsuccessful?
- How may a plaintiff obtain an extension of time for service of a plaintiff’s claim in the Ontario Small Claims Court?

Retrieved:
- oreg-258-98-small-claims-rules r. 8.03 (8)-(10) [0.78]
- guide-serving-documents Alternative to personal servic [0.77]
- guide-serving-documents Personal service and alternati [0.76]
- oreg-258-98-small-claims-rules r. 8.03 (4)-(7) [0.76]
- guide-serving-documents Alternative to personal servic [0.76]
- oreg-258-98-small-claims-rules r. 8.04 [0.72]
- guide-serving-documents How long the plaintiff has to  [0.71]
- oreg-258-98-small-claims-rules r. 8.03 (1)-(3) [0.70]
- ontario-suing-someone-small-claims When your trial date is less t [0.68]
- cleo-tribunals-and-courts-how-do-i-fill-out-plaintiffs-claim-using-online-service the person or business you're  [0.68]

### conference-coming

Missed: oreg-258-98-small-claims-rules 13.01

Queries:
- What is the purpose and procedure of a settlement conference in the Ontario Small Claims Court?
- Are parties required to attend a settlement conference in the Ontario Small Claims Court, and what are the rules for attendance by a representative?
- What are the consequences of failing to attend a settlement conference in the Ontario Small Claims Court?

Retrieved:
- oreg-258-98-small-claims-rules r. 13.02 (1)-(5) [0.79]
- oreg-258-98-small-claims-rules r. 13.02 (6)-(7) [0.77]
- guide-getting-ready-for-court Who attends a settlement confe [0.77]
- oreg-258-98-small-claims-rules r. 13.03 (1)-(3) [0.75]
- guide-getting-ready-for-court Preparing for a settlement con [0.74]
- guide-getting-ready-for-court Example 3 [0.74]
- guide-getting-ready-for-court If you cannot attend on the da [0.72]
- oreg-258-98-small-claims-rules r. 2 (6)-(9) [0.72]
- scj-steps-in-a-case Trial management conference [0.72]
- oreg-258-98-small-claims-rules r. 2 (2)-(5) (ref) [0.72]

### old-loan

Missed: limitations-act-2002 5

Queries:
- What limitation period applies to commencing an action in the Ontario Small Claims Court for repayment of a loan?
- When is a claim for repayment of a loan with a fixed repayment date discovered under the Limitations Act, 2002?
- What effect does an acknowledgment of liability or part payment have on the limitation period for a debt claim before an action is commenced?

Retrieved:
- limitations-act-2002 s. 13 (1)-(3) [0.74]
- limitations-act-2002 s. 13 (8)-(11) [0.73]
- limitations-act-2002 s. 4 [0.70]
- limitations-act-2002 s. 15 (1)-(4) [0.66]
- oreg-258-98-small-claims-rules r. 11.1.01 (1)-(3) [0.65]
- consumer-reporting-act s. 23 (4) [0.62]
- provincial-offences-act s. 76 (1)-(2) [0.61]
- oreg-258-98-small-claims-rules r. 20.02 (4) [0.60]
- real-property-limitations-act s. 13 [0.59]
- limitations-act-2002 s. 13 (4)-(7) (ref) [0.73]
- oreg-258-98-small-claims-rules r. 11.03 (1)-(3) (ref) [0.65]
- oreg-258-98-small-claims-rules r. 9.03 (1)-(2) (ref) [0.65]

### mechanic-holding-car

Missed: repair-and-storage-liens-act 3

Queries:
- What provisions of Ontario consumer protection legislation govern motor vehicle repair estimates and charges exceeding an estimate?
- What authorization must a motor vehicle repairer obtain before performing repairs or charging for additional work?
- Under the Repair and Storage Liens Act, when may a repairer retain possession of a motor vehicle for unpaid repair charges?
- What procedure under the Repair and Storage Liens Act permits an owner to obtain release of a motor vehicle while disputing the repairer's lien or the amount claimed?
- Does the Small Claims Court have jurisdiction over a claim arising from disputed motor vehicle repair charges, and what procedure applies to commencing the claim?

Retrieved:
- oreg-17-05-consumer-protection-general s. 48 [0.81]
- oreg-17-05-consumer-protection-general s. 48 [0.81]
- cpo-guide-auto-repair any restrictions, limitations  [0.80]
- consumer-protection-act-2002 s. 58 (1)-(2) [0.80]
- consumer-protection-act-2002 s. 56 (1)-(2) [0.79]
- oreg-17-05-consumer-protection-general s. 49 [0.74]
- repair-and-storage-liens-act s. 24 (10)-(12) [0.73]
- repair-and-storage-liens-act s. 24 (1.2)-(4) [0.73]
- cpo-guide-auto-repair the amount you and the custome [0.72]
- repair-and-storage-liens-act s. 24 (1)-(1.1) [0.71]
- repair-and-storage-liens-act s. 24 (13)-(14) [0.71]
- cja-courts-of-justice-act s. 23 (1)-(2) [0.65]
- repair-and-storage-liens-act s. 24 (7)-(9) (ref) [0.71]
- cja-courts-of-justice-act s. 11 (1)-(2) (ref) [0.65]

### collection-calls

Missed: cleo-debt-and-consumer-rights-collection-agency-called-me-do-i-have-talk-them

Queries:
- What restrictions apply to a collection agency contacting a debtor at the debtor’s place of employment under the Collection and Debt Settlement Services Act and its regulations?
- Is a debtor required to communicate with a collection agency, and what notice may the debtor give to require communications in writing or through a legal representative?
- What limitation period applies to an action to recover an unpaid telecommunications debt, and how may acknowledgment or part payment affect that limitation period?
- How does a defendant in an Ontario Small Claims Court action plead a limitation period defence, and what is the time limit for serving and filing a Defence?

Retrieved:
- cpo-guide-collection-agencies When you can contact a debtor' [0.77]
- cpo-guide-collection-agencies If a debtor seeks legal action [0.76]
- guide-serving-documents A defence [0.75]
- oreg-258-98-small-claims-rules r. 9.01 [0.74]
- guide-making-a-claim How long the defendant to a de [0.74]
- guide-making-a-claim How long the defendant has to  [0.73]
- oreg-258-98-small-claims-rules r. 10.03 [0.73]
- cpo-guide-collection-agencies contact the debtor [0.72]
- cpo-guide-collection-agencies Rules on using aggressive tact [0.69]
- limitations-act-2002 s. 13 (8)-(11) [0.65]
- cleo-debt-and-consumer-rights-what-rules-do-collection-agencies-have-follow-and-what-are-my Rules about contacting you [0.65]
- cleo-debt-and-consumer-rights-what-rules-do-collection-agencies-have-follow-and-what-are-my only at certain times of the d [0.65]
- limitations-act-2002 s. 13 (1)-(3) (ref) [0.65]
- limitations-act-2002 s. 13 (4)-(7) (ref) [0.65]

### fired-no-notice

Missed: esa-2000-ontario 54

Queries:
- Does the Ontario Small Claims Court have jurisdiction over an employee’s claim for damages for wrongful dismissal and unpaid termination entitlements?
- What notice of termination or termination pay is required under the Employment Standards Act, 2000 when an employer terminates employment without notice, and what exemptions apply?
- When is an employee entitled to severance pay under the Employment Standards Act, 2000?
- What reasonable notice or damages in lieu of reasonable notice may an employee claim at common law for dismissal without cause?
- How does filing a civil proceeding for wrongful dismissal affect an employee’s entitlement to file a complaint under the Employment Standards Act, 2000?
- What limitation period and requirements for commencing an action by Plaintiff’s Claim apply to a wrongful dismissal claim in the Small Claims Court?

Retrieved:
- esa-2000-ontario s. 64 (1)-(2) [0.78]
- esa-guide-termination Termination pay [0.76]
- esa-2000-ontario s. 97 (1)-(4) [0.75]
- esa-2000-ontario s. 61 (1)-(1.1) [0.75]
- esa-2000-ontario s. 98 (1)-(2) [0.74]
- esa-guide-termination Written notice of termination [0.74]
- esa-guide-termination See also: Employment Standards [0.73]
- esa-guide-termination Termination of employment defi [0.73]
- oreg-258-98-small-claims-rules r. 11.1.01 (1)-(3) [0.66]
- decision-brake paras. 4-9 [0.65]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (1)-(2) [0.64]
- decision-honda para. 50 [0.64]
- esa-2000-ontario s. 57 (ref) [0.75]
- esa-2000-ontario s. 58 (1)-(3) (ref) [0.75]
- oreg-258-98-small-claims-rules r. 11.03 (1)-(3) (ref) [0.66]
- oreg-258-98-small-claims-rules r. 9.03 (1)-(2) (ref) [0.66]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (3) (ref) [0.64]

### common-law-notice

Missed: decision-machtinger

Queries:
- In a wrongful dismissal action in the Superior Court of Justice, when is an employee entitled to common law reasonable notice or damages in lieu of notice beyond the minimum entitlements under the Employment Standards Act, 2000?
- What requirements must an employment contract’s termination provision satisfy to limit an employee’s entitlements on termination without cause?
- How are age, length of service, character of employment and availability of similar employment considered in determining the reasonable notice period?
- What are an employee’s entitlements to termination pay and severance pay under the Employment Standards Act, 2000 following termination without cause due to restructuring?
- What is the duty to mitigate damages in a wrongful dismissal action, and how does the availability of comparable employment affect that duty?

Retrieved:
- decision-brake paras. 157-158 [0.78]
- decision-red-deer  [0.76]
- decision-red-deer  [0.75]
- decision-red-deer  [0.75]
- esa-2000-ontario s. 64 (1)-(2) [0.72]
- decision-red-deer  [0.72]
- esa-2000-ontario s. 65 (3)-(5) [0.71]
- decision-honda para. 50 [0.71]
- decision-honda paras. 26-28 [0.68]
- esa-2000-ontario s. 63 (2.3)-(3) [0.68]
- esa-2000-ontario s. 65 (6)-(8) [0.68]
- decision-waksdale para. 9 [0.68]
- esa-2000-ontario s. 57 (ref) [0.71]
- esa-2000-ontario s. 58 (1)-(3) (ref) [0.71]
- esa-2000-ontario s. 66.1 (5)-(9) (ref) [0.68]
- esa-2000-ontario s. 65 (1)-(2.1) (ref) [0.68]

### vacation-pay

Missed: esa-2000-ontario 35.2, esa-2000-ontario 36

Queries:
- What provisions of the Employment Standards Act, 2000 govern an employer’s obligation to pay accrued vacation pay upon an employee’s resignation?
- What is the statutory deadline for payment of outstanding wages, including vacation pay, when an employee’s employment ends?
- Does the Small Claims Court have jurisdiction over a claim for unpaid vacation pay following resignation?
- How does filing a complaint under the Employment Standards Act, 2000 affect an employee’s right to commence a civil proceeding for unpaid vacation pay?
- What limitation period and procedural requirements apply to commencing a plaintiff’s claim in the Small Claims Court for unpaid vacation pay?

Retrieved:
- esa-2000-ontario s. 76 (1)-(2) [0.81]
- esa-2000-ontario s. 38 [0.78]
- esa-2000-ontario s. 97 (1)-(4) [0.72]
- esa-2000-ontario s. 11 (5) [0.66]
- canada-labour-code s. 188 [0.66]
- esa-guide-vacation When employment ends [0.66]
- esa-guide-vacation When employment ends [0.66]
- canada-labour-code s. 247.991 (5) [0.64]
- historical-proceedings-against-the-crown-act-2006-10-19 s. 7 (1)-(2) [0.61]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (1)-(2) [0.61]
- historical-proceedings-against-the-crown-act-2004-11-04 s. 7 (1)-(2) [0.60]
- historical-proceedings-against-the-crown-act-2007-05-17 s. 7 (1)-(2) [0.60]
- canada-labour-code s. 247.99 (1)-(3) (ref) [0.64]
- historical-proceedings-against-the-crown-act-2006-10-19 s. 7 (3) (ref) [0.61]
- historical-proceedings-against-the-crown-act-2007-07-25 s. 7 (3) (ref) [0.61]
- historical-proceedings-against-the-crown-act-2004-11-04 s. 7 (3) (ref) [0.60]
- historical-proceedings-against-the-crown-act-2007-05-17 s. 7 (3) (ref) [0.60]

### fired-pregnant

Missed: human-rights-code 5, human-rights-code 10

Queries:
- Does termination of employment because of pregnancy constitute discrimination in employment on the basis of sex under the Ontario Human Rights Code?
- What protections against dismissal apply under the Employment Standards Act, 2000 where an employee is pregnant or eligible for pregnancy leave?
- What notice of termination, termination pay or damages for wrongful dismissal may an employee claim where the employer alleges that the employee’s position was eliminated?
- In a civil proceeding before the Ontario Superior Court of Justice, when may a plaintiff seek damages for infringement of rights under the Human Rights Code together with a claim for wrongful dismissal?

Retrieved:
- esa-2000-ontario s. 46 (1)-(4) [0.76]
- decision-jaffer para. 44 [0.73]
- esa-2000-ontario s. 47 (1)-(2) [0.70]
- canada-labour-code s. 209.3 (1)-(2) [0.70]
- esa-2000-ontario s. 48 (1)-(2.1) [0.69]
- decision-jaffer para. 43 [0.69]
- esa-2000-ontario s. 51 (5) [0.69]
- decision-jaffer para. 42 [0.67]
- human-rights-code s. 46.1 (1)-(2) [0.67]
- esa-guide-termination Constructive dismissal [0.66]
- esa-guide-termination See also: Employment Standards [0.66]
- decision-jaffer paras. 37-38 [0.66]
- canada-labour-code s. 206.3 (1)-(3) (ref) [0.70]
- canada-labour-code s. 206.9 (ref) [0.70]
- esa-2000-ontario s. 32 (ref) [0.69]
- esa-2000-ontario s. 53 (1)-(2) (ref) [0.69]
- esa-2000-ontario s. 51 (1)-(4) (ref) [0.69]

### common-law-support

Missed: family-law-act 30

Queries:
- What is the definition of “spouse” for the purpose of entitlement to spousal support under Part III of Ontario’s Family Law Act where the parties cohabited but were not married?
- How are entitlement to spousal support and the amount and duration of support determined under the Family Law Act, including the economic consequences of the relationship and responsibility for the care of a child?
- How does an unmarried spouse commence an application for spousal support in the Ontario family courts under the Family Law Rules?
- When may a party seek a temporary order for spousal support pending determination of an application under the Family Law Act?

Retrieved:
- family-law-act s. 29 [0.75]
- family-law-act s. 33 (9) [0.69]
- workplace-safety-and-insurance-act-1997 s. 103.1 [0.68]
- interjurisdictional-support-orders-act-2002 s. 5 (1)-(3) [0.68]
- family-law-act s. 1 (1)-(2) [0.68]
- family-law-act s. 33 (9)-(10) [0.68]
- decision-bracklow para. 8 [0.67]
- succession-law-reform-act s. 64 [0.67]
- succession-law-reform-act s. 60 (1)-(2) [0.67]
- decision-bracklow para. 8 [0.66]
- decision-bracklow para. 39 [0.66]
- decision-bracklow paras. 37-38 [0.65]
- succession-law-reform-act s. 62 (1) (ref) [0.67]
- succession-law-reform-act s. 63 (1)-(2) (ref) [0.67]
- succession-law-reform-act s. 58 (1)-(3) (ref) [0.67]
