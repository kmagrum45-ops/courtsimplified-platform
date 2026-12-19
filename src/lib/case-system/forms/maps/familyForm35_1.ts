/**
 * FAMILY LAW RULES FORM 35.1, AFFIDAVIT (DECISION-MAKING RESPONSIBILITY, PARENTING TIME, CONTACT) (FLR 35.1, Sept. 1,
 * 2021; effective Dec. 1, 2021): every box of the official PDF and the fact that fills it (Lane B, 11 Dec 2026). Box
 * names are the PDF's own (docs/sources/forms/flr-35-1-0921-en.pdf; test:form-maps checks every one has an entry here).
 *
 * The party making a claim about decision-making responsibility, parenting time or contact serves and files it with the
 * application, answer or motion to change that contains the claim, from either side (r. 35.1 (1)). Filled from the
 * record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "My name is" (the person's own name) and where they live, once their side is known.
 * Everything else is sworn evidence and the person's own: their date of birth and other names, the children, earlier
 * cases, the criminal and child protection history, the plan for the children, the people they live with and the police
 * records check. None of it is filled from the story. The places, dates and signatures are completed when it is sworn.
 *
 * Generated in part: the box lists below were written from the PDF's own box names (Lane B scratch script, 11 Dec 2026),
 * so each name is the PDF's exactly.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { withSections } from "./boxSections";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { municipalityAndProvince } from "../familyPartyBoxes";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, partyBlank, you } from "./signerBoxes";

/** The two Initials boxes, told apart by the instruction each prints (pages 6 and 8). */
const SECTIONS: Readonly<Record<string, string>> = {
  Initials: "Initial here to show you have read paragraphs 13 to 15 and you understand them",
  "Initials 2": "20. I understand that if any report from a children’s aid society indicates that the children’s aid society has records related to me",
};

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const CHILDREN = "each child's details (name, birthdate, age, parents, whom they live with, the person's relationship to them, their needs and caregivers)";
const SWORN = "what the person swears or affirms about themselves, their household, earlier cases, criminal and child protection history, and their plan for the children (sworn evidence: never filled from the story)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

const APPLICANT_BOX = "Applicant - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)";

const APPLICANT_LAWYER_BOX = "Applicant - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)";

const RESPONDENT_BOX = "Respondent - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)";

const RESPONDENT_LAWYER_BOX = "Respondent - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)";

const WHERE_YOU_LIVE_BOX = "Name of city, town or municipality and province, state or country if outside of Ontario";

const FILE_NUMBERS: readonly string[] = [
  "Court File Number",
  "Court File Number, page 2",
  "Court File Number, page 3",
  "Court File Number, page 4",
  "Court File Number, page 5",
  "Court File Number, page 6",
  "Court File Number, page 7",
  "Court File Number, page 8",
];

const CHILDREN_BOXES: readonly string[] = [
  "Children in this case - full legal name - child 1",
  "Children in this case - Birthdate (d, m, y) - child 1",
  "Children in this case - Age - child 1",
  "Children in this case - Full legal name(s) of parent(s) - child 1",
  "Children in this case - Name(s) of all people child lives with now (include address if child does not live with you) - child 1",
  "Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child 1",
  "Children in this case - full legal name - child 2",
  "Children in this case - Birthdate (d, m, y) - child 2",
  "Children in this case - Age - child 2",
  "Children in this case - Full legal name(s) of parent(s) - child 2",
  "Children in this case - Name(s) of all people child lives with now (include address if child does not live with you) - child 2",
  "Children in this case - Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child 2",
  "Children in this case - full legal name - child 3",
  "Children in this case - Birthdate (d, m, y) - child 3",
  "Children in this case - Age - child 3",
  "Children in this case - Full legal name(s) of parent(s) - child 3",
  "Children in this case - Name(s) of all people child lives with now (include address if child does not live with you) - child 3",
  "Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child 3",
  "Children in this case - full legal name - child 4",
  "Children in this case - Birthdate (d, m, y) - child 4",
  "Children in this case - Age - child 4",
  "Children in this case - Full legal name(s) of parent(s) - child 4",
  "Children in this case - Name(s) of all people child lives with now (include address if child does not live with you) - child 4",
  "Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child 4",
  "Children in this case - full legal name - child 5",
  "Children in this case - Birthdate (d, m, y) - child 5",
  "Children in this case - Age - child 5",
  "Children in this case - Full legal name(s) of parent(s) - child 5",
  "Children in this case - Name(s) of all people child lives with now (include address if child does not live with you) - child 5",
  "Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child 5",
  "Not listed in paragraph 2 - Full Legal Name - child 1",
  "Not listed in paragraph 2 - Birthdate (d, m, y) - child 1",
  "Not listed in paragraph 2 - My relationship to the child (specify if parent, step-parent, grandparent, etc.) - child 1",
  "Not listed in paragraph 2 - Name(s) of person(s) with whom child lives now (if child is under 18 years old) - child 1",
  "Not listed in paragraph 2 - Full Legal Name - child 2",
  "Not listed in paragraph 2 - Birthdate (d, m, y) - child 2",
  "Not listed in paragraph 2 - My relationship to the child (specify if parent, step-parent, grandparent, etc.) - child 2",
  "Not listed in paragraph 2 - Name(s) of person(s) with whom child lives now (if child is under 18 years old) - child 2",
  "Not listed in paragraph 2 - Full Legal Name - child 3",
  "Not listed in paragraph 2 - Birthdate (d, m, y) - child 3",
  "Not listed in paragraph 2 - My relationship to the child (specify if parent, step-parent, grandparent, etc.) - child 3",
  "Not listed in paragraph 2 - Name(s) of person(s) with whom child lives now (if child is under 18 years old) - child 3",
  "Child's Name 1",
  "Name(s) of Caregiver(s) or children’s aid society) 1",
  "Period(s) of Time with Caregiver(s) (d,m,y to d,m,y) 1",
  "Child's Name 2",
  "Name(s) of Caregiver(s) or children’s aid society) 2",
  "Period(s) of Time with Caregiver(s) (d,m,y to d,m,y) 2",
  "Child's Name 3",
  "Name(s) of Caregiver(s) or children’s aid society) 3",
  "Period(s) of Time with Caregiver(s) (d,m,y to d,m,y) 3",
  "Child's Name 4",
  "Name(s) of Caregiver(s) or children’s aid society) 4",
  "Period(s) of Time with Caregiver(s) (d,m,y to d,m,y) 4",
  "Child's Name 5",
  "Name(s) of Caregiver(s) or children’s aid society) 5",
  "Period(s) of Time with Caregiver(s) (d,m,y to d,m,y) 5",
  "The child(ren) does not/do not have any special medical, educational, mental health or developmental needs",
  "The child or one or more of the children has/have the following special needs and will receive support and services for those needs",
  "Name of child 1",
  "Child 1 - medical special needs",
  "Child 1 - educational special needs",
  "Child 1 - mental health special needs",
  "Child 1 - developmental special needs",
  "Child 1 - other special needs",
  "Child 1 - Description of needs",
  "Support or service child 1 will be receiving",
  "Name of child 2",
  "Child 2 - medical special needs",
  "Child 2 - educational special needs",
  "Child 2 - mental health special needs",
  "Child 2 - developmental special needs",
  "Child 2 - other special needs",
  "Child 2 - Description of needs",
  "Support or service child 2 will be receiving",
  "Name of child 3",
  "Child 3 - medical special needs",
  "Child 3 - educational special needs",
  "Child 3 - mental health special needs",
  "Child 3 - developmental special needs",
  "Child 3 - other special needs",
  "Child 3 - Description of needs",
  "Support or service child 3 will be receiving",
  "Name of child 4",
  "Child 4 - medical special needs",
  "Child 4 - educational special needs",
  "Child 4 - mental health special needs",
  "Child 4 - developmental special needs",
  "Child 4 - other special needs",
  "Child 4 - Description of needs",
  "Support or service child 4 will be receiving",
  "Name of children’s aid society 1",
  "Name of children’s aid society 2",
  "Name of children’s aid society 3",
  "Name of children’s aid society 4",
  "Name of children’s aid society 5",
  "Name of children’s aid society 6",
];

const SWORN_BOXES: readonly string[] = [
  "Names you have been known by",
  "Family court case(s) - Court location 1",
  "Family court case(s) - Names of parties in the case 1",
  "Family court case(s) - Name(s) of child(ren) 1",
  "Family court case(s) - Court orders made (include dates) 1",
  "Family court case(s) - Court location 2",
  "Family court case(s) - Names of parties in the case 2",
  "Family court case(s) - Name(s) of child(ren) 2",
  "Family court case(s) - Court orders made (include dates) 2",
  "Family court case(s) - Court location 3",
  "Family court case(s) - Names of parties in the case 3",
  "Family court case(s) - Name(s) of child(ren) 3",
  "Family court case(s) - Court orders made (include dates) 3",
  "Civil protection proceedings - Court location 1",
  "Civil protection proceedings - Names of people involved in the case 1",
  "Civil protection proceedings - Civil protection orders made (include dates) 1",
  "Civil protection proceedings - Court location 2",
  "Civil protection proceedings - Names of people involved in the case 2",
  "Civil protection proceedings - Civil protection orders made (include dates) 2",
  "Civil protection proceedings - Court location 3",
  "Civil protection proceedings - Names of people involved in the case 3",
  "Civil protection proceedings - Civil protection orders made (include dates) 3",
  "Found guilty - Charge 1",
  "Found guilty - Approximate date of finding of guilt 1",
  "Found guilty - Sentence received 1",
  "Found guilty - Charge 2",
  "Found guilty - Approximate date of finding of guilt 2",
  "Found guilty - Sentence received 2",
  "Found guilty - Charge 3",
  "Found guilty - Approximate date of finding of guilt 3",
  "Found guilty - Sentence received 3",
  "Charged with criminal offence(s) - Charge 1",
  "Charged with criminal offence(s) - Date of next court appearance 1",
  "Charged with criminal offence(s) - Terms of release while waiting for trial 1",
  "Charged with criminal offence(s) - Charge 2",
  "Charged with criminal offence(s) - Date of next court appearance 2",
  "Charged with criminal offence(s) - Terms of release while waiting for trial 2",
  "Charged with criminal offence(s) - Charge 3",
  "Charged with criminal offence(s) - Date of next court appearance 3",
  "Charged with criminal offence(s) - Terms of release while waiting for trial 3",
  "Describe incident(s) or episode(s) and provide information about the nature of the violence or abuse, who committed the violence and who the victim(s) was/were",
  "Details of civil protection order",
  "Details of criminal offence or any criminal orders that relate to you or to a member of your family",
  "address",
  "Full legal name and other names this person has used 1",
  "Birthdate (d, m, y) 1",
  "Relationship to you 1",
  "Has a child of this person ever been in the care of a children’s aid society? (if yes, give details) 1",
  "Has this person been found guilty of a criminal offence (for which he/she has not received a pardon) or is he/she currently facing criminal charges? (if yes, give details) 1",
  "Full legal name and other names this person has used 2",
  "Birthdate (d, m, y) 2",
  "Relationship to you 2",
  "Has a child of this person ever been in the care of a children’s aid society? (if yes, give details) 2",
  "Has this person been found guilty of a criminal offence (for which he/she has not received a pardon) or is he/she currently facing criminal charges? (if yes, give details) 2",
  "Full legal name and other names this person has used 3",
  "Birthdate (d, m, y) 3",
  "Relationship to you 3",
  "Has a child of this person ever been in the care of a children’s aid society? (if yes, give details) 3",
  "Has this person been found guilty of a criminal offence (for which he/she has not received a pardon) or is he/she currently facing criminal charges? (if yes, give details) 3",
  "Full legal name and other names this person has used 4",
  "Birthdate (d, m, y) 4",
  "Relationship to you 4",
  "Has a child of this person ever been in the care of a children’s aid society? (if yes, give details) 4",
  "Has this person been found guilty of a criminal offence (for which he/she has not received a pardon) or is he/she currently facing criminal charges? (if yes, give details) 4",
  "jointly by me and names of persons",
  "by me",
  "by (name(s) of person(s))",
  "Names of person(s) making decisions for the child(ren) jointly with me",
  "Names of person(s) making decisions for the child(ren)",
  "Decisions for the child(ren) - further details",
  "I am a stay-at-home parent",
  "I work",
  "I attend school",
  "I anticipate that my plans for work and/or school may change as follows",
  "full time",
  "part time",
  "attend school full time",
  "attend school part time",
  "Name of your place of work or school",
  "Changes to plans for work and/or school",
  "child(ren) will attend school, daycare or be cared for by others on a regular basis - details",
  "plan for the other parent’s time with the child - details",
  "plan for the child(ren) to have contact with others, including other family members - details",
  "Initials",
  "Relatives, friends or community services supporting care of the child(ren)",
  "Yes",
  "No",
  "Child(ren)’s name(s) 1",
  "Type of Case 1",
  "Details of Case 1",
  "Child(ren)’s name(s) 2",
  "Type of Case 2",
  "Details of Case 2",
  "Child(ren)’s name(s) 3",
  "Type of Case 3",
  "Details of Case 3",
  "Child(ren)’s name(s) 4",
  "Type of Case 4",
  "Details of Case 4",
  "Child(ren)’s name(s) 5",
  "Type of Case 5",
  "Details of Case 5",
  "I have attached to this affidavit a copy of my police records check",
  "On (date), I sent a request to",
  "Date of report from local police force",
  "Date of request to local police force",
  "Name of local police force",
  "Approximate dates (month/year to month/year) 1",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 1",
  "Approximate dates (month/year to month/year) 2",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 2",
  "Approximate dates (month/year to month/year) 3",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 3",
  "Approximate dates (month/year to month/year) 4",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 4",
  "Approximate dates (month/year to month/year) 5",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 5",
  "Approximate dates (month/year to month/year) 6",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 6",
  "Approximate dates (month/year to month/year) 7",
  "City, town or municipality where you lived (if outside of Ontario, give name of province, state or country) 7",
  "Initials 2",
];

const SWEARING_BOXES: readonly string[] = [
  "Municipality - part A",
  "Province state or country - part A",
  "Date of signature - part A",
  "Municipality - part B",
  "Province, state, or country - part B",
  "Date of signature - part B",
];

const SIGNATURE_BOXES: readonly string[] = [
  "Signature of person completing form - part A",
  "Signature of Commissioner for taking affidavits - part A",
  "Signature of person completing form - part B",
  "Signature of Commissioner for taking affidavits - part B",
];

export const FAMILY_FORM_35_1: FormMapDefinition = {
  id: "family/35.1",
  court: "family",
  number: "35.1",
  title: "Affidavit (decision-making responsibility, parenting time, contact)",
  pdf: {
    file: "docs/sources/forms/flr-35-1-0921-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/35_1/flr-35-1-0921-en.pdf",
    sha256: "3da08764cabd935940f6568aa2503a7b2fdb9018b8378c55a53d8cd8c7c3a441",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    ...each(FILE_NUMBERS, fileNumber),
    ...each(["Name of court", "Court address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({ party: APPLICANT_BOX, lawyer: APPLICANT_LAWYER_BOX }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({ party: RESPONDENT_BOX, lawyer: RESPONDENT_LAWYER_BOX }, respondents, "respondents", "the respondent"),

    // ---- 1. About the person: their name and where they live (filled); their birthdate (by hand)
    "Full legal name": ownNameBox(partyBlank),
    [WHERE_YOU_LIVE_BOX]: { kind: "fill", fact: "you: city, province (\"I live in\")", read: (ctx) => municipalityAndProvince(you(ctx)) || null, missing: { what: "your city or town and province", addAt: "parties" }, blankWhen: partyBlank },
    "Date of birth (d, m, y)": blank(FORM_BOX_WHY.fillByHand, SWORN),

    // ---- The children, and everything else the person swears to
    ...each(CHILDREN_BOXES, blank(FORM_BOX_WHY.childrenByHand, CHILDREN)),
    ...each(SWORN_BOXES, blank(FORM_BOX_WHY.fillByHand, SWORN)),

    // ---- The swearing or affirming (parts A and B), completed when it is sworn
    ...each(SWEARING_BOXES, blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each(SIGNATURE_BOXES, blank(FORM_BOX_WHY.signedByHand)),
  }),
};
