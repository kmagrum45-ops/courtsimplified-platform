/**
 * WHAT EACH STORY ITSELF SAYS, FOR THE BOX MAP'S FREE CHECK (owner's standing job for Lane B, 27 Dec 2026, Part 1 item 4).
 * Each value is copied word for word from the story in scripts/verification/fixtures/saved-readings/<id>.json (the stories
 * F-1, S1 to S4 and T5, and L-1 below); nothing is worked out or recalled. Read by scripts/verification/verifyBoxMapStories.ts, which looks
 * for each value in every page line and form box the box map gives its field (scripts/verification/boxMap/fields.ts).
 *
 * Order matters where the story names several: `others[0]` is the first party the story sues, as every page and Form 7A's
 * first defendant box list them; further parties go on Form 1A.
 */

export type StoryParty = {
  name: string;
  street?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  /** Form 7A's "Also known as"; on screen, "Business name or other name they use" (flowCopy.ts ALSO_KNOWN_AS_LABEL). */
  alsoKnownAs?: string;
  /**
   * A person or a business. Not a word the story writes: it is what the story makes clear (a name ending "Inc." or "Ltd.", or
   * a person's name), or, for L-1, the owner's expected value. Checked for the other side's parties: page 1's name line
   * (companyName or a person's name) and the form's name boxes (a company's name in the last-name box, no first name).
   */
  kind?: "person" | "company";
  /** The story says it does not know whether the business is incorporated (L-1): no page may demand its full legal name. */
  incorporated?: "unknown";
  /** The values this party has that the story text itself does not write (the owner's expected values, given otherwise). */
  notInStory?: readonly (keyof StoryParty)[];
};

export type StoryPerson = { role: "witness" | "expert" | "contact"; name: string; street?: string; phone?: string };

export type StoryFacts = {
  id: string;
  /** The person's side, from the story's start answer: bringing the case (plaintiff) or responding (defendant). */
  side: "bringing" | "responding";
  you: StoryParty;
  /** Further parties on the person's own side, in the story's order. */
  yours: StoryParty[];
  /** The parties on the other side, in the story's order. */
  others: StoryParty[];
  people: StoryPerson[];
  claimNumber?: string;
  courtOffice?: string;
  /** The amount claimed (by the person, or against them), as the story writes it. */
  amount?: string;
  /**
   * A case fact the story does not state, which page 1 asked and the person answered there (the saved reading's `given`).
   * Page 1 drew it as a question, not as a "from your story" line, so no page 1 row is made for it; it is listed under
   * "Checked live only". Every later page and form still checks it, from the answer the saved case holds.
   */
  askedOnPageOne?: readonly ("claimNumber" | "courtOffice" | "amount")[];
};

export const STORY_FACTS: readonly StoryFacts[] = [
  {
    id: "F-1", side: "bringing",
    you: { name: "TEST Omar Haddad", street: "47 TEST Princess Street, Unit 2", city: "Kingston", province: "Ontario", postalCode: "K7L 1A8", phone: "613-555-0144", email: "omar.haddad@test-mail.example" },
    yours: [],
    others: [
      { name: "TEST Brandon Hughes", kind: "person", street: "310 TEST Bath Road", city: "Kingston", province: "Ontario", postalCode: "K7M 4X6", phone: "613-555-0156", email: "brandon.hughes@test-mail.example" },
      { name: "TEST Kayla Hughes", kind: "person", street: "310 TEST Bath Road", city: "Kingston", province: "Ontario", postalCode: "K7M 4X6", phone: "613-555-0157", email: "kayla.hughes@test-mail.example" },
    ],
    people: [{ role: "witness", name: "TEST Leah Haddad", street: "15 TEST Union Street", phone: "613-555-0182" }],
    courtOffice: "Kingston", amount: "$5,500",
  },
  {
    id: "S1", side: "bringing",
    you: { name: "TEST James Porter", street: "22 TEST Maple Drive", city: "Oshawa", province: "Ontario", postalCode: "L1G 3T4", phone: "905-555-0131", email: "james.porter@test-mail.example" },
    yours: [{ name: "TEST Linda Porter", street: "22 TEST Maple Drive", city: "Oshawa", province: "Ontario", postalCode: "L1G 3T4", phone: "905-555-0132", email: "linda.porter@test-mail.example" }],
    others: [
      { name: "TEST Northwood Pools Ltd.", kind: "company", street: "400 TEST Simcoe Street North", city: "Oshawa", province: "Ontario", postalCode: "L1G 4S9", phone: "905-555-0190", email: "sales@northwoodpools-test.example" },
      { name: "TEST Gary Northwood", kind: "person", street: "18 TEST Lakeview Road", city: "Whitby", province: "Ontario", postalCode: "L1N 5R2", phone: "905-555-0191" },
    ],
    people: [],
    courtOffice: "Oshawa", amount: "$9,000",
  },
  {
    id: "S2", side: "bringing",
    you: { name: "TEST Maria Lopez", alsoKnownAs: "TEST Greenleaf Cleaning", street: "75 TEST Dundas Street West, Unit 5", city: "Toronto", province: "Ontario", postalCode: "M5G 1Z8", phone: "416-555-0140", email: "maria@greenleaf-test.example" },
    yours: [],
    others: [{ name: "TEST Carter Property Management Inc.", kind: "company", street: "1200 TEST Bay Street, Suite 900", city: "Toronto", province: "Ontario", postalCode: "M5R 2A5", phone: "416-555-0195", email: "accounts@carterpm-test.example" }],
    people: [{ role: "contact", name: "TEST Alex Carter" }],
    courtOffice: "Toronto", amount: "$4,250",
  },
  {
    id: "S3", side: "responding",
    you: { name: "TEST Daniel Wong", street: "9 TEST Oak Crescent", city: "Hamilton", province: "Ontario", postalCode: "L8S 2B7", phone: "905-555-0161", email: "daniel.wong@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Paula Grant", kind: "person", street: "11 TEST Oak Crescent", city: "Hamilton", province: "Ontario", postalCode: "L8S 2B7", phone: "905-555-0162" }],
    people: [{ role: "expert", name: "TEST Sam Patel" }],
    claimNumber: "SC-26-00412", courtOffice: "Hamilton", amount: "$3,200",
  },
  {
    id: "S4", side: "bringing",
    you: { name: "TEST Aisha Khan", street: "300 TEST Richmond Street, Apartment 12", city: "London", province: "Ontario", postalCode: "N6A 3K4", phone: "519-555-0145", email: "aisha.khan@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Lakeshore Event Hall Inc.", kind: "company", street: "880 TEST Wellington Road", city: "London", province: "Ontario", postalCode: "N6C 4R4", phone: "519-555-0196", email: "bookings@lakeshorehall-test.example" }],
    people: [{ role: "contact", name: "TEST Rachel Moore" }],
    courtOffice: "London", amount: "$6,200",
  },
  {
    id: "T5", side: "bringing",
    you: { name: "TEST Sophie Tremblay", alsoKnownAs: "TEST Sophie Roy", street: "85 TEST Holland Avenue, Apartment 304", city: "Ottawa", province: "Ontario", postalCode: "K1Y 0Y3", phone: "613-555-0148", email: "sophie.tremblay@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Rideau Auto Care Inc.", kind: "company", alsoKnownAs: "Rideau Auto Care", street: "1450 TEST Carling Avenue", city: "Ottawa", province: "Ontario", postalCode: "K1Z 7L9", phone: "613-555-0193", email: "service@rideauauto-test.example" }],
    people: [
      { role: "contact", name: "TEST Kevin O'Brien" },
      { role: "witness", name: "TEST Natalie Gagnon", street: "212 TEST Bank Street", phone: "613-555-0171" },
    ],
    courtOffice: "Ottawa", amount: "$8,895",
  },
  // L-1 (owner, 27 Dec 2026, through Lane A): two defendants, a person using a business name and the business itself, whose
  // incorporation the story does not know (r. 5.06 (1)). The saved reading L-1.json comes with Lane A's parties fix; until
  // it is on main the check reports L-1 as FAIL "no saved reading yet". The postal codes and the defendants' address and
  // phone are the owner's expected values; the story text Lane A sent does not write them (asked, 27 Dec).
  {
    id: "L-1", side: "bringing",
    you: { name: "TEST Laura Bennett", street: "42 TEST Fernbank Road", city: "Ottawa", province: "Ontario", postalCode: "K2K 1R3", phone: "613-555-0148", email: "laura.bennett@test-mail.example", notInStory: ["postalCode"] },
    yours: [],
    others: [
      { name: "TEST Mike Doyle", kind: "person", alsoKnownAs: "TEST Brightline Renovations", street: "310 TEST Industrial Avenue, Unit 4", city: "Ottawa", province: "Ontario", postalCode: "K1G 0Z4", phone: "613-555-0193", notInStory: ["street", "city", "province", "postalCode", "phone"] },
      { name: "TEST Brightline Renovations", kind: "company", incorporated: "unknown", street: "310 TEST Industrial Avenue, Unit 4", city: "Ottawa", province: "Ontario", postalCode: "K1G 0Z4", phone: "613-555-0193", notInStory: ["street", "city", "province", "postalCode", "phone"] },
    ],
    people: [],
    // The court office is not in the story: page 1 asked "Which Small Claims court office will you file your claim at?" and
    // the owner answered "Ottawa" (L-1.json readings[0].given; its note: "Page 1 asked the court office (Ottawa, item 7)").
    courtOffice: "Ottawa", amount: "$4,500", askedOnPageOne: ["courtOffice"],
  },
  // M-1 (the owner's live Chrome test of 28 Dec 2026, production case cec60a50; owner: "save it as a fixture from case
  // cec60a50's story"). A company the story names with its address and email; the story gives no phone, which the owner's
  // tester typed on the Parties step (M-1.json readings[0].given). Page 1 asked only the court office (flow.pageOneAnswered).
  // TEST Kevin Marsh, the crew lead, is a witness (the owner's item F of 28 Dec 2026: "a witness ... goes under witnesses").
  {
    id: "M-1", side: "bringing",
    you: { name: "TEST Priya Nair", street: "18 TEST Fifth Avenue", city: "Ottawa", province: "Ontario", postalCode: "K1S 2M6", phone: "613-555-0151", email: "priya.nair@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Rideau Movers Inc.", kind: "company", street: "2250 TEST Walkley Road, Unit 6", city: "Ottawa", province: "Ontario", postalCode: "K1G 3T4", email: "bookings@rideaumovers-test.example", phone: "613-555-0177", notInStory: ["phone"] }],
    people: [
      { role: "witness", name: "TEST Kevin Marsh" },
      { role: "contact", name: "Dana" },
      { role: "expert", name: "TEST Glebe Furniture Repair" },
    ],
    courtOffice: "Ottawa", amount: "$1,959.99", askedOnPageOne: ["courtOffice"],
  },
];
