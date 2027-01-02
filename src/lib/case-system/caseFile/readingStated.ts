/**
 * THE FACTS THE AI READ, CHECKED BY RULES (site owner, 2 Dec 2026, combined prompt for Lane A, design step 5: "One AI
 * reading call returns a structured result: the kind of claim, the side, every fact it can read, each tagged 'stated in
 * story'; the facts still missing or unclear ... Rules code is only a checker").
 *
 * The reading (understanding/understandCase.ts) returns `stated`: [{ fact, value, quote }], one entry for each fact of
 * READ_FACTS the story states, with the story's own words. Nothing is taken on the model's word. An entry is kept only
 * when:
 *   fact     it is one of READ_FACTS (the page 1 facts by their registry id; never a name: names stay with the local
 *            reader and never reach the model, privacy/nameLabels.ts);
 *   quote    its words are in the story, word for word (spacing, quote marks and case aside), and at least three words;
 *   value    the quote holds it: an amount's digits; a date the quote writes (a day, or a month and year); for words,
 *            every content word of the value is in the quote (the value adds nothing the story does not say); for a
 *            yes/no fact, "Yes" or "No" AND the quote's own words show that answer, by the fact's own check (YES_NO_SHOWN;
 *            owner, 2 Dec 2026: "kept only when its quote itself shows the answer, not merely when the quote is somewhere
 *            in the story ... A 'No' the quote does not show is never kept, because a wrong 'No' hides rules"). A yes/no
 *            fact not kept is asked on page 1.
 * The first kept entry of a fact is the fact's. Every entry not kept is listed with its reason, for the run's table, never
 * shown to the person. Pure. States no law. No model call.
 */
import { amountNumber, dollarFiguresIn } from "../format/dollarFigures";
import { rateOf } from "../format/interestRate";
import { formatAmount } from "../format/recordedAmount";
import { addDays } from "../deadlines/holidays";
import { findDates, formatForCourt, isRealIsoDate, mightNameMonthWithoutYear, namesMonthWithoutYear, speaksOfAnotherYear, startOfMonthRange, timeBesideDay, todayInOntario } from "../dates";
import { SERVED_WORDS } from "../servedWords";
import { courtCityIn, writesCity } from "./courtCity";
import type { CaseFact } from "./factsOfQuestion";
import { sentences, sentenceSpans } from "../sentences";
import { fitsFactType, isPlaceName } from "./factTypes";
import type { CaseFile } from "./caseFile";
import { storyReadOf } from "../flow/storyStated";
import { PARTY_READ_FACTS, type PartyReadFact } from "./partyReadFacts";
import { contactValuesIn, PERSON_ROLES, type PersonRole, type ReadPerson } from "../parties/parties";
import { ESTIMATE_QUESTION } from "./estimateExceeded";
import { ADMISSION_NONE, deniesOwing } from "../forms/admission";
import { monthAndDayWritten } from "./storyEvents";
import { isProvinceWord, provinceCode } from "../parties/province";

/** The facts the reading reads, by registry id, each with its value type (factTypes.ts) and what it means for the model. */
export const READ_FACTS = {
  // Story 26 (the person sued AND sued back): the person's own claim, never the claim against them, when they bring one
  // (the code that replaced the reading's amount with a regex figure is gone, 9 Dec 2026).
  amount: { type: "amount", means: "the amount of money the person claims from the other side; for a person who is only being sued, the amount claimed against them. When the person brings a claim and is also sued back, their own claim" },
  // The day the two-year limit is counted from: "the day the act or omission on which the claim is based took place"
  // (Limitations Act, 2002, s. 5 (2); stage-map/citations.ts). Site owner, 16 Dec 2026: on main run 49915045826 T1's reading
  // gave the breakdown (September 5) instead of the sale (August 15), three weeks later than the safe date. The examples
  // are T1-style but not the test stories, so scripts/eval/whenHappenedStability.ts measures the rule, not a memorised answer.
  // Never an example pointing at a day money was due or not paid: run 48965862783 gave a loan's due day for it (check 1.5).
  whenHappened: { type: "date", means: "the day of the act or omission the claim is based on (the day the law counts the time to sue from): the day of the sale, the loan, the false statement, the work done, or the damage being caused. Never the day a problem was found out or showed itself, never a later consequence (a breakdown, a repair, a bill, a demand letter), never the day the person was served with court papers, and never a court date. One day (YYYY-MM-DD), or one month when the story gives only the month; never a range or a list of dates. For example: \"I bought a used fridge from her on March 3 2026; on April 20 it stopped cooling and the repair shop found it had been flooded\" gives 2026-03-03 (the sale), not April 20; \"he told me the roof was new when he sold me the house on May 2 2026, and in June it leaked\" gives 2026-05-02 (the statement and the sale), not June; \"the deck they built in May rotted through by October\" gives the month of May (the work), not October" },
  // B0 (site owner's live test, 8 Dec 2026, story b0): "they refuse to pay me the 4000 they owe me" is the outcome the person
  // suing asks for, and the reading returned no "wants" for it (one reading, 8 Dec: five facts kept, none dropped, no
  // "wants"), so page 1 asked the outcome question (sc-remedy-sought) blank. Never for the person being sued: money
  // the other side says they owe is not what they want.
  wants: { type: "words", means: "what the person wants (their outcome). For the person bringing the claim, money they say they are owed and not paid is what they want: quote the words that say it is owed" },
  agreementTerms: { type: "words", means: "what was agreed between the parties" },
  // E2 (site owner's round of 15 Dec 2026): "Evidence you have" lists every document the story names. T1 left out the
  // repair's invoice, the tow's receipt and the demand letter; T2 listed only the email. The old wording ("the evidence
  // the person says they have") kept only what the story says the person HAS, so a document named by what it was for
  // was dropped.
  // Fix list of 22 Dec 2026, item 6c: one entry for each piece, each with its own sentence. As one list it had one quote,
  // and a quote is one stretch of the story (understandCase.ts withSentenceQuotes), so T5's page 2 held only the demand
  // letter. checkedStated keeps each entry; withStoryStated holds them in the one slot.
  evidence: { type: "words", means: "every piece of evidence the story names, as one \"evidence\" entry for each piece, in the story's order, each with the sentence that names it (its value: that piece in a few words, such as \"the written estimate of $680\"): each document, receipt, invoice, bill, contract, letter, email, text message, photo, video, record and witness, including one the story names only by what it was for or what it showed (the demand letter sent, the written warning given, a warranty), and the receipt or invoice for each cost the story says was paid (\"I had it towed, that was $150\" gives the tow receipt; \"the garage replaced the engine for $3,000\" gives the repair invoice); never court papers served on or by the person (a claim, a defence, a notice from the court)" },
  paymentHistory: { type: "words", means: "what has been paid, and what has not" },
  // B0, site owner's answer 4 (8 Dec 2026): the paid and agreed figures as figures, each with its quote (story b0: a
  // contract "for the amount of 6000", a deposit "she gave me 2000"); the amount owed is `amount`.
  // B0 part 2, site owner's decision 2 (9 Dec 2026): when the story makes it clear (a pronoun such as "she" or "he", or a
  // business name), whether the other side is a person or a company is read, with its quote; page 1 asks only otherwise.
  otherPartyKind: { type: "choice", means: "whether the other side is \"person\" or \"company\", only when the story makes it clear (a pronoun such as she or he for a person; a business name or a word such as company, store or Inc. for a company); the quote shows it" },
  // B0, site owner's answer 3 (8 Dec 2026): story b0 names no one ("a client"); every page said "Not known yet".
  otherPartyDescribed: { type: "words", means: "only when the story gives the other side no name: the story's own words for who they are (for example \"a client\", \"my landlord\"), never a name or a label in square brackets" },
  contractPrice: { type: "amount", means: "the price agreed for the work or goods (the contract price), as a figure" },
  amountPaid: { type: "amount", means: "money already paid toward it (a deposit or part payment), as a figure" },
  settlementEfforts: { type: "words", means: "what the person did to settle or ask for payment before going to court" },
  defenceFiled: { type: "yes-no", means: "whether a defence has been filed in the case" },
  // Round of 10 Dec 2026, Part 2.1 (T2: "I filed my defence on December 2." and "a notice of settlement conference for
  // February 9 2027 at 1:30" were each asked again on page 1). Held from the story until the person confirms it, so neither
  // fills a form box nor counts a deadline before then (check 21; caseFile.ts confirmedOnly).
  defenceFiledDate: { type: "date", means: "the day a defence was filed in the case, as a full day (YYYY-MM-DD), only when the story gives that day; never the day papers were served, a deadline or a court date" },
  // Form 7A's interest boxes (site owner, 21 Dec 2026: "Yes, fill from the story"): only when the story says it, the day as
  // the story writes it and the law only when the story names the Courts of Justice Act.
  interestFrom: { type: "date", means: "the day the person asks interest to run from, as a full day (YYYY-MM-DD), only when the story writes that day as the start of the interest it claims; never the day of the events unless the story says the interest runs from it" },
  interestUnder: { type: "words", means: "what the interest the person claims is claimed under, only when the story says it: \"Courts of Justice Act\" when the story names that Act; \"an agreement\" when the story claims interest at a rate that an agreement, contract or signed note between the parties sets" },
  // The rate of interest an agreement sets (site owner, 22 Dec 2026, decision 1: F-1's 5% from the note), for Form 7A's
  // "an agreement at the rate of" box; kept only from a quote that writes that number with % or percent.
  interestRate: { type: "words", means: "the yearly rate of interest the agreement sets, as the story writes it (for example 5%), only when the story claims interest at a rate an agreement, contract or signed note sets" },
  conferenceDate: { type: "date", means: "the day of a settlement conference, as a full day (YYYY-MM-DD), only when the story writes that day with its year; never a deadline or the day papers were served" },
  noticeToContractor: { type: "yes-no", means: "whether the person told the contractor about the problem and asked them to fix, finish or refund" },
  completionDate: { type: "date", means: "the date the work was to be finished by" },
  claimIssuedDate: { type: "date", means: "the date on the issued claim" },
  publication: { type: "words", means: "for words said or written about someone: what was said and who heard or read it" },
  ownClaimAmount: { type: "amount", means: "for the person being sued: the amount of their own claim against the other side" },
  ownClaimFor: { type: "words", means: "for the person being sued: what their own claim is for" },
  // Story 17 (3 Dec 2026): "the money was a gift for my birthday" was filed under what was agreed, and this was asked cold.
  responseFacts: { type: "words", means: "for the person being sued: what they say is wrong in the claim against them, or their own side of what happened (never what was agreed between the parties)" },
  // The court office (finding 5, 2 Dec 2026): where the claim was filed, and where the court said it belongs.
  courtLocation: { type: "words", means: "if a claim was filed or served: the city of the Small Claims court office it was filed at" },
  rightCourtLocation: { type: "words", means: "if the story says the claim was filed in the wrong place: the city of the court office where it should be filed" },
  // The Libel and Slander Act's notice and time limit apply only to newspapers and broadcasts (s. 7; owner, 2 Dec 2026).
  publishedInNewspaperOrBroadcast: { type: "yes-no", means: "for words said or written about someone: Yes when they were printed in a newspaper or broadcast on radio or television, No when they were said, texted, emailed or posted some other way" },
  // The other side (3 Dec 2026): the local name reader missed or mistook it in 5 of 24 acceptance stories (16, 17, 20, 24;
  // "Nick", a witness, for Rebecca in 11). Names reach the model only as labels ("[name 1]") and are put back in what it
  // returns, so the model chooses WHO, by label, and code keeps the name only when the story writes it word for word.
  otherParty: { type: "name", means: "who the person's case is against, or who is suing them: their name or the company's name exactly as written in the message (a label in square brackets such as [name 1] is a name: copy it exactly); never a relationship word like 'my ex' or 'my landlord', never a witness, never the person themselves" },
  // The part of a combined kind the story names: read by the story fit since 14 Dec 2026 (results/storyFit.ts, the one small
  // AI call after the kind is set; site owner, round 3.5), no longer a fact of this reading.
  // The other side's address (round of 10 Dec 2026, Part 2.1: T1's "he lives at 88 Barton Street East in Hamilton" left
  // Defendant 1's address boxes empty; the parties reader reads an address only in "I am suing X, street, City, ON").
  // Read here, never by a new story pattern (site owner, 10 Dec 2026); offered on the Parties step for the person to
  // confirm (parties.ts storyPartyOffers), never put in a form box until they do (check 21). Round of 15 Dec 2026, E6: the
  // address of work the person did for the other side is theirs (T2: "the patio I built at 17 Oakridge Crescent in London").
  otherPartyStreet: { type: "words", means: "the street address of the other side (who the case is against, or who is suing the person), only when the story gives it: the number and the street exactly as written (for example \"88 Barton Street East\"), with a unit if given (a label in square brackets such as [street address 1] is a street address: copy it exactly); also the address where the person did work for the other side (for example \"the fence I built at 12 Maple Road\"); never the person's own address, never any other place where something happened, never a city alone" },
  otherPartyCity: { type: "words", means: "the city or town where the other side lives or has its business, only when the story says so, as written; also the city of the address where the person did work for the other side (\"the fence I built at 12 Maple Road in Guelph\" gives Guelph); never the person's own city unless the story says the other side is there too, never the court's city" },
  // Where it happened (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec 2026): one of the two court offices page 1
  // suggests to the person bringing a Small Claims case (caseFile/courtOfficeSuggestions.ts), shown "from your story, not
  // yet confirmed". Held only as a place name the quote writes (the checks of otherPartyCity, below).
  whereHappened: { type: "words", means: "the city or town where the events the case is about happened (where the thing was bought or sold, the work was done, or the damage or injury happened), only when the story says or plainly shows it, as written; never the person's own city just because they live there, never a court's city" },
  // The someone else a person being sued may claim against (round of 10 Dec 2026, Part 3.7; site owner, 11 Dec 2026: T2's
  // "my subcontractor Stoneline Concrete Ltd." ... "if anyone owes her it's Stoneline, not me"). Offered on page 1 with
  // the own claim's boxes (parties/ownClaimParty.ts), never put in a form box until the person says Yes (check 21).
  ownClaimParty: { type: "name", means: "only for a person being sued: a person or company other than the one suing them whom the story says is responsible instead, or did the work or part of it (for example a subcontractor or supplier): their name or the company's name exactly as written in the message, in its fullest form (a label in square brackets such as [name 2] is a name: copy it exactly); never the one suing them, never the person themselves, never a witness" },
  // A child did it (round of 10 Dec 2026, Part 3.6): the catalogue's own fact (catalogueConditions.ts partyIsMinor, "a party
  // is under 18"), read from the story so "A child was flying or playing" (Parental Responsibility Act, 2000, s. 2) and the
  // other items gated on it can show. Nothing asked it before, and no page read the results step's questions.
  partyIsMinor: { type: "yes-no", means: "whether a party to the case (the person who did it, or the person hurt) is under 18: Yes when the story calls them a son, daughter, kid, child, boy, girl, teenager or minor, or gives an age under 18; No only when the story gives their age as 18 or over or calls them an adult" },
  // A bankruptcy in the story (site owner, 17 Dec 2026, F4): the limitation text's full "made to whom" sentence, naming an
  // official receiver or a trustee under the Bankruptcy and Insolvency Act (Canada) (Limitations Act, 2002, s. 13 (9)),
  // shows only then (stage-map/limitationSentences.ts). Read here, never by a story pattern (site owner, 10 Dec 2026).
  bankruptcy: { type: "yes-no", means: "whether the story mentions a bankruptcy, a consumer proposal, an insolvency, an official receiver or a trustee in bankruptcy, of anyone in the case: Yes only when the story's own words say so; No only when the story says there was none" },
  // EVERY PARTY DETAIL THE STORY GIVES (site owner's live test of 20 Dec 2026, T4, item 1: "READ EVERY PARTY DETAIL THE STORY
  // GIVES (the AI reading, one owner, storyReadOf)"). On T4 page 1 read the person's name only and asked "a person or a
  // company?" though the story says "I am an individual"; the other side's postal code, phone, email and business name were
  // empty. Each is read only when the story writes it, checked by code against the quote (checkedStated: a name word for
  // word, a postal code exactly, a phone by its digits, an email exactly, and whose it is), and offered on the Parties step
  // (parties.ts storyPartyOffers). The values reach the model only as labels (item 1a); it copies a label, and the one AI
  // client puts the real value back before the check reads it.
  yourName: { type: "name", means: "the person's own name (the person telling the story, who is using the site), only when the story writes it, exactly as written (a label in square brackets such as [you] or [name 1] is a name: copy it exactly); for a business the person runs as a company, its legal name" },
  yourOtherName: { type: "name", means: "another name the person telling the story goes by or does business under, only when the story writes it, exactly as written: a married, former or other name they use (\"I also go by ...\"), or the name of a business they run themselves that is not a corporation (\"I run a small landscaping business, ...\"); never the name given for yourName (a label in square brackets such as [name 1] is a name: copy it exactly)" },
  yourKind: { type: "choice", means: "whether the person telling the story is \"person\" (an individual) or \"company\" (a corporation or business bringing or defending the case itself), only when the story says so (for example \"I am an individual, not a business\"); the quote shows it" },
  yourStreet: { type: "words", means: "the person's own street address, only when the story gives it: the number and the street exactly as written, with a unit if given (a label in square brackets such as [street address 1] is a street address: copy it exactly)" },
  yourCity: { type: "words", means: "the city or town of the person's own address, only when the story says where they live, as written" },
  yourProvince: { type: "words", means: "the province or territory of the person's own address, only when the story writes it, as written (for example \"Ontario\" or \"ON\")" },
  yourPostalCode: { type: "words", means: "the postal code of the person's own address, only when the story writes it (a label in square brackets such as [postal code 1] is a postal code: copy it exactly)" },
  yourPhone: { type: "words", means: "the person's own phone number, only when the story writes it (a label in square brackets such as [phone number 1] is a phone number: copy it exactly)" },
  yourEmail: { type: "words", means: "the person's own email address, only when the story writes it (a label in square brackets such as [email address 1] is an email address: copy it exactly)" },
  yourOver18: { type: "yes-no", means: "whether the person telling the story is 18 or over: Yes only when the story says so (\"I am over 18\", \"I am an adult\", an age of 18 or more); No only when it says they are under 18 or gives an age under 18" },
  yourRepresentative: { type: "words", means: "who represents the person (a lawyer or licensed paralegal), by name as written, only when the story says; \"none\" when the story says they have no lawyer or representative" },
  otherPartyBusinessName: { type: "name", means: "another name the other side goes by or does business under, only when the story writes it, exactly as written: a person's business name (\"carrying on business as\", \"operating as\", \"runs a business under the name\") or other name, or a company's trading name written apart from its legal name (a corporation \"that runs a shop under the name ...\": that name); never the name given for otherParty (a label in square brackets is a name: copy it exactly)" },
  otherPartyProvince: { type: "words", means: "the province or territory of the other side's address, only when the story writes it, as written" },
  otherPartyPostalCode: { type: "words", means: "the postal code of the other side's address, only when the story writes it (a label in square brackets such as [postal code 1] is a postal code: copy it exactly)" },
  otherPartyPhone: { type: "words", means: "the other side's phone number, only when the story writes it (a label in square brackets such as [phone number 1] is a phone number: copy it exactly)" },
  otherPartyEmail: { type: "words", means: "the other side's email address, only when the story writes it (a label in square brackets such as [email address 1] is an email address: copy it exactly)" },
  otherPartyOver18: { type: "yes-no", means: "whether the other side (a person) is 18 or over: Yes only when the story says so (\"he is over 18\", an adult, an age of 18 or more); No only when it says they are under 18 or gives an age under 18" },
  otherPartyRepresentative: { type: "words", means: "who represents the other side (a lawyer or licensed paralegal), by name as written, only when the story says; \"none\" when the story says they have no lawyer or representative" },
  // The other side's own estimate or quote in the story (site owner, 20 Dec 2026, BIG TEST 1 item 7): page 1 asks the s. 10
  // estimate question only then (missingFacts.ts). Never another business's estimate (T3's Ridgeback), never a fixed price.
  estimateFromOtherSide: { type: "yes-no", means: "whether the story says the other side (the business or person the case is against) gave the person an estimate or quote of the price before doing the work, or billed more than it quoted: Yes only when the story's own words say so about the other side; never for another business's estimate or quote (for example a second contractor hired to finish or fix the work), and never for a fixed or agreed contract price" },
  // Page 1 never asks what the reading holds (fix list of 22 Dec 2026, item 5): each page-1 question has a fact the reading
  // reads (caseFile/pageOneReading.ts). These are the facts page 1 asked that no reading fact answered. T5: "gave me a
  // written estimate of $680 ... they charged me $2,140" answers the s. 10 question, and it was asked.
  estimateExceeded: { type: "yes-no", means: "whether the story says the other side (the business or person the case is against) gave the person an estimate of the price before doing the work and then charged more than that estimate: Yes only when the story's own words give both (\"gave me a written estimate of $680 ... they charged me $2,140\"); No only when it says the bill was the same as or less than the estimate; never for another business's estimate, and never for a fixed or agreed contract price" },
  claimServed: { type: "yes-no", means: "for a person whose claim is already filed: whether they have formally served it on the other side: Yes only when the story says they served it (\"I served him with the claim\", an affidavit of service); No only when it says it has not been served yet" },
  outcome: { type: "words", means: "only for a person being sued: what they want to happen with the claim against them (the claim dismissed, to pay only part of it, time to pay), in their words; never the amount the other side claims" },
  admission: { type: "words", means: "only for a person being sued: the part of the claim they say they accept they owe, in their words, or their words saying they owe none of it" },
  ownClaimConnection: { type: "words", means: "only for a person being sued who has a claim of their own: how that claim is connected to the claim against them, in their words" },
  courtFileNumber: { type: "words", means: "the claim number (court file number) of a claim already issued, exactly as the story writes it, with its digits" },
  courtDate: { type: "date", means: "the day the trial is set for, only as the story writes it (a day the court set; YYYY-MM-DD)" },
  defenceServedDate: { type: "date", means: "the day the defence was served, only as the story writes it (YYYY-MM-DD)" },
  motionHearingDate: { type: "date", means: "the day a motion is to be heard, only as the story writes it (a day the court set; YYYY-MM-DD)" },
  orderMadeDate: { type: "date", means: "the day the court made an order in the case, only as the story writes it (YYYY-MM-DD)" },
  dismissalNoticeDate: { type: "date", means: "the day the person received the court's notice that the case may be dismissed, only as the story writes it (YYYY-MM-DD)" },
  learnedOfJudgmentDate: { type: "date", means: "the day the person learned of a judgment against them, only as the story writes it (YYYY-MM-DD)" },
  // THE NOTICE FACTS (site owner, 1 Jan 2027, item B2: "Notice deadlines fact-triggered everywhere: Municipal Act s. 44 (10
  // days) = municipality + road/sidewalk/bridge; OLA s. 6.1 (60 days) = injury from snow or ice on private or business
  // property"). Read here, each Yes or No kept only when its quote shows it (YES_NO_SHOWN); which notice applies is decided
  // from them by the one owner, nextStepPractical.ts noticesOfFacts, never by a story pattern or a list of kinds.
  injuryOnPublicWay: { type: "yes-no", means: "whether the person was hurt, or their property damaged, on a road, street, sidewalk, highway or bridge because of its state (a pothole, broken or uneven pavement, or snow or ice on it): Yes only when the story's own words put the injury or damage there; No only when the story puts it on private or business property (inside or outside a store, restaurant or other business, a home, a building, a parking lot, a driveway or a plaza)" },
  municipalityKeepsWay: { type: "yes-no", means: "whether the road, street, sidewalk, highway or bridge where it happened is one a city, town or other municipality keeps, or the case is against a city, town or other municipality: Yes only when the story's own words say so (\"a city sidewalk\", \"the City of Guelph never fixed it\", \"I want to sue the town\"); No only when the story says the place belongs to or is kept by someone else (a store, a business, a landlord, a private owner, the province)" },
  snowOrIceInjury: { type: "yes-no", means: "whether the person was hurt (a personal injury) because of snow or ice: Yes only when the story's own words say they slipped or fell on, or were hurt by, snow or ice; No only when the story says there was no snow or ice where it happened" },
  againstOntarioGovernment: { type: "yes-no", means: "whether the case is against the Ontario government (the Province of Ontario, a provincial ministry or minister, or the Crown in right of Ontario): Yes only when the story's own words say so; No only when the story says it is not" },
  // (The facts are the registry's, plus the applicability facts the catalogue's conditions read: catalogueConditions.ts.)
} as const satisfies Partial<Record<CaseFact | "publishedInNewspaperOrBroadcast" | "partyIsMinor" | "bankruptcy" | "injuryOnPublicWay" | "municipalityKeepsWay" | "snowOrIceInjury" | "againstOntarioGovernment" | "estimateFromOtherSide" | "rightCourtLocation" | "otherPartyStreet" | "otherPartyCity" | "ownClaimParty" | "whereHappened" | "defenceServedDate" | "motionHearingDate" | "orderMadeDate" | "dismissalNoticeDate" | "learnedOfJudgmentDate" | PartyReadFact, { type: "amount" | "date" | "words" | "yes-no" | "name" | "choice"; means: string }>>;
export type ReadFact = keyof typeof READ_FACTS;

export type StatedEntry = { fact: ReadFact; value: string; quote: string };
export type StatedRejection = { fact: string; why: "not a fact the reading reads" | "no words" | "quote not in the story" | "value not in the quote" | "the quote does not show the answer" | "the day served is its own fact" | "the quote names another moment" | "fact already read" | "not a street address" | "not a place name" | "a court's place" | "the person's own address" | "names no one" | "says the opposite of its line" | "the other side's detail" | "not a postal code" | "not a phone number" | "not an email address" | "not a province" };

/** Page 1's question for the newspaper or broadcast fact (its one id: missingFacts.ts FLOW_QUESTIONS, questionBank.ts). */
export const NEWSPAPER_QUESTION = "sc-defamation-newspaper-or-broadcast";
export type StatedCheck = { kept: StatedEntry[]; rejected: StatedRejection[] };
/** The most pieces of evidence kept from one reading (one "evidence" entry each; fix list of 22 Dec 2026, item 6c). */
export const MAX_EVIDENCE_ITEMS = 12;
/**
 * EVERY OTHER PARTY, WITH THEIR OWN DETAILS (build spec s. 3, site owner, 22 Dec 2026: "every party and person with their own
 * details"). F-1 sues two people; the reading gave both names, both phones and both emails, and only the first of each was
 * kept ("fact already read"), so the second defendant and her details were lost on every page and form. The other side's
 * facts are kept once for each party: the same value with the same quote is refused, a second value is kept. Whose each one
 * is, is worked out from its quote by caseFile/otherPartiesRead.ts. At most MAX_PARTIES of each (parties.ts).
 */
export const EACH_OTHER_PARTY_FACTS: ReadonlySet<string> = new Set(["otherParty", "otherPartyKind", "otherPartyBusinessName", "otherPartyStreet", "otherPartyCity", "otherPartyProvince", "otherPartyPostalCode", "otherPartyPhone", "otherPartyEmail", "otherPartyOver18", "otherPartyRepresentative"]);
const MAX_EACH_OTHER_PARTY = 40;
/**
 * EVERY PARTY ON THE PERSON'S OWN SIDE (build spec s. 3 and Appendix A, S1: "We are TEST James Porter and TEST Linda Porter
 * ... (James 905-555-0131, ...; Linda 905-555-0132, ...)", two plaintiffs, each with their own phone and email). The person's
 * own facts are kept once for each of them, as the other side's are; whose each is: caseFile/otherPartiesRead.ts
 * ownPartiesRead. A second own name only from a sentence that speaks for more than one ("we", "us", "our") and that is not
 * part of a name already kept ("Omar" beside "TEST Omar Haddad" is the same person).
 */
export const EACH_OWN_PARTY_FACTS: ReadonlySet<string> = new Set(["yourName", "yourOtherName", "yourKind", "yourStreet", "yourCity", "yourProvince", "yourPostalCode", "yourPhone", "yourEmail", "yourOver18", "yourRepresentative"]);
const SPEAKS_FOR_MANY = /(?<![\p{L}])(?:we|us|our|ours)(?![\p{L}])/iu;
/** Between the pieces of evidence held as the one "Evidence you have" value (withStoryStated). */
export const EVIDENCE_JOIN = "; ";

/** The reading's "missing" ids that are facts of the list, once each (anything else is dropped). */
export function readFactIds(ids: unknown): ReadFact[] {
  return Array.isArray(ids) ? [...new Set(ids.filter((id): id is ReadFact => typeof id === "string" && id in READ_FACTS))] : [];
}

/** The reading's facts that decide a notice before suing (item B2), read by nextStepPractical.ts noticesOfFacts through readingAnswersOf. */
export const NOTICE_READ_FACTS = ["injuryOnPublicWay", "municipalityKeepsWay", "snowOrIceInjury", "againstOntarioGovernment"] as const;
export type NoticeReadFact = (typeof NOTICE_READ_FACTS)[number];

/** The applicability answers the reading gives (catalogueConditions.ts): the checked yes/no facts it stated. */
export function readingAnswersOf(record: { readStated?: Partial<Record<string, { value: string }>>; readUnclear?: string[]; answers?: Record<string, unknown>; storyText?: string; savedStory?: string } | null | undefined): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  // Through the one owner of what the story states (flow/storyStated.ts storyReadOf), never the reading's facts read here
  // directly (site owner, 8 Dec 2026, answer 1; test:one-decider source-read).
  const read = storyReadOf(record as CaseFile | null | undefined);
  const fromStory = (fact: "publishedInNewspaperOrBroadcast" | "partyIsMinor" | "bankruptcy" | NoticeReadFact) => {
    const said = read?.[fact]?.value;
    if (typeof said === "string" && !record?.readUnclear?.includes(fact)) out[fact] = /^yes$/i.test(said);
  };
  // The person's own answer on page 1 (or the story's, written as theirs: storyAnswers.ts) comes first (CLAUDE.md s. 4).
  const answered = record?.answers?.[NEWSPAPER_QUESTION];
  if (typeof answered === "string" && /^(?:yes|no)$/i.test(answered.trim())) out.publishedInNewspaperOrBroadcast = /^yes$/i.test(answered.trim());
  else fromStory("publishedInNewspaperOrBroadcast");
  // A party under 18 (Part 3.6): the person's Yes on the Parties step's offer first (site owner, 15 Dec 2026: from the story,
  // not yet confirmed, with Yes / No / I'm not sure, as every story value); else the story's checked words. Their No or
  // "I'm not sure" takes the story's words away (flow/storyStated.ts withStoryStated), so nothing is read then.
  const confirmed = record?.answers?.[PARTY_IS_MINOR_ANSWER];
  if (typeof confirmed === "string" && /^(?:yes|no)$/i.test(confirmed.trim())) out.partyIsMinor = /^yes$/i.test(confirmed.trim());
  else fromStory("partyIsMinor");
  // A bankruptcy in the story (F4): the checked reading's words only; nothing asks it.
  fromStory("bankruptcy");
  // The notice facts (item B2): the checked reading's words only, for the one notice owner (nextStepPractical.ts noticesOfFacts).
  for (const fact of NOTICE_READ_FACTS) fromStory(fact);
  // The other side charged more than its own estimate (BIG TEST 1, item 7): the person's own answer only, never the story's
  // (site owner, 20 Dec 2026: "until the case holds a confirmed fact"); an answer still waiting on its confirm is not theirs.
  const estimate = record?.answers?.[ESTIMATE_QUESTION];
  const estimatePending = Boolean((record as { storyPendingAnswers?: Record<string, unknown> } | null | undefined)?.storyPendingAnswers?.[ESTIMATE_QUESTION]);
  if (typeof estimate === "string" && /^(?:yes|no)$/i.test(estimate.trim()) && !estimatePending) out.estimateExceeded = /^yes$/i.test(estimate.trim());
  return out;
}

/** Where the person's Yes on "the person who did it is under 18" is kept (builder.initialAnswers, by this id). */
export const PARTY_IS_MINOR_ANSWER = "sc-party-is-minor";
/** The key the offer's No or "I'm not sure" is kept under (caseFile/offerChoice.ts, the shared handler). */
export const PARTY_IS_MINOR_OFFER = "story:partyIsMinor";

/** The list the reading is given: one fact a line, its id and what it means. */
export function readFactsCatalogue(): string {
  return Object.entries(READ_FACTS).map(([fact, { means }]) => `${fact}: ${means}`).join("\n");
}

const normal = (text: string) => text.replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
/** The person speaking of themselves: "I", "we", "my", "our" (and "me", "us"). */
const FIRST_PERSON = /\b(?:i|we|my|our|me|us)\b/i;
/** The person's own other name: a sentence where they say what they go by or the business they run (21 Dec 2026). */
const OWN_OTHER_NAME_WORDS = /\b(?:go(?:es)? by|known as|called|name|business|operat\w*|run|runs|trade|trading)\b/i;
const ownOtherNameIn = (quote: string): boolean => sentences(quote).some((sentence) => FIRST_PERSON.test(sentence) && OWN_OTHER_NAME_WORDS.test(sentence));
/** Words naming a newspaper or a broadcast (radio, television, a station). */
const MEDIUM = /\b(?:newspapers?|broadcast\w*|radio|television|tv|station)\b/i;
/** A denial word ("not", "never", "yet to", "haven't"), followed within three words by what it denies. */
const DENY = String.raw`(?:\b(?:not|never|yet to)\b|n['’]t\b)(?:\s+[a-z'’]+){0,3}?\s+`;
/** A defence denied: "I have not filed a defence", "no defence has been filed", "noted in default". */
const DEFENCE_DENIED = new RegExp(`${DENY}(?:filed|file|served|serve|submitted|submit|sent|send|put in|delivered|deliver)\\b|\\bno defen[cs]e\\b|\\bnoted in default\\b`, "i");
/** A newspaper or broadcast denied: "it was never printed", "it was not in the newspaper", "nothing was broadcast". */
const MEDIUM_DENIED = new RegExp(`${DENY}(?:printed|published|ran|aired|broadcast\\w*|reported|in (?:the|a|any) (?:newspaper|paper)|on (?:the )?(?:radio|tv|television|air))\\b`, "i");
/** Something said as a plan or a threat, not done: "will", "would", "going to", "threatened to". */
const NOT_DONE = /\b(?:will|would|going to|gonna|plans? to|threaten\w*)\b|['’]ll\b|['’]d\b/i;
/** A defence named. */
const DEFENCE = /\bdefen[cs]e\b|\bform 9a\b/i;
/** A paper put in with the court or given to the other side. */
const FILED = /\b(?:filed|served|submitted|delivered|entered|sent in|handed in)\b/i;
/** The person themselves sent, said or asked (first person): "I emailed him", "we asked them", "my demand letter". */
const PERSON_ACTED = /\b(?:i|we)\b(?:\s+[a-z'’]+){0,3}?\s+(?:sent|wrote|emailed|e-mailed|texted|mailed|messaged|called|phoned|told|asked|demanded|gave|delivered|complained)\b|\b(?:my|our)\s+(?:demand letter|letter of demand)\b/i;
/** To the contractor, or an ask to finish, fix, refund or pay back. */
const TO_CONTRACTOR = /\b(?:him|her|them|contractor|company|business|finish\w*|fix\w*|refund\w*|repay\w*|pay\w*\s+(?:\w+\s+)?back|(?:money|deposit|it|them) back|repair\w*|complet\w*|come back|return)\b/i;
/**
 * To the other side by the name the story gives them (T4 item 6, site owner, 20 Dec 2026: "Whether the contractor was told
 * first" must quote "I texted Daniel the same day with photos."): the person's message straight to a word of the other
 * side's name, as written (a capital letter). `named`: the words of the other side's name the reading kept.
 */
function toNamed(quote: string, named: readonly string[]): boolean {
  const words = named.filter((word) => /^[A-Z][\p{L}'’-]+$/u.test(word)).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return false;
  return new RegExp(`\\b(?:sent|wrote to|emailed|e-mailed|texted|mailed|messaged|called|phoned|told|asked|contacted|complained to)\\s+(?:${words.join("|")})(?![\\p{L}])`, "u").test(quote);
}
/** The person says they did not tell or ask: "I never told him", "we didn't contact them". */
const PERSON_DID_NOT = /\b(?:i|we)\s+(?:never|didn['’]t|did not|haven['’]t|have not|hadn['’]t|had not)\s+(?:[a-z'’]+\s+){0,2}?(?:told|tell|asked|ask|contacted|contact|sent|send|wrote|write|complained|complain|called|call|emailed|email|texted|text|let)\b/i;
/** The words went out some other way than a newspaper or broadcast: said, texted, emailed, posted. */
const OTHER_CHANNEL = /\b(?:said|told|spoke|telling|text(?:ed|s|ing)?|messag\w*|e-?mail\w*|post(?:ed|s|ing)?|facebook|instagram|twitter|tiktok|whatsapp|snapchat|group chat|wrote)\b/i;
/** Printed or broadcast, as done: "printed", "published", "ran a story", "aired", "an article". */
const PUT_OUT = /\b(?:printed|published|ran|aired|broadcast(?:ed)?|article|column|editorial|segment|interview(?:ed)?|appeared|reported)\b/i;
/** A child named by a word: "their son", "the neighbour's kid", "a teenager", "a minor". */
const CHILD_WORD = /\b(?:son|sons|daughter|daughters|step-?son|step-?daughter|grandson|granddaughter|kid|kids|child|children|boy|boys|girl|girls|teen|teens|teenager|teenagers|toddler|minor|minors)\b/i;
/** The ages a quote gives: "12-year-old", "12 years old", "aged 12", "age 12". */
const agesIn = (quote: string): number[] =>
  [...quote.matchAll(/\b(\d{1,3})[\s-]*(?:years?|yrs?)[\s-]*old\b|\bage(?:d)?\s+(\d{1,3})\b/gi)].map((match) => Number(match[1] ?? match[2]));
/** An adult named: "an adult", "a grown man". */
const ADULT_WORD = /\b(?:adult|adults|grown (?:man|woman|men|women))\b/i;
/** A bankruptcy named: "went bankrupt", "declared bankruptcy", "a consumer proposal", "insolvent", "the official receiver". */
const BANKRUPTCY_WORD = /\b(?:bankrupt\w*|insolven\w*|consumer proposal|official receiver|trustee in bankruptcy|licensed insolvency trustee)\b/i;
/** 18 or over, and under 18, as a story says it of someone (T4: "I am over 18", "He is over 18"). */
const OVER_18 = /\b(?:over|at least)\s+(?:18|eighteen)\b|\b(?:18|eighteen)\s+or\s+(?:over|older)\b|\ban adult\b/i;
const UNDER_18 = /\b(?:under|younger than|below)\s+(?:18|eighteen)\b|\ba minor\b/i;
/** Who a sentence is about: the person ("I am", "I'm", or "im" as typed without the apostrophe; F-3 of 24 Dec 2026) or
 *  another ("he is", "she's", "they are"). */
const OWN_SUBJECT = /\b(?:I am|I['’]?m)\b/i;
const THIRD_SUBJECT = /\b(?:he|she|they)\s+(?:is|are)\b|\b(?:he's|she's|they're)\b/i;
/** No lawyer or representative, as a story says it: "I don't have a lawyer or anyone representing me" (also typed without
 *  the apostrophe, "dont have a lawyer": F-3, paid run 51605406798, printed it in Form 7A's reasons). */
const NO_REPRESENTATIVE = /\b(?:no|don['’]?t have|do not have|doesn['’]?t have|does not have|without|not have)\b[^.;]{0,40}\b(?:lawyer|paralegal|representative|representing|counsel)\b/i;
/** The person themselves: an individual, not a business ("I am an individual, not a business"). */
const OWN_PERSON = /\b(?:individual|not a (?:business|company|corporation))\b/i;
/** A business the person runs or speaks for ("my company", "we are a ... Inc."). */
const OWN_COMPANY = /\b(?:my|our)\s+(?:company|business|corporation|firm)\b|\bwe are\b[^.]{0,40}\b(?:inc|ltd|corp|limited|incorporated|corporation)\b/i;
/** An estimate or quote, or a bill that went over: "quoted me $5,000", "his estimate", "billed me more than". */
const ESTIMATE_OR_OVER = /\b(?:estimate[sd]?|estimating|quote[sd]?|quoting|quotation)\b|\b(?:bill(?:ed|s)?|invoice[sd]?|charged?)\b[^.]{0,60}\b(?:more than|higher than|over)\b/i;
/** Another business's estimate ("Another contractor, Ridgeback Contracting, ... estimated"), never the other side's. */
const ANOTHER_BUSINESS = /\b(?:another|other|different|second|new)\s+(?:contractor|company|business|shop|builder|plumber|electrician|roofer|mechanic|developer|tradesperson|firm)\b/i;
/** A fixed or agreed contract price, which is not an estimate. */
const FIXED_PRICE = /\b(?:fixed[- ]price|flat (?:fee|price|rate)|contract price|signed a contract|agreed (?:a |on a |the )?price)\b/i;
/** No estimate given: "he never gave me an estimate", "no quote", "without a quote". */
const ESTIMATE_DENIED = /\b(?:no|never|not|didn't|did not|without)\b[^.]{0,30}\b(?:estimate|quote|quotation)\b/i;
/** An estimate or quote named (the s. 10 answer, fix list of 22 Dec 2026, item 5). */
const ESTIMATE_WORD = /\b(?:estimate[sd]?|quote[sd]?|quotation)\b/i;
/** A charge named: "charged me", "billed", "the invoice". */
const CHARGE_WORD = /\b(?:charg(?:e|ed|es|ing)|bill(?:ed|s)?|invoic(?:e|ed|es))\b/i;
/** A charge said to be over: "charged me more than", "billed over", "an extra". */
const CHARGED_OVER = /\b(?:charg\w*|bill\w*|invoic\w*)\b[^.]{0,60}\b(?:more than|higher than|over|above|exceed\w*|extra)\b/i;
/** A charge said not to be over: "charged exactly the estimate", "billed less than the quote". */
const CHARGED_NOT_OVER = /\b(?:charg\w*|bill\w*|invoic\w*)\b[^.]{0,60}\b(?:the same as|exactly|less than|no more than|within)\b/i;
/** Whether a later dollar figure in the quote is above its first one ("an estimate of $680 ... charged me $2,140"). */
function laterFigureAbove(quote: string): boolean {
  const figures = [...quote.matchAll(/\$\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g)].map((found) => amountNumber(found[1]) ?? 0);
  return figures.length >= 2 && Math.max(...figures.slice(1)) > figures[0];
}
/** The person served their own claim: "I served him", "we had it served", "served the defendant", an affidavit of service. */
const OWN_SERVICE = /\b(?:I|we)\s+(?:have\s+|had\s+|already\s+)?(?:served|had (?:it|the claim) served)\b|\bserved\s+(?:him|her|them|the other side|the other party|it on)\b|\baffidavit of service\b/i;
/** Not served yet: "I haven't served him yet", "it has not been served". */
const NOT_SERVED = /\b(?:not|haven't|hasn't|have not|has not|never)\s+(?:yet\s+)?(?:been\s+)?served\b/i;
/** A bankruptcy denied: "he is not bankrupt", "never went bankrupt", "no bankruptcy". */
const BANKRUPTCY_DENIED = /\b(?:not|never|no|isn't|wasn't|hasn't|didn't|hadn't)\b[^.]{0,30}\b(?:bankrupt\w*|insolven\w*)/i;
/*
 * THE NOTICE FACTS' QUOTE CHECKS (item B2). Each checks that the AI's quote shows the answer it gave; none reads the story
 * on its own, and none decides a notice (the owner, nextStepPractical.ts noticesOfFacts, reads only what these kept).
 */
/** A road, street, sidewalk, highway or bridge named, or a pothole, curb or crosswalk in one. */
const PUBLIC_WAY_WORD = /\b(?:sidewalks?|side walks?|roads?|roadway|streets?|highways?|bridges?|potholes?|crosswalks?|curbs?|kerbs?)\b/i;
/** The same words written in small letters only: "the street", never a street's name ("Main Street"), which is an address. */
const PUBLIC_WAY_PLAIN = /\b(?:sidewalks?|side walks?|roads?|roadway|streets?|highways?|bridges?|potholes?|crosswalks?|curbs?|kerbs?)\b/;
/** The person was hurt or their property damaged: slipped, tripped, fell, hurt, injured, broke, damaged. */
const HARM_WORD = /\b(?:slip(?:ped|ping|s)?|trip(?:ped|ping|s)?|fell|fall(?:en|ing)?|stumbl\w*|hurt|injur\w*|broke|sprain\w*|fractur\w*|bruis\w*|twist\w*|damag\w*|wreck\w*|bent|blew out)\b/i;
/** Private or business property named: a store, a restaurant, a parking lot, a driveway, a building, someone's property. */
const PRIVATE_PLACE = /\b(?:stores?|shops?|mall|plaza|restaurant|supermarket|grocery|business|premises|property|parking (?:lot|garage)|driveway|building|lobby|entrance|entryway|stairs?|steps|porch|deck|backyard|yard|house|home|apartment|condo|office|warehouse|gym|school|hotel|bar|arena|hospital|church|daycare|walkway|gas station)\b/i;
/** A city, town or other municipality named as a body (a keeper of the way, or the one sued). */
const MUNICIPAL_BODY = /\b(?:city|town|township|municipality|municipal|village|county|region|regional)\b/i;
/** Where the person was, not a municipality as a body: "in the city", "downtown in town", "out of town". */
const MUNICIPAL_PLACE_ONLY = /\b(?:in|around|across|downtown|into|out of|outside|from)\s+(?:the\s+)?(?:city|town)\b(?!\s+of\b)/gi;
/** The place is someone else's: private, a store's or landlord's own lot or walkway, the province's. */
const KEPT_BY_OTHER = /\bprivate(?:ly owned)?\b|\b(?:store|shop|mall|plaza|landlord|owner|business|company|condo corporation|property manager)(?:['’]s)?\s+(?:own\w*\s+)?(?:property|parking|lot|walkway|driveway|land|entrance)\b|\bprovincial\b|\bministry of transportation\b/i;
/** Snow or ice named: "ice", "icy", "black ice", "snow", "slush", "freezing rain"; never an iced drink. */
const SNOW_ICE_WORD = /\b(?:ice|icy|iced(?!\s+(?:coffee|tea|drink|latte|capp\w*))|snow\w*|slush\w*|frozen|freezing rain|sleet)\b/i;
/** Snow or ice denied: "there was no ice", "it was not icy", "clear of snow". */
const SNOW_ICE_DENIED = /\b(?:no|not|never|wasn['’]t|was not|without|free of|clear of)\b[^.]{0,20}\b(?:ice|icy|snow\w*|slush\w*)\b/i;
/** The Ontario government named (the words the Crown notice was once matched on, now a check of the AI's quote). */
const ONTARIO_GOVERNMENT = /\b(?:the crown|ontario government|government of ontario|provincial government|the province|ministry|minister|opp|ontario provincial police)\b/i;
/** The Ontario government denied: "it is not the province's", "not a government office". */
const ONTARIO_GOVERNMENT_DENIED = /\b(?:not|never|isn['’]t|wasn['’]t)\b[^.]{0,30}\b(?:government|crown|province|provincial|ministry)\b/i;

/**
 * What the person being sued wants to happen with the claim, named in their words (site owner, 24 Dec 2026: "What you want"
 * is filled only from an explicit outcome, "claim dismissed, pay less, time to pay", never from a denial). Paid run
 * 51633902872, T2: the reading kept "If anyone owes her it's Stoneline, not me" as the outcome, and page 1 never asked
 * "What do you want to happen with the claim against you?".
 */
const OUTCOME_SOUGHT = /\b(?:dismiss\w*|thrown out|throw (?:it|this|the (?:case|claim)) out|time to pay|instal+ments?|payment plan|terms of payment|pay (?:it )?(?:monthly|over time|in (?:parts|instal+ments))|pay (?:only )?(?:part|some|less|a portion)|only (?:pay|owe)|pay less)\b/i;

/** Whether a sentence names an outcome the person being sued wants (OUTCOME_SOUGHT): the one test, for the reading and the rules. */
export function statesAnOutcome(quote: string): boolean {
  return OUTCOME_SOUGHT.test(quote);
}

/**
 * Whether the quote's own words show the answer, one check for each yes/no fact (owner, 2 Dec 2026). A fact with no check of
 * its own is never kept from the reading (it is asked on page 1). Pure; reads only the quote.
 */
const YES_NO_SHOWN: Record<string, { yes: (quote: string, named: readonly string[]) => boolean; no: (quote: string, named: readonly string[]) => boolean }> = {
  // A defence filed or served, not denied; "No" only when the quote denies one ("I haven't filed a defence").
  defenceFiled: {
    yes: (quote) => DEFENCE.test(quote) && FILED.test(quote) && !DEFENCE_DENIED.test(quote) && !NOT_DONE.test(quote),
    no: (quote) => DEFENCE.test(quote) && DEFENCE_DENIED.test(quote),
  },
  // A message the PERSON sent, or their ask to finish, fix, refund or pay back; never a letter the other side sent.
  noticeToContractor: {
    yes: (quote, named) => PERSON_ACTED.test(quote) && (TO_CONTRACTOR.test(quote) || toNamed(quote, named)) && !PERSON_DID_NOT.test(quote),
    no: (quote) => PERSON_DID_NOT.test(quote),
  },
  // A newspaper or broadcast named, with the words put out in it; "No" only when the quote names another way and no medium.
  publishedInNewspaperOrBroadcast: {
    yes: (quote) => MEDIUM.test(quote) && PUT_OUT.test(quote) && !MEDIUM_DENIED.test(quote) && !NOT_DONE.test(quote),
    no: (quote) => (OTHER_CHANNEL.test(quote) && !MEDIUM.test(quote)) || (MEDIUM.test(quote) && MEDIUM_DENIED.test(quote)),
  },
  // A party under 18 (Part 3.6): a child word or an age under 18, and no age of 18 or over beside it ("my 30-year-old son"
  // is an adult); "No" only when the quote gives an age of 18 or over, or says adult, and gives no age under 18.
  partyIsMinor: {
    yes: (quote) => { const ages = agesIn(quote); return ages.some((age) => age < 18) || (CHILD_WORD.test(quote) && !ages.some((age) => age >= 18) && !ADULT_WORD.test(quote)); },
    no: (quote) => { const ages = agesIn(quote); return !ages.some((age) => age < 18) && (ages.some((age) => age >= 18) || ADULT_WORD.test(quote)); },
  },
  // The other side's estimate or quote, or a bill over it (BIG TEST 1, item 7): never another business's, never a fixed
  // price, never one denied. "No" only when the quote shows a fixed contract price, or says no estimate was given. Either
  // way only a "Yes" leads anywhere: it asks the person (missingFacts.ts); a "No", or nothing kept, asks nothing and shows
  // nothing, as the point waits on the person's own Yes.
  estimateFromOtherSide: {
    yes: (quote) => ESTIMATE_OR_OVER.test(quote) && !ANOTHER_BUSINESS.test(quote) && !FIXED_PRICE.test(quote) && !ESTIMATE_DENIED.test(quote),
    no: (quote) => FIXED_PRICE.test(quote) || ESTIMATE_DENIED.test(quote),
  },
  // The s. 10 question's answer (fix list of 22 Dec 2026, item 5): the other side's estimate and a charge over it, both in
  // the quote (a word saying more, or a later figure above the first), never another business's, a fixed price or an
  // estimate denied. "No" only when the quote says the charge was the same as or less than the estimate.
  estimateExceeded: {
    yes: (quote) => ESTIMATE_WORD.test(quote) && CHARGE_WORD.test(quote) && (CHARGED_OVER.test(quote) || laterFigureAbove(quote)) && !ANOTHER_BUSINESS.test(quote) && !FIXED_PRICE.test(quote) && !ESTIMATE_DENIED.test(quote),
    no: (quote) => ESTIMATE_WORD.test(quote) && CHARGED_NOT_OVER.test(quote),
  },
  // The person's own claim served on the other side (the same item): the person served it, or an affidavit of service;
  // "No" only when the quote says it is not served yet.
  claimServed: {
    yes: (quote) => OWN_SERVICE.test(quote) && !NOT_SERVED.test(quote),
    no: (quote) => NOT_SERVED.test(quote),
  },
  // A bankruptcy (F4): the quote names one and does not deny it; "No" only when the quote says there was none ("he has never
  // been bankrupt"). With nothing read the short sentence shows, as with a "No".
  bankruptcy: {
    yes: (quote) => BANKRUPTCY_WORD.test(quote) && !BANKRUPTCY_DENIED.test(quote),
    no: (quote) => BANKRUPTCY_DENIED.test(quote),
  },
  // 18 or over (T4 round, item 1b): the quote says it of the person ("I am over 18") or of the other side ("He is over 18"),
  // by its own subject; "No" only when it says under 18 or gives an age under 18.
  yourOver18: {
    yes: (quote) => OWN_SUBJECT.test(quote) && OVER_18.test(quote) && !UNDER_18.test(quote),
    no: (quote) => OWN_SUBJECT.test(quote) && (UNDER_18.test(quote) || agesIn(quote).some((age) => age < 18)),
  },
  otherPartyOver18: {
    yes: (quote) => THIRD_SUBJECT.test(quote) && OVER_18.test(quote) && !UNDER_18.test(quote),
    no: (quote) => THIRD_SUBJECT.test(quote) && (UNDER_18.test(quote) || agesIn(quote).some((age) => age < 18)),
  },
  // The notice facts (item B2). Hurt or damaged on a public way: the quote names the way and the harm. "No" (private or
  // business property) only when the quote names such a place and no way in small letters ("the parking lot of the store on
  // Main Street" is a No: Main Street is its address).
  injuryOnPublicWay: {
    yes: (quote) => PUBLIC_WAY_WORD.test(quote) && HARM_WORD.test(quote),
    no: (quote) => PRIVATE_PLACE.test(quote) && !PUBLIC_WAY_PLAIN.test(quote),
  },
  // A municipality keeps the way, or is the one sued: the quote names a city, town or other municipality as a body, not only
  // as where the person was ("in the city"). "No" only when the quote says someone else keeps it and names no municipality.
  municipalityKeepsWay: {
    yes: (quote) => MUNICIPAL_BODY.test(quote.replace(MUNICIPAL_PLACE_ONLY, " ")),
    no: (quote) => KEPT_BY_OTHER.test(quote) && !MUNICIPAL_BODY.test(quote.replace(MUNICIPAL_PLACE_ONLY, " ")),
  },
  // Hurt by snow or ice: the quote names snow or ice and the harm, and does not deny the snow or ice; "No" only when it
  // says there was none.
  snowOrIceInjury: {
    yes: (quote) => SNOW_ICE_WORD.test(quote) && HARM_WORD.test(quote) && !SNOW_ICE_DENIED.test(quote),
    no: (quote) => SNOW_ICE_DENIED.test(quote),
  },
  // Against the Ontario government: the quote names it and does not deny it; "No" only when it says it is not.
  againstOntarioGovernment: {
    yes: (quote) => ONTARIO_GOVERNMENT.test(quote) && !ONTARIO_GOVERNMENT_DENIED.test(quote),
    no: (quote) => ONTARIO_GOVERNMENT_DENIED.test(quote),
  },
};

/** How many sentences after the estimate's own the charge over it may come (checkedStated, the s. 10 answer). */
const ESTIMATE_SPAN = 4;

/** Whether a yes/no value is shown by its quote's own words (exported for the suite and the live run's table). */
export function quoteShowsAnswer(fact: string, value: string, quote: string, named: readonly string[] = []): boolean {
  const check = YES_NO_SHOWN[fact];
  if (!check) return false;
  return /^yes$/i.test(value.trim()) ? check.yes(quote, named) : /^no$/i.test(value.trim()) ? check.no(quote, named) : false;
}
/** "$4,000", "$ 4000.50", and "10000 dollars" (acceptance story 3 writes its amount with no "$"). */
const AMOUNT = /\$\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)|(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?:dollars|bucks)\b/gi;
const cents = (digits: string) => Math.round((amountNumber(digits) ?? Number.NaN) * 100);
/** Words that make a bare figure money: paid, owed, charged, a deposit or an amount. */
const MONEY_WORDS = /\b(?:pay|paid|pays|paying|owe|owes|owed|owing|deposit|gave|give|amount|cost|costs|charged?|invoice\w*|bill(?:ed)?|refund\w*|price|fee|loan\w*|lent|borrow\w*)\b/i;
/** A figure of at least 2 digits, with or without thousands commas, standing alone. */
const BARE_FIGURE = /(?<![\d$.,])(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d{2,}(?:\.\d{1,2})?)(?![\d,])/g;
/** Whether a figure is part of a date the quote writes ("november3 2026", "2026-11-03"): never an amount. */
function isPartOfDate(quote: string, at: number, figure: string): boolean {
  // A date with a month or a day only: a lone four-digit figure reads as a year ("she gave me 2000 to start the job as a
  // deposit", story b0), and a year alone cannot be told from a sum; a year beside a month ("november3 2026") is a date.
  return findDates(quote).filter((date) => date.precision !== "year").some((date) => {
    const start = quote.indexOf(date.source);
    return start >= 0 && at >= start && at + figure.length <= start + date.source.length;
  });
}
/** Words that put a four-digit figure in time ("in 2024", "since 2023", "by the end of 2025"): a year, never a sum. */
const TIME_BEFORE_YEAR = /\b(?:in|since|during|from|until|till|by|before|after|around|of|early|late|mid|spring|summer|fall|autumn|winter|year)\s*$/i;
/** Whether a bare figure is a year written after a time word (site owner, 8 Dec 2026: "in 2024 she paid me 500"). */
function isYearAfterTimeWord(quote: string, at: number, figure: string): boolean {
  return /^(?:19|20)\d{2}$/.test(figure) && TIME_BEFORE_YEAR.test(quote.slice(0, at));
}
/** Words that name a thing by number, not a sum ("unit 1504", "invoice 10234", "#12", "no. 7"). */
const NUMBER_NAMES = /(?:\b(?:unit|apt|apartment|suite|room|invoice|inv|order|account|acct|file|model|lot|house|number|no\.?|item|ref|reference|claim)|#)\s*$/i;
/** A figure inside a phone number ("416 555 1234", "416-555-1234"). */
const PHONE = /\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b/g;
const STOP = new Set(["the", "and", "that", "with", "for", "from", "this", "they", "them", "their", "have", "has", "had", "was", "were", "will", "would", "about", "into", "then", "than", "what", "when", "your", "you", "our", "my", "me", "his", "her", "him", "she", "not", "did", "does"]);
// A figure is one word whatever its "$" or thousands commas ("$4,000" and "4000" are the same word: B0, 8 Dec 2026, the
// outcome "the $4,000 they owe" was dropped against the story's "pay me the 4000 they owe me").
const plainFigures = (text: string) => text.replace(/\$\s?(?=\d)/g, "").replace(/(\d{1,3})((?:,\d{3})+)/g, (_match, head: string, rest: string) => head + rest.replace(/,/g, ""));
const contentWords = (text: string) => plainFigures(normal(text)).replace(/[^a-z0-9$.,' -]/g, " ").split(/[\s,.]+/).filter((word) => word.length >= 3 && !STOP.has(word));

/**
 * The money figures a text writes: "$4,000", "10000 dollars", and a bare figure that is money, never a date's own digits,
 * a phone number or a thing named by number ("unit 1504", "invoice 10234"), never a year after a time word ("in 2024"), and
 * a four-digit year-like figure only right after a money word ("she gave me 2000"). Everywhere review of #715, 9 Dec 2026:
 * without these, "the 2019 truck" and the parts of a phone number were kept as amounts.
 */
function moneyFigures(text: string): number[] {
  const written = [...text.matchAll(AMOUNT)].map((found) => cents(found[1] ?? found[2]));
  const phones = [...text.matchAll(PHONE)].map((phone) => [phone.index ?? 0, (phone.index ?? 0) + phone[0].length] as const);
  const bare = [...text.matchAll(BARE_FIGURE)].filter((found) => {
    const at = found.index ?? 0;
    const before = text.slice(0, at);
    if (isPartOfDate(text, at, found[0]) || isYearAfterTimeWord(text, at, found[0]) || NUMBER_NAMES.test(before)) return false;
    if (/^\s*%|^\s*per\s*cent/i.test(text.slice(at + found[0].length))) return false;
    if (phones.some(([start, end]) => at >= start && at < end)) return false;
    if (/^(?:19|20)\d{2}$/.test(found[0])) return MONEY_WORDS.test(before.trim().split(/\s+/).slice(-3).join(" "));
    return true;
  }).map((found) => cents(found[1]));
  return [...new Set([...written, ...bare].filter((each) => Number.isFinite(each) && each > 0))];
}

/**
 * Whether an amount points to the story's own figures through its quote: a figure its quote writes, or one that follows
 * from the story's figures (a difference of two, as "6000 ... 2000" makes 4000 owed; a total of up to three) with at least
 * one of those figures in its quote. Grounding, not a keyword list (site owner, 9 Dec 2026: every item points to real
 * words in the story); an amount whose quote is about something else is never kept (everywhere review of #715).
 */
function followsFromFigures(wanted: number, quote: string, story: string): boolean {
  const inQuote = moneyFigures(quote);
  if (inQuote.includes(wanted)) return true;
  const figures = moneyFigures(story);
  const uses = (...parts: number[]) => parts.some((part) => inQuote.includes(part));
  for (const [i, a] of figures.entries()) {
    for (const [j, b] of figures.entries()) {
      if (i === j) continue;
      if ((a - b === wanted || (j > i && a + b === wanted)) && uses(a, b)) return true;
      for (const [k, c] of figures.entries()) if (k > j && j > i && a + b + c === wanted && uses(a, b, c)) return true;
    }
  }
  return false;
}

/** The ISO day of each full date a text writes. */
const isoDaysIn = (text: string) => findDates(text).filter((date) => date.precision === "day").flatMap((date) => [date.iso, date.ambiguous?.monthFirst, date.ambiguous?.dayFirst].filter((day): day is string => Boolean(day)));
/** Whether a quote writes this day outright (a date the reading worked out, such as "the day before", is not). */
export const dateWrittenIn = (quote: string, iso: string): boolean => isoDaysIn(quote).includes(iso);
/** A quote about a defence, and one about a settlement conference: checks on the reading's quote, never a story reader. */
const DEFENCE_WORD = /\bdefen[cs]e\b/i;
/** Form 7A's interest (site owner, 21 Dec 2026): the quote is about interest, and the only law ticked is the Courts of Justice Act. */
const INTEREST_WORD = /\binterest\b/i;
const COURTS_OF_JUSTICE_ACT = /^(?:the\s+)?Courts\s+of\s+Justice\s+Act(?:,?\s*R\.?S\.?O\.?\s*1990,?\s*c\.?\s*C\.?\s*43)?[.,]?$/i;
const COURTS_OF_JUSTICE_ACT_IN = /\bCourts\s+of\s+Justice\s+Act\b/i;
/** Interest under an agreement (site owner, 22 Dec 2026, decision 1: "an agreement at the rate of" + rate + start date, F-1's
 *  5%): the value "agreement", kept only from a quote that writes a rate and an agreement word; a rate is a number written
 *  with % or percent, kept only from a quote that writes that number so. */
const AGREEMENT_VALUE = /^(?:an?\s+|the\s+)?agreement$/i;
const AGREEMENT_WORD_IN = /\b(?:agree\w*|contract\w*|note|promissory|signed|loan document|terms)\b/i;
const RATE_IN = /(\d+(?:\.\d+)?)\s*(?:%|per\s*cent\b|percent\b)/gi;
const ratesWrittenIn = (quote: string): string[] => [...quote.matchAll(RATE_IN)].map((match) => String(Number(match[1])));
const SETTLEMENT_CONFERENCE_WORD = /\bsettlement conference\b/i;
const DUE_WORD = /\b(?:due|deadline|by when|have until|has until)\b/i;
/** The moment each of the step's other days is (fix list of 22 Dec 2026, item 5): its quote names it. */
const MOMENT_OF = {
  courtDate: /\btrial\b/i,
  defenceServedDate: /\bdefen[cs]e\b[^.]{0,80}\bserved\b|\bserved\b[^.]{0,80}\bdefen[cs]e\b/i,
  motionHearingDate: /\bmotion\b/i,
  orderMadeDate: /\border(?:ed)?\b/i,
  dismissalNoticeDate: /\bdismiss\w*/i,
  learnedOfJudgmentDate: /\bjudgm?ent\b/i,
} as const;
/**
 * Whether a value read from the story carries a day its quote does not write: the value itself as a date, or a full date
 * inside its words ("A contract signed on November 2, 2026, …" from "we signed a contract the day before"). Shown "worked
 * out from" (site owner, 9 Dec 2026; story b0's contract date, the reading against its key).
 */
export const dateWorkedOut = (value: string, quote: string): boolean => (isRealIsoDate(value) ? [value] : isoDaysIn(value)).some((day) => !dateWrittenIn(quote, day));
/**
 * The other day a held date can be, when its quote writes it in numbers with two possible readings ("03/04/2026": March 4
 * or April 3) and the value is one of them; otherwise null. Both are offered and neither is chosen for the person (site
 * owner, 11 Dec 2026, story 15: "shown 'from your story, not yet confirmed' with both readings offered").
 */
export function otherReadingOf(value: string, quote: string): string | null {
  // The value as a day: an ISO day, or the one full day its words write ("March 4, 2026").
  const days = isRealIsoDate(value.trim()) ? [value.trim()] : findDates(value).filter((date) => date.precision === "day" && !date.ambiguous).map((date) => date.iso);
  if (days.length !== 1) return null;
  const given = days[0];
  for (const date of findDates(quote)) {
    const both = date.precision === "day" ? date.ambiguous : undefined;
    if (!both || both.monthFirst === both.dayFirst) continue;
    if (both.monthFirst === given) return both.dayFirst;
    if (both.dayFirst === given) return both.monthFirst;
  }
  return null;
}
/** A held mark's two days, held first ("03/04/2026": both readings, from the mark's quote and other reading alone), or null. */
export function twoReadingsOf(mark: { quote: string; otherReading?: string }): [string, string] | null {
  if (!mark.otherReading) return null;
  const held = otherReadingOf(mark.otherReading, mark.quote);
  return held ? [held, mark.otherReading] : null;
}
/** Whether two real days are at most `days` apart (the one day counter, deadlines/holidays.ts addDays; test:shared-behaviour). */
const withinDays = (one: string, other: string, days: number) => other >= addDays(one, -days) && other <= addDays(one, days);

/** Whether a person-or-company value is shown by its quote: a pronoun for a person (never beside a business suffix), a business word or suffix for a company. */
export function kindShownBy(value: string, quote: string): boolean {
  const kind = value.trim().toLowerCase();
  const business = /\b(?:inc|ltd|ltée|corp|llc|llp)\b\.?|\b(?:co|limited|corporation|incorporated)\.(?=\s|$)|\b(?:company|business|store|shop|firm|corporation|limited|incorporated)\b/i;
  // A business word the quote denies is no business (T4: "It is not a corporation; he runs it himself" is a person).
  const said = quote.replace(/\b(?:is|was|are)\s+not\s+(?:a|an)\s+(?:corporation|company|incorporated business|limited company)\b/gi, " ");
  if (kind === "person") return /\b(?:she|he|her|him|his|hers|herself|himself)\b/i.test(said) && !/\b(?:inc|ltd|corp|llc|llp)\b\.?|\b(?:limited|corporation|incorporated)\b/i.test(said);
  if (kind === "company") return business.test(said);
  return false;
}

/** Whether a party's name ends with a business ending (Inc., Ltd., Limited, Corp., Corporation, LLP, Co.): a company by its
 *  own name (site owner, 9 Dec 2026; story 1's "TEST Fakebuild Contracting Inc." was never read as a company). */
export function namedAsBusiness(name: string): boolean {
  // The name itself, without a note after it ("Acme Inc. (the contractor)").
  const given = name.replace(/\s*\([^)]*\)\s*$/, "").trim();
  // A name before the ending, never the ending alone ("Ltd"), a title's name ("Mr. Co", "Dr. Lin Co"), or two parties
  // named together ("Bob Testbuilder and Acme Ltd.": a full name before "and"; a firm's "Smith & Jones LLP" is one name).
  // A firm's own "and" stays one name: "John Smith and Sons Ltd.", "Smith and Associates LLP".
  const together = given.split(/\s+and\s+(?!(?:sons|daughters|associates|partners|brothers|bros\.?|company)\b)/i);
  // A title before "Co" is a person's name ("Mr. Co", "Dr. Lin Co"); before a plain ending it is a business ("Mr. Lube Inc.").
  const titledCo = /^(?:mr|mrs|ms|miss|dr|prof)\.?\s/i.test(given) && /\sco\.?$/i.test(given);
  if (titledCo || (together.length > 1 && together[0].trim().split(/\s+/).length >= 2)) return false;
  return /\S\s+(?:inc|incorporated|ltd|limited|ltée|corp|corporation|llp|llc|co)\.?$/i.test(given);
}

/**
 * A month the quote writes with no year (T2: "the patio I built ... in July cracked by the end of September"; round of
 * 10 Dec 2026, Part 1.5: "patio built July 2026"). The reading's year is kept only when the story writes that year, and
 * the month is not after the latest month the story dates nor after today: the events a claim is about have happened.
 * T2's dates run from November 13, 2026 to February 9, 2027, so "July 2026" is kept and "July 2027" never is.
 *
 * And the month is the earliest the story names: no dated month before it, and no other month written without a year that
 * comes before it in the calendar. Otherwise the year may have turned between them, and neither order in the telling nor
 * position settles which year ("I built the fence in October ... demand letter on January 15, 2026", "... in October. In
 * January I sent a letter", "On January 15 2026 I sent a letter about the fence I built in October": October 2025 each
 * time, a year the story never writes; reviews of #762). Anything else is asked. Shown "from your story, not yet
 * confirmed" and confirmed once (CLAUDE.md s. 4).
 */
function bareMonthOfStory(yearMonth: string, quote: string, story: string): boolean {
  const [year, month] = yearMonth.split("-");
  if (!namesMonthWithoutYear(quote, Number(month)) || !new RegExp(`\\b${year}\\b`).test(story)) return false;
  const dated = findDates(story).map((date) => date.iso.slice(0, 7)).sort();
  const latest = dated[dated.length - 1];
  if (!latest || yearMonth > latest || yearMonth > todayInOntario().slice(0, 7)) return false;
  if (dated[0] < yearMonth || speaksOfAnotherYear(story)) return false;
  // Earlier months are looked for loosely ("In January Grace sent", "Around March"): counting too much only asks.
  for (let earlier = 1; earlier < Number(month); earlier += 1) if (mightNameMonthWithoutYear(story, earlier)) return false;
  return true;
}

/** Whether the value is a sane reading of its quote, by the fact's type (the quote itself is held to the story). */
function valueInQuote(type: (typeof READ_FACTS)[ReadFact]["type"], value: string, quote: string, story = "", bareMonth = false): boolean {
  if (type === "yes-no") return /^(?:yes|no)$/i.test(value.trim());
  // A name: written in the quote word for word, a name by its type (never a place, a relation word or a bracketed label
  // left unrestored), and never the person's own words about themselves.
  if (type === "name") {
    const name = value.trim();
    return name.length >= 2 && !/[[\]]/.test(name) && !/^(?:my|our|the|his|her|their)\b/i.test(name) && normal(quote).includes(normal(name)) && fitsFactType("otherParty", name).ok;
  }
  // The reading understands the story as a person does (site owner, 9 Dec 2026): an amount, a date or words may be its own
  // understanding (a balance worked out from the figures, "the day before" as a date, "the $4,000 they owe" as what the
  // person wants), and its quote must support it (everywhere review of #715, 9 Dec 2026): an amount through the figures
  // its quote writes; a date that is a real day its quote writes or within a month of a day the story writes; words that
  // share a word or a figure with their quote. The person confirms each once. Removed: the value written word for word.
  if (type === "amount") {
    const wanted = cents(value);
    if (!Number.isFinite(wanted) || wanted <= 0) return false;
    return followsFromFigures(wanted, quote, story || quote);
  }
  if (type === "date") {
    const given = value.trim();
    // A full day (an impossible one, "2026-02-30", is no day and no month: it is never kept).
    if (isRealIsoDate(given)) {
      if (isoDaysIn(quote).includes(given)) return true;
      // A day the quote writes with no year, in a year the story writes ("They were supposed to be finished by May 29.",
      // "In March 2026 ...": T3): the events' rule (storyEvents.ts monthAndDayWritten), one year rule for every date read
      // from the story (build spec s. 3, 22 Dec 2026; before, T3's finish date was refused while the same day as an event
      // was kept).
      if (story && monthAndDayWritten(given, quote, story)) return true;
      return isoDaysIn(story || quote).some((day) => withinDays(day, given, 31));
    }
    // A month and year: the story writes that month and year, or a day in it. One date only: "March 2026; refund demand
    // sent on 2026-04-20" is two facts in one date fact (full run 48392844788, story 1: the step's dates box asked the
    // whole question again); rejected, the rules reader reads the date.
    const dates = findDates(given);
    if (dates.length !== 1) return false;
    const month = dates.find((date) => date.precision === "month");
    if (!month) return false;
    const written = story || quote;
    if (findDates(written).some((date) => date.iso.slice(0, 7) === month.iso.slice(0, 7))) return true;
    // A month the quote writes with no year: when it happened only (the events have happened; a completion date or a
    // claim's issue date is read from a written year, review of #762).
    return bareMonth && bareMonthOfStory(month.iso.slice(0, 7), quote, written);
  }
  // A choice (person or company) is checked by its own rule in checkedStated (kindShownBy).
  if (type === "choice") return value.trim().length > 0;
  const words = contentWords(value);
  if (!words.length || value.trim().split(/\s+/).length > 40) return false;
  const inQuote = new Set(contentWords(quote));
  return words.some((word) => inQuote.has(word));
}

/**
 * The rules the reading's dated events are held to (round of 15 Dec 2026, C4; caseFile/storyEvents.ts), the same as its
 * facts': a date is a day its quote writes or within a month of a day the story writes, or a month the story writes; a quote
 * is the story's own words; a label shares a word or a figure with its quote, as a words fact does.
 */
export const eventDateRead = (value: string, quote: string, story: string): boolean => valueInQuote("date", value, quote, story, false);
export const quoteInStory = (quote: string, story: string): boolean => quote.trim().split(/\s+/).length >= 3 && normal(story).includes(normal(quote));
/**
 * A word's family, so a label shares a word with its quote when it writes the same word in another form: "payment" and
 * "paid" are both "pay". E5 (CI 50554528690): the reading labelled T1's deadline "Requested payment date passed without
 * payment" against "... asking for $4,500 by September 30 and he never paid", and the exact-word rule dropped it in 3 of
 * 10 runs. Common irregular past forms go to their base; then one ending (-ments, -ment, -ings, -ing, -ed, -es, -s) is
 * taken off when at least three letters are left. A label still has to share a real word with its quote.
 */
const IRREGULAR: Record<string, string> = {
  paid: "pay", sent: "send", sold: "sell", bought: "buy", told: "tell", said: "say", found: "find", got: "get",
  gave: "give", given: "give", took: "take", taken: "take", made: "make", left: "leave", kept: "keep", lent: "lend",
  spent: "spend", built: "build", broke: "break", broken: "break", wrote: "write", written: "write", came: "come",
  went: "go", gone: "go", began: "begin", begun: "begin", hit: "hit", fell: "fall", fallen: "fall", owed: "owe",
};
const wordFamily = (word: string): string => {
  if (IRREGULAR[word]) return IRREGULAR[word];
  const ending = /(ments|ment|ings|ing|ed|es|s)$/.exec(word);
  return ending && word.length - ending[1].length >= 3 ? word.slice(0, -ending[1].length) : word;
};
export function sharesWordWith(words: string, quote: string): boolean {
  const inQuote = new Set(contentWords(quote).map(wordFamily));
  return contentWords(words).some((word) => inQuote.has(wordFamily(word)));
}

/** Each entry the reading returned, checked against the story; the first kept entry of a fact is the fact's. */

/** The value a kept entry is held as: a words fact as the story writes it when it does, else in the reading's own words. */
export function heldValueOf(entry: StatedEntry, story: string): string {
  // A court office keeps its checked city: the sentence that names it may name another city too ("filed in Ottawa, but it
  // should have been filed in Kingston"; test:sc-flow-core 13c caught it).
  const city = entry.fact === "courtLocation" || entry.fact === "rightCourtLocation";
  // An amount is held as its figure, never the reading's words around it (full run 48337617486 on 0fb93680, story 9:
  // the page read "AMOUNT: paid"). The figure is the one valueInQuote checked against the quote (cents).
  if (READ_FACTS[entry.fact].type === "amount") {
    const given = entry.value.trim();
    // A figure alone stays as read ("$2,000", "4000"); words around it are dropped, the figure written as money.
    if (/^\$?\s?\d[\d,]*(?:\.\d{1,2})?$/.test(given)) return given;
    const inCents = cents(given);
    if (!Number.isFinite(inCents) || inCents <= 0) return given;
    // Written the one way every screen writes an amount (recordedAmount.ts formatAmount; test:ui-faults (g)).
    return formatAmount(inCents / 100);
  }
  // A settlement conference is held with the time its quote writes beside its day (dates.ts timeBesideDay, the one time
  // reader; round of 10 Dec 2026, Part 1.2: "Hold the conference time and show it"): "February 9, 2027 at 1:30", the time
  // as written (no a.m. or p.m. guessed). caseFile.ts slotTime and caseFileTimes read it back.
  if (entry.fact === "conferenceDate" && isRealIsoDate(entry.value.trim())) {
    const time = timeBesideDay(entry.quote, entry.value.trim());
    return time ? `${formatForCourt(entry.value.trim())} at ${time}` : entry.value.trim();
  }
  if (READ_FACTS[entry.fact].type !== "words" || city) return entry.value.trim();
  // A long sentence is never held whole: it carries other facts beside this one (live run of 3 Dec 2026, story 17: "My
  // ex-roommate Sam Testlender says I owe him $2,300 from a loan, but the money was a gift ..." under "What was agreed";
  // story 21's whole first sentence under "What you want"), and a sentence shows the other facts in it under this fact's
  // label (recorded reading of story 9: "What you want" read "finish or refund me", and the sentence shown was "I emailed
  // them three times asking them to finish or refund me."). So the reading's value is held when the story writes it word for
  // word ("$1,800 for a TV he broke", "$6,000 up front"); else the sentence when short; else the quote, checked against the
  // story (checkedStated). The person's own words every time, never the model's.
  if (normal(story).includes(normal(entry.value)) && entry.value.trim().split(/\s+/).length >= 2) return exactSpan(story, entry.value);
  // The reading's own words otherwise (site owner, 9 Dec 2026: the reading understands the story as a person does; answer
  // 2 of 8 Dec: its wording allowed, the story's words as the SOURCE, kept in the entry's quote). Putting a story sentence
  // in its place showed a story's first sentence twice and under the wrong label (full runs 48236441612 and 48240093392,
  // stories 8 and 8b: "What you want: I lent my friend Alex Testwood $3,000 in January 2026.").
  return entry.value.trim();
}

/** The story's own spelling of words it holds (spacing, quote marks and case aside): the person's text, not the model's copy. */
function exactSpan(story: string, words: string): string {
  const wanted = normal(words);
  const tokens = story.split(/\s+/).filter(Boolean);
  const count = words.trim().split(/\s+/).length;
  for (let start = 0; start + count <= tokens.length; start += 1) {
    const span = tokens.slice(start, start + count).join(" ");
    if (normal(span).replace(/[.,;:!?]+$/, "") === wanted.replace(/[.,;:!?]+$/, "")) return span.replace(/[.,;:]+$/, "");
  }
  return words.trim();
}

/** A street address: a number (with a letter or a range, "88", "12B", "10-12"), then the street's words; a unit before the
 *  number or after the street ("Unit 4, 12 King St", "85 Holland Avenue, Apartment 304": T5, owner's live story of 21 Dec
 *  2026, whose own street was refused). */
const STREET_ADDRESS = /^(?:(?:unit|apt\.?|apartment|suite)\s*\w+\s*,?\s*)?\d+[A-Za-z]?(?:-\d+)?,?\s+\p{L}[\p{L}'’.-]*(?:\s+[\p{L}\d][\p{L}\d'’.-]*){0,6}(?:,?\s+(?:unit|apt\.?|apartment|suite)\s*#?\s*\w+)?$/iu;
/**
 * A street's own word: an address has one ("88 Barton Street East", "12 Elm Ave"). Without it a number and words is any
 * phrase ("2 days and never came back", "2017 Honda Civic"; review of 13 Dec 2026).
 */
const STREET_WORD = /(?:^|\s)(?:street|st|avenue|ave|road|rd|drive|dr|boulevard|blvd|crescent|cres|court|ct|lane|ln|way|place|pl|terrace|terr|circle|cir|trail|trl|parkway|pkwy|highway|hwy|line|concession|sideroad|square|sq|gate|grove|heights|hts|path|row|close|rue|chemin|gardens|gdns|mews|ridge|walk)\.?(?=[\s,]|$)/i;
/** A province, a territory or the country: a place, but never a city. */
const NOT_A_CITY = /^(?:ontario|quebec|québec|british columbia|alberta|saskatchewan|manitoba|new brunswick|nova scotia|prince edward island|newfoundland(?: and labrador)?|yukon|northwest territories|nunavut|canada)$/i;
/** A court, tribunal or registry: a city written beside one is where a court sits, not where the other side is. */
const COURT_WORD = String.raw`(?:court(?:house|room)?s?|tribunal|registry)`;
function besideCourt(city: string, sentence: string): boolean {
  const name = normal(city).replace(/[.,]+$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = normal(sentence);
  // Up to three words between, either way ("the Toronto Small Claims Court", "the court in Brampton").
  const beside = new RegExp(String.raw`${COURT_WORD}[^\p{L}]+(?:\p{L}+[^\p{L}]+){0,3}${name}|${name}[^\p{L}]+(?:\p{L}+[^\p{L}]+){0,3}${COURT_WORD}`, "giu");
  // Every place the sentence writes the city is beside a court: one elsewhere is not a court's place ("I want to file at the
  // Small Claims Court in Ottawa, because the shop is in Ottawa": T5, owner's live story of 21 Dec 2026, refused).
  const all = words.match(new RegExp(String.raw`(?<!\p{L})${name}(?!\p{L})`, "giu"))?.length ?? 0;
  const byCourt = words.match(beside)?.length ?? 0;
  return byCourt > 0 && byCourt >= all;
}
/** The person, as one word ("I", "my", "we", "us"); "US" in capitals is a name ("US Steel"). */
const PERSON_WORD = /^(?:i|me|my|mine|myself|we|our|ours|us)$/i;
/**
 * The other side, as one word: a pronoun, or what the person calls them ("my landlord lives at ..."). Never a court
 * role ("defendant", "respondent"): which side that is depends on who is speaking (test:side-one-owner). "Its" for a company
 * ("Its address is ...": T5, owner's live story of 21 Dec 2026), never "it" ("it happened at ..." names no one).
 */
const OTHER_SIDE_WORD = /^(?:he|she|they|him|her|them|his|hers|its|their|theirs|landlord|landlady|tenant|contractor|employer|neighbour|neighbor|ex|husband|wife|spouse|partner|company|business|seller|buyer|mechanic|builder|roofer|plumber|electrician|owner|friend|brother|sister|father|mother|son|daughter|cousin|uncle|aunt|boss|supplier|store|shop|dealer|dealership|roommate|guy|man|woman)$/i;
/** What a person may own: "my company", "our store" is the person's own, not the other side. */
const OWNABLE_WORD = /^(?:company|business|store|shop|dealer|dealership)$/i;
/** A word with its punctuation and its ending taken off: "I've", "I'm", "we'd" are "I" and "we"; "landlord's" is "landlord". */
const bareWord = (token: string) => token.replace(/^[^\p{L}]+|[^\p{L}'’]+$/gu, "").replace(/['’](?:s|m|ve|d|ll|re)$/i, "");
const isPersonWord = (token: string) => bareWord(token) !== "US" && PERSON_WORD.test(bareWord(token));
/** "my" or "our" just before a word: "my landlord" (the other side) or "my company" (the person's own). */
const isPossessive = (token: string | undefined) => token !== undefined && /^(?:my|our)$/i.test(bareWord(token));
/** Work the person does for someone at their place: "the patio I built at ...", "we renovated the kitchen at ...". */
const WORK_VERB = /^(?:built|build|installed|install|poured|pour|renovated|renovate|repaired|repair|fixed|fix|painted|paint|laid|lay|roofed|landscaped|paved|framed|shingled|replaced|remodelled|remodeled|finished|did|cleaned|plowed|ploughed)$/i;
/**
 * The words between the person ("I", "we") and the address, in reading order: a work verb first, then "at" or "on" before
 * the address, and the person named nowhere between ("I built my shed at ..." is their own). Where the person did work
 * for the other side, the address is the other side's (round of 15 Dec 2026, E6).
 */
function workSite(between: readonly string[]): boolean {
  if (!between.length || between.length > 8 || !WORK_VERB.test(bareWord(between[0]))) return false;
  if (between.some(isPersonWord)) return false;
  return between.slice(1).some((token) => /^(?:at|on)$/i.test(bareWord(token)));
}
/** Where a clause starts, read back from a word: a conjunction, or a word a comma or a semicolon ends. */
const endsClause = (token: string) => /[,;]$/.test(token) || /^(?:and|but|while|whereas)$/i.test(bareWord(token));
/** The person bringing the claim against someone: "We are suing <name>", "I am making a claim against <name>". */
const SUE_WORD = /^(?:suing|sue|sued|against)$/i;
/**
 * The words before a value, read back, with a relative clause about a party taken out: "TEST Gary Northwood, who signed our
 * contract personally, of 18 TEST Lakeview Road" (S1 of the build spec, paid run 51358604576: "our" in the clause made Gary's
 * address the couple's own). The clause is read back from a word a comma ends to "who" or "which" just after a word a comma
 * ends, with no other clause end between; it says something about the party, never whose the address is.
 */
function pastRelativeClause(before: readonly string[]): string[] {
  for (let start = 0; start < before.length; start += 1) {
    if (!/,$/.test(before[start])) continue;
    const who = before.findIndex((token, at) => at > start && /^(?:who|which)$/i.test(bareWord(token)));
    if (who < 0 || !/,$/.test(before[who + 1] ?? "")) continue;
    if (before.slice(start + 1, who).some(endsClause)) continue;
    return [...before.slice(0, start), ...before.slice(who + 1)];
  }
  return [...before];
}
/** A company's suffix that a comma ends, the last word of its name before its address block: "Inc.,", "Ltd.,". */
const COMPANY_SUFFIX_ENDED = /^(?:Inc|Ltd|Limited|Corp|Corporation|Co|LLC|LLP)\.?,$/i;
/** A word of an address block (numbers, capitalised words, postal codes, an email, "Unit", "Suite", "email", "phone"). */
const inAddressBlock = (token: string): boolean => /^[\p{Lu}\d]/u.test(token) || token.includes("@") || /^(?:unit|suite|apt|apartment|email|e-mail|phone|tel|telephone|cell|fax)[,:]?$/i.test(token);
/** The words after a value up to the end of its clause: "and", "but", a semicolon (never a comma: "12 King St, Hamilton"). */
function restOfClause(after: readonly string[]): string[] {
  const end = after.findIndex((token, at) => at > 0 && (/^(?:and|but|while|whereas)$/i.test(bareWord(token)) || /;$/.test(after[at - 1])));
  return end < 0 ? [...after] : after.slice(0, end);
}
/**
 * Whether the quote gives the value of the other side, in at least one place it writes it, read in that place's sentence
 * (the one sentence splitter: "St." does not end one): the nearest word naming someone before the value names the other
 * side ("he lives at", "my landlord lives at"), not the person ("I live at", "my address:", "my home, ..."), and the
 * sentence names the person nowhere after it ("the house at 12 King St that I rent"). A sentence that names no one before
 * the value ("the accident happened at ...") gives no one's address and is refused. Commas do not end the reading back:
 * "I live at 12 King Street West, Hamilton" is the person's city (review of 13 Dec 2026). Contractions count ("he knows
 * I'm at ..."); "my company", "our store" is the person's own; and the person named earlier in the same clause shares it
 * ("I live with my brother at ...", "we rent from him at ...": the person's own home too). A story told in the third
 * person ("The plaintiff, Jane Doe, lives at ...") is left to the reading's instruction: code cannot tell who is speaking.
 * Returns why it is refused, or null when it is the other side's.
 */
function whyNotOtherSide(value: string, quote: string, otherNames: ReadonlySet<string> = new Set()): "the person's own address" | "names no one" | null {
  // A word of the other side's own name names them too ("Brandon's phone is ...", "Kayla's email is ...": F-1, build spec
  // round of 22 Dec 2026; before, only a pronoun or a role word did, and both phones were refused as naming no one).
  const otherSideWord = (token: string) => OTHER_SIDE_WORD.test(bareWord(token)) || otherNames.has(bareWord(token));
  const flat = quote.replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
  const lower = flat.toLowerCase();
  const wanted = normal(value).replace(/[.,]+$/, "");
  const spans = sentenceSpans(flat);
  let why: "the person's own address" | "names no one" = "names no one";
  for (let at = lower.indexOf(wanted); at >= 0; at = lower.indexOf(wanted, at + 1)) {
    const span = spans.find((each) => at >= each.start && at < each.end);
    if (!span) continue;
    const before = pastRelativeClause(flat.slice(span.start, at).split(" ").filter(Boolean).reverse());
    const index = before.findIndex((token) => isPersonWord(token) || otherSideWord(token));
    if (index < 0) continue;
    why = "the person's own address";
    const nearest = before[index];
    if (isPersonWord(nearest) && !workSite(before.slice(0, index).reverse())) continue;
    if (isPersonWord(nearest)) {
      // The place the person did work for the other side (round of 15 Dec 2026, E6, T2: "the patio I built at 17 Oakridge
      // Crescent in London"): theirs, unless the person is named after it ("..., my cottage").
      const after = flat.slice(at + wanted.length, span.end).split(" ").filter(Boolean);
      if (after.some(isPersonWord)) continue;
      return null;
    }
    if (OWNABLE_WORD.test(bareWord(nearest)) && isPossessive(before[index + 1])) continue;
    // "<their name>, of <address>": "of" gives the address to the name just before it, whoever the clause names earlier ("my
    // former friend TEST Carla Benoit, of 234 TEST Uplands Drive, Ottawa, Ontario K1V 2A1, sent ...": Lane B's regression of
    // 30 Dec 2026, DEF, R86, where "my" before "former friend" made all four of her address facts the person's own). Only
    // right after one of their name's own words that a comma ends, with nothing but the block's words up to the value.
    const ofBlock = before.slice(0, index).reverse();
    if (otherNames.has(bareWord(nearest)) && /,$/.test(nearest) && /^of$/i.test(ofBlock[0] ?? "") && ofBlock.slice(1).every(inAddressBlock)) return null;
    // The rest of the clause, read back past the other side's word ("my" just before it is "my landlord", not the person).
    // The person who sues them is not at their address: "We are suing TEST Northwood Pools Ltd., a corporation at 400 ..."
    // (S1, paid run 51358604576), so the clause is read back only to "suing" or "against".
    const rest = before.slice(index + 1);
    const clauseEnd = rest.findIndex(endsClause);
    const clauseAll = clauseEnd < 0 ? rest : rest.slice(0, clauseEnd);
    const sued = clauseAll.findIndex((token) => SUE_WORD.test(bareWord(token)));
    const clause = sued < 0 ? clauseAll : clauseAll.slice(0, sued);
    if (clause.some((token, at2) => isPersonWord(token) && !(at2 === 0 && isPossessive(token)))) continue;
    // The other side's own address block, set off by commas right after their name: "TEST Rideau Movers Inc., 2250 TEST Walkley
    // Road, Unit 6, Ottawa, Ontario K1G 3T4, email bookings@..., gave me a written estimate ... to move me from 77 TEST Bank
    // Street" (the owner's live test of 28 Dec 2026, M-1): every detail in it is theirs, whatever the sentence goes on to say
    // of the person. Only right after one of their name's own words that a comma ends (or its "Inc.," or "Ltd.,"), with nothing
    // but the block's own words between it and the value (numbers, capitalised words, "Unit", "email", "phone").
    const between = before.slice(0, index).reverse();
    if (otherNames.has(bareWord(nearest)) && (/,$/.test(nearest) || COMPANY_SUFFIX_ENDED.test(between[0] ?? "")) && between.every(inAddressBlock)) return null;
    // The person named after the value, in its own clause ("the house at 12 King St that I rent"); a later clause about
    // another party ("..., and its owner TEST Gary Northwood, who signed our contract ...") says nothing of this address.
    const after = restOfClause(flat.slice(at + wanted.length, span.end).split(" ").filter(Boolean));
    if (after.some(isPersonWord)) continue;
    return null;
  }
  return why;
}

/**
 * The act a line's label names (round of 15 Dec 2026, E1): "What was paid" and "Amount paid" are about paying, "Evidence
 * you have" about having it. T1's "What was paid" held "The seller has not paid the requested $4,500" (what was NOT paid).
 * `after` is the words that, just after the act, say it did not happen ("paid nothing", "have no receipt").
 */
const LINE_ACT: Partial<Record<ReadFact, { act: RegExp; after: RegExp }>> = {
  paymentHistory: { act: /^(?:paid|pay|pays|paying|repaid|repay|repays|repaying|unpaid|payment|payments|non-?payment)$/i, after: /^(?:nothing|none|zero|anything)$/i },
  amountPaid: { act: /^(?:paid|pay|pays|paying|repaid|repay|repays|repaying|unpaid|payment|payments|non-?payment)$/i, after: /^(?:nothing|none|zero|anything)$/i },
  evidence: { act: /^(?:have|has|had|having|kept|keep|saved|got)$/i, after: /^(?:no|nothing|none|any)$/i },
};
/** A word saying the act did not happen, in the three words before it ("has not paid", "never paid", "refused to pay"). */
const NOT_WORD = /^(?:not|never|no|nothing|none|cannot|refused|refuses|refusing|failed|fails|without|neither|nor)$|n['’]t$/i;
/**
 * Whether these words name the line's act only in the negative: at least once, and never as done ("he never paid" for
 * "What was paid"). "I paid $600 in June but he never paid the rest" names a payment, so it is not refused; a sentence that
 * never names the act ("she gave me 2000 as a deposit") is not refused either.
 */
export function saysTheOpposite(fact: string, words: string): boolean {
  const line = LINE_ACT[fact as ReadFact];
  if (!line) return false;
  const tokens = words.replace(/[‘’‛]/g, "'").split(/\s+/).map((token) => token.replace(/^[^\p{L}\d]+|[^\p{L}\d']+$/gu, "")).filter(Boolean);
  let named = 0;
  let done = 0;
  tokens.forEach((token, at) => {
    if (!line.act.test(token)) return;
    named += 1;
    const negated = /^(?:unpaid|non-?payment)$/i.test(token) || tokens.slice(Math.max(0, at - 3), at).some((word) => NOT_WORD.test(word)) || tokens.slice(at + 1, at + 3).some((word) => line.after.test(word));
    if (!negated) done += 1;
  });
  return named > 0 && done === 0;
}

/** The longest story sentence a words fact is held as; a longer one holds the reading's checked quote instead. */
export const HELD_SENTENCE_WORDS = 25;

const digitsOf = (value: string) => value.replace(/\D/g, "");
const OWN_DETAILS: ReadonlySet<string> = new Set(["yourStreet", "yourCity", "yourProvince", "yourPostalCode", "yourPhone", "yourEmail"]);
const OTHER_DETAILS: ReadonlySet<string> = new Set(["otherPartyProvince", "otherPartyPostalCode", "otherPartyPhone", "otherPartyEmail"]);

/**
 * A PARTY DETAIL, CHECKED (T4 round of 20 Dec 2026, item 1b: "Code checks each value appears in the story text (names and
 * postal codes exactly; phone digits; emails exactly) or drops it"). The quote is already held to the story. Then: a postal
 * code, phone number or email is one the quote writes (the parties reader's own patterns, parties.ts contactValuesIn): a
 * postal code and an email exactly, a phone by its digits; a street, city or province word for word; and whose it is, read
 * from the words nearest it (whyNotOtherSide: "I live at ...", "My phone is ..." is the person's; "His phone is ..." the other
 * side's). The person's own name and kind by their own sentence; a representative's "none" only when the quote says so.
 * Returns why it is dropped, or null when it is kept.
 */
function partyDetailWhy(id: string, value: string, quote: string, otherNames: ReadonlySet<string> = new Set()): StatedRejection["why"] | null {
  const written = contactValuesIn(quote);
  const wordForWord = normal(quote).includes(normal(value).replace(/[.,]+$/, ""));
  if (/PostalCode$/.test(id) && !written.some((item) => item.kind === "postal code" && item.value === value.trim())) return "not a postal code";
  if (/Phone$/.test(id) && !(digitsOf(value).length >= 10 && written.some((item) => item.kind === "phone number" && digitsOf(item.value) === digitsOf(value)))) return "not a phone number";
  if (/Email$/.test(id) && !written.some((item) => item.kind === "email address" && item.value === value.trim())) return "not an email address";
  if (/(?:Street|City|Province)$/.test(id) && !wordForWord) return "value not in the quote";
  if (id === "yourStreet" && !(STREET_ADDRESS.test(value) && STREET_WORD.test(value))) return "not a street address";
  if (id === "yourCity" && (!isPlaceName(value) || NOT_A_CITY.test(value.trim().replace(/[.]+$/, "")))) return "not a place name";
  if (/Province$/.test(id) && !isProvinceWord(value)) return "not a province";
  // Whose it is: the person's own details in a sentence about them, the other side's in one about the other side.
  if (OWN_DETAILS.has(id) && whyNotOtherSide(value, quote, otherNames) !== "the person's own address") return "the other side's detail";
  if (OTHER_DETAILS.has(id)) { const whose = whyNotOtherSide(value, quote, otherNames); if (whose) return whose; }
  if (id === "yourName" && !FIRST_PERSON.test(quote)) return "the other side's detail";
  if (id === "yourOtherName" && !ownOtherNameIn(quote)) return "the other side's detail";
  if (id === "yourKind") {
    const kind = value.trim().toLowerCase();
    if (!FIRST_PERSON.test(quote) || !(kind === "person" ? OWN_PERSON.test(quote) : kind === "company" ? OWN_COMPANY.test(quote) : false)) return "the quote does not show the answer";
  }
  if ((id === "yourRepresentative" || id === "otherPartyRepresentative") && /^none$/i.test(value.trim()) && !NO_REPRESENTATIVE.test(quote)) return "the quote does not show the answer";
  if ((id === "yourRepresentative" || id === "otherPartyRepresentative") && !/^none$/i.test(value.trim()) && !wordForWord) return "value not in the quote";
  return null;
}

/**
 * THE PEOPLE THE STORY NAMES WHO ARE NOT PARTIES, CHECKED (T4 round of 20 Dec 2026, item 1: "Also witnesses, experts and
 * contact people (name, address, phone, what they did). Code checks each value appears in the story text"). A person is
 * kept only with a known role, a quote in the story, and a name the quote writes word for word (a name by its type); each
 * detail only as partyDetailWhy keeps a party's (a postal code or email exactly, a phone by its digits, the rest word for
 * word), and what they did only when it shares a word with the quote. Never a party: a name the reading kept as the person
 * or the other side is not a witness. Pure.
 */
export function checkedPeople(people: unknown, story: string, parties: readonly string[] = []): ReadPerson[] {
  const whole = normal(story);
  const kept: ReadPerson[] = [];
  // A NAMED PERSON'S DETAILS ATTACH TO THAT PERSON (site owner's fix list of 22 Dec 2026, item 6a; T5: "Natalie Gagnon's
  // address is 212 TEST Bank Street, Ottawa, Ontario K2P 1X1, and her phone is 613-555-0171." was dropped, her quote being
  // the sentence where she saw it happen). A detail is kept from the person's quote, or from a story sentence that writes
  // this person's name and no other person's or party's name. A name is matched by its last two words ("TEST Natalie
  // Gagnon" by "Natalie Gagnon"), so a label before it does not stop the match.
  const coreOf = (name: string): string => normal(name.trim().split(/\s+/).slice(-2).join(" "));
  const allNames = [
    ...(Array.isArray(people) ? people : []).map((entry) => { const value = ((entry ?? {}) as Record<string, unknown>).name; return typeof value === "string" ? value : ""; }),
    ...parties,
  ].map(coreOf).filter((core) => core.length > 2);
  const storySentences = sentences(story);
  const namingSentences = (name: string): string[] => {
    const core = coreOf(name);
    if (core.length <= 2) return [];
    return storySentences.filter((sentence) => {
      const said = normal(sentence);
      return said.includes(core) && !allNames.some((other) => other !== core && !core.includes(other) && said.includes(other));
    });
  };
  for (const entry of Array.isArray(people) ? people : []) {
    const item = (entry ?? {}) as Record<string, unknown>;
    const text = (key: string) => (typeof item[key] === "string" ? (item[key] as string).trim() : "");
    const role = text("role").toLowerCase();
    const name = text("name");
    const quote = text("quote");
    if (!(PERSON_ROLES as readonly string[]).includes(role) || !quote || !whole.includes(normal(quote))) continue;
    // A party is never a person here, named in full or by the last two words of its name, the match its details use (coreOf):
    // T4's "a written quote with Daniel Kovac" is the defendant TEST Daniel Kovac, never "Also involved" (Lane B's regression
    // of 30 Dec 2026, reg2b 028-032).
    if (!valueInQuote("name", name, quote) || parties.some((party) => normal(party) === normal(name) || (coreOf(name).length > 2 && coreOf(party) === coreOf(name)))) continue;
    if (kept.some((person) => normal(person.details.fullName ?? "") === normal(name))) continue;
    const details: ReadPerson["details"] = { fullName: name };
    // Where a detail may be written: the person's quote, or a sentence naming this person only (item 6a, above).
    const sources = [quote, ...namingSentences(name).filter((sentence) => normal(sentence) !== normal(quote))];
    const inQuote = (value: string) => sources.some((source) => normal(source).includes(normal(value).replace(/[.,]+$/, "")));
    const organisation = text("organisation");
    if (organisation && inQuote(organisation)) details.organisation = organisation;
    const title = text("title");
    if (title && inQuote(title)) details.title = title;
    const street = text("street");
    if (street && inQuote(street) && STREET_ADDRESS.test(street) && STREET_WORD.test(street)) details.street = street;
    const city = text("city");
    if (city && inQuote(city) && isPlaceName(city)) details.city = city;
    const province = text("province");
    if (province && inQuote(province) && isProvinceWord(province)) details.province = provinceCode(province);
    const written = sources.flatMap((source) => contactValuesIn(source));
    const postalCode = text("postalCode");
    if (postalCode && written.some((value) => value.kind === "postal code" && value.value === postalCode)) details.postalCode = postalCode;
    const phone = text("phone");
    if (phone && digitsOf(phone).length >= 10 && written.some((value) => value.kind === "phone number" && digitsOf(value.value) === digitsOf(phone))) details.phone = phone;
    const email = text("email");
    if (email && written.some((value) => value.kind === "email address" && value.value === email)) details.email = email;
    const did = text("did");
    // A witness saw or heard what happened (CASE_PEOPLE.roleHint). One whose quote and "did" say neither, such as the
    // company that towed the car, is also involved, never a witness (fix list 22 Dec 2026, item 6b; T5: TEST Capital Towing).
    const sawOrHeard = /\b(?:saw|seen|sees|see|watched|witness(?:ed|es)?|heard|hear|overheard|was there|were there|present)\b/i.test(`${quote} ${did}`);
    // An expert examined something and reported on it (the same item: "an expert is a person who examined and reported").
    // One whose quote and "did" say neither, such as the shop that only did the repair, is also involved. Writing a quote or an
    // estimate is not examining and reporting: that business is the source of a document, also involved (the owner's live
    // Chrome test of 29 Dec 2026, item 8: "TEST Glebe Furniture Repair quoted $420 to fix the dresser" was shown as "Expert").
    const examinedOrReported = /\b(?:examin\w*|inspect\w*|diagnos\w*|assess\w*|apprais\w*|evaluat\w*|tested|report\w*|opinion|found)\b/i.test(`${quote} ${did}`);
    const heldRole: PersonRole = (role === "witness" && !sawOrHeard) || (role === "expert" && !examinedOrReported) ? "involved" : (role as PersonRole);
    kept.push({ role: heldRole, details, ...(did && valueInQuote("words", did, quote) ? { did } : {}), quote });
  }
  // Each fact once (the owner's round of 25 Dec 2026, item 9: "an expert's business appears with the expert, not as a second
  // expert"; T5: TEST Barrhaven Honda, the business of the technician TEST Priya Shah): a person whose name is another
  // person's organisation, and who holds nothing but that name, is shown with that person, never as a line of their own.
  const organisations = new Set(kept.flatMap((person) => (person.details.organisation ? [normal(person.details.organisation)] : [])));
  return kept.filter((person) => !(organisations.has(normal(person.details.fullName ?? "")) && Object.keys(person.details).length === 1));
}

export function checkedStated(stated: unknown, story: string): StatedCheck {
  const kept: StatedEntry[] = [];
  const rejected: StatedRejection[] = [];
  const whole = normal(story);
  // The words of the other side's name the reading gives and the story writes ("TEST Daniel Kovac"), so "I texted Daniel"
  // tells the contractor (toNamed; T4 item 6).
  const named = (Array.isArray(stated) ? stated : []).flatMap((entry) => {
    const { fact, value } = (entry ?? {}) as Record<string, unknown>;
    return (fact === "otherParty" || fact === "otherPartyBusinessName") && typeof value === "string" && value.trim() && whole.includes(normal(value)) ? value.trim().split(/\s+/) : [];
  });
  // Each party's own name as the reading gives it, so its other name is never the same name again (21 Dec 2026).
  const ownNameOf = (wanted: string): string => { const found = (Array.isArray(stated) ? stated : []).find((entry) => ((entry ?? {}) as Record<string, unknown>).fact === wanted) as Record<string, unknown> | undefined; return typeof found?.value === "string" ? normal(found.value) : ""; };
  const sameAsOwnName: Record<string, string> = { yourOtherName: ownNameOf("yourName"), otherPartyBusinessName: ownNameOf("otherParty") };
  // The words of the other side's names that are theirs alone (not the person's own: "TEST" in both), each written with a
  // capital: a detail's quote that names one of them names the other side (whyNotOtherSide).
  const ownWords = new Set(ownNameOf("yourName").split(/\s+/).filter(Boolean));
  const otherNames: ReadonlySet<string> = new Set(named.filter((word) => /^\p{Lu}\p{L}{2,}$/u.test(word) && !ownWords.has(normal(word))));
  // Every word of every party's name the reading gives, on either side: a label of whose a phone or email is.
  const partyNameWords: ReadonlySet<string> = new Set((Array.isArray(stated) ? stated : []).flatMap((entry) => {
    const { fact, value } = (entry ?? {}) as Record<string, unknown>;
    return (fact === "yourName" || fact === "otherParty") && typeof value === "string" ? value.trim().split(/\s+/) : [];
  }));
  for (const entry of Array.isArray(stated) ? stated : []) {
    const { fact, value, quote } = (entry ?? {}) as Record<string, unknown>;
    const id = typeof fact === "string" ? fact : "";
    if (!(id in READ_FACTS)) { rejected.push({ fact: id, why: "not a fact the reading reads" }); continue; }
    // When it happened given with a second clause after a semicolon ("July 2026; alleged cracking by September 2026", T2 in
    // full run 48968216805; "March 2026; refund demand sent on 2026-04-20", story 1 in 48392844788): the first clause is
    // when the events began, checked as any date; the rest is the reading's own note and is never held. Other date facts
    // are held whole: "May 2026; work to be done by August 2026" as a completion date would keep the signing (review of
    // #762), so it is refused. A range of months in one year is when the events began, its first month ("July–September
    // 2026", T2 in full run 48974019370, becomes "July 2026").
    const given = typeof value === "string" ? value.trim() : "";
    const firstClause = given.split(";")[0].trim();
    // A month written as the events write it ("2026-07") is the month in words ("July 2026"), checked and held as any month
    // (the after-run of scripts/eval/whenHappenedStability.ts, 16 Dec 2026: T2's reading gave "2026-07" in 5 of 10 runs, the
    // right month, and each was dropped as "value not in the quote").
    const monthWritten = id === "whenHappened" && /^\d{4}-(?:0[1-9]|1[0-2])$/.test(firstClause) ? formatForCourt(`${firstClause}-01`, "month") : firstClause;
    // A phone or email the reading labels with whose it is ("James: 905-555-0131" for S1's "(James 905-555-0131, ...", paid run
    // 51358604576): the label is a word of a name the reading gives, and the value is what follows it; whose it is is then
    // read where the story writes it (otherPartiesRead.ts), as for any value.
    const labelled = /(?:Phone|Email)$/.test(id) ? /^(\p{Lu}\p{L}+):\s+(\S.*)$/u.exec(given) : null;
    const contact = labelled && partyNameWords.has(labelled[1]) ? labelled[2].trim() : given;
    const words = id === "whenHappened" ? startOfMonthRange(monthWritten) ?? monthWritten : contact;
    const said = typeof quote === "string" ? quote.trim() : "";
    if (!words || said.split(/\s+/).length < 3) { rejected.push({ fact: id, why: "no words" }); continue; }
    // Every check of one quote, as one function: the quote kept is checked by the same checks (shownQuote).
    const refusal = (said: string): StatedRejection["why"] | null => {
      if (!whole.includes(normal(said))) return "quote not in the story";
      const partyDetail = (PARTY_READ_FACTS as readonly string[]).includes(id);
      // What interest is claimed under, and its rate, have their own checks below (a word the quote need not write, "agreement"
      // for "as the note says"; a number written with %).
      // "Nothing" for a sentence denying owing any of it (deniesOwing; site owner, 24 Dec 2026): a value the quote need not write.
      const ownCheck = id === "interestUnder" || id === "interestRate" || (id === "admission" && deniesOwing(said));
      if (!(partyDetail && READ_FACTS[id as ReadFact].type === "words") && !ownCheck && !valueInQuote(READ_FACTS[id as ReadFact].type, words, said, story, id === "whenHappened")) return "value not in the quote";
      if (partyDetail) { const why = partyDetailWhy(id, words, said, otherNames); if (why) return why; }
      if (sameAsOwnName[id] && normal(words) === sameAsOwnName[id]) return "fact already read";
      // A value whose own words or quote say the opposite of its line (E1, round of 15 Dec 2026): "What was paid" never holds
      // what was not paid ("he never paid"), "Evidence you have" never what the person does not have.
      if (saysTheOpposite(id, given) || saysTheOpposite(id, said)) return "says the opposite of its line";
      // A court office only as a saved Small Claims court city the quote writes (courtCity.ts).
      if ((id === "courtLocation" || id === "rightCourtLocation") && !writesCity(said, courtCityIn(words) ?? "")) return "value not in the quote";
      // A yes/no answer only when the quote's own words show it (a "Yes" or a "No" the words do not show is never kept).
      if (READ_FACTS[id as ReadFact].type === "yes-no" && !quoteShowsAnswer(id, words, said, named)) return "the quote does not show the answer";
      // What the person did to settle it is the person's own act (recorded reading of story 11: "Rebecca refuses to take it
      // back" held as their effort). The quote says "I" or "we" did it, or "my" or "our" letter.
      if (id === "settlementEfforts" && !FIRST_PERSON.test(said)) return "value not in the quote";
      // What the person being sued wants only from a sentence that names an outcome (statesAnOutcome; site owner, 24 Dec
      // 2026): never a denial ("if anyone owes her it's Stoneline, not me"), so page 1 asks its question.
      if (id === "outcome" && !statesAnOutcome(said)) return "the quote does not show the answer";
      // Person or company (decision 2, 9 Dec 2026): "person" or "company", and the quote shows it the way the owner set out (a
      // pronoun for a person; a business word or suffix for a company).
      if (id === "otherPartyKind" && !kindShownBy(words, said)) return "the quote does not show the answer";
      // When it happened is the events the claim is about, never the day the person was served, its own fact (the one
      // served-words rule, servedWords.ts; round of 10 Dec 2026, Part 1.5: T2's "When it happened" was the day served).
      if (id === "whenHappened" && SERVED_WORDS.test(said)) return "the day served is its own fact";
      // The other side's address (Part 2.1): a street is a number and a street; a city is a place's name; and the quote
      // gives it of the other side, not the person ("I live at ..."), in at least one place it writes it.
      // Word for word, number included: the words check passes a street whose number the quote does not write ("90 Barton
      // Street East" for "88 Barton Street East").
      if ((id === "otherPartyStreet" || id === "otherPartyCity" || id === "whereHappened") && !normal(said).includes(normal(words).replace(/[.,]+$/, ""))) return "value not in the quote";
      if (id === "otherPartyStreet" && !(STREET_ADDRESS.test(words) && STREET_WORD.test(words))) return "not a street address";
      // A city only as a known place (factTypes.ts isPlaceName: Canada's larger cities and every Ontario courthouse's city),
      // never a province, and never the city of a court the quote names beside it ("the Toronto courthouse").
      // Where it happened (round of 10 Dec 2026, Part 4.6) is held by the same checks as the other side's city, but it is no
      // one's address, so whose it is is not asked.
      if ((id === "otherPartyCity" || id === "whereHappened") && (!isPlaceName(words) || NOT_A_CITY.test(words.trim().replace(/[.]+$/, "")))) return "not a place name";
      if ((id === "otherPartyCity" || id === "whereHappened") && besideCourt(words, said)) return "a court's place";
      if (id === "otherPartyStreet" || id === "otherPartyCity") { const whose = whyNotOtherSide(words, said, otherNames); if (whose) return whose; }
      // The day a defence was filed and the day of a settlement conference (round of 10 Dec 2026, Part 2.1): a full day, and
      // a quote that names that moment. The conference is a day the court set, so its day is written in the quote (with its
      // year), never worked out: valueInQuote's day within a month of a story day fits a defence filed "on December 2" in a
      // story dated November 2026, never a court date.
      // Form 7A's interest (site owner, 21 Dec 2026): a quote about the interest claimed; the day written in it, never worked
      // out; the law only the Courts of Justice Act, named in the quote.
      if ((id === "interestFrom" || id === "interestUnder" || id === "interestRate") && !INTEREST_WORD.test(said)) return "the quote names another moment";
      if (id === "interestFrom" && !(isRealIsoDate(words) && dateWrittenIn(said, words))) return "value not in the quote";
      if (id === "interestUnder" && !((COURTS_OF_JUSTICE_ACT.test(words.trim()) && COURTS_OF_JUSTICE_ACT_IN.test(said)) || (AGREEMENT_VALUE.test(words.trim()) && AGREEMENT_WORD_IN.test(said) && ratesWrittenIn(said).length > 0))) return "value not in the quote";
      if (id === "interestRate" && !(rateOf(words) && ratesWrittenIn(said).includes(rateOf(words)))) return "value not in the quote";
      if (id === "defenceFiledDate" || id === "conferenceDate") {
        if (!isRealIsoDate(words)) return "value not in the quote";
        if (!(id === "defenceFiledDate" ? DEFENCE_WORD : SETTLEMENT_CONFERENCE_WORD).test(said)) return "the quote names another moment";
        if (id === "conferenceDate" && !dateWrittenIn(said, words)) return "value not in the quote";
        // A defence's quote about being served or about when a defence is due names another day ("I was served on November 13
        // and my defence is due December 3": review of 13 Dec 2026). Refused: the day it was filed is not that sentence's.
        if (id === "defenceFiledDate" && (SERVED_WORDS.test(said) || DUE_WORD.test(said))) return "the quote names another moment";
      }
      // The step's other days (fix list of 22 Dec 2026, item 5): a full day the quote writes, in a quote that names that
      // moment (a trial, a motion, an order, a notice of dismissal, a judgment learned of, the defence served).
      if (id in MOMENT_OF) {
        if (!isRealIsoDate(words) || !dateWrittenIn(said, words)) return "value not in the quote";
        if (!MOMENT_OF[id as keyof typeof MOMENT_OF].test(said)) return "the quote names another moment";
      }
      // A claim number as the story writes it, with its digits.
      if (id === "courtFileNumber" && !(/\d/.test(words) && normal(said).includes(normal(words)))) return "value not in the quote";
      return null;
    };
    // THE QUOTE IS TAKEN BY CODE (build spec s. 3, site owner, 22 Dec 2026: "Quotes shown as 'from your story' are the whole
    // sentence the value came from, taken by code, never retyped by the AI"). When the reading's quote does not hold its value
    // (T3, both real readings: the finish date 2026-05-29 quoted with "In March 2026 I hired a company ...", while the story's
    // "They were supposed to be finished by May 29." holds it), the story sentence that holds it is the quote: only when exactly
    // one sentence passes every check of this fact, and never for a fact whose value is the reading's own words, a yes/no or a
    // choice (those are shown by their quote, not written in it).
    let quoted = said;
    let why = refusal(said);
    const writtenValue = !["words", "yes-no", "choice"].includes(READ_FACTS[id as ReadFact].type);
    if ((why === "value not in the quote" || why === "quote not in the story") && writtenValue) {
      const own = sentences(story).map((sentence) => sentence.trim()).filter((sentence) => sentence.split(/\s+/).length >= 3 && refusal(sentence) === null);
      if (own.length === 1) { quoted = own[0]; why = null; }
    }
    // The s. 10 answer told over two sentences in a row (the owner's Chrome test of M-1, 28 Dec 2026, item A: "gave me a
    // written estimate ... of $1,850.00 ...", three sentences later "That day they charged me $2,490.00 ..., which is $640.00
    // more than the estimate."): the reading quoted the first, which shows the estimate and not the charge. The story from the
    // sentence it quoted through each of the next ESTIMATE_SPAN sentences in turn is checked, by the same checks, and the
    // first passage that shows it is kept as the quote (the story's own words, in one piece).
    if (why === "the quote does not show the answer" && id === "estimateExceeded") {
      const told = sentences(story).map((sentence) => sentence.trim());
      const at = told.findIndex((sentence) => normal(sentence).includes(normal(said)));
      for (let end = at + 1; at >= 0 && end < told.length && end <= at + ESTIMATE_SPAN; end++) {
        const passage = told.slice(at, end + 1).join(" ");
        if (refusal(passage) === null) { quoted = passage; why = null; break; }
      }
    }
    if (why) { rejected.push({ fact: id, why }); continue; }
    // Evidence comes one entry for each piece (fix list of 22 Dec 2026, item 6c): each is checked on its own above, the
    // same piece twice is refused, and at most MAX_EVIDENCE_ITEMS are kept. Every other fact is read once.
    if (id === "evidence") {
      const pieces = kept.filter((item) => item.fact === "evidence");
      if (pieces.some((item) => normal(item.value) === normal(words)) || pieces.length >= MAX_EVIDENCE_ITEMS) { rejected.push({ fact: id, why: "fact already read" }); continue; }
    } else if (EACH_OWN_PARTY_FACTS.has(id) && kept.some((item) => item.fact === id)) {
      // The person's own facts, once for each party on their side (EACH_OWN_PARTY_FACTS).
      const same = kept.filter((item) => item.fact === id);
      const sameValue = same.some((item) => normal(item.value) === normal(words) && (id === "yourName" || normal(item.quote).includes(normal(quoted)) || normal(quoted).includes(normal(item.quote))));
      const partOfName = id === "yourName" && same.some((item) => normal(item.value).includes(normal(words)) || normal(words).includes(normal(item.value)));
      if (sameValue || partOfName || (id === "yourName" && !SPEAKS_FOR_MANY.test(quoted)) || same.length >= MAX_EACH_OTHER_PARTY) { rejected.push({ fact: id, why: "fact already read" }); continue; }
    } else if (EACH_OTHER_PARTY_FACTS.has(id)) {
      // The other side's facts, once for each party (EACH_OTHER_PARTY_FACTS): the same value from the same words is refused.
      const same = kept.filter((item) => item.fact === id);
      if (same.some((item) => normal(item.value) === normal(words) && (id === "otherParty" || normal(item.quote).includes(normal(quoted)) || normal(quoted).includes(normal(item.quote)))) || same.length >= MAX_EACH_OTHER_PARTY) { rejected.push({ fact: id, why: "fact already read" }); continue; }
    } else if (kept.some((item) => item.fact === id)) { rejected.push({ fact: id, why: "fact already read" }); continue; }
    // A sentence denying owing any of it is "Nothing" accepted, its words kept as the quote (deniesOwing; site owner, 24 Dec 2026).
    const narrowed = shownQuote(id as ReadFact, quoted, story, (narrower) => refusal(narrower) === null);
    // A words fact's quote holds every figure and day the value shows, or the fact is not kept (quoteHoldingValues).
    const holding = READ_FACTS[id as ReadFact].type === "words" ? quoteHoldingValues(words, narrowed, story) : narrowed;
    if (holding === null) { rejected.push({ fact: id, why: "value not in the quote" }); continue; }
    kept.push({ fact: id as ReadFact, value: id === "admission" && deniesOwing(quoted) ? ADMISSION_NONE : words, quote: holding });
  }
  // "<person> OF <Business>" read by code when the reading gives no business name (businessNamesAfterOf).
  if (!kept.some((entry) => entry.fact === "otherPartyBusinessName")) {
    const partyNames = kept.filter((entry) => entry.fact === "otherParty" || entry.fact === "yourName").map((entry) => entry.value);
    const people = kept.filter((entry) => entry.fact === "otherParty").map((entry) => entry.value);
    kept.push(...businessNamesAfterOf(story, people, partyNames));
  }
  return { kept, rejected };
}

/** One word of a name written with a capital ("TEST", "Brightline", "O'Neil", "Smith-Jones"), or a firm's "&". */
const NAME_WORD = /^(?:\p{Lu}[\p{L}\p{M}'’.-]*|&)$/u;
/**
 * The business a person on the other side is written "of" (Lane B's 96-line regression of 30 Dec 2026, R57, on production
 * 53f99672c: two readings of the same L-1 story, "I hired TEST Mike Doyle of TEST Brightline Renovations", one giving the
 * business name and one not, so page 1 asked "Who are you making the claim against?" in one run and showed Mike alone in
 * the other). The story writes it, so code reads it rather than leaving it to the reading's chance: the capitalised words
 * right after "<name> of ", up to the first word that is not one or the end of a clause. Only two words or more (the
 * test marker "TEST" not counted), never a place ("of Ottawa", "of North Bay": isPlaceName), never a name the reading
 * already gives a party, never for a party who is itself a business. The person still chooses (againstQuestionOf). Pure.
 */
function businessNamesAfterOf(story: string, people: readonly string[], partyNames: readonly string[]): StatedEntry[] {
  const found: StatedEntry[] = [];
  const taken = new Set(partyNames.map(normal));
  for (const person of people) {
    if (!person.trim() || namedAsBusiness(person) || found.length) continue;
    for (const sentence of sentences(story)) {
      const at = sentence.indexOf(`${person.trim()} of `);
      if (at < 0) continue;
      const words: string[] = [];
      for (const raw of sentence.slice(at + person.trim().length + 4).split(/\s+/)) {
        const word = raw.replace(/[,.;:!?)"”]+$/, "");
        if (!NAME_WORD.test(word)) break;
        words.push(word);
        if (word !== raw) break;
      }
      while (words.length && words[words.length - 1] === "&") words.pop();
      const name = words.join(" ");
      const counted = words.filter((word) => word !== "TEST" && word !== "&");
      if (counted.length < 2 || isPlaceName(name) || isPlaceName(counted.join(" ")) || taken.has(normal(name))) continue;
      found.push({ fact: "otherPartyBusinessName", value: name, quote: sentence.trim() });
      break;
    }
  }
  return found;
}

/**
 * The quote a kept fact holds (T4 item 6, site owner, 20 Dec 2026: "each 'worked out from' quote must be the sentence that
 * shows that value"; Big Test 1 item 5: quotes are whole sentences, by the one splitter). The reading's quote is widened to
 * the whole story sentences it touches (sentences.ts sentenceSpans), never cut mid-sentence, then narrowed to the sentences
 * that show the value on their own: for a yes/no fact the first one ("I texted Daniel the same day with photos.", not the
 * August 10 email after it); for a line about an act ("What was paid") the sentences that name the act; for any other fact
 * with one value (an amount, a date, a name, a place) each sentence that holds it. Words facts keep every sentence touched,
 * since their words may run over several. Each narrower quote passes every check the reading's own quote passed (`passes`),
 * or the wider one is kept; the reading's own quote when the story's sentences cannot be found.
 */
function shownQuote(fact: ReadFact, quote: string, story: string, passes: (quote: string) => boolean): string {
  const touched = sentencesTouched(quote, story);
  if (!touched.length) return quote;
  const type = READ_FACTS[fact].type;
  const act = LINE_ACT[fact];
  const showing = type === "words" && !act ? [] : touched.filter((sentence) => passes(sentence) && (!act || namesAct(act.act, sentence)));
  const narrowest = type === "yes-no" ? showing.slice(0, 1) : showing;
  for (const pick of [narrowest, touched]) {
    const joined = pick.join(" ");
    if (pick.length && passes(joined)) return joined;
  }
  return quote;
}

/**
 * EVERY FIGURE AND FULL DAY A WORDS FACT SHOWS IS IN ITS QUOTE (site owner, 31 Dec 2026, story-proof rule 1: the AI shows
 * its proof, code verifies it, and a fact that fails is never shown). A words fact may gather what several sentences say
 * (T5's "What was paid": $2,140 on September 16, $165 for the tow, $420 for the rental, $6,850 for the engine), while its
 * quote kept one stretch (understandCase.ts withSentenceQuotes), so page 2 showed figures and days its quote did not hold
 * (test:story-proof check 4, 68 lines). Each figure (moneyFigures, in cents) its quote does not write, nor make as the sum
 * or difference of two it writes, and each full day its quote does not write, brings in the story sentence that writes it,
 * the one nearest the quote; the quote is then those whole sentences in the story's order. Null when the story writes one
 * nowhere: the value shows what the story does not say, so the fact is not kept. Pure.
 */
export function quoteHoldingValues(value: string, quote: string, story: string): string | null {
  const told = sentences(story).map((sentence) => sentence.trim()).filter(Boolean);
  const own = sentencesTouched(quote, story);
  const chosen = new Set(own);
  const text = () => (own.length ? told.filter((sentence) => chosen.has(sentence)).join(" ") : [quote, ...chosen].join(" "));
  const near = own.length ? told.indexOf(own[0]) : 0;
  const nearest = (writes: (sentence: string) => boolean): string | undefined =>
    told.map((sentence, at) => ({ sentence, away: Math.abs(at - near) })).filter((each) => writes(each.sentence)).sort((a, b) => a.away - b.away)[0]?.sentence;
  const follows = (figure: number, figures: number[]) => figures.includes(figure) || figures.some((a, i) => figures.some((b, j) => i !== j && (a - b === figure || (j > i && a + b === figure))));
  // The value's figures are those it writes with a dollar sign (the one dollar reader): never an ordinal or a count in its
  // words ("the 10th receipt"). Its days are those it writes with their year: a day with none ("September 21 reply from
  // Dana") is given a year by the date reader, not by the value, and is dated by the story's own sentence where it is told.
  for (const figure of dollarFiguresIn(value).map((each) => Math.round(each.value * 100))) {
    if (follows(figure, moneyFigures(text()))) continue;
    const writes = nearest((sentence) => moneyFigures(sentence).includes(figure));
    if (!writes) return null;
    chosen.add(writes);
  }
  for (const day of findDates(value).filter((date) => date.precision === "day" && isRealIsoDate(date.iso) && /\b\d{4}\b/.test(date.source)).map((date) => date.iso)) {
    const written = (words: string) => dateWrittenIn(words, day) || monthAndDayWritten(day, words, story);
    if (written(text())) continue;
    const writes = nearest(written);
    if (!writes) return null;
    chosen.add(writes);
  }
  return chosen.size === own.length ? quote : text();
}

/** Whether a sentence names a line's act as a word ("paid", "payment"); whether it was done is saysTheOpposite's. */
const namesAct = (act: RegExp, sentence: string): boolean =>
  sentence.replace(/[‘’‛]/g, "'").split(/\s+/).map((token) => token.replace(/^[^\p{L}\d]+|[^\p{L}\d']+$/gu, "")).some((token) => act.test(token));

/**
 * The story's whole sentences (sentences.ts sentenceSpans) that a quote touches, found as checkedStated finds it (spacing,
 * quote marks and case aside). Empty when it is not found.
 */
function sentencesTouched(quote: string, story: string): string[] {
  const from: number[] = [];
  let flat = "";
  for (let at = 0; at < story.length; at += 1) {
    const char = story[at];
    if (/\s/.test(char)) {
      if (flat && !flat.endsWith(" ")) { flat += " "; from.push(at); }
      continue;
    }
    const lower = char.replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').toLowerCase();
    flat += lower.length === 1 ? lower : char;
    from.push(at);
  }
  const wanted = normal(quote);
  const found = wanted ? flat.indexOf(wanted) : -1;
  if (found < 0) return [];
  const start = from[found];
  const end = from[found + wanted.length - 1] + 1;
  return sentenceSpans(story).filter((span) => span.start < end && span.end > start).map((span) => span.text.trim()).filter(Boolean);
}
