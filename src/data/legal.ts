import { COMPANY, COMPANY_INTRO } from "@/data/company";

/**
 * Legal page content (Impressum, Privacy Policy, Terms & Conditions) for KSP Investments.
 *
 * STATUS: DRAFT. The texts describe the website as built (contact form sent by email through Resend, an in-memory
 * rate limit, a hidden spam field, sessionStorage for the Service Navigator, no cookies or analytics). They have NOT
 * been reviewed by a lawyer, and several facts are still unconfirmed: see PUBLICATION_BLOCKERS. While LEGAL_DRAFT is
 * true the pages show a draft notice, mark open points "To be confirmed", and are excluded from search engines and
 * the sitemap. Set LEGAL_DRAFT to false only after the blockers are resolved and the texts are approved.
 *
 * Inline links use [label](href).
 */
export const LEGAL_DRAFT = true;
export const LEGAL_UPDATED = "10 December 2026";

/** Information that must be confirmed (or legal advice obtained) before these pages are published as final. */
export const PUBLICATION_BLOCKERS = [
  "Registered office address of KSP INVESTMENTS (EUROPE) LIMITED (Impressum, Privacy Policy controller details).",
  "Exact legal form wording (e.g. private / exempt status) and any VAT number to be disclosed.",
  "Whether any regulatory authorisation or licence applies, or confirmation that none is held (the site describes no regulated services).",
  "Hosting provider for the website, and the email provider hosting info@ksp-investments.com (data recipients, server logs, transfers).",
  "Confirmation that Resend will be used for enquiry delivery in production, and the transfer safeguards relied on for its US processing.",
  "Retention periods for enquiry emails and any server logs.",
  "Whether a data protection officer is required or appointed.",
  "Legal bases for processing, governing law and jurisdiction: to be confirmed by legal review.",
] as const;

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: readonly string[] }
  | { type: "review"; text: string }
  | { type: "facts"; rows: readonly (readonly [string, string])[] };

export interface LegalSection {
  id: string;
  title: string;
  blocks: readonly LegalBlock[];
}

export interface LegalDocumentData {
  slug: "privacy" | "terms";
  eyebrow: string;
  title: string;
  description: string;
  sections: readonly LegalSection[];
}

const EMAIL = COMPANY.email ?? "";
const mail = `[${EMAIL}](mailto:${EMAIL})`;
const office = COMPANY.registeredOffice ? COMPANY.registeredOffice.join(", ") : null;

const controllerRows: (readonly [string, string])[] = [
  ["Company", COMPANY.legalName],
  ["Company number", `${COMPANY.registrationNumber} (${COMPANY.registry.name})`],
  ["Jurisdiction", COMPANY.jurisdiction],
  ["Email", EMAIL],
  ...(office ? [["Registered office", office] as const] : []),
];

export const PRIVACY: LegalDocumentData = {
  slug: "privacy",
  eyebrow: "Privacy Policy",
  title: "Privacy Policy.",
  description: "How we collect, use and protect personal information when you use this website or contact us through it.",
  sections: [
    {
      id: "controller",
      title: "Who we are",
      blocks: [
        { type: "p", text: `${COMPANY_INTRO} It operates this website as ${COMPANY.brand} (“we”, “us”) and is the controller of the personal data described in this policy.` },
        { type: "facts", rows: controllerRows },
        ...(office ? [] : [{ type: "review" as const, text: "Registered office address to be added once confirmed." }]),
        { type: "review", text: "Confirm whether a data protection officer is required or has been appointed, and add contact details if so." },
      ],
    },
    {
      id: "scope",
      title: "Scope of this policy",
      blocks: [
        { type: "p", text: `This policy applies to ${COMPANY.website} and to enquiries you send us through it. It is written to meet the requirements of the EU General Data Protection Regulation (GDPR) and the Data Protection Act (Cap. 586) of Malta.` },
      ],
    },
    {
      id: "data-collected",
      title: "Personal data we collect",
      blocks: [
        { type: "p", text: "We only collect personal data that you choose to give us, together with limited technical information needed to run the website securely." },
        {
          type: "list",
          items: [
            "Enquiry details: your name, email address, country, enquiry category and topic, subject and message.",
            "Optional details: your company or organisation and your telephone number, if you provide them.",
            "Confirmation that you have read this policy, given when you submit the form.",
            "Technical data: your IP address, used briefly by our server to limit repeated submissions (see “Contact form submissions”).",
            "Private document requests: the email address you enter to request KSP documents, the date and time of each request, and whether the email was verified and the documents were delivered.",
            "Any information you include when you email us directly.",
          ],
        },
        { type: "p", text: "Please do not include sensitive personal data or confidential documents in a first enquiry." },
      ],
    },
    {
      id: "purposes",
      title: "How we use your data and why",
      blocks: [
        {
          type: "list",
          items: [
            "To read, respond to and follow up on your enquiry. Legal basis: our legitimate interest in handling business enquiries, or steps taken at your request before entering into an agreement (GDPR Article 6(1)(f) and 6(1)(b)).",
            "To send requested KSP documents to a verified email address, to keep a record of who has requested and received them, and to follow up on those requests. Legal basis: our legitimate interest in controlling and documenting access to our corporate documents, and steps taken at your request (Article 6(1)(f) and 6(1)(b)).",
            "To protect the website and the enquiry form from spam and misuse. Legal basis: our legitimate interest in keeping the website secure (Article 6(1)(f)).",
            "To comply with legal obligations that apply to us. Legal basis: Article 6(1)(c).",
          ],
        },
        { type: "p", text: "We do not use your data for automated decision-making or profiling, and we do not sell it." },
        { type: "review", text: "Legal bases to be confirmed by legal review." },
      ],
    },
    {
      id: "contact-form",
      title: "Contact form submissions",
      blocks: [
        { type: "p", text: "When you submit the enquiry form, your details are checked by our server and sent as an email to our company inbox using an email delivery service (see “Service providers”). The website itself does not store enquiries in a database." },
        { type: "p", text: "To prevent spam, the form contains a hidden field that people do not see and records how long the form was open. Submissions that fail these checks are discarded. We do not use a third-party CAPTCHA." },
        { type: "p", text: "Your IP address is used to limit the number of submissions from one connection in a ten-minute period. It is held only in the server’s working memory for that purpose and is not written to a database by the website." },
      ],
    },
    {
      id: "document-requests",
      title: "Private document requests",
      blocks: [
        { type: "p", text: "When you request our documents, we record your email address and the date and time of the request as soon as you submit it, before the verification code is sent. Each request is recorded separately, including repeated requests and requests that are not completed. We then record whether the email address was verified and whether the documents were delivered." },
        { type: "p", text: "The one-time verification code is never stored in readable form and is not part of this record, and the record does not contain your IP address. Records are kept on our own server, can be viewed only by authorised KSP administrators in a password-protected area, and are not shared with anyone except as described under “Service providers and recipients”." },
      ],
    },
    {
      id: "cookies",
      title: "Cookies and browser storage",
      blocks: [
        { type: "p", text: "This website does not set cookies for visitors and does not use analytics, advertising or other third-party tracking tools. Fonts and images are served from our own website. The private administration area sets one strictly necessary sign-in cookie, only for authorised administrators who log in." },
        { type: "p", text: "The Service Navigator saves your answers in your browser’s session storage so that you can move between questions. This information stays on your device and is cleared when you close the tab or select Start Again. It is sent to us only if you choose to continue to the enquiry form, where your answers are used to prefill your message, which you can edit before sending." },
        { type: "p", text: "If we introduce cookies or similar technologies that require consent, we will update this policy and ask for your consent first." },
        { type: "review", text: "Confirm that the chosen hosting provider sets no cookies of its own." },
      ],
    },
    {
      id: "recipients",
      title: "Service providers and recipients",
      blocks: [
        { type: "p", text: "We share personal data only with providers that help us run the website and handle enquiries, and only as far as they need it:" },
        {
          type: "list",
          items: [
            "Resend (Resend, Inc.): email delivery service used to send enquiry form submissions to our inbox, and verification codes and requested documents to you.",
            "Our website hosting provider, which processes technical data such as IP addresses when delivering the website.",
            "Our email service provider, which stores the messages received in our inbox.",
            "Professional advisers or public authorities, where this is required by law or needed to establish or defend legal claims.",
          ],
        },
        { type: "review", text: "Name the hosting provider and the email service provider once confirmed, and confirm Resend for production." },
      ],
    },
    {
      id: "transfers",
      title: "International data transfers",
      blocks: [
        { type: "p", text: "Resend is based in the United States, so enquiry data may be processed outside the European Economic Area. Where this happens, we rely on appropriate safeguards recognised under the GDPR, such as an adequacy decision or standard contractual clauses." },
        { type: "review", text: "Confirm the specific safeguard relied on for each provider outside the EEA." },
      ],
    },
    {
      id: "retention",
      title: "How long we keep data",
      blocks: [
        { type: "p", text: "We keep enquiry emails only for as long as needed to deal with the enquiry and any follow-up, unless a longer period is required by law. Rate-limiting data is used for ten minutes and is not stored by the website." },
        { type: "p", text: "Document request records are deleted automatically 12 months after the request, or earlier when an administrator deletes them. Daily backups of these records, readable only by the website’s own system account on our server, are kept for 14 days." },
        { type: "review", text: "Specific retention periods for enquiry emails and any server logs to be confirmed." },
      ],
    },
    {
      id: "security",
      title: "Security",
      blocks: [
        { type: "p", text: "The enquiry form only accepts submissions from this website, checks and limits every field on the server, and restricts repeated submissions. No method of transmission or storage is completely secure, but we take appropriate steps to protect the information you send us." },
      ],
    },
    {
      id: "rights",
      title: "Your rights",
      blocks: [
        { type: "p", text: "Under the GDPR you have the right to:" },
        {
          type: "list",
          items: [
            "access the personal data we hold about you;",
            "ask us to correct inaccurate or incomplete data;",
            "ask us to delete your data, or to restrict how we use it;",
            "object to processing based on our legitimate interests;",
            "receive your data in a portable format, where applicable.",
          ],
        },
        { type: "p", text: `To exercise any of these rights, email ${mail}. We will respond within the time limits set by the GDPR, normally one month.` },
      ],
    },
    {
      id: "complaints",
      title: "Complaints",
      blocks: [
        { type: "p", text: "If you are concerned about how we handle your data, please contact us first so that we can help. You also have the right to complain to the supervisory authority in Malta, the [Information and Data Protection Commissioner](https://idpc.org.mt), or to the authority in the EU country where you live or work." },
      ],
    },
    {
      id: "changes",
      title: "Changes and contact",
      blocks: [
        { type: "p", text: `We may update this policy when our website or practices change. The date at the top shows when it was last updated. For any privacy question, email ${mail}.` },
      ],
    },
  ],
};

export const TERMS: LegalDocumentData = {
  slug: "terms",
  eyebrow: "Terms & Conditions",
  title: "Terms & Conditions.",
  description: "The terms that apply when you visit and use this website.",
  sections: [
    {
      id: "about",
      title: "About us",
      blocks: [
        { type: "p", text: `${COMPANY_INTRO} It operates this website, ${COMPANY.website}, as ${COMPANY.brand} (“we”, “us”). You can contact us at ${mail}.` },
      ],
    },
    {
      id: "acceptance",
      title: "Acceptance and scope",
      blocks: [
        { type: "p", text: "By using this website you agree to these terms. They apply only to your use of the website. Any business relationship with us would be governed by separate written terms agreed at the time." },
      ],
    },
    {
      id: "information",
      title: "Website information",
      blocks: [
        { type: "p", text: "The website introduces our company, our investment-focused approach, the sectors we follow and our areas of expertise. It is not an offer, solicitation or recommendation, and it is not investment, financial, legal or tax advice." },
        { type: "p", text: "Sectors and areas of expertise are described for information only and do not indicate existing holdings, clients or the availability of any regulated service." },
        { type: "p", text: "We aim to keep the information accurate and current, but it may change without notice and we cannot guarantee that it is complete or up to date at all times." },
      ],
    },
    {
      id: "use",
      title: "Permitted use",
      blocks: [
        { type: "p", text: "You may view, download and print pages for your own information. You must not:" },
        {
          type: "list",
          items: [
            "use the website in a way that breaks the law or infringes the rights of others;",
            "attempt to gain unauthorised access to the website, its server or related systems;",
            "interfere with the website’s operation, for example by sending automated or excessive requests;",
            "submit false, misleading or unlawful information through the enquiry form.",
          ],
        },
      ],
    },
    {
      id: "ip",
      title: "Intellectual property",
      blocks: [
        { type: "p", text: "The website’s content, design, text and graphics are owned by us or used under licence. The KSP Investments name and wordmark identify our business. You may not copy, reproduce or reuse any part of the website for commercial purposes without our written permission." },
      ],
    },
    {
      id: "tools",
      title: "Interactive tools and educational content",
      blocks: [
        { type: "p", text: "The Investor Challenge is an educational quiz. Its score and feedback reflect general principles only and are not an assessment of your knowledge, experience or suitability for any investment." },
        { type: "p", text: "The Service Navigator suggests areas of expertise based on your answers. Its suggestions are informational and do not form an offer, a recommendation or an agreement to provide any service." },
      ],
    },
    {
      id: "enquiries",
      title: "Enquiries",
      blocks: [
        { type: "p", text: "Sending an enquiry does not create a business relationship or oblige either party to proceed. Please do not send confidential information in a first enquiry. Our Privacy Policy explains how we handle the information you provide." },
      ],
    },
    {
      id: "links",
      title: "External links",
      blocks: [
        { type: "p", text: "The website may link to websites run by others. We do not control those websites and are not responsible for their content, availability or privacy practices." },
      ],
    },
    {
      id: "availability",
      title: "Website availability",
      blocks: [
        { type: "p", text: "We aim to keep the website available, but we do not guarantee uninterrupted access. We may change, suspend or withdraw any part of it, for example for maintenance, without notice." },
      ],
    },
    {
      id: "liability",
      title: "Liability",
      blocks: [
        { type: "p", text: "To the extent permitted by law, we are not liable for any loss arising from the use of, or reliance on, information on this website, or from the website being unavailable. Nothing in these terms limits or excludes liability that cannot be limited or excluded by law." },
      ],
    },
    {
      id: "law",
      title: "Applicable law and jurisdiction",
      blocks: [
        { type: "p", text: "These terms are governed by the laws of Malta, and the courts of Malta have jurisdiction over any dispute relating to them, without affecting any mandatory rights you have as a consumer where you live." },
        { type: "review", text: "Governing law and jurisdiction to be confirmed by legal review." },
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      blocks: [
        { type: "p", text: "We may update these terms from time to time. The version on this page applies from the date shown at the top." },
      ],
    },
    {
      id: "contact",
      title: "Contact",
      blocks: [
        { type: "p", text: `For questions about these terms, email ${mail} or use our [enquiry form](/contact?type=corporate#enquiry-form).` },
      ],
    },
  ],
};
