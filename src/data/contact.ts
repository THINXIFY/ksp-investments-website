import { INVESTMENT_SECTORS } from "@/data/investment-sectors";
import { SERVICE_AREAS } from "@/data/services";

/**
 * Enquiry categories for the contact workspace (IP-08). The ids are what `?type=` links across the site use; the four
 * original ids (investment, partnership, corporate, other) are unchanged so every existing link keeps working.
 */
export type EnquiryId = "general" | "investment" | "services" | "partnership" | "corporate" | "other";

export interface EnquiryType {
  id: EnquiryId;
  number: string;
  /** Category panel title. */
  title: string;
  /** Label used in the form's Enquiry Type field and in the notification email. */
  formLabel: string;
  description: string;
  /** Form heading and guidance shown when the category is selected. */
  heading: string;
  guidance: readonly string[];
  subjectPlaceholder: string;
  messagePlaceholder: string;
}

export const ENQUIRY_TYPES: readonly EnquiryType[] = [
  {
    id: "general",
    number: "01",
    title: "General Enquiry",
    formLabel: "General Enquiry",
    description: "Questions about our company, our interests or how we work.",
    heading: "Send a General Enquiry",
    guidance: ["Tell us briefly what you would like to know.", "Include any context that helps us direct your message."],
    subjectPlaceholder: "For example: Question about your investment focus",
    messagePlaceholder: "How can we help?",
  },
  {
    id: "investment",
    number: "02",
    title: "Investment Opportunity",
    formLabel: "Investment Opportunity",
    description: "Introduce a business, asset or project for consideration.",
    heading: "Introduce an Investment Opportunity",
    guidance: ["Describe the business, asset or project and its sector.", "Outline its stage, location and what you are seeking.", "Please do not send confidential documents at this stage."],
    subjectPlaceholder: "For example: Growth investment in a logistics business",
    messagePlaceholder: "Describe the opportunity, its current stage and what you are looking for.",
  },
  {
    id: "services",
    number: "03",
    title: "Business & Consulting Services",
    formLabel: "Business & Consulting Services",
    description: "Discuss strategy, transactions, research or advisory support.",
    heading: "Enquire About Our Expertise",
    guidance: ["Choose the area of expertise closest to your needs.", "Share your objectives and any timing considerations."],
    subjectPlaceholder: "For example: Market entry strategy for a new region",
    messagePlaceholder: "Describe your business, your objectives and the support you are considering.",
  },
  {
    id: "partnership",
    number: "04",
    title: "Partnership Opportunity",
    formLabel: "Partnership Opportunity",
    description: "Explore collaboration, co-investment or joint initiatives.",
    heading: "Explore a Partnership",
    guidance: ["Introduce your organisation and its strengths.", "Describe the kind of collaboration you have in mind."],
    subjectPlaceholder: "For example: Technology partnership proposal",
    messagePlaceholder: "Tell us about your organisation and the partnership you would like to explore.",
  },
  {
    id: "corporate",
    number: "05",
    title: "Corporate Information",
    formLabel: "Corporate Information",
    description: "Requests about our company, structure or documentation.",
    heading: "Request Corporate Information",
    guidance: ["Specify the information or documents you are requesting.", "Mention your organisation and the purpose of the request."],
    subjectPlaceholder: "For example: Request for company information",
    messagePlaceholder: "Which information do you need, and for what purpose?",
  },
  {
    id: "other",
    number: "06",
    title: "Other Enquiry",
    formLabel: "Other Enquiry",
    description: "Anything that does not fit the categories above.",
    heading: "Send Us a Message",
    guidance: ["Share your question or message in a few sentences."],
    subjectPlaceholder: "A short subject for your message",
    messagePlaceholder: "Your message",
  },
];

export const DEFAULT_ENQUIRY: EnquiryId = "general";

export const isEnquiryId = (v: unknown): v is EnquiryId => ENQUIRY_TYPES.some((t) => t.id === v);

/** Safe parser for `?type=`: anything unknown is ignored (returns undefined). */
export const parseEnquiryParam = (v: string | null | undefined): EnquiryId | undefined => (isEnquiryId(v) ? v : undefined);

export const enquiryById = (id: EnquiryId): EnquiryType => ENQUIRY_TYPES.find((t) => t.id === id) ?? ENQUIRY_TYPES[0];

/** Sector choices come from the Investments page data (no second list to maintain), plus "Other". */
export const SECTOR_OTHER = "Other";
export const SECTOR_OPTIONS: readonly string[] = [...INVESTMENT_SECTORS.map((s) => s.title), SECTOR_OTHER];

/** Category-specific optional field: which list applies to which enquiry type. */
export const PARTNERSHIP_AREAS: readonly string[] = [
  "Investment & Capital Partners",
  "Corporate & Strategic Partners",
  "Technology & Innovation Partners",
  "International Business Partners",
];
export const TOPIC_FIELDS: Partial<Record<EnquiryId, { label: string; options: readonly string[] }>> = {
  investment: { label: "Investment sector", options: SECTOR_OPTIONS },
  services: { label: "Area of expertise", options: [...SERVICE_AREAS.map((s) => s.title), "Not sure yet"] },
  partnership: { label: "Partnership area", options: [...PARTNERSHIP_AREAS, "Other"] },
};

/** Countries with international dialling codes (country field and phone prefix). */
export const COUNTRIES: readonly [name: string, dial: string][] = [
  ["Afghanistan", "+93"], ["Albania", "+355"], ["Algeria", "+213"], ["Andorra", "+376"], ["Angola", "+244"], ["Argentina", "+54"], ["Armenia", "+374"],
  ["Australia", "+61"], ["Austria", "+43"], ["Azerbaijan", "+994"], ["Bahamas", "+1"], ["Bahrain", "+973"], ["Bangladesh", "+880"], ["Barbados", "+1"],
  ["Belarus", "+375"], ["Belgium", "+32"], ["Belize", "+501"], ["Benin", "+229"], ["Bhutan", "+975"], ["Bolivia", "+591"], ["Bosnia and Herzegovina", "+387"],
  ["Botswana", "+267"], ["Brazil", "+55"], ["Brunei", "+673"], ["Bulgaria", "+359"], ["Burkina Faso", "+226"], ["Burundi", "+257"], ["Cambodia", "+855"],
  ["Cameroon", "+237"], ["Canada", "+1"], ["Cape Verde", "+238"], ["Chad", "+235"], ["Chile", "+56"], ["China", "+86"], ["Colombia", "+57"], ["Costa Rica", "+506"],
  ["Croatia", "+385"], ["Cuba", "+53"], ["Cyprus", "+357"], ["Czech Republic", "+420"], ["Denmark", "+45"], ["Djibouti", "+253"], ["Dominican Republic", "+1"],
  ["Ecuador", "+593"], ["Egypt", "+20"], ["El Salvador", "+503"], ["Estonia", "+372"], ["Eswatini", "+268"], ["Ethiopia", "+251"], ["Fiji", "+679"], ["Finland", "+358"],
  ["France", "+33"], ["Gabon", "+241"], ["Georgia", "+995"], ["Germany", "+49"], ["Ghana", "+233"], ["Greece", "+30"], ["Guatemala", "+502"], ["Guinea", "+224"],
  ["Honduras", "+504"], ["Hong Kong", "+852"], ["Hungary", "+36"], ["Iceland", "+354"], ["India", "+91"], ["Indonesia", "+62"], ["Iran", "+98"], ["Iraq", "+964"],
  ["Ireland", "+353"], ["Israel", "+972"], ["Italy", "+39"], ["Ivory Coast", "+225"], ["Jamaica", "+1"], ["Japan", "+81"], ["Jordan", "+962"], ["Kazakhstan", "+7"],
  ["Kenya", "+254"], ["Kosovo", "+383"], ["Kuwait", "+965"], ["Kyrgyzstan", "+996"], ["Laos", "+856"], ["Latvia", "+371"], ["Lebanon", "+961"], ["Libya", "+218"],
  ["Liechtenstein", "+423"], ["Lithuania", "+370"], ["Luxembourg", "+352"], ["Macau", "+853"], ["Madagascar", "+261"], ["Malawi", "+265"], ["Malaysia", "+60"],
  ["Maldives", "+960"], ["Mali", "+223"], ["Malta", "+356"], ["Mauritania", "+222"], ["Mauritius", "+230"], ["Mexico", "+52"], ["Moldova", "+373"], ["Monaco", "+377"],
  ["Mongolia", "+976"], ["Montenegro", "+382"], ["Morocco", "+212"], ["Mozambique", "+258"], ["Myanmar", "+95"], ["Namibia", "+264"], ["Nepal", "+977"],
  ["Netherlands", "+31"], ["New Zealand", "+64"], ["Nicaragua", "+505"], ["Niger", "+227"], ["Nigeria", "+234"], ["North Macedonia", "+389"], ["Norway", "+47"],
  ["Oman", "+968"], ["Pakistan", "+92"], ["Panama", "+507"], ["Papua New Guinea", "+675"], ["Paraguay", "+595"], ["Peru", "+51"], ["Philippines", "+63"],
  ["Poland", "+48"], ["Portugal", "+351"], ["Qatar", "+974"], ["Romania", "+40"], ["Russia", "+7"], ["Rwanda", "+250"], ["San Marino", "+378"], ["Saudi Arabia", "+966"],
  ["Senegal", "+221"], ["Serbia", "+381"], ["Seychelles", "+248"], ["Sierra Leone", "+232"], ["Singapore", "+65"], ["Slovakia", "+421"], ["Slovenia", "+386"],
  ["South Africa", "+27"], ["South Korea", "+82"], ["Spain", "+34"], ["Sri Lanka", "+94"], ["Sudan", "+249"], ["Sweden", "+46"], ["Switzerland", "+41"],
  ["Taiwan", "+886"], ["Tajikistan", "+992"], ["Tanzania", "+255"], ["Thailand", "+66"], ["Togo", "+228"], ["Trinidad and Tobago", "+1"], ["Tunisia", "+216"],
  ["Turkey", "+90"], ["Turkmenistan", "+993"], ["Uganda", "+256"], ["Ukraine", "+380"], ["United Arab Emirates", "+971"], ["United Kingdom", "+44"],
  ["United States", "+1"], ["Uruguay", "+598"], ["Uzbekistan", "+998"], ["Venezuela", "+58"], ["Vietnam", "+84"], ["Yemen", "+967"], ["Zambia", "+260"], ["Zimbabwe", "+263"],
];
export const COUNTRY_NAMES: readonly string[] = COUNTRIES.map(([n]) => n);
/** Unique dialling codes for the phone prefix list, labelled with the countries that use them. */
export const DIAL_CODES: readonly { code: string; label: string }[] = Object.entries(
  COUNTRIES.reduce<Record<string, string[]>>((acc, [n, d]) => ((acc[d] ||= []).push(n), acc), {}),
)
  .map(([code, names]) => ({ code, label: `${code} ${names.length > 2 ? `${names.slice(0, 2).join(", ")}…` : names.join(", ")}` }))
  .sort((a, b) => Number(a.code.slice(1)) - Number(b.code.slice(1)));
