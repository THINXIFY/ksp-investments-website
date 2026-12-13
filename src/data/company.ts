import { BRAND } from "@/config/brand";

/**
 * Corporate facts for the legal pages, derived from config/brand.ts so every page quotes them identically. Only
 * confirmed details are filled in; anything still pending is null and is shown as "to be confirmed" while the legal
 * pages are in draft (see data/legal.ts).
 */
export const COMPANY = {
  brand: BRAND.name,
  legalName: BRAND.legalName,
  registrationNumber: BRAND.registrationNumber,
  jurisdiction: BRAND.jurisdiction,
  /** Legal form as recorded with the Malta Business Registry. */
  legalForm: "Private exempt limited liability company (single member), Companies Act (Cap. 386)",
  /** Date of incorporation with the Malta Business Registry. */
  incorporated: "12 October 2020",
  /** Business classification, distinct from the registered legal form. Implies no licence or regulatory authorisation. */
  classification: "Investment company",
  registry: { name: "Malta Business Registry", url: "https://mbr.mt" },
  /** Public company record (independent extract of Malta Business Registry data). */
  recordUrl: "https://maltacompanysearch.com/company/ksp-investments-europe-limited-c-96886",
  /**
   * Registration certificate button (Contact, Impressum, About). `href` stays null until the official certificate
   * issued by the Malta Business Registry is supplied; while null the button is shown as "coming soon" and links nowhere.
   */
  certificate: { label: "Registration Certificate", href: null as string | null },
  website: BRAND.domain,
  url: BRAND.url,
  email: BRAND.contact.email,
  /** Registered office address (Malta Business Registry). */
  registeredOffice: BRAND.contact.address,
  /** Not confirmed: whether a VAT number, data protection officer or any regulatory authorisation applies. */
  vatNumber: null as string | null,
} as const;

/** Standard corporate introduction, quoted identically across the legal pages. */
export const COMPANY_INTRO = `${COMPANY.legalName} is an investment company registered in ${COMPANY.jurisdiction} under company registration number ${COMPANY.registrationNumber}.`;
