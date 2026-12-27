/**
 * WHAT EACH STORY ITSELF SAYS, FOR THE BOX MAP'S FREE CHECK (owner's standing job for Lane B, 27 Dec 2026, Part 1 item 4).
 * Each value is copied word for word from the story in scripts/verification/fixtures/saved-readings/<id>.json (the stories
 * F-1, S1 to S4 and T5); nothing is worked out or recalled. Read by scripts/verification/verifyBoxMapStories.ts, which looks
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
  alsoKnownAs?: string;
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
};

export const STORY_FACTS: readonly StoryFacts[] = [
  {
    id: "F-1", side: "bringing",
    you: { name: "TEST Omar Haddad", street: "47 TEST Princess Street, Unit 2", city: "Kingston", province: "Ontario", postalCode: "K7L 1A8", phone: "613-555-0144", email: "omar.haddad@test-mail.example" },
    yours: [],
    others: [
      { name: "TEST Brandon Hughes", street: "310 TEST Bath Road", city: "Kingston", province: "Ontario", postalCode: "K7M 4X6", phone: "613-555-0156", email: "brandon.hughes@test-mail.example" },
      { name: "TEST Kayla Hughes", street: "310 TEST Bath Road", city: "Kingston", province: "Ontario", postalCode: "K7M 4X6", phone: "613-555-0157", email: "kayla.hughes@test-mail.example" },
    ],
    people: [{ role: "witness", name: "TEST Leah Haddad", street: "15 TEST Union Street", phone: "613-555-0182" }],
    courtOffice: "Kingston", amount: "$5,500",
  },
  {
    id: "S1", side: "bringing",
    you: { name: "TEST James Porter", street: "22 TEST Maple Drive", city: "Oshawa", province: "Ontario", postalCode: "L1G 3T4", phone: "905-555-0131", email: "james.porter@test-mail.example" },
    yours: [{ name: "TEST Linda Porter", street: "22 TEST Maple Drive", city: "Oshawa", province: "Ontario", postalCode: "L1G 3T4", phone: "905-555-0132", email: "linda.porter@test-mail.example" }],
    others: [
      { name: "TEST Northwood Pools Ltd.", street: "400 TEST Simcoe Street North", city: "Oshawa", province: "Ontario", postalCode: "L1G 4S9", phone: "905-555-0190", email: "sales@northwoodpools-test.example" },
      { name: "TEST Gary Northwood", street: "18 TEST Lakeview Road", city: "Whitby", province: "Ontario", postalCode: "L1N 5R2", phone: "905-555-0191" },
    ],
    people: [],
    courtOffice: "Oshawa", amount: "$9,000",
  },
  {
    id: "S2", side: "bringing",
    you: { name: "TEST Maria Lopez", alsoKnownAs: "TEST Greenleaf Cleaning", street: "75 TEST Dundas Street West, Unit 5", city: "Toronto", province: "Ontario", postalCode: "M5G 1Z8", phone: "416-555-0140", email: "maria@greenleaf-test.example" },
    yours: [],
    others: [{ name: "TEST Carter Property Management Inc.", street: "1200 TEST Bay Street, Suite 900", city: "Toronto", province: "Ontario", postalCode: "M5R 2A5", phone: "416-555-0195", email: "accounts@carterpm-test.example" }],
    people: [{ role: "contact", name: "TEST Alex Carter" }],
    courtOffice: "Toronto", amount: "$4,250",
  },
  {
    id: "S3", side: "responding",
    you: { name: "TEST Daniel Wong", street: "9 TEST Oak Crescent", city: "Hamilton", province: "Ontario", postalCode: "L8S 2B7", phone: "905-555-0161", email: "daniel.wong@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Paula Grant", street: "11 TEST Oak Crescent", city: "Hamilton", province: "Ontario", postalCode: "L8S 2B7", phone: "905-555-0162" }],
    people: [{ role: "expert", name: "TEST Sam Patel" }],
    claimNumber: "SC-26-00412", courtOffice: "Hamilton", amount: "$3,200",
  },
  {
    id: "S4", side: "bringing",
    you: { name: "TEST Aisha Khan", street: "300 TEST Richmond Street, Apartment 12", city: "London", province: "Ontario", postalCode: "N6A 3K4", phone: "519-555-0145", email: "aisha.khan@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Lakeshore Event Hall Inc.", street: "880 TEST Wellington Road", city: "London", province: "Ontario", postalCode: "N6C 4R4", phone: "519-555-0196", email: "bookings@lakeshorehall-test.example" }],
    people: [{ role: "contact", name: "TEST Rachel Moore" }],
    courtOffice: "London", amount: "$6,200",
  },
  {
    id: "T5", side: "bringing",
    you: { name: "TEST Sophie Tremblay", alsoKnownAs: "TEST Sophie Roy", street: "85 TEST Holland Avenue, Apartment 304", city: "Ottawa", province: "Ontario", postalCode: "K1Y 0Y3", phone: "613-555-0148", email: "sophie.tremblay@test-mail.example" },
    yours: [],
    others: [{ name: "TEST Rideau Auto Care Inc.", alsoKnownAs: "Rideau Auto Care", street: "1450 TEST Carling Avenue", city: "Ottawa", province: "Ontario", postalCode: "K1Z 7L9", phone: "613-555-0193", email: "service@rideauauto-test.example" }],
    people: [
      { role: "contact", name: "TEST Kevin O'Brien" },
      { role: "witness", name: "TEST Natalie Gagnon", street: "212 TEST Bank Street", phone: "613-555-0171" },
    ],
    courtOffice: "Ottawa", amount: "$8,895",
  },
];
